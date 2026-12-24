/*
 * The graph of what the student has: sources, cards, terms and notes as points, what leads from one to another as lines.
 * The forces are in layout.js. The picture is alive: a point that is pulled takes its neighbours along, one that is
 * pointed at shows what it belongs to, names come in as one goes nearer. A filter hides points and moves none.
 */
(function () {
  const { D, S, W, w, esc, C } = M, K = V.kit, { icon, pill, round, glyph, top2, page, field, row, strips, en, seg } = K, ACT = App.act;
  Object.assign(W, {
    graph: ['Graph', '图谱'], graphS: ['how it connects', '看看怎么连着'], asList: ['As a list', '看列表'], asMap: ['As a picture', '看图'], fitAll: ['Show all', '全部显示'], zin: ['Zoom in', '放大'], zout: ['Zoom out', '缩小'], tidy: ['Undo moves', '还原位置'], openT: ['Open', '打开'], nCon: [['{n} connection', '{n} connections'], '{n} 处相连'],
    gHint: ['Touch a point to see what it is connected to. Pull one, and the others follow.', '点一个点，看它和什么相连。拖动一个点，相连的会跟着走。'], gMost: ['Most connected', '连得最多的'], gName: ['Graph. Arrow keys go from point to point, Enter chooses one, plus and minus zoom. The list has the same content.', '图谱。方向键移动，回车选中，加减号缩放。列表里是同样的内容。'], gAll: ['All', '全部'], gCourse: ['Course to show', '显示哪门课'],
    gWas: [['{n} reviewed', '{n} reviewed'], '复习过 {n} 张'], gTodo: [['{n} not yet', '{n} not yet'], '还没复习 {n} 张'], was1: ['Reviewed', '复习过'], todo1: ['Not reviewed yet', '还没复习'], gTodoH: ['Not reviewed yet', '还没复习的'],
    gSet: ['Settings of the graph', '图谱设置'], gShow: ['What is shown', '显示什么'], gFind: ['Name contains', '名字里有'], kindsG: ['Kinds to show', '显示哪些内容'], gAlone: ['Unconnected points', '没有连线的点'], gLook: ['How it looks', '看起来'], gArrows: ['Arrows', '箭头'], gNames: ['Names', '名字多少'], gSize: ['Size of points', '点的大小'], gLine: ['Thickness of lines', '线的粗细'],
    gForce: ['Forces', '力'], gCenter: ['Towards the middle', '向中间靠'], gRepel: ['Away from each other', '互相推开'], gPull: ['Pull of a line', '连线的拉力'], gDist: ['Length of a line', '连线的长度'], gPlay: ['Play how it grew', '播放生长过程'], gReset: ['Set back', '恢复默认'],
    gDepth: ['How far around it', '看多远'], gNear: [['{n} step', '{n} steps'], '{n} 步'], gNothing: ['Nothing matches these filters.', '没有符合条件的内容。'],
  });
  const G = { at: {}, only: '', find: '', show: { source: true, card: true, term: true, note: true }, depth: 0, k: 0, x: 0, y: 0 };
  const KINDS = [['source', 'source1'], ['card', 'card1'], ['term', 'term1'], ['note', 'note1']];
  // Points at rest: the defaults of the settings are in data.js too, for data that was saved before there were any.
  const DEFAULT = APP_DATA.graph.set, set = () => D.graph.set, held = () => (D.graph.moved = D.graph.moved || {});
  // A card that was reviewed is a large point, one that was not is a small one: the same as the dots of its course.
  const was = (ref) => ref.type === 'card' && Plan.reviewed(D, C(ref.id)), kindOf = (ref) => w(KINDS.find((x) => x[0] === ref.type)[1]);
  const name = (ref) => Links.titleOf(D, ref) || w('untitled'), short = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s), kOf = (n) => (n.group ? M.course(n.group).k : 'k8');
  // Everything else grows with what leads to it.
  const rad = (n) => set().size * (n.ref.type === 'card' ? (was(n.ref) ? 15 : 6) : n.ref.type === 'source' ? 15 + Math.min(13, 2.6 * Math.sqrt(n.deg)) : 6 + Math.min(8, 2.2 * Math.sqrt(n.deg)));

  // ---------- what there is, and where it stands ----------
  function whole() {
    // A card whose check is due shows no links of its own: they would tell the answer.
    const open = (ref) => !(ref.type === 'card' && Domain.isCheckDue(C(ref.id), M.TODAY) && !S.done.includes(ref.id));
    const refs = [['source', D.sources], ['card', D.cards], ['term', D.glossary], ['note', D.notes]].flatMap(([type, l]) => l.map((x) => ({ type, id: x.id })));
    const nodes = refs.map((ref) => ({ key: Links.keyOf(ref), ref, group: Links.courseOf(D, ref) || '', deg: 0 })), by = new Map(nodes.map((n) => [n.key, n])), lines = new Map();
    Links.edges(D).forEach(({ from, to, kind }) => { const a = Links.keyOf(from), b = Links.keyOf(to), k = [a, b].sort().join(); if (by.has(a) && by.has(b) && (kind !== 'link' || (open(from) && open(to))) && (kind === 'link' || !lines.has(k))) lines.set(k, { a, b, kind }); });
    const l = [...lines.values()]; l.forEach((x) => { by.get(x.a).deg += 1; by.get(x.b).deg += 1; });
    const mark = nodes.map((n) => n.key + n.group).join() + l.map((x) => x.a + x.b).join();
    if (G.mark !== mark || G.tidy) {
      const put = (from) => Layout.place(nodes, l, { from, held: held(), forces: set(), turn: G.turn }).at, known = !G.tidy && Object.keys(G.at).length;
      if (!known) G.turn = false; let at = put(known ? G.at : {});
      // A window that is higher than wide gets the picture standing, or half of it stays empty.
      if (!known && !Object.keys(held()).length && innerHeight > innerWidth) { const p = Object.values(at), span = (i) => Math.max(...p.map((q) => q[i])) - Math.min(...p.map((q) => q[i])); if (p.length && span(0) > span(1)) { G.turn = true; at = put({}); } }
      G.at = at; G.mark = mark; G.tidy = false; G.sim = null;
    }
    return { nodes, lines: l };
  }
  function net(r) {
    const all = whole(), f = G.find.trim().toLowerCase(), keep = (n) => G.show[n.ref.type] && (!r.id || n.group === r.id) && !(G.only && n.ref.type === 'card' && was(n.ref) !== (G.only === 'was')) && (set().alone || n.deg) && (!f || name(n.ref).toLowerCase().includes(f));
    const cut = (nodes) => { const keys = new Set(nodes.map((n) => n.key)); return { nodes, lines: all.lines.filter((l) => keys.has(l.a) && keys.has(l.b)) }; };
    let g = cut(all.nodes.filter(keep));
    if (G.depth && g.nodes.some((n) => n.key === r.pick)) { const near = Layout.around(g.lines, r.pick, G.depth); g = cut(g.nodes.filter((n) => near.has(n.key))); }
    g.nodes.forEach((n) => { n.n = g.lines.filter((x) => x.a === n.key || x.b === n.key).length; }); return g;
  }
  const chosen = (g, r) => (r.pick && g.nodes.some((n) => n.key === r.pick) ? r.pick : null);

  // ---------- the page ----------
  // Filled is a source or a card, a ring is a term, a ring with a point in it a note.
  const mark = (type, r, badge = '') => (type === 'source' ? `<circle r="${r}"/>${badge && `<text class="bd" y="6" text-anchor="middle">${badge}</text>`}` : type === 'card' ? `<circle r="${r}"/>` : `<circle r="${r - 2}" class="ring"/>${type === 'note' ? `<circle r="${Math.max(2.5, r * 0.32)}"/>` : ''}`);
  const sign = (type) => `<svg class="gsign" viewBox="-12 -12 24 24" aria-hidden="true">${mark(type, type === 'source' ? 11 : type === 'card' ? 7 : 9)}</svg>`;
  const no = (ref) => (ref.type === 'card' ? glyph(C(ref.id).state) : ref.type === 'source' ? icon('doc') : ref.type === 'term' ? 'Aa' : icon('pen')), said = (n) => `${n.ref.type === 'card' ? w(was(n.ref) ? 'was1' : 'todo1') + ', ' : ''}${w('nCon', { n: n.n })}`;
  const kinds = () => `<div class="pills" role="group" aria-label="${w('kindsG')}">${KINDS.map(([k, l]) => pill(sign(k) + w(l), { act: 'g-kind', v: k }, G.show[k] ? 'on' : '', `aria-pressed="${G.show[k]}"`)).join('')}</div>`;
  const slide = (key, l, min, max) => `<label class="slide"><span class="b">${w(l)}</span><input type="range" min="${min}" max="${max}" step="0.05" value="${set()[key]}" data-input="gset" data-key="${key}"></label>`;
  const flag = (key, l) => pill(w(l), { act: 'g-flag', v: key }, set()[key] ? 'on' : '', `aria-pressed="${!!set()[key]}"`);
  const settings = (r) => `<div class="ph"><h2 tabindex="-1">${w('gSet')}</h2>${round('close', w('close'), { act: 'g-set' }, 'tilec')}</div>
    <h3>${w('gShow')}</h3>${field(w('gFind'), 'find', G.find)}${kinds()}<div class="pills">${flag('alone', 'gAlone')}</div>
    <h3>${w('gLook')}</h3><div class="pills">${flag('arrows', 'gArrows')}${pill(w('gPlay'), { act: 'g-play' })}</div>${slide('names', 'gNames', 0, 2)}${slide('size', 'gSize', 0.5, 1.6)}${slide('line', 'gLine', 0.5, 3)}
    <h3>${w('gForce')}</h3>${slide('center', 'gCenter', 0, 3)}${slide('repel', 'gRepel', 0, 4)}${slide('link', 'gPull', 0, 2)}${slide('distance', 'gDist', 0.5, 2.5)}<div class="pills">${pill(w('gReset'), { act: 'g-reset' })}</div>`;
  function side(g, r) {
    if (r.set) return settings(r); const key = chosen(g, r), n = g.nodes.find((x) => x.key === key), go = (x, sub) => row({ no: no(x.ref), text: en(name(x.ref)), sub, end: '', o: { act: 'g-pick', v: x.key }, cls: key && x.group ? M.course(x.group).k + ' soft' : '' });
    if (!n) return `<p class="note big">${w('gHint')}</p>${strips(g.nodes.filter((x) => x.ref.type === 'card' && !was(x.ref)).slice(0, 5).map((x) => go(x)), w('gTodoH'))}${strips(g.nodes.slice().sort((a, b) => b.n - a.n).slice(0, 6).map((x) => go(x, w('nCon', { n: x.n }))), w('gMost'))}`;
    const near = g.lines.filter((l) => l.a === key || l.b === key).map((l) => g.nodes.find((x) => x.key === (l.a === key ? l.b : l.a)));
    return `<div class="ph"><h2 tabindex="-1">${en(name(n.ref))}</h2>${round('close', w('close'), { act: 'g-pick', v: '' }, 'tilec')}</div><p class="note">${kindOf(n.ref)}, ${said(n)}</p><div class="acts">${pill(w('openT'), App.goItem(n.ref), 'on')}</div>
      <p class="b">${w('gDepth')}</p>${seg(w('gDepth'), 'g-depth', [0, 1, 2, 3].map((x) => [x, x ? w('gNear', { n: x }) : w('gAll')]), G.depth)}
      ${near.length ? `<div class="strips"><ol>${near.map((m) => go(m, m.ref.type === 'card' ? w(was(m.ref) ? 'was1' : 'todo1') : '')).join('')}</ol></div>` : ''}`;
  }
  const map = (g, r) => { const at = chosen(g, r), first = at || (g.nodes[0] || {}).key; return g.nodes.length ? `<svg data-map role="group" aria-label="${w('gName')}" style="--lw:${set().line}"><g data-world><g class="glines">${g.lines.map((l) => `<path data-a="${l.a}" data-b="${l.b}" class="${l.kind}"/>`).join('')}</g>${g.nodes.map((n) => `<g class="gp ${kOf(n)} ${n.ref.type} ${n.key === at ? 'at' : ''}" data-key="${n.key}" role="button" tabindex="${n.key === first ? 0 : -1}" aria-label="${esc(name(n.ref))}, ${kindOf(n.ref)}, ${said(n)}">${mark(n.ref.type, rad(n), esc(n.group ? M.course(n.group).badge : '·'))}<circle r="24" class="hit"/></g>`).join('')}</g><g data-labels aria-hidden="true">${g.nodes.map((n) => `<text data-l="${n.key}">${esc(short(name(n.ref), n.ref.type === 'source' ? 22 : 16))}</text>`).join('')}</g></svg>` : `<p class="note big gnone">${w('gNothing')}</p>`; };
  V.graph = (r) => {
    const g = net(r), all = D.cards.filter((c) => !r.id || c.courseId === r.id), n1 = M.reviewed(all), sizes = `<div class="gsize ${r.id ? M.course(r.id).k : ''}" role="group" aria-label="${w('was1')}">${[['was', 'gWas', n1, 'large'], ['todo', 'gTodo', all.length - n1, 'small']].map(([v, l, n, size]) => `<button data-act="g-only" data-v="${v}" aria-pressed="${G.only === v}"><i class="${size}"></i><span>${w(l, { n })}</span></button>`).join('')}</div>`;
    const which = D.courses.length > 1 ? seg(w('gCourse'), 'g-course', [['', w('gAll')], ...D.courses.map((x) => [x.id, esc(M.course(x.id).badge)])], r.id || '') : '';
    if (r.list) { const groups = [...D.courses.map((x) => x.id), ''].filter((c) => !r.id || c === r.id); return page('graph', `${top2(w('graph'), w('graphS'))}${which}${sizes}${kinds()}<div class="pills">${pill(w('asMap'), { act: 'g-list' })}</div>${groups.map((c) => strips(g.nodes.filter((n) => n.group === c).sort((a, b) => b.n - a.n).map((n) => App.nameRow(n.ref, said(n))), c ? en(M.course(c).name) : w('noCourse'))).join('')}`); }
    return `<header class="bar fade">${round('w', w('back'), { act: 'close' }, 'tilec')}<h1 class="b nm" data-shared tabindex="-1">${r.id ? en(M.course(r.id).name) : w('graph')}</h1>${round('list', w('asList'), { act: 'g-list' }, 'tilec')}${round('tune', w('gSet'), { act: 'g-set' }, 'tilec')}</header>
      <div class="gmap">${map(g, r)}</div><div class="gtop fade">${which}${sizes}</div>
      <div class="gside ${r.set || chosen(g, r) ? 'open' : ''}">${side(g, r)}</div>
      <div class="gkeys glass fade">${round('minus', w('zout'), { act: 'g-zoom', v: 0.7 }, 'quiet')}${round('fit', w('fitAll'), { act: 'g-fit' }, 'quiet')}${round('plus', w('zin'), { act: 'g-zoom', v: 1.4 }, 'quiet')}${Object.keys(held()).length ? pill(w('tidy'), { act: 'g-tidy' }) : ''}</div>`;
  };

  // ---------- the picture ----------
  // Only the picture is drawn anew: the field that is being typed in stays as it is.
  const redrawMap = () => { const l = App.top(), g = net(l.route); l.in.querySelector('.gmap').innerHTML = map(g, l.route); App.mounted.graph(l); };
  App.mounted.graph = (l) => {
    const r = l.route, svg = l.in.querySelector('[data-map]'); G.view = null; if (!svg || !svg.clientWidth) return;
    const g = net(r), world = svg.querySelector('[data-world]'), all = (s, k) => Object.fromEntries([...svg.querySelectorAll(s)].map((e) => [e.dataset[k], e])), gp = all('.gp', 'key'), names = all('[data-l]', 'l'), W1 = svg.clientWidth, H1 = svg.clientHeight;
    const lines = [...svg.querySelectorAll('.glines path')], wide = Object.fromEntries(Object.entries(names).map(([k, e]) => [k, e.getComputedTextLength()])), by = new Map(g.nodes.map((n) => [n.key, n])), nameAt = {};
    // The part of the picture that nothing lies on.
    const free = () => { const o = svg.getBoundingClientRect(), b = (s) => l.in.querySelector(s).getBoundingClientRect(), s = b('.gside'), top = b('.gtop').bottom - o.top + 8, over = s.width && s.left < o.right; if (document.documentElement.matches('[data-low][data-aside]')) { const left = b('.gtop').right - o.left + 8; return { left, right: Math.max(left + 120, over ? s.left - o.left - 8 : W1 - 8), top: 60, bottom: H1 - 8 }; } return { left: 8, right: over && innerWidth >= 600 ? s.left - o.left - 8 : W1 - 8, top, bottom: over && innerWidth < 600 ? Math.max(top + 120, s.top - o.top - 8) : b('.gkeys').top - o.top - 8 }; };
    // Points grow slower than the picture, so that far away they are still seen and near by they do not cover it.
    const grow = () => App.clamp(G.k ** 0.6, 0.5, 1.7);
    let born = null; // while the picture grows: how far each point has come, 0 to 1
    const from = {}, mid = g.nodes.reduce((s, n) => s.map((v, i) => v + G.at[n.key][i] / g.nodes.length), [0, 0]);
    const pos = (k) => { const p = born ? born(k) : 1, a = G.at[k], o = p === 1 ? a : from[k] ? G.at[from[k]] : mid; return p === 1 ? a : [o[0] + (a[0] - o[0]) * p, o[1] + (a[1] - o[1]) * p]; };
    function put() {
      const q = grow() / G.k, arrows = set().arrows; world.setAttribute('transform', `translate(${G.x} ${G.y}) scale(${G.k})`);
      lines.forEach((e) => {
        const a = pos(e.dataset.a), b = pos(e.dataset.b), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, end = arrows ? rad(by.get(e.dataset.b)) * q + 3 / G.k : 0, x = b[0] - ux * end, y = b[1] - uy * end, h = 9 / G.k;
        e.setAttribute('d', `M${a[0]} ${a[1]}L${x} ${y}${arrows ? `M${x - ux * h - uy * h * 0.55} ${y - uy * h + ux * h * 0.55}L${x} ${y}L${x - ux * h + uy * h * 0.55} ${y - uy * h - ux * h * 0.55}` : ''}`);
      });
      g.nodes.forEach((n) => { const [x, y] = pos(n.key); gp[n.key].setAttribute('transform', `translate(${x} ${y}) scale(${q})`); const o = nameAt[n.key]; if (o) { names[n.key].setAttribute('x', G.x + x * G.k + o[0]); names[n.key].setAttribute('y', G.y + y * G.k + o[1]); } });
    }
    // Which names have room. In between they travel with their points, so they do not jump from side to side.
    function label() {
      const s = grow(), lit = G.lit, near = lit ? Layout.around(g.lines, lit, 1) : null, b = free();
      const pts = g.nodes.map((n) => { const [x, y] = pos(n.key), r1 = rad(n) * s; return { key: n.key, x: G.x + x * G.k, y: G.y + y * G.k, r: r1, w: wide[n.key], n: n.deg, always: n.key === lit, may: near ? near.has(n.key) : r1 * set().names > 8.5 }; });
      const inside = pts.filter((p) => p.x > b.left && p.x < b.right && p.y > b.top && p.y < b.bottom), at = born ? {} : Layout.labels(inside.sort((p, o) => o.always - p.always || o.may - p.may || o.r - p.r || o.n - p.n).map((p) => (p.may || p.always ? p : { ...p, w: 1e6 })), 20, b);
      pts.forEach((p) => { const o = at[p.key], e = names[p.key]; e.classList.toggle('in', !!o); if (o) nameAt[p.key] = [o.x - p.x, o.y - p.y + 15]; });
    }
    // One point and what it leads to stand out, the rest steps back.
    function light(key) { G.lit = key && by.has(key) ? key : null; const near = G.lit ? Layout.around(g.lines, G.lit, 1) : null; svg.classList.toggle('picked', !!near); g.nodes.forEach((n) => gp[n.key].classList.toggle('near', !!near && near.has(n.key))); lines.forEach((e) => e.classList.toggle('on', !!near && (e.dataset.a === G.lit || e.dataset.b === G.lit))); label(); put(); }
    const draw = () => { label(); put(); };
    function whereAll() { const b = free(), p = g.nodes.map((n) => G.at[n.key]), lo = [0, 1].map((i) => Math.min(...p.map((q) => q[i])) - 44), hi = [0, 1].map((i) => Math.max(...p.map((q) => q[i])) + 44), k = Math.min(1.6, (b.right - b.left) / (hi[0] - lo[0]), (b.bottom - b.top) / (hi[1] - lo[1])); return { k, x: (b.left + b.right) / 2 - (k * (lo[0] + hi[0])) / 2, y: (b.top + b.bottom) / 2 - (k * (lo[1] + hi[1])) / 2 }; }
    // The picture travels to a new place instead of jumping there.
    function glide(to) {
      if (G.way) G.way.stop(); if (App.calm()) { Object.assign(G, to); return draw(); }
      const a = { k: G.k, x: G.x, y: G.y }; G.way = new App.Spring(0, (p) => { G.k = a.k * (to.k / a.k) ** p; const f = to.k === a.k ? p : (G.k - a.k) / (to.k - a.k); G.x = a.x + (to.x - a.x) * f; G.y = a.y + (to.y - a.y) * f; draw(); }, { k: 170, z: 0.95, eps: 0.002 }); G.way.to(1);
    }
    const zoom = (f, cx, cy) => { const k = App.clamp(G.k * f, 0.2, 4); return { k, x: cx - (cx - G.x) * (k / G.k), y: cy - (cy - G.y) * (k / G.k) }; };
    const see = () => { const p = r.pick && G.at[r.pick], b = free(); if (!p || !by.has(r.pick)) return; const x = G.x + p[0] * G.k, y = G.y + p[1] * G.k, dx = App.clamp(x, b.left + 60, b.right - 60) - x, dy = App.clamp(y, b.top + 40, b.bottom - 60) - y; if (dx || dy) glide({ k: G.k, x: G.x + dx, y: G.y + dy }); };

    // Every frame goes one step nearer to rest. While a finger holds a point it stays warm.
    let last = 0, owed = 0, count = 0;
    function frame(now) { G.raf = 0; if (!svg.isConnected || G.view !== me || !G.sim) return; owed = Math.min(50, owed + (last ? now - last : 16)); last = now; while (owed >= 16) { G.sim.step(G.grab ? 0.3 : 0); owed -= 16; } G.at = G.sim.at(); if ((count += 1) % 12 === 0) label(); put(); if (!G.sim.done || G.grab) G.raf = requestAnimationFrame(frame); else { last = 0; draw(); if (me.follow) { me.follow = false; me.fit(); } } }
    function warm(heat) {
      const { nodes, lines: l1 } = whole(); if (!G.sim || heat) { G.sim = Layout.sim(nodes, l1, { from: G.at, held: held(), forces: set(), turn: G.turn }); G.sim.heat = heat || 0.3; }
      if (App.calm()) { while (!G.sim.done) G.sim.step(); G.at = G.sim.at(); if (me.follow) { me.follow = false; return me.fit(); } return draw(); } if (!G.raf) { last = 0; G.raf = requestAnimationFrame(frame); }
    }
    // The points come one after another in the order in which they were added: a source, then what was made from it.
    function play() {
      const src = (x) => D.sources.find((s) => s.id === x) || {}, day = (ref) => { const x = Links.recordOf(D, ref); return ref.type === 'source' ? x.imported || '' : x.date || src((M.P((x.anchors || [])[0]) || {}).sourceId).imported || ''; }, kind = (n) => KINDS.findIndex((x) => x[0] === n.ref.type);
      const list = g.nodes.map((n) => ({ n, d: day(n.ref) })).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : kind(a.n) - kind(b.n))).map((x) => x.n), gap = Math.min(0.14, 6 / list.length), t0 = performance.now(), when = {}; let t = 0;
      list.forEach((n, i) => { when[n.key] = i * gap; const l1 = g.lines.find((x) => (x.a === n.key && x.b in when && x.b !== n.key) || (x.b === n.key && x.a in when && x.a !== n.key)); from[n.key] = l1 ? (l1.a === n.key ? l1.b : l1.a) : n.key; });
      const show = () => { list.forEach((n) => gp[n.key].classList.toggle('unborn', t < when[n.key])); lines.forEach((e) => e.classList.toggle('unborn', t < Math.max(when[e.dataset.a], when[e.dataset.b]))); };
      born = (k) => { const u = t - when[k]; return App.calm() || u > 1.4 ? 1 : u < 0 ? 0 : 1 - Math.exp(-7 * u) * (Math.cos(6 * u) + (7 / 6) * Math.sin(6 * u)); }; label();
      const next = (now) => { if (!svg.isConnected || G.view !== me) return; t = (now - t0) / 1000; show(); if (t > list.length * gap + 1.4) { born = null; Object.keys(from).forEach((k) => delete from[k]); return draw(); } put(); requestAnimationFrame(next); }; show(); put(); requestAnimationFrame(next);
    }
    const me = (G.view = { draw, warm, play, fit: () => glide(whereAll()), zoom: (f) => { const b = free(); glide(zoom(f, (b.left + b.right) / 2, (b.top + b.bottom) / 2)); } });
    if (G.sim && !G.sim.done) warm(); G.lit = null;
    const fresh = !G.k || G.w !== W1; if (fresh) Object.assign(G, whereAll()); G.w = W1; light(r.pick);
    // Seen for the first time, the points come out of the middle.
    const key = r.id || ''; if (l.shown !== key && !App.calm()) { const all1 = l.shown === undefined; l.shown = key; if (all1) { let p1 = 0; born = () => p1; new App.Spring(0.05, (p) => { p1 = p; if (p === 1) born = null; if (svg.isConnected && G.view === me) (p === 1 ? draw : put)(); }, { k: 110, z: 0.8, eps: 0.002 }).to(1); label(); put(); } }
    if (G.all) { G.all = false; if (!fresh) me.fit(); } else if (!fresh) see();

    const on = new Map(), at = (e) => { const b = svg.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }; let far = 0, grab = null; G.grab = null;
    svg.onpointerdown = (e) => { if (G.way) G.way.stop(); svg.setPointerCapture(e.pointerId); on.set(e.pointerId, at(e)); far = 0; const p = e.target.closest('.gp'); grab = on.size === 1 && p ? p.dataset.key : null; };
    svg.onpointermove = (e) => {
      const a = on.get(e.pointerId), b = at(e);
      if (!a) { if (e.pointerType !== 'mouse') return; const p = e.target.closest('.gp'), k = (p && p.dataset.key) || r.pick || null; if (k !== G.lit) light(k); return; }
      const dx = b[0] - a[0], dy = b[1] - a[1]; far += Math.hypot(dx, dy); on.set(e.pointerId, b);
      if (on.size === 2) { const o = [...on].find(([k]) => k !== e.pointerId)[1]; G.x += dx / 2; G.y += dy / 2; Object.assign(G, zoom(Math.hypot(b[0] - o[0], b[1] - o[1]) / Math.max(20, Math.hypot(a[0] - o[0], a[1] - o[1])), (b[0] + o[0]) / 2, (b[1] + o[1]) / 2)); grab = G.grab = null; return draw(); }
      if (far <= 6) return; if (!grab) { G.x += dx; G.y += dy; return put(); }
      const p = (held()[grab] = [(b[0] - G.x) / G.k, (b[1] - G.y) / G.k]); G.at[grab] = p; if (App.calm()) return put(); if (!G.grab) { G.grab = grab; light(grab); warm(0.3); } G.sim.hold(grab, p); if (!G.raf) warm();
    };
    svg.onpointerup = svg.onpointercancel = (e) => {
      on.delete(e.pointerId); const k = grab; grab = null; if (e.type === 'pointerup' && far <= 6) return choose(k || '');
      if (k && far > 6) { G.grab = null; if (App.calm()) warm(0.3); light(r.pick); App.keep(); const bar = l.in.querySelector('.gkeys'); if (!bar.querySelector('.pill')) bar.insertAdjacentHTML('beforeend', pill(w('tidy'), { act: 'g-tidy' })); } else label(), put();
    };
    svg.onpointerleave = () => { if (!on.size && G.lit !== (r.pick || null)) light(r.pick); };
    svg.onwheel = (e) => { e.preventDefault(); if (G.way) G.way.stop(); Object.assign(G, zoom(Math.exp(-e.deltaY / 500), ...at(e))); draw(); };
    svg.onkeydown = (e) => { const p = e.target.closest('.gp'), dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (e.key === '+' || e.key === '=') return me.zoom(1.4); if (e.key === '-') return me.zoom(0.7); if (!p) return; if (dir) { e.preventDefault(); e.stopPropagation(); const k = Layout.next(Object.fromEntries(g.nodes.map((n) => [n.key, G.at[n.key]])), p.dataset.key, dir); if (k) { p.tabIndex = -1; gp[k].tabIndex = 0; gp[k].focus(); } } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(p.dataset.key); } };
  };

  const top = () => App.top().route, choose = (k) => { const r = top(); if ((r.pick || '') === k && !r.set) return; if (k) r.set = false; r.pick = k || null; if (G.depth) { G.all = true; if (!k) G.depth = 0; } App.redraw(); };
  App.typed.graph = (el) => { if (el.dataset.f === 'find') { G.find = el.value; redrawMap(); } };
  App.typed.gset = (el) => { const { key } = el.dataset; set()[key] = +el.value; if (key in Layout.FORCES) { if (G.view) { G.view.follow = true; G.view.warm(0.4); } } else redrawMap(); };
  Object.assign(ACT, {
    'g-pick'(el) { choose(el.dataset.v); }, 'g-kind'(el) { G.show[el.dataset.v] = !G.show[el.dataset.v]; App.redraw(); }, 'g-only'(el) { G.only = G.only === el.dataset.v ? '' : el.dataset.v; App.redraw(); }, 'g-flag'(el) { set()[el.dataset.v] = !set()[el.dataset.v]; App.redraw(); },
    'g-course'(el) { const r = top(); r.id = el.dataset.v; r.pick = null; G.depth = 0; G.all = true; App.redraw(); }, 'g-depth'(el) { G.depth = +el.dataset.v; G.all = true; App.redraw(); }, 'g-list'() { const r = top(); r.list = !r.list; r.set = false; App.redraw(); }, 'g-set'() { const r = top(); r.set = !r.set; G.all = innerWidth < 1000; App.redraw(); },
    'g-fit'() { if (G.view) G.view.fit(); }, 'g-zoom'(el) { if (G.view) G.view.zoom(+el.dataset.v); }, 'g-tidy'() { D.graph.moved = {}; G.tidy = G.all = true; App.redraw(); }, 'g-play'() { if (innerWidth < 600) { top().set = false; App.redraw(); } if (G.view) G.view.play(); },
    'g-reset'() { D.graph.set = { ...DEFAULT }; G.find = ''; Object.keys(G.show).forEach((k) => { G.show[k] = true; }); G.tidy = G.all = true; App.redraw(); },
  });

})();
