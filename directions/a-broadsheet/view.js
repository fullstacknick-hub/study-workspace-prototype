/*
 * Broadsheet markup. One page frame: masthead, the sheet (Today's front page or Library's listing),
 * the open story over part of it, and on phones the section line at the bottom.
 */
(function () {
  // Chinese has no spaces, so a headline can break in the middle of a word. Keep words whole.
  const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
  const keep = (html) => html.replace(/ – /g, '\u00a0– ').replace(/\b(\w-|an? )\w+/gi, (m) => `<span class="nb">${m}</span>`); // p-values, "a systematic"
  const RUN = /第[一二三四五六七八九十百]+[\u4e00-\u9fff]|(?:(?!第[一二三四五六七八九十百])[\u4e00-\u9fff]){2,}/g; // "第八次" is one word too
  const split = (run) => (/^第[一二三四五六七八九十百]/.test(run) ? [{ segment: run }] : [...seg.segment(run)]);
  const words = (html) => keep(seg ? html.replace(RUN, (run) => split(run).map((s) => (s.segment.length > 1 ? `<span class="nb">${s.segment}</span>` : s.segment)).join('')) : html);
  const bar = (pct) => `<span class="bar" aria-hidden="true"><i style="width:${pct}%"></i></span>`;
  const current = (c, kind, id) => (c.level && c.level.kind === kind && c.level.id === id ? ' aria-current="true"' : '');
  const btn = (act, id, cls, body, attrs = '') => `<button class="${cls}" data-act="${act}" data-id="${id}"${attrs}>${body}</button>`;

  // ---------- covers ----------
  // A title page set from the article's own title and source: its opening phrase, large. Each section
  // is set the way its kind of publication is: a newspaper nameplate, a journal page, a bulletin.
  // The phrase ends before the first word that starts a new part of the sentence.
  const opening = (title) => title.split(/[,:，：。？！?]/)[0].replace(/\s(let|for|with|in|on|to|by|from|that|using|and|or|at|is|are)\s.*$/i, '').trim();
  // In the English interface a Chinese title still has to be marked as Chinese.
  const zhAttr = (c, a) => (a.lang === 'zh' && !c.zh ? ' lang="zh-CN"' : '');
  const cover = (c, a, big) => {
    const text = opening(a.rawTitle), long = /[\u4e00-\u9fff]/.test(text) ? text.length > 9 : text.length > 18;
    return `<span class="cover is-${a.section}${big ? ' big' : ''}${long ? ' long' : ''}" aria-hidden="true"><span class="plate">${words(a.source)}</span><span class="words"${a.lang === 'en' ? ' lang="en"' : zhAttr(c, a)}>${words(c.esc(text))}</span>${big ? `<span class="foot">${a.dateYear}</span>` : ''}</span>`;
  };

  // ---------- parts ----------
  const state = (k) => `<span class="state" data-skey="card-${k.id}" data-state="${k.done ? 'done' : k.state}">${k.glyph}${k.stateLabel}</span>`;
  const cardRow = (c, k, text = k.prompt) => btn('open-card', k.id, 'row', `<span class="head">${words(text)}</span><span class="facts">${state(k)}<span>${k.course.short}</span></span>`, current(c, 'card', k.id));
  const story = (c, a) => btn('open-article', a.id, 'story', `${cover(c, a)}<span class="tx"><span class="head"${zhAttr(c, a)}>${words(a.title)}</span><span class="facts"><b>${a.source}</b><span>${a.date}</span><span>${a.langLabel}</span>${a.minutes ? `<span>${a.minutes}</span>` : ''}${a.saved ? `<span class="mark" data-skey="save-${a.id}" data-state="true">${c.w('saved')}</span>` : ''}</span></span>`, current(c, 'article', a.id));
  const termRow = (g) => btn('open-term', g.id, 'row', `<span class="pair"><b>${g.term}</b><span>${g.zh}</span></span>`);
  const sourceRow = (s) => btn('open-source', s.id, 'row', `<span class="head">${words(s.title)}</span><span class="facts"><span>${s.kind}</span><span>${s.size}</span></span>`);
  const origins = (c, list) => `<h3 class="sec">${c.w('source')}</h3><ol class="origins">${list.map((x) => `<li><span class="n">${x.n}</span><span>${x.label}</span></li>`).join('')}</ol>`;
  const choice = (act, items, label) => `<div class="choice" role="group" aria-label="${label}">${items.map((x) => btn(act, x.id, 'word', x.label, ` aria-pressed="${x.on}"`)).join('')}</div>`;

  // On wide the list beside an open story has another shape than the full one, so it keeps its own
  // scroll place: it opens at the current item, and the full list comes back where it was left.
  // A custom element, because it runs before core.js measures places for the motions.
  const beside = (c) => (c.level && c.width === 'wide' ? '-beside' : '');
  let left = null, came = '';
  customElements.define('keep-place', class extends HTMLElement {
    connectedCallback() {
      const body = this.parentElement, now = body.dataset.scroll;
      if (now.endsWith('-beside')) { const row = body.querySelector('[aria-current]'); if (row) row.scrollIntoView({ block: 'nearest' }); }
      else if (came === now + '-beside' && left && left.list === this.dataset.list) body.scrollTop = left.y;
    }
  });
  function leavePlace() {
    const body = document.querySelector('.body');
    came = body ? body.dataset.scroll : '';
    if (body && !came.endsWith('-beside')) left = { list: body.querySelector('keep-place').dataset.list, y: body.scrollTop };
  }

  // Arrow keys move between the Library tabs, as a tab list should.
  document.addEventListener('keydown', (ev) => {
    const tab = ev.target.closest('[role="tab"]'), step = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
    if (!tab || !step) return;
    const all = [...tab.parentElement.children], to = all[(all.indexOf(tab) + step + all.length) % all.length];
    ev.preventDefault(); to.focus(); to.click();
  });

  // ---------- frame ----------
  const nav = (c) => `<nav class="nav" aria-label="${c.t('nav.main')}">${c.nav.map((n) => `<button data-act="nav" data-to="${n.id}"${n.on ? ' aria-current="page"' : ''}>${n.label}</button>`).join('')}</nav>`;
  function masthead(c) {
    const today = c.S.screen === 'today';
    const [key, list] = { sources: ['lib.countSources', c.sources], cards: ['lib.countCards', c.cards], glossary: ['lib.countTerms', c.terms] }[c.S.tab];
    return `<header class="mast"><h1 data-screen-title tabindex="-1">${c.t(today ? 'nav.today' : 'nav.library')}</h1><p class="line">${today ? c.today : c.t(key, { n: list.length })}</p>${c.width === 'compact' ? '' : nav(c)}</header>`;
  }

  // ---------- today ----------
  function today(c) {
    const [lead, ...rest] = c.due;
    // Cards glide within their column. When an article opens on wide, the whole section moves below the
    // reading, and cards flying across the headlines would say nothing, so they have no key then.
    const still = c.width === 'wide' && c.level && c.level.kind === 'article';
    const li = (k, cls = '', after = '') => `<li class="${cls}"${still ? '' : ` data-key="${k.id}"`}>${cardRow(c, k)}${after}</li>`;
    const head = (label, n) => `<h2 class="sec">${label}<span>${c.w('cardsDue', { n })}</span></h2>`;
    const due = lead
      ? `${head(c.w('due'), c.due.length)}<ul class="due">${li(lead, 'lead', `<button class="main" data-act="start">${c.t('today.startReview')}</button>`)}${rest.map((k) => li(k)).join('')}</ul>`
      : `<div class="clear"><h2 class="head">${words(c.w('allDone'))}</h2><button class="plain" data-act="nav" data-to="library">${c.t('today.openLibrary')}</button></div>`;
    const done = c.done.length ? `${head(c.w('done'), c.done.length)}<ul class="done">${c.done.map((k) => li(k)).join('')}</ul>` : '';
    // Beside an open story the front page becomes an index of headlines.
    const index = c.level && c.width === 'wide', first = (part) => (index && (c.level.kind === 'article') === (part === 'daily') ? ' first' : '');
    return `<div class="front${index ? ' index' : ''}"><section class="cards${first('cards')}">${due}${done}</section>
      <section class="daily${first('daily')}"><h2 class="sec">${c.w('daily')}<span>${c.until}</span></h2>
        <div class="cols">${c.sections.map((s) => `<section><h3 class="sec">${s.label}</h3><ul>${s.items.map((a) => `<li${c.width === 'wide' ? '' : ` data-key="${a.id}"`}>${story(c, a)}</li>`).join('')}</ul></section>`).join('')}</div></section></div>`;
  }

  // ---------- library ----------
  // Every listing is groups with a hanging head: the course, or the day when ordered by last opened.
  function groups(items, key, headOf, row, cls = '') {
    const map = new Map();
    items.forEach((x) => map.set(key(x), [...(map.get(key(x)) || []), x]));
    return [...map.values()].map((list) => `<section class="group"><h2 class="hang">${headOf(list[0])}</h2><ul class="${cls}">${list.map((x) => row(x)).join('')}</ul></section>`).join('');
  }
  function library(c) {
    // The key names the layout too: rows glide when the order changes, not when the list is reset narrower.
    const { S } = c, courseHead = (x) => `<b>${words(x.course.name)}</b><span>${x.course.code}</span>`, byCourse = (x) => x.course.id, recent = S.sort === 'byRecent';
    const list = {
      sources: () => groups(c.sources, recent ? (s) => s.opened : byCourse, recent ? (s) => `<b>${s.openedLabel}</b>` : courseHead,
        (s) => `<li data-key="${s.id}${beside(c)}">${btn('open-source', s.id, 'row src', `<span class="head">${words(s.title)}</span><span class="kind">${s.kind}</span><span class="size">${s.size}</span><span class="seen">${recent ? s.course.short : `${c.w('byRecent')} ${s.openedLabel}`}</span><span class="prog"><span>${s.progress}</span>${bar(s.pct)}</span>`, current(c, 'source', s.id))}</li>`),
      cards: () => groups(c.cards, byCourse, courseHead, (k) => `<li>${btn('open-card', k.id, 'row crd', `<span class="head">${words(k.text)}</span>${state(k)}`, current(c, 'card', k.id))}</li>`),
      glossary: () => groups(c.terms, byCourse, courseHead, (g) => `<li>${btn('open-term', g.id, 'row trm', `<span class="pair"><b class="head">${g.term}</b><span class="head tr">${g.zh}</span></span><span class="def">${g.definition}</span>${g.locked ? `<span class="mark">${g.lockedLabel}</span>` : ''}`, current(c, 'term', g.id))}</li>`, 'dict'),
    };
    const courses = [{ id: 'all', label: c.w('allCourses'), on: S.course === 'all' }, ...c.courses.map((x) => ({ id: x.id, label: x.short, on: x.on }))];
    const sorts = ['byCourse', 'byRecent'].map((id) => ({ id, label: c.w(id), on: S.sort === id }));
    return `<div class="lib"><div class="tools">
        <div class="tabs" role="tablist">${c.tabs.map((x) => btn('tab', x.id, 'tab', x.label, ` role="tab" id="tab-${x.id}" aria-selected="${x.on}" aria-controls="listing"${x.on ? '' : ' tabindex="-1"'}`)).join('')}</div>
        ${choice('course', courses, c.w('courses'))}
        ${S.tab === 'sources' ? `<div class="sort"><span>${c.w('sort')}</span>${choice('sort', sorts, c.w('sort'))}</div>` : ''}</div>
      <div role="tabpanel" id="listing" aria-labelledby="tab-${S.tab}">${list[S.tab]()}</div></div>`;
  }

  // ---------- open story ----------
  const STORY = {
    card: (c, k) => {
      // Where the story covers the list, it ends with what follows there: the cards still due, or in
      // Library the other cards of the course.
      const due = c.S.screen === 'today';
      const next = c.width === 'wide' ? [] : (due ? c.due : c.cards.filter((x) => x.course.id === k.course.id)).filter((x) => x.id !== k.id).slice(0, 4);
      return `<h2 class="title" data-title tabindex="-1">${words(k.prompt)}</h2>
      <p class="facts under">${state(k)}<span>${k.course.name}</span></p>
      <div class="split"><div class="write"><label for="answer">${c.t('rv.write')}</label><textarea id="answer" data-input="answer" data-id="${k.id}">${c.esc(k.answer)}</textarea>${btn('submit', k.id, 'main', c.t('rv.submit'))}</div>
      <aside>${origins(c, k.anchors)}</aside></div>
      ${next.length ? `<h3 class="sec">${c.w(due ? 'next' : 'cards')}</h3><ul>${next.map((x) => `<li>${cardRow(c, x, due ? x.prompt : x.text)}</li>`).join('')}</ul>` : ''}`;
    },
    article: (c, a) => {
      // Where the story covers the list, it ends with its neighbours from there.
      // Before that, why it is here: the course it was chosen for, with the student's own cards.
      const own = [...new Map([...c.due, ...c.done, ...c.cards].filter((k) => k.course.id === a.course.id).map((k) => [k.id, k])).values()].slice(0, 3);
      const rows = own.length ? own.map((k) => cardRow(c, k, k.text)) : c.sources.filter((s) => s.course.id === a.course.id).map(sourceRow);
      const others = c.sections.find((s) => s.id === a.section).items.filter((x) => x.id !== a.id);
      return `<div class="opened">${cover(c, a, true)}<div><h2 class="title" data-title tabindex="-1"${zhAttr(c, a)}>${words(a.title)}</h2>
        <ul class="ledger"><li><b>${a.source}</b></li><li>${a.dateYear}</li><li><span>${a.langLabel}</span>${a.minutes ? `<span>${a.minutes}</span>` : ''}</li></ul>
        <div class="acts"><a class="main" href="${a.url}" target="_blank" rel="noopener noreferrer">${c.w('original')}</a>${btn('save', a.id, 'toggle', c.w(a.saved ? 'saved' : 'save'), ` data-skey="save-${a.id}" data-state="${a.saved}" aria-pressed="${a.saved}"`)}</div></div></div>
        <h3 class="sec">${a.reason}</h3><ul>${rows.map((r) => `<li>${r}</li>`).join('')}</ul>
        ${c.width === 'wide' ? '' : `<h3 class="sec">${a.sectionLabel}</h3><ul class="more">${others.map((x) => `<li>${story(c, x)}</li>`).join('')}</ul>`}`;
    },
    source: (c, s) => {
      const others = c.width === 'wide' ? [] : c.sources.filter((x) => x.course.id === s.course.id && x.id !== s.id);
      return `<h2 class="title" data-title tabindex="-1">${words(s.title)}</h2>
      <div class="facts under"><span>${s.course.name}</span><span>${s.kind}</span><span>${s.size}</span><span class="prog"><span>${s.progress}</span>${bar(s.pct)}</span></div>
      <div class="split"><div><div class="sec"><h3>${c.w('sample')}</h3>${choice('font', c.fonts, c.w('readFont'))}</div>
          ${c.reading(s.passage)}<p class="where">${s.passage.where}</p>
          ${s.cards.length ? `<h3 class="sec">${c.w('cards')}</h3><ul>${s.cards.map((k) => `<li>${cardRow(c, k, k.text)}</li>`).join('')}</ul>` : ''}</div>
        <aside><h3 class="sec">${c.w('outline')}</h3><ul class="toc">${s.outline.map((o) => `<li><span>${words(o.title)}</span><span>${o.page}</span></li>`).join('')}</ul>
          ${s.terms.length ? `<h3 class="sec">${c.w('terms')}</h3><ul>${s.terms.map((g) => `<li>${termRow(g)}</li>`).join('')}</ul>` : ''}</aside></div>
      ${others.length ? `<h3 class="sec">${c.tabs[0].label}</h3><ul>${others.map((x) => `<li>${sourceRow(x)}</li>`).join('')}</ul>` : ''}`;
    },
    term: (c, g) => {
      // The cards that use this term, found by matching the words.
      const word = new RegExp('\\b' + g.term.replace(/<[^>]+>/g, '') + '\\b', 'i'), cards = c.cards.filter((k) => word.test(k.text));
      const others = c.width === 'wide' ? [] : c.terms.filter((x) => x.course.id === g.course.id && x.id !== g.id);
      return `<h2 class="title entry" data-title tabindex="-1">${g.term}<span>${g.zh}</span></h2>
      <p class="def">${words(g.definition)}</p>
      <div class="acts">${btn('lock', g.id, 'toggle', g.lockedLabel, ` data-skey="lock-${g.id}" data-state="${g.locked}" aria-pressed="${g.locked}"`)}<span>${g.course.name}</span></div>
      ${origins(c, g.anchors)}
      ${cards.length ? `<h3 class="sec">${c.w('cards')}</h3><ul>${cards.map((k) => `<li>${cardRow(c, k, k.text)}</li>`).join('')}</ul>` : ''}
      ${others.length ? `<h3 class="sec">${c.w('terms')}</h3><ul>${others.map((x) => `<li>${termRow(x)}</li>`).join('')}</ul>` : ''}`;
    },
  };
  const stroke = (d) => `<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
  function level(c) {
    const { kind, id, item } = c.level;
    const back = c.width === 'wide' ? stroke('M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5') + c.t('common.close') : stroke('M20 12H5M11 5.5 4.5 12 11 18.5') + c.w('backTo', { s: c.nav.find((n) => n.on).label });
    return `<section class="level" data-level="${kind}:${id}"><div class="bar-top"><button class="back" data-act="close">${back}</button></div>
      <article class="sheet is-${kind}" data-scroll="level-${kind}-${id}">${STORY[kind](c, item)}</article></section>`;
  }

  // core.js folds a copy of the old story away, and a copy starts scrolled to its top. Put it back
  // where the student was reading.
  function keepFoldScroll() {
    const old = document.querySelector('.level:not(.ghost) .sheet'), y = old ? old.scrollTop : 0;
    if (y) queueMicrotask(() => { const g = document.querySelector('.ghost .sheet'); if (g) g.scrollTop = y; });
  }

  window.DIRECTION = {
    id: 'a-broadsheet',
    render(c) {
      keepFoldScroll(); leavePlace();
      const small = c.width === 'compact', covered = c.level && c.width !== 'wide' ? ' inert' : '';
      return `<div class="page${c.level ? ' has-level' : ''}">${small ? '' : masthead(c)}
        <main class="body" data-scroll="${c.S.screen}${beside(c)}"${covered}>${small ? masthead(c) : ''}${c.S.screen === 'today' ? today(c) : library(c)}<keep-place data-list="${[c.S.screen, c.S.tab, c.S.course, c.S.sort]}"></keep-place></main>
        ${c.level ? level(c) : ''}${small ? nav(c) : ''}
        <p class="note" role="status">${c.S.note}</p></div>`;
    },
  };
})();
