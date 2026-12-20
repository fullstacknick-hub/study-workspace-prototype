/*
 * The test panel beside the device, in three parts, and the one command that tests everything:
 *   node prototype/js/test.js   the logic checks and the browser walk (tools/check.js lists the options)
 *
 * Checks: runs the logic checks (checks.js) on the page that is open.
 *
 * Demo controls: move the sample course's day, act in Projects as another member or as somebody outside the
 * group, or put the sample data back (App.setDay, App.setActor, App.resetData).
 *
 * Student test: a moderated session, one participant at a time (research 02, item 5).
 *  - four short tasks, always in the same order. Each is timed and ends by itself when the
 *    participant has done it; success is yes, partial (the moderator helped) or no;
 *  - then VisAWI-S (4 items, adapted from "site" to "app": an unvalidated version, which is
 *    acceptable for an internal test), one difficulty rating, "what would you change" and the
 *    AI-look question (research 03);
 *  - issues can be noted at any time, each with a severity. What is typed or chosen and not saved yet
 *    stays while the panel is redrawn or shows another part.
 * Results stay in this browser and export as JSON. A session runs as a guest, on sample data that is
 * not saved. The participant can even register: that account ends with the session. The owner's
 * account, data, reading settings and motion setting stay stored as they were, and come back at the
 * end or with a reload.
 */
