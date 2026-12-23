/*
 * Domain logic: plain functions with no DOM access, written so they can move
 * unchanged into the back end (or be ported line by line to Kotlin).
 *
 * Mastery state machine from research report 04 (learning science), section 7:
 *  T2  any            "I don't get this"             -> confused
 *  T3  new, confused  first attempt (practice answer,
 *                     written attempt, step check)    -> practicing
 *  T4  new/conf/prac  teach-back pass (unaided)       -> explained, first check scheduled
 *  T5  new/conf/prac  teach-back fail                 -> practicing
 *  T6  explained      check passed (unaided)          -> explained (1 of 2) or retained (2 of 2);
 *                     a second check on the same day does not count, and says so
 *  T7  retained       check passed                    -> retained
 *  T8  expl/retained  check failed                    -> practicing, the count starts again
 *  T10 any            override by the student         -> chosen state, flagged "set by you"
 * Help never lowers a state. Assisted attempts can start practice (T3) but can
 * never pass a teach-back or count as a check. Every change returns its reason.
 *
 * Scheduling: expanding intervals 1, 6, 14, 30, 60 days (report 04, option B, with the
 * first check on the next day).
 * Reviews are logged in the shape FSRS uses (card, time, rating 1-4, state), so
 * java-fsrs / ts-fsrs can replace the interval table without migrating data.
 */
