/*
 * The checks of the app's logic: rules that can be proved without a page. node prototype/js/test.js runs them, then
 * goes through the pages in a browser (tools/pages.js).
 *
 * To add one, put Checks.add(group, name, fn) below or in a new file that tools/check.js loads. fn
 * throws when the rule is broken; same(), ok() and none() do that with a useful message. It gets
 * { read, files }: read(path) gives a project file's text, path from prototype/, and files are the
 * app's scripts. fn may be async. A check leaves the app's own data as it was.
 */
(function () {
  const list = [];
  const add = (group, name, fn) => list.push({ group, name, fn });
  const fail = (msg) => { throw new Error(msg); };
  const ok = (x, what) => { if (!x) fail(what); };
  const same = (got, want, what = 'value') => {
    const a = JSON.stringify(got), b = JSON.stringify(want);
    if (a !== b) fail(`${what}: expected ${b}, got ${a}`);
  };
  const none = (bad, what) => { if (bad.length) fail(`${bad.length} ${what}:\n${bad.slice(0, 20).join('\n')}${bad.length > 20 ? '\n…' : ''}`); };
  // For a check that cannot run where it is called (a static server does not serve the docs): it
  // shows as not run, never as passed.
  const skip = (reason) => { throw Object.assign(new Error(reason), { skipped: true }); };
  const clone = (x) => JSON.parse(JSON.stringify(x));

  // Runs the checks whose "group: name" contains only, in their order. each(result) follows along.
  async function run(read, { only = '', each = () => {} } = {}) {
    const files = [...(await read('app.html')).matchAll(/<script src="(js\/[^"?]+)/g)].map((m) => m[1]);
    const out = [], lang = I18n.lang;
    for (const { group, name, fn } of list.filter((c) => `${c.group}: ${c.name}`.includes(only))) {
      const r = { group, name, state: 'ok', msg: '' };
      // A check may switch the language, but not across an await: the page may render meanwhile.
      try { const done = fn({ read, files }); I18n.set(lang); await done; } catch (e) { I18n.set(lang); r.state = e.skipped ? 'skipped' : 'failed'; r.msg = e.message; }
      out.push(r); each(r);
    }
    return out;
  }
  window.Checks = { pageWords, add, run, same, ok, none, skip };

  // ---------- learning rules (domain.js) ----------
  const D0 = '2026-12-17', later = (n) => Domain.addDays(D0, n);
  const card = (state, more) => Object.assign({ id: 'x', state, due: D0, history: [] }, more);
  const go = (c, ev, day = D0) => Domain.transition(c, ev, day);
  const { STATES } = Domain;
  const learning = ['new', 'confused', 'practicing'], earned = ['explained', 'retained'];
  const unchanged = (from, ev) => { const c = card(from), r = go(c, ev); ok(r.card === c && r.reason === null && r.why === null, `${ev.type} must not apply to ${from}`); };

  add('learning', 'T2: “I don’t get this” makes any card confused and due today', () => STATES.forEach((from) => {
    const { card: c, why } = go(card(from, { due: later(9), setByStudent: true }), { type: 'mark-confused' });
    same([c.state, c.due, c.setByStudent], ['confused', D0, false], from);
    same(why.key, earned.includes(from) ? 'markConfusedPaused' : 'markConfused', `reason from ${from}`);
  }));
  add('learning', 'T3: a first attempt starts practice, and changes nothing later', () => {
    ['new', 'confused'].forEach((from) => same(go(card(from), { type: 'attempt' }).card.state, 'practicing', from));
    ['practicing', ...earned].forEach((from) => unchanged(from, { type: 'attempt' }));
  });
  add('learning', 'T4: a passed teach-back explains the card; the first check is on the next day', () => {
    learning.forEach((from) => {
      const { card: c } = go(card(from, { checksPassed: 1, step: 3 }), { type: 'teachback', pass: true });
      same([c.state, c.due, c.step, c.checksPassed, c.reviews.length], ['explained', later(1), 0, 0, 1], from);
    });
    earned.forEach((from) => unchanged(from, { type: 'teachback', pass: true }));
  });
  add('learning', 'T5: a failed teach-back is practice', () => learning.forEach((from) => {
    const { card: c, why } = go(card(from), { type: 'teachback', pass: false });
    same([c.state, why.key], ['practicing', from === 'practicing' ? 'tbFailStill' : 'tbFailMoved'], from);
  }));
  add('learning', 'T6: the first passed check is 1 of 2, the second on a later day makes the card retained', () => {
    const a = go(card('explained', { step: 0, checksPassed: 0 }), { type: 'check', pass: true });
    same([a.card.state, a.card.checksPassed, a.card.due, a.why.key], ['explained', 1, later(6), 'checkPassed'], 'first check');
    const b = go(a.card, { type: 'check', pass: true }, later(6));
    same([b.card.state, b.card.checksPassed, b.card.due, b.why.key], ['retained', 2, later(20), 'retained'], 'second check');
  });
  add('learning', 'T6: two passed checks on one day count as one', () => {
    const a = go(card('explained', { step: 0, checksPassed: 0 }), { type: 'check', pass: true }).card;
    const b = go(a, { type: 'check', pass: true }).card;
    same([b.state, b.checksPassed, b.due], ['explained', 1, a.due], 'after a second check on the same day');
    same(go(a, { type: 'check', pass: true }).why.key, 'checkSameDay', 'the student is told why it did not count');
  });
  add('learning', 'A new teach-back starts the count again, also on dates that were used before', () => {
    // The demo control can take the day back, so the same dates come twice.
    const cycle = (c) => go(go(c, { type: 'teachback', pass: true }).card, { type: 'check', pass: true }, later(2));
    const { card: c, why } = cycle(go(cycle(card('practicing')).card, { type: 'override', to: 'practicing' }).card);
    same([c.state, c.checksPassed, c.due, why.key], ['explained', 1, later(8), 'checkPassed'], 'the check of the second round');
  });
  add('learning', 'T7: a retained card stays retained while its checks move apart: 1, 6, 14, 30, 60 days', () => {
    let c = go(card('practicing'), { type: 'teachback', pass: true }).card, day = D0;
    const gaps = [];
    for (let i = 0; i < 7; i++) { gaps.push(Domain.daysBetween(day, c.due)); day = c.due; c = go(c, { type: 'check', pass: true }, day).card; }
    same(gaps, [1, 6, 14, 30, 60, 60, 60], 'days between checks');
    same(c.state, 'retained');
  });
  add('learning', 'T8: a failed check goes back to practising, due tomorrow, and the count starts again', () => earned.forEach((from) => {
    const { card: c, why } = go(card(from, { step: 3, checksPassed: 3 }), { type: 'check', pass: false, missed: 'A point' });
    same([c.state, c.due, c.step, c.checksPassed, why.key, why.p.missed], ['practicing', later(1), 0, 0, 'checkFailed', 'A point'], from);
  }));
  add('learning', 'A check does not apply to a card that is not explained yet', () => learning.forEach((from) => unchanged(from, { type: 'check', pass: true })));
  add('learning', 'T10: the student can set any state; it is marked and logged until the next earned state', () => {
    STATES.forEach((from) => STATES.forEach((to) => {
      const { card: c, why } = go(card(from, { due: later(3) }), { type: 'override', to });
      same([c.state, c.setByStudent, c.overrides.length, c.due, why.key], [to, true, 1, later(3), 'override'], `${from} to ${to}`);
    }));
    unchanged('new', { type: 'override', to: 'mastered' });
    same(go(card('practicing', { setByStudent: true }), { type: 'teachback', pass: true }).card.setByStudent, false, 'the mark after a teach-back');
  });
  add('learning', 'Help never promotes: an assisted teach-back is practice, an assisted check stays due', () => {
    learning.forEach((from) => {
      const { card: c, why } = go(card(from), { type: 'teachback', pass: true, assisted: true });
      same([c.state, c.due, why.key, (c.reviews || []).length], ['practicing', D0, 'tbAssisted', 0], `teach-back from ${from}`);
    });
    earned.forEach((from) => {
      const { card: c, why } = go(card(from, { checksPassed: 1, step: 1 }), { type: 'check', pass: true, assisted: true });
      same([c.state, c.due, c.checksPassed, c.step, why.key], [from, D0, 1, 1, 'checkAssisted'], `check on ${from}`);
    });
  });
  add('learning', 'In 400 random histories a card is retained only after two unaided checks on different days', () => {
    let seed = 7;
    const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
    const kinds = ['mark-confused', 'attempt', 'teachback', 'check', 'check', 'check'];
    for (let i = 0; i < 400; i++) {
      let c = card('new'), day = D0, days = new Set();
      const log = [];
      for (let k = 0; k < 25; k++) {
        const ev = { type: kinds[rnd(6)], pass: rnd(4) > 0, assisted: rnd(4) === 0 }, before = c.state;
        c = go(c, ev, day).card;
        log.push(`${day} ${ev.type}${ev.pass ? ' pass' : ''}${ev.assisted ? ' assisted' : ''}: ${c.state}`);
        if (!earned.includes(c.state)) days = new Set();
        else if (ev.type === 'check' && ev.pass && !ev.assisted && earned.includes(before)) days.add(day);
        ok(c.state !== 'retained' || days.size >= 2, 'retained too early\n' + log.join('\n'));
        day = Domain.addDays(day, rnd(3));
      }
    }
  });
  add('learning', 'A change leaves the card it was given alone, is logged once after the older records, and gives its reason in both languages', () => {
    const events = [{ type: 'mark-confused' }, { type: 'attempt' }, { type: 'override', to: 'new' },
      ...['teachback', 'check'].flatMap((type) => [{ type, pass: true, assisted: true }, { type, pass: true }, { type, pass: false }])];
    const plain = (s) => s.replace(/\u00a0/g, ' ');
    const old = { history: [{ date: later(-9), event: 'save' }], reviews: [{ date: later(-5), event: 'check', rating: 3 }], overrides: [{ date: later(-7), to: 'explained' }] };
    STATES.forEach((from) => events.forEach((ev) => [0, 1].forEach((checksPassed) => {
      const what = `${from} + ${JSON.stringify(ev)}`, { card: c, reason, why } = go(Object.freeze(card(from, { checksPassed, ...old })), ev);
      if (!reason) return;
      same(c.history.length, 2, what + ': history');
      Object.keys(old).forEach((k) => same(c[k][0], old[k][0], `${what}: the older record in ${k}`));
      I18n.set('en');
      const p = Object.assign({}, why.p);
      ['date', 'next'].forEach((k) => { if (p[k]) p[k] = I18n.date(p[k]); });
      ['from', 'to'].forEach((k) => { if (p[k]) p[k] = t('state.' + p[k]); });
      same(plain(reason), plain(t('why.' + why.key, p)), what + ': the logged reason and the one on screen');
      I18n.set('zh');
      ok(!/\{\w+\}/.test(t('why.' + why.key, p)), `${what}: why.${why.key} has an empty placeholder`);
    })));
  });
  add('learning', 'The queue holds what is due: checks first, then confused, then practice, the oldest first', () => {
    const c = (id, state, due) => ({ id, state, due });
    const cards = [c('p1', 'practicing', later(0)), c('new', 'new', later(-9)), c('c2', 'confused', later(0)), c('soon', 'explained', later(1)), c('p0', 'practicing', later(-5)),
      c('k2', 'retained', later(0)), c('c1', 'confused', later(-2)), c('k1', 'explained', later(-1)), c('never', 'practicing', null)];
    same(Domain.queue(cards, D0).map((x) => x.id), ['k1', 'k2', 'c1', 'c2', 'p0', 'p1'], 'order');
    same(['explained', 'retained', 'practicing'].map((s) => Domain.isCheckDue(c('', s, D0), D0)), [true, true, false], 'a check is due');
    same(Domain.isCheckDue(c('', 'explained', later(1)), D0), false, 'a check is due tomorrow');
  });
  add('learning', 'Help opens one level at a time; levels 3 and 4 need an attempt', () => {
    same(Domain.LADDER.map((l) => l.id), ['hint', 'pointer', 'step', 'full'], 'order');
    const row = (opened, tried, ...want) => same([0, 1, 2, 3].map((i) => Domain.levelState(opened, i, tried)), want, `${opened} open, ${tried ? 'with' : 'no'} attempt`);
    row(0, false, 'next', 'later', 'later', 'later');
    row(1, false, 'open', 'next', 'later', 'later');
    row(2, false, 'open', 'open', 'needs-attempt', 'later');
    row(2, true, 'open', 'open', 'next', 'later');
    row(3, false, 'open', 'open', 'open', 'needs-attempt');
    row(3, true, 'open', 'open', 'open', 'next');
    row(4, true, 'open', 'open', 'open', 'open');
  });
  add('learning', 'Arithmetic is done by code: the midpoint formula and its steps', () => {
    const E = Domain.midpointElasticity, up = E(40, 60, 120, 80);
    same([up.E, up.abs, up.kind, up.steps.length], [-1, 1, 'unit elastic', 7], '40 to 60');
    same(E(60, 40, 80, 120).abs, up.abs, 'the way back');
    same([E(10, 12, 100, 60).kind, E(10, 12, 100, 95).kind], ['elastic', 'inelastic'], 'kinds');
  });

  // ---------- help and grading on the sample course (data.js, grade.js, samples.js) ----------
  const LANGS = ['en', 'zh'];
  const points = (key) => APP_DATA.ai.keyPoints[key] || [];
  const kpsOf = (c) => c.keyPoints || points(c.ladderKey);
  const followOf = (c) => c.followUp || APP_DATA.ai.followUps[c.ladderKey];
  const passes = (text, kps) => Domain.teachbackPasses(Grade.grade(text, kps));
  add('course', 'A hint never gives the answer: levels 1 to 3 repeat no sentence of level 4 and would not pass', () => LANGS.forEach((l) => {
    I18n.set(l);
    Object.entries(APP_DATA.ai.ladder).forEach(([key, steps]) => {
      same(steps.length, Domain.LADDER.length, `levels of ${key}`);
      ok(points(key).length, `${key} has no key points to compare with`);
      const text = steps.map((s) => Content.local(s.text)), answer = Grade.pieces(text[3]).filter((s, i) => i % 2 === 0 && s.trim().length > 12);
      text.slice(0, 3).forEach((s, i) => {
        const where = `${l} ${key}, level ${i + 1}`;
        answer.forEach((a) => ok(!s.includes(a.trim()), `${where} repeats the answer: ${a}`));
        ok(!passes(s, points(key)), `${where} covers every key point: ${s}`);
      });
    });
  }));
  add('course', 'The sample answers are graded as meant: the first misses a point, the second passes', () => Object.entries(SAMPLES).forEach(([id, langs]) => LANGS.forEach((l) => {
    const c = APP_DATA.cards.find((x) => x.id === id), s = langs[l], where = `${id} ${l}`;
    const pair = (texts, kps, what) => same(texts.map((x) => passes(x, kps)), [false, true], `${where} ${what}`);
    if (c.check) pair(s.check, c.check.keyPoints, 'check');
    pair(s.teach, kpsOf(c), 'teach-back');
    ok(Grade.answersFollowUp(s.follow, followOf(c)), `${where}: the follow-up answer should pass`);
    ok(!Grade.answersFollowUp(l === 'zh' ? '我不知道' : 'I do not know', followOf(c)), `${where}: “I do not know” should not pass the follow-up`);
  })));
  add('course', 'Grading: an unrelated answer covers nothing, a contradiction never passes, marks stand on the student’s words', () => {
    const kps = points('measure'), good = SAMPLES.c2.en.teach[1];
    ['', 'I like the blue one.', '今天天气很好。'].forEach((s) => same(Grade.grade(s, kps).covered, [], `covered by “${s}”`));
    const wrong = Grade.grade(`${good} So demand is inelastic when elasticity is greater than 1.`, kps);
    same([wrong.contradictions.length, Domain.teachbackPasses(wrong)], [1, false], 'an answer with a contradiction');
    const { covered } = Grade.grade(good, kps), parts = Grade.pieces(good);
    same(parts.join(''), good, 'the pieces put together');
    ok(covered.every((k) => k.at.length && k.at.every((i) => parts[i] && parts[i].trim())), 'every covered point names a sentence of the answer');
    ok(Domain.teachbackPasses({ missing: [{ essential: false }], contradictions: [] }), 'a missing optional point does not block a pass');
  });
  add('course', 'Every AI output, key point, card and term leads back to a passage that exists', () => {
    const D = APP_DATA, bad = [], has = (rows, id) => rows.some((x) => x.id === id);
    const at = (where, ids) => { if (!ids || !ids.length) bad.push(where + ' has no source'); else ids.filter((a) => !has(D.passages, a)).forEach((a) => bad.push(`${where}: no passage ${a}`)); };
    D.passages.forEach((p) => has(D.sources, p.sourceId) || bad.push(`${p.id}: no source ${p.sourceId}`));
    D.sources.forEach((s) => has(D.courses, s.courseId) || bad.push(`${s.id}: no course ${s.courseId}`));
    D.cards.forEach((c) => { at('card ' + c.id, c.anchors); at('points of ' + c.id, [...kpsOf(c), ...((c.check || {}).keyPoints || [])].map((k) => k.anchor)); });
    [...D.glossary, ...D.practice].forEach((x) => at(x.id, x.anchors));
    Object.entries(D.ai.keyPoints).forEach(([k, l]) => at('points of ' + k, l.map((x) => x.anchor)));
    Object.entries(D.ai.ladder).forEach(([k, l]) => l.forEach((x, i) => { if (x.anchors || i === 1) at(`${k}, level ${i + 1}`, x.anchors); }));
    ['explain', 'breakdown', 'calc'].forEach((k) => at('ai.' + k, Object.keys(D.ai[k])));
    Object.entries(D.ai.explainFrom).forEach(([k, ids]) => { at('explanation of ' + k, ids); if (ids[0] !== k) bad.push(`the explanation of ${k} does not name it first`); });
    D.ai.asks.forEach((a) => a.answer.forEach((x, i) => at(`answer to “${a.q}”, part ${i + 1}`, x.anchors)));
    none(bad, 'broken source links');
  });

  // ---------- the schedule of a day (plan.js) ----------
  const planned = (cards, more) => ({ courses: [{ id: 'a', exam: null }, { id: 'b', exam: later(20) }, { id: 'c', exam: later(5) }], passages: [{ id: 'p' }], cards, sessions: [], review: {}, ...more });
  const one = (id, state, more) => ({ id, courseId: 'a', state, due: D0, anchors: ['p'], history: [], ...more });
  const idsOf = (data, day = D0) => Plan.today(data, day).map((r) => r.card.id);
  add('schedule', 'Checks come first, then confused, practising and new cards; the nearest exam first, then what waited longest', () => {
    const d = planned([one('n', 'new'), one('p', 'practicing'), one('f', 'confused'), one('e', 'explained'), one('old', 'explained', { due: later(-3) }), one('b', 'explained', { courseId: 'b' }), one('c', 'retained', { courseId: 'c' }), one('later', 'explained', { due: later(1) })]);
    same(idsOf(d), ['c', 'b', 'old', 'e', 'f', 'p', 'n'], 'the order');
    same(Plan.today(d, D0).map((r) => r.tier), [1, 1, 1, 1, 2, 2, 3], 'the ranks');
  });
  add('schedule', 'An exam changes the order and the reason, never a date, and is silent when it is far away or over', () => {
    const at = (day) => { const d = planned([one('x', 'explained', { courseId: 'c', due: later(-40) })]), was = JSON.stringify(d), r = Plan.today(d, day)[0]; same(JSON.stringify(d), was, 'the data'); return r.exam; };
    same([at(D0), at(later(5)), at(later(6)), at(later(-26))], [{ key: 'exam', p: { n: 5 } }, { key: 'examToday', p: {} }, null, null], 'the exam');
  });
  add('schedule', 'At most five new cards a day, counted together with those already started today', () => {
    const news = Array.from({ length: 9 }, (_, i) => one('n' + i, 'new', { due: null }));
    same(idsOf(planned(news)).length, 5, 'on a new day');
    news[0] = one('n0', 'practicing', { due: null, history: [{ date: D0, from: 'new', to: 'practicing', event: 'attempt' }] });
    same(idsOf(planned(news)), ['n1', 'n2', 'n3', 'n4'], 'after the first');
    // To save a card is not to start it, on this day or the day before.
    const saved = (date) => Array.from({ length: 7 }, (_, i) => one('s' + i, 'new', { history: [{ date, from: 'new', to: 'new', event: 'save' }] }));
    const d = planned(saved(D0)); same([idsOf(d).length, Plan.changes(d, D0), Plan.firstDay(d, D0)], [5, [], D0], 'cards saved today');
    const e = planned(saved(later(-1))); e.cards[0].history.push({ date: D0, from: 'new', to: 'practicing', event: 'attempt' }); e.cards[0].state = 'practicing'; e.cards[0].due = later(1);
    same(idsOf(e).length, 4, 'cards saved yesterday, one of them started');
  });
  add('schedule', 'A practised card without a date comes back the next day, and an answered card is done for the day', () => {
    const d = planned([one('x', 'practicing', { due: null, history: [{ date: D0, from: 'new', to: 'practicing', event: 'attempt' }] }), one('y', 'practicing')], { review: { y: { date: D0, page: 'result', tries: 1, result: {} } } });
    same([idsOf(d), idsOf(d, later(1))], [[], ['y', 'x']], 'today and tomorrow');
    same(Plan.coming(d, D0).map((x) => [x.date, x.n]), [[later(1), 2]], 'the days ahead');
    same(Plan.changes(d, D0).map((x) => [x.card.id, x.next]), [['x', later(1)], ['y', later(1)]], 'what the day changed');
  });
  add('schedule', 'A card set to “I can explain this” by hand that never had a date is not promised for a day', () => {
    const d = planned([one('x', 'explained', { due: null })]);
    same([idsOf(d), Plan.coming(d, D0), Plan.nextDay(d.cards[0], D0)], [[], [], null], 'the card');
  });
  add('schedule', 'Every card of Today has a reason in both languages, and no card is without a next day', () => {
    const d = clone(APP_DATA), bad = [];
    for (let n = 0; n < 40; n += 1) {
      const day = later(n), rows = Plan.today(d, day);
      rows.forEach((r) => [r.reason, r.exam].filter(Boolean).forEach((x) => { if (!I18n.has('due.' + x.key)) bad.push(`${day} ${r.card.id} ${x.key}`); }));
      d.cards.forEach((c) => { if (!rows.some((r) => r.card === c) && !(Plan.nextDay(c, day) > day)) bad.push(`${day} ${c.id}: no next day`); });
    }
    none(bad, 'gaps in the schedule');
  });
  add('schedule', 'A passage that was missed on three days is named, until a card on it is explained', () => {
    const miss = (n) => ({ card: 'x', event: 'check', pass: false, date: later(n) }), d = planned([one('x', 'practicing')], { sessions: [miss(0), miss(0), miss(2)] });
    same(Plan.stuck(d, d.cards[0]), null, 'two days');
    d.sessions.push({ card: 'x', event: 'teach-back', keyPoints: '1/3', date: later(4) });
    same(Plan.stuck(d, d.cards[0]), { passage: 'p', days: 3 }, 'three days');
    d.cards[0].history.push({ date: later(5), from: 'practicing', to: 'explained' });
    same(Plan.stuck(d, d.cards[0]), null, 'after it was explained');
  });
  add('schedule', 'The day follows the calendar from the day the data was made, never back, and a demo day comes on top', () => {
    const real = Store.calendar.today, at = (day, d) => { Store.calendar.today = () => day; try { return Store.today(d); } finally { Store.calendar.today = real; } };
    const d = { start: D0, since: '2030-01-10', dayOffset: 0 };
    same([at('2030-01-10', d), at('2030-01-12', d), at('2030-01-01', d), at('2030-01-12', { ...d, dayOffset: 3 })], [D0, later(2), D0, later(5)], 'the day');
  });

  add('schedule', 'a card whose follow-up question was answered is done for the day, one that still waits for it is not', () => {
    const d = clone(APP_DATA), at = (page, more) => { d.review.c6 = { date: '2026-12-17', page, more, tries: 1, result: { missing: [], covered: [], contradictions: [] } }; return Plan.answered(d, 'c6', '2026-12-17'); };
    same([at('done', true), at('result', true), at('result', false), at('follow', true)], [true, false, true, false]);
  });
  add('saved data', 'Undo after a deletion puts back all of it and nothing else', () => {
    const d = clone(APP_DATA), was = clone(d);
    Links.remove(d, { type: 'card', id: 'c1' }); Links.remove(d, { type: 'note', id: d.notes[0].id });
    const now = clone(d); Store.undo(d, was, now); same(d, was, 'nothing in between');
    Links.remove(d, { type: 'card', id: 'c1' });
    const then = clone(d); d.notes.push({ id: 'later', text: 'Written since' }); d.cards[0].note = 'Changed since'; Store.undo(d, was, then);
    same([d.cards.map((c) => c.id), d.notes.some((n) => n.id === 'later'), d.cards[1].note], [was.cards.map((c) => c.id), true, 'Changed since'], 'what was written in between stays');
  });
  // ---------- saved data, the day, ids (store.js) ----------
  // What an older version saved, with something of the student's in every collection.
  function oldData() {
    const d = clone(APP_DATA), project = d.projects[0];
    delete d.dayOffset;
    Object.assign(d, { ai: {}, practice: [] });
    d.courses.forEach((c) => delete c.short);
    d.courses[2].neverSend = true;
    d.glossary.forEach((g) => delete g.courseId);
    d.glossary[0].locked = !d.glossary[0].locked;
    delete d.cards[1].check;
    Object.assign(d.cards[0], { state: 'retained', note: 'Mine', due: null });
    d.cards.push({ id: 'c11', courseId: 'econ', text: 'My question', anchors: ['p4'], state: 'confused', due: D0, history: [{ date: D0, from: 'new', to: 'confused' }] });
    d.glossary.push({ id: 'g13', term: 'skewed', translation: '偏态', definition: '', field: 'Economics', anchors: ['p-st6'], locked: true });
    d.notes.push({ id: 'n1', passageId: 'p1', text: 'My note', date: D0 });
    d.annotations.push({ id: 'a1761', passageId: 'p2', color: 'y', quote: 'demand is elastic' });
    d.highlighterMeaning.y = 'My own word';
    d.translatedPages['s-ch5'].push(114);
    d.provider = { name: 'Mine', url: 'https://example.org' };
    d.review = { c1: { date: D0, page: 'result', text: 'Submitted', tries: 1 }, c2: { date: D0, page: 'ask', text: 'Half an answer', tries: 0 }, c3: { date: D0, page: 'done', text: 'Every point', fu: 'And why', tries: 1 } };
    d.help = { c1: { date: D0, opened: 4, attempt: 'Submitted', se: 'One step' }, 'ask-p4': { date: D0, opened: 2, attempt: 'My attempt', se: '' } };
    d.sessions = [{ card: 'c1', event: 'self-explain', text: 'One step', date: D0 }];
    Object.assign(project, { checked: true });
    delete project.tasks; delete project.activity; delete d.actingAs; delete d.reviewedOn; delete d.taskNotes;
    project.questions.forEach((q) => { q.owner = { me: 'You', m2: 'Lin Xiao', m3: 'Zhou Zihan' }[q.owner]; });
    project.questions.unshift({ id: 'q9', text: 'Find evidence', claim: 'A claim', owner: 'You', status: 'open', fromClaim: true });
    project.draft[1].claims[1].status = 'own';
    d.mine = { anything: 1 };
    return d;
  }
  // The same without the collections that the oldest data does not have.
  const bareData = () => { const d = oldData(); ['help', 'review', 'notes', 'sessions', 'projects'].forEach((k) => delete d[k]); return d; };
  add('saved data', 'Loading the data of an older version keeps everything the student has', () => {
    const old = oldData(), d = Store.migrate(clone(old), APP_DATA), lost = [];
    const compare = (a, b, path) => Object.keys(a).forEach((k) => {
      const at = `${path}.${k}`;
      if (['.ai', '.practice', '.regions'].includes(at) || at === '.glossary.12.field' || /^\.projects\.0\.questions\.\d+\.owner$/.test(at)) return; // the app's own content, and the fields steps 1 and 3 change
      if (a[k] && typeof a[k] === 'object' && b[k]) compare(a[k], b[k], at); else if (a[k] !== b[k]) lost.push(`${at}: ${a[k]} became ${b[k]}`);
    });
    compare(old, d, '');
    none(lost, 'changed values');
    const words = (event) => d.sessions.filter((s) => s.event === event).map((s) => `${s.card}: ${s.text}`);
    same([words('answer'), words('follow-up'), words('attempt')], [['c1: Submitted', 'c3: Every point'], ['c3: And why'], ['ask-p4: My attempt']], 'the answers now in the records');
  });
  add('saved data', 'Loading fills what is new from the defaults, places old terms in their course, and is safe to repeat', () => {
    const d = Store.migrate(bareData(), APP_DATA), term = d.glossary.find((g) => g.id === 'g13');
    same([d.dayOffset, d.help, d.review, d.notes.length, d.sessions], [0, {}, {}, APP_DATA.notes.length, []], 'new collections');
    same(d.courses.map((c) => c.short), APP_DATA.courses.map((c) => c.short), 'a new field of the sample records');
    ok(d.cards[1].check && d.ai.ladder && d.practice.length && d.projects.length, 'the new content is there');
    same([term.courseId, term.field], ['stat', 'Statistics'], 'course and field of an old term');
    same(Store.migrate(clone(d), APP_DATA), d, 'a second load');
    same(d.version, Store.fresh(APP_DATA).version, 'version');
    ok(!('version' in APP_DATA), 'the sample itself must not change');
  });
  add('saved data', 'A later version brings its new fields and sample records; what the student deleted stays deleted', () => {
    const next = clone(APP_DATA), [project] = next.projects;
    project.links = []; project.members[1].role = 'editor'; project.questions[0].kind = 'data'; next.cards[1].check.rubric = 'r';
    next.passages.splice(1, 0, Object.assign(clone(next.passages[0]), { id: 'p-new' }));
    next.ai.related.p1 = ['p-new'];
    const now = Store.fresh(APP_DATA);
    now.cards = now.cards.filter((c) => c.id !== 'c5');
    now.projects[0].members[2].role = 'mine';
    [now, oldData()].forEach((data, i) => {
      const d = Store.migrate(data, next), [p] = d.projects, q = p.questions.find((x) => x.id === 'q1'), where = i ? 'old data' : 'data of this version';
      same([p.links, p.members[1].role, p.members[2].role, q.kind, d.cards.find((c) => c.id === 'c2').check.rubric], [[], 'editor', i ? undefined : 'mine', 'data', 'r'], `${where}: fields inside records`);
      same(d.passages.slice(0, 3).map((x) => x.id), ['p1', 'p-new', 'p2'], `${where}: a new passage, in its place`);
      d.passages = d.passages.filter((x) => x.id !== 'p-new');
      same(Store.migrate(d, next).passages.some((x) => x.id === 'p-new'), false, `${where}: the new passage after it was deleted`);
    });
    ok(!now.cards.some((c) => c.id === 'c5'), 'a card the student deleted came back');
  });
  add('saved data', 'The day is live: it starts on 17 December, and the queue follows when it moves', () => {
    const d = Store.fresh(APP_DATA), c7Due = () => Domain.queue(d.cards, Store.today(d)).some((c) => c.id === 'c7');
    same([Store.today(d), c7Due()], [D0, false], 'the first day');
    d.dayOffset = 2;
    same([Store.today(d), c7Due()], [later(2), true], 'two days later');
    d.dayOffset = 15;
    same(Store.today(d), '2027-01-01', 'into the next year');
    same([Domain.addDays('2028-02-28', 1), Domain.daysBetween('2026-03-01', '2026-04-01')], ['2028-02-29', 31], 'calendar');
  });
  add('saved data', 'Ids are used once in the sample course, and a new id never repeats', () => {
    const bad = Object.entries(APP_DATA).filter(([, v]) => Array.isArray(v)).flatMap(([k, v]) => v.filter((x, i) => v.findIndex((y) => y.id === x.id) !== i).map((x) => `${k}: ${x.id}`));
    none(bad, 'repeated ids');
    same(new Set(Array.from({ length: 5000 }, () => Store.newId('c'))).size, 5000, 'different ids');
  });

  // ---------- accounts (auth.js, store.js) ----------
  const ANN = { name: ' Ann ', email: 'Ann@Example.org', password: 'correct horse' };
  // A device of its own for one check. Few rounds of hashing keep it fast; the real number has its own check.
  function accounts(more) {
    if (!crypto.subtle) skip('This page has no WebCrypto: open it on localhost or over https.');
    const disk = Store.memory(), options = Object.assign({ storage: () => disk, crypto, iterations: 1000 }, more);
    return { disk, repo: Auth.local(options), again: () => Auth.local(options), text: () => disk.getItem(Auth.KEY) || '' };
  }
  const refused = async (promise, error, field) => { const r = await promise; same([r.ok, r.error, r.field], [false, error, field], error); };
  const who = async (repo) => (await repo.current()).user;
  add('accounts', 'Create an account, sign out, sign in: the session survives a reload, and the guest is who is left', async () => {
    const { repo, again } = accounts();
    same(await who(repo), Auth.GUEST, 'a new device');
    const { ok: done, user } = await repo.register(ANN);
    same([done, user.name, user.email, Object.keys(user)], [true, 'Ann', 'ann@example.org', ['id', 'name', 'email']], 'the new user');
    same(await who(again()), user, 'after a reload');
    same((await repo.logout()).user, Auth.GUEST, 'signed out');
    same(await who(again()), Auth.GUEST, 'after a reload, signed out');
    same((await repo.login({ email: ' ＡＮＮ@example.org ', password: ANN.password })).user, user, 'signed in, the email typed differently');
    same([(await repo.guest()).user, await who(repo)], [Auth.GUEST, Auth.GUEST], 'looking around as a guest');
  });
  add('accounts', 'An email has one account, whatever its capitals, also when two pages register at the same moment', async () => {
    const { repo, again, text } = accounts();
    const both = await Promise.all([repo.register(ANN), again().register({ ...ANN, name: 'Other' })]);
    same(both.filter((r) => r.ok).length, 1, 'accounts made at the same moment');
    await refused(repo.register({ ...ANN, email: 'ANN@EXAMPLE.ORG' }), 'acc.errTaken', 'email');
    same(JSON.parse(text()).users.length, 1, 'accounts on the device');
  });
  add('accounts', 'A wrong password and an unknown email get the same answer, and nobody is signed in', async () => {
    const { repo } = accounts();
    await repo.register(ANN); await repo.logout();
    await refused(repo.login({ email: ANN.email, password: ANN.password.toUpperCase() }), 'acc.errWrong', 'password');
    await refused(repo.login({ email: 'nobody@example.org', password: ANN.password }), 'acc.errWrong', 'password');
    same(await who(repo), Auth.GUEST);
  });
  add('accounts', 'What is wrong with a form is named for each field; a password needs 8 characters and nothing more', async () => {
    const { repo, text } = accounts(), { faults } = repo;
    same(faults({ name: ' ', email: 'ann@', password: '1234567' }, true), { name: 'acc.errName', email: 'acc.errEmail', password: 'acc.errShort' }, 'a new account');
    same(faults({ name: '林', email: 'a@b.cn', password: '一二三四五六七八' }, true), {}, 'eight characters');
    same(faults({ email: 'a@b.cn', password: '' }, false), { password: 'acc.errPassword' }, 'signing in');
    same(faults({ email: 'a@b.cn', password: 'short' }, false), {}, 'signing in does not tell the rule');
    await refused(repo.register({ ...ANN, password: 'short' }), 'acc.errShort', 'password');
    same(text(), '', 'what was stored');
  });
  add('accounts', 'A password is stored only as a salted PBKDF2 hash with at least 310,000 rounds', async () => {
    const { repo, text } = accounts({ iterations: undefined });
    await repo.register(ANN);
    await repo.register({ ...ANN, email: 'bo@example.org' });
    const { users: [a, b] } = JSON.parse(text()), hidden = [ANN.password, encodeURIComponent(ANN.password), [...new TextEncoder().encode(ANN.password)].map((x) => x.toString(16)).join('')];
    same(Object.keys(a), ['id', 'name', 'email', 'salt', 'iterations', 'createdAt', 'hash'], 'what is kept');
    ok(a.iterations >= 310000 && a.salt.length === 32 && a.hash.length === 64, `${a.iterations} rounds, ${a.salt.length / 2} bytes of salt, ${a.hash.length / 2} of hash`);
    ok(a.salt !== b.salt && a.hash !== b.hash, 'the same password of two people gives two hashes');
    hidden.forEach((x) => ok(!text().toLowerCase().includes(x.toLowerCase()), 'the password can be read in the storage'));
  });
  add('accounts', 'Without WebCrypto or storage there are no accounts, never a plain password; the guest goes on', async () => {
    const disk = Store.memory(), rows = [];
    disk.setItem = (...row) => rows.push(row);
    for (const [options, why] of [[{ storage: () => disk, crypto: {} }, 'acc.noCrypto'], [{ storage: () => disk, crypto: undefined }, 'acc.noCrypto'], [{ storage: () => { throw new Error('blocked'); }, crypto: { subtle: {} } }, 'acc.noStorage']]) {
      const repo = Auth.local(options);
      same(repo.unavailable(), why);
      await refused(repo.register(ANN), why); await refused(repo.login(ANN), why);
      same([await who(repo), (await repo.guest()).ok], [Auth.GUEST, true], 'the guest');
    }
    same(rows, [], 'what was stored');
  });
  add('accounts', 'An account that could not be saved is not announced', async () => {
    const full = Store.memory(); full.setItem = () => { throw new Error('full'); };
    await refused(accounts({ storage: () => full }).repo.register(ANN), 'acc.errSave');
  });
  add('accounts', 'When the form is not ready any more, nothing comes of it: no account and no session', async () => {
    const { repo, text } = accounts(), no = () => false;
    await refused(repo.register(ANN, no), 'acc.errSave'); same(text(), '', 'what was stored');
    await repo.register(ANN); await repo.logout(); const before = text();
    await refused(repo.login(ANN, no), 'acc.errSave'); same(text(), before, 'what was stored after signing in');
  });
  add('accounts', 'Damaged accounts stop nobody: the guest goes on, an incomplete record is passed over and kept', async () => {
    const { disk, repo, text } = accounts(), { warn } = console;
    console.warn = () => {};
    try {
      for (const bad of ['{"users":null}', '{"users":{}}', '5', '[]', '{"users":[null],"session":"u-1"}', '{"users":[{"id":"u-1","email":"ann@example.org"}],"session":"u-1"}']) {
        disk.setItem(Auth.KEY, bad);
        same(await who(repo), Auth.GUEST, bad); await refused(repo.login(ANN), 'acc.errWrong', 'password');
      }
    } finally { console.warn = warn; }
    same((await repo.register(ANN)).ok, true, 'a new account beside it');
    same(JSON.parse(text()).users.map((u) => u.id === 'u-1'), [true, false], 'the records');
  });
  add('accounts', 'Everybody has learning data of their own; a new account starts with the sample course', () => {
    const disk = Store.disk(((m) => () => m)(Store.memory())), open = (id) => Store.open(disk, id, APP_DATA);
    const of = (id, note) => { const { data } = open(id); data.cards[0].note = note; Store.save(disk, id, { data, route: { name: 'library' } }); };
    ok(!Store.touched(open('u-1').data, APP_DATA), 'a new account has the sample course as it is');
    of('guest', 'Guest'); of('u-1', 'Ann'); of('u-2', 'Bo');
    same(['guest', 'u-1', 'u-2', 'u-3'].map((id) => open(id).data.cards[0].note), ['Guest', 'Ann', 'Bo', APP_DATA.cards[0].note], 'notes');
    same([open('u-1').route, open('u-3').route], [{ name: 'library' }, undefined], 'the page that was open');
    ok(Store.touched(open('guest').data, APP_DATA), 'the guest has done something');
  });
  add('accounts', 'What the guest did is moved to the new account, not copied; without room it stays with the guest', () => {
    const storage = Store.memory(), disk = Store.disk(() => storage), note = (id) => Store.open(disk, id, APP_DATA).data.cards[0].note;
    const { data } = Store.open(disk, 'guest', APP_DATA);
    data.cards[0].note = 'Mine';
    Store.save(disk, 'guest', { data });
    const put = storage.setItem;
    storage.setItem = () => { throw new Error('full'); };
    same([Store.move(disk, 'guest', 'u-1'), note('guest'), note('u-1')], [false, 'Mine', APP_DATA.cards[0].note], 'no room');
    storage.setItem = put;
    same([Store.move(disk, 'guest', 'u-1'), note('guest'), note('u-1')], [true, APP_DATA.cards[0].note, 'Mine'], 'moved');
  });
  add('accounts', 'Data saved before there were accounts is the guest’s, and nobody else’s', () => {
    const disk = Store.disk(((m) => () => m)(Store.memory()));
    disk.write(Store.KEY, { dev: 'phone', data: oldData(), route: { name: 'projects' } });
    const first = Store.open(disk, 'guest', APP_DATA), other = Store.open(disk, 'u-1', APP_DATA);
    same([first.data.cards[0].note, first.route.name, other.data.cards[0].note], ['Mine', 'projects', APP_DATA.cards[0].note]);
    first.data.cards[0].note = 'Newer';
    Store.save(disk, 'guest', first);
    same(Store.open(disk, 'guest', APP_DATA).data.cards[0].note, 'Newer', 'after it has a key of its own');
  });
  add('accounts', 'Data from before there were accounts stays in its old place until the guest has a place of their own', () => {
    const disk = Store.disk(((m) => () => m)(Store.memory())), note = () => Store.open(disk, 'guest', APP_DATA).data.cards[0].note;
    disk.write(Store.KEY, { lang: 'en', data: oldData(), route: { name: 'projects' } });
    Store.save(disk, 'u-1', Store.open(disk, 'u-1', APP_DATA)); Store.saveSettings(disk, { lang: 'zh' });
    same([note(), disk.read(Store.KEY).lang], ['Mine', 'zh'], 'somebody else is saved first');
    Store.save(disk, 'guest', Store.open(disk, 'guest', APP_DATA)); Store.saveSettings(disk, { lang: 'zh' });
    same([note(), disk.read(Store.KEY)], ['Mine', { lang: 'zh' }], 'the guest is saved');
  });
  add('accounts', 'Saved text that cannot be read is set aside, not written over', () => {
    const storage = Store.memory(), kept = [], { warn } = console;
    storage.setItem('k', '{"half');
    const put = storage.setItem; storage.setItem = (k, v) => { kept.push([k.replace(/\d+$/, ''), v]); put(k, v); };
    console.warn = () => {};
    try { same([Store.disk(() => storage).read('k'), storage.getItem('k'), kept], [null, null, [['k.broken-', '{"half']]]); } finally { console.warn = warn; }
    // No room for a copy: the text stays, and nothing is written there.
    storage.setItem = (k, v) => { if (k.includes('broken')) throw new Error('full'); put(k, v); }; put('k', '{"half');
    const disk = Store.disk(() => storage);
    same([disk.read('k'), disk.write('k', 'new'), storage.getItem('k')], [null, false, '{"half'], 'without room for a copy');
  });

  add('accounts', 'Data that this version cannot open is set aside, and the app starts with the sample course', () => {
    const storage = Store.memory(), { warn } = console, text = '{"data":{"version":3,"cards":7}}', kept = [];
    storage.setItem('studyproto.v6.u-9', text);
    const put = storage.setItem; storage.setItem = (k, v) => { kept.push([k.replace(/\d+$/, ''), v]); put(k, v); };
    console.warn = () => {};
    let got; try { got = Store.open(Store.disk(() => storage), 'u-9', APP_DATA); } finally { console.warn = warn; }
    same([got.bad, got.data.cards.length === APP_DATA.cards.length, kept], [true, true, [['studyproto.v6.u-9.broken-', text]]]);
    ok(!Store.open(Store.disk(() => Store.memory()), 'u-9', APP_DATA).bad, 'nothing saved is no fault');
  });

  // ---------- words (i18n.js, MICROCOPY.md, content-zh.js) ----------
  // Keys the code puts together at run time, by their start. A new t('some.' + x) needs a row here.
  const MADE = {
    'add.err': () => ['Type', 'Image', 'Old', 'Locked', 'Broken', 'Big', 'Long', 'Empty', 'Scan', 'Offline', 'Browser'], 'state.': () => STATES, 'nav.': () => ['today', 'library', 'projects', 'focus', 'chat'],
    'help.': () => Domain.LADDER.map((l) => l.id), 'role.': () => Domain.LADDER.map((l) => l.id),
    'why.': () => ['markConfused', 'markConfusedAt', 'markConfusedPaused', 'attempt', 'tbAssisted', 'tbPass', 'tbFailStill', 'tbFailMoved', 'checkAssisted', 'checkSameDay', 'checkPassed', 'checkFailed', 'checkFailedAny', 'retained', 'retainedAgain', 'override', 'saved', 'tbPassSelf', 'tbFailSelf', 'checkFailedSelf'],
    'due.': () => ['check', 'checkLate', 'marked', 'markedToday', 'confused', 'failed', 'practice', 'new', 'exam', 'examToday'],
    'work.': () => [...Tasks.STATES.map((s) => 'state.' + s), ...['create', ...Object.keys(Tasks.RULES)].map((e) => 'ev.' + e), ...['draft', 'card', 'source'].map((x) => 'type.' + x), ...['submit', 'review', 'card'].map((x) => 'did.' + x)],
  };
  // The words of the pages stand at the top of their files, as W in model.js and Object.assign(W, {…}) in the others.
  async function pageWords(read, files) {
    const W = {}, twice = []; let rest = await read('index.html');
    for (const f of files) {
      const s = await read(f), at = s.search(/const W = \{|Object\.assign\(W, \{/); if (at < 0) { rest += s; continue; }
      let i = s.indexOf('{', at), depth = 0, quote = ''; const from = i;
      for (; i < s.length; i++) { const c = s[i]; if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; } else if (c === "'" || c === '"' || c === '`') quote = c; else if (c === '/' && s[i + 1] === '/') i = s.indexOf('\n', i); else if (c === '{') depth++; else if (c === '}' && !--depth) break; }
      const own = Function('return ' + s.slice(from, i + 1))(); Object.keys(own).forEach((k) => { if (W[k]) twice.push(`${k} in ${W[k].file} and ${f}`); W[k] = { file: f, row: own[k] }; }); rest += s.slice(0, from) + s.slice(i + 1);
    }
    return { W, twice, rest };
  }
  const holes = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(' ');
  add('words', 'Every string has English and Chinese, with the same placeholders', () => {
    const bad = [];
    Object.entries(I18n.rows).forEach(([k, row]) => {
      const en = [].concat(row[0]), zh = row[1];
      if (row.length !== 2 || ![...en, zh].every((s) => typeof s === 'string' && s.trim())) bad.push(k + ': a text is missing');
      else if (en.some((s) => holes(s) !== holes(zh))) bad.push(`${k}: ${en.map(holes).join(' / ') || 'none'} in English, ${holes(zh) || 'none'} in Chinese`);
    });
    none(bad, 'incomplete strings');
  });
  add('words', 'The words of the pages: both languages, the same placeholders, each used and none missing', async ({ read, files }) => {
    const { W, twice, rest } = await pageWords(read, files), bad = twice.map((x) => 'twice: ' + x);
    Object.entries(W).forEach(([k, { row }]) => { const all = row.flat(); if (row.length !== 2 || !all.every((x) => typeof x === 'string' && x.trim())) bad.push(k + ': a text is missing'); else if (new Set(row.map((x) => holes([].concat(x)[1] || [].concat(x)[0]))).size > 1) bad.push(k + ': other placeholders'); });
    const start = [...rest.matchAll(/\bw\((?:'([\w-]+)' \+|`([\w-]+)\$\{)/g)].map((m) => m[1] || m[2]);
    Object.keys(W).forEach((k) => { if (!new RegExp(`['"\`]${k}['"\`]`).test(rest) && !start.some((x) => k.startsWith(x))) bad.push('not used: ' + k); });
    [...rest.matchAll(/\bw\('([\w-]+)'(?=[,)])/g)].forEach((m) => { if (!W[m[1]]) bad.push('no words ' + m[1]); });
    none(bad, 'problems');
  });
  add('words', 'MICROCOPY.md has the words of the pages as they are', async ({ read, files }) => {
    const { W } = await pageWords(read, files), doc = await read('../docs/MICROCOPY.md'), cell = (x) => [].concat(x).join(' / ').replace(/\|/g, '\\|');
    none(Object.entries(W).filter(([k, { row }]) => !doc.includes(`| \`${k}\` | ${cell(row[0])} | ${cell(row[1])} |`)).map(([k]) => k), 'rows that differ (node prototype/tools/words.js writes them)');
  });
  add('words', 'Every key the code uses exists, and every key is used', async ({ read, files }) => {
    const { rows } = I18n, used = new Set(), bad = [];
    const areas = [...new Set(Object.keys(rows).map((k) => k.split('.')[0]))].join('|');
    const whole = new RegExp(`(['"\`])((?:${areas})(?:\\.\\w+)+)\\1(?! \\+)`, 'g'), start = new RegExp(`['\`]((?:${areas})\\.)(?:' *\\+|\\$\\{)`, 'g');
    // The three first samples use the app's words too.
    for (const f of [...files.filter((x) => !/\/i18n\.js$/.test(x)), 'directions/shared/core.js', ...['a-broadsheet', 'b-index', 'c-lecture'].map((x) => `directions/${x}/view.js`)]) {
      const code = await read(f);
      [...code.matchAll(whole)].forEach((m) => { used.add(m[2]); if (!(m[2] in rows) && !f.startsWith('directions/')) bad.push(`${f}: no string ${m[2]}`); });
      [...code.matchAll(start)].forEach((m) => { if (!(m[1] in MADE) && !f.startsWith('directions/')) bad.push(`${f}: keys that start with ${m[1]} are put together; list them in checks.js (MADE)`); });
    }
    Object.entries(MADE).forEach(([area, names]) => names().forEach((n) => { used.add(area + n); if (!(area + n in rows)) bad.push('no string ' + area + n); }));
    bad.push(...Object.keys(rows).filter((k) => !used.has(k)).map((k) => 'not used: ' + k));
    none(bad, 'key problems');
  });
  add('words', 'MICROCOPY.md and i18n.js agree row by row: section, key, English, Chinese, note', async ({ read }) => {
    const code = await read('js/i18n.js'), doc = await read('../docs/MICROCOPY.md');
    const { rows, us } = I18n, tick = (s) => [].concat(s).map((x) => x.replace(/\{\w+\}/g, '`$&`')).join(' / ');
    const lines = (text, head, row) => { let sec = ''; return text.split('\n').flatMap((l) => { const h = head.exec(l), r = row.exec(l); if (h) sec = h[1]; return r ? [[sec, r[1], r[2] || '']] : []; }); };
    const inCode = lines(code, /^ {4}\/\/ ## (.*)$/, /^ {4}'([\w.]+)': \[.*\],(?: \/\/ (.*))?$/).filter(([, k]) => k in rows).slice(0, Object.keys(rows).length)
      .map(([sec, k, note]) => `${sec} | ${k} | ${tick(rows[k][0])} | ${tick(rows[k][1])} | ${note}`.trim());
    const tables = lines(doc.slice(doc.indexOf('# Strings by area')), /^## (.*)$/, /^\| `([\w.]+)` \| (.*?) \|$/).map((r) => r.map((x) => x.replace(/\\\|/g, '|')));
    // The document marks a count in its note; in the code the pair of texts shows it.
    const inDoc = tables.filter(([sec]) => !['Android app only', 'US English', 'Words of the pages'].includes(sec)).map((r) => r.join(' | ').replace('| Count: n = 1 / other.', '|').replace(/\|  /, '| ').trim());
    same(inCode.length, Object.keys(rows).length, 'rows of i18n.js that could be read');
    const at = inCode.findIndex((r, i) => r !== inDoc[i]);
    ok(at < 0 && inDoc.length === inCode.length, `different from row ${at < 0 ? inCode.length : at} on\ni18n.js       ${inCode[at]}\nMICROCOPY.md  ${inDoc[at < 0 ? inCode.length : at]}`);
    same(tables.filter(([sec]) => sec === 'US English').map(([, k, text]) => `${k} | ${text}`), Object.entries(us).map(([k, s]) => `${k} | ${tick(rows[k][0])} | ${tick(s)}`), 'the US table');
  });
  add('words', 'Everything in the sample course that has a translation slot has its Chinese', () => {
    const D = APP_DATA, all = new Set(), put = (...texts) => texts.filter(Boolean).forEach((s) => all.add(s));
    const bad = [], kp = (l) => (l || []).forEach((k) => { put(k.text); if (k.match && !k.matchZh) bad.push('no Chinese words to grade with: ' + k.text); });
    D.courses.forEach((c) => put(c.name, c.short));
    D.cards.forEach((c) => { put(c.text, c.note, (c.check || {}).prompt, (c.followUp || {}).q); kp(c.keyPoints); kp((c.check || {}).keyPoints); });
    Object.values(D.ai.keyPoints).forEach(kp);
    Object.values(D.ai.followUps).forEach((f) => put(f.q));
    Object.values(D.ai.ladder).forEach((l) => put(...l.map((s) => s.text)));
    put(D.ai.model, ...Object.values(D.ai.explain), ...Object.values(D.highlighterMeaning), ...D.glossary.map((g) => g.definition));
    Object.values(D.ai.breakdown).forEach((l) => put(...l.map((r) => r[1])));
    D.ai.asks.forEach((a) => put(a.q, ...a.answer.map((x) => x.text)));
    D.practice.forEach((q) => put(q.q, q.why, ...q.options.filter((o) => /[a-z]{2}/i.test(o))));
    D.projects.forEach((p) => put(p.name, ...p.questions.map((q) => q.text), ...p.tasks.flatMap((x) => [x.title, x.text, ...x.timeline.map((e) => e.note)])));
    I18n.set('zh');
    none([...bad, ...[...all].filter((s) => !/[\u3400-\u9fff]/.test(Content.local(s)))], 'texts without Chinese');
  });

  // ---------- the graph (layout.js) ----------
  // Made-up points in three courses: stars of a source with its cards, and some links across.
  function galaxy(n) {
    const nodes = Array.from({ length: n }, (_, i) => ({ key: 'n' + i, group: 'course ' + (Math.floor(i / 15) % 3) })), links = [];
    nodes.forEach((x, i) => { if (i % 15) links.push({ a: x.key, b: 'n' + (i - (i % 15)) }); if (i % 7 === 3) links.push({ a: x.key, b: 'n' + ((i * 11) % n) }); });
    return { nodes, links };
  }
  const gap = (at, a, b) => Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]);
  add('graph', '300 points: the picture comes to rest, always the same, with room around every point', () => {
    const { nodes, links } = galaxy(300), t0 = Date.now(), r = Layout.place(nodes, links), took = Date.now() - t0, keys = nodes.map((x) => x.key);
    ok(took < 2000, `it took ${took} ms`);
    ok(r.rest < 1, `a point still moved by ${r.rest} px in the last step`);
    same(Layout.place(nodes, links).at, r.at, 'a second time');
    const far = [], near = [];
    keys.forEach((a, i) => keys.slice(i + 1).forEach((b) => { const d = gap(r.at, a, b); far.push(d); if (d < Layout.SPACE * 0.75) near.push(`${a} and ${b}: ${Math.round(d)}`); }));
    none(near, 'points that lie over each other');
    const mean = (l) => l.reduce((s, x) => s + x, 0) / l.length;
    ok(mean(links.map((l) => gap(r.at, l.a, l.b))) < mean(far) / 2, 'connected points are not near each other');
  });
  add('graph', 'A new item leaves the picture as the student knows it, and a moved point stays where it was put', () => {
    const { nodes, links } = galaxy(60), { at } = Layout.place(nodes, links);
    const more = Layout.place([...nodes, { key: 'new', group: 'course 0' }], [...links, { a: 'new', b: 'n0' }], { from: at }).at;
    none(nodes.filter((x) => gap({ a: at[x.key], b: more[x.key] }, 'a', 'b') > 1.5 * Layout.SPACE).map((x) => x.key), 'points that went somewhere else');
    ok(gap(more, 'new', 'n0') < 3 * Layout.SPACE, 'the new point is not beside what it is connected to');
    same(Layout.place(nodes, links, { held: { n5: [400, -300] } }).at.n5, [400, -300], 'the moved point');
  });
  add('graph', 'One point, none, and a connection to something that is gone', () => {
    same(Object.keys(Layout.place([], []).at), [], 'none');
    ok(Layout.place([{ key: 'a', group: '' }], [{ a: 'a', b: 'gone' }, { a: 'a', b: 'a' }]).at.a.every(Number.isFinite), 'one point has no place');
  });
  add('graph', 'Labels never lie over each other, a point or the edge; the chosen one is always there', () => {
    const points = Array.from({ length: 120 }, (_, i) => ({ key: 'p' + i, x: 20 + ((i * 37) % 360), y: 20 + ((i * 53) % 500), r: 8, w: 60 + (i % 5) * 20, always: i === 77 }));
    const out = Layout.labels(points, 24, { left: 4, right: 396, top: 0, bottom: 540 }), at = points.filter((p) => out[p.key]).map((p) => ({ ...p, l: out[p.key].x, t: out[p.key].y }));
    ok(out.p77, 'the chosen point has no label');
    ok(at.length > 5 && at.length < points.length, at.length + ' labels');
    const rest = at.filter((p) => p.key !== 'p77');
    none(rest.filter((a) => at.some((b) => a !== b && a.l < b.l + b.w && a.l + a.w > b.l && a.t < b.t + 24 && a.t + 24 > b.t)).map((p) => p.key), 'labels over another one');
    none(rest.filter((a) => points.some((b) => b.key !== a.key && a.l < b.x + b.r && a.l + a.w > b.x - b.r && a.t < b.y + b.r && a.t + 24 > b.y - b.r)).map((p) => p.key), 'labels over a point');
    none(rest.filter((a) => a.l < 4 || a.l + a.w > 396 || a.t < 0 || a.t + 24 > 540).map((p) => p.key), 'labels over the edge');
  });
  add('graph', 'An arrow key goes to the nearest point on that side, and nowhere when there is none', () => {
    const at = { mid: [0, 0], right: [50, 10], far: [200, 0], up: [5, -80], left: [-60, 20] };
    same([[1, 0], [0, -1], [-1, 0]].map((d) => Layout.next(at, 'mid', d)), ['right', 'up', 'left'], 'right, up, left');
    same(Layout.next(at, 'far', [1, 0]), null, 'past the last one');
  });

  add('graph', 'A point that is pulled takes its neighbours along, and the forces do what their names say', () => {
    const nodes = 'abcdef'.split('').map((key) => ({ key, group: '' })), links = [{ a: 'a', b: 'b' }, { a: 'a', b: 'c' }, { a: 'd', b: 'e' }], from = Layout.place(nodes, links).at;
    const s = Layout.sim(nodes, links, { from }), to = [from.a[0] + 400, from.a[1]]; s.hold('a', to); for (let i = 0; i < 200; i++) s.step(0.3); const now = s.at();
    same(now.a, to.map((x) => Math.round(x * 10) / 10), 'the held point'); ok(gap(now, 'a', 'b') < 250 && now.b[0] > from.b[0] + 150, 'its neighbour stayed behind'); ok(!s.done, 'it cools while it is held');
    for (let i = 0; i < 400 && !s.done; i++) s.step(); ok(s.done && s.rest < 1, 'it does not come to rest');
    const long = Layout.place(nodes, links, { forces: { distance: 2.5 } }).at, wide = (at) => Math.max(...Object.values(at).map(([x, y]) => Math.hypot(x, y)));
    ok(gap(long, 'd', 'e') > gap(from, 'd', 'e') * 1.3, 'longer lines are not longer'); ok(wide(Layout.place(nodes, links, { forces: { center: 3 } }).at) < wide(from), 'a stronger middle does not draw together');
  });
  add('graph', 'Data from before the settings of the graph gets them, and keeps the points that were moved', () => {
    const old = Store.fresh(APP_DATA); old.graph = { moved: { 'c:c1': [5, 6] } }; const now = Store.migrate(old, APP_DATA); same([now.graph.moved, now.graph.set], [{ 'c:c1': [5, 6] }, APP_DATA.graph.set]);
  });
  add('graph', 'What is around a point: one step, two, and nothing that is not connected', () => {
    const links = [{ a: 'a', b: 'b' }, { a: 'c', b: 'b' }, { a: 'c', b: 'd' }, { a: 'x', b: 'y' }];
    same([0, 1, 2, 3].map((n) => [...Layout.around(links, 'a', n)].sort().join('')), ['a', 'ab', 'abc', 'abcd'], 'steps');
  });

  // ---------- links (links.js) ----------
  const L5 = () => { I18n.set('en'); return Store.fresh(APP_DATA); }, ref = (key) => Links.refOf(key), key = (r) => r && Links.keyOf(r);
  const noteOf = (d, text, more) => { d.notes.push(Object.assign({ id: 'x' + d.notes.length, title: 'Mine ' + d.notes.length, text, courseId: 'econ', passageId: null, date: D0 }, more)); return { type: 'note', id: d.notes[d.notes.length - 1].id }; };
  const pairs = (d) => Links.edges(d).map((e) => key(e.from) + ' ' + e.kind + ' ' + key(e.to));
  add('links', 'A name in brackets becomes an id and comes back as the name, also with brackets in it', () => {
    const d = L5();
    d.glossary.push({ id: 'gx', courseId: 'econ', term: 'f(x)]', translation: '函数[值]', anchors: [], definition: '' });
    const typed = 'See [[elastic]] and [[Lecture 6: Elasticity]], then [[f(x)]]].', stored = Links.toStored(d, typed);
    same(stored, 'See [[g:g2]] and [[s:s-l6]], then [[g:gx]].', 'stored');
    same(Links.toEdit(d, stored), typed, 'back in the field');
    same(Links.toStored(d, '见[[函数[值]]]。'), '见[[g:gx]]。', 'brackets inside a Chinese name');
    same(Links.toStored(d, 'a [[ b ]] c [[]] [[two\nlines]] [[open'), 'a [[ b ]] c [[]] [[two\nlines]] [[open', 'what is no link stays as typed');
    same(Links.toStored(d, stored), stored, 'a second time');
    same(Links.toStored(d, '看【【替代品】】和【【没有的】】。'), '看[[g:g6]]和[[没有的]]。', 'the brackets of a Chinese keyboard');
  });
  add('links', 'English and Chinese names both lead to the item, and a link speaks the language of its text', () => {
    const d = L5();
    ['[[inelastic]]', '[[缺乏弹性]]', '[[INELASTIC]]', '[[ inelastic ]]'].forEach((s) => same(Links.toStored(d, s), '[[g:g3]]', s));
    same(Links.toStored(d, '[[弹性的大小怎么看]]'), '[[c:c2]]', 'the Chinese name of a sample card');
    same([Links.plain(d, 'It is [[g:g3]].'), Links.plain(d, '需求[[g:g3]]。')], ['It is inelastic.', '需求缺乏弹性。'], 'as words');
    ['en', 'zh'].forEach((lang) => { I18n.set(lang); ['elastic', '弹性'].forEach((q) => ok(Links.suggest(d, q).some((x) => x.ref.id === 'g2'), q + ' finds nothing in ' + lang)); });
  });
  add('links', 'Two things with one name: the text says which, and a bare name asks', () => {
    const d = L5(), a = noteOf(d, 'one', { title: 'elastic' }), b = noteOf(d, 'two', { title: 'Elastic' }), ix = Links.index(d);
    const labels = ['g:g2', key(a), key(b)].map((k) => Links.label(ix, ref(k), 'en'));
    same(new Set(labels.map((x) => x.toLowerCase())).size, 3, 'different labels in ' + labels.join(', '));
    same(labels.map((x) => Links.toStored(d, '[[' + x + ']]')), ['[[g:g2]]', '[[' + key(a) + ']]', '[[' + key(b) + ']]'], 'the ids behind them');
    const [bare] = Links.parse(ix, '[[elastic]]');
    same([bare.miss, bare.many.length, Links.toStored(d, '[[elastic]]')], ['elastic', 3, '[[elastic]]'], 'the bare name');
    same(Links.toEdit(d, 'a [[g:g2]]'), 'a [[elastic · term]]', 'in the field');
  });
  add('links', 'A new name changes no text and shows everywhere', () => {
    const d = L5(), n = noteOf(d, 'See [[Two kinds of spread]] and [[g:g8]].'), before = d.notes[0].text;
    Links.rename(d, ref('n:n-spread'), { title: 'Spread' }); Links.rename(d, ref('g:g8'), { term: 'SE', translation: '标准误差' });
    same(d.notes[0].text, before, 'another note');
    same([Links.plain(d, Links.recordOf(d, n).text), Links.toEdit(d, Links.recordOf(d, n).text)], ['See Spread and SE.', 'See [[Spread]] and [[SE]].'], 'the text that links to both');
    same(Links.backlinks(d, ref('n:n-spread')).map((x) => [key(x.ref), x.hit]), [[key(n), 'Spread']], 'what links to it');
    I18n.set('zh'); same([Links.titleOf(d, ref('n:n-spread')), Links.titleOf(d, ref('g:g8')), Links.titleOf(d, ref('n:n-tax'))], ['Spread', '标准误差', '卷烟税报告要核对的内容'], 'names in Chinese');
  });
  add('links', 'A form that is not saved yet follows a new name and a deleted item', () => {
    const d = L5();
    d.drafts = { 'n:n-tax': { now: { text: 'Is it [[g:g3]] or [[Two kinds of spread]]?' }, was: { text: '[[inelastic]]' } } };
    Links.rename(d, ref('g:g3'), { term: 'rigid' }); Links.rename(d, ref('n:n-spread'), { title: 'Spread' });
    same([Links.toEdit(d, d.drafts['n:n-tax'].now.text), d.drafts['n:n-tax'].was.text], ['Is it [[rigid]] or [[Spread]]?', '[[g:g3]]'], 'after two new names');
    Links.remove(d, ref('n:n-spread')); same(Links.toEdit(d, d.drafts['n:n-tax'].now.text), 'Is it [[rigid]] or [[Spread]]?', 'after one is deleted');
  });
  add('links', 'A note without a title goes by its first words, with the names its links lead to', () => {
    const d = L5(), a = noteOf(d, 'I mix up [[g:g3]] and [[g:g2]]', { title: '' }), b = noteOf(d, '[[g:g5]]', { title: '' });
    same([a, b].map((n) => Links.titleOf(d, n)), ['I mix up inelastic and elastic', 'total revenue'], 'names');
    const x = noteOf(d, 'x', { title: '' }), y = noteOf(d, '[[' + key(x) + ']] again', { title: '' }); Links.recordOf(d, x).text = '[[' + key(y) + ']] too';
    ok(Links.titleOf(d, x).length < 40, 'two notes that begin with each other');
  });
  add('links', 'What the student wrote shows as written in both languages, and only what they changed', () => {
    const d = L5(), c = d.cards[1], [en1] = [c.text];
    I18n.set('zh');
    Links.write(c, { text: Content.of(c, 'text'), title: '弹性大小' });
    same([c.text, c.written], [en1, ['title']], 'the question that was only looked at');
    I18n.set('en'); same([Links.titleOf(d, ref('c:c2')), Content.of(c, 'text')], ['弹性大小', en1], 'in English');
    Links.write(c, { text: 'Statistics' }); I18n.set('zh'); same(Content.of(c, 'text'), 'Statistics', 'the student’s word, which the sample happens to translate');
    const saved = Store.migrate(clone(d), APP_DATA); same([saved.cards[1].text, saved.cards[1].written], ['Statistics', ['title', 'text']], 'after loading');
  });
  add('links', 'Links and cited sources are connections, each once, and lead back', () => {
    const d = L5(), n = noteOf(d, '[[g:g2]] [[elastic]] [[g:g2]] [[nobody]]', { passageId: 'p1' }), all = pairs(d);
    same(new Set(all).size, all.length, 'connections');
    same(all.filter((x) => x.startsWith(key(n))), [key(n) + ' link g:g2', key(n) + ' anchor s:s-ch5'], 'of the note');
    ok(all.includes('c:c3 anchor s:s-ch5') && all.includes('g:g1 anchor s:s-ch5'), 'a card or term without its source');
    same(Links.backlinks(d, ref('g:g2')).map((x) => key(x.ref)), [key(n)], 'backlinks of the term');
  });
  add('links', 'Mentions are whole words in Latin, the longest name wins, and links do not count', () => {
    const d = L5();
    d.cards = []; d.passages = []; d.notes = [];
    noteOf(d, 'Demand is inelastic. Price elasticity of demand is not elastic here, but [[g:g2]] there.');
    noteOf(d, '需求价格弹性不等于弹性。', { title: '其他' }); d.glossary.push({ id: 'gy', courseId: 'econ', term: 'elasticity', translation: '弹性', definition: '', anchors: [] }, { id: 'gz', courseId: 'econ', term: 'is', translation: '是', definition: '', anchors: [] });
    const hits = (k) => Links.mentions(d, ref(k)).map((m) => [m.ref.id, m.at, m.hit]);
    same(hits('g:g2'), [['x0', 55, 'elastic']], 'elastic, neither inside inelastic nor as a link');
    same([hits('g:g3'), hits('g:g1')], [[['x0', 10, 'inelastic']], [['x0', 21, 'Price elasticity of demand'], ['x1', 0, '需求价格弹性']]], 'inelastic, and the longest name');
    same(hits('g:gy'), [['x1', 9, '弹性']], 'the short name outside the long one');
    same(hits('g:gz'), [], 'a name too short to look for');
    const [m] = Links.mentions(d, ref('g:g3'));
    same([m.before, m.after.slice(0, 7)], ['Demand is ', '. Price'], 'the words around it');
  });
  add('links', 'A mention in an own text becomes a link, one in a source is only listed', () => {
    const d = L5(), n = noteOf(d, 'Total revenue is price times quantity.'), all = Links.mentions(d, ref('g:g5')), own = all.find((m) => m.ref && m.ref.id === n.id);
    ok(all.some((m) => m.passage && !m.field), 'no passage in the list');
    same([Links.linkMention(d, ref('g:g5'), own), Links.recordOf(d, n).text], [true, '[[g:g5]] is price times quantity.'], 'the note');
    same(Links.linkMention(d, ref('g:g5'), own), false, 'the same place again');
    ok(!Links.mentions(d, ref('g:g5')).some((m) => m.ref && m.ref.id === n.id), 'the mention is still in the list');
  });
  add('links', 'A deleted note or card leaves its name in the texts, marked missing, and nothing takes its place', () => {
    const d = L5(), n = noteOf(d, 'See [[n:n-tax]].'); const before = pairs(d).length;
    Links.remove(d, ref('n:n-tax'));
    const part = Links.parse(Links.index(d), Links.recordOf(d, n).text)[1];
    same([part.miss, key(part.gone), Links.plain(d, Links.recordOf(d, n).text)], ['Cigarette tax: what to check for the report', 'n:n-tax', 'See Cigarette tax: what to check for the report.'], 'the text');
    const edited = Links.toEdit(d, Links.recordOf(d, n).text); same(Links.toStored(d, edited), 'See [[n:n-tax]].', 'after the text was edited');
    ok(pairs(d).length < before && !pairs(d).some((x) => x.includes('n:n-tax')), 'connections to what is gone');
    ok(!Store.migrate(clone(d), APP_DATA).notes.some((x) => x.id === 'n-tax'), 'it came back after loading');
    Links.repair(d, n, '[[n:n-tax]]', ref('g:g5')); same(Links.recordOf(d, n).text, 'See [[g:g5]].', 'repaired');
  });
  add('links', 'The list opens after [[ and only there, with names that start with the words first', () => {
    same([Links.open('see [[ela', 9), Links.open('看【【弹性', 5), Links.open('[[a]] b', 7), Links.open('[[a\nb', 5), Links.open('see [', 5)].map((o) => o && [o.at, o.q]), [[4, 'ela'], [1, '弹性'], null, null, null], 'where it is open');
    // The caret in a link that has its end already: what is chosen takes the place of all of it.
    same([Links.open('看[[替代品]]的', 5), Links.open('[[ela and [[inelastic]]', 5), Links.open('[[ela\n]]', 5)].map((o) => [o.closed, o.end]), [[true, 8], [false, 5], [false, 5]], 'where the link ends');
    const d = L5();
    same(Links.suggest(d, 'standard').slice(0, 2).map((x) => x.name), ['standard error', 'standard deviation'], 'standard');
    ok(Links.suggest(d, '', { not: ref('c:c1') }).length > 3 && !Links.suggest(d, 'Elasticity along', { not: ref('c:c1') }).length, 'everything without a word, never the item itself');
  });
  add('links', 'Sample notes and cards link to what exists, the same in both languages', () => {
    const bad = [], ids = (s) => (s.match(/\[\[[^\]]*\]\]/g) || []).sort().join(' '), ix = Links.index(APP_DATA);
    const texts = [...APP_DATA.notes.flatMap((n) => [n.title, n.text]), ...APP_DATA.cards.flatMap((c) => [c.title, c.note])].filter(Boolean);
    texts.forEach((s) => { if (!Content.ZH[s]) bad.push('no Chinese: ' + s); else if (ids(s) !== ids(Content.ZH[s])) bad.push('other links in Chinese: ' + s); if (Links.parse(ix, s).some((p) => p.miss !== undefined)) bad.push('leads nowhere: ' + s); });
    none(bad, 'faults in the sample');
  });
  add('links', 'A page with 300 items is ready quickly', () => {
    const d = L5();
    for (let i = 0; i < 280; i++) noteOf(d, 'Text ' + i + ' about total revenue and [[g:g' + ((i % 12) + 1) + ']].', { title: 'Subject number ' + i });
    const t0 = Date.now(); Links.edges(d); Links.backlinks(d, ref('g:g5')); Links.mentions(d, ref('g:g5')); Links.suggest(d, 'sub');
    ok(Date.now() - t0 < 700, 'it took ' + (Date.now() - t0) + ' ms');
  });

  // ---------- focus, the conversation, what was reviewed ----------
  add('focus', 'A clock is told by times: it goes on while the page is closed, stands while it pauses and ends once', () => {
    const r = Focus.begin(0, '09:00', { len: 25, courseId: 'econ' }), m = 60000;
    same([Focus.left(r, 0) / m, Focus.left(r, 10 * m) / m, Focus.left(r, 99 * m)], [25, 15, 0], 'left'); Focus.pause(r, 10 * m); same(Focus.left(r, 50 * m) / m, 15, 'paused'); Focus.go(r, 60 * m); same(Focus.left(r, 65 * m) / m, 10, 'gone on');
    same([Focus.clock(25 * m), Focus.clock(1), Focus.clock(0), Focus.clock(120 * m)], [['25', '00'], ['00', '01'], ['00', '00'], ['120', '00']], 'as text');
  });
  add('focus', 'A minute in which the phone was picked up is marked once, also in a clock that began before there were marks', () => {
    const m = 60000, r = Focus.begin(0, '09:00', { mode: 'away', len: 30 }); [3.2 * m, 3.9 * m, 12 * m, 99 * m].forEach((at) => Focus.pick(r, at)); same([r.picks, r.marks], [4, [3, 12, 29]]);
    const old = Focus.begin(0, '09:00', { mode: 'away', len: 30 }); delete old.marks; same(Focus.pick(old, m).marks, [1], 'old clock');
  });
  add('focus', 'The level is what is left, stands while the clock pauses, and its scale has few and round numbers', () => {
    const m = 60000, r = Focus.begin(0, '09:00', { mode: 'away', len: 40 }); same([Focus.level(r, 0), Focus.level(r, 10 * m), Focus.level(Focus.pause(r, 30 * m), 35 * m), Focus.level(Focus.go(r, 35 * m), 99 * m)], [1, 0.75, 0.25, 0], 'level');
    for (let n = 5; n <= 120; n += 5) { const l = Focus.scale(n); ok(l.length && l.length <= 5 && l.every((x, i) => x > (l[i - 1] || 0) && x < n), n + ': ' + l); } same([Focus.scale(120), Focus.scale(5)], [[30, 60, 90], [1, 2, 3, 4]], 'numbers');
  });
  add('focus', 'A session is kept with its minutes; a rest and less than a minute are not', () => {
    const m = 60000, r = (o) => Focus.begin(0, '09:00', o);
    same([Focus.record(r({ len: 25 }), 25 * m, 'd').whole, Focus.record(r({ len: 25 }), 12.5 * m, 'd').minutes, Focus.record(r({ len: 25 }), 12 * m, 'd').whole, Focus.record(r({ len: 25 }), 59000, 'd'), Focus.record(r({ mode: 'rest', len: 5 }), 5 * m, 'd')], [true, 12, false, null, null]);
  });
  add('focus', 'Work is followed by a rest, the last round by a long one, and then it begins again', () => {
    const s = { work: 25, rest: 5, long: 15, rounds: 2 }, out = []; let x = { mode: 'work', round: 1 }; for (let i = 0; i < 4; i++) { x = Focus.next(x, s); out.push([x.mode, x.len, x.round]); }
    same(out, [['rest', 5, 1], ['work', 25, 2], ['rest', 15, 2], ['work', 25, 1]]);
  });
  add('focus', 'The week counts what was kept, day by day', () => {
    const l = [{ date: '2026-12-17', at: '23:50', minutes: 30, courseId: '', mode: 'work' }, { date: '2026-12-12', at: '08:00', minutes: 10, courseId: '', mode: 'work' }];
    same(Focus.week(l, '2026-12-17').map((x) => x.n), [0, 10, 0, 0, 0, 0, 30]);
  });
  add('talk', 'A sentence about the app is told from a question about the material', () => {
    same(['专注 30 分钟', '离考试还有几天', '今天复习什么', '哪些还没看懂', '打开图谱', 'start a 25 min focus', 'when is my exam'].map((q) => Talk.intent(q).kind), ['focus', 'exam', 'today', 'stuck', 'graph', 'focus', 'exam']); same(Talk.intent('专注 30 分钟').minutes, 30, 'minutes'); same(Talk.intent('专注 900 分钟').minutes, 60, 'at most an hour');
    APP_DATA.ai.asks.forEach((a) => [a.q, Content.ZH[a.q]].forEach((q) => ok(!q || !Talk.intent(q), 'taken for a request: ' + q)));
  });
  add('talk', 'What is worth doing is counted from the data; with nothing there it says nothing', () => {
    const d = Store.fresh(APP_DATA), l = Talk.notices(d, '2026-12-17'); same(l.map((x) => x.key), ['due', 'unread', 'lost']); same(l[0].p.n, Plan.today(d, '2026-12-17').length, 'due'); same(Talk.notices(Store.empty(APP_DATA), '2026-12-17'), [], 'empty');
  });
  add('focus', 'A card counts as reviewed after an answer, not after a state was set by hand or marked', () => {
    const d = Store.fresh(APP_DATA), c = (h) => ({ id: 'x', history: h, reviews: [] }), on = (event) => Plan.reviewed(d, c([{ event }]));
    same([on('check'), on('teachback'), on('attempt'), on('override'), on('mark-confused'), Plan.reviewed(d, c([]))], [true, true, true, false, false, false]); d.sessions.push({ card: 'x', event: 'self-assess' }); ok(Plan.reviewed(d, c([])), 'an answer without key points');
    d.sessions = [{ card: 'x', event: 'help' }]; ok(!Plan.reviewed(d, c([])), 'help alone');
  });

  // ---------- the files ----------
  add('files', 'The colour of a text is a token, except on the drawn paper of the camera and in print', async ({ read }) => {
    const bad = [];
    for (const f of ['css/app.css', 'css/pages.css', 'css/focus.css']) (await read(f)).replace(/\/\*[\s\S]*?\*\//g, '').split('}').forEach((rule) => {
      if (/\.paper|#paper/.test(rule)) return;
      [...rule.matchAll(/(?:^|[\s;{])color:\s*([^;]+)/g)].filter((m) => !/^(inherit|transparent|currentColor|(var|color-mix)\(.*)$/i.test(m[1].trim())).forEach((m) => bad.push(`${f}: ${rule.split('{')[0].trim()} has ${m[1].trim()}`));
    });
    none(bad, 'raw colours of text (css/tokens.css has them)');
  });
  // The colours are measured here from the tokens; tools/pages.js measures them again as they are painted.
  add('files', 'Words have 4.5:1 or more on every ground, on the colour of every course and on every reading paper', async ({ read }) => {
    const css = (await read('css/tokens.css')).replace(/\/\*[\s\S]*?\*\//g, ''), bad = [];
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), Object.fromEntries([...m[2].matchAll(/--([\w-]+):\s*(#\w{6})/g)].map((x) => [x[1], x[2]]))]);
    const of = (sel) => Object.assign({}, ...rules.filter(([s]) => s === sel).map((r) => r[1])), light = of(':root'), dark = { ...light, ...of(':root.dark') };
    const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
    const pair = (what, x, y) => { if (!x || !y) return bad.push(what + ': a colour is missing'); const [p, q] = [lum(x), lum(y)].sort((m, n) => n - m), k = (p + 0.05) / (q + 0.05); if (!(k >= 4.5)) bad.push(`${what}: ${k.toFixed(2)}`); };
    for (const [name, c] of [['light', light], ['dark', dark]]) {
      for (const set of ['tiles', 'signal', 'garden', 'mineral']) { const p = of((name === 'dark' ? '.dark.p-' + set + ', .dark .p-' : '.p-') + set); for (let i = 1; i <= 8; i++) pair(`${name}, ${set} ${i}`, i === 2 ? '#FFFFFF' : '#0B0B0C', p['c' + i]); }
      ['page', 'tile', 'well'].forEach((g) => ['ink', 'sub'].forEach((i) => pair(`${name}, ${i} on ${g}`, c[i], c[g]))); pair(name + ', on ink', c['on-ink'], c.ink); pair(name + ', red', c.red, c.tile);
      for (let i = 1; i <= 8; i++) pair(`${name}, course ${i}`, i === 2 ? '#FFFFFF' : '#0B0B0C', c['c' + i]);
    }
    ['.paper-plain', '.dark .paper-plain', '.paper-warm', '.paper-green', '.paper-night'].forEach((p) => { const c = of(p); pair(p, c.pink, c.paper); pair(p + ', second ink', c.psub, c.paper); });
    none(bad, 'pairs that are hard to read');
  });
  add('files', 'Every font is in the app: no page and no style asks another host for anything', async ({ read }) => {
    const css = await read('css/fonts.css'), bad = [...css.matchAll(/url\(([^)]*)\)/g)].map((m) => m[1]).filter((u) => !/^['"]?\.\.\/fonts\/[\w-]+\/[\w.-]+\.woff2['"]?$/.test(u));
    for (const f of ['index.html', 'app.html']) bad.push(...[...(await read(f)).matchAll(/<(?:link|script|img)[^>]*(?:href|src)="(?:https?:)?\/\/[^"]*"/g)].map((m) => `${f}: ${m[0]}`));
    none(bad, 'things from outside');
    const own = new Set([...css.matchAll(/font-family:\s*['"]?([^;'"]+)/g)].map((m) => m[1].trim()));
    ['Inter Tight', 'Source Serif 4', 'Noto Sans SC', 'Noto Serif SC'].forEach((f) => ok(own.has(f), f + ' is not there'));
  });
  add('files', 'A course keeps its colour: each new one takes the first that is free, and data without colours gets them in order', () => {
    const { nextHue } = Domain;
    same([nextHue([]), nextHue([{ hue: 1 }, { hue: 2 }]), nextHue([{ hue: 1 }, { hue: 3 }]), nextHue([1, 2, 3, 4, 5, 6].map((hue) => ({ hue })))], [1, 3, 2, 1], 'the next colour');
    const d = Store.fresh(APP_DATA); same(d.courses.map((c) => c.hue), [1, 2, 3], 'the sample');
    d.courses.splice(1, 1); d.courses.push({ id: 'mine', name: 'Mine' }); d.version = 4;
    same(Store.migrate(d, APP_DATA).courses.map((c) => c.hue), [1, 3, 2], 'after a deletion and an update');
  });
  add('files', 'The pages ask for one version of every file, and every file is there', async ({ read }) => {
    const refs = [...((await read('app.html')) + (await read('index.html'))).matchAll(/(?:src|href)="((?:js|css)\/[^"?]+)(?:\?v=(\d+))?"/g)];
    same(new Set(refs.map((m) => m[2])).size, 1, 'number of versions');
    for (const [, f] of refs) ok((await read(f)).length, f + ' is empty');
  });

  // ---------- group work (tasks.js) ----------
  // A project of the sample's, and one task taken through steps: [actor, event, what it brings].
  const group = () => Store.fresh(APP_DATA).projects[0];
  const DRAFT = [{ type: 'draft', id: 'd1' }], AT = D0 + ' 10:00';
  const step = (task, actor, type, more) => Tasks.step(group(), task, { type, actor, at: AT, ...more });
  function through(...list) {
    let { task } = Tasks.create(group(), { id: 'x', title: 'A task' }, { actor: 'm2', at: AT });
    list.forEach(([actor, type, more]) => { const r = step(task, actor, type, more); ok(r.task, `${type} by ${actor}: ${r.error}`); task = r.task; });
    return task;
  }
  const sent = [['me', 'claim'], ['me', 'submit', { items: DRAFT }]], judged = [...sent, ['m3', 'startReview']], back = [...judged, ['m3', 'return', { note: 'More' }]];
  const AT_STATE = { open: [], doing: sent.slice(0, 1), submitted: sent, reviewing: judged, returned: back, approved: [...judged, ['m3', 'approve']] };
  const error = (r, key, what) => same([r.error, r.task], [key, undefined], what);

  add('group work', 'Every step of a task leads where it should, and a step that its state does not allow is refused', () => {
    const want = { // state: { event: [who, the state after it] }
      open: { claim: ['me', 'doing'], assign: ['m2', 'doing'] },
      doing: { submit: ['me', 'submitted'], release: ['me', 'open'], assign: ['me', 'doing'] },
      submitted: { startReview: ['m3', 'reviewing'] },
      reviewing: { approve: ['m4', 'approved'], return: ['m3', 'returned'] },
      returned: { resubmit: ['me', 'submitted'], resume: ['me', 'doing'], release: ['me', 'open'], assign: ['me', 'returned'] },
      approved: {},
    };
    same(Object.keys(AT_STATE).sort(), [...Tasks.STATES].sort(), 'the states');
    const more = { items: DRAFT, note: 'Words', member: 'm4' };
    Tasks.STATES.forEach((state) => {
      const task = through(...AT_STATE[state]), before = JSON.stringify(task);
      same(task.state, state, 'the state to start from');
      Object.keys(Tasks.RULES).forEach((type) => {
        const [who, to] = type === 'comment' ? ['m4', state] : want[state][type] || [];
        if (to) same(step(task, who, type, more).task.state, to, `${state}, ${type}`);
        else ['me', 'm2', 'm3', 'm4'].forEach((m) => ok(step(task, m, type, more).error, `${state}: ${type} by ${m} must be refused`));
      });
      same(JSON.stringify(task), before, 'a step must not change the task it starts from');
    });
    error(step(through(...AT_STATE.approved), 'm3', 'return', more), 'work.err.final', 'an approved task');
    error(step(through(), 'me', 'delete', more), 'work.err.now', 'a step that does not exist');
    const revising = through(...back, ['me', 'resume']);
    error(step(revising, 'me', 'submit', more), 'work.err.now', 'the second time it is a new submission');
    same(step(revising, 'me', 'resubmit', more).task.state, 'submitted', 'submitted again after revising');
  });
  add('group work', 'Nobody reviews their own work, whichever way it is asked for', () => {
    ['submitted', 'reviewing'].forEach((state) => ['startReview', 'approve', 'return'].forEach((type) => ok(step(through(...AT_STATE[state]), 'me', type, { note: 'Fine' }).error, `${type} by the submitter, ${state}`)));
    error(step(through(...sent), 'me', 'startReview'), 'work.err.self', 'starting it');
    ['approve', 'return'].forEach((type) => error(step(through(...judged), 'me', type, { note: 'x' }), 'work.err.self', type));
    // Submitter and assignee are both looked at, also when a record says that they differ.
    const task = Object.assign(through(...judged), { assignee: 'm4' });
    ['me', 'm4'].forEach((m) => error(step(task, m, 'approve'), 'work.err.self', m));
    // Handed over and submitted again by somebody else, or given back, it is still the work of the first one.
    const again = ['m3', 'resubmit', { items: DRAFT }];
    [[['me', 'assign', { member: 'm3' }], again], [['me', 'release'], ['m3', 'claim'], again]].forEach((way) => {
      const task = through(...back.slice(0, 2), ['m2', 'startReview'], ['m2', 'return', { note: 'More' }], ...way), judging = step(task, 'm4', 'startReview').task;
      error(step(task, 'me', 'startReview'), 'work.err.self', 'the first submitter starts it');
      ['approve', 'return'].forEach((type) => error(step(judging, 'me', type, { note: 'x' }), 'work.err.self', 'the first submitter: ' + type));
      same(step(judging, 'm2', 'approve').task.state, 'approved', 'a member who never submitted it');
    });
    // The same through the function that the page uses, for the one who acts.
    const data = Store.fresh(APP_DATA), [p] = data.projects, k4 = p.tasks.find((x) => x.id === 'k4');
    data.actingAs = 'm2';
    error(Tasks.run(data, p, 'k4', { type: 'approve', actor: 'm4' }), 'work.err.self', 'run(), with another name in the step');
    same([p.tasks.find((x) => x.id === 'k4') === k4, p.activity.length], [true, APP_DATA.projects[0].activity.length], 'task and activity after a refusal');
  });
  add('group work', 'Only members act, only the assignee goes on with the work, and what a step needs has to be there', () => {
    const doing = through(...AT_STATE.doing), judging = through(...judged);
    Object.keys(Tasks.RULES).forEach((type) => Tasks.STATES.forEach((s) => error(step(through(...AT_STATE[s]), Tasks.OUTSIDER, type, { note: 'x', items: DRAFT, member: 'me' }), 'work.err.member', `${type} by an outsider`)));
    ['submit', 'release', 'assign'].forEach((type) => error(step(doing, 'm2', type, { items: DRAFT, member: 'm3' }), 'work.err.notYours', type));
    error(step(doing, 'me', 'submit'), 'work.err.items', 'nothing handed in');
    ['', '  \n'].forEach((note) => { error(step(judging, 'm3', 'return', { note }), 'work.err.note', 'returned without a word'); error(step(judging, 'm2', 'comment', { note }), 'work.err.comment', 'an empty comment'); });
    [Tasks.OUTSIDER, undefined].forEach((member) => error(step(through(), 'm2', 'assign', { member }), 'work.err.assignee', 'assigned to ' + member));
    const make = (values, actor = 'me') => Tasks.create(group(), { id: 'x', title: 'T', ...values }, { actor, at: AT });
    error(make({ title: '  ' }), 'work.err.title', 'no title'); error(make({ due: later(-1) }), 'work.err.due', 'due yesterday');
    error(make({}, Tasks.OUTSIDER), 'work.err.member', 'made by an outsider'); error(make({ assignee: Tasks.OUTSIDER }), 'work.err.assignee', 'for an outsider');
    same([make({ due: D0, assignee: 'm3' }).task.state, make({}).task.state], ['doing', 'open'], 'a new task with and without an assignee');
  });
  add('group work', 'The timeline has every step with its member, states and words; the sample’s tasks follow the same rules', () => {
    const task = through(...back, ['me', 'resubmit', { items: [{ type: 'card', id: 'c9' }], note: ' Added ' }]);
    same(task.timeline.map((e) => [e.actor, e.event, e.from, e.to, e.note]), [['m2', 'create', null, 'open', ''], ['me', 'claim', 'open', 'doing', ''], ['me', 'submit', 'doing', 'submitted', ''],
      ['m3', 'startReview', 'submitted', 'reviewing', ''], ['m3', 'return', 'reviewing', 'returned', 'More'], ['me', 'resubmit', 'returned', 'submitted', 'Added']], 'timeline');
    same([task.items, task.timeline[2].items, task.reviewer], [[{ type: 'card', id: 'c9' }], DRAFT, null], 'what was handed in now and the first time, and the reviewer');
    const data = Store.fresh(APP_DATA), [p] = data.projects;
    same([...new Set(p.tasks.map((x) => x.state))].sort(), [...Tasks.STATES].sort(), 'the states of the sample');
    p.tasks.forEach((x) => {
      const [first, ...rest] = x.timeline;
      let y = Object.assign(Tasks.create(p, { id: x.id, title: x.title, text: x.text }, first).task, { due: x.due });
      rest.forEach((e) => { const r = Tasks.step(p, y, { ...e, type: e.event }); ok(r.task, `${x.id}, ${e.event}: ${r.error}`); y = r.task; });
      same(Object.entries(y).sort(), Object.entries(x).sort(), x.id);
      ok(x.timeline.every((e, i) => e.at < D0 && (!i || e.at > x.timeline[i - 1].at)), x.id + ': the times are in order and before the first day');
      x.timeline.flatMap((e) => e.items || []).forEach((r) => ok(Tasks.find(data, p, r), `${x.id}: no ${r.type} ${r.id}`));
    });
  });
  add('group work', 'Activity counts submissions, reviews, new cards and completed card reviews, on the day they happen', () => {
    const data = Store.fresh(APP_DATA), [p] = data.projects, n = (m, d = Store.today(data)) => Tasks.counts(p, 'me')[`${m} ${d}`] || 0, kinds = (m) => Tasks.day(p, 'me', m, Store.today(data)).map((e) => e.kind + (e.n || ''));
    const run = (as, id, ev) => { data.actingAs = as; const r = Tasks.run(data, p, id, ev); ok(r.task, r.error); };
    run('me', 'k5', { type: 'resubmit', items: [{ type: 'card', id: 'c9' }] }); same([n('me'), kinds('me')], [1, ['submit']], 'work submitted');
    run('m3', 'k5', { type: 'startReview' }); same(n('m3'), 0, 'a review that has only begun');
    run('m3', 'k5', { type: 'return', note: 'x' }); run('m3', 'k5', { type: 'comment', note: 'x' }); same(kinds('m3'), ['review'], 'a review');
    data.actingAs = 'm3'; // what the student does in the app counts for the student, whoever acts in Projects
    data.cards.push({ ...data.cards[0], id: 'new' }); Tasks.output(data, 'card', 'new');
    ['c1', 'c1', 'c3', 'c6'].forEach((id) => Tasks.output(data, 'reviewDone', id));
    same([n('me'), n('m3'), kinds('me')], [4, 1, ['submit', 'card', 'reviewDone2']], 'a card counts once a day, and only in the projects of its course');
    data.dayOffset = 1; Tasks.output(data, 'reviewDone', 'c1');
    same([n('me'), n('me', D0)], [1, 4], 'the next day');
    same([0, 1, 2, 3, 4, 5, 12].map(Tasks.level), [0, 1, 2, 3, 3, 4, 4], 'steps');
    const [last] = Tasks.weeks(D0, 1), two = Tasks.weeks(D0, 2, 2).flat();
    same([last[0], last[6], two[0], two[13]], ['2026-12-14', '2026-12-20', '2026-11-23', '2026-12-06'], 'weeks, Monday to Sunday');
    same(Tasks.weeks('2026-12-20', 1)[0][6], '2026-12-20', 'a Sunday ends its week');
  });
  add('group work', 'Outsiders see no activity; members see of another’s cards only what was handed in, and of reviews only the number', () => {
    const data = Store.fresh(APP_DATA), [p] = data.projects, day15 = (viewer, m = 'me') => Tasks.day(p, viewer, m, '2026-12-15');
    same([Tasks.counts(p, Tasks.OUTSIDER), p.members.map((m) => day15(Tasks.OUTSIDER, m.id).length)], [{}, [0, 0, 0, 0]], 'for an outsider');
    same([day15('me')[0].ref, day15('m2')[0].ref], ['c1', null], 'the new card, for its owner and for another member');
    p.tasks[0].timeline.push({ items: [{ type: 'card', id: 'c1' }] });
    same(day15('m2')[0].ref, 'c1', 'after it was handed in');
    ok(day15('me').slice(-1)[0].n === 1 && p.activity.every((e) => e.kind !== 'reviewDone' || e.ref === null), 'a card review names its card');
    // What can be handed in: the student's library only by the student.
    const types = (m) => [...new Set(Tasks.choices(data, p, m).map((x) => x.type))];
    same(types('me'), ['draft', 'card', 'source'], 'for the student');
    ok(Tasks.choices(data, p, 'm2').filter((x) => x.type !== 'draft').every((x) => Tasks.shared(p).some((y) => y.id === x.id)), 'another member is offered what the student has not shared');
    data.actingAs = 'm2'; p.tasks.find((x) => x.id === 'k2').assignee = 'm2';
    error(Tasks.run(data, p, 'k2', { type: 'submit', items: [{ type: 'card', id: 'c9' }] }), 'work.err.items', 'another member hands in a card of the student’s');
  });
  add('group work', 'Old data gets tasks and activity, and the owners of its open questions become ids', () => {
    const old = oldData(), [p] = old.projects;
    p.questions.push({ id: 'q8', text: 'x', owner: 'Somebody who left', status: 'open' });
    const d = Store.migrate(old, APP_DATA), [q] = d.projects;
    same(q.questions.map((x) => x.owner), ['me', 'm3', 'me', 'm2', 'Somebody who left'], 'owners');
    same([q.tasks.length, q.activity.length, d.actingAs, d.reviewedOn, d.taskNotes], [APP_DATA.projects[0].tasks.length, APP_DATA.projects[0].activity.length, 'me', {}, {}], 'new collections');
  });

  // ---------- daily reading (articles.js, recommend.js, article-source.js) ----------
  const SITES = { 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/', 'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/' };
  add('daily reading', 'Every article of the snapshot is complete, dated no later than its day, and has a summary in both languages of one or two sentences', () => {
    const bad = [], { items, captured } = ARTICLES, day = /^\d{4}-\d\d-\d\d$/;
    same(['press', 'academic', 'news'].map((s) => items.filter((a) => a.section === s).length >= 2), [true, true, true], 'two articles or more in each section');
    ['id', 'url', 'title'].forEach((k) => items.filter((a, i) => items.findIndex((b) => b[k] === a[k]) !== i).forEach((a) => bad.push(`${a.id}: the same ${k} twice`)));
    items.forEach((a) => {
      const say = (x, what) => { if (!x) bad.push(`${a.id}: ${what}`); };
      ['id', 'title', 'source', 'sourceZh'].forEach((k) => say(typeof a[k] === 'string' && a[k].trim(), 'no ' + k));
      [a.url, a.terms.url, ...(a.cover ? [a.cover.from] : [])].forEach((u) => say(/^https:\/\/[\w.-]+\/\S+$/.test(u), 'not an https address: ' + u));
      say(['press', 'academic', 'news'].includes(a.section), 'section ' + a.section); say(['en', 'zh'].includes(a.lang), 'language ' + a.lang);
      say(day.test(a.date) && a.date <= captured && day.test(a.checked) && a.checked <= captured, `dated ${a.date}, checked ${a.checked}, after ${captured}`);
      say(a.minutes === Math.max(1, Math.round(a.words / (a.lang === 'zh' ? 400 : 220))), `${a.minutes} minutes for ${a.words} words`);
      say(a.terms.note && a.topics.length && a.topics.every((x) => x.w && x.n > 0) && Array.isArray(a.authors), 'terms, topics or authors are missing');
      say(/[\u3400-\u9fff]/.test(a.summary.zh) && !/[\u3400-\u9fff]/.test(a.summary.en), 'a summary is in the wrong language');
      [a.summary.en.split(/[.!?](?:\s|$)/), a.summary.zh.split(/[。！？]/)].forEach((l) => say([1, 2].includes(l.filter((s) => s.trim()).length), 'a summary is not one or two sentences'));
    });
    none(bad, 'faults in js/articles.js');
  });
  add('daily reading', 'A cover has an open licence, its credit and its file; no picture lies beside the list', async ({ read }) => {
    const covers = ARTICLES.items.map((a) => a.cover).filter(Boolean), bad = [];
    covers.forEach((c) => { if (!SITES[c.licence] || !String(c.credit).trim() || !(c.width > 0 && c.height > 0)) bad.push(`${c.file}: ${c.licence}, ${c.credit}`); });
    none(bad, 'covers without an open licence, a credit or a size');
    for (const c of covers) ok((await read('img/articles/' + c.file)).length > 1000, c.file + ' is missing or empty');
    const page = await read('js/views.js');
    none(Object.keys(SITES).filter((l) => covers.some((c) => c.licence === l) && !page.includes(`'${l}'`)), 'licences without a link on the page');
  });
  add('daily reading', 'Words are matched whole: no “elastic” in “inelastic”, but plurals, hyphens and Chinese', () => {
    const has = (text, term, want) => same(Recommend.has(text, term), want, `“${term}” in “${text}”`);
    [['Demand is inelastic', 'elastic'], ['Non-elastic demand', 'elastic'], ['An attack on costs', 'tax'], ['The syntax', 'tax'], ['A sampled survey', 'sample'], ['Price. Elasticity', 'price elasticity'], ['Prices, elasticity', 'price elasticity'], ['Anything', ''], ['税', '税']].forEach(([a, b]) => has(a, b, false));
    [['Demand is ELASTIC.', 'elastic'], ['Excise taxes rose', 'tax'], ['A close substitute', 'substitutes'], ['Own-price elasticities', 'price elasticity'], ['Price-fixing', 'price'], ['Two confidence intervals', 'confidence interval'], ['P-values are misread', 'p-value'], ['The author’s journals', 'journal'], ['香烟需求缺乏弹性', '缺乏弹性'], ['数据的 p 值', 'p 值']].forEach(([a, b]) => has(a, b, true));
  });
  // A small world for the order: two courses and four articles made up for the check.
  const read3 = (id, title, more) => ({ id, title, date: '2026-12-01', summary: { en: '', zh: '' }, topics: [], ...more });
  const world = (more) => ({ courses: [{ id: 'econ' }, { id: 'stat' }], glossary: [{ courseId: 'econ', term: 'elastic', translation: '富有弹性' }], topics: { econ: [['demand', '需求'], ['tax', '税收']], stat: [['sample', '样本']] }, feed: { likes: {}, saves: {} }, ...more });
  add('daily reading', 'The order follows the words of the courses; a reason stands only where a word really matches', () => {
    const items = [read3('none', 'A walk in the hills', { date: '2026-12-16' }), read3('inelastic', 'An inelastic band'), read3('topic', 'Cigarettes', { topics: [{ w: 'tax', n: 9 }] }), read3('title', 'Tax and demand'), read3('zh', '怎样抽样', { summary: { en: '', zh: '样本够不够大' } })];
    const rows = Recommend.rank(items, world(), D0), of = (id) => rows.find((r) => r.item.id === id);
    same(rows.map((r) => r.item.id), ['title', 'zh', 'topic', 'none', 'inelastic'], 'order: the title first, then the summary, the topics, and without a match the newest');
    same(['title', 'zh', 'topic'].map((id) => [of(id).courseId, of(id).words.map((w) => w[0])]), [['econ', ['demand', 'tax']], ['stat', ['sample']], ['econ', ['tax']]], 'course and words');
    same(['none', 'inelastic'].map((id) => [of(id).courseId, of(id).words, of(id).score]), [[null, [], 0], [null, [], 0]], 'an article without a match');
    ok(Recommend.rank(items, world({ glossary: [{ courseId: 'stat', term: 'walk', translation: '散步' }] }), D0)[0].item.id === 'title' && Recommend.rank(items, world({ glossary: [{ courseId: 'stat', term: 'walk', translation: '散步' }] }), D0).find((r) => r.item.id === 'none').courseId === 'stat', 'a term the student adds counts');
    // The real list: every word a reason names stands in the article or its summary.
    Recommend.rank(ARTICLES.items, APP_DATA, D0).forEach(({ item: a, courseId, words }) => {
      same(!!courseId, words.length > 0, a.id);
      const text = [a.title, a.summary.en, a.summary.zh, ...a.topics.map((x) => x.w)].join(' | ');
      none(words.filter((pair) => !pair.some((w) => Recommend.has(text, w))), 'words that are not in ' + a.id);
    });
  });
  add('daily reading', 'A like or a save raises the others of the course from the next day, and nothing on the same day', () => {
    const items = [read3('a', 'Demand'), read3('b', 'Sample', { date: '2026-12-02' }), read3('c', 'Demand')], order = (feed) => Recommend.rank(items, world({ feed }), D0).map((r) => r.item.id);
    const plain = order({ likes: {}, saves: {} });
    same(order({ likes: { a: D0 }, saves: {} }), plain, 'liked today');
    const list = [read3('x', 'Tax'), read3('y', 'Sample'), read3('z', 'Demand')], rank = (feed) => Recommend.rank(list, world({ feed }), D0).find((r) => r.item.id === 'z').score;
    ok(rank({ likes: {}, saves: { x: later(-1) } }) > rank({ likes: {}, saves: {} }), 'saved yesterday');
    same(rank({ likes: { y: later(-1) }, saves: {} }), rank({ likes: {}, saves: {} }), 'liked in another course');
  });
  add('daily reading', 'An article is added to the library once, with its link and its summary, and nothing of its text', () => {
    const d = Store.fresh(APP_DATA), a = ARTICLES.items.find((x) => x.lang === 'zh'), n = [d.sources.length, d.passages.length];
    const s = ArticleSource.add(d, a, 'stat', ARTICLES.captured), again = ArticleSource.add(d, a, 'econ', ARTICLES.captured);
    ok(s === again && d.sources.length === n[0] + 1 && d.passages.length === n[1] + 1, 'a second add changes nothing');
    same([s.type, s.courseId, s.articleId, s.url, s.title, s.publisher, s.published, s.captured, s.language], ['article', 'stat', a.id, a.url, a.title, a.source, a.date, ARTICLES.captured, 'zh'], 'the source');
    const p = d.passages.slice(-1)[0];
    same([p.sourceId, p.kind, p.text, p.zh], [s.id, 'summary', a.summary.en, a.summary.zh], 'its one passage');
  });
  add('daily reading', 'Pasted text: an empty line ends a paragraph, each has its language, and ids and numbers hold when one changes or goes', () => {
    same(ArticleSource.paragraphs('  One\r\nline.\r\n \t\r\n\r\n二月的\n第二行。\n\n\n'), ['One line.', '二月的第二行。'], 'paragraphs');
    same(ArticleSource.paragraphs(' \n\n '), [], 'nothing');
    const d = Store.fresh(APP_DATA), s = ArticleSource.add(d, ARTICLES.items[0], 'econ', ARTICLES.captured), now = () => ArticleSource.pasted(d, s.id).map((p) => [p.text, p.lang, p.anchor.para]);
    const [one, two, three] = ArticleSource.paste(d, s.id, 'First one.\n\n第二段。\n\nThird one.');
    same(now(), [['First one.', 'en', 1], ['第二段。', 'zh', 2], ['Third one.', 'en', 3]], 'pasted');
    ok(ArticleSource.change(d, two.id, 'Second now.\n\nAnd a new one.') && !ArticleSource.change(d, two.id, ' \n '), 'an empty text changes nothing');
    same(now(), [['First one.', 'en', 1], ['Second now.', 'en', 2], ['And a new one.', 'en', 3], ['Third one.', 'en', 4]], 'changed');
    ArticleSource.translate(d, one.id, ' 第一段。 ');
    same([one.zh, one.en], ['第一段。', undefined], 'the student’s translation');
    ArticleSource.change(d, one.id, '现在是中文。');
    same([one.lang, one.zh, one.en], ['zh', '第一段。', undefined], 'a change of language keeps the old translation');
    ArticleSource.change(d, one.id, 'First one.');
    ArticleSource.translate(d, one.id, ' ');
    same(one.zh, null, 'the translation taken away');
    ArticleSource.remove(d, one.id);
    same([now().map((x) => x[2]), d.passages.some((p) => p.id === three.id), three.anchor.para], [[1, 2, 3], true, 3], 'after one was deleted');
  });
  add('learning', 'Judged by the student: the same rules, a reason that says so, and the record is marked', () => {
    const judge = (state, type, pass, more) => go(card(state), { type, pass, self: true, ...more });
    [['practicing', 'teachback', true, 'explained', 'tbPassSelf'], ['practicing', 'teachback', false, 'practicing', 'tbFailSelf'], ['explained', 'check', true, 'explained', 'checkPassed'], ['explained', 'check', false, 'practicing', 'checkFailedSelf']].forEach(([from, type, pass, to, key]) => {
      const { card: c, why, reason } = judge(from, type, pass);
      same([c.state, why.key, c.history[0].self], [to, key, true], `${from}, ${type}, ${pass}`);
      I18n.set('en'); same(reason.replace(/\u00a0/g, ' '), t('why.' + key, Object.assign({}, why.p, { date: I18n.date(why.p.date), next: I18n.date(why.p.next) })).replace(/\u00a0/g, ' '), 'the reason on screen');
    });
    same([judge('practicing', 'teachback', true, { assisted: true }).card.state, judge('explained', 'check', true, { assisted: true }).card.checksPassed], ['practicing', undefined], 'with help open it proves nothing');
    ok(!('self' in go(card('practicing'), { type: 'teachback', pass: true }).card.history[0]), 'a graded answer is not marked');
  });

  // ---------- stage 4: back to the source after a miss (domain.js) ----------
  add('back to the source', 'The same question answered again: after a failed check it is always practice; an explanation can still pass', () => {
    const kinds = ['check', 'teach', 'free'];
    same(kinds.map((live) => Domain.countsAs(undefined, live)), kinds, 'a first answer');
    same(kinds.map((asked) => kinds.map((live) => Domain.countsAs(asked, live))), [['free', 'free', 'free'], ['free', 'teach', 'free'], ['free', 'free', 'free']], 'by what was asked, then what the card is due for');
    same([undefined, ...kinds].flatMap((asked) => kinds.map((live) => Domain.countsAs(asked, live, true))), Array(12).fill('free'), 'later on the day of a failed check or of a look at the source');
  });
  add('back to the source', 'Sources have one order: missed points, then contradictions, then the rest of the card; each once, none without a passage', () => {
    const at = (...ids) => ids.map((anchor) => ({ anchor })), has = (id) => id !== 'gone';
    same(Domain.sourceOrder({ missing: at('b', 'a', 'b'), contradictions: at('c', 'a') }, ['d', 'a', 'gone'], has), ['b', 'a', 'c', 'd'], 'order');
    same(Domain.sourceOrder({}, ['p1', 'p2']), ['p1', 'p2'], 'a missed follow-up: the card’s own');
    same(Domain.sourceOrder({ missing: at('gone') }, ['gone'], has), [], 'every passage deleted');
    const c = APP_DATA.cards.find((x) => x.id === 'c1');
    same(Domain.sourceOrder(Grade.grade('', kpsOf(c)), c.anchors), ['p4', 'p-l14'], 'a card whose points stand in another source than its own');
  });
  add('back to the source', 'After a failed check only an explanation and two later checks, all without help, make the card retained', () => {
    const states = [], step = (c, ev, day) => { const n = go(c, ev, day).card; states.push(n.state); return n; };
    let c = step(card('explained', { checksPassed: 1, step: 1 }), { type: 'check', pass: false });
    c = step(c, { type: 'teachback', pass: true, assisted: true });
    same([c.due, c.checksPassed], [later(1), 0], 'after the answer with the source');
    c = step(c, { type: 'teachback', pass: true }, later(1));
    c = step(c, { type: 'check', pass: true }, later(3));
    c = step(c, { type: 'check', pass: true }, later(9));
    same(states, ['practicing', 'practicing', 'explained', 'explained', 'retained'], 'states');
  });
  add('projects', 'A pasted discussion gives its questions once, without the speaker and the time; those on the board stay out', () => {
    const chat = '[10:24] Lin Xiao: Is slide 21 only about gasoline? I think so.\n2026-12-01 21:03 Zhou Zihan: 用一年还是五年的数据？先定下来。\n- is slide 21 only about gasoline?\nHow large is the tax? And who pays 2.5% more?\nNo question here.\n??';
    same(Tasks.questionsIn(chat), ['Is slide 21 only about gasoline?', '用一年还是五年的数据？', 'How large is the tax?', 'And who pays 2.5% more?'], 'found');
    same(Tasks.questionsIn(chat, ['is slide 21 only about gasoline', '用一年还是五年的数据？']), ['How large is the tax?', 'And who pays 2.5% more?'], 'without those of the board');
    same(Tasks.questionsIn('明天下午3:30开会吗？\nIs the ratio 2:1 or 1:2 here?\nAmy: 看这个 https://www.youtube.com/watch?v=abc\nSee https://example.com/a?id=3 for the data.\nHave you read https://a.com/b?'), ['明天下午3:30开会吗？', 'Is the ratio 2:1 or 1:2 here?', 'Have you read https://a.com/b?'], 'times, ratios and links');
    same([Tasks.questionsIn(''), Tasks.questionsIn('a'.repeat(200000) + '?')], [[], []], 'nothing, and one endless word');
  });
  add('projects', 'The exported draft numbers each source once and says which sentence has none', () => {
    const p = { name: 'Tax *now*', draft: [{ section: 'One', claims: [{ text: 'A.', evidence: ['x', 'y'], status: 'supported' }, { text: 'B.', evidence: [], status: 'none' }] }, { section: 'Two', claims: [{ text: 'C.', evidence: ['y'], status: 'partly' }, { text: 'D.', evidence: [], status: 'own' }] }] };
    same(Tasks.markdown(p, (id) => 'Book ' + id, { sources: 'Sources', none: 'no source', mine: 'ours' }), '# Tax \\*now\\*\n\n## One\n\nA. [1][2]\nB. (no source)\n\n## Two\n\nC. [2]\nD. (ours)\n\n## Sources\n\n1. Book x\n2. Book y\n', 'the file');
  });
  add('today', 'A card made after the last one of the day comes tomorrow, one made before it comes today', () => {
    const data = { courses: [], sessions: [], passages: [], review: {}, cards: [{ id: 'a', courseId: 'x', state: 'practicing', due: D0, anchors: [], history: [] }] };
    same(Plan.firstDay(data, D0), D0, 'while a card waits');
    data.cards[0].due = later(1); same(Plan.firstDay(data, D0), D0, 'nothing to do and nothing done');
    data.review.a = { date: D0, page: 'result', self: 'clear', tries: 1 }; same(Plan.firstDay(data, D0), later(1), 'after the last card');
    data.cards.push({ id: 'b', courseId: 'x', state: 'new', due: Plan.firstDay(data, D0), anchors: [], history: [] });
    same([Plan.today(data, D0).length, Plan.today(data, later(1)).map((r) => r.card.id)], [0, ['a', 'b']], 'the day stays done');
  });
  add('links', 'A note of a course that was deleted belongs to no course, so the list of notes shows it', () => {
    const data = { courses: [{ id: 'a' }], sources: [], passages: [], cards: [], glossary: [], notes: [{ id: 'n', courseId: 'gone' }, { id: 'm', courseId: 'a' }] };
    same(['n', 'm'].map((id) => Links.courseOf(data, { type: 'note', id })), [null, 'a'], 'the courses');
  });
})();
