/*
 * The arithmetic of the graph page (page-graph.js): where every point stands, which labels have room, which
 * points are near another one, and which one an arrow key goes to. Plain functions with no DOM access, like domain.js.
 *
 * Points that belong together are drawn together, all others push each other away, and every course
 * keeps to a part of its own. Nothing is random: the same data gives the same picture.
 */
(function () {
  const SPACE = 74;      // the least distance between two points
  const NEAR = 92;       // the length a connection wants
  const REACH = 230;     // how far the push of a point goes
  const PUSH = 1100, HOME = 0.05, COOLING = 0.025, REST = 0.01;
  // What the student can turn: each is a factor of the value above.
  const FORCES = { center: 1, repel: 1, link: 1, distance: 1 };

  /**
   * The picture as something that moves: every step takes it nearer to rest, and a point that is held pulls the
   * others along. nodes: [{ key, group }], links: [{ a, b }] with keys of nodes.
   * from: { key: [x, y] } of an earlier picture. With it the picture only adapts, so it stays the one
   * the student knows. held: the same for points the student has moved; they stay where they are.
   * turn: the picture lies on its side, for a window that is higher than wide.
   */
  function sim(nodes, links, { from = {}, held = {}, forces = {}, turn = false } = {}) {
    const f1 = { ...FORCES, ...forces }, near = NEAR * f1.distance, space = SPACE * Math.min(1, f1.distance);
    const n = nodes.length, index = new Map(nodes.map((x, i) => [x.key, i]));
    const x = new Float64Array(n), y = new Float64Array(n), vx = new Float64Array(n), vy = new Float64Array(n);
    const pairs = links.map((l) => [index.get(l.a), index.get(l.b)]).filter(([a, b]) => a !== undefined && b !== undefined && a !== b);
    const degree = new Float64Array(n), flip = ([a, b]) => (turn ? [b, a] : [a, b]);
    pairs.forEach(([a, b]) => { degree[a] += 1; degree[b] += 1; });

    const groups = [...new Set(nodes.map((p) => p.group))], size = groups.map(() => 0);
    const ring = groups.length > 1 ? SPACE * 0.5 * Math.sqrt(n) : 0;
    const centre = groups.map((_, i) => { const w = (i / groups.length) * 2 * Math.PI - Math.PI / 2; return flip([Math.cos(w) * ring, Math.sin(w) * ring]); });
    const home = nodes.map((p) => centre[groups.indexOf(p.group)]);
    const still = nodes.map((p) => held[p.key] || null);
    nodes.forEach((p, i) => {
      const g = groups.indexOf(p.group), k = (size[g] += 1), w = k * 2.39996, r = SPACE * 0.6 * Math.sqrt(k), out = (d) => flip([Math.cos(w) * d, Math.sin(w) * d]);
      // A point that is new in a known picture starts beside one it is connected to.
      const pair = !from[p.key] && pairs.find(([a, b]) => (a === i && from[nodes[b].key]) || (b === i && from[nodes[a].key]));
      const beside = pair && from[nodes[pair[0] === i ? pair[1] : pair[0]].key], o = out(beside ? NEAR : r), c = beside || home[i];
      [x[i], y[i]] = still[i] || from[p.key] || [c[0] + o[0], c[1] + o[1]];
    });

    const me = {
      heat: nodes.filter((p) => from[p.key]).length > n / 2 ? 0.15 : 1, rest: 0,
      get done() { return me.heat <= REST; },
      // The longest way a point went in this step is in rest. warm: how warm it is kept, while a finger holds a point.
      step(warm = 0) {
        const heat = me.heat;
        for (const [a, b] of pairs) {
          const dx = x[b] - x[a] || 0.1, dy = y[b] - y[a] || 0.1, d = Math.hypot(dx, dy);
          const f = ((d - near) / d) * heat * f1.link / Math.max(1, Math.min(degree[a], degree[b])), share = degree[a] / (degree[a] + degree[b]);
          vx[a] += dx * f * (1 - share); vy[a] += dy * f * (1 - share);
          vx[b] -= dx * f * share; vy[b] -= dy * f * share;
        }
        for (let a = 0; a < n; a++) {
          for (let b = a + 1; b < n; b++) {
            const dx = x[b] - x[a] || 0.1, dy = y[b] - y[a] || 0.1, d2 = dx * dx + dy * dy;
            if (d2 > REACH * REACH) continue;
            let f = PUSH * f1.repel * heat * (1 / d2 - 1 / (REACH * REACH));
            if (d2 < space * space) { const d = Math.sqrt(d2); f += ((space - d) / d) * 0.35; }
            vx[a] -= dx * f; vy[a] -= dy * f; vx[b] += dx * f; vy[b] += dy * f;
          }
          vx[a] += (home[a][0] - x[a]) * HOME * f1.center * heat; vy[a] += (home[a][1] - y[a]) * HOME * f1.center * heat;
        }
        me.rest = 0;
        for (let i = 0; i < n; i++) {
          if (still[i]) { vx[i] = vy[i] = 0; [x[i], y[i]] = still[i]; continue; }
          vx[i] *= 0.55; vy[i] *= 0.55; x[i] += vx[i]; y[i] += vy[i];
          me.rest = Math.max(me.rest, Math.hypot(vx[i], vy[i]));
        }
        me.heat = Math.max(warm, heat * (1 - COOLING));
      },
      hold(key, p) { still[index.get(key)] = p; },
      at: () => Object.fromEntries(nodes.map((p, i) => [p.key, [Math.round(x[i] * 10) / 10, Math.round(y[i] * 10) / 10]])),
    };
    return me;
  }
  // The same picture at rest: { at: { key: [x, y] }, steps, rest }.
  function place(nodes, links, options) {
    const s = sim(nodes, links, options); let steps = 0;
    for (; !s.done; steps += 1) s.step();
    return { at: s.at(), steps, rest: s.rest };
  }

  // The keys of all points that are at most depth connections away from key, itself among them.
  function around(links, key, depth) {
    const out = new Set([key]);
    for (let i = 0; i < depth; i++) { const edge = new Set(out); links.forEach((l) => { if (edge.has(l.a)) out.add(l.b); if (edge.has(l.b)) out.add(l.a); }); }
    return out;
  }

  /**
   * Which labels can be drawn without lying over another label or a point, and on which side.
   * points: [{ key, x, y, r, w, always }] in px on the screen, in the order in which they may choose;
   * w is the width of the label, h the height of all. Returns { key: { x, y } }, the label's left top.
   * The edges are those of the picture.
   * A label that is wanted always (the chosen point) gets its place first, whatever is there.
   */
  function labels(points, h, { left, right, top, bottom }) {
    const taken = [], out = {};
    const free = (b) => !taken.some((o) => b.x < o.r && b.r > o.x && b.y < o.b && b.b > o.y) &&
      !points.some((p) => p.key !== b.key && b.x < p.x + p.r && b.r > p.x - p.r && b.y < p.y + p.r && b.b > p.y - p.r);
    [...points.filter((p) => p.always), ...points.filter((p) => !p.always)].forEach((p) => {
      const inside = (x) => Math.max(left, Math.min(x, right - p.w)), low = p.y - h / 2;
      const places = [[inside(p.x - p.w / 2), p.y + p.r + 2], [p.x + p.r + 4, low], [p.x - p.r - 4 - p.w, low], [inside(p.x - p.w / 2), p.y - p.r - 2 - h]]
        .map(([x, y]) => ({ key: p.key, x, y, r: x + p.w, b: y + h }));
      const at = places.find((b) => b.x >= left && b.r <= right && b.y >= top && b.b <= bottom && free(b)) || (p.always && places[0]);
      if (at) { taken.push(at); out[p.key] = { x: at.x, y: at.y }; }
    });
    return out;
  }

  // The nearest point in the direction of an arrow key. A point off to the side counts as farther away.
  function next(at, key, [dx, dy]) {
    const [x0, y0] = at[key];
    let best = null, least = Infinity;
    Object.entries(at).forEach(([k, [x, y]]) => {
      const ahead = (x - x0) * dx + (y - y0) * dy, aside = Math.abs((x - x0) * dy) + Math.abs((y - y0) * dx);
      if (k !== key && ahead > 0 && ahead + aside * 2 < least) { best = k; least = ahead + aside * 2; }
    });
    return best;
  }

  window.Layout = { sim, place, around, labels, next, SPACE, FORCES };
})();