if (typeof window === 'undefined') require('../tools/check').main(process.argv.slice(2));
else (function () {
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
  const PARTS = { checks: 'Checks', student: 'Student test', demo: 'Demo controls' };
  let part = 'checks', results = null;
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
    T = { owner: { user: S.user, reading: S.reading, data: S.data, route: S.route, motion: MP.pref }, phase: 'tasks', task: 0, assists: 0, saved: false, form: {} };
    S.user = Auth.GUEST;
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
    Object.assign(App.S, { user: owner.user, reading: owner.reading, data: owner.data, route: owner.route });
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
    T.result.issues.push({ severity: Number(p.querySelector('#t-sev').value), text, during: T.phase === 'tasks' ? TASKS[T.task].id : T.phase });
    field.value = ''; p.querySelector('#t-sev').value = '1';
    draw();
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

  // ---------- checks ----------
  async function readFile(file) {
    const r = await fetch(file, { cache: 'no-store' });
    if (!r.ok && file.startsWith('../')) Checks.skip('The docs are not served with the prototype. Run node prototype/js/test.js.');
    if (!r.ok) throw new Error(`${file}: ${r.status}`);
    return r.text();
  }
  async function runChecks(b) {
    b.disabled = true; b.textContent = 'Running…';
    try { results = await Checks.run(readFile); } catch (e) { results = [{ group: 'checks', name: 'could not start', state: 'failed', msg: e.message }]; }
    draw();
    if (part === 'checks') document.getElementById('c-run').focus();
  }
  const STATE = { failed: 'Failed', skipped: 'Not run', ok: 'Passed' };
  function checksPart() {
    const of = (state) => (results || []).filter((r) => r.state === state);
    const sum = results && Object.keys(STATE).map((s) => `${of(s).length} ${STATE[s].toLowerCase()}`).join(', ');
    return `<p>These checks cover the learning rules, the sample course, saved data and the wording. The full test also walks through every page in a browser: run <code>node prototype/js/test.js</code> before each commit.</p>
      <div class="trow"><button class="go" id="c-run">Run the logic checks</button></div>
      <div role="status">${results ? `<p id="c-sum">${sum}</p>` : ''}</div>
      ${results ? Object.keys(STATE).map((s) => (of(s).length ? `<h4>${STATE[s]}</h4><ul>${of(s).map((r) => `<li>${esc(`${r.group}: ${r.name}`)}${r.msg ? `<pre tabindex="0">${esc(r.msg)}</pre>` : ''}</li>`).join('')}</ul>` : '')).join('') : ''}`;
  }

  // ---------- demo controls ----------
  const dayLine = () => { const n = App.S.data.dayOffset; return `${Store.today(App.S.data)}${n ? `, ${n} day${n === 1 ? '' : 's'} after the start` : ', the first day'}`; };
  // Who acts in Projects (tasks.js). The names stand here because the panel is in English only.
  const people = () => { const p = App.S.data.projects[0]; return [...(p ? p.members.map((m) => [m.id, m.id === 'me' ? 'The student' : m.name]) : []), [Tasks.OUTSIDER, 'Outside classmate']]; };
  // A session has its own data, and its tasks belong to the first day. The day has a line of its own, so
  // its text never wraps and moves the buttons under the pointer.
  const demoPart = () => (T && T.phase !== 'end' ? '<p>A student test is running. Finish or stop it first.</p>' : `<p>The sample course does not follow the calendar. Move its day to see cards fall due again; what was done stays.</p>
      <p>Today in the app:<br><b id="d-today">${dayLine()}</b></p>
      <div class="trow"><button class="go" id="d-next">Advance one day</button><button id="d-first">Back to 17 December</button></div>
      <h4>Acting as</h4>
      <p>Shows a task from every side: submit it as one member, review it as another. It changes only who acts in Projects. Today, Library and the account stay the student's.</p>
      <div class="trow" role="group" aria-label="Acting as">${people().map(([id, name]) => `<button id="as-${id}" data-as="${id}" aria-pressed="${Tasks.current(App.S.data) === id}">${esc(name)}</button>`).join('')}</div>
      <h4>Sample data</h4>
      <p>Deletes everything the person signed in, or the guest, has done in the app and starts the sample course again. Accounts, the data of the others and test results are kept.</p>
      <div class="trow"><button id="d-reset">Reset sample data</button></div>`);

  // ---------- the panel ----------
  const scale = (name, title, from, to) => `<h4>${esc(title)}</h4><div class="likert">${[1, 2, 3, 4, 5, 6, 7].map((n) =>
    `<label><input type="radio" name="${name}" value="${n}"><span>${n}</span></label>`).join('')}</div><div class="ends"><span>${from}</span><span>${to}</span></div>`;
  // A session's fields are read before every redraw and filled in after it: a task can end by itself
  // while an issue is typed, and another part of the panel can be opened in the middle of the questionnaire.
  const fields = () => (T && part === 'student' ? [...el().querySelectorAll('#part :is(textarea, select, input[type="radio"])')] : []);
  function draw(to = part) {
    fields().forEach((f) => { if (f.type !== 'radio') T.form[f.id] = f.value; else if (f.checked) T.form[f.name] = f.value; });
    part = to;
    panel();
    fields().forEach((f) => { if (f.type === 'radio') f.checked = T.form[f.name] === f.value; else if (f.id in T.form) f.value = T.form[f.id]; });
  }
  function panel() {
    const tabs = Object.entries(PARTS).map(([id, name]) => `<button id="p-${id}" data-part="${id}" aria-pressed="${part === id}">${name}</button>`).join('');
    el().innerHTML = `<div class="parts" role="group" aria-label="Test panel">${tabs}</div><div id="part"></div>`;
    const p = document.getElementById('part');
    if (part === 'student') studentPart(p); else p.innerHTML = part === 'demo' ? demoPart() : checksPart();
  }
  function studentPart(p) {
    if (!T) {
      p.innerHTML = `<p>Four short tasks, then a questionnaire. The session runs as a guest on the sample data; your own account and data come back at the end.</p>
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
    const issues = `<h4>Note an issue</h4><div class="trow"><label for="t-sev">Severity</label><select id="t-sev">${SEVERITY.map((s, i) => `<option value="${i + 1}">${s}</option>`).join('')}</select></div>
      <label for="t-issue">What happened, on which screen</label><textarea id="t-issue"></textarea><div class="trow"><button id="t-add-issue">Add issue</button><span>${r.issues.length} noted</span></div>`;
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
    const timer = document.getElementById('t-timer'), day = document.getElementById('d-today');
    if (day && day.textContent !== dayLine()) day.textContent = dayLine(); // the app can reset the data too
    document.querySelectorAll('#part [data-as]').forEach((b) => b.setAttribute('aria-pressed', String(Tasks.current(App.S.data) === b.dataset.as)));
    if (timer) timer.textContent = ((Date.now() - T.taskStart) / 1000).toFixed(1) + ' s';
  }
  function exportJson() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(all(), null, 2)], { type: 'application/json' }));
    a.download = 'student-test-results.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const CLICKS = {
    'c-run': runChecks,
    'd-next': () => App.setDay(App.S.data.dayOffset + 1),
    'd-first': () => App.setDay(0),
    'd-reset': () => { if (confirm('Delete everything this person has done in the app and start the sample course again?')) App.resetData(); },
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
  window.TestPanel = {
    init(app) {
      App = app;
      const btn = document.getElementById('test-toggle');
      btn.addEventListener('click', () => {
        const p = el(); p.hidden = !p.hidden; btn.setAttribute('aria-pressed', String(!p.hidden));
        if (!p.hidden && !p.firstChild) draw();
        // The panel changes the viewport size (beside or under the device), so refit the frame.
        App.render({ harness: true });
      });
      el().addEventListener('click', (ev) => { const b = ev.target.closest('button'), fn = b && CLICKS[b.id];
        if (fn) fn(b);
        else if (b && b.dataset.as) { App.setActor(b.dataset.as); draw(); document.getElementById(b.id).focus(); }
        else if (b && b.dataset.part) { draw(b.dataset.part); document.getElementById(b.id).focus(); }
      });
      window.addEventListener('proto:event', onEvent);
      setInterval(tick, 100);
    },
  };
})();
