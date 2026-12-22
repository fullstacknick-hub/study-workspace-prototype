/*
 * Daily reading: the three sections on Today, the list of all articles, the page of one article, and
 * what is special about an article in the reader (its link and summary, the paragraphs the student
 * pastes, their own translations).
 *
 * The articles are in articles.js, their order comes from recommend.js, an article in the library is
 * made by article-source.js. An article opens as a page of its own (route "article") and, on wide
 * windows, beside the list it was chosen from: Today, or all articles (route "articles").
 *
 * Loaded after screens.js, which calls daily(), view() and fit() for the pages it shares with this file,
 * and publisher(), readerTop(), pasteBox(), noTranslation() and ownTranslation() in the reader.
 */
(function () {
  const K = window.Screens.kit;
  const { esc, words } = UI;
  const { P, TODAY, en, F, SRC } = K;
  const st = () => window.S;
  const SECTIONS = ['press', 'academic', 'news'], ON_TODAY = 2;

  // ---------- the articles ----------
  const item = (id) => ARTICLES.items.find((a) => a.id === id);
  const ranked = () => Recommend.rank(ARTICLES.items, st().data, TODAY());
  const saved = (id) => !!st().data.feed.saves[id];
  const zhUi = () => I18n.lang === 'zh';
  const publisher = (s) => (zhUi() ? s.publisherZh : s.publisher); // of a source in the library
  const siteOf = (a) => en(zhUi() ? a.sourceZh : a.source);
  // The year stands in a date only when it is not the year of the snapshot.
  const dateOf = (a) => (a.date.slice(0, 4) === ARTICLES.captured.slice(0, 4) ? I18n.date(a.date) : I18n.dateYear(a.date));
  const shortOf = (id) => esc(K.courseShort(id));
  const because = (r) => (r.courseId ? t('art.because', { course: shortOf(r.courseId) }) : '');
  const factsOf = (a, date = dateOf(a)) => [`<b>${siteOf(a)}</b>`, date, t(a.lang === 'zh' ? 'art.inZh' : 'art.inEn'), t('art.minutes', { n: a.minutes })];
  const original = (url, cls) => `<a class="btn ${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${t('art.read')}</a>`;
  const outside = (url) => `<p>${t('art.outside', { host: `<span lang="en">${esc(new URL(url).host.replace(/^www\./, ''))}</span>` })}</p>`;

  // ---------- covers ----------
  // The article's own picture where its licence is open, else a title page set from its title: the
  // opening phrase, large, in the manner of its section (a newspaper's nameplate, a journal's page, a
  // bulletin). In English the phrase ends where a new part of the sentence starts; in Chinese it is the
  // longest part between two marks.
  const opening = (a) => (a.lang === 'zh' ? a.title.split(/[\s,:，：。？！｜]+/).sort((x, y) => y.length - x.length)[0]
    : a.title.split(/[,:.?]| [–-] /)[0].replace(/\s(let|for|with|in|on|to|by|from|that|using|and|or|at|is|are)\s.*$/i, ''));
  const credit = (c) => t('art.credit', { credit: c.credit });
  function cover(a) {
    if (a.cover) return `<span class="acov pic" title="${esc(credit(a.cover))}"><img src="img/articles/${esc(a.cover.file)}" width="${a.cover.width}" height="${a.cover.height}" alt="" decoding="async"></span>`;
    return `<span class="acov is-${a.section}" aria-hidden="true"><span class="plate">${siteOf(a)}</span><span class="aw">${words(en(opening(a)))}</span></span>`;
  }

  // ---------- lists ----------
  const row = (r, { picture = false, open = null, reason = true } = {}) => {
    const a = r.item;
    return `<li><button class="row story" data-act="open-article" data-article="${a.id}"${open === a.id ? ' aria-current="true"' : ''}>${picture ? cover(a) : ''}<span class="tx"><span class="head">${words(en(a.title))}</span>${K.facts([...factsOf(a), saved(a.id) && `<span class="mark">${t('art.saved')}</span>`, reason && r.courseId && `<span class="why">${because(r)}</span>`])}</span></button></li>`;
  };

  // The second part of Today. beside: an open page stands next to it, so it is a list of headlines.
  function daily(beside) {
    const rows = ranked(), open = st().route.articleId, n = Object.keys(st().data.feed.saves).filter(item).length;
    const all = (show, label) => `<button class="btn text" data-act="all-articles" data-v="${show}">${label}</button>`;
    return `<section class="daily"><h2 class="sect">${t('art.daily')}<span>${t('art.until', { date: I18n.dateYear(ARTICLES.captured) })}</span></h2>
      <div class="acols">${SECTIONS.map((s) => `<section><h3 class="sect">${t('art.' + s)}</h3><ul>${rows.filter((r) => r.item.section === s).slice(0, ON_TODAY).map((r) => row(r, { picture: !beside, open, reason: !beside })).join('')}</ul></section>`).join('')}</div>
      <div class="exits">${all('', t('art.all', { n: rows.length }))}${n ? all('saved', t('art.savedCount', { n })) : ''}</div></section>`;
  }

  function list() {
    const { show = '', articleId } = st().route, open = K.wide() && item(articleId);
    const rows = ranked().filter((r) => !show || (show === 'saved' ? saved(r.item.id) : r.item.section === show));
    const head = K.topbar({ title: t('art.daily'), sub: t('art.until', { date: I18n.dateYear(ARTICLES.captured) }) });
    const body = `<div class="listing"><div class="picks">${K.choice(t('art.show'), 'show-articles', [['', t('lib.all')], ...SECTIONS.map((s) => [s, t('art.' + s)]), ['saved', t('art.saved')]], show)}</div>
      <p class="settext">${t('art.order')}</p>
      ${rows.length ? SECTIONS.map((s) => [s, rows.filter((r) => r.item.section === s)]).filter(([, l]) => l.length).map(([s, l]) => K.group(t('art.' + s), t('art.count', { n: l.length }), `<ul>${l.map((r) => row(r, { open: open && open.id })).join('')}</ul>`)).join('') : `<p class="empty">${t('art.noneSaved')}</p>`}</div>`;
    return open ? K.beside(head, 'articles', body, `[data-article="${open.id}"]`, view(open)) : K.shell(`${head}<div class="scroll" data-keep-scroll="articles">${body}</div>`);
  }

  // ---------- one article ----------
  const authors = (a) => (a.authors.length > 3 ? t('art.byMore', { names: a.authors.slice(0, 3).join(zhUi() ? '、' : ', ') }) : a.authors.length ? t('art.by', { names: a.authors.join(zhUi() ? '、' : ', ') }) : '');
  const LICENCES = { 'CC BY 4.0': 'by/4.0', 'CC BY-SA 4.0': 'by-sa/4.0', 'CC0 1.0': 'zero/1.0' };
  function figure(a) {
    const c = a.cover;
    const licence = c && `<a class="linkbtn" lang="en" href="https://creativecommons.org/${c.licence.startsWith('CC0') ? 'publicdomain' : 'licenses'}/${LICENCES[c.licence]}/" target="_blank" rel="noopener noreferrer">${esc(c.licence)}</a>`;
    return `<figure class="afig">${cover(a)}${c ? `<figcaption><p>${t('art.credit', { credit: `<span lang="en">${esc(c.credit)}</span>` })}</p>${K.facts([licence, t('art.resized')])}</figcaption>` : ''}</figure>`;
  }
  const toggle = (kind, a, label) => { const on = !!st().data.feed[kind][a.id]; return `<button class="word${on ? ' on' : ''}" data-act="feed" data-kind="${kind}" data-article="${a.id}" aria-pressed="${on}"><span data-mk="${kind}:${a.id}" data-mv="${on}">${label}</span></button>`; };

  function body(a) {
    const r = ranked().find((x) => x.item.id === a.id), own = ArticleSource.find(st().data, a.id);
    const names = r.words.map(([e, zh]) => (zhUi() ? zh : e)).join(zhUi() ? '、' : ', ');
    return `<div class="opened">${figure(a)}<div>
        ${K.facts(factsOf(a, I18n.dateYear(a.date)))}${a.authors.length ? `<p>${authors(a)}</p>` : ''}
        <div class="exits">${original(a.url, 'filled')}${own ? `<button class="btn outlined" data-act="open-source" data-src="${own.id}">${t('rv.openBook')}</button>` : `<button class="btn outlined" data-act="add-article" data-article="${a.id}">${t('art.add')}</button>`}<span class="marks">${toggle('likes', a, t('art.like'))}${toggle('saves', a, t('art.save'))}</span></div>
        ${outside(a.url)}${own ? `<p>${t('art.inLibrary', { course: shortOf(own.courseId) })}</p>` : ''}</div></div>
      <h3 class="sect">${t('art.summary')}</h3><div class="asum"><p class="t-bl${zhUi() ? ' zhp' : ''}">${esc(a.summary[I18n.lang])}</p><p>${t('art.ours')}</p></div>
      ${r.courseId ? `<h3 class="sect">${because(r)}</h3><p>${t('art.matched', { words: esc(names) })}</p>` : ''}`;
  }
  const view = (a) => K.inPane('art:' + a.id, `<h2 class="t-title" id="art-h" tabindex="-1">${words(en(a.title))}</h2>${body(a)}`);
  function page() {
    const a = item(st().route.articleId);
    return a ? K.shell(`${K.topbar({ title: a.title })}<div class="scroll" data-keep-scroll="art:${a.id}"><div class="listing">${body(a)}</div></div>`, { nav: !K.compact() }) : list();
  }

  // Turning the tablet: what stands beside a list on wide windows is a page of its own on narrow ones.
  function fit() {
    const S = st(), r = S.route, last = S.history[S.history.length - 1] || {};
    if (K.wide() && r.name === 'article') {
      const { _scroll, _focus, ...home } = ['today', 'articles'].includes(last.name) ? S.history.pop() : { name: 'today' };
      delete home.cardId;
      S.route = { ...home, articleId: r.articleId };
    } else if (!K.wide() && r.articleId && r.name !== 'article') {
      const { articleId, top, ...home } = r;
      if (last.name !== r.name) S.history.push(home);
      S.route = { name: 'article', articleId };
    }
  }

  // ---------- an article in the reader ----------
  function readerTop(s, paragraph) {
    const sum = st().data.passages.find((p) => p.sourceId === s.id && p.kind === 'summary'), n = ArticleSource.pasted(st().data, s.id).length;
    return `<section class="arttop"><h2 class="t-tl">${words(en(s.title))}</h2>${K.facts([I18n.dateYear(s.published), t('lib.imported', { date: I18n.date(s.imported) })])}<div class="exits">${original(s.url, 'outlined')}${outside(s.url)}</div></section>
      ${sum ? `<section class="artsum"><h2 class="sect">${t('art.summary')}</h2>${paragraph(sum)}<p>${t('art.ours')}</p></section>` : ''}
      ${n ? `<h2 class="sect">${t('paste.own')}<span>${t('paste.count', { n })}</span></h2><p class="pasted">${t('paste.tap')}</p>` : ''}`;
  }
  const pasteBox = (s) => `<section class="pastebox"><h2 class="sect">${t('paste.title')}</h2><p>${t('paste.why')}</p>
      <div class="${K.tfCls('paste')}"><label for="paste">${t('paste.label')}</label><textarea id="paste" data-input="paste-draft" data-k="paste:${s.id}" data-src="${s.id}" ${K.tfAria('paste')}>${esc(F('paste:' + s.id, s.pasteDraft || ''))}</textarea>${K.tfSup('paste')}</div>
      <div class="exits"><button class="btn outlined" data-act="paste" data-src="${s.id}">${t('paste.add')}</button></div></section>`;
  const changeBtn = (p) => (p.kind === 'pasted' ? `<button class="linkbtn" data-act="change-pasted" data-p="${p.id}">${t('paste.change')}</button>` : '');
  const translateBtn = (p, label) => `<button class="linkbtn" data-act="own-translation" data-p="${p.id}">${label}</button>`;
  // In the place of a translation that does not exist: it says so, and the student may write one. One in the
  // paragraph's own language was written before a change switched the language; it stays in sight.
  const noTranslation = (p) => {
    const lang = K.langOf(p), old = p.kind === 'pasted' && p[lang];
    return `<div class="notr" lang="${zhUi() ? 'zh-CN' : 'en'}"><span>${t('reader.noTr')}</span>${translateBtn(p, t('reader.writeTr'))}${changeBtn(p)}${old ? `<p>${t('reader.oldTr', { text: `<span lang="${lang}">${esc(old)}</span>` })}</p>` : ''}</div>`;
  };
  const ownTranslation = (p) => `<span class="tag edited">${t('reader.ownTr')}</span>${translateBtn(p, t('reader.changeTr'))}${changeBtn(p)}`;

  // ---------- sheets ----------
  const cancel = () => `<button class="btn text" data-act="close">${t('common.cancel')}</button>`;
  // Text typed in these two sheets is kept on the page under a key of its own, so Escape or a tap outside does
  // not lose it. Cancel and Save end it.
  const textKey = (act, p) => (act === 'own-translation' ? `ot:${p.id}:${K.langOf(p)}` : 'cp:' + p.id);
  const cancelText = (key) => `<button class="btn text" data-act="cancel-text" data-k="${key}">${t('common.cancel')}</button>`;
  const SHEETS = {
    'add-article': (r) => `<div class="result"><h3>${t('art.add')}</h3><p>${t('art.addWhat')}</p>
      <h4 class="tb-h" id="ac-l">${t('art.course')}</h4>
      <ul class="list" role="radiogroup" aria-labelledby="ac-l">${st().data.courses.map((c) => `<li><button class="li${r.course === c.id ? ' sel' : ''}" role="radio" aria-checked="${r.course === c.id}" data-act="article-course" data-course="${c.id}"><span class="body"><span class="hd">${K.courseName(c)}</span><span class="sp">${esc(c.code)}</span></span></button></li>`).join('')}</ul>
      <div class="exits">${cancel()}<button class="btn filled" data-act="do-add-article"${r.course ? '' : ' disabled'}>${t('art.addTo')}</button></div></div>`,
    'change-pasted'(r) {
      const p = P(r.para), key = textKey('change-pasted', p);
      return `<div class="result"><h3>${t('paste.change')}</h3>
      <div class="${K.tfCls('cp')}"><label for="cp">${t('paste.label')}</label><textarea id="cp" data-input="form" data-k="${key}" ${K.tfAria('cp')}>${esc(F(key, p.text))}</textarea>${K.tfSup('cp')}</div>
      <div class="exits"><button class="btn text" data-act="delete-pasted" data-p="${r.para}">${t('paste.delete')}</button>${cancelText(key)}<button class="btn filled" data-act="save-pasted" data-p="${r.para}">${t('common.save')}</button></div></div>`;
    },
    'delete-pasted': (r) => `<div class="result"><h3>${t('paste.deleteQ')}</h3><p class="t-bl">${t(P(r.para).zh || P(r.para).en ? 'paste.deleteWarnTr' : 'paste.deleteWarn')}</p>
      <div class="exits">${cancel()}<button class="btn danger" data-act="do-delete-pasted" data-p="${r.para}">${t('paste.delete')}</button></div></div>`,
    'own-translation'(r) {
      const p = P(r.para), zh = K.langOf(p) === 'zh', key = textKey('own-translation', p);
      return `<div class="result"><h3>${t('reader.ownTr')}</h3><p class="rvpass" lang="${K.langOf(p)}">${esc(p.text)}</p>
        <div class="tf"><label for="ot">${t(zh ? 'reader.trEn' : 'reader.trZh')}</label><textarea id="ot" lang="${zh ? 'en' : 'zh'}" data-input="form" data-k="${key}">${esc(F(key, (zh ? p.en : p.zh) || ''))}</textarea></div>
        <div class="exits">${cancelText(key)}<button class="btn filled" data-act="save-translation" data-p="${p.id}">${t('common.save')}</button></div></div>`;
    },
  };

  // ---------- actions ----------
  const value = (id) => document.getElementById(id).value;
  const drop = (key) => { if (st().ui.form) delete st().ui.form[key]; };
  const done = (msg, params) => { K.closeResult(); App.render(); if (msg) App.snack(msg, params); };
  const act = {
    'open-article'(el) {
      const S = st(), id = el.dataset.article;
      App.log('open-article', { article: id });
      if (!K.wide()) { App.go('article', { articleId: id }); return; }
      // top: where the page stood before it folded to a list beside the article (close-pane in screens.js).
      const { cardId, top = document.querySelector('#appbody .scroll').scrollTop, ...home } = S.route;
      S.route = { ...home, top, articleId: id }; S.ui = {};
      App.focusAfter('#art-h'); App.render();
    },
    'all-articles'(el) { App.go('articles', { show: el.dataset.v }); },
    'show-articles'(el) { const S = st(); S.route = { ...S.route, show: el.dataset.v }; App.render(); },
    feed(el) {
      const { kind, article } = el.dataset, marks = st().data.feed[kind];
      if (marks[article]) delete marks[article]; else marks[article] = TODAY();
      App.log('feed', { kind, article, on: !!marks[article] });
      App.render();
      if (kind === 'saves' && marks[article]) App.snack('snack.artSaved');
    },
    'add-article'(el) { K.openResult({ kind: 'add-article', article: el.dataset.article, course: ranked().find((r) => r.item.id === el.dataset.article).courseId }); },
    'article-course'(el) { st().ui.result.course = el.dataset.course; K.rerenderResult(); },
    'do-add-article'() {
      const { data, ui: { result: r } } = st(), s = ArticleSource.add(data, item(r.article), r.course, ARTICLES.captured);
      App.log('article-added', { article: r.article, source: s.id });
      App.focusAfter(`#appbody [data-act="open-source"][data-src="${s.id}"]`);
      done('snack.artAdded', { course: K.courseShort(s.courseId) });
    },
    paste(el) {
      const S = st(), id = el.dataset.src, s = SRC(id), key = 'paste:' + id, text = F(key, s.pasteDraft || '');
      s.pasteDraft = null;
      const room = App.persist(); // where nothing can be saved at all, the app works in memory
      const list = ArticleSource.paste(S.data, id, text);
      if (!list.length) { K.fieldFail('paste', 'err.paste'); return; }
      if (room && !App.persist()) { // too much for the storage: nothing is added, and the text stays in the box
        list.forEach((p) => ArticleSource.remove(S.data, p.id));
        S.ui.form = { ...S.ui.form, [key]: text };
        K.fieldFail('paste', 'acc.errSave');
        return;
      }
      drop(key);
      S.ui.scrollToPid = list[0].id;
      App.log('pasted', { source: id, n: list.length });
      App.render(); App.snack('snack.pasted', { n: list.length });
    },
    'change-pasted'(el) { K.openResult({ kind: 'change-pasted', para: el.dataset.p }); },
    'cancel-text'(el) { drop(el.dataset.k); done(); },
    'save-pasted'(el) {
      if (!ArticleSource.change(st().data, el.dataset.p, value('cp'))) { K.fieldFail('cp', 'err.paste'); return; }
      drop(textKey('change-pasted', P(el.dataset.p))); done();
    },
    'delete-pasted'(el) { K.openResult({ kind: 'delete-pasted', para: el.dataset.p }); },
    'do-delete-pasted'(el) {
      const S = st();
      ArticleSource.remove(S.data, el.dataset.p);
      if (S.ui.focus === el.dataset.p) S.ui.focus = null; // what the page menu is about
      done('snack.pastedGone');
    },
    'own-translation'(el) { K.openResult({ kind: 'own-translation', para: el.dataset.p }); },
    'save-translation'(el) {
      const S = st();
      ArticleSource.translate(S.data, el.dataset.p, value('ot'));
      drop(textKey('own-translation', P(el.dataset.p)));
      S.ui.revealed = { ...S.ui.revealed, [el.dataset.p]: true };
      done();
    },
  };

  const modal = (kind, label, more) => ({ view: SHEETS[kind], label, modal: true, own: true, ...more });
  Screens.add({
    routes: { articles: { view: list, dest: 'today' }, article: { view: page, dest: 'today' } },
    sheets: {
      'add-article': modal('add-article', 'art.add', { tall: true }),
      'change-pasted': modal('change-pasted', 'paste.change', { tall: true }),
      'delete-pasted': modal('delete-pasted', 'paste.deleteQ'),
      'own-translation': modal('own-translation', 'reader.ownTr', { tall: true }),
    },
    act,
    input: {
      // What is in the paste box is saved while typing: the student goes to another tab to copy, and a page
      // can be reloaded meanwhile. A draft too large for the storage stays on the page only, or nothing else
      // could be saved either.
      'paste-draft'(el) {
        const s = SRC(el.dataset.src);
        Screens.input.form(el);
        s.pasteDraft = el.value || null;
        App.persistSoon(() => { s.pasteDraft = null; App.persist(); });
      },
    },
  });
  window.ReadingList = { item, daily, view, fit, publisher, readerTop, pasteBox, noTranslation, ownTranslation };
})();
