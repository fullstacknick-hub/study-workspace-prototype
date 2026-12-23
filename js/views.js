/* The markup of every page. Strings in, HTML out; nothing here changes the state. */
(function () {
  const { D, S, esc, w, two, P, C, Src, local, course, anchor, rec } = M;
  const wide = () => innerWidth >= 1000, compact = () => innerWidth < 600;
  const clip = (s, n) => (s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,，;；:]+$/, '') + '…');
  const en = (s) => (/[\u3400-\u9fff]/.test(s) ? esc(s) : `<span lang="en">${esc(s)}</span>`);

  // ---------- parts ----------
  const ICON = { ne: 'M5.5 18.5 18 6M7 5.6h11.4V17', plus: 'M12 4v16M4 12h16', check: 'M4 12.5l5.5 5.5L20.5 7', graph: 'M4 5.500a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M15 9.500a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M7 18.500a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M9 6.300l6 2.200M7.300 8l1.700 8M15.800 11.500 11 16.700', compare: 'M4 6h7v12H4zM13 6h7v12h-7z', problem: 'M7.500 8.500a4.500 4.500 0 1 1 6.500 4c-1.500.8-2 1.600-2 3M12 18.500V21', find: 'M10.5 4.2a6.3 6.3 0 1 1 0 12.6 6.3 6.3 0 0 1 0-12.6ZM15.3 15.3 21 21', close: 'M5 5l14 14M19 5 5 19', text: 'M3 19 8.5 5 14 19M5 14.2h7M15.5 19l3-8 3 8M16.6 16.4h3.8', doc: 'M5.500 3.500h8l5 5v12h-13zM13 4v5h5', pen: 'M5 19l1-4.500L16.500 4l3.500 3.500L9.500 18z', shot: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 1 0 0-17M12 9.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5', dots: 'M3 12h3.4M10.3 12h3.4M17.6 12H21', minus: 'M4 12h16', me: 'M12 4.200a3.800 3.800 0 1 1 0 7.600 3.800 3.800 0 0 1 0-7.600ZM4.500 20.500c.8-4 3.700-5.800 7.500-5.800s6.700 1.800 7.500 5.800', voice: 'M4 10v4M9.300 5v14M14.700 8v8M20 10.500v3', undo: 'M9 5 4 10l5 5M4.500 10H14a5.500 5.500 0 0 1 0 11h-3',
    day: 'M4 6.500h16v13H4zM4 11h16M8.500 3v4.500M15.500 3v4.500', books: 'M4.500 4v16M10 4v16M15 4.600 19.800 19.500', folder: 'M3.500 19.500V5h6l2.300 3.500h8.700v11z', clock: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 1 0 0-17M12 7.300V12l3.600 2.600', sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 1.800v3M12 19.200v3M1.800 12h3M19.200 12h3M4.800 4.800l2 2M17.200 17.200l2 2M4.800 19.200l2-2M17.200 6.800l2-2', moon: 'M19.500 14.500A8.200 8.200 0 0 1 9.500 4.500a8.200 8.200 0 1 0 10 10Z', device: 'M7 3h10v18H7zM10.500 17.500h3', pause: 'M8 4.500v15M16 4.500v15', play: 'M7.500 5v14l11-7z', eye: 'M2.500 12c2.700-4.500 5.900-6.500 9.500-6.500s6.800 2 9.500 6.500c-2.700 4.500-5.900 6.500-9.500 6.500S5.200 16.500 2.500 12ZM12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4', fit: 'M4 9.500V4h5.500M14.500 4H20v5.500M20 14.500V20h-5.500M9.500 20H4v-5.500', list: 'M4 6.500h16M4 12h16M4 17.500h16', tune: 'M3 8h8M17 8h4M3 16h3M12 16h9M14 5v6M9 13v6', flip: 'M4 12h16M7.500 7.500 4 12l3.500 4.500M16.500 7.500 20 12l-3.500 4.500' };
  const TURN = { ne: 0, e: 45, se: 90, s: 135, w: 225, n: -45 }, WAY = { ne: [1, -1], e: [1, 0], se: [1, 1], s: [0, 1], w: [-1, 0], n: [0, -1] };
  const icon = (n) => (n in TURN ? `<svg class="i arrow" viewBox="0 0 24 24" aria-hidden="true" style="--ax:${WAY[n][0]};--ay:${WAY[n][1]}"><path d="${ICON.ne}" transform="rotate(${TURN[n]} 12 12)"/></svg>` : `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`);
  const data = (o) => Object.entries(o).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
  const round = (ico, label, o, cls = '') => `<button class="round ${cls}" aria-label="${esc(label)}"${data(o)}>${icon(ico)}</button>`;
  const pill = (label, o, cls = '', attr = '') => `<button class="pill ${cls}"${data(o)} ${attr}>${label}</button>`;
  const badge = (c, cls = '') => `<span class="badge ${c.k} ${cls}" aria-hidden="true">${c.badge}</span>`;
  const glyph = (s) => `<svg class="mg" viewBox="0 0 24 24" aria-hidden="true"><use href="#g-${s}"/></svg>`;
  const state = (s) => `<span class="state">${glyph(s)}<span>${t('state.' + s)}</span></span>`;
  // A number whose digits roll when it changes. The words are for screen readers.
  const roll = (key, n) => `<span class="roll" data-roll="${key}" data-n="${n}" aria-hidden="true">${[...String(n)].map((d) => `<span class="d" data-d="${d}"><span style="--n:${d}">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</span></span>`).join('')}</span><span class="vh">${n}</span>`;
  // Rings of dots, one inside the other: 61 of them. The lit ones are larger, so it does not depend on colour.
  const RINGS = (() => { const out = [[0, 0]]; for (let r = 1; r < 5; r++) for (let i = 0; i < r * 6; i++) { const a = (i / (r * 6)) * 2 * Math.PI - Math.PI / 2; out.push([Math.cos(a) * r * 11, Math.sin(a) * r * 11]); } return out; })();
  const grille = (lit, cls = '') => `<svg class="grille ${cls}" viewBox="-50 -50 100 100" aria-hidden="true">${RINGS.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i < lit ? 4.4 : 1.7}" style="--i:${i}"/>`).join('')}</svg>`;
  // A course as rings of dots. Every card has its share of them, those that were reviewed come first and are large.
  const inOrder = (cards) => { const was = new Map(cards.map((c) => [c, Plan.reviewed(D, c)])); return [...cards].sort((a, b) => was.get(b) - was.get(a)).map((c) => ({ c, was: was.get(c) })); };
  const cardDots = (cards) => { const l = inOrder(cards); return `<svg class="grille" viewBox="-50 -50 100 100" aria-hidden="true">${RINGS.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${l.length && l[Math.floor((i * l.length) / RINGS.length)].was ? 4.4 : 1.7}" style="--i:${i}"/>`).join('')}</svg>`; };
  // The voice of the app's AI: a field of dots with a wave going through it. It is quicker while something is looked for.
  const orb = (rings, cls = '') => `<svg class="orb ${cls}" viewBox="${[-1, -1, 2, 2].map((x) => x * (rings * 11 + 6)).join(' ')}" aria-hidden="true">${Array.from({ length: rings + 1 }, (_, r) => Array.from({ length: r ? r * 6 : 1 }, (_, i) => { const a = (i / (r * 6 || 1)) * 2 * Math.PI - Math.PI / 2; return `<circle cx="${(Math.cos(a) * r * 11).toFixed(1)}" cy="${(Math.sin(a) * r * 11).toFixed(1)}" r="3.4" style="--r:${r};--a:${((i / (r * 6 || 1)) * 2).toFixed(2)}"/>`; }).join('')).join('')}</svg>`;
  // One of a few. The black block slides to what is chosen.
  const seg = (label, act, list, now, more = {}) => `<div class="seg" role="group" aria-label="${esc(label)}" style="--n:${list.length}"><i class="knob" data-knob="${act}${more.key || ''}" style="--i:${Math.max(0, list.findIndex(([v]) => v === now))}"></i>${list.map(([v, l, ico]) => `<button${data({ act, ...more, v })} aria-pressed="${v === now}">${ico ? icon(ico) : ''}<span>${l}</span></button>`).join('')}</div>`;
  const ai = (does, sources = '') => `<div class="ai"><span class="badge aib">AI</span><span>${does}</span>${sources}</div>`;
  const srcDots = (pids, o = {}) => pids.map((id, i) => `<button class="dot" data-act="source" data-pid="${id}"${data(o)} aria-label="${esc(w('sourceN', { n: i + 1, s: anchor(id) }))}"><span>${i + 1}</span></button>`).join('');
  const ruler = ({ kind, n, i, full, void: none = () => false, num, total, says, prev, next }) => `<div class="ruler glass fade" data-ruler="${kind}" data-count="${n}">
    <div class="ticks" role="slider" tabindex="0" aria-label="${esc(says)}" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${i + 1}" aria-valuetext="${esc(says)}">${Array.from({ length: n }, (_, j) => `<span class="${full(j) ? 'full' : ''} ${none(j) ? 'none' : ''} ${j === i ? 'at' : ''}"></span>`).join('')}</div>
    <div class="count"><strong>${roll('ruler-' + kind, num)}</strong><span>/ ${total}</span></div>
    <div class="turn">${round('w', prev, { act: 'step', kind, by: -1 }, 'quiet' + (i <= 0 ? ' off' : ''))}${round('e', next, { act: 'step', kind, by: 1 }, 'quiet' + (i >= n - 1 ? ' off' : ''))}</div></div>`;
  const working = `<div class="load">${grille(0, 'loading')}</div>`;
  const empty = (text, label, o, ico = 'ne', lit = 0) => `<div class="tile empty">${grille(lit)}<p>${text}</p>${round(ico, label, o)}</div>`;

  // ---------- today ----------
  // One thing is large: the question that comes first, with the one black control of the page. Everything that only
  // helps stands under it as a row with its name.
  function today() {
    const left = S.order.filter((id) => !S.done.includes(id)), first = left[0], rest = left.slice(1), shown = S.more ? rest : rest.slice(0, 3), src = D.sources.slice().sort((a, b) => String(b.lastOpened).localeCompare(String(a.lastOpened)))[0]; // the source that was open last
    const strip = (id, cls = '') => { const c = course(C(id).courseId), no = S.order.indexOf(id) + 1; return `<li class="${c.k}" data-key="card-${id}"><button class="strip ${cls}" data-act="open-card" data-id="${id}" data-tile="card-${id}"><span class="no" aria-hidden="true">${two(no)}</span><span class="tx" data-title>${en(M.prompt(id))}</span><span class="vh">${c.name}, ${t('state.' + C(id).state)}</span><span class="go">${icon('ne')}</span></button></li>`; };
    const at = src && (D.reading[src.id] || {}).page, page = src && src.type !== 'article' && at, big = (o, cls, top, q, go, ico = 'ne') => `<button class="tile hero ${cls}"${data({ ...o, key: 'hero' })}><span class="top">${top}</span><span class="q" data-title data-fit="56,40,28">${q}</span><span class="go1"><span>${go}</span>${icon(ico)}</span></button>`;
    let hero;
    if (first) {
      const c = course(C(first).courseId), y = S.reason[first], n = left.length, m = M.minutes();
      hero = big({ act: 'open-card', id: first, tile: 'card-' + first }, c.k, `${badge(c, 'on')}<span><span class="b">${en(c.name)}</span><br>${esc(t('due.' + y.key, { ...y.p, ...(y.p.date && { date: I18n.date(y.p.date) }) }))}</span>`, en(M.prompt(first)), w(S.done.length ? 'goOnAll' : 'startAll', { n, c: roll('left', n), m: roll('min', m) }));
    } else if (!src) hero = big({ act: 'go', to: 'add', tile: 'add' }, 'inv low', `<span class="b">${w('emptyStart')}</span>`, w('emptyAdd'), w('add'), 'plus');
    else hero = big({ act: 'open-source', id: src.id, tile: 'src-' + src.id }, course(src.courseId).k + ' low', `<span class="b">${S.order.length ? w('allDone', { n: S.order.length }) : w('allFree')}</span>`, en(M.srcTitle(src)), page ? w('readAt', { n: page }) : w(at ? 'readOn' : 'readNow'));
    const mine = D.projects.filter((p) => Tasks.isMember(p, 'me')).flatMap((p) => p.tasks.filter((x) => Tasks.turn(p, x, 'me') === 'mine').map((x) => ({ p, x }))).sort((a, b) => String(a.x.due || '9').localeCompare(String(b.x.due || '9'))), next = D.courses.map((c) => course(c.id)).filter((c) => c.exam !== null).sort((a, b) => a.exam - b.exam)[0];
    const then = [
      first && src && row({ no: icon('books'), text: w('readOn'), sub: `${en(M.srcTitle(src))}${page ? `, ${w('pageOf', { i: page })}` : ''}`, o: { act: 'open-source', id: src.id, tile: 'src-' + src.id } }),
      mine.length && row({ no: icon('folder'), text: w('groupN', { n: mine.length }), sub: mine[0].x.due ? w('groupDue', { d: I18n.date(mine[0].x.due) }) : en(local(mine[0].x.title)), o: mine.length > 1 ? { act: 'go', to: 'project', id: mine[0].p.id, tile: 'project' } : { act: 'go', to: 'task', id: `${mine[0].p.id}/${mine[0].x.id}`, tile: 'task' } }),
      D.cards.length && row({ no: icon('day'), text: w('progress'), sub: next ? esc(w('examIn', { n: next.exam, c: next.name })) : w('noExam'), o: { act: 'go', to: 'progress', tile: 'progress' } }),
    ].filter(Boolean);
    const list = left.length > 1 ? `<section class="tile strips"><h2 class="b">${w('next')}</h2><ol>${shown.map((id) => strip(id)).join('')}${rest.length > 3 ? `<li class="plain" data-key="more"><button class="strip" data-act="more" aria-expanded="${S.more}"><span class="no">${S.more ? '' : '+' + (rest.length - 3)}</span><span class="tx">${S.more ? w('less') : w('more', { n: rest.length - 3 })}</span><span class="go">${icon(S.more ? 'n' : 's')}</span></button></li>` : ''}</ol></section>` : '';
    const done = S.done.length ? `<section class="tile strips plain" aria-label="${w('done')}"><h2 class="b">${w('done')}</h2><ol>${S.done.map((id) => `<li class="plain" data-key="card-${id}"><button class="strip" data-act="open-card" data-id="${id}" data-tile="card-${id}"><span class="no">${glyph(C(id).state)}</span><span class="tx" data-title>${en(M.prompt(id))}</span><span class="st">${t('state.' + C(id).state)}</span></button></li>`).join('')}</ol></section>` : '';
    return `<header class="head"><h1 data-big>${t('nav.today')}<br><span>${I18n.dateLong(M.TODAY)}</span></h1><div class="tools">${round('plus', w('add'), { act: 'go', to: 'add', tile: 'plus' }, 'tilec')}${round('me', w('me'), { act: 'go', to: 'me', tile: 'me' }, 'tilec')}</div></header>
      <div class="board">${hero}<div class="side">${strips(then).replace('strips', 'strips plain then')}${list}${done}</div></div>
      <section class="daily"><div class="dh"><h2>${w('daily')}<span>${w('until', { d: I18n.date(ARTICLES.captured) })}</span></h2>${pill(w('all17', { n: ARTICLES.items.length }), { act: 'go', to: 'daily', tile: 'daily' })}</div><div class="rail" data-rail>${DAILY.map(articleTile).join('')}</div></section>`;
  }
  const DAILY = ['360info-handwriting-ai', 'cigarette-price-elasticity-nepal', 'un-global-trade-2026', 'owid-ai-opinion-surveys', 'lse-data-visualisation', 'cssn-ai-mediocre-papers'];
  const Art = (id) => ARTICLES.items.find((a) => a.id === id);
  const picture = (a) => (a.cover ? `<img src="img/articles/${a.cover.file}" alt="" draggable="false">` : grille(Math.min(61, a.minutes)));
  // Without a picture: one lit dot for each minute of reading.
  const articleTile = (id) => { const a = Art(id); return `<button class="tile article" data-act="open-article" data-id="${id}" data-tile="art-${id}"><span class="pic">${picture(a)}</span><span class="tx" data-title>${en(a.title)}</span><span class="meta"><span>${esc(S.lang === 'zh' ? a.sourceZh : a.source)}</span><span>${a.minutes} ${w('min')}</span></span></button>`; };

  // ---------- library ----------
  const plain = (s) => String(s).replace(/\[\[(\w):([\w-]+)\]\]/g, (m, k, id) => { const x = { c: C, s: Src, g: (i) => D.glossary.find((g) => g.id === i), n: (i) => D.notes.find((n) => n.id === i) }[k](id); return x ? local(x.title || x.term) : ''; });
  const noteTitle = (n) => Links.titleOf(D, { type: 'note', id: n.id }) || w('untitled');
  const TYPE = { article: 'article1', text: 'text1', pdf: 'pdf', slides: 'slides', image: 'image', note: 'note' };
  function itemsOf(cid) {
    const f = (S.find || '').trim().toLowerCase(), hit = (...x) => !f || x.join(' ').toLowerCase().includes(f), at = (x) => (cid === '' ? !D.courses.some((c) => c.id === x) : x === cid);
    const cell = (inner, o, cls = '') => `<button class="tile item ${cls}"${data(o)}>${inner}</button>`;
    if (S.tab === 'sources') return D.sources.filter((s) => at(s.courseId) && hit(M.srcTitle(s))).map((s) => cell(`<span class="tx" data-title>${en(M.srcTitle(s))}</span><span class="foot"><span class="b">${w(TYPE[s.type] || 'text1')}</span><span class="r">${s.type === 'article' ? '' : s.progress ? w('readTo', { p: Math.round(s.progress * s.pages), n: s.pages }) : t('lib.countPages', { n: s.pages })}</span></span>`, { act: 'open-source', id: s.id, tile: 'src-' + s.id, key: 'src-' + s.id, drag: s.id }));
    if (S.tab === 'cards') return D.cards.filter((c) => at(c.courseId) && hit(c.text, M.text(c)) && (!S.state || c.state === S.state)).map((c) => cell(`<span class="tx" data-title>${en(M.text(c))}</span><span class="foot">${state(c.state)}</span>`, { act: 'open-card', id: c.id, tile: 'card-' + c.id, key: 'lc-' + c.id }));
    if (S.tab === 'glossary') return D.glossary.filter((g) => at(g.courseId) && hit(g.term, g.translation)).map((g) => cell(`<span class="tx" data-title>${en(g.term)}</span><span class="foot"><span class="b" lang="zh-CN">${esc(g.translation)}</span></span>`, { act: 'go', to: 'item', id: 'g:' + g.id, tile: 'g-' + g.id, key: 'g-' + g.id }));
    return D.notes.filter((n) => at(Links.courseOf(D, { type: 'note', id: n.id }) || '') && hit(M.text(n, 'title'), M.text(n))).map((n) => cell(`<span class="tx" data-title>${en(noteTitle(n))}</span><span class="ex">${en(plain(M.text(n)))}</span>`, { act: 'go', to: 'item', id: 'n:' + n.id, tile: 'n-' + n.id, key: n.id }, 'long'));
  }
  function library() {
    const tabs = [['sources', t('lib.sources')], ['cards', t('lib.cards')], ['glossary', t('lib.glossary')], ['notes', w('notes')]];
    let found = 0;
    const loose = { sources: D.sources, cards: D.cards, glossary: D.glossary, notes: D.notes.map((n) => ({ courseId: Links.courseOf(D, { type: 'note', id: n.id }) })) }[S.tab].some((x) => !D.courses.some((c) => c.id === x.courseId));
    const groups = [...D.courses, ...(loose ? [{ id: '' }] : [])].map((x) => {
      const c = course(x.id), cards = x.id ? D.cards.filter((k) => k.courseId === x.id) : [], n = M.reviewed(cards), items = itemsOf(x.id), files = D.sources.filter((s) => s.courseId === x.id), shut = !!S.folded[x.id] && !S.find;
      found += items.length; if ((S.find || S.state) && !items.length) return '';
      const body = items.length ? items.join('') : S.tab === 'notes' ? empty(w('noNotes'), w('newNote'), { act: 'new-note', id: x.id }, 'plus') : files[0] ? empty(w(S.tab === 'cards' ? 'noCards' : 'noTerms'), w('openFirst'), { act: 'open-source', id: files[0].id }) : empty(w('noFiles'), w('add'), { act: 'go', to: 'add', id: x.id }, 'plus');
      return `<section class="course" data-key="course-${c.id}"><div class="hd ${c.k}" data-course="${c.id}"><span class="lid" aria-hidden="true"></span><button class="hdb" data-act="fold" data-id="${c.id}" aria-expanded="${!shut}" aria-label="${esc(c.name)}"></button>
        <span class="nm"><span class="h">${en(c.name)}</span><span class="files" title="${w('files', { n: files.length })}">${files.map((s) => `<i data-dot="${s.id}"></i>`).join('')}<span>${w('files', { n: files.length })}</span></span></span>
        <span class="ms"><button class="field" data-act="go" data-to="graph" data-id="${c.id}" data-tile="gr-${c.id}" aria-label="${esc(w('seeGraph', { c: c.name, n, m: cards.length }))}">${cardDots(cards)}</button><span class="b">${cards.length ? `${w('reviewed')} ${n} / ${cards.length}` : t('today.noCards')}</span></span>
        <span class="ex"><span class="b">${c.exam === null ? w('noExam') : w('exam')}</span>${c.exam === null ? '' : `<span class="n">${roll('ex-' + c.id, c.exam)}<span class="unit">${w('days', { n: c.exam })}</span></span>`}</span></div>
        <div class="fold" ${shut ? 'hidden' : ''}><div class="items ${S.tab}">${body}</div>${x.id ? `<div class="pills under">${S.tab === 'notes' && items.length ? pill(w('newNote'), { act: 'new-note', id: x.id }) : ''}${pill(w('editCourse'), { act: 'go', to: 'course', id: x.id, tile: 'ed-' + x.id })}</div>` : ''}</div></section>`;
    }).join('');
    const search = S.find === null ? `<div class="tools">${round('plus', w('add'), { act: 'go', to: 'add', tile: 'plus' }, 'tilec')}${round('find', w('search'), { act: 'find' }, 'tilec')}</div>` : `<div class="find"><label class="vh" for="find">${w('search')}</label><input id="find" type="text" data-input="find" value="${esc(S.find)}" autocomplete="off">${round('close', w('close'), { act: 'find-close' }, 'tilec')}</div>`;
    return `<header class="head ${S.find === null ? '' : 'finding'}"><h1 data-big>${t('nav.library')}<br><span>${w('courses', { n: D.courses.length })}</span></h1>${search}</header>
      <div class="ways" role="group" aria-label="${w('withLib')}">${[['chat', 'ask', 'voice'], ['graph', 'graph', 'graph'], ['compare', 'compare', 'compare'], ['problem', 'problem', 'problem']].map(([to, l, ico]) => `<button class="tile way" data-act="go" data-to="${to}" data-id="" data-tile="${l}">${icon(ico)}<span data-title>${w(l)}</span></button>`).join('')}</div>
      ${seg(t('nav.library'), 'tab', tabs.map(([id, l]) => [id, l]), S.tab)}${S.state ? `<div class="pills under">${pill(`${t('state.' + S.state)} ×`, { act: 'state-off' }, 'on', `aria-label="${w('stateOff')}"`)}</div>` : ''}
      ${S.find && !found ? empty(w('none', { q: esc(S.find) }), w('clear'), { act: 'find-close' }, 'close') : groups}<div class="pills under">${pill(w('newCourse'), { act: 'go', to: 'course', id: '', tile: 'newcourse' })}</div>`;
  }

  // ---------- a card ----------
  function helpList(id) {
    const r = rec(id), steps = D.ai.ladder[C(id).ladderKey]; if (!r.help || !steps) return '';
    const attempted = r.text.trim().length > 7 || r.tries > 0, l = r.help, st = l < 4 ? Domain.levelState(l, l, attempted) : null, name = (i) => t('help.' + Domain.LADDER[i].id);
    const role = (i) => esc(t('role.' + Domain.LADDER[i].id)).replace(/^AI\s*/, '');
    return `<div class="help" aria-live="polite">${steps.slice(0, l).map((x, i) => `<div class="hint">${ai(role(i), srcDots(x.anchors || [], { card: id }))}<p>${en(local(x.text))}</p></div>`).join('')}
      ${l < 4 ? pill(w('nextLevel', { l: name(l) }), { act: 'help', id }, st === 'needs-attempt' ? 'off' : '', st === 'needs-attempt' ? `aria-disabled="true"` : '') : ''}</div>`;
  }
  function front(id) {
    const c = C(id), r = rec(id), pr = M.practice(r);
    const who = c.origin === 'student' ? `<div class="ai"><span>${w('yours')}</span>${srcDots(c.anchors, { card: id })}</div>` : ai(w('asked'), srcDots(c.anchors, { card: id }) + (c.edited ? `<span class="b">${w('edited')}</span>` : ''));
    return `<div class="cols"><div class="ask"><h1 class="question" data-shared tabindex="-1" data-fit="40,28">${en(M.prompt(id))}</h1><div class="fade">${who}</div></div>
      <div class="answer fade"><label class="well"><span class="b">${w('explain')}</span><textarea data-input="answer" data-id="${id}" rows="4">${esc(r.text)}</textarea></label>
      ${pr ? `<p class="note">${w(pr)}</p>` : ''}
      <div class="acts">${pill(w('hint'), { act: 'help', id }, r.help ? 'on' : '', `aria-expanded="${!!r.help}"`)}${pill(w('dunno'), { act: 'dunno', id })}${round('voice', w('speak'), { act: 'speak', id }, 'tilec')}${round('check', w('submit'), { act: 'submit', id }, 'big end' + (r.text.trim() ? '' : ' wait'))}</div>${helpList(id)}</div></div>`;
  }
  // No key points: the answer and the source stand side by side, and the student says how it went.
  function selfPage(id) {
    const r = rec(id), pids = C(id).anchors.filter((a) => P(a));
    return `<div class="cols"><div class="ask"><h1 class="question" tabindex="-1">${w('selfCompare')}</h1><p>${w('selfWhy')}</p><div class="mine"><span class="b">${w('yourAnswer')}</span><p>${en(r.text)}</p></div></div><div class="answer"><div class="tile quiet">${pids.length ? pids.map((a) => `<p class="said">${en(S.lang === 'zh' && P(a).zh ? P(a).zh : P(a).text)}</p><p class="b">${esc(anchor(a))}</p>`).join('') : `<p class="said">${w('nothing')}</p>`}</div>
      <div class="acts">${pill(w('selfNo'), { act: 'judge', id, clear: '' })}${pill(w('selfYes'), { act: 'judge', id, clear: 1 }, 'on')}</div></div></div>`;
  }
  function back(id) {
    const r = rec(id), kps = M.points(id), res = r.result, quiz = V.quizOf && V.quizOf(id), got = kps.filter((k) => res.covered.some((x) => x.text === k.text)), order = [...got, ...kps.filter((k) => !got.includes(k))], s = C(id).state;
    const next = S.order.find((x) => !S.done.includes(x));
    const row = (k, i) => { const ok = got.includes(k); return `<li><button class="strip" data-act="source" data-pid="${k.anchor}" data-card="${id}"><span class="no ${ok ? '' : 'open'}">${two(i + 1)}</span><span class="tx">${ok || r.show ? en(local(k.text)) : w('missing')}</span><span class="vh">${esc(anchor(k.anchor))}</span><span class="go">${icon('ne')}</span></button></li>`; };
    const bad = res.contradictions.map((x) => `<li><button class="strip" data-act="source" data-pid="${x.anchor}" data-card="${id}"><span class="no red">!</span><span class="tx">${w('against')}</span><span class="go">${icon('ne')}</span></button></li>`).join('');
    const follow = r.page === 'follow' ? `<div class="follow"><h2>${w('follow')}</h2>${ai(en(local(M.followUp(id).q)))}<label class="well"><span class="b">${w('yourAnswer')}</span><textarea data-input="follow" data-id="${id}" rows="2">${esc(r.follow)}</textarea></label>${r.followNo ? `<p class="note">${w('followNo')}</p>` : ''}<div class="acts">${round('check', w('submit'), { act: 'follow', id }, 'big end')}</div></div>` : '';
    const change = r.page === 'follow' ? '' : `<div class="change"><div class="states">${r.was !== s ? `${state(r.was)}<span class="to">${icon('e')}</span>` : ''}${state(s)}</div><p>${r.why ? esc(M.why(r.why)) : `${w('stateKept')}${S.lang === 'zh' ? '。' : '. '}${r.held ? w(r.held) : ''}`}</p></div>`;
    return `<div class="cols"><div class="ask">${kps.length ? `<h1 class="score" tabindex="-1">${roll('score', got.length)}<span>${w('points', { n: kps.length })}</span></h1>${ai(w('marked'), srcDots(C(id).anchors, { card: id }))}` : `<h1 class="question" tabindex="-1">${w(r.pass ? 'selfYes' : 'selfNo')}<br><span class="sub">${w('byYou')}</span></h1>${srcDots(C(id).anchors, { card: id })}`}<div class="mine"><span class="b">${w('yourAnswer')}</span><p>${r.dunno ? w('noAnswer') : en(r.text)}</p></div>${change}</div>
      <div class="answer">${kps.length ? `<div class="tile strips"><ol>${order.map(row).join('')}${bad}</ol></div>` : ''}${follow}
      ${r.page === 'follow' ? '' : `<div class="acts">${r.pass ? '' : (r.show ? '' : kps.length ? pill(w('showMissing'), { act: 'show', id }) : '') + pill(w('again'), { act: 'again', id })}${quiz ? pill(w('quiz'), { act: 'go', to: 'quiz', id: quiz.id, tile: 'quiz' }) : ''}${next ? round('e', w('nextCard'), { act: 'next', id: next }, 'big end') : round('w', w('finish'), { act: 'close' }, 'big end')}</div>`}</div></div>`;
  }
  function card({ id }) {
    const c = C(id), k = course(c.courseId), r = rec(id), i = S.order.indexOf(id);
    return `<header class="bar fade">${round('w', w('back'), { act: 'close' }, 'tilec')}${badge(k)}<span class="b nm">${en(k.name)}</span>${V.chip()}${round('dots', w('aboutCard'), { act: 'go', to: 'item', id: 'c:' + id, tile: 'about' }, 'tilec')}<button class="stbtn" data-act="sheet" data-sheet="state" data-id="${id}" aria-label="${esc(t('state.' + c.state) + (c.setByStudent ? ', ' + w('edited') : '') + '. ' + w('stateAsk'))}">${state(c.state)}</button></header>
      <div class="scroll" data-scroll="card"><div class="leaf"><div class="${r.page === 'ask' ? 'front' : 'back'}">${r.page === 'ask' ? front(id) : r.page === 'compare' ? selfPage(id) : back(id)}</div></div></div>
      ${i < 0 ? '' : ruler({ kind: 'card', n: S.order.length, i, full: (j) => S.done.includes(S.order[j]), num: two(i + 1), total: two(S.order.length), says: w('cardsOf', { i: i + 1, n: S.order.length }), prev: w('prev'), next: w('nextCard') })}`;
  }

  // ---------- the reading page ----------
  const isTrans = (p) => p.lang !== 'zh';
  function marked(text, pid) {
    let html = esc(text);
    D.annotations.filter((m) => m.passageId === pid).forEach((m) => { const x = esc(m.quote); if (html.includes(x)) html = html.replace(x, () => `<mark class="${m.color}">${x}</mark>`); });
    return html;
  }
  function reader({ sid, pid, panel }) {
    const s = Src(sid), ps = D.passages.filter((p) => p.sourceId === sid), last = s.firstPage + s.pages - 1, at = ps.length ? (ps.find((p) => p.id === pid) || ps[0]).anchor.page : s.firstPage, have = M.pagesOf(sid);
    const body = ps.map((p) => {
      const cards = D.cards.filter((c) => c.anchors.includes(p.id)), dot = cards.length ? `<button class="dot in" data-act="made" data-pid="${p.id}" aria-label="${esc(w('fromHere', { n: cards.length }))}"><span>${cards.length}</span></button>` : '';
      const head = p.heading ? `<h2>${S.lang === 'zh' && p.headingZh ? `<span lang="zh-CN">${esc(p.headingZh)}</span>` : en(p.heading)}</h2>` : '';
      return `<div class="para" data-pid="${p.id}" data-page="${p.anchor.page}">${head}<p class="${p.lang === 'zh' ? 'zh' : 'en'}" lang="${p.lang === 'zh' ? 'zh-CN' : 'en'}">${marked(p.text, p.id)}${dot}</p>${isTrans(p) && p.zh && S.read.trans ? `<p class="zh" lang="zh-CN">${marked(p.zh, p.id)}<span class="by">${w(p.kind === 'pasted' ? 'ownTrans' : p.zhEdited ? 'aiTransEdited' : 'aiTrans')}</span></p>` : ''}${V.under ? V.under(p) : ''}</div>`;
    }).join('');
    return `<header class="bar fade" data-topbar>${round('w', w('back'), { act: 'close' }, 'tilec')}<span class="b nm">${en(M.srcTitle(s))}</span>${V.chip()}${round('dots', w('aboutSource'), { act: 'go', to: 'item', id: 's:' + sid, tile: 'about' }, 'tilec')}${round('text', w('text'), { act: 'sheet', sheet: 'text' }, 'tilec')}</header>
      <div class="split"><div class="scroll" data-scroll="reader"><article class="text f-${S.read.font}" style="--size:${S.read.size}px"><h1 class="fade">${en(M.srcTitle(s))}</h1><div class="fade">${ps.length ? `<p class="tip">${w('readTip')}</p>` : ''}${body || `<p>${w('noText')}</p>`}${V.after ? V.after(s) : ''}${ps.length ? ends(s) : ''}</div></article></div>${panel && wide() ? `<aside class="tile pane">${paneBody(panel)}</aside>` : ''}</div>
      ${(panel && !wide()) || s.type === 'article' || !ps.length ? '' : ruler({ kind: 'page', n: s.pages, i: at - s.firstPage, full: (j) => have.includes(s.firstPage + j), void: (j) => !have.includes(s.firstPage + j), num: at, total: last, says: w('pageOf', { i: at }), prev: w('prevP'), next: w('nextP') })}`;
  }
  // What was read is asked again: the end of a source leads to its cards of today, or says how to make one.
  function ends(s) {
    const cards = D.cards.filter((c) => c.anchors.some((a) => P(a) && P(a).sourceId === s.id)), due = cards.filter((c) => S.order.includes(c.id) && !S.done.includes(c.id));
    return `<section class="ends"><p>${cards.length ? w('endCards', { n: cards.length }) : w('endNone')}</p>${due.length ? pill(w('endDue', { n: due.length }), { act: 'open-card', id: due[0].id, tile: 'ends' }, 'on') : ''}</section>`;
  }
  // The result of asking, or the cards made from a passage: beside the text on a wide screen, in a sheet on others.
  function paneBody(x) {
    const shut = round('close', w('close'), { act: 'pane-close' }, 'tilec end');
    if (x.kind === 'made') { const cards = D.cards.filter((c) => c.anchors.includes(x.pid)); return `<div class="ph"><h2 tabindex="-1">${w('fromHere', { n: cards.length })}</h2>${shut}</div><div class="strips"><ol>${cards.map((c) => `<li class="${course(c.courseId).k}"><button class="strip" data-act="open-card" data-id="${c.id}"><span class="no">${glyph(c.state)}</span><span class="tx">${en(local(c.text))}</span><span class="go">${icon('ne')}</span></button></li>`).join('')}</ol></div>`; }
    if (V.panes && V.panes[x.kind]) return V.panes[x.kind](x, shut);
    if (x.state === 'offline') return `<div class="ph"><h2 tabindex="-1"><span class="badge redb">!</span>${w('offline')}</h2>${shut}</div><p>${w('offlineText')}</p><div class="acts">${pill(w('retry'), { act: 'retry' }, 'on')}</div>`;
    const from = D.ai.explainFrom[x.pid] || [x.pid], own = S.explain[x.pid], text = own ?? local(D.ai.explain[x.pid] || w('noAi'));
    if (x.state === 'loading') return `<div class="ph"><h2 tabindex="-1">${w('loading')}</h2>${shut}</div>${working}`;
    return `<div class="ph">${ai(w('explained'), srcDots(from))}${shut}</div><blockquote>${en(x.quote)}</blockquote>${x.edit ? `<label class="well"><span class="b">${w('edit')}</span><textarea data-input="explain" rows="6">${esc(text)}</textarea></label><div class="acts">${pill(w('save'), { act: 'explain-save' }, 'on')}</div>` : `<p class="said">${en(text)}</p><div class="acts">${own !== undefined ? `<span class="b">${w('edited')}</span>` : ''}${pill(w('edit'), { act: 'explain-edit' })}${pill(w('make'), { act: 'sel', do: 'make' })}</div>`}`;
  }

  // ---------- an article ----------
  const LICENCE = { 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/', 'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/' };
  function article({ id }) {
    const a = Art(id), by = a.cover && a.cover.credit.replace(/[,(\s]*CC[^,)]*\)?\.?$/, ''), lic = a.cover && w('cover', { c: esc(by), l: `<a class="inl" href="${LICENCE[a.cover.licence]}" target="_blank" rel="noopener">${esc(a.cover.licence)}</a>` });
    return `<header class="bar fade">${round('w', w('back'), { act: 'close' }, 'tilec')}<span class="b nm">${esc(S.lang === 'zh' ? a.sourceZh : a.source)}</span></header><div class="scroll" data-scroll="article"><div class="leaf art"><div class="pic fade">${picture(a)}</div><div><h1 class="question" data-shared tabindex="-1" data-fit="40,28">${en(a.title)}</h1><div class="fade"><p class="meta">${esc(a.authors.join(S.lang === 'zh' ? '、' : ', '))}${a.authors.length ? '<br>' : ''}${I18n.dateYear(a.date)}, ${a.minutes} ${w('min')}</p><p class="said">${en(a.summary[S.lang])}</p><p class="meta">${w('ours')}${lic ? '<br>' + lic : ''}</p>${V.artMore ? V.artMore(id) : ''}<div class="acts">${V.artActs ? V.artActs(id) : ''}<a class="pill on" href="${esc(a.url)}" target="_blank" rel="noopener">${w('toSite')}</a></div></div></div></div></div>`;
  }

  // ---------- sheets ----------
  function sheet(x) {
    const shut = round('close', w('close'), { act: 'sheet-close' }, 'tilec end'), head = (h) => `<div class="ph"><h2 tabindex="-1">${h}</h2>${shut}</div>`;
    const choose = (label, key, list) => `<div class="opt" role="group" aria-label="${label}"><span class="b">${label}</span><div class="pills">${list.map(([v, l]) => pill(l, { act: 'read', key, v }, String(S.read[key]) === String(v) ? 'on' : '', `aria-pressed="${String(S.read[key]) === String(v)}"`)).join('')}</div></div>`;
    if (V.sheets[x.sheet]) return V.sheets[x.sheet](x, head, shut);
    if (x.sheet === 'state') { const c = C(x.id); return head(w('stateAsk')) + `<div class="five">${Domain.STATES.map((s) => `<button data-act="override" data-id="${x.id}" data-to="${s}" aria-pressed="${c.state === s}">${glyph(s)}<span>${t('state.' + s)}</span></button>`).join('')}</div>${c.setByStudent ? `<p class="b">${w('edited')}</p>` : ''}`; }
    if (x.sheet === 'pane') return paneBody(x.panel);
    return head(w('text')) + `<div class="opt"><span class="b">${w('size')}</span><div class="size">${pill('−', { act: 'size', by: -1 }, '', `aria-label="${w('smaller')}"`)}<strong class="n">${roll('size', S.read.size)}</strong>${pill('+', { act: 'size', by: 1 }, '', `aria-label="${w('larger')}"`)}</div></div>`
      + choose(w('font'), 'font', ['serif', 'sans', 'kai'].map((v) => [v, w(v)])) + choose(w('paper'), 'paper', ['plain', 'warm', 'green', 'night'].map((v) => [v, w(v)])) + choose(w('trans'), 'trans', [['true', w('on')], ['false', w('off')]]);
  }
  // Five cells. The middle one opens the conversation over the page; while a clock runs, Focus shows its time.
  const PLACES = [['today', 'day'], ['library', 'books'], null, ['projects', 'folder'], ['focus', 'clock']];
  const nav = () => `<nav class="nav glass" aria-label="${t('nav.main')}"><i class="knob" data-knob="nav" style="--i:${PLACES.findIndex((x) => x && x[0] === S.view)}"></i>${PLACES.map((x) => (x ? `<button data-act="nav" data-to="${x[0]}" ${S.view === x[0] ? 'aria-current="page"' : ''}>${icon(x[1])}<span${x[0] === 'focus' && S.run ? ' data-clock' : ''}>${x[0] === 'focus' && S.run ? V.clock() : t('nav.' + x[0])}</span></button>` : `<button class="mid" data-act="go" data-to="chat" data-tile="chat" aria-label="${t('nav.chat')}">${orb(2)}</button>`)).join('')}</nav>`;

  // What the other files build their pages from. Two lines of a title, a bar with the way back, and the two circles at
  // the foot of a form: leave it on the left, finish on the right.
  const top2 = (a, b = '') => `<h1 class="big" data-shared tabindex="-1">${a}${b ? `<br><span>${b}</span>` : ''}</h1>`;
  const page = (name, inner, { bar = '', end = '', cls = '', foot = '' } = {}) => `<header class="bar fade">${round('w', w('back'), { act: 'close' }, 'tilec')}<span class="b nm">${bar}</span>${end}</header><div class="scroll" data-scroll="${name}"><div class="leaf plainpage ${cls}${foot ? ' withfoot' : ''}">${inner}</div></div>${foot}`;
  const foot = (mid, done, o, on = true) => `<div class="formfoot glass fade">${round('close', w('close'), { act: 'close' }, 'tilec')}<span class="b">${mid}</span>${round('check', done, o, on ? '' : 'wait')}</div>`;
  const field = (label, name, value, { rows = 0, type = 'text', note = '', bad = '', extra = '' } = {}) => `<div class="field"><label class="well"><span class="b">${label}</span>${rows ? `<textarea data-f="${name}" rows="${rows}" style="--rows:${rows}" ${extra}>${esc(value || '')}</textarea>` : `<input type="${type}" data-f="${name}" value="${type === 'password' ? '' : esc(value || '')}" autocomplete="off" ${extra}>`}</label>${bad ? `<p class="note bad">${bad}</p>` : note ? `<p class="note">${note}</p>` : ''}</div>`;
  const row = ({ no = '', text, sub = '', end = icon('ne'), o, cls = '', key = '' }) => `<li class="${cls}"${key ? ` data-key="${key}"` : ''}>${o ? `<button class="strip"${data(o)}>` : '<div class="strip still">'}${no ? `<span class="no">${no}</span>` : ''}<span class="tx"><span data-title>${text}</span>${sub ? `<span class="under">${sub}</span>` : ''}</span>${end ? `<span class="${o ? 'go' : 'st'}">${end}</span>` : ''}${o ? '</button>' : '</div>'}</li>`;
  const strips = (rows, h = '') => (rows.length ? `<section class="tile strips block">${h ? `<h2>${h}</h2>` : ''}<ol>${rows.join('')}</ol></section>` : '');
  const kit = { clip, en, icon, data, round, pill, badge, glyph, state, roll, grille, cardDots, inOrder, orb, seg, RINGS, ai, srcDots, empty, working, top2, page, foot, field, row, strips, picture, plain, Art, noteTitle, ruler, itemsOf };
  window.V = { today, library, card, reader, article, sheet, nav, wide, compact, icon, round, kit, sheets: {}, panes: {}, cls: {} };
})();