(function () {
  const STATES = ['new', 'confused', 'practicing', 'explained', 'retained'];
  const STEPS = [1, 6, 14, 30, 60];
  const CHECKS_FOR_RETAINED = 2;

  const DAY = 86400000;
  const addDays = (iso, n) => {
    const d = new Date(iso + 'T12:00:00Z'); // in UTC, like toISOString: no time zone can shift the day
    d.setTime(d.getTime() + n * DAY);
    return d.toISOString().slice(0, 10);
  };
  // Reasons are read by the student: dates as "17 Dec" (no-break space, same as UI.fmtDate),
  // states by their label, never the stored key. Dates stay ISO in the data itself.
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = (iso) => { const [, m, d] = String(iso).split('-').map(Number); return d + '\u00A0' + MONTHS[m - 1]; };
  const LABEL = { new: 'New', confused: 'Confused', practicing: 'Practising', explained: 'Explained', retained: 'Retained' };
  const num = (n) => String(n).replace(/^-/, '\u2212'); // real minus sign, as in the expressions

  /**
   * Apply an event to a card. Returns { card, reason, why }. reason is the English sentence
   * (kept for logs and exports); why = { key, p } names the same sentence for the UI, which
   * words it in the student's UI language (i18n.js, keys why.*; dates stay ISO and states
   * stay keys in p). null means the event does not apply and the card is unchanged.
   * today is the day the data is on (Store.today), never the computer's clock.
   * ev.self: the card has no key points, and the student judged the answer. The same rules apply; the
   * reason and the history entry say who judged.
   */
  function transition(card, ev, today) {
    const c = Object.assign({}, card);
    const from = c.state;
    let reason = null, why = null;
    const log = (rating) => { c.reviews = (c.reviews || []).concat([{ date: today, rating, state: c.state, event: ev.type }]); };

    switch (ev.type) {
      case 'mark-confused': // T2
        c.state = 'confused';
        c.due = today;
        c.setByStudent = false;
        reason = from === 'explained' || from === 'retained'
          ? `Marked as confusing by you on ${day(today)}. Its checks are paused until you explain it again.`
          : `Marked as confusing by you on ${day(today)}.`;
        why = { key: from === 'explained' || from === 'retained' ? 'markConfusedPaused' : 'markConfused', p: { date: today } };
        break;

      case 'attempt': // T3: practice answer, written attempt, or step check
        if (from === 'new' || from === 'confused') {
          c.state = 'practicing';
          reason = `Practising since ${day(today)}: you made a first attempt.`;
          why = { key: 'attempt', p: { date: today } };
        }
        break;

      case 'teachback':
        if (!['new', 'confused', 'practicing'].includes(from)) break;
        if (ev.assisted) { // help or sources were open: counts as practice only
          if (from !== 'practicing') { c.state = 'practicing'; }
          reason = 'Help or sources were open while you explained, so this counts as practice, not as a teach-back. Try again with them closed.';
          why = { key: 'tbAssisted', p: {} };
        } else if (ev.pass) { // T4
          c.state = 'explained';
          c.step = 0; c.checksPassed = 0;
          c.due = addDays(today, STEPS[0]);
          log(3);
          reason = `Explained: all key points, no contradictions, follow-up answered. First check without help on ${day(c.due)}.`;
          why = { key: 'tbPass', p: { date: c.due } };
          if (ev.self) { reason = `Explained: you judged your explanation clear. First check without help on ${day(c.due)}.`; why.key = 'tbPassSelf'; }
        } else { // T5
          c.state = 'practicing';
          reason = from === 'practicing'
            ? 'Not passed yet: some key points were missing. Still practising; see what to add.'
            : 'Not passed yet: some key points were missing. Moved to practising; see what to add.';
          why = { key: from === 'practicing' ? 'tbFailStill' : 'tbFailMoved', p: {} };
          if (ev.self) { reason = 'Practising: you judged your explanation not clear yet.'; why.key = 'tbFailSelf'; }
        }
        break;

      case 'check': // T6, T7, T8
        if (from !== 'explained' && from !== 'retained') break;
        if (ev.assisted) { reason = 'Help was open, so this does not count as a check. The check stays due.'; why = { key: 'checkAssisted', p: {} }; break; }
        if (ev.pass) {
          // Only checks since the last teach-back belong to this count.
          const past = c.reviews || [], since = past.map((r) => r.event).lastIndexOf('teachback') + 1;
          if (past.slice(since).some((r) => r.event === 'check' && r.rating > 1 && r.date === today)) {
            reason = 'You already passed a check on this card today. Two on one day count as one.';
            why = { key: 'checkSameDay', p: {} };
            break;
          }
          c.checksPassed = (c.checksPassed || 0) + 1;
          c.step = Math.min((c.step || 0) + 1, STEPS.length - 1);
          c.due = addDays(today, STEPS[c.step]);
          log(3);
          if (c.checksPassed >= CHECKS_FOR_RETAINED) {
            c.state = 'retained';
            reason = from === 'retained'
              ? `Retained. Checked on ${day(today)}. Next check on ${day(c.due)}.`
              : `Retained: ${c.checksPassed} checks passed on different days. Next check on ${day(c.due)}.`;
            why = from === 'retained' ? { key: 'retainedAgain', p: { date: today, next: c.due } } : { key: 'retained', p: { n: c.checksPassed, next: c.due } };
          } else {
            reason = `${c.checksPassed} of ${CHECKS_FOR_RETAINED} checks passed. Next check on ${day(c.due)}.`;
            why = { key: 'checkPassed', p: { n: c.checksPassed, total: CHECKS_FOR_RETAINED, next: c.due } };
          }
        } else {
          c.state = 'practicing';
          c.step = 0; c.checksPassed = 0;
          c.due = addDays(today, 1);
          log(1);
          reason = `Back to practising: ${ev.missed ? `you missed ${ev.missed}. A short re-teach of that point` : 'some key points were missing. A short re-teach of them'} can make it explained again.`;
          why = ev.missed ? { key: 'checkFailed', p: { missed: ev.missed } } : { key: 'checkFailedAny', p: {} };
          if (ev.self) { reason = 'Back to practising: you judged that you could not explain it yet.'; why = { key: 'checkFailedSelf', p: {} }; }
        }
        break;

      case 'override': // T10
        if (STATES.includes(ev.to)) {
          c.state = ev.to;
          c.setByStudent = true;
          c.overrides = (c.overrides || []).concat([{ from, to: ev.to, why: ev.why || '', date: today }]);
          reason = `Set by you: ${LABEL[from]} → ${LABEL[ev.to]}. The change is logged; scheduled checks stay as they are.`;
          why = { key: 'override', p: { from, to: ev.to } };
        }
        break;
    }
    if (!reason) return { card, reason: null, why: null };
    // A state the student earns later replaces the one they set: the "Set by you" mark goes.
    if (ev.type !== 'override') c.setByStudent = false;
    c.history = (c.history || []).concat([{ date: today, from, to: c.state, event: ev.type, reason, why, ...(ev.self && { self: true }) }]);
    return { card: c, reason, why };
  }

  /** Cards due today, in review order: checks first, then confused (oldest first), then practice. */
  function queue(cards, today) {
    const rank = { explained: 0, retained: 0, confused: 1, practicing: 2, new: 3 };
    return cards
      .filter((c) => c.due && c.due <= today && c.state !== 'new')
      .sort((a, b) => rank[a.state] - rank[b.state] || a.due.localeCompare(b.due));
  }
  const isCheckDue = (c, today) => (c.state === 'explained' || c.state === 'retained') && c.due <= today;

  /** An answer given again to the same question on the way back from a miss. A check has already said that
   *  the card was forgotten, so answering it again is practice and can never earn a state. asked: the kind of
   *  the pinned question (check, teach or free), or nothing for a first try; live: what the card is due for now.
   *  held: a check was failed or the source looked at earlier that day, so nothing more can be earned on it. */
  const countsAs = (asked, live, held) => (!held && (!asked || (asked === 'teach' && live === 'teach')) ? live : 'free');

  /** The passages to go back to after a miss, each once: those of the missed points first, then of what was
   *  contradicted, then the card's other sources. Their place in this list is their number everywhere. */
  function sourceOrder({ missing = [], contradictions = [] } = {}, anchors = [], has = () => true) {
    return [...new Set([...missing, ...contradictions].map((x) => x.anchor).concat(anchors))].filter(has);
  }

  /** Pass rule: all essential key points covered (with a verified quote), no verified contradiction. */
  const teachbackPasses = (r) => r.missing.filter((k) => k.essential !== false).length === 0 && r.contradictions.length === 0;

  /** Help ladder: levels 1-2 are free; 3-4 open after one attempt; each opens after the one before.
   *  id names the level for the UI (i18n.js: help.<id>, help.<id>.desc, role.<id>); name is the English, kept for logs. */
  const LADDER = [
    { id: 'hint', name: 'Hint' },
    { id: 'pointer', name: 'Pointer' },
    { id: 'step', name: 'One step' },
    { id: 'full', name: 'Full explanation' },
  ];
  const levelState = (opened, level, hasAttempt) => {
    if (level < opened) return 'open';
    if (level > opened) return 'later';
    if (level >= 2 && !hasAttempt) return 'needs-attempt';
    return 'next';
  };

  /** F3.5: midpoint elasticity computed by code, each step shown. */
  function midpointElasticity(P1, P2, Q1, Q2) {
    const dP = P2 - P1, dQ = Q2 - Q1;
    const Pm = (P1 + P2) / 2, Qm = (Q1 + Q2) / 2;
    const pctP = dP / Pm, pctQ = dQ / Qm;
    const E = pctQ / pctP;
    const r = (x, n = 4) => Math.round(x * 10 ** n) / 10 ** n;
    return {
      E: r(E, 3),
      abs: r(Math.abs(E), 3),
      kind: Math.abs(E) > 1 ? 'elastic' : Math.abs(E) < 1 ? 'inelastic' : 'unit elastic',
      steps: [
        ['ΔP = P₂ − P₁', `${num(P2)} − ${num(P1)} = ${num(dP)}`],
        ['P̄ = (P₁ + P₂) ÷ 2', `(${P1} + ${P2}) ÷ 2 = ${Pm}`],
        ['%ΔP = ΔP ÷ P̄', `${num(dP)} ÷ ${num(Pm)} = ${num(r(pctP))} (${num(r(pctP * 100, 1))}%)`],
        ['ΔQ = Q₂ − Q₁', `${num(Q2)} − ${num(Q1)} = ${num(dQ)}`],
        ['Q̄ = (Q₁ + Q₂) ÷ 2', `(${Q1} + ${Q2}) ÷ 2 = ${Qm}`],
        ['%ΔQ = ΔQ ÷ Q̄', `${num(dQ)} ÷ ${num(Qm)} = ${num(r(pctQ))} (${num(r(pctQ * 100, 1))}%)`],
        ['E = %ΔQ ÷ %ΔP', `${num(r(pctQ))} ÷ ${num(r(pctP))} = ${num(r(E, 3))}`],
      ],
    };
  }

  /** Counts per mastery state for the progress view. */
  function stateCounts(cards) {
    const out = Object.fromEntries(STATES.map((s) => [s, 0]));
    cards.forEach((c) => { out[c.state] = (out[c.state] || 0) + 1; });
    return out;
  }
  // The colour of a new course: the first of the six that the fewest courses have. A course keeps its colour, so
  // deleting one never recolours the others.
  const HUES = 6;
  const nextHue = (courses) => { const n = (h) => courses.filter((c) => c.hue === h).length, all = Array.from({ length: HUES }, (_, i) => i + 1); return all.reduce((a, b) => (n(b) < n(a) ? b : a)); };
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / DAY);

  window.Domain = { STATES, STEPS, CHECKS_FOR_RETAINED, LADDER, transition, queue, isCheckDue, countsAs, sourceOrder, teachbackPasses, levelState, midpointElasticity, stateCounts, addDays, daysBetween, nextHue };
})();
