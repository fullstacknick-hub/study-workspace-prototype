/*
 * 大字讲义 / Big-type handout. Markup only; the look is in style.css.
 *
 * Every width uses the same two parts and one foot:
 *   .side  the title field and the list          .wall  the poster wall (articles, or courses)
 *   .foot  the navigation, at thumb height
 * Phone and portrait tablet scroll .side and .wall as one page. Landscape puts them side by side,
 * and an open detail covers the wall, so the list stays in place next to it.
 */
(function () {
  const when = (on, html) => (on ? html : '');
  const bool = (v) => (v ? 'true' : 'false');
  // "5 cards" with the figure pulled out, so it can be set as large as the title.
  const figure = (s) => s.replace(/\d+/, (n) => `<b class="num${n > 9 ? ' two' : ''}">${n}</b>`);
  // Big Chinese type must not break inside a word (怎|么看). The browser's word list gives the places
  // where a line may end; word-break: keep-all in style.css forbids the others. A single
  // character never stands alone: 的 or 时 stays with the word before it, 与 or 在 with the next one.
  // Brackets round an English term are set half as wide, so a line that
  // starts with one still stands on the left edge, and a short term keeps to one line.
  const words = window.Intl && Intl.Segmenter && new Intl.Segmenter('zh', { granularity: 'word' });
  const phrase = (html) => (!words ? html : html
    .replace(/[\u3400-\u9fff]+/g, (run) => {
      const list = [...words.segment(run)].map((x) => x.segment), after = (s) => /^[的了地得着过吗呢吧们时次值量]$/.test(s);
      return list.reduce((out, s, i) => out + (!i || after(s) || (s.length < 2 && i === list.length - 1) || (list[i - 1].length < 2 && !after(list[i - 1])) ? '' : '<wbr>') + s, '');
    })
    .replace(/（([^）<]*)）([\u3400-\u9fff]?)/g, (m, term, next) => `<wbr><span${when(term.length < 23, ' class="whole"')}><span class="open">（</span>${term}<span class="shut">）</span></span>${next && '<wbr>' + next}`)
    .replace(/<span class="shut">）<\/span><\/span>(?=[，。：；？！、])/g, '）</span>'));
  const state = (x) => `<span class="state">${x.glyph}${x.stateLabel}</span>`;
  const facts = (...xs) => `<span class="facts">${xs.filter(Boolean).map((x) => `<span>${x}</span>`).join('')}</span>`;
  // shared/core.js says "1 pages".
  const size = (x) => x.size.replace(/^1 (\w+)s$/, '1 $1');
  const current = (c, kind, id) => when(c.level && c.level.kind === kind && c.level.id === id, ' aria-current="true"');
  const refs = (c, x) => `<section class="refs"><h3>${c.w('source')}</h3><ol>${x.anchors.map((a) => `<li><b class="num">${a.n}</b><span>${a.label}</span></li>`).join('')}</ol></section>`;

  // ---------- rows ----------
  // In Today a card can move to the reviewed list, so there it carries a place and a state.
  const cardRow = (c, x, moves) => `<li${when(moves, ` data-key="${x.id}"`)}><button class="row fill${when(x.done, ' is-done')}" data-act="open-card" data-id="${x.id}"${current(c, 'card', x.id)}${when(moves, ` data-skey="card-${x.id}" data-state="${x.done ? 'done' : 'due'}"`)}>
    <span class="row-title">${phrase(x.text)}</span><span class="row-end">${facts(x.course.short)}${state(x)}</span></button></li>`;

  // The band under a source is its progress. It also ends the row, so no rule is needed.
  const sourceRow = (c, x) => `<li data-key="${x.id}"><button class="row has-band" data-act="open-source" data-id="${x.id}"${current(c, 'source', x.id)}>
    <span class="row-title">${x.title}</span><span class="row-end">${facts(x.kind, size(x))}<b>${x.progress}</b></span>
    <span class="band" aria-hidden="true"><i style="width:${x.pct}%"></i></span></button></li>`;

  const termRow = (c, x) => `<li><button class="row" data-act="open-term" data-id="${x.id}"${current(c, 'term', x.id)}>
    <span class="row-title pair"><span>${x.term}</span><span>${x.zh}</span></span><span class="row-end">${facts(x.course.short)}<b>${x.lockedLabel}</b></span></button></li>`;

  // A cover is a poster of the article's own title, set far too large and cut by the edge. Hyphens must not break there: "of p-".
  const COVER = { r1: 0, r2: 1, r3: 2, r4: 0, r5: 1, r6: 2 };
  const cover = (x) => `<span class="cover cover-${COVER[x.id]}" aria-hidden="true"><span class="cover-source">${x.source}</span><span class="cover-title">${phrase(x.title.replace(/-/g, '-&NoBreak;'))}</span></span>`;

  // ---------- Today ----------
  function today(c) {
    const n = c.due.length;
    const side = `
      <header class="mast"><h1 data-screen-title tabindex="-1">${c.t('nav.today')}</h1>
        ${when(n, `<p class="count">${figure(c.w('cardsDue', { n }))}</p>`)}
        <p class="date">${c.today}</p></header>
      ${n ? `<button class="go" data-act="start">${c.t('today.startReview')}</button>
        <h2 class="vh">${c.w('due')}</h2><ul class="rows">${c.due.map((x) => cardRow(c, x, true)).join('')}</ul>`
    : `<h2 class="empty">${phrase(c.w('allDone'))}</h2><button class="go" data-act="nav" data-to="library">${c.t('today.openLibrary')}</button>`}
      ${when(c.done.length, `<h2 class="bar">${c.w('done')}</h2><ul class="rows">${c.done.map((x) => cardRow(c, x, true)).join('')}</ul>`)}`;
    const wall = `
      <header class="wall-head"><h2>${c.w('daily')}</h2><p>${c.until}</p></header>
      ${c.sections.map((s) => `<section><h3 class="bar">${s.label}</h3><ul class="posters">
        ${s.items.map((x) => `<li><button class="article" data-act="open-article" data-id="${x.id}">
          ${cover(x)}<span class="article-text"><span class="article-title">${phrase(x.title)}</span><span>${facts(`<b>${x.source}</b>`, when(x.saved, `<b>${c.w('saved')}</b>`))}${facts(x.date, x.langLabel, x.minutes)}</span></span></button></li>`).join('')}</ul></section>`).join('')}`;
    return { side, wall };
  }

  // ---------- Library ----------
  function library(c) {
    const S = c.S, all = S.course === 'all';
    const sum = (k) => c.courses.reduce((a, x) => a + (all || x.on ? x[k] : 0), 0);
    const counts = { sources: sum('sources'), cards: sum('cards'), glossary: sum('terms') };
    // data-to="wall" only tells two controls for the same thing apart: core.js finds the pressed one again by its data-*.
    const pick = (act, id, sel, body, cls = 'pick') => `<button class="${cls} fill" data-act="${act}" data-id="${id}"${when(cls !== 'pick', ' data-to="wall"')} aria-pressed="${bool(sel)}" data-skey="${cls}-${id}" data-state="${bool(sel)}">${body}</button>`;
    const list = { sources: () => c.sources.map((x) => sourceRow(c, x)), cards: () => c.cards.map((x) => cardRow(c, x)), glossary: () => c.terms.map((x) => termRow(c, x)) }[S.tab]().join('');
    const side = `
      <header class="mast"><h1 data-screen-title tabindex="-1">${c.t('nav.library')}</h1></header>
      <div class="tabs" role="tablist" aria-label="${c.t('nav.library')}">${c.tabs.map((x) => `<button class="tab fill" role="tab" id="tab-${x.id}" aria-controls="list" aria-selected="${bool(x.on)}" data-act="tab" data-id="${x.id}" data-skey="tab-${x.id}" data-state="${bool(x.on)}"><span>${x.label}</span> <b class="num">${counts[x.id]}</b></button>`).join('')}</div>
      <div class="filter" role="group" aria-label="${c.w('courses')}">${pick('course', 'all', all, c.w('allCourses'))}${c.courses.map((x) => pick('course', x.id, x.on, x.short)).join('')}</div>
      ${when(S.tab === 'sources', `<div class="sort" role="group" aria-label="${c.w('sort')}"><span aria-hidden="true">${c.w('sort')}</span>${['byCourse', 'byRecent'].map((id) => pick('sort', id, S.sort === id, c.w(id))).join('')}</div>`)}
      <div id="list" role="tabpanel" aria-labelledby="tab-${S.tab}"><ul class="rows">${list}</ul></div>`;
    // Landscape only: the courses at poster size. They filter the list too; .filter stays when a detail covers them.
    // Under each course, the source to go on with. The filter narrows c.sources, so this reads the data.
    const resume = (id) => {
      const s = window.APP_DATA.sources.filter((x) => x.courseId === id).sort((a, b) => (a.progress >= 1) - (b.progress >= 1) || b.lastOpened.localeCompare(a.lastOpened))[0];
      const pct = Math.round(s.progress * 100), read = pct >= 100;
      return `<button class="row has-band resume" data-act="open-source" data-id="${s.id}" data-to="wall"><b>${c.t(read ? 'common.open' : 'today.continue')}</b><span lang="en">${c.esc(s.title)}</span><b>${read ? c.w('readAll') : c.w('readPct', { n: pct })}</b>
        <span class="band" aria-hidden="true"><i style="width:${pct}%"></i></span></button>`;
    };
    const name = (x) => `<span class="course-name">${x.short}</span>${facts(c.t('lib.countSources', { n: x.sources }), c.t('lib.countCards', { n: x.cards }), c.t('lib.countTerms', { n: x.terms }))}`;
    const wall = `<h2 class="vh">${c.w('courses')}</h2>${c.courses.map((x) => `<section class="shelf">${pick('course', x.id, x.on, name(x), 'course')}${resume(x.id)}</section>`).join('')}`;
    return { side, wall };
  }

  // ---------- details ----------
  const toggle = (act, x, sel, label) => `<button class="act toggle fill" data-act="${act}" data-id="${x.id}" aria-pressed="${bool(sel)}" data-skey="${act}-${x.id}" data-state="${bool(sel)}">${label}</button>`;
  // A term is a pair: the English word on white, the Chinese one on a field of colour below it.
  // The translation is set as wide as the field allows, so its size follows its number of characters.
  const zhLength = (html) => Math.max(2, html.replace(/<[^>]*>/g, '').length);
  const DETAIL = {
    card: (c, x) => ({
      body: `<div class="over">${facts(x.course.name)}<span data-skey="state-${x.id}" data-state="${x.state}">${state(x)}</span></div>
        <h2 class="ask" data-title tabindex="-1">${phrase(x.prompt)}</h2>
        <div class="write"><label for="answer">${c.t('rv.write')}</label><textarea id="answer" data-input="answer" data-id="${x.id}">${c.esc(x.answer)}</textarea></div>${refs(c, x)}`,
      act: `<button class="act" data-act="submit" data-id="${x.id}">${c.t('rv.submit')}</button>`,
    }),
    article: (c, x) => ({
      body: `${cover(x)}<div class="about"><h2 class="article-head" data-title tabindex="-1">${phrase(x.title)}</h2>
        <div>${facts(`<b>${x.source}</b>`)}${facts(x.dateYear, x.langLabel, x.minutes)}</div><p>${x.reason}</p></div>`,
      act: `${toggle('save', x, x.saved, c.w(x.saved ? 'saved' : 'save'))}<a class="act" href="${x.url}" target="_blank" rel="noopener noreferrer">${c.w('original')}</a>`,
    }),
    source: (c, x) => ({
      body: `<header class="source-head">${facts(x.course.name)}<h2 class="ask" data-title tabindex="-1">${phrase(x.title)}</h2>${facts(x.kind, size(x), `<b>${x.progress}</b>`)}</header>
        <span class="band" aria-hidden="true"><i style="width:${x.pct}%"></i></span>
        <div class="source-cols"><section class="passage"><h3>${c.w('sample')}</h3><p>${x.passage ? x.passage.where : ''}</p>
            <div class="fonts" role="group" aria-label="${c.w('readFont')}">${c.fonts.map((f) => `<button class="pick fill" data-act="font" data-id="${f.id}" aria-pressed="${bool(f.on)}" data-skey="font-${f.id}" data-state="${bool(f.on)}">${f.label}</button>`).join('')}</div>${c.reading(x.passage)}</section>
          <div class="source-more">
            ${when(x.outline.length, `<section><h3>${c.w('outline')}</h3><ol>${x.outline.map((o) => `<li class="line"><span>${o.title}</span><span>${o.page}</span></li>`).join('')}</ol></section>`)}
            ${when(x.cards.length, `<section><h3>${c.w('cards')}</h3><ul>${x.cards.map((k) => `<li><button class="line link" data-act="open-card" data-id="${k.id}"><span>${phrase(k.text)}</span>${state(k)}</button></li>`).join('')}</ul></section>`)}
            ${when(x.terms.length, `<section><h3>${c.w('terms')}</h3><ul>${x.terms.map((g) => `<li><button class="line link" data-act="open-term" data-id="${g.id}"><span>${g.term}</span><span>${g.zh}</span></button></li>`).join('')}</ul></section>`)}
          </div></div>`,
      act: '',
    }),
    term: (c, x) => ({
      body: `<header class="term-en">${facts(x.course.name)}<h2 class="term" data-title tabindex="-1">${x.term}</h2></header><p class="term-zh" style="--n:${zhLength(x.zh)}">${x.zh}</p>
        <div class="meaning"><p class="definition">${phrase(x.definition)}</p>${refs(c, x)}</div>`,
      act: toggle('lock', x, x.locked, x.lockedLabel),
    }),
  };
  // The way back and the main action share the bottom edge, where the thumb is.
  function detail(c) {
    const { kind, id, item } = c.level, d = DETAIL[kind](c, item);
    const back = c.width === 'wide' ? c.t('common.close') : c.w('backTo', { s: c.nav.find((x) => x.on).label });
    // The destination class is repeated here: core.js moves a closing detail out of .app, and it must keep its colours.
    return `<article class="detail ${c.S.screen} d-${kind}" data-level="${kind}:${id}"><div class="detail-body" data-scroll="${kind}-${id}">${d.body}</div>
      <div class="acts"><button class="act back" data-act="close">${back}</button>${d.act}</div></article>`;
  }

  window.DIRECTION = {
    id: 'c-lecture',
    render(c) {
      const name = c.S.screen, { side, wall } = (name === 'library' ? library : today)(c), wide = c.width === 'wide';
      // What the detail covers must not take focus.
      const under = (covered) => when(c.level && covered, ' inert');
      return `<div class="app ${name}">
        <main class="page" data-scroll="page-${name}"${under(!wide)}>
          <div class="side" data-scroll="side-${name}">${side}</div>
          <div class="wall" data-scroll="wall-${name}"${under(wide)}>${wall}</div>
        </main>
        <nav class="foot" aria-label="${c.t('nav.main')}"${under(!wide)}>${c.nav.map((x) => `<button class="nav to-${x.id}" data-act="nav" data-to="${x.id}"${when(x.on, ' aria-current="page"')}>${x.label}</button>`).join('')}</nav>
        <p class="note" role="status">${c.S.note}</p>
        ${c.level ? detail(c) : ''}
      </div>`;
    },
  };
})();
