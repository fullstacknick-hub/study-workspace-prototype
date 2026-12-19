/*
 * Student test harness: a PILOT of the test procedure. The web prototype checks the
 * flows, the tasks and the questionnaire; the vote on the final look uses the Android
 * build on a phone (research 07). Procedure from research 02, item 5:
 *  - within subjects, fully counterbalanced: variant order (A-B, B-A) crossed with two
 *    equivalent task sets, so 4 sequences; 8 participants = 2 per sequence;
 *  - per task: success (yes, partial, no), time, assists;
 *  - after each variant: VisAWI-S (4 items, adapted from "site" to "app": an
 *    unvalidated version, which is acceptable for an internal test), one difficulty
 *    rating, "what would you change", and the AI-look question (research 03);
 *  - at the end: forced-choice preference with a reason; a severity-rated issue list;
 *  - pre-written decision rule: adopt B only if it has no more severe issues than A,
 *    task success is no worse, and at least 7 of 8 prefer it or rate it higher on
 *    VisAWI-S. Otherwise A. This is a decision heuristic, not a statistical test.
 * Results stay in this browser and export as JSON.
 */
(function () {
  const KEY = 'studyproto.tests.v2';
  // VisAWI-S English form (Moshagen and Thielsch, 2013): one overall score, not four facets.
  // The participant-facing text (tasks, questionnaire, preference) comes from i18n.js (test.*)
  // in the UI language; the moderator's own text in this panel stays English.
  // UNVALIDATED DRAFT: the Chinese VisAWI-S items, instructions and scale anchors (test.v1-v4,
  // test.agree, test.disagree, test.agreeEnd) are a first translation only. They need forward
  // and back-translation and a check against any published Chinese version before Chinese
  // ratings are compared with English ones or with the 4.5 threshold (docs/MICROCOPY.md).
  const VISAWI_S = [
    { id: 'v1', key: 'test.v1', text: 'Everything goes together in this app.' },
    { id: 'v2', key: 'test.v2', text: 'The layout is pleasantly varied.' },
    { id: 'v3', key: 'test.v3', text: 'The color composition is attractive.' },
    { id: 'v4', key: 'test.v4', text: 'The layout appears professionally designed.' },
  ];
  const THRESHOLD = 4.5; // VisAWI-S level above which a new site tends to be rated positively
  // Two equivalent task sets: same steps, different paragraphs and help ladders.
  const SETS = {
    1: [
      { id: 's1t1', key: 'test.task1.s1', text: 'Open "Chapter 5: Elasticity". Find the paragraph you highlighted in yellow and show its Chinese translation.',
        done: (e) => e.type === 'translation-shown' && e.passage === 'p3' },
      { id: 's1t2', key: 'test.task2.s1', text: 'In the same chapter, mark the paragraph about the straight-line demand curve as confusing, then ask for a hint.',
        done: (e) => e.type === 'ladder-open' && e.level === 0 && e.passage === 'p4' && !!e.card },
    ],
    2: [
      { id: 's2t1', key: 'test.task1.s2', text: 'Open "Chapter 5: Elasticity". Find the paragraph you highlighted in pink and show its Chinese translation.',
        done: (e) => e.type === 'translation-shown' && e.passage === 'p7' },
      { id: 's2t2', key: 'test.task2.s2', text: 'In the same chapter, mark the paragraph about total revenue as confusing, then ask for a hint.',
        done: (e) => e.type === 'ladder-open' && e.level === 0 && e.passage === 'p6' && !!e.card },
    ],
  };
  const SEVERITY = ['1 cosmetic', '2 minor', '3 major', '4 blocks the task'];

  let App, T;
  const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  // Blocked storage must not stop the session: the end screen still shows the JSON to copy.
  const save = (rows) => { try { localStorage.setItem(KEY, JSON.stringify(rows)); return true; } catch (e) { console.warn('Test results not saved: storage is blocked', e); return false; } };
  const el = () => document.getElementById('tpanel');
  const esc = (s) => UI.esc(s);

  // Sequence for participant n: 1 A-B/set 1 first, 2 B-A/set 1, 3 A-B/set 2, 4 B-A/set 2, then repeat.
  function sequence(n) {
    const k = (n - 1) % 4;
    return { order: k % 2 === 0 ? ['a', 'b'] : ['b', 'a'], sets: k < 2 ? [1, 2] : [2, 1] };
  }
  function start(pid) {
    const n = parseInt(pid, 10) || all().length + 1;
    const seq = sequence(n);
    T = { participant: n, order: seq.order, sets: seq.sets, step: 0, task: 0, runs: [], issues: [], device: App.S.dev };
    // The owner's own setup (variant, wallpaper, reading settings, data) comes back at the end.
    const S0 = App.S;
    T.owner = { variant: S0.variant, seed: S0.seed, reading: JSON.parse(JSON.stringify(S0.reading)), data: JSON.stringify(S0.data), route: S0.route };
    // Participants get their own system motion setting; the owner's saved choice is restored afterwards.
    const MP = window.MotionPref;
    if (MP) { T.motionBefore = MP.pref; MP.set('system', false); T.motion = { pref: MP.pref, reduced: MP.reduced() }; }
    begin();
  }
  function begin() {
    const v = T.order[T.step];
    App.S.variant = v;
    App.S.seed = 'off'; // fixed neutral scheme so testers' wallpapers do not confound color ratings
    App.S.reading.preset = 'auto';
    App.S.reading.view = null;
    App.resetData();
    T.task = 0; T.assists = 0; T.taskStart = Date.now(); T.phase = null;
    // The motion setting is logged per variant run: Variant B's longer transitions add time
    // on task, so timings are only comparable between runs with the same motion state.
    const MP = window.MotionPref;
    // lang: the UI language of the run; Chinese questionnaire answers use the unvalidated draft.
    T.run = { variant: v, set: T.sets[T.step], lang: App.S.lang, tasks: [], visawi: {}, difficulty: null, change: '', aiLook: '',
      motion: MP ? { pref: MP.pref, reduced: MP.reduced() } : null };
    draw();
  }
  const tasks = () => SETS[T.run.set];
  function onEvent(ev) {
    if (!T || !T.run || T.phase) return;
    const task = tasks()[T.task];
    if (task && task.done(ev.detail)) finishTask(T.assists ? 'partial' : 'yes');
  }
  function finishTask(success) {
    const task = tasks()[T.task];
    T.run.tasks.push({ id: task.id, success, assists: T.assists, seconds: Math.round((Date.now() - T.taskStart) / 100) / 10 });
    T.task += 1; T.assists = 0; T.taskStart = Date.now();
    if (T.task >= tasks().length) T.phase = 'survey';
    draw();
  }
  // Answers typed or chosen but not yet submitted survive a redraw of the panel (Add issue).
  const FORM_TEXT = ['t-change', 't-ai', 't-why'];
  const FORM_RADIO = ['v1', 'v2', 'v3', 'v4', 'diff', 'pref'];
  function readForm() {
    const p = el();
    if (!T) return;
    T.form = T.form || {};
    FORM_TEXT.forEach((id) => { const f = p.querySelector('#' + id); if (f) T.form[id] = f.value; });
    FORM_RADIO.forEach((n) => { const c = p.querySelector(`input[name="${n}"]:checked`); if (c) T.form[n] = c.value; });
  }
  function applyForm() {
    const p = el();
    if (!T || !T.form) return;
    FORM_TEXT.forEach((id) => { const f = p.querySelector('#' + id); if (f && T.form[id] != null) f.value = T.form[id]; });
    FORM_RADIO.forEach((n) => { const c = T.form[n] != null && p.querySelector(`input[name="${n}"][value="${T.form[n]}"]`); if (c) c.checked = true; });
  }
  // Every rating is required before the run is saved: an inline message, focus on the first gap.
  function missing(names) {
    const p = el();
    const gap = names.find((n) => !p.querySelector(`input[name="${n}"]:checked`));
    const msg = p.querySelector('#t-err');
    if (!gap) { if (msg) msg.hidden = true; return false; }
    if (msg) { msg.hidden = false; msg.textContent = gap === 'pref' ? 'Choose the version you would rather use.' : 'Answer every rating (1 to 7) before you continue.'; }
    const first = p.querySelector(`input[name="${gap}"]`);
    if (first) { first.focus(); first.closest('.likert, .row').scrollIntoView({ block: 'center' }); }
    return true;
  }
  function submitSurvey() {
    const p = el();
    if (missing([...VISAWI_S.map((it) => it.id), 'diff'])) return;
    VISAWI_S.forEach((it) => {
      const c = p.querySelector(`input[name="${it.id}"]:checked`);
      T.run.visawi[it.id] = c ? Number(c.value) : null;
    });
    const d = p.querySelector('input[name="diff"]:checked');
    T.run.difficulty = d ? Number(d.value) : null;
    T.run.change = p.querySelector('#t-change').value.trim();
    T.run.aiLook = p.querySelector('#t-ai').value.trim();
    T.runs.push(T.run); T.run = null; T.form = null;
    T.step += 1;
    if (T.step < T.order.length) begin();
    else { T.phase = 'prefer'; draw(); }
  }
  function submitPreference() {
    const p = el();
    if (missing(['pref'])) return;
    const c = p.querySelector('input[name="pref"]:checked');
    T.preference = c ? c.value : null;
    T.preferenceWhy = p.querySelector('#t-why').value.trim();
    T.phase = 'end';
    restoreMotion();
    const rows = all(); rows.push(result()); T.saved = save(rows);
    restoreOwner();
    draw();
  }
  function addIssue() {
    const p = el();
    const text = p.querySelector('#t-issue').value.trim();
    if (!text) return;
    readForm();
    T.issues.push({ variant: T.run ? T.run.variant : null, severity: Number(p.querySelector('#t-sev').value), text });
    draw();
  }
  function restoreMotion() { if (T && T.motionBefore && window.MotionPref) { window.MotionPref.set(T.motionBefore, false); T.motionBefore = null; } }
  function restoreOwner() {
    if (!T || !T.owner) return;
    const o = T.owner; T.owner = null;
    Object.assign(App.S, { variant: o.variant, seed: o.seed, reading: o.reading });
    App.resetData();
    App.S.data = JSON.parse(o.data);
    App.S.route = o.route || { name: 'today' };
    App.render({ harness: true });
  }
  const mean = (o) => { const v = Object.values(o).filter((x) => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100) / 100 : null; };
  const result = () => ({
    participant: T.participant, device: T.device, order: T.order.join(''), sets: T.sets.join(''),
    runs: T.runs.map((r) => Object.assign({}, r, { visawiMean: mean(r.visawi) })),
    preference: T.preference, preferenceWhy: T.preferenceWhy, issues: T.issues,
    // The font comparison is the owner's own tool in Settings, not part of a participant's record.
    motion: T.motion || null, date: new Date().toISOString(),
  });

  // Pre-written decision rule (research 02, item 5).
  function decide(rows) {
    const per = { a: [], b: [] };
    let bHigher = 0, preferB = 0, bFavored = 0;
    const success = { a: 0, b: 0 }, severe = { a: 0, b: 0 };
    rows.forEach((r) => {
      const ra = r.runs.find((x) => x.variant === 'a'), rb = r.runs.find((x) => x.variant === 'b');
      if (!ra || !rb) return;
      per.a.push(ra.visawiMean); per.b.push(rb.visawiMean);
      const higher = rb.visawiMean != null && ra.visawiMean != null && rb.visawiMean > ra.visawiMean;
      if (higher) bHigher += 1;
      if (r.preference === 'b') preferB += 1;
      if (higher || r.preference === 'b') bFavored += 1;
      ['a', 'b'].forEach((v) => {
        const run = v === 'a' ? ra : rb;
        success[v] += run.tasks.filter((t) => t.success === 'yes').length;
        severe[v] += r.issues.filter((i) => i.variant === v && i.severity >= 3).length;
      });
    });
    const n = per.a.length;
    const m = (a) => { const v = a.filter((x) => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
    const needed = Math.ceil(n * 7 / 8);
    const adoptB = n > 0 && severe.b <= severe.a && success.b >= success.a && bFavored >= needed;
    return { n, meanA: m(per.a), meanB: m(per.b), bHigher, preferB, bFavored, needed, success, severe, adoptB };
  }
  function summary() {
    const rows = all();
    if (!rows.length) return '<p>No results saved yet.</p>';
    const d = decide(rows);
    const f = (x) => (x == null ? '–' : x.toFixed(2));
    const vs = (x) => (x == null ? '' : x > THRESHOLD ? ' (above 4.5)' : ' (not above 4.5)');
    return `<p>${d.n} complete participant(s).</p>
      <ul>
        <li>VisAWI-S mean: A ${f(d.meanA)}${vs(d.meanA)} · B ${f(d.meanB)}${vs(d.meanB)}</li>
        <li>Tasks fully successful: A ${d.success.a} · B ${d.success.b}</li>
        <li>Severe issues (3 or 4): A ${d.severe.a} · B ${d.severe.b}</li>
        <li>Rated B higher: ${d.bHigher} · preferred B: ${d.preferB} · either: ${d.bFavored} of ${d.n} (rule needs ${d.needed})</li>
      </ul>
      <p><b>Rule result: adopt ${d.adoptB ? 'B' : 'A'}.</b>${d.n < 8 ? ` The rule is written for 8 participants; with ${d.n} it is only indicative.` : ''}</p>
      <p class="note">A decision heuristic, not a statistical test: with 5 to 8 people the uncertainty in the means is about ±0.7 to ±1.5 points. Report the observed differences with that caveat.</p>`;
  }

  function draw() {
    const p = el();
    if (!T) {
      p.innerHTML = `<h3>Student test (pilot)</h3>
        <p>Pilots the procedure: both variants, counterbalanced by order and task set, two tasks each, a questionnaire after each variant, then a preference question.</p>
        <p class="note">This web prototype tests the flow and the procedure. The vote on the final look uses the Android build on a phone.</p>
        <div class="row"><label>Participant no. <input id="t-pid" size="4" inputmode="numeric" value="${all().length + 1}"></label>
        <button class="go" id="t-start">Start</button></div>
        <p class="note">Sequence by number: 1 A then B with task set 1 first, 2 B then A with set 1, 3 A then B with set 2, 4 B then A with set 2, then repeating. Data stays in this browser.</p>
        <h4>Saved results</h4>${summary()}
        <div class="row"><button id="t-export">Export JSON</button><button id="t-clear">Delete saved results</button></div>`;
      return;
    }
    const issueForm = `<h4>Note an issue</h4><div class="row"><select id="t-sev">${SEVERITY.map((s, i) => `<option value="${i + 1}">${s}</option>`).join('')}</select></div>
      <textarea id="t-issue" placeholder="What happened, on which screen"></textarea><div class="row"><button id="t-add-issue">Add issue</button><span class="note">${T.issues.length} noted</span></div>`;
    if (T.phase === 'end') {
      p.innerHTML = `<h3>Participant ${T.participant}: done</h3>
        <p>${T.saved ? 'Saved in this browser.' : 'Not saved: this browser blocks storage. Copy the JSON below.'} The motion setting is back to ${esc(window.MotionPref ? window.MotionPref.pref : 'its earlier value')}.</p>
        <pre>${esc(JSON.stringify(result(), null, 1))}</pre>
        <div class="row"><button class="go" id="t-new">Next participant</button><button id="t-export">Export JSON</button></div>`;
      return;
    }
    if (T.phase === 'prefer') {
      p.innerHTML = `<h3>Both versions done</h3>
        <h4>${t('test.prefer')}</h4>
        <div class="row"><label><input type="radio" name="pref" value="${T.order[0]}"> ${t('test.first')}</label><label><input type="radio" name="pref" value="${T.order[1]}"> ${t('test.second')}</label></div>
        <h4>${t('test.why')}</h4><textarea id="t-why"></textarea>
        ${issueForm}
        <p class="err" id="t-err" role="alert" hidden></p><div class="row"><button class="go" id="t-prefer">Save</button></div>`;
      applyForm();
      return;
    }
    const v = T.run.variant;
    if (T.phase === 'survey') {
      p.innerHTML = `<h3>${T.step === 0 ? 'First' : 'Second'} version: questionnaire</h3>
        <p>${t('test.agree')}</p>
        ${VISAWI_S.map((it) => `<h4>${esc(t(it.key))}</h4><div class="likert">${[1, 2, 3, 4, 5, 6, 7].map((n) =>
          `<label><input type="radio" name="${it.id}" value="${n}"><span>${n}</span></label>`).join('')}</div>
          <div class="ends"><span>${t('test.disagree')}</span><span>${t('test.agreeEnd')}</span></div>`).join('')}
        <h4>${t('test.difficulty')}</h4><div class="likert">${[1, 2, 3, 4, 5, 6, 7].map((n) =>
          `<label><input type="radio" name="diff" value="${n}"><span>${n}</span></label>`).join('')}</div>
        <div class="ends"><span>${t('test.veryDifficult')}</span><span>${t('test.veryEasy')}</span></div>
        <h4>${t('test.change')}</h4><textarea id="t-change"></textarea>
        <h4>${t('test.aiLook')}</h4><textarea id="t-ai"></textarea>
        ${issueForm}
        <p class="err" id="t-err" role="alert" hidden></p><div class="row"><button class="go" id="t-submit">Save and continue</button></div>`;
      applyForm();
      return;
    }
    const task = tasks()[T.task];
    p.innerHTML = `<h3>Participant ${T.participant} · ${T.step === 0 ? 'first' : 'second'} version (${v.toUpperCase()}, task set ${T.run.set})</h3>
      <p class="note">Read the task aloud. Do not help unless the participant is stuck; then press "Assisted". The task ends by itself when it is done.</p>
      ${T.run.motion ? `<p class="note">Motion follows this PC for the session: ${T.run.motion.reduced ? 'reduced (short fades)' : 'full'}.</p>` : ''}
      <h4>Task ${T.task + 1} of ${tasks().length}</h4><p>${esc(t(task.key))}</p>
      <div class="row"><span class="timer" id="t-timer">0.0 s</span><button id="t-assist">Assisted (${T.assists})</button><button id="t-giveup">Gave up</button></div>
      <ol>${T.run.tasks.map((x) => `<li class="done">${x.id}: ${x.success} in ${x.seconds} s${x.assists ? `, ${x.assists} assist(s)` : ''}</li>`).join('')}</ol>
      ${issueForm}`;
  }

  function tick() {
    const t = document.getElementById('t-timer');
    if (t && T && T.taskStart) t.textContent = ((Date.now() - T.taskStart) / 1000).toFixed(1) + ' s';
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(all(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'student-test-results.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  window.TestHarness = {
    init(app) {
      App = app;
      const btn = document.getElementById('test-toggle');
      btn.addEventListener('click', () => {
        const p = el(); p.hidden = !p.hidden; btn.setAttribute('aria-pressed', String(!p.hidden));
        if (!p.hidden) draw();
        // The panel changes the viewport size (beside or under the device), so refit the frame.
        App.render({ harness: true });
      });
      el().addEventListener('click', (ev) => {
        const id = ev.target.id;
        if (id === 't-start') start(document.getElementById('t-pid').value);
        else if (id === 't-assist') { T.assists += 1; draw(); }
        else if (id === 't-giveup') finishTask('no');
        else if (id === 't-submit') submitSurvey();
        else if (id === 't-prefer') submitPreference();
        else if (id === 't-add-issue') addIssue();
        else if (id === 't-new') { restoreMotion(); restoreOwner(); T = null; draw(); }
        else if (id === 't-export') exportJson();
        else if (id === 't-clear' && confirm('Delete all saved test results in this browser?')) { save([]); draw(); }
      });
      window.addEventListener('proto:event', onEvent);
      setInterval(tick, 100);
    },
    sequence, decide,
  };
})();
