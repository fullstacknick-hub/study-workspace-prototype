/*
 * Student test: a moderated session, one participant at a time (research 02, item 5).
 *  - four short tasks, always in the same order. Each is timed and ends by itself when the
 *    participant has done it; success is yes, partial (the moderator helped) or no;
 *  - then VisAWI-S (4 items, adapted from "site" to "app": an unvalidated version, which is
 *    acceptable for an internal test), one difficulty rating, "what would you change" and the
 *    AI-look question (research 03);
 *  - issues can be noted at any time, each with a severity.
 * Results stay in this browser and export as JSON. A session runs on sample data that is not saved:
 * the owner's own data, reading settings and motion setting stay stored as they were, and come back
 * at the end or with a reload.
 */
(function () {
  const KEY = 'studyproto.tests.v2';
  // VisAWI-S English form (Moshagen and Thielsch, 2013): one overall score, not four facets.
  // The participant-facing text (tasks, questionnaire) comes from i18n.js (test.*) in the UI
  // language; the moderator's own text in this panel stays English.
  // UNVALIDATED DRAFT: the Chinese VisAWI-S items, instructions and scale anchors (test.v1-v4,
  // test.agree, test.disagree, test.agreeEnd) are a first translation only. They need forward
  // and back-translation and a check against any published Chinese version before Chinese
  // ratings are compared with English ones or with the 4.5 threshold (docs/MICROCOPY.md).
  const VISAWI_S = ['v1', 'v2', 'v3', 'v4'];
  const RATINGS = [...VISAWI_S, 'diff'];
  const THRESHOLD = 4.5; // VisAWI-S level above which a new site tends to be rated positively
  // The second pair repeats the steps of the first on other paragraphs, so it shows what was learnt.
  const showed = (pid) => (e) => e.type === 'translation-shown' && e.passage === pid;
  const hinted = (pid) => (e) => e.type === 'ladder-open' && e.level === 0 && e.passage === pid && !!e.card;
  const TASKS = [
    { id: 's1t1', key: 'test.task1.s1', done: showed('p3') },
    { id: 's1t2', key: 'test.task2.s1', done: hinted('p4') },
    { id: 's2t1', key: 'test.task1.s2', done: showed('p7') },
    { id: 's2t2', key: 'test.task2.s2', done: hinted('p6') },
  ];
  const SEVERITY = ['1 cosmetic', '2 minor', '3 major', '4 blocks the task'];

  let App, T;
  const all = () => { try { const rows = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(rows) ? rows : []; } catch { return []; } };
  // Blocked storage must not stop the session: the end screen still shows the JSON to copy.
  const save = (rows) => { try { localStorage.setItem(KEY, JSON.stringify(rows)); return true; } catch (e) { console.warn('Test results not saved: storage is blocked', e); return false; } };
  const el = () => document.getElementById('tpanel');
  const esc = (s) => UI.esc(s);
  const round = (x, k) => Math.round(x * k) / k;
  const mean = (v) => (v.length ? round(v.reduce((a, b) => a + b, 0) / v.length, 100) : null);

  // ---------- a session ----------
  function start(pid) {
    const S = App.S, MP = window.MotionPref;
    App.persist();
    App.holdSaves(true);
    T = { owner: { reading: S.reading, data: S.data, route: S.route, motion: MP.pref }, phase: 'tasks', task: 0, assists: 0, saved: false };
    MP.set('system', false); // participants get their own system's motion setting
    S.reading = Object.assign({}, S.reading, { preset: 'auto', view: null });
    App.resetData();
    // motion and lang are kept with the result: timings compare only between sessions with the same
    // motion state, and Chinese ratings come from the unvalidated draft.
    T.result = { participant: parseInt(pid, 10) || all().length + 1, device: S.dev, lang: S.lang, motion: { pref: MP.pref, reduced: MP.reduced() },
      tasks: [], visawi: {}, visawiMean: null, difficulty: null, change: '', aiLook: '', issues: [] };
    T.taskStart = Date.now();
    draw();
  }
  function restore(owner) {
    window.MotionPref.set(owner.motion, false);
    App.resetData();
    Object.assign(App.S, { reading: owner.reading, data: owner.data, route: owner.route });
    App.holdSaves(false);
    App.render({ harness: true });
  }
  function onEvent(ev) {
    if (T && T.phase === 'tasks' && TASKS[T.task].done(ev.detail)) finishTask(T.assists ? 'partial' : 'yes');
  }
  function finishTask(success) {
    T.result.tasks.push({ id: TASKS[T.task].id, success, assists: T.assists, seconds: round((Date.now() - T.taskStart) / 1000, 10) });
    Object.assign(T, { task: T.task + 1, assists: 0, taskStart: Date.now() });
    if (T.task >= TASKS.length) T.phase = 'survey';
    draw();
  }
  function submitSurvey() {
    const p = el(), chosen = (n) => p.querySelector(`input[name="${n}"]:checked`);
    // Every rating is required: a message, and focus on the first gap.
    const gap = RATINGS.find((n) => !chosen(n));
    if (gap) {
      const msg = p.querySelector('#t-err'), first = p.querySelector(`input[name="${gap}"]`);
      msg.hidden = false; msg.textContent = 'Answer every rating (1 to 7) before you save.';
      first.focus(); first.closest('.likert').scrollIntoView({ block: 'center' });
      return;
    }
    const r = T.result;
    VISAWI_S.forEach((n) => { r.visawi[n] = Number(chosen(n).value); });
    Object.assign(r, { visawiMean: mean(Object.values(r.visawi)), difficulty: Number(chosen('diff').value),
      change: p.querySelector('#t-change').value.trim(), aiLook: p.querySelector('#t-ai').value.trim(), date: new Date().toISOString() });
    T.saved = save([...all(), r]);
    T.phase = 'end';
    restore(T.owner);
    draw();
  }
  function addIssue() {
    const p = el(), field = p.querySelector('#t-issue'), text = field.value.trim();
    if (!text) return;
    // Answers chosen but not yet saved survive the redraw.
    const form = [...p.querySelectorAll('input:checked, #t-change, #t-ai')].map((f) => (f.type === 'radio' ? [`input[name="${f.name}"][value="${f.value}"]`] : ['#' + f.id, f.value]));
    T.result.issues.push({ severity: Number(p.querySelector('#t-sev').value), text, during: T.phase === 'tasks' ? TASKS[T.task].id : T.phase });
    field.value = '';
    draw();
    form.forEach(([sel, v]) => { const f = p.querySelector(sel); if (v === undefined) f.checked = true; else f.value = v; });
  }

  // ---------- saved results ----------
  // Results of the earlier two-version test have another shape (runs per version). They stay in
  // storage and in the export and are not counted here.
  function summary() {
    const rows = all(), now = rows.filter((r) => r && Array.isArray(r.tasks)), old = rows.length - now.length;
    const kept = old ? `<p>${old} earlier result(s) from the two-version test are kept and exported, but not counted here.</p>` : '';
    if (!now.length) return `<p>No results saved yet.</p>${kept}`;
    const m = mean(now.map((r) => r.visawiMean).filter((x) => x != null));
    const median = (v) => { const s = v.slice().sort((a, b) => a - b), k = s.length >> 1; return s.length % 2 ? s[k] : round((s[k - 1] + s[k]) / 2, 10); };
    const lines = TASKS.map((x, i) => {
      const t = now.flatMap((r) => r.tasks.filter((y) => y.id === x.id)), ok = t.filter((y) => y.success === 'yes');
      return `<li>Task ${i + 1}: ${ok.length} of ${t.length} without help${ok.length ? `, median ${median(ok.map((y) => y.seconds))} s` : ''}</li>`;
    });
    const severe = now.flatMap((r) => r.issues || []).filter((i) => i.severity >= 3).length;
    return `<p>${now.length} participant(s).</p>
      <ul><li>VisAWI-S mean: ${m == null ? '–' : `${m.toFixed(2)} (${m > THRESHOLD ? 'above' : 'not above'} ${THRESHOLD})`}</li>${lines.join('')}<li>Severe issues (3 or 4): ${severe}</li></ul>
      <p>With 5 to 8 people the uncertainty in the mean is about ±0.7 to ±1.5 points. Report it with that caveat.</p>${kept}`;
  }

  // ---------- the panel ----------
  const scale = (name, title, from, to) => `<h4>${esc(title)}</h4><div class="likert">${[1, 2, 3, 4, 5, 6, 7].map((n) =>
    `<label><input type="radio" name="${name}" value="${n}"><span>${n}</span></label>`).join('')}</div><div class="ends"><span>${from}</span><span>${to}</span></div>`;
  // An issue that is being typed survives a redraw (a task can end by itself at any moment).
  function draw() {
    const typed = (document.getElementById('t-issue') || {}).value;
    panel();
    const field = typed && document.getElementById('t-issue');
    if (field) field.value = typed;
  }
  function panel() {
    const p = el();
    if (!T) {
      p.innerHTML = `<h3>Student test</h3>
        <p>Four short tasks, then a questionnaire. The session uses the sample data; your own data comes back at the end.</p>
        <div class="trow"><label>Participant no. <input id="t-pid" size="4" inputmode="numeric" value="${all().length + 1}"></label>
        <button class="go" id="t-start">Start</button></div>
        <h4>Saved results</h4>${summary()}
        <div class="trow"><button id="t-export">Export JSON</button><button id="t-clear">Delete saved results</button></div>`;
      return;
    }
    const r = T.result;
    if (T.phase === 'end') {
      p.innerHTML = `<h3>Participant ${r.participant}: done</h3>
        <p>${T.saved ? 'Saved in this browser.' : 'Not saved: this browser blocks storage. Copy the JSON below.'}</p>
        <pre tabindex="0">${esc(JSON.stringify(r, null, 1))}</pre>
        <div class="trow"><button class="go" id="t-new">Next participant</button><button id="t-export">Export JSON</button></div>`;
      return;
    }
    const issues = `<h4>Note an issue</h4><div class="trow"><select id="t-sev" aria-label="Severity">${SEVERITY.map((s, i) => `<option value="${i + 1}">${s}</option>`).join('')}</select></div>
      <textarea id="t-issue" aria-label="Issue" placeholder="What happened, on which screen"></textarea><div class="trow"><button id="t-add-issue">Add issue</button><span>${r.issues.length} noted</span></div>`;
    const stop = '<button id="t-stop">Stop without saving</button>';
    if (T.phase === 'survey') {
      p.innerHTML = `<h3>Participant ${r.participant}: questionnaire</h3>
        <p>${t('test.agree')}</p>
        ${VISAWI_S.map((n) => scale(n, t('test.' + n), t('test.disagree'), t('test.agreeEnd'))).join('')}
        ${scale('diff', t('test.difficulty'), t('test.veryDifficult'), t('test.veryEasy'))}
        <h4><label for="t-change">${t('test.change')}</label></h4><textarea id="t-change"></textarea>
        <h4><label for="t-ai">${t('test.aiLook')}</label></h4><textarea id="t-ai"></textarea>
        ${issues}
        <p class="err" id="t-err" role="alert" hidden></p><div class="trow"><button class="go" id="t-submit">Save</button>${stop}</div>`;
      return;
    }
    p.innerHTML = `<h3>Participant ${r.participant}: task ${T.task + 1} of ${TASKS.length}</h3>
      <p class="task">${esc(t(TASKS[T.task].key))}</p>
      <div class="trow"><span class="timer" id="t-timer">0.0 s</span><button id="t-assist">Assisted (${T.assists})</button><button id="t-giveup">Gave up</button></div>
      <p>Read the task aloud. Do not help unless the participant is stuck; then press Assisted. The task ends by itself when it is done. Motion follows this PC: ${r.motion.reduced ? 'reduced' : 'full'}.</p>
      ${r.tasks.length ? `<ol>${r.tasks.map((x) => `<li>${x.success} in ${x.seconds} s${x.assists ? `, ${x.assists} assist(s)` : ''}</li>`).join('')}</ol>` : ''}
      ${issues}<div class="trow">${stop}</div>`;
  }
  function tick() {
    const timer = document.getElementById('t-timer');
    if (timer) timer.textContent = ((Date.now() - T.taskStart) / 1000).toFixed(1) + ' s';
  }
  function exportJson() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(all(), null, 2)], { type: 'application/json' }));
    a.download = 'student-test-results.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const CLICKS = {
    't-start': () => start(document.getElementById('t-pid').value),
    't-assist': (b) => { T.assists += 1; b.textContent = `Assisted (${T.assists})`; },
    't-giveup': () => finishTask('no'),
    't-submit': submitSurvey,
    't-add-issue': addIssue,
    't-stop': () => { if (confirm('Stop this session? Its answers are not saved.')) { restore(T.owner); T = null; draw(); } },
    't-new': () => { T = null; draw(); },
    't-export': exportJson,
    't-clear': () => { if (confirm('Delete all saved test results in this browser?')) { save([]); draw(); } },
  };
  window.TestHarness = {
    init(app) {
      App = app;
      const btn = document.getElementById('test-toggle');
      btn.addEventListener('click', () => {
        const p = el(); p.hidden = !p.hidden; btn.setAttribute('aria-pressed', String(!p.hidden));
        if (!p.hidden && !p.firstChild) draw();
        // The panel changes the viewport size (beside or under the device), so refit the frame.
        App.render({ harness: true });
      });
      el().addEventListener('click', (ev) => { const fn = CLICKS[ev.target.id]; if (fn) fn(ev.target); });
      window.addEventListener('proto:event', onEvent);
      setInterval(tick, 100);
    },
  };
})();
