/* Adding material, and the page of one thing: a source, card, term or note with what it is connected to, and its form. */
(function () {
  const { D, S, W, w, esc, C, P, Src } = M, K = V.kit, { icon, pill, round, glyph, state, roll, grille, badge, ai, srcDots, top2, page, foot, field, row, strips, en } = K, ACT = App.act, X = EXTRA, zi = () => (S.lang === 'zh' ? 1 : 0);
  Object.assign(W, {
    addTitle: ['Add', '添加'], addWhat: ['material', '资料'], pickFile: ['Choose a file', '选择文件'], pickSub: ['Word, PowerPoint, text or Markdown', 'Word、PowerPoint、纯文本或 Markdown'], pickPhoto: ['Take a photo', '拍一页'], pickPhotoSub: ['Text on paper or on the board', '纸上或黑板上的文字'], paste: ['Paste text', '粘贴文字'], pasteSub: ['An empty line ends a paragraph', '空一行就是新的一段'], sample: ['Try the example file', '用示例文件试试'],
    pdfNo: ['This demo cannot read a PDF of your own, because it loads nothing from the network. Use the example file, or paste the text.', '演示不从网络加载任何东西，所以读不了你自己的 PDF。请用示例文件，或者粘贴文字。'], reading: ['Reading', '正在读取'], ofN: ['of {n} pages', '/ {n} 页'], stop: ['Stop', '停止'], goodToKnow: ['Everything is read on this device.', '所有内容都在这台设备上读取。'],
    checkIt: ['Check before adding', '添加前看一下'], title: ['Title', '标题'], into: ['Course', '课程'], found: ['Text to add', '要添加的文字'], parasPages: ['{p} paragraphs on {n} pages', '{n} 页，共 {p} 段'], termsFound: ['proposed terms for the glossary', '建议加入术语表的词'], needCourse: ['Choose a course first.', '先选一门课程。'], needText: ['Paste some text first.', '先粘贴一些文字。'],
    dup: ['You already have this text, in “{s}”.', '资料库里已经有这份内容：《{s}》。'], openIt: ['Open it', '打开它'], asVersion: ['As a new version of “{s}”', '作为《{s}》的新版本'], asNew: ['As a source of its own', '作为单独的一份'], same: ['A source with this title is there already.', '已经有同名的资料。'],
    added: ['Added', '已添加'], cardsProp: ['proposed cards from your new source', '根据新资料建议的卡片'], keptS: ['Kept', '已留下'], readNow: ['Start reading', '开始读'], pickP: ['Which of these do you want to remember?', '想记住哪几段？'], pickN: ['A passage you choose becomes a card. You explain it in your own words and compare it with the text.', '选中的段落会变成卡片：先用自己的话讲一遍，再和原文对照。'], reviewN: [['Review {n} card', 'Review {n} cards'], '去复习这 {n} 张'],
    aboutCard: ['About this card', '这张卡片的详情'], aboutSource: ['About this source', '这份资料的详情'], source1: ['Source', '资料'], card1: ['Card', '卡片'], term1: ['Term', '术语'], note1: ['Note', '笔记'], article1: ['Article', '文章'], text1: ['Text', '文字'], untitled: ['Untitled', '未命名'], noTerms: ['No terms in this course yet. Select a word while reading to add one.', '这门课还没有术语。阅读时选中一个词就能加。'], noFiles: ['No sources in this course yet.', '这门课还没有资料。'], noText: ['There is no text in this source yet.', '这份资料里还没有文字。'], stateOff: ['Show all states', '显示全部状态'],
    read: ['Read', '去读'], edit1: ['Edit', '修改'], del: ['Delete', '删除'], deleted: ['Deleted', '已删除'], contents: ['Contents', '目录'], moveTo: ['Move to another course', '移到别的课程'], links: ['Connected', '有联系的内容'], linkIn: ['links here', '链接到这里'], linkOut: ['linked from here', '这里链接出去'], mention: ['mentions it', '提到了它'], linkIt: ['Make it a link', '变成链接'], linked: ['Linked', '已链接'], noLinks: ['Nothing is connected to it yet.', '还没有和它有联系的内容。'], hiddenLinks: ['Shown after today’s check, because they could give the answer away.', '今天自测之后再显示，免得透露答案。'],
    history: ['What happened to it', '经过'], myNote: ['My note', '我的备注'], proposed: ['proposed this card', '建议了这张卡片'], byMe: ['Written by you', '你写的'], quizMe: ['Practice question', '练习题'], answerIt: ['Answer it', '去作答'], lock: ['Always translate it this way', '翻译时固定用这个译法'], locked: ['Used in every later translation', '以后的翻译都用它'], unlocked: ['A suggestion only', '只作参考'], example: ['In your material', '原文例句'],
    newVer: ['There is a new version', '有新版本'], verSub: [['{n} passage changed, {c} of your cards stand on it', '{n} passages changed, {c} of your cards stand on them'], '{n} 处改动，涉及你的 {c} 张卡片'], before: ['Before', '原来'], after: ['Now', '现在'], useVer: ['Use the new version', '换成新版本'], keepVer: ['Keep the old one', '保留旧的'], verDone: ['Changed. Your marks and notes stayed.', '已换成新版本，标记和笔记都还在。'], flagged: ['Its source has changed. Check that the card is still right.', '它的出处改过了，看看卡片还对不对。'], flagOk: ['Still right', '还是对的'],
    question: ['Question', '问题'], qNote: ['If you rewrite the question, its key points no longer fit and you judge your answers yourself.', '改写问题以后，原来的要点就不再适用，由你自己判断答得怎样。'], noteOpt: ['Note, optional', '备注（选填）'], termF: ['Term', '术语'], transF: ['Translation', '译法'], defF: ['Definition, optional', '解释（选填）'], text2: ['Text', '正文'], linkTip: ['Type [[ to link to something in your library.', '输入 [[ 可以链接到资料库里的内容。'], saved: ['Saved', '已保存'], needOne: ['Write something first.', '先写点内容。'], newNote: ['New note', '写笔记'], newTerm: ['New term', '添加术语'], editIt: ['Edit', '修改'], renameS: ['Title', '标题'], orphan: ['“{n}” leads nowhere yet', '“{n}”还没有对应的内容'], onPassage: ['On {s}', '写在{s}'],
  });

  // ---------- adding ----------
  const blank = () => ({ stage: 'pick', text: (D.adding && D.adding.text) || '' });
  const courses = (now, act) => `<div class="opt" role="group" aria-label="${w('into')}"><span class="b">${w('into')}</span><div class="pills">${D.courses.map((x) => { const c = M.course(x.id); return pill(en(c.name), { act, id: c.id }, now === c.id ? 'on' : '', `aria-pressed="${now === c.id}"`); }).join('')}${pill('+ ' + w('newCourse'), { act: 'add-course' })}</div></div>`;
  V.add = (r) => {
    const v = (r.v = r.v && r.v.stage ? r.v : { ...blank(), courseId: r.id || (D.courses.length === 1 ? D.courses[0].id : '') });
    if (v.stage === 'reading') return page('add', `${top2(w('reading'), esc(v.name))}<div class="reading"><div class="huge">${roll('page', v.n || 0)}<span>${w('ofN', { n: v.pages })}</span></div>${grille(Math.round(((v.n || 0) / v.pages) * 61))}</div><p>${w('goodToKnow')}</p><div class="acts">${pill(w('stop'), { act: 'add-back' })}</div>`);
    if (v.stage === 'check') {
      const g = v.got, twin = same(g), old = !twin && D.sources.find((s) => s.title.trim().toLowerCase() === String(v.title || '').trim().toLowerCase());
      return page('add', `${top2(w('checkIt'), esc(v.title))}<div class="two-col"><div>${twin ? `<p class="note bad">${esc(w('dup', { s: M.srcTitle(twin) }))}</p><div class="acts">${pill(w('openIt'), { act: 'open-source', id: twin.id }, 'on')}</div>` : ''}${field(w('title'), 'title', v.title)}${courses(v.courseId, 'add-to')}
        ${old ? `<div class="opt"><span class="b">${w('same')}</span><div class="pills">${pill(esc(w('asVersion', { s: M.srcTitle(old) })), { act: 'add-version', v: old.id }, v.version ? 'on' : '', `aria-pressed="${!!v.version}"`)}${pill(w('asNew'), { act: 'add-version', v: '' }, v.version ? '' : 'on', `aria-pressed="${!v.version}"`)}</div></div>` : ''}
        ${g.terms ? `<div class="opt">${ai(w('termsFound'))}<div class="pills">${g.terms.map((x, i) => pill(`${en(x[0])}<span lang="zh-CN">${esc(x[1])}</span>`, { act: 'add-term', v: i }, v.off && v.off.includes(i) ? '' : 'on', `aria-pressed="${!(v.off && v.off.includes(i))}"`)).join('')}</div></div>` : ''}</div>
        <section class="tile block pad sheetlike"><h2>${w('found')}<span>${w('parasPages', { p: g.passages.length, n: g.pages })}</span></h2>${g.passages.slice(0, 4).map((p) => `<p class="said ${p.lang === 'zh' ? 'zh' : ''}">${en(p.text.slice(0, 220))}${p.text.length > 220 ? '…' : ''}</p>`).join('')}</section></div>`, { foot: foot(w('addTitle'), w('addTitle'), { act: 'add-do' }, !twin && !!v.courseId) });
    }
    if (v.stage === 'done') {
      const props = v.props || [], mine = !v.got.ready, kept = Object.values(v.took).filter((id) => S.order.includes(id) && !S.done.includes(id));
      return page('add', `${top2(w('added'))}<div class="two-col"><button class="tile hero ${M.course(Src(v.sid).courseId).k} short" data-act="open-source" data-id="${v.sid}" data-tile="src-${v.sid}"><span class="q" data-title>${en(M.srcTitle(Src(v.sid)))}</span><span class="go1"><span>${w('readNow')}</span>${icon('ne')}</span></button>
        <div>${props.length ? `${mine ? `<h2 class="parth">${w('pickP')}</h2><p class="note">${w('pickN')}</p>` : ai(w('cardsProp'))}${strips(props.map((c, i) => row({ no: v.took[i] ? glyph('new') : M.two(i + 1), text: en(M.local(c[0])), sub: mine && v.got.pages < 2 ? '' : esc(M.anchor(c[1])), end: v.took[i] ? w('keptS') : icon('plus'), o: { act: 'prop', v: i } })))}${kept.length ? `<div class="acts">${pill(w('reviewN', { n: kept.length }), { act: 'open-card', id: kept[0], tile: 'kept' }, 'on')}</div>` : ''}` : ''}</div></div>`);
    }
    return page('add', `${top2(w('addTitle'), w('addWhat'))}${r.err ? `<p class="note bad" role="alert">${esc(r.err)}</p>` : ''}<div class="ways4">
      <label class="tile big1" data-drop><input type="file" class="vh" data-file accept=".txt,.md,.markdown,.docx,.pptx,.pdf"><span class="b" data-title>${w('pickFile')}</span><span class="under">${w('pickSub')}</span><span class="round big">${icon('plus')}</span></label>
      <button class="tile big1 inv" data-act="add-sample"><span class="b">${w('sample')}</span><span class="under" lang="en">${esc(X.FILE.name)}</span><span class="round big">${icon('ne')}</span></button>
      <button class="tile big1" data-act="go" data-to="camera" data-tile="camera"><span class="b" data-title>${w('pickPhoto')}</span><span class="under">${w('pickPhotoSub')}</span><span class="round big">${icon('ne')}</span></button></div>
      <div class="narrow">${field(w('paste'), 'text', v.text, { rows: 5, note: w('pasteSub') })}<div class="acts">${round('check', w('checkIt'), { act: 'add-paste' }, 'big end' + (v.text.trim() ? '' : ' wait'))}</div></div>`);
  };
  const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim(), same = (g) => D.sources.find((s) => { const l = D.passages.filter((p) => p.sourceId === s.id); return l.length && l.length === g.passages.length && l.every((p, i) => norm(p.text) === norm(g.passages[i].text)); });
  App.typed.add = (el, r) => { if (el.dataset.f === 'text') { D.adding = { text: el.value }; const b = App.top().in.querySelector('[data-act=add-paste]'); if (b) b.classList.toggle('wait', !el.value.trim()); } };
  const seen = (got, title) => { const r = App.top().route; if (r.kind !== 'add') return; Object.assign(r.v, { stage: 'check', got, title }); r.err = null; App.redraw(); };
  function count(name, pages, then) { const l = App.top(), v = l.route.v; Object.assign(v, { stage: 'reading', name, pages, n: 0 }); l.route.err = null; App.redraw(); const t = setInterval(() => { if (App.top() !== l || v.stage !== 'reading') return clearInterval(t); v.n = Math.min(pages, v.n + Math.ceil(pages / 14)); App.redraw(); if (v.n >= pages) { clearInterval(t); setTimeout(() => { if (App.top() === l && v.stage === 'reading') then(); }, 260); } }, 90); }
  async function take(file) {
    const l = App.top(); if (/\.pdf$/i.test(file.name)) { l.route.err = w('pdfNo'); return App.redraw(); }
    try { const got = await Import.read(file); if (App.top() !== l) return; count(file.name, got.pages, () => seen(got, got.title)); } catch (e) { const code = String(e.code || 'broken'), key = 'add.err' + code[0].toUpperCase() + code.slice(1); l.route.err = t(I18n.has(key) ? key : 'add.errBroken'); App.redraw(); }
  }
  App.root.addEventListener('change', (ev) => { if (ev.target.matches('[data-file]') && ev.target.files[0]) take(ev.target.files[0]); });
  App.root.addEventListener('dragover', (ev) => { const z = ev.target.closest('[data-drop]'); if (z) { ev.preventDefault(); z.classList.add('over'); } });
  App.root.addEventListener('dragleave', (ev) => { const z = ev.target.closest('[data-drop]'); if (z) z.classList.remove('over'); });
  App.root.addEventListener('drop', (ev) => { if (ev.target.closest('[data-drop]') && ev.dataTransfer.files[0]) { ev.preventDefault(); take(ev.dataTransfer.files[0]); } });
  // What a passage has changed to: its marks, notes and cards stay on it, and the cards are flagged for a look.
  function newVersion(list) { const cards = new Set(); list.forEach(({ pid, text, zh }) => { const p = P(pid); p.text = text; p.zh = zh || null; D.cards.filter((c) => c.anchors.includes(pid)).forEach((c) => { c.flag = pid; cards.add(c.id); }); }); return cards.size; }
  function put(v) {
    const g = v.got, day = M.TODAY;
    if (v.version) { const old = D.passages.filter((p) => p.sourceId === v.version), changed = g.passages.slice(0, old.length).map((p, i) => ({ pid: old[i].id, text: p.text, was: old[i].text })).filter((x) => norm(x.text) !== norm(x.was)); newVersion(changed); g.passages.slice(old.length).forEach((p, i) => D.passages.push({ id: Store.newId('p'), sourceId: v.version, kind: 'added', lang: p.lang, anchor: { page: p.page, para: i + 1 }, text: p.text, heading: p.heading })); const s = Src(v.version); s.pages = Math.max(s.pages, g.pages); return v.version; }
    const ready = g.ready, id = ready && !Src(X.FILE.id) ? X.FILE.id : Store.newId('s');
    D.sources.push({ id, courseId: v.courseId, type: ready ? X.FILE.source.type : g.type === 'slides' ? 'slides' : g.type === 'pdf' ? 'pdf' : 'text', title: v.title.trim() || g.title, pages: g.pages, firstPage: 1, lastPage: 1, language: g.language || 'en', imported: day, lastOpened: day, progress: 0, outline: g.outline || [], file: g.name || null });
    g.passages.forEach((p, i) => D.passages.push({ id: p.id || Store.newId('p'), sourceId: id, kind: 'added', lang: p.lang, anchor: { page: p.page, para: i + 1 }, text: p.text, ...(p.zh && { zh: p.zh }), ...(p.heading && { heading: p.heading, headingZh: p.headingZh }) }));
    (g.terms || []).forEach((x, i) => { if (!(v.off || []).includes(i)) D.glossary.push({ id: Store.newId('g'), courseId: v.courseId, term: x[0], translation: x[1], definition: x[2], field: M.course(v.courseId).name, anchors: [x[4]], locked: false }); });
    return id;
  }
  // Without a model nobody proposes a question. The app only lists the first passages that say something, and the
  // student picks: the card asks for the passage in their own words, and they compare it with the text themselves.
  const offer = (sid) => D.passages.filter((p) => p.sourceId === sid && p.text.length > 11).slice(0, 6).map((p) => [M.question(p.id), p.id]);
  Object.assign(ACT, {
    'add-sample'() { const F = X.FILE, there = Src(F.id); if (there) { App.top().route.err = w('dup', { s: M.srcTitle(there) }); return App.redraw(); } count(F.name, F.source.pages, () => seen({ ready: true, name: F.name, pages: F.source.pages, title: F.source.title, language: 'en', terms: F.terms, passages: F.passages.map((x) => ({ id: x[0], page: x[1], heading: x[2], headingZh: x[3], text: x[4], zh: x[5], lang: 'en' })), outline: F.passages.map((x) => ({ title: x[2], page: x[1] })) }, F.source.title)); },
    'add-back'() { App.top().route.v.stage = 'pick'; App.redraw(); },
    async 'add-paste'() { const v = App.top().route.v; if (!v.text.trim()) return App.say(w('needText')); try { const g = await Import.read({ text: v.text }); seen(g, g.title); } catch (e) { App.top().route.err = t('add.errEmpty'); App.redraw(); } },
    'add-to'(el) { App.top().route.v.courseId = el.dataset.id; App.redraw(); }, 'add-term'(el) { const v = App.top().route.v, i = +el.dataset.v; v.off = v.off || []; v.off = v.off.includes(i) ? v.off.filter((x) => x !== i) : [...v.off, i]; App.redraw(); }, 'add-version'(el) { App.top().route.v.version = el.dataset.v; App.redraw(); },
    'add-course'(el) { const r = App.top().route; App.open({ kind: 'course', id: '', done: (id) => { r.v.courseId = id; setTimeout(App.redraw, 50); } }, el); },
    'add-do'() { const v = App.top().route.v; if (same(v.got)) return; if (!v.courseId) return App.say(w('needCourse')); if (!String(v.title).trim()) return App.say(w('needOne')); v.sid = put(v); v.props = v.got.ready ? X.FILE.cards : offer(v.sid); v.took = {}; v.stage = 'done'; v.text = ''; D.adding = { text: '' }; App.top().in.querySelector('.scroll').scrollTop = 0; App.redraw(); },
    prop(el) { const v = App.top().route.v, i = +el.dataset.v, c = v.props[i]; if (v.took[i]) { M.drop(v.took[i]); delete v.took[i]; return App.redraw(); } const id = (v.took[i] = M.fresh(Src(v.sid).courseId, c[1], c[0], 'new', c[2] ? { origin: 'ai', ladderKey: c[2] } : { plain: true, written: ['text'] })); App.redraw(); App.say(M.told(id)); },
  });

  // ---------- one thing and what it is connected to ----------
  const refOf = (id) => Links.refOf(id), KIND = { source: 'source1', card: 'card1', term: 'term1', note: 'note1' }, goItem = (ref) => ({ act: 'go', to: 'item', id: Links.keyOf(ref), tile: 'it-' + Links.keyOf(ref) });
  const inline = (text) => { const ix = Links.index(D); return Links.parse(ix, text).map((p) => (p.ref ? `<a role="link" tabindex="0" class="link" data-act="go" data-to="item" data-id="${Links.keyOf(p.ref)}">${esc(Links.titleOf(D, p.ref))}</a>` : p.miss ? `<span class="orphan" title="${esc(w('orphan', { n: p.miss }))}">${esc(p.miss)}</span>` : esc(p.text))).join(''); };
  const nameRow = (ref, sub, end, o) => row({ no: ref.type === 'card' ? glyph(C(ref.id).state) : { source: icon('doc'), term: 'Aa', note: icon('pen') }[ref.type], text: en(Links.titleOf(D, ref) || w('untitled')), sub, end, o: o || goItem(ref) });
  function connected(ref) {
    if (ref.type === 'card' && Domain.isCheckDue(C(ref.id), M.TODAY) && !S.done.includes(ref.id)) return `<h2 class="parth">${w('links')}</h2><p>${w('hiddenLinks')}</p>`;
    const cut = (x) => `${esc(x.before)}<strong>${esc(x.hit)}</strong>${esc(x.after)}`, inn = Links.backlinks(D, ref), out = Links.edges(D).filter((e) => Links.same(e.from, ref) && e.kind === 'link').map((e) => e.to), men = Links.mentions(D, ref).slice(0, 6);
    const rows = [...inn.map((x) => nameRow(x.ref, `${w('linkIn')}: ${cut(x)}`)), ...out.map((x) => nameRow(x, w('linkOut'))), ...men.map((x) => (x.passage ? row({ no: 'P', text: esc(M.anchor(x.passage)), sub: `${w('mention')}: ${cut(x)}`, o: { act: 'source', pid: x.passage } }) : nameRow(x.ref, `${w('mention')}: ${cut(x)}`))), ];
    const link = men.map((x, i) => ({ x, i })).filter(({ x }) => x.ref && x.field).map(({ x, i }) => pill(`${w('linkIt')}: ${esc(Links.titleOf(D, x.ref))}`, { act: 'link-it', id: Links.keyOf(ref), v: i }));
    return rows.length ? strips(rows, w('links')) + (link.length ? `<div class="pills under">${link.join('')}</div>` : '') : `<h2 class="parth">${w('links')}</h2><p>${w('noLinks')}</p>`;
  }
  const flag = (c) => (c.flag ? `<div class="flag"><p>${w('flagged')}</p><div class="acts">${P(c.flag) ? pill(w('read'), { act: 'source', pid: c.flag }) : ''}${pill(w('flagOk'), { act: 'flag-ok', id: c.id }, 'on')}</div></div>` : '');
  V.flag = flag;
  const parts = {
    source(s) {
      const c = M.course(s.courseId), ver = s.newVersion && X.VERSION.source === s.id ? X.VERSION : null, n = ver && D.cards.filter((k) => ver.changes.some((x) => k.anchors.includes(x.pid))).length;
      return `<div class="factline">${badge(c)}<span>${en(c.name)}<br>${w({ pdf: 'pdf', slides: 'slides', image: 'image', note: 'note', article: 'article1' }[s.type] || 'text1')}, ${t('lib.countPages', { n: s.pages })}, ${t('lib.imported', { date: I18n.date(s.imported || M.TODAY) })}</span></div>
      ${ver ? `<section class="tile block pad ver"><h2>${w('newVer')}</h2><p>${w('verSub', { n: ver.changes.length, c: n })}</p>${ver.changes.map((x) => `<div class="diff"><div><span class="b">${w('before')}</span><p class="said">${en(S.lang === 'zh' ? P(x.pid).zh : P(x.pid).text)}</p></div><div><span class="b">${w('after')}</span><p class="said">${en(S.lang === 'zh' ? x.zh : x.text)}</p></div></div>`).join('')}<div class="acts">${pill(w('keepVer'), { act: 'ver', id: s.id, v: '' })}${pill(w('useVer'), { act: 'ver', id: s.id, v: 1 }, 'on')}</div></section>` : ''}
      <div class="acts">${pill(w('read'), { act: 'open-source', id: s.id }, 'on')}${pill(w('compare'), { act: 'go', to: 'compare', id: s.id })}${pill(w('edit1'), { act: 'go', to: 'edit', id: 's:' + s.id })}${pill(w('del'), { act: 'del', id: 's:' + s.id })}</div>
      <div class="opt" role="group" aria-label="${w('moveTo')}"><span class="b">${w('moveTo')}</span><div class="pills">${D.courses.map((x) => pill(en(M.course(x.id).name), { act: 'move', id: s.id, to: x.id }, x.id === s.courseId ? 'on' : '', `aria-pressed="${x.id === s.courseId}"`)).join('')}</div></div>
      ${(s.outline || []).length ? strips(s.outline.map((o) => { const p = D.passages.find((q) => q.sourceId === s.id && q.anchor.page === o.page); return row({ no: o.page, text: en(M.local(o.title)), end: p ? icon('ne') : '', o: p && { act: 'source', pid: p.id } }); }), w('contents')) : ''}`;
    },
    card(c) {
      const q = V.quizOf(c.id);
      return `${flag(c)}<div class="factline">${state(c.state)}<span>${en(M.course(c.courseId).name)}</span></div>${c.origin === 'ai' ? ai(w('proposed'), srcDots(c.anchors) + (c.edited || c.written ? `<span class="b">${w('edited')}</span>` : '')) : `<div class="ai"><span>${w('byMe')}</span>${srcDots(c.anchors)}</div>`}
      ${c.note ? `<div class="mine"><span class="b">${w('myNote')}</span><p>${inline(M.text(c, 'note'))}</p></div>` : ''}
      <div class="acts">${pill(w('answerIt'), { act: 'open-card', id: c.id }, 'on')}${q ? pill(w('quizMe'), { act: 'go', to: 'quiz', id: q.id }) : ''}${pill(w('edit1'), { act: 'go', to: 'edit', id: 'c:' + c.id })}${pill(w('del'), { act: 'del', id: 'c:' + c.id })}</div>
      ${(c.history || []).length ? strips(c.history.slice().reverse().slice(0, 8).map((h) => row({ no: glyph(h.to), text: `${esc(I18n.date(h.date))}, ${t('state.' + h.to)}`, sub: `${h.why ? esc(M.why(h.why)) : ''}${h.self ? ' ' + w('byYou') : ''}`, end: '' })), w('history')) : ''}`;
    },
    term(g) {
      const p = P((g.anchors || [])[0]);
      return `<p class="huge zhbig" lang="${zi() ? 'en' : 'zh-CN'}">${esc(zi() ? g.term : g.translation)}</p>${g.definition ? `<p class="said">${en(M.local(g.definition))}</p>` : ''}
      <div class="opt"><button class="pill ${g.locked ? 'on' : ''}" data-act="lock" data-id="${g.id}" aria-pressed="${!!g.locked}">${w('lock')}</button><p class="note">${w(g.locked ? 'locked' : 'unlocked')}</p></div>
      ${p ? `<section class="tile block pad"><h2>${w('example')}</h2><p class="said">${en(p.text.split(/(?<=[.。])\s*/).find((x) => x.toLowerCase().includes(g.term.toLowerCase())) || p.text)}</p><div class="acts">${pill(esc(M.anchor(p.id)), { act: 'source', pid: p.id })}</div></section>` : ''}
      <div class="acts">${pill(w('edit1'), { act: 'go', to: 'edit', id: 'g:' + g.id })}${pill(w('del'), { act: 'del', id: 'g:' + g.id })}</div>`;
    },
    note(n) { return `${n.passageId ? `<div class="acts">${pill(esc(w('onPassage', { s: M.anchor(n.passageId) })), P(n.passageId) ? { act: 'source', pid: n.passageId } : { act: 'none' })}</div>` : ''}<div class="notebody">${M.text(n).split('\n').map((x) => `<p>${inline(x)}</p>`).join('')}</div><p class="sub">${esc(I18n.dateLong(n.date))}</p><div class="acts">${pill(w('edit1'), { act: 'go', to: 'edit', id: 'n:' + n.id }, 'on')}${pill(w('del'), { act: 'del', id: 'n:' + n.id })}</div>`; },
  };
  V.item = (r) => { const ref = refOf(r.id), x = Links.recordOf(D, ref); if (!x) return page('item', top2(w('gone'))); return page('item', `${top2(esc(ref.type === 'card' ? M.text(x) : Links.titleOf(D, ref) || w('untitled')), w(KIND[ref.type]))}<div class="two-col"><div>${parts[ref.type](x)}</div><div>${connected(ref)}</div></div>`); };
  Object.assign(ACT, {
    none() {}, 'flag-ok'(el) { C(el.dataset.id).flag = null; App.redraw(); },
    'link-it'(el) { const ref = refOf(el.dataset.id), x = Links.mentions(D, ref)[+el.dataset.v]; if (x) App.undoable(w('linked'), () => Links.linkMention(D, ref, x)); },
    move(el) { const s = Src(el.dataset.id), to = el.dataset.to; if (s.courseId === to) return App.say(w('sameCourse')); App.undoable(w('movedTo', { c: M.course(to).name }), () => { Src(el.dataset.id).courseId = to; }); },
    lock(el) { const g = D.glossary.find((x) => x.id === el.dataset.id); g.locked = !g.locked; App.redraw(); },
    ver(el) { const s = Src(el.dataset.id); if (el.dataset.v) { App.undoable(w('verDone'), () => { newVersion(X.VERSION.changes); Src(el.dataset.id).newVersion = false; }); } else { s.newVersion = false; App.redraw(); } },
    del(el) {
      const ref = refOf(el.dataset.id), name = Links.titleOf(D, ref); App.close(); while (App.top() && !App.top().closing && Links.keyOf(ref).slice(2) === (App.top().route.sid || App.top().route.id)) App.close();
      App.undoable(`${w('deleted')}: ${name}`, () => { if (ref.type === 'source') { D.sources = D.sources.filter((x) => x.id !== ref.id); D.passages = D.passages.filter((p) => p.sourceId !== ref.id); } else Links.remove(D, ref); S.order = S.order.filter((id) => C(id)); });
    },
    'new-note'(el) { App.open({ kind: 'edit', id: 'n:', v: { courseId: el.dataset.id || null } }, el); },
  });

  // ---------- the form of a source, card, term or note ----------
  const TEXT = { c: 'note', n: 'text' };
  function start(r) { // what was typed and not saved is there again
    if (r.ready) return r.v; const k = r.id[0], id = r.id.slice(2), x = id && Links.recordOf(D, refOf(r.id)), kept = D.typed['f:' + r.id]; r.ready = true;
    const from = !x ? {} : k === 's' ? { title: M.srcTitle(x) } : k === 'c' ? { text: M.text(x), note: Links.toEdit(D, M.text(x, 'note') || '') } : k === 'g' ? { term: x.term, translation: x.translation, definition: M.local(x.definition || '') } : { title: M.text(x, 'title') || '', text: Links.toEdit(D, M.text(x)), courseId: Links.courseOf(D, refOf(r.id)) };
    return (r.v = { ...from, ...(r.v || {}), ...(kept || {}) });
  }
  V.edit = (r) => {
    const v = start(r), k = r.id[0], fresh = r.id.length === 2, tip = `<div class="pills sug" data-sug></div>`;
    const inner = k === 's' ? field(w('renameS'), 'title', v.title) : k === 'c' ? field(w('question'), 'text', v.text, { rows: 3, note: w('qNote') }) + field(w('noteOpt'), 'note', v.note, { rows: 4, note: w('linkTip') }) + tip : k === 'g' ? field(w('termF'), 'term', v.term) + field(w('transF'), 'translation', v.translation) + field(w('defF'), 'definition', v.definition, { rows: 3 }) : field(w('title'), 'title', v.title) + field(w('text2'), 'text', v.text, { rows: 8, note: w('linkTip') }) + tip;
    return page('edit', `${top2(w(fresh ? (k === 'g' ? 'newTerm' : 'newNote') : 'editIt'), w({ s: 'source1', c: 'card1', g: 'term1', n: 'note1' }[k]))}${v.passageId ? `<p class="note">${esc(w('onPassage', { s: M.anchor(v.passageId) }))}</p>` : ''}<div class="narrow">${inner}</div>`, { foot: foot(w('save'), w('save'), { act: 'edit-save' }) });
  };
  App.typed.edit = (el, r) => {
    D.typed['f:' + r.id] = { ...r.v }; if (el.dataset.f !== TEXT[r.id[0]]) return; const box = App.top().in.querySelector('[data-sug]'), o = Links.open(el.value, el.selectionStart); r.open = o;
    box.innerHTML = o ? Links.suggest(D, o.q, { courseId: r.v.courseId, limit: 6, not: r.id.length > 2 ? refOf(r.id) : null }).map((x) => pill(`<span>${esc(x.name)}</span><span class="kind">${w(KIND[x.ref.type])}</span>`, { act: 'sug', v: x.label })).join('') : '';
  };
  Object.assign(ACT, {
    sug(el) { const l = App.top(), r = l.route, f = TEXT[r.id[0]], a = l.in.querySelector(`[data-f=${f}]`), o = r.open; if (!o) return; const s = a.value.slice(0, o.at) + `[[${el.dataset.v}]]`, all = s + a.value.slice(o.end); a.value = all; r.v[f] = all; D.typed['f:' + r.id] = { ...r.v }; l.in.querySelector('[data-sug]').innerHTML = ''; r.open = null; a.focus(); a.setSelectionRange(s.length, s.length); },
    'edit-save'() {
      const r = App.top().route, v = r.v, k = r.id[0], id = r.id.slice(2), T = (s) => String(s || '').trim(); if (![v.title, v.text, v.term].some((x) => T(x)) || (k === 'g' && !T(v.translation)) || (k === 'c' && !T(v.text))) return App.say(w('needOne'));
      Links.settle(D);
      if (k === 's') Src(id).title = T(v.title); else if (k === 'c') { const c = C(id); Links.write(c, { text: T(v.text), note: Links.toStored(D, T(v.note)) }); if (M.own(c)) { delete S.rec[id]; } c.edited = true; }
      else if (k === 'g') { const x = { term: T(v.term), translation: T(v.translation) }; if (id) { Links.rename(D, refOf(r.id), x); Object.assign(D.glossary.find((g) => g.id === id), { definition: T(v.definition) }); } else D.glossary.push({ id: Store.newId('g'), courseId: v.courseId, ...x, definition: T(v.definition), field: '', anchors: v.passageId ? [v.passageId] : [], locked: true }); }
      else { const x = { title: T(v.title), text: Links.toStored(D, T(v.text)) }; if (id) { Links.rename(D, refOf(r.id), { title: x.title }); Links.write(Links.recordOf(D, refOf(r.id)), { text: x.text }); } else D.notes.unshift({ id: Store.newId('n'), courseId: v.courseId || null, passageId: v.passageId || null, date: M.TODAY, ...x, written: ['title', 'text'] }); }
      Links.settle(D); delete D.typed['f:' + r.id]; if (S.view === 'library' && !id && k === 'n' && App.top() && document.querySelectorAll('.page').length === 1) S.tab = 'notes'; App.close(); App.say(w('saved'));
    },
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('a[role=link]')) ev.target.click(); });
  App.inline = inline; App.goItem = goItem; App.nameRow = nameRow; App.courses = courses;
})();
