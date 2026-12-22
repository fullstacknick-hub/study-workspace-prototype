/*
 * The graph: every source, card, term and note as a point, and what connects them (Links.edges). The
 * route is 'graph', params { focus: { type, id } } for an item to start from. layout.js does the
 * arithmetic, this file draws it as SVG.
 *
 * The points stand still: the whole picture is worked out before it is drawn, and a filter only hides
 * points, so each stays where the student knows it. What moves follows the finger. Zooming spreads the
 * points and keeps the size of the words. The list is the same content in words.
 *
 * In S.route, so Back brings it back: course, off (types not shown), pick (key of the chosen item),
 * direct (only what is connected to it), list, cam { k, x, y } (null: all of it fits the space).
 * In S.data.graph.moved: the places of the points the student has moved.
 */
(function () {
  const { TODAY, COURSE, CARD, wide, topbar, shell, group, facts, courseName, courseShort, en, enAttr, announce, nothing } = Screens.kit;
  const { esc, words, mastery, stateLabel } = UI;
  const TYPES = ['source', 'card', 'term', 'note'];
  const LIST = { source: 'sources', card: 'cards', term: 'glossary', note: 'notes' };
  const name = (type) => ({ source: t('lib.sources'), card: t('lib.cards'), term: t('graph.terms'), note: t('graph.notes') }[type]);
  const one = (type) => ({ source: t('graph.aSource'), card: t('graph.aCard'), term: t('graph.aTerm'), note: t('graph.aNote') }[type]);
  const ZOOM = [0.2, 3], TEXT_H = 24, PAD = { x: 64, top: 28, bottom: 44 };
  const svgEl = () => document.querySelector('#appbody #gr-map');
  const nodeEl = (key) => document.getElementById('pt-' + key);

  // ---------- what is in it ----------
  // A card whose page is closed book keeps its connections to itself: they would give the sources away.
  // The same rule as Review.closed, which starts a record of the day for the card it is asked about.
  const closed = (key) => {
    const { type, id } = Links.refOf(key), c = type === 'card' && CARD(id), r = c && S.data.review[id], now = (r && r.date === TODAY() && r) || { page: 'ask' };
    return !!c && (now.page === 'follow' || (now.page === 'ask' && (now.asked ? now.asked.mode === 'check' : Domain.isCheckDue(c, TODAY()))));
  };
  function read() {
    const points = TYPES.flatMap((type) => S.data[LIST[type]].map((rec) => {
      const ref = { type, id: rec.id };
      return { key: Links.keyOf(ref), type, rec, title: Links.titleOf(S.data, ref), group: Links.courseOf(S.data, ref) || '' };
    }));
    // Two items are joined by one line, and a link counts for more than a citation.
    const lines = new Map();
    Links.edges(S.data).forEach(({ from, to, kind }) => {
      const [a, b] = [Links.keyOf(from), Links.keyOf(to)].sort(), k = a + ' ' + b;
      if (!closed(a) && !closed(b) && (kind === 'link' || !lines.has(k))) lines.set(k, { a, b, kind });
    });
    const g = { points, lines: [...lines.values()], by: new Map(points.map((p) => [p.key, p])), near: new Map(points.map((p) => [p.key, []])) };
    g.lines.forEach((l) => { g.near.get(l.a).push([l.b, l.kind]); g.near.get(l.b).push([l.a, l.kind]); });
    return g;
  }
  // The picture is worked out again only when something in it is new, gone or connected in another way.
  let drawn = { mark: '', at: {} };
  function places(g) {
    const { moved } = S.data.graph, mark = JSON.stringify([g.points.map((p) => [p.key, p.group]), g.lines]);
    if (mark !== drawn.mark) drawn = { mark, at: Layout.place(g.points, g.lines, { from: drawn.at, held: moved }).at };
    return Object.assign({}, drawn.at, moved);
  }
  function visible(g) {
    const { course, off = [], direct, pick } = S.route;
    if (direct && pick) return new Set([pick, ...g.near.get(pick).map(([k]) => k)]);
    return new Set(g.points.filter((p) => (!course || p.group === course) && !off.includes(p.type)).map((p) => p.key));
  }

  // ---------- drawing ----------
  const hue = (courseId) => `hue${S.data.courses.findIndex((c) => c.id === courseId) + 1}`;
  // A square, a ring around the mastery glyph, a diamond, a triangle. The fill is the colour of the course.
  const shape = (type, state) => ({
    source: '<rect class="f" x="-11" y="-11" width="22" height="22"/>',
    card: `<circle class="f" r="15"/><circle class="in" r="11.5"/><use href="#g-${state}" x="-10" y="-10" width="20" height="20"/>`,
    term: '<path class="f" d="M0-15 15 0 0 15-15 0Z"/>',
    note: '<path class="f" d="M0-14 15 12H-15Z"/>',
  }[type]);
  const sign = (type, courseId, state = 'new') => `<svg class="sign ${hue(courseId)}" viewBox="-16 -16 32 32" aria-hidden="true">${shape(type, state)}</svg>`;
  const said = (g, p) => [one(p.type), p.title, p.type === 'card' && stateLabel(p.rec.state), p.group && courseShort(p.group), t('graph.connections', { n: g.near.get(p.key).length })].filter(Boolean).join(', ');

  function map(g, seen) {
    const { pick } = S.route, stop = seen.has(pick) ? pick : [...seen][0];
    if (!seen.size) return `<p class="empty">${t('graph.nothing')}</p>`;
    const lines = g.lines.filter((l) => seen.has(l.a) && seen.has(l.b));
    return `<svg id="gr-map" role="group" aria-label="${esc(t('graph.map'))}">
      ${['anchor', 'link'].map((kind) => lines.filter((l) => l.kind === kind).map((l) => `<line class="${kind}${l.a === pick || l.b === pick ? ' on' : ''}" data-a="${esc(l.a)}" data-b="${esc(l.b)}"/>`).join('')).join('')}
      ${g.points.filter((p) => seen.has(p.key)).map((p) => `<g class="pt ${hue(p.group)}" id="pt-${esc(p.key)}" data-act="graph-pick" data-key="${esc(p.key)}" role="button" tabindex="${p.key === stop ? 0 : -1}" aria-pressed="${p.key === pick}" aria-label="${esc(said(g, p))}"><circle class="hit" r="24"/><g class="shape"><circle class="ring" r="20"/>${shape(p.type, p.rec.state)}</g><text${enAttr(p.title)}></text></g>`).join('')}<text id="gr-hot"></text></svg>`;
  }
  const row = (g, p, act = 'graph-pick', end = '') => `<li><button class="row gr-row" data-act="${act}" data-key="${esc(p.key)}"${p.key === S.route.pick ? ' aria-current="true"' : ''}>${sign(p.type, p.group, p.rec.state)}<span><span class="head">${words(en(p.title))}</span>${facts([one(p.type), p.type === 'card' && stateLabel(p.rec.state), end])}</span></button></li>`;
  function list(g, seen) {
    const parts = [...S.data.courses.map((c) => c.id), ''].map((id) => [id, g.points.filter((p) => seen.has(p.key) && p.group === id)]).filter(([, l]) => l.length);
    return `<div class="scroll" data-keep-scroll="graph"><div class="listing">${parts.map(([id, l]) => group(id ? courseName(COURSE(id)) : t('graph.noCourse'), '', `<ul>${l.map((p) => row(g, p, 'graph-pick', t('graph.connections', { n: g.near.get(p.key).length }))).join('')}</ul>`)).join('') || `<p class="empty">${t('graph.nothing')}</p>`}</div></div>`;
  }

  // ---------- around it ----------
  const word = (on, attrs, mark, label) => `<button class="pick chip${on ? ' on' : ''}" ${attrs} aria-pressed="${on}">${mark}<span class="w" data-word="${esc(label)}">${esc(label)}</span></button>`;
  // The choices are the key to the picture too: a shape for each type, a colour for each course.
  function tools() {
    const { course = '', off = [] } = S.route;
    return `<div class="gr-tools"><form class="search" role="search" data-submit="graph-find">${UI.ic('search')}<input class="q" id="gr-q" type="search" enterkeyhint="search" autocomplete="off" aria-label="${t('graph.find')}" placeholder="${t('graph.find')}" data-input="graph-q" value="${esc(S.ui.gq || '')}"></form>
      <div id="gr-found">${found()}</div>
      <div class="optrow" role="group" aria-label="${t('lib.course')}">${word(!course, 'data-act="graph-course" data-v=""', '', t('ask.allCourses'))}${S.data.courses.map((c) => word(course === c.id, `data-act="graph-course" data-v="${esc(c.id)}"`, `<i class="sw1 ${hue(c.id)}"></i>`, courseShort(c.id))).join('')}</div>
      <div class="optrow" role="group" aria-label="${t('graph.types')}">${TYPES.map((x) => word(!off.includes(x), `data-act="graph-type" data-v="${x}"`, sign(x), name(x))).join('')}</div></div>`;
  }
  // A name typed in full comes first: Enter takes it.
  const hits = () => { const q = (S.ui.gq || '').trim().toLowerCase(), full = (h) => [h.name, h.other].some((x) => x.toLowerCase() === q); return q ? Links.suggest(S.data, q, { limit: 6 }).sort((a, b) => full(b) - full(a)) : []; };
  const found = () => (!(S.ui.gq || '').trim() ? '' : `<ul class="gr-found">${hits().map((h) => `<li><button class="row gr-row" data-act="graph-go" data-key="${esc(Links.keyOf(h.ref))}">${sign(h.ref.type, h.courseId, (Links.recordOf(S.data, h.ref) || {}).state)}<span class="head">${en(h.label)}</span></button></li>`).join('') || `<li><p>${t('graph.notFound')}</p></li>`}</ul>`);
  const foot = () => `<div class="gr-foot"><ul><li class="link">${t('graph.link')}</li><li class="anchor">${t('graph.cited')}</li></ul><div>${Object.keys(S.data.graph.moved).length ? `<button class="word" data-act="graph-tidy">${t('graph.tidy')}</button>` : ''}
      <button class="word" data-act="graph-zoom" data-by="0.7">${t('graph.out')}</button><button class="word" data-act="graph-zoom" data-by="1.43">${t('graph.in')}</button><button class="word" data-act="graph-fit">${t('graph.fit')}</button></div></div>`;
  // What is chosen. Beside the picture on wide windows: all of its page. Under it on the others: what it
  // is, and the way to its page.
  function item(g) {
    const p = g.by.get(S.route.pick);
    if (!p) return `<section class="gr-item hint"><p>${t('graph.hint')}</p></section>`;
    const ref = Links.refOf(p.key), near = g.near.get(p.key).map(([k, kind]) => [g.by.get(k), kind]);
    const full = { source: () => '', card: () => Content.of(p.rec, 'text'), term: () => Content.of(p.rec, 'definition'), note: () => Links.plain(S.data, Content.of(p.rec, 'text') || '') }[p.type]();
    const direct = near.length ? word(!!S.route.direct, 'data-act="graph-direct"', '', t('graph.direct')) : '';
    return `<section class="gr-item" data-mk="graph-item" data-m="level" data-home="#pt-${esc(CSS.escape(p.key))}" aria-label="${esc(p.title)}">
      <div class="gr-head">${wide() ? `<span>${one(p.type)}</span>${direct}` : `<h2 class="t-tl" tabindex="-1">${words(en(p.title))}</h2>`}<button class="word" data-act="graph-close">${t('common.close')}</button></div>
      <div class="scroll" data-keep-scroll="graph:${esc(p.key)}"><div class="listing">${wide() ? LinkPages.body(ref) : `${facts([p.type === 'card' && mastery(p.rec.state), p.group && esc(courseShort(p.group))], `<span>${one(p.type)}</span>`)}
        ${full && full !== p.title ? `<p>${en(full)}</p>` : ''}
        <div class="exits"><button class="btn filled" data-act="graph-open" data-key="${esc(p.key)}">${t('common.open')}</button>${direct}</div>`}
        ${closed(p.key) ? (wide() ? '' : `<p>${t('item.closed')}</p>`) : `<h3 class="sect">${t('graph.near')}<span>${near.length || ''}</span></h3>
        ${near.length ? `<ul>${near.map(([q, kind]) => row(g, q, 'graph-go', t(kind === 'link' ? 'graph.link' : 'graph.cited'))).join('')}</ul>` : `<p>${t('graph.alone')}</p>`}`}</div></div></section>`;
  }
  let now = null; // what the last render drew: { g, seen, at }
  function view() {
    const g = read(), r = S.route;
    if (r.focus) { r.pick = Links.keyOf(r.focus); r.near = true; delete r.focus; }
    if (!g.by.has(r.pick)) { delete r.pick; delete r.direct; }
    const seen = visible(g), at = places(g);
    now = { g, seen, at };
    if (!g.points.length) return shell(`${topbar({ title: t('graph.title') })}<div class="scroll">${nothing('empty.graph')}</div>`);
    const as = `<button class="word" data-act="graph-list">${t(r.list ? 'graph.asMap' : 'graph.asList')}</button>`;
    return shell(`${topbar({ title: t('graph.title'), inline: true, actions: as })}<div class="graph${r.pick ? ' picked' : ''}">${tools()}<div class="gr-main">${r.list ? list(g, seen) : map(g, seen) + foot()}</div>${item(g)}</div>`);
  }

  // ---------- where it stands on the screen ----------
  let hot = null, queued = 0; // the point under the mouse or with focus; a drawing that waits for its frame
  const clamp = (k) => Math.max(ZOOM[0], Math.min(ZOOM[1], k));
  const space = () => { const m = svgEl().parentElement; return { w: svgEl().clientWidth || m.clientWidth, h: svgEl().clientHeight || m.clientHeight }; };
  // The place and zoom that show all of the keys.
  function fit(keys, most = 1.5) {
    const { w, h } = space(), pts = [...keys].map((k) => now.at[k]);
    const x = pts.map((p) => p[0]), y = pts.map((p) => p[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
    const k = Math.max(ZOOM[0], Math.min(most, (w - 2 * PAD.x) / (x1 - x0 || 1), (h - PAD.top - PAD.bottom) / (y1 - y0 || 1)));
    return { k, x: w / 2 - (k * (x0 + x1)) / 2, y: (h + PAD.top - PAD.bottom) / 2 - (k * (y0 + y1)) / 2 };
  }
  const cam = () => S.route.cam || fit(now.seen);
  const hold = () => (S.route.cam = Object.assign({}, cam()));
  // Moves as little as it takes to have the point in view.
  function reveal(key) {
    if (!now.seen.has(key)) return;
    const c = hold(), { w, h } = space(), [x, y] = now.at[key], sx = c.k * x + c.x, sy = c.k * y + c.y;
    c.x += Math.max(0, PAD.x - sx) - Math.max(0, sx - (w - PAD.x));
    c.y += Math.max(0, PAD.top - sy) - Math.max(0, sy - (h - PAD.bottom));
  }
  function zoom(by, x, y) {
    const c = hold(), k = clamp(c.k * by), { w, h } = space(), px = x ?? w / 2, py = y ?? h / 2;
    S.route.cam = { k, x: px - ((px - c.x) * k) / c.k, y: py - ((py - c.y) * k) / c.k };
  }

  // Width of a label, measured once for each text and font.
  const pen = document.createElement('canvas').getContext('2d'), widths = new Map();
  const width = (s, font) => { const k = font + s; if (!widths.has(k)) { pen.font = font; widths.set(k, Math.ceil(pen.measureText(s).width) + 4); } return widths.get(k); };
  function cut(s, font, most) {
    if (width(s, font) <= most) return s;
    let n = Math.ceil((s.length * most) / width(s, font));
    while (n > 1 && width(s.slice(0, n).trimEnd() + '…', font) > most) n -= 1;
    return s.slice(0, n).trimEnd() + '…';
  }
  function draw() {
    queued = 0;
    const svg = svgEl();
    if (!svg || !now) return;
    const c = cam(), { w, h } = space(), { at, g, seen } = now, small = Math.max(0.5, Math.min(1, c.k / 0.75));
    const fonts = {}, font = (el) => (fonts[el.lang || ''] = fonts[el.lang || ''] || getComputedStyle(el).font);
    const on = (k) => [c.k * at[k][0] + c.x, c.k * at[k][1] + c.y];
    svg.querySelectorAll('line').forEach((l) => { const [x1, y1] = on(l.dataset.a), [x2, y2] = on(l.dataset.b); l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2); });
    const pts = [...seen].map((key) => {
      const el = nodeEl(key), text = el.lastElementChild, [x, y] = on(key), always = key === S.route.pick;
      const s = cut(g.by.get(key).title, font(text), 168);
      return { key, el, text, s, x, y, r: 15 * small, w: width(s, font(text)), always, n: g.near.get(key).length };
    });
    // Who has the most connections chooses its place first. A point out of view has no label.
    const fits = Layout.labels(pts.filter((p) => p.x > 0 && p.x < w && p.y > 0 && p.y < h).sort((a, b) => b.n - a.n), TEXT_H, { left: 4, right: w - 4, top: 0, bottom: h });
    const hit = Math.max(15 * small, Math.min(24, (c.k * Layout.SPACE) / 2));
    pts.forEach(({ key, el, text, s, x, y }) => {
      el.setAttribute('transform', `translate(${x} ${y})`);
      el.firstElementChild.setAttribute('r', hit);
      el.children[1].setAttribute('transform', `scale(${small})`);
      const at1 = fits[key];
      const show = at1 && key !== hot ? s : '';
      if (text.textContent !== show) text.textContent = show;
      if (at1) { text.setAttribute('x', at1.x - x + 2); text.setAttribute('y', at1.y - y + 18); }
    });
    // The point under the mouse or with focus has its whole name, over everything else.
    const top = svg.querySelector('#gr-hot'), p = pts.find((x) => x.key === hot);
    if (p) {
      top.lang = p.text.lang;
      const s = cut(g.by.get(hot).title, font(top), w - 16), long = width(s, font(top));
      top.textContent = s;
      top.setAttribute('x', Math.max(8, Math.min(p.x - long / 2, w - 8 - long)));
      top.setAttribute('y', p.y + p.r + 22);
    } else top.textContent = '';
  }
  const redraw = () => { if (!queued) queued = requestAnimationFrame(draw); };
  let frame = null; // the device and the size of the last render
  function after() {
    const r = S.route;
    if (r.name !== 'graph' || !svgEl()) return;
    // On another device, or the same one turned, what was in the middle stays there.
    const was = frame, size = space();
    frame = { dev: S.dev, ...size };
    if (was && was.dev !== S.dev && r.cam) Object.assign(r.cam, { x: r.cam.x + (size.w - was.w) / 2, y: r.cam.y + (size.h - was.h) / 2 });
    if (r.near) { delete r.near; r.cam = fit([r.pick, ...now.g.near.get(r.pick).map(([k]) => k)].filter((k) => now.seen.has(k)), 1.2); }
    if (S.ui.picked) { S.ui.picked = false; reveal(r.pick); }
    hot = null;
    draw();
  }

  // ---------- the hand ----------
  // One finger moves a point or the page under it, two zoom. Coordinates are in px of the app: the
  // device frame may be scaled.
  const fingers = new Map();
  let grip = null, dropped = false;
  const spot = (ev) => { const svg = svgEl(), r = svg.getBoundingClientRect(), k = r.width / space().w || 1; return [(ev.clientX - r.left) / k, (ev.clientY - r.top) / k]; };
  const onMap = (ev) => ev.target.closest && ev.target.closest('#appbody #gr-map');
  document.addEventListener('pointerdown', (ev) => {
    dropped = false;
    if (!onMap(ev) || ev.button) return;
    fingers.set(ev.pointerId, spot(ev));
    const el = ev.target.closest('.pt');
    grip = { from: spot(ev), key: fingers.size === 1 && el ? el.dataset.key : null, moved: fingers.size > 1 };
    if (fingers.size > 1) dropped = true;
  });
  document.addEventListener('pointermove', (ev) => {
    const was = fingers.get(ev.pointerId);
    if (!was || !svgEl()) return;
    const is = spot(ev);
    if (fingers.size > 1) {
      const other = [...fingers].find(([id]) => id !== ev.pointerId)[1], far = (p) => Math.hypot(p[0] - other[0], p[1] - other[1]) || 1;
      zoom(far(is) / far(was), other[0], other[1]);
    } else {
      // A tap is never quite still.
      if (!grip.moved && Math.hypot(is[0] - grip.from[0], is[1] - grip.from[1]) < 8) return;
      if (!grip.moved) { grip.moved = true; svgEl().setPointerCapture(ev.pointerId); }
      const c = hold(), dx = is[0] - was[0], dy = is[1] - was[1];
      if (grip.key) { const [x, y] = now.at[grip.key]; now.at[grip.key] = [x + dx / c.k, y + dy / c.k]; } else { c.x += dx; c.y += dy; }
    }
    fingers.set(ev.pointerId, is);
    redraw();
  });
  const lift = (ev) => {
    if (!fingers.delete(ev.pointerId) || !grip) return;
    if (grip.moved) {
      dropped = true;
      if (grip.key && now.at[grip.key]) { S.data.graph.moved[grip.key] = now.at[grip.key].map(Math.round); App.render(); } else App.persistSoon();
    }
    // The finger that stays goes on from where it is.
    grip = fingers.size ? { from: [...fingers.values()][0], key: null, moved: true } : null;
  };
  document.addEventListener('pointerup', lift);
  document.addEventListener('pointercancel', lift);
  // The click that ends a drag was not meant for the point under it.
  document.addEventListener('click', (ev) => { if (dropped && ev.isTrusted && ev.detail && onMap(ev)) { ev.stopPropagation(); ev.preventDefault(); } dropped = false; }, true);
  document.addEventListener('wheel', (ev) => {
    if (!onMap(ev)) return;
    ev.preventDefault();
    zoom(Math.exp(-ev.deltaY * (ev.deltaMode ? 0.05 : 0.0016)), ...spot(ev));
    redraw(); App.persistSoon();
  }, { passive: false });
  const warm = (key) => { if (hot !== key && svgEl()) { hot = key; redraw(); } };
  document.addEventListener('pointerover', (ev) => { if (ev.pointerType === 'mouse' && !grip) { const p = onMap(ev) && ev.target.closest('.pt'); warm(p ? p.dataset.key : null); } });

  // ---------- the keyboard ----------
  const ARROW = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  document.addEventListener('focusin', (ev) => {
    const p = onMap(ev) && ev.target.closest('.pt');
    if (!p) return;
    svgEl().querySelectorAll('.pt[tabindex="0"]').forEach((el) => el.setAttribute('tabindex', -1));
    p.setAttribute('tabindex', 0);
    if (!grip) { reveal(p.dataset.key); warm(p.dataset.key); redraw(); }
  });
  document.addEventListener('keydown', (ev) => {
    if (S.route.name !== 'graph' || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const p = onMap(ev) && ev.target.closest('.pt');
    if (ev.key === 'Escape' && !S.ui.result && !ev.target.closest('#hbar, #tpanel')) {
      if (S.ui.gq) clear(); else if (S.route.pick) Screens.act['graph-close'](); else return;
    } else if (!p) return;
    else if (ARROW[ev.key]) {
      const to = Layout.next(Object.fromEntries([...now.seen].map((k) => [k, now.at[k]])), p.dataset.key, ARROW[ev.key]);
      if (to) nodeEl(to).focus({ preventScroll: true });
    } else if (ev.key === 'Enter' || ev.key === ' ') p.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    else if (ev.key === '+' || ev.key === '=' || ev.key === '-') { zoom(ev.key === '-' ? 0.7 : 1.43); redraw(); } else return;
    ev.preventDefault();
  });

  // ---------- actions ----------
  const clear = () => { S.ui.gq = ''; const q = document.getElementById('gr-q'); q.value = ''; document.getElementById('gr-found').innerHTML = ''; };
  function pick(key) {
    if (svgEl()) hold();
    S.route.pick = key; S.ui.gq = ''; S.ui.picked = true;
    if (S.route.direct) S.route.cam = null; // another item, another few points
    App.render();
  }
  // Chosen by name: an item the filters hide is shown again, and what opens gets the focus.
  function go(key) {
    const p = now.g.by.get(key), r = S.route;
    if (!p) return;
    if (r.course && p.group !== r.course) delete r.course;
    r.off = (r.off || []).filter((x) => x !== p.type);
    App.focusAfter('.gr-item h2');
    pick(key);
  }
  Screens.add({
    routes: { graph: { view, dest: 'library', bare: true } },
    act: {
      'graph'(el) { App.go('graph', el.dataset.key ? { focus: Links.refOf(el.dataset.key) } : {}); },
      'graph-pick'(el) { pick(el.dataset.key); },
      'graph-go'(el) { go(el.dataset.key); },
      'graph-find'() { const [first] = hits(); if (first) go(Links.keyOf(first.ref)); },
      'graph-open'(el) { const { name: to, params } = Links.routeOf(Links.refOf(el.dataset.key)); App.go(to, params); },
      'graph-close'() { const { pick: key } = S.route; delete S.route.pick; delete S.route.direct; App.focusAfter('#' + CSS.escape('pt-' + key), `.gr-main [data-key="${key}"]`); App.render(); },
      'graph-course'(el) { S.route.course = el.dataset.v; S.route.cam = null; S.route.direct = false; App.render(); announce(t('graph.count', { n: now.seen.size })); },
      'graph-type'(el) { const { off = [] } = S.route, v = el.dataset.v; S.route.off = off.includes(v) ? off.filter((x) => x !== v) : [...off, v]; S.route.direct = false; App.render(); announce(t('graph.count', { n: now.seen.size })); },
      'graph-direct'() { S.route.direct = !S.route.direct; S.route.cam = null; App.render(); },
      'graph-list'() { S.route.list = !S.route.list; App.render(); },
      'graph-zoom'(el) { zoom(Number(el.dataset.by)); draw(); App.persistSoon(); },
      'graph-fit'() { S.route.cam = null; draw(); App.persistSoon(); },
      'graph-tidy'() { S.data.graph.moved = {}; drawn = { mark: '', at: {} }; App.render(); },
    },
    input: { 'graph-q'(el) { S.ui.gq = el.value; document.getElementById('gr-found').innerHTML = found(); } },
    after,
  });
})();
