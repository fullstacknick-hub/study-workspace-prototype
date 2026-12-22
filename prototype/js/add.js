/*
 * Adding the student's own material: the page Add with its ways, the page that shows what was read before
 * it goes into the library, and deleting an added source. js/import.js reads the file or the text.
 *
 * An added source is a source like any other, with the kind of its file (file) and passages that have no
 * prepared translation, hints or explanations. Only its text is kept. Pasted text that is not added yet
 * stands in S.data.adding.text, so going back or closing the app does not lose it.
 */
(function () {
  const K = Screens.kit;
  const { esc, quote } = UI;
  const { en, F, COURSE, SRC, TODAY, wide, announce } = K;
  const D = () => window.S.data;
  const ACCEPT = '.pdf,.docx,.pptx,.txt,.md,.markdown,application/pdf,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation';
  const WHY = {
    type: 'add.errType', image: 'add.errImage', old: 'add.errOld', locked: 'add.errLocked', broken: 'add.errBroken', big: 'add.errBig', long: 'add.errLong',
    empty: 'add.errEmpty', scan: 'add.errScan', offline: 'add.errOffline', browser: 'add.errBrowser', many: 'add.errMany',
  };
  const KIND = { pdf: 'src.ownPdf', docx: 'src.ownWord', pptx: 'src.ownSlides', text: 'src.ownText', md: 'src.ownText', paste: 'src.ownPaste' };

  // What is read now, what came of it, and what went wrong. None of it is saved, and it belongs to the
  // person who chose the file: somebody else who signs in does not see it.
  let job = null, made = null, failed = null;
  const mine = (x) => (x && x.user === S.user.id ? x : null);
  const here = (name) => S.route.name === name;
  // What stands in the field. A text the storage has no room for is only on the page (S.pasted): in the data it
  // would keep everything that is done later from being saved too.
  const pasted = () => (S.pasted === null || S.pasted === undefined ? D().adding.text : S.pasted);

  // ---------- the page Add ----------
  const fail = () => { const f = mine(failed); return f ? `<p class="failed" id="add-failed" role="alert" tabindex="-1">${f.name ? t('add.failed', { name: en(f.name) }) : t('add.failedText')}<br>${t(WHY[f.code])}</p>` : ''; };
  const step = (j) => (j.pages > 1 ? t('add.readingPage', { name: en(j.name), n: j.n, total: j.pages }) : t('add.reading', { name: en(j.name) }));
  const way = (attrs, name, sub) => `<li><button class="setrow" ${attrs}><span class="body"><span class="t-bl">${t(name)}</span><span>${t(sub)}</span></span></button></li>`;
  function page() {
    const j = mine(job), f = mine(failed), fromText = f && !f.name;
    return K.shell(`${K.topbar({ title: t('nav.capture') })}<div class="scroll" data-keep-scroll="add"><div class="listing addpage">
      ${K.group(t('cap.import'), '', `<p class="t-bl">${t('add.kinds')}${wide() ? ` ${t('add.drop')}` : ''}</p>
        <div class="exits"><button class="btn filled" data-act="add-choose"${j && j.name ? ' aria-busy="true"' : ''}>${t('add.choose')}</button>${j && j.name ? `<button class="btn text" data-act="add-stop">${t('add.stop')}</button>` : ''}</div>
        ${j && j.name ? `<p id="add-step">${step(j)}</p>` : ''}${f && !fromText ? fail() : ''}<input type="file" id="add-file" class="vh" tabindex="-1" aria-hidden="true" accept="${ACCEPT}" data-change="add-file">`)}
      ${K.group(t('add.paste'), '', `<div class="${K.tfCls('add-text')}"><label for="add-text" class="vh">${t('add.paste')}</label><textarea id="add-text" rows="5" style="--rows:5" data-input="add-text" ${K.tfAria('add-text')}>${esc(pasted())}</textarea>${K.tfSup('add-text')}</div>
        ${fromText ? fail() : ''}<div class="exits"><button class="btn outlined" data-act="add-next"${pasted().trim() ? '' : ' aria-disabled="true"'}${j && !j.name ? ' aria-busy="true"' : ''}>${t('add.next')}</button></div>`)}
      ${K.group(t('add.more'), '', `<ul>${way('data-act="note-new"', 'cap.note', 'cap.noteSub')}${way('data-act="go" data-to="problem"', 'cap.problem', 'cap.problemSub')}
        <li>${Account.missing('cap-photo', 'cap.photo')}</li><li>${Account.missing('cap-camera', 'cap.camera')}</li></ul>`)}
      </div></div>`);
  }
  // input: a File, or { text }. Reading a long PDF takes a while.
  async function take(input) {
    if (mine(job)) return;
    const me = job = { user: S.user.id, name: input.name || '', n: 0, pages: 0 }, live = () => job === me && !!mine(me);
    failed = null; made = null;
    App.render();
    if (me.name) announce(t('add.reading', { name: me.name }));
    const r = await Import.read(input, { live, step(n, pages) { Object.assign(me, { n, pages }); const el = document.getElementById('add-step'); if (el && live()) el.innerHTML = step(me); } })
      .then((got) => ({ got }), (e) => { if (!e.code) console.error(e); return { code: WHY[e.code] || e.code === 'gone' ? e.code : 'broken' }; });
    const wanted = live();
    if (job === me) job = null;
    if (!wanted) return;
    if (r.got) {
      const course = Import.courseIn(me.name, D().courses), { courses } = D();
      made = { user: me.user, got: r.got, title: r.got.title, courseId: course ? course.id : courses.length === 1 ? courses[0].id : null };
      App.go('add-check');
      return;
    }
    failed = { user: me.user, name: me.name, code: r.code };
    App.render();
    document.getElementById('add-failed').focus();
  }

  // ---------- what was read ----------
  const START = 700; // characters of it that are shown
  function start(ps) {
    const out = [];
    let n = 0;
    for (const p of ps) {
      if (n >= START) break;
      const text = p.text.length > START - n ? p.text.slice(0, START - n).trim() + '…' : p.text;
      if (p.heading && p.heading !== made.title) out.push(`<p lang="${p.lang}"><b>${esc(p.heading)}</b></p>`);
      out.push(`<p lang="${p.lang}">${esc(text)}</p>`);
      n += p.text.length;
    }
    return out.join('');
  }
  function check() {
    const m = mine(made);
    if (!m) return K.shell(`${K.topbar({ title: t('add.title') })}<div class="empty"><p>${t('add.lost')}</p><button class="btn filled" data-act="add-again">${t('add.back')}</button></div>`);
    const { got } = m, slides = got.type === 'slides', blank = got.pages - new Set(got.passages.map((p) => p.page)).size, bad = (S.ui.ferr || {})['add-course'];
    const { courses } = D();
    return K.shell(`${K.topbar({ title: t('add.title') })}<div class="scroll" data-keep-scroll="add-check"><div class="listing addcheck"><div class="form">
        <div class="${K.tfCls('add-title')}"><label for="add-title">${t('edit.title')}</label><input id="add-title" type="text" autocomplete="off" maxlength="160" lang="${got.language}" data-input="add-title" ${K.tfAria('add-title')} value="${esc(m.title)}">${K.tfSup('add-title')}</div>
        <div class="${K.tfCls('add-course')}"><div class="fieldgroup" id="add-course" tabindex="-1"${bad ? ' aria-describedby="add-course-sup"' : ''}><span class="fieldlabel">${t('lib.course')}</span><div class="addcourse">${courses.length ? K.choice(t('lib.course'), 'add-course', courses.map((c) => [c.id, en(K.courseShort(c.id))]), m.courseId) : ''}${Courses.newBtn('btn text')}</div></div>${K.tfSup('add-course')}</div></div>
      ${K.group(t('add.found'), K.facts([t(KIND[got.kind]), t(slides ? 'lib.countSlides' : 'lib.countPages', { n: got.pages }), t(got.language === 'zh' ? 'lang.zh' : 'lang.en')]), `<div class="own">${start(got.passages)}</div>
        <p class="settext">${[got.kind !== 'paste' && t('add.kept'), got.cut && got.kind !== 'paste' && t('add.cut'), !got.cut && blank > 0 && t('add.blank', { n: blank })].filter(Boolean).join(I18n.lang === 'zh' ? '' : ' ')}</p>`)}
      ${S.ui.failed ? `<p class="failed" id="add-full" role="alert" tabindex="-1">${t(S.ui.failed)}</p>` : ''}
      <div class="exits stick"><button class="btn filled" data-act="do-add">${t('add.do')}</button><button class="btn text" data-act="add-again">${t('add.back')}</button></div></div></div>`);
  }
  // Where the browser blocks storage nothing is ever kept, and the app says so (account.js): that is no
  // reason to refuse what works until the page is closed.
  const kept = () => App.persist() || Auth.repo.unavailable() === 'acc.noStorage';

  // The source and its passages as the library keeps them. A paragraph is counted on its page.
  function records(got, { title, courseId }) {
    const id = Store.newId('s'), day = TODAY(), on = new Map();
    const passages = got.passages.map(({ page: n, ...p }) => { on.set(n, (on.get(n) || 0) + 1); return { id: Store.newId('p'), sourceId: id, anchor: { page: n, para: on.get(n) }, kind: 'added', ...p }; });
    const source = { id, courseId, type: got.type, file: got.kind, title, detailKey: KIND[got.kind], pages: got.pages, language: got.language, outline: got.outline, progress: 0, imported: day, lastOpened: day };
    return { source, passages };
  }
  function put() {
    const m = mine(made), title = m.title.replace(/\s+/g, ' ').trim();
    if (!title) { K.fieldFail('add-title', 'err.name'); return; }
    if (!COURSE(m.courseId)) { K.fieldFail('add-course', 'add.errCourse'); return; }
    const { source, passages } = records(m.got, { title, courseId: m.courseId }), data = D(), before = [data.sources, data.passages, data.adding.text];
    data.sources = [...data.sources, source]; data.passages = data.passages.concat(passages);
    if (m.got.kind === 'paste') data.adding.text = '';
    if (!kept()) {
      [data.sources, data.passages, data.adding.text] = before; App.persist();
      S.ui.failed = 'add.errFull'; App.render(); document.getElementById('add-full').focus();
      return;
    }
    if (m.got.kind === 'paste') S.pasted = null;
    made = null;
    App.log('source-added', { source: source.id, kind: source.file });
    // Back leads to where the student was before, not to a form that is done.
    S.history = S.history.filter((r) => !['add', 'add-check', 'course'].includes(r.name));
    S.route = { name: 'reader', sourceId: source.id }; S.ui = {};
    App.focusAfter('#appbody .title'); App.render({ nav: 'forward' });
    App.snack('snack.added');
  }

  // ---------- dropping a file ----------
  // A browser opens a file that is dropped anywhere on a page, and what was open is gone. Here it is only
  // taken on the page Add.
  const over = (on) => { const el = document.querySelector('#appbody .addpage'); if (el) el.classList.toggle('over', on); };
  ['dragover', 'dragleave', 'drop'].forEach((type) => window.addEventListener(type, (ev) => {
    if (!ev.dataTransfer || ![...ev.dataTransfer.types].includes('Files')) return;
    ev.preventDefault();
    const on = here('add') && !mine(job) && !!ev.target.closest && !!ev.target.closest('#screen') && !S.ui.result;
    ev.dataTransfer.dropEffect = on ? 'copy' : 'none';
    over(on && type === 'dragover');
    if (type !== 'drop' || !on) return;
    const { files } = ev.dataTransfer;
    if (files.length > 1) { failed = { user: S.user.id, name: files[0].name, code: 'many' }; App.render(); document.getElementById('add-failed').focus(); } else if (files.length) take(files[0]);
  }));

  const none = (what) => () => K.openResult({ kind: 'cap-none', what });
  Screens.add({
    routes: { add: { view: page, dest: 'library', bare: true }, 'add-check': { view: check, dest: 'library', bare: true, up: () => ({ name: 'add' }) } },
    sheets: {
      // Why a way to add is not available
      'cap-none': { label: 'nav.capture', modal: true, view: (r) => { const [name, why] = { photo: ['cap.photo', 'cap.photoWhy'], camera: ['cap.camera', 'cap.cameraWhy'] }[r.what]; return `<div class="result"><h3>${t(name)}</h3><p class="t-bl">${t(why)}</p></div>`; } },
    },
    act: {
      capture() { failed = null; if (!here('add')) App.go('add'); },
      'add-choose'() { if (!mine(job)) document.getElementById('add-file').click(); },
      'add-stop'() { job = null; App.focusAfter('[data-act="add-choose"]'); App.render(); },
      'add-next'() { failed = null; if (!pasted().trim()) { K.fieldFail('add-text', 'err.paste'); return; } take({ text: pasted() }); },
      'add-again'() { made = null; if ((S.history[S.history.length - 1] || {}).name === 'add') App.back(); else { S.route = { name: 'add' }; S.ui = {}; App.render({ nav: 'back' }); } },
      'add-course'(el) { made.courseId = el.dataset.v; if (S.ui.ferr) delete S.ui.ferr['add-course']; App.render(); },
      'do-add': put,
      'cap-photo': none('photo'), 'cap-camera': none('camera'),
      // The text goes; what the student made from it stays, and says that the passage was deleted.
      'source-delete'(el) {
        const id = el.dataset.src, of = new Set(D().passages.filter((p) => p.sourceId === id).map((p) => p.id));
        const left = D().cards.some((c) => (c.anchors || []).some((x) => of.has(x))) || D().notes.some((n) => of.has(n.passageId));
        App.undoable(left ? 'snack.srcDeleted' : 'snack.deletedName', { name: quote(SRC(id).title) }, () => {
          Links.remove(D(), { type: 'source', id });
          D().passages = D().passages.filter((p) => p.sourceId !== id);
          S.history = S.history.filter((r) => r.sourceId !== id || r.name === 'library').map((r) => (r.sourceId === id ? { ...r, sourceId: undefined } : r));
          S.ui = {};
          if (here('library')) { S.route = { ...S.route, sourceId: undefined }; App.render(); } else if (S.history.length) App.back(); else { S.route = { name: 'library' }; App.render({ nav: 'back' }); }
        });
      },
    },
    input: {
      'add-text'(el) { K.clearErr(el); S.pasted = null; D().adding.text = el.value; const go = document.querySelector('[data-act="add-next"]'); if (el.value.trim()) go.removeAttribute('aria-disabled'); else go.setAttribute('aria-disabled', 'true'); App.persistSoon(() => { S.pasted = D().adding.text; D().adding.text = ''; App.persist(); App.snack('snack.pasteLost'); }); },
      'add-title'(el) { K.clearErr(el); if (made) made.title = el.value; },
    },
    // Who leaves the page has changed their mind. What was read waits while a course is made for it.
    after(route) { if (route.name !== 'add') job = null; if (!['add', 'add-check', 'course'].includes(route.name)) made = null; },
    change: { 'add-file'(el) { const [file] = el.files; el.value = ''; if (file) take(file); } },
  });
  // choose: a course that was made on the way. deleteBtn: for the page of a source (link-pages.js).
  window.Adding = { kept, take, choose(id) { if (mine(made)) made.courseId = id; }, deleteBtn: (s) => (s.file ? `<button class="btn text" data-act="source-delete" data-src="${esc(s.id)}">${t('src.delete')}</button>` : '') };
})();
