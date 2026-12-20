/*
 * Card index: markup. Three shapes carry the whole direction.
 *   flag()  the coloured course tab that sticks out of a card. Its place along the edge is fixed per
 *           course (left, middle, right), so the course can be found without seeing the colour.
 *   row()   a card in the drawer. The open one leaves an empty slot (.out) behind.
 *   files() Library rows, filed behind one guide card per course instead of a tab on every row.
 */
(function () {
  const PLACE = { econ: 0, stat: .5, writ: 1 };
  const num = (s) => String(s).replace(/(?<!&#)\d+%?/g, '<span class="n">$&</span>');
  // Chinese questions and titles break between words, not inside them: a particle stays with the word
  // before it, a one-character word with the word after it, and a clause of up to eight
  // characters, a short English term in brackets and the glossary's own terms stay whole. style.css turns off the other break points (.phrase).
  const TRAILING = /^[的了着过地得吗呢吧内上下里中前后时]$/;
  const TERMS = APP_DATA.glossary.map((g) => g.translation);
  const phrase = (s) => {
    if (s.includes('<') || !/[\u3400-\u9fff]/.test(s)) return s;
    const inTerm = (i) => TERMS.some((x) => { const at = s.lastIndexOf(x, i); return at >= 0 && at < i && i < at + x.length; });
    const STOP = /[，。？！：；]/, inShortClause = (i) => {
      let from = i, to = i;
      while (from && !STOP.test(s[from - 1])) from--;
      while (to < s.length && !STOP.test(s[to])) to++;
      return from < i && to - from <= 8;
    };
    let out = '', last = '';
    for (const { segment, index } of new Intl.Segmenter('zh', { granularity: 'word' }).segment(s)) {
      const glued = TRAILING.test(segment) || /[（“‘《]$/.test(last) || (/^[\u3400-\u9fff]$/.test(last) && !TRAILING.test(last)) || inTerm(index) || inShortClause(index);
      if (last && /^[\u3400-\u9fff（]/.test(segment) && !glued) out += '<wbr>';
      out += segment; last = segment;
    }
    return `<span class="phrase">${out.replace(/（[A-Za-z][^（）<]{1,20}）/g, '<span class="keep">$&</span>')}</span>`;
  };
  const flag = (c) => `<span class="flag ${c.id}" style="--p:${PLACE[c.id]}">${c.short}</span>`;
  const field = (x) => `<span class="field" data-skey="card:${x.id}" data-state="${x.done ? 'done' : x.state}">${x.glyph}${x.stateLabel}</span>`;
  const size = (s) => s.size.replace(/^1 (page|slide)s$/, '1 $1'); // core.js has no singular here
  const bar = (s) => `<span class="progress"><span class="bar" aria-hidden="true"><span style="width:${s.pct}%"></span></span><span>${num(s.progress)}</span></span>`;

  // Catalogues file a card under the first words of its title, so two lines of them are the cover: one
  // word a line in English (small words left out), whole words up to four characters a line in Chinese.
  // --em is the width of a line in ems; style.css sizes it to fill the cover.
  const zhLines = (title) => {
    const lines = ['']; let held = '';
    for (const { segment, isWordLike } of new Intl.Segmenter('zh', { granularity: 'word' }).segment(title)) {
      if (!isWordLike) break;
      const word = held + segment; held = word.length === 1 ? word : '';
      if (held) continue;
      if (lines.at(-1) && (lines.at(-1) + word).length > 4) lines.push(word); else lines[lines.length - 1] += word;
    }
    return lines;
  };
  const filing = (title) => (/[\u3400-\u9fff]/.test(title) ? zhLines(title)
    : title.split(/\s+/).map((x) => x.replace(/[^\p{L}\p{N}]+$/u, '')).filter((x) => x && !/^(a|an|the|of|for|in|and|to|on)$/i.test(x))).slice(0, 2);
  const ems = (word) => [...word].reduce((sum, ch) => sum + (/[\u3400-\u9fff]/.test(ch) ? 1 : /[ijlftrI'’-]/.test(ch) ? .4 : /[mwMW]/.test(ch) ? .92 : /[A-Z]/.test(ch) ? .68 : .6), 0).toFixed(2);
  const cover = (c, a) => `<span class="cover ${a.course.id}">${flag(a.course)}<span class="cover-body"><span class="words" lang="${a.lang === 'zh' ? 'zh-CN' : 'en'}">${filing(a.rawTitle).map((x) => `<span class="word" style="--em:${ems(x)}">${c.esc(x)}</span>`).join(' ')}</span><span class="from">${a.source}</span></span></span>`;
  // On the phone a record lies over the list; a term is short and leaves the list in use above it.
  const covers = (c) => c.width === 'compact' && !!c.level && c.level.kind !== 'term';
  const isOpen = (c, kind, id) => !!c.level && c.level.kind === kind && c.level.id === id;
  const row = (c, kind, x, inner, key, cls = '') => {
    const out = isOpen(c, kind, x.id);
    return `<li class="row ${cls} ${out ? 'out' : ''}" ${key ? `data-key="${key}"` : ''}><button data-act="open-${kind}" data-id="${x.id}" ${out ? 'aria-current="true"' : ''}>${inner}</button></li>`;
  };
  const cites = (list) => `<span class="cites">${list.map((a) => `<span><span class="chip n">${a.n}</span><span>${num(a.label)}</span></span>`).join('')}</span>`;
  const cardRow = (c, x, key) => row(c, 'card', x, `${flag(x.course)}<span class="q">${phrase(x.text)}</span>${field(x)}`, key, 'card ' + x.course.id);
  const fileRow = (c, x) => row(c, 'card', x, `<span class="q">${phrase(x.text)}</span>${field(x)}${c.width === 'wide' && !c.level ? cites(x.anchors) : ''}`, '', 'card');
  const made = (c, s) => [['lib.countCards', s.cards], ['lib.countTerms', s.terms]].filter(([, x]) => x.length).map(([k, x]) => `<span>${num(c.t(k, { n: x.length }))}</span>`).join('');
  const sourceRow = (c, s) => row(c, 'source', s, `<span class="q">${s.title}</span><span class="kind">${s.kind}</span><span class="made">${made(c, s)}</span><span class="size">${num(size(s))}</span><span class="opened">${num(s.openedLabel)}</span>${bar(s)}`, 'source:' + s.id, 'source');
  const lockField = (g) => `<span class="field ${g.locked ? 'on' : ''}" data-skey="lock:${g.id}" data-state="${g.locked}">${g.lockedLabel}</span>`;
  const termRow = (c, g) => row(c, 'term', g, `<span class="q">${g.term}</span><span class="tr">${g.zh}</span><span class="def">${g.definition}</span>${lockField(g)}`, '', 'term');
  // Records filed behind their course's guide card. Its tab stands right under the course's filter tab.
  const files = (c, list, draw) => {
    if (c.S.course !== 'all') return `<ul>${list.map(draw).join('')}</ul>`;
    // Cards and terms have no order of their own, so a course is one run. Sources keep the chosen order, where a course can come back.
    const runs = [];
    for (const x of list) { const run = c.S.tab === 'sources' ? runs.slice(-1).find((r) => r[0].course.id === x.course.id) : runs.find((r) => r[0].course.id === x.course.id); if (run) run.push(x); else runs.push([x]); }
    return runs.map((run, i) => { const at = run[0].course; return `<div class="strip ${at.id}" ${c.S.tab === 'sources' ? `data-key="run:${at.id}:${runs.slice(0, i).filter((r) => r[0].course.id === at.id).length}"` : ''}><h2 class="flag">${at.short}</h2></div><ul>${run.map(draw).join('')}</ul>`; }).join('');
  };

  // ---------- Today ----------
  const due = (c) => `<section class="due" aria-labelledby="h-due">
    <div class="head"><h2 id="h-due">${c.w('due')}</h2></div>
    <div class="drawer ${c.due.length ? '' : 'empty'}">
      ${c.due.length ? `<ol class="stack" style="--count:${c.due.length}">${c.due.map((x, i) => cardRow(c, x, 'card:' + x.id).replace('<li ', `<li style="--i:${c.due.length - 1 - i}" `)).join('')}</ol>` : `<p class="all-done">${c.w('allDone')}</p>`}
      <div class="front">${c.due.length ? `<p class="label"><span>${num(c.w('cardsDue', { n: c.due.length }))}</span></p><button class="main" data-act="start">${c.t('today.startReview')}</button>` : `<button class="plain" data-act="nav" data-to="library">${c.t('today.openLibrary')}</button>`}</div>
    </div>
    ${c.done.length ? `<h2 class="head">${c.w('done')}</h2><ul class="sheet done">${c.done.map((x) => cardRow(c, x, 'card:' + x.id)).join('')}</ul>` : ''}
  </section>`;
  const meta = (a) => `<span class="meta"><span>${a.source}</span><span>${num(a.date)}</span><span>${a.langLabel}</span>${a.minutes ? `<span>${num(a.minutes)}</span>` : ''}</span>`;
  const daily = (c) => `<section class="daily" aria-labelledby="h-daily">
    <div class="head"><h2 id="h-daily">${c.w('daily')}</h2><p>${num(c.until)}</p></div>
    <div class="sections">${c.sections.map((s, i) => `<section class="part" style="--p:${i / 2}"><h3 class="guide">${s.label}</h3><ul class="sheet">${s.items.map((a) => row(c, 'article', a, `${cover(c, a)}<span class="about"><span class="q">${phrase(a.title)}</span>${meta(a)}</span>`, '', 'article')).join('')}</ul></section>`).join('')}</div>
  </section>`;

  // ---------- Library ----------
  const library = (c) => {
    const kind = c.S.tab, list = { sources: c.sources, cards: c.cards, glossary: c.terms }[kind];
    const count = c.t({ sources: 'lib.countSources', cards: 'lib.countCards', glossary: 'lib.countTerms' }[kind], { n: list.length });
    const sorts = `<div class="sort" role="group" aria-label="${c.w('sort')}"><span class="sort-name" aria-hidden="true">${c.w('sort')}</span>${['byCourse', 'byRecent'].map((id) => `<button data-act="sort" data-id="${id}" aria-pressed="${c.S.sort === id}">${c.w(id)}</button>`).join('')}</div>`;
    const draw = { sources: (x) => sourceRow(c, x), cards: (x) => fileRow(c, x), glossary: (x) => termRow(c, x) }[kind];
    return `<div class="catalogue" ${covers(c) ? 'inert' : ''}>
      <div class="kinds" role="tablist" aria-label="${c.t('nav.library')}">${c.tabs.map((x) => `<button class="guide" role="tab" data-act="tab" data-id="${x.id}" aria-selected="${x.on}" tabindex="${x.on ? 0 : -1}">${x.label}</button>`).join('')}</div>
      <div class="divider">
        <div class="courses" role="group" aria-label="${c.w('courses')}">
          <button class="guide all" data-act="course" data-id="all" aria-pressed="${c.S.course === 'all'}">${c.width === 'compact' ? c.t('lib.all') : c.w('allCourses')}</button>
          ${c.courses.map((x) => `<button class="guide ${x.id}" data-act="course" data-id="${x.id}" aria-pressed="${x.on}">${x.short}</button>`).join('')}
        </div>
        <div class="sheet ${kind} ${c.S.course}" data-scroll="list-${kind}" role="tabpanel" aria-label="${c.tabs.find((x) => x.on).label}">
          <div class="band"><p>${num(count)}</p>${kind === 'sources' ? sorts : ''}</div>
          ${files(c, list, draw)}
        </div>
      </div>
    </div>`;
  };

  // ---------- The record that has been pulled out ----------
  const anchors = (c, list) => `<section><h3>${c.w('source')}</h3><ol class="anchors">${list.map((a) => `<li><span class="chip n">${a.n}</span><span>${num(a.label)}</span></li>`).join('')}</ol></section>`;
  const title = (html) => `<h2 class="title" data-title tabindex="-1">${html}</h2>`;
  const body = {
    card: (c, x) => `<div class="lead">${field(x)}</div>${title(phrase(x.prompt))}
      <div class="answer"><label for="answer">${c.t('rv.write')}</label><textarea id="answer" data-input="answer" data-id="${x.id}" rows="5">${c.esc(x.answer)}</textarea>
      <button class="main" data-act="submit" data-id="${x.id}">${c.t('rv.submit')}</button></div>${anchors(c, x.anchors)}`,
    article: (c, a) => `<div class="lead">${cover(c, a)}</div>${title(phrase(a.title))}
      <div class="cells"><span>${a.source}</span><span>${num(a.dateYear)}</span><span>${a.langLabel}</span>${a.minutes ? `<span>${num(a.minutes)}</span>` : ''}</div>
      <p>${a.reason}</p>
      <div class="acts"><a class="main" href="${a.url}" target="_blank" rel="noopener noreferrer">${c.w('original')}</a>
      <button class="field ${a.saved ? 'on' : ''}" data-act="save" data-id="${a.id}" data-skey="save:${a.id}" data-state="${a.saved}" aria-pressed="${a.saved}">${c.w(a.saved ? 'saved' : 'save')}</button></div>`,
    source: (c, s) => `${title(s.title)}
      <div class="cells"><span>${s.kind}</span><span>${num(size(s))}</span><span>${bar(s)}</span></div>
      ${s.outline.length ? `<section><h3>${c.w('outline')}</h3><ol class="outline">${s.outline.map((o) => `<li><span>${o.title}</span><span>${num(o.page)}</span></li>`).join('')}</ol></section>` : ''}
      ${s.passage ? `<section><div class="split"><h3>${c.w('sample')}</h3><div class="fonts" role="group" aria-label="${c.w('readFont')}">${c.fonts.map((f) => `<button data-act="font" data-id="${f.id}" aria-pressed="${f.on}">${f.label}</button>`).join('')}</div></div>
      <div class="page">${c.reading(s.passage)}<p class="where">${num(s.passage.where)}</p></div></section>` : ''}
      ${s.cards.length ? `<section><h3>${c.w('cards')}</h3><ul class="refs">${s.cards.map((x) => `<li><button data-act="open-card" data-id="${x.id}"><span>${phrase(x.text)}</span>${field(x).replace(/ data-skey="[^"]*"/, '')}</button></li>`).join('')}</ul></section>` : ''}
      ${s.terms.length ? `<section><h3>${c.w('terms')}</h3><ul class="refs terms">${s.terms.map((g) => `<li><button data-act="open-term" data-id="${g.id}"><span>${g.term}</span><span>${g.zh}</span></button></li>`).join('')}</ul></section>` : ''}`,
    term: (c, g) => `${title(g.term)}<p class="tr">${g.zh}</p><p class="def">${g.definition}</p>
      <button class="field ${g.locked ? 'on' : ''}" data-act="lock" data-id="${g.id}" data-skey="lock:${g.id}" data-state="${g.locked}" aria-pressed="${g.locked}">${g.lockedLabel}</button>${anchors(c, g.anchors)}`,
  };
  const record = (c) => {
    const { kind, id, item } = c.level, to = c.t('nav.' + c.S.screen);
    return `<article class="record is-${kind}" data-level="${kind}:${id}" data-record="${kind}:${id}">${flag(item.course)}
      <div class="record-card ${item.course.id}" data-scroll="record-${kind}-${id}">
        <div class="record-top"><span>${item.course.name}</span><button data-act="close">${c.width === 'compact' ? c.w('backTo', { s: to }) : c.t('common.close')}</button></div>
        ${body[kind](c, item)}
      </div></article>`;
  };

  // ---------- The cabinet ----------
  const nav = (c) => `<nav class="nav" aria-label="${c.t('nav.main')}">${c.nav.map((n) => `<button data-act="nav" data-to="${n.id}" ${n.on ? 'aria-current="page"' : ''}><span class="plate">${n.label}</span></button>`).join('')}<p class="note" role="status">${c.S.note}</p></nav>`;
  // core.js aims a level at the control that opened it. Here the record always belongs to its row, also
  // when "Start review" opened it or when a reviewed card has just moved, so it is aimed again.
  const aim = () => {
    const el = document.querySelector('.record.enter, .record.leave'); if (!el) return;
    const [kind, id] = el.dataset.record.split(':'), row = [...document.querySelectorAll('.row button')].find((b) => b.dataset.act === 'open-' + kind && b.dataset.id === id);
    if (!row) return;
    const moving = row.parentElement.getAnimations()[0]; // measure where the row is going, not where it was
    if (moving) moving.currentTime = moving.effect.getTiming().duration;
    const r = row.getBoundingClientRect(), b = { x: el.offsetLeft, y: el.offsetTop };
    if (moving) moving.currentTime = 0;
    const p = el.classList.contains('leave') ? { left: 0, top: 0 } : el.offsetParent.getBoundingClientRect();
    Object.entries({ '--ox': r.left - p.left - b.x, '--oy': r.top - p.top - b.y, '--oh': r.height }).forEach(([k, v]) => el.style.setProperty(k, v + 'px'));
  };
  // Arrow keys move along the tabs, as a tab list should; core.js handles only clicks and Escape.
  document.addEventListener('keydown', (ev) => {
    const tab = ev.target.closest && ev.target.closest('[role="tab"]'), step = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    if (!tab || !step) return;
    const all = [...tab.parentElement.children], next = all[(all.indexOf(tab) + step + all.length) % all.length];
    ev.preventDefault(); next.focus(); next.click();
  });
  window.DIRECTION = {
    id: 'b-index',
    render(c) {
      const today = c.S.screen === 'today', L = c.level;
      // Wide Today: the record lies on the column next to the drawer it came from; that column waits underneath.
      const under = (name) => (c.width === 'wide' && L && (L.kind === 'article') === (name === 'due') ? 'inert' : '');
      const behind = covers(c) ? 'inert' : '';
      // Keep the empty slot in sight when the list gets shorter, then aim at where it is.
      if (L && !covers(c)) queueMicrotask(() => { const out = document.querySelector('.out'); if (out) out.scrollIntoView({ block: 'nearest' }); });
      queueMicrotask(aim);
      const name = `<header class="screen"><h1 data-screen-title tabindex="-1">${c.t('nav.' + c.S.screen)}</h1>${today ? `<p>${num(c.today)}</p>` : ''}</header>`;
      const main = today
        ? (c.width === 'wide' ? `<div class="col-due" data-scroll="due" ${under('due')}>${due(c)}</div><div class="col-daily" data-scroll="daily" ${under('daily')}>${daily(c)}</div>` : `<div class="flow" data-scroll="today" ${behind}>${due(c)}${daily(c)}</div>`)
        : library(c);
      return `<div class="app ${c.S.screen} ${L ? 'open open-' + L.kind : ''}">${nav(c)}<main>${name}${main}${L ? record(c) : ''}</main></div>`;
    },
  };
})();
