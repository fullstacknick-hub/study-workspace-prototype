/*
 * Motion engine (D1, MOTION CONTRACT). Plain WAAPI, no View Transitions.
 *
 * app.js calls Motion.before(ctx) right before it replaces a layer's DOM and
 * Motion.after(ctx) right after; ctx = { layer: 'app'|'overlay'|'snack', nav, root, harness, first }.
 * - before() remembers every [data-mk] element of the layers being replaced (key, data-mv,
 *   the node itself) and every [data-morph] element's look (rect, radii, colours).
 * - after() diffs: new keys enter (data-m picks how), changed data-mv pulses, keys that left
 *   #overlay or #snackhost leave as ghosts, and [data-morph] keys FLIP from their old look.
 * - forward/back/through navigation moves the whole screen instead (shared axis X or fade
 *   through); per-element enters inside the new screen are skipped then.
 *
 * Ghosts are the old, detached nodes moved into #ghosts (renders never clear it), inert and
 * placed at their old rect, so an exit survives any number of renders that follow it. The
 * old ancestors come along as display:contents shells, so descendant selectors and inherited
 * custom properties still style them.
 *
 * Interruptions continue rather than restart: a render in the middle of a route entrance
 * hands the running animation to the replacement .main; a key that returns while its ghost
 * is leaving re-enters from about where the ghost was; a collapse that a render cuts off is
 * put back and finishes from its current height; FLIPs measure layout, never the frame of
 * another running transform.
 *
 * Nothing here moves focus (app.js owns it), and nothing here may break a render: before()
 * and after() catch everything and warn once.
 */
(function () {
  'use strict';
  const STD = 'cubic-bezier(.2, 0, 0, 1)';
  const EMPH_DEC = 'cubic-bezier(.05, .7, .1, 1)';
  const EMPH_ACC = 'cubic-bezier(.3, 0, .8, .15)';
  const FAST_OUT = 'cubic-bezier(.4, 0, 1, 1)';
  const SCOPES = { app: ['#appbody', '#overlay'], overlay: ['#overlay'], snack: ['#snackhost'] };
  // Absolutely placed things inside #appbody that leave as ghosts too (FAB menu, its scrim,
  // the reader's supporting pane); every other #appbody element that disappears just goes.
  const GHOSTY_APP = new Set(['menu', 'scrim', 'side', 'ind']);
  const SCROLLERS = '.scroll, .rs, .sbody, .pbody, .dialog, .menu, .tabs, .optrow, .switcher';
  const STRIP = ['id', 'data-mk', 'data-morph', 'data-keep-scroll', 'data-act', 'data-input', 'data-change'];

  let warned = false;
  const warn = (where, e) => { if (!warned) { warned = true; console.warn('Motion.' + where + ' failed', e); } };
  const screenEl = () => document.getElementById('screen');
  const reduced = (root) => !!(root && root.classList.contains('rm'));
  const clock = () => (document.timeline && document.timeline.currentTime) || performance.now();
  const trace = [];
  const log = (s) => { trace.push(s); if (trace.length > 60) trace.shift(); };

  // ---------- tokens (read from #screen, so .va/.vb and theme switches apply) ----------
  const okEase = new Map();
  function easeOk(v) {
    if (!v) return false;
    if (!okEase.has(v)) { let ok = true; try { document.createElement('div').animate(null, { duration: 1, easing: v }); } catch { ok = false; } okEase.set(v, ok); }
    return okEase.get(v);
  }
  let T = null;
  function tokens(root) {
    const cs = getComputedStyle(root);
    const ms = (n, d) => { const v = parseFloat(cs.getPropertyValue(n)); return isFinite(v) && v > 0 ? v : d; };
    const ez = (n, d) => { const v = cs.getPropertyValue(n).trim(); return easeOk(v) ? v : d; };
    T = {
      spFast: [ms('--m-sp-fast-d', 160), ez('--m-sp-fast', STD)],
      sp: [ms('--m-sp-d', 220), ez('--m-sp', STD)],
      spSlow: [ms('--m-sp-slow-d', 340), ez('--m-sp-slow', STD)],
      // The spatial duration on a curve that never overshoots: for things anchored to a screen
      // edge (a bottom sheet), where an overshoot would lift them off the edge and show a gap.
      spEdge: [ms('--m-sp-d', 220), ez('--m-spring-d100', STD)],
      fxFast: [ms('--m-fx-fast-d', 140), ez('--m-fx-fast', STD)],
      fx: [ms('--m-fx-d', 220), ez('--m-fx', STD)],
      fxSlow: [ms('--m-fx-slow-d', 300), ez('--m-fx-slow', STD)],
      exit: [ms('--m-exit-d', 200), ez('--m-exit', EMPH_ACC)],
      exitFx: [ms('--m-exit-fx-d', 150), ez('--m-exit', EMPH_ACC)],
      emphDec: ez('--m-ease-emph-dec', EMPH_DEC),
      slide: ms('--m-slide', 30),
      primary: cs.getPropertyValue('--primary').trim() || 'currentColor',
    };
    return T;
  }
  const RM_IN = [150, 'linear'];

  // ---------- geometry (unscaled px relative to #screen; the frame is scaled to fit) ----------
  const kOf = (root) => (root.getBoundingClientRect().width / root.offsetWidth) || 1;
  function box(el, root) {
    const sr = root.getBoundingClientRect(), k = kOf(root), r = el.getBoundingClientRect();
    return { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k };
  }
  // Layout position: offsets ignore transforms, so an element caught mid-animation is placed
  // where it rests and its current transform is carried over separately. Offsets also ignore
  // scrolling, so the scroll of every ancestor in between is taken off (an element inside a
  // scrolled sheet body is where it shows, not where it would be unscrolled).
  function layoutPos(el, root) {
    let x = 0, y = 0, e = el;
    while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    if (e !== root) { const b = box(el, root); return { x: b.x, y: b.y }; }
    for (let a = el.parentElement; a && a !== root; a = a.parentElement) { x -= a.scrollLeft; y -= a.scrollTop; }
    return { x, y };
  }
  // The box an element has at rest: free of its own and its ancestors' running transforms
  // (a route's scale, a sheet sliding in, its own pop), so two looks measured at different
  // moments of an animation compare as layout, not as frames.
  const restBox = (el, root) => { const p = layoutPos(el, root); return { x: p.x, y: p.y, w: el.offsetWidth, h: el.offsetHeight }; };
  // The nearest scroll container (or clipping toolbar) between el and #screen
  const clipOf = (el, root, sel = SCROLLERS) => { const c = el.parentElement && el.parentElement.closest(sel); return c && root.contains(c) && c !== root ? c : null; };
  // Stacking level inside #screen: the outermost positioned ancestor with a z-index.
  function zOf(el, root) {
    let z = 'auto';
    for (let e = el; e && e !== root; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.position !== 'static' && cs.zIndex !== 'auto') z = cs.zIndex;
    }
    return z;
  }
  const scrollList = (el) => [el, ...el.querySelectorAll(SCROLLERS)].filter((n) => n.scrollTop || n.scrollLeft).map((n) => [n, n.scrollTop, n.scrollLeft]);
  // A leaving element's geometry for its ghost. Inside a scroll container (a block in a sheet
  // body or a dialog), the ghost is a window the size of that container with the element
  // inside it at its scrolled place, so the exit is clipped where the element was.
  function geom(el, root) {
    const cs = getComputedStyle(el), p = layoutPos(el, root);
    const chain = [];
    for (let a = el.parentElement; a && a !== root; a = a.parentElement) chain.unshift(a);
    const g = { x: p.x, y: p.y, w: el.offsetWidth, h: el.offsetHeight, z: zOf(el, root), tf: cs.transform, op: cs.opacity, chain, scrolls: scrollList(el) };
    const sc = clipOf(el, root);
    if (sc) {
      const v = restBox(sc, root);
      g.inner = { x: p.x - v.x, y: p.y - v.y, w: g.w, h: g.h };
      Object.assign(g, { x: v.x, y: v.y, w: v.w, h: v.h });
    }
    return g;
  }
  const R4 = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'];
  // Where an element shows for a FLIP: its rest box plus its own running translation (a morph
  // or glide caught mid-flight continues from where it is), but never an ancestor's transform
  // or its own scale (a route's scale(.92), a pop): those are frames of another animation.
  function flipBox(el, root) {
    const b = restBox(el, root);
    try {
      const t = getComputedStyle(el).transform;
      if (t && t !== 'none') {
        const m = new DOMMatrixReadOnly(t);
        if (Math.abs(m.a - 1) < 1e-3 && Math.abs(m.d - 1) < 1e-3 && Math.abs(m.b) < 1e-3 && Math.abs(m.c) < 1e-3) { b.x += m.e; b.y += m.f; }
      }
      // a morph caught mid-move carries its offset on the `translate` property
      const tr = getComputedStyle(el).translate;
      if (tr && tr !== 'none') { const [tx, ty] = tr.split(' ').map((v) => parseFloat(v) || 0); b.x += tx || 0; b.y += ty || 0; }
    } catch { /* unparsable: rest box */ }
    return b;
  }
  // A morph's look. Radii are capped at half the box, so 999px never reaches an interpolation.
  function look(el, root) {
    const cs = getComputedStyle(el), b = flipBox(el, root);
    const cap = Math.min(b.w, b.h) / 2;
    const lbl = el.querySelector(':scope > .flbl'), icon = el.querySelector(':scope > .ic');
    return {
      b, r: R4.map((p) => Math.min(parseFloat(cs[p]) || 0, cap)), bg: cs.backgroundColor, color: cs.color, abs: cs.position === 'absolute' || cs.position === 'fixed',
      pl: cs.paddingLeft, lbl: lbl ? Number(getComputedStyle(lbl).opacity) : null, icon: icon ? icon.textContent : null,
    };
  }
  // An in-place fade-through panel's geometry for its exit: the old panel, clipped to the part
  // its scroll container showed (offsets alone would ignore the scroll position).
  // The panel's own scroll (a pane body or sheet body that is itself the scroller) comes along.
  function visGeom(el, root) {
    const sc = clipOf(el, root);
    const v = restBox(sc || el.parentElement || el, root), b = layoutPos(el, root), cs = getComputedStyle(el);
    const chain = [];
    for (let a = el.parentElement; a && a !== root; a = a.parentElement) chain.unshift(a);
    return { x: v.x, y: v.y, w: v.w, h: v.h, z: zOf(el, root), tf: 'none', op: cs.opacity, chain, scrolls: scrollList(el), inner: { x: b.x - v.x, y: b.y - v.y, w: el.offsetWidth, h: el.offsetHeight } };
  }
  // Where a revealed block sat, so a later render that removes it can put it back in flow and
  // collapse it: its parent (by child-index path and look) and its index there, or the
  // element before it (by id, data-mk or data-pid) when the parent itself was rebuilt.
  const sigOf = (el) => el.tagName + '.' + el.className;
  const keyOf = (el) => (el && (el.id ? '#' + CSS.escape(el.id) : el.dataset.mk ? `[data-mk="${CSS.escape(el.dataset.mk)}"]` : el.dataset.pid ? `[data-pid="${CSS.escape(el.dataset.pid)}"]:not([data-zh])` : null)) || null;
  function collapseInfo(el, scope) {
    const sc = el.parentElement && el.parentElement.closest(SCROLLERS);
    const path = [];
    let p = el.parentElement;
    for (let a = p; a && a !== scope; a = a.parentElement) path.unshift([...a.parentElement.children].indexOf(a));
    const cs = getComputedStyle(el);
    return {
      path, psig: sigOf(p), idx: [...p.children].indexOf(el), prev: keyOf(el.previousElementSibling), st: sc ? sc.scrollTop : null,
      h: el.offsetHeight, pt: cs.paddingTop, pb: cs.paddingBottom, mt: cs.marginTop, mb: cs.marginBottom,
    };
  }

  // ---------- playing ----------
  // Every animation this file starts is finite and remembered per element, so it can be
  // cancelled before another starts, and resumed on the replacement node after a render.
  const mine = new WeakMap(); // el -> Animation[]
  const runs = new WeakMap(); // el -> { type, t0, dur }: a running entrance, for resume
  // Morphs keep their own list: an entrance that resumes on the same element (a selection
  // toolbar moved while it pops in) must not cancel the glide, nor the glide the entrance.
  const morphing = new WeakMap();
  function play(el, kf, [d, e], extra, store = mine) {
    const a = el.animate(kf, Object.assign({ duration: d, easing: e, fill: 'backwards' }, extra || {}));
    const list = (store.get(el) || []).filter((x) => x.playState !== 'finished' && x.playState !== 'idle');
    list.push(a); store.set(el, list);
    return a;
  }
  function stop(el, store = mine) {
    (store.get(el) || []).forEach((a) => { try { if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.cancel(); } catch { /* gone */ } });
    store.delete(el);
  }
  const done = (list, fn) => Promise.allSettled(list.map((a) => a.finished)).then(fn);

  // Transform origin from data-origin ("bottom right", "top center"...)
  const originOf = (el, d = 'center') => (el.dataset.origin || d);
  function visibleOrigin(el, root) {
    const b = box(el, root);
    const sc = el.parentElement && el.parentElement.closest(SCROLLERS);
    const v = sc ? box(sc, root) : { y: 0, h: root.offsetHeight };
    const top = Math.max(b.y, v.y), bot = Math.min(b.y + b.h, v.y + v.h);
    return bot > top ? `50% ${Math.round((top + bot) / 2 - b.y)}px` : '50% 0';
  }

  // Entrances. opt.t0 = ms already elapsed (resume after a re-render); opt.frac = fraction
  // already played (a key that returns while its exit runs re-enters from about where its ghost
  // was, instead of blinking to nothing); opt.delay = wait first (a snackbar waits for the one
  // it replaces to leave).
  function enter(el, type, root, opt = {}) {
    stop(el);
    let t0 = opt.t0 || 0;
    const d0 = opt.delay || 0;
    const cs = getComputedStyle(el);
    const tf = cs.transform === 'none' ? 'none' : cs.transform, op = cs.opacity;
    const list = [];
    const endOf = () => Math.max(0, ...list.map((a) => a.effect.getComputedTiming().endTime));
    // frac seeks every animation to the same progress of its own run, past its own delay, so
    // staggered parts (FAB menu items) come back level, as their ghost showed them.
    const seek = () => {
      if (opt.frac > 0) {
        const f = Math.min(opt.frac, 0.95);
        list.forEach((a) => { const tm = a.effect.getTiming(); a.currentTime = (tm.delay || 0) + f * tm.duration; });
        t0 = Math.round(f * endOf());
      } else if (t0) list.forEach((a) => { a.currentTime = t0; });
    };
    let start = clock();
    const remember = () => { start = clock() - t0; runs.set(el, { type, t0: start, end: endOf() }); };
    if (reduced(root)) {
      list.push(play(el, [{ opacity: 0 }, { opacity: op }], RM_IN, { delay: d0 }));
      seek(); remember(); log('enter-rm ' + (el.dataset.mk || type));
      return list;
    }
    const fade = (tok = T.fx, delay = 0) => list.push(play(el, [{ opacity: 0 }, { opacity: op }], tok, { delay: delay + d0 }));
    const move = (from, tok = T.sp, delay = 0) => list.push(play(el, [{ transform: from }, { transform: tf }], tok, { delay: delay + d0 }));
    switch (type) {
      case 'pop': el.style.transformOrigin = originOf(el); move('scale(.85)', T.spFast); fade(T.fxFast); break;
      case 'fade': fade(); break;
      case 'scrim': fade(T.fx); break;
      case 'through': {
        // Fade through: the new content scales up from 92 % about the part on screen. Reading
        // columns only fade, so the text never drifts under the scroll anchor.
        const delay = opt.after ? 90 : 0;
        const spec = [210, T.emphDec];
        list.push(play(el, [{ opacity: 0 }, { opacity: op }], spec, { delay }));
        if (!el.closest('.rs')) { el.style.transformOrigin = visibleOrigin(el, root); list.push(play(el, [{ transform: 'scale(.92)' }, { transform: tf }], spec, { delay })); }
        break;
      }
      // Anchored to the bottom edge: spatial timing, but no overshoot (Variant B's spring would
      // lift it off the edge and show what is under it)
      case 'sheet': move('translateY(100%)', T.spEdge); break;
      case 'dialog': el.style.transformOrigin = originOf(el); move('scale(.8)', T.sp); fade(T.fx); break;
      case 'menu':
        if (el.classList.contains('fabmenu')) {
          // FAB menu: items rise into place one after another, nearest the FAB first
          el.querySelectorAll('.fmi').forEach((it) => {
            const i = parseFloat(getComputedStyle(it).getPropertyValue('--i')) || 0;
            it.style.transformOrigin = 'right center';
            list.push(play(it, [{ transform: 'translateY(12px) scale(.8)' }, { transform: 'none' }], T.spFast, { delay: i * 30 }));
            list.push(play(it, [{ opacity: 0 }, { opacity: 1 }], T.fxFast, { delay: i * 30 }));
          });
        } else { el.style.transformOrigin = originOf(el, 'top right'); move('scale(.92, .6)', T.sp); fade(T.fxFast); }
        break;
      case 'side': move('translateX(24px)', T.sp); fade(T.fx); break;
      // Navigation indicator: grows out sideways from the icon's centre (M3 bar and rail)
      case 'ind': el.style.transformOrigin = 'center'; move('scaleX(.4)', T.spFast); fade(T.fxFast); break;
      case 'snack': move('translateY(8px)', T.sp); fade(T.fx); break;
      case 'reveal': list.push(...reveal(el, opt.h, root, opt.back)); break;
      default: move('translateY(16px)', T.sp); fade(T.fx); // up
    }
    seek(); remember();
    log((t0 ? 'resume ' : 'enter ') + type + ' ' + (el.dataset.mk || ''));
    return list;
  }

  // A block clipped for a reveal or collapse is its own formatting context, so at height 0 it
  // still keeps the margins of the blocks around it apart (a + b instead of max(a, b)). Its
  // bottom margin runs to minus the overlap instead, so the gap at height 0 is what it is
  // without the block, and nothing jumps when it is inserted or removed.
  function zeroGap(el) {
    const p = el.parentElement, a = el.previousElementSibling, b = el.nextElementSibling;
    if (!p || !a || !b || !/^(block|flow-root|list-item)$/.test(getComputedStyle(p).display)) return 0;
    const mb = parseFloat(getComputedStyle(a).marginBottom) || 0, mt = parseFloat(getComputedStyle(b).marginTop) || 0;
    return mb > 0 && mt > 0 ? -Math.min(mb, mt) : 0;
  }
  // Margins that a sibling has only because the block is there (or is not): a "* + *" gap moves
  // to the next block when the first one leaves, or the row gap of a grid list. Read with the
  // block taken out for a moment; returns [sibling, property, with block, without block].
  function sibShift(el) {
    const p = el.parentElement, a = el.previousElementSibling, b = el.nextElementSibling;
    if (!p || (!a && !b)) return [];
    const read = () => [a ? getComputedStyle(a).marginBottom : null, b ? getComputedStyle(b).marginTop : null];
    const withEl = read(), next = el.nextSibling;
    // Out of the tree the content is shorter and the browser clamps every scroll position
    // above it at once: they are put back after.
    const scrolls = [];
    for (let s = p; s; s = s.parentElement) if (s.scrollTop || s.scrollLeft) scrolls.push([s, s.scrollTop, s.scrollLeft]);
    p.removeChild(el);
    const without = read();
    p.insertBefore(el, next);
    scrolls.forEach(([s, t, l]) => { s.scrollTop = t; s.scrollLeft = l; });
    const out = [];
    if (a && Math.abs(parseFloat(withEl[0]) - parseFloat(without[0])) > 0.5) out.push([a, 'marginBottom', withEl[0], without[0]]);
    if (b && Math.abs(parseFloat(withEl[1]) - parseFloat(without[1])) > 0.5) out.push([b, 'marginTop', withEl[1], without[1]]);
    return out;
  }
  const ZERO = { height: '0px', minHeight: '0px', paddingTop: '0px', paddingBottom: '0px', borderTopWidth: '0px', borderBottomWidth: '0px', borderTopStyle: 'none', borderBottomStyle: 'none', marginTop: '0px' };
  // (Border styles go too: Chrome rounds any non-zero border width up to a device pixel.)
  // In-flow expansion: height, padding and margins grow from 0 with a fade; clipped while it runs.
  // h was measured before any animation started this pass (see after()).
  // back: a collapse of the same block that was still running, to grow back from where it was.
  function reveal(el, m, root, back) {
    if (!m || !m.h) return [];
    el.style.overflow = 'hidden';
    const c = back && back.coll;
    const from = c ? { height: c.h + 'px', minHeight: '0px', paddingTop: c.pt, paddingBottom: c.pb, marginTop: c.mt, marginBottom: c.mb }
      : Object.assign({}, ZERO, { marginBottom: zeroGap(el) + 'px' });
    const to = { height: m.h + 'px', minHeight: '0px', paddingTop: m.pt, paddingBottom: m.pb, marginTop: m.mt, marginBottom: m.mb };
    const shifts = c ? [] : sibShift(el);
    const a = play(el, [from, to], T.sp);
    const f = play(el, [{ opacity: c ? back.cop : 0 }, { opacity: 1 }], T.fxSlow, { delay: c ? 0 : 40 });
    // returned with the rest, so a resume or re-entry seeks the sibling's shift too
    const sh = shifts.map(([s, prop, withEl, without]) => play(s, [{ [prop]: without }, { [prop]: withEl }], T.sp, null, morphing));
    done([a, f], () => { el.style.overflow = ''; });
    return [a, f, ...sh];
  }
  // After the reveals of one render, scroll just enough that what was revealed is on screen (a
  // judged result under the answer would otherwise grow below the fold). All blocks revealed
  // together are brought in as one, never past the top of the focused one (or the first), so a
  // later block cannot push the result the student is reading off the top. Waits for the
  // growth: a smooth scroll started earlier is clamped to the old, shorter scroll range.
  // Reduced motion jumps instead of gliding, but still scrolls.
  function showReveals(els, root) {
    const k = kOf(root), by = new Map();
    els.forEach((el) => {
      if (!el.isConnected || (el.dataset.mk || '').startsWith('zh:')) return; // reading: never move the text under the eye
      const sc = el.parentElement && el.parentElement.closest('.scroll, .sbody, .pbody');
      if (sc) (by.get(sc) || by.set(sc, []).get(sc)).push(el);
    });
    const focused = document.activeElement;
    by.forEach((list, sc) => {
      const s = sc.getBoundingClientRect();
      const rs = list.map((el) => el.getBoundingClientRect());
      const lead = list.findIndex((el) => el === focused || el.contains(focused));
      const top = (rs[lead >= 0 ? lead : 0].top - s.top) / k;
      const below = (Math.max(...rs.map((r) => r.bottom)) - s.bottom) / k + 16;
      if (below > 0 && top > 0) sc.scrollBy({ top: Math.min(below, top - 16), behavior: reduced(root) ? 'auto' : 'smooth' });
    });
  }

  // A value changed in place (mastery chip, counts, claim status): a short pulse and a colour flash.
  // Something that paints its own fill (a badge) keeps its text colour: primary on the error red
  // would make the number vanish. Placed or small things pulse about their centre, rows and
  // blocks about their leading edge.
  const clear = (c) => !c || c === 'transparent' || /^rgba\(.*,\s*0\)$/.test(c);
  function change(el, root) {
    if (reduced(root)) return;
    stop(el);
    const cs = getComputedStyle(el);
    const inline = cs.display === 'inline';
    if (!inline) {
      const lead = /^(block|flex|grid|flow-root|list-item)$/.test(cs.display) && cs.position !== 'absolute' && cs.position !== 'fixed' && el.offsetWidth >= 48;
      el.style.transformOrigin = lead ? '0 50%' : 'center';
      play(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.35 }, { transform: 'scale(1)' }], [Math.max(T.spFast[0] * 1.4, 280), STD]);
    }
    if (clear(cs.backgroundColor)) play(el, [{ color: T.primary }, { color: T.primary, offset: 0.3 }, { color: cs.color }], T.fxSlow);
    log('change ' + el.dataset.mk);
  }

  // FLIP between two looks of the same data-morph key. Absolutely placed elements (FAB,
  // indicators, selection toolbar) also move and resize, animating width and height so the
  // content is never stretched; in-flow ones (connected buttons) only change shape and colour,
  // because their position shifts with the layout around them.
  function morph(el, o, n, root) {
    stop(el, morphing);
    const list = [];
    const moved = n.abs && (Math.abs(o.b.x - n.b.x) > 0.5 || Math.abs(o.b.y - n.b.y) > 0.5 || Math.abs(o.b.w - n.b.w) > 0.5 || Math.abs(o.b.h - n.b.h) > 0.5);
    const rDiff = o.r.some((r, i) => Math.abs(r - n.r[i]) > 0.5);
    const radii = (r) => Object.fromEntries(R4.map((p, i) => [p, r[i] + 'px']));
    if (moved) {
      // Where the element lands with its old size (anchoring decides: right/bottom for the FAB)
      const sw = el.style.width, sh = el.style.height;
      const smw = el.style.minWidth, smh = el.style.minHeight;
      el.style.width = o.b.w + 'px'; el.style.height = o.b.h + 'px'; el.style.minWidth = el.style.minHeight = '0px';
      const m = restBox(el, root);
      el.style.width = sw; el.style.height = sh; el.style.minWidth = smw; el.style.minHeight = smh;
      // The leading padding morphs too, so content pinned to the leading edge (the FAB icon)
      // glides with the box instead of jumping to its new inset.
      // The move runs on the separate `translate` property, which applies outside `transform`:
      // an entrance the element resumes (a toolbar still popping in) keeps its scale, and the
      // scale does not shorten the move. Min sizes are lifted so the old size is the real one
      // (Variant B's extended FAB has a min-width).
      const from = Object.assign({ width: o.b.w + 'px', height: o.b.h + 'px', minWidth: '0px', minHeight: '0px', paddingLeft: o.pl }, radii(o.r));
      const to = Object.assign({ width: n.b.w + 'px', height: n.b.h + 'px', minWidth: '0px', minHeight: '0px', paddingLeft: n.pl }, radii(n.r));
      list.push(play(el, [from, to], T.spFast, null, morphing));
      list.push(play(el, [{ translate: `${o.b.x - m.x}px ${o.b.y - m.y}px` }, { translate: '0px 0px' }], T.spFast, null, morphing));
    } else if (rDiff) list.push(play(el, [radii(o.r), radii(n.r)], T.spFast, null, morphing));
    if (o.bg !== n.bg || o.color !== n.color) list.push(play(el, [{ backgroundColor: o.bg, color: o.color }, { backgroundColor: n.bg, color: n.color }], T.fx, null, morphing));
    // Extended FAB <-> close button: the label fades while the box clips it (out fast, back in
    // a beat later), and the new glyph turns in, so nothing re-lays out in one frame.
    const lb = el.querySelector(':scope > .flbl'), icon = el.querySelector(':scope > .ic');
    if (lb && o.lbl != null && n.lbl != null && o.lbl !== n.lbl) list.push(play(lb, [{ opacity: o.lbl }, { opacity: n.lbl }], n.lbl < o.lbl ? [T.fxFast[0] * 0.7, 'linear'] : T.fx, n.lbl > o.lbl ? { delay: 60 } : {}));
    if (icon && o.icon && n.icon && o.icon !== n.icon) list.push(play(icon, [{ transform: 'rotate(-90deg) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], T.spFast));
    if (list.length) {
      log('morph ' + el.dataset.morph);
      // The open FAB menu and the snackbar are placed from the FAB: re-place once it settles.
      if (moved && el.classList.contains('fab')) done(list, () => window.App && App.placeSnack && App.placeSnack());
    }
    return list;
  }

  // ---------- ghosts ----------
  function strip(node) {
    [node, ...node.querySelectorAll(STRIP.map((a) => `[${a}]`).join(','))].forEach((n) => STRIP.forEach((a) => n.removeAttribute && n.removeAttribute(a)));
  }
  // Puts a detached old node back into #ghosts at its old place, inside shells of its old
  // ancestors (display:contents: no boxes, but selectors and inherited properties still apply).
  function ghost(root, node, g, key) {
    const host = root.querySelector('#ghosts');
    if (!host) return null;
    const wrap = document.createElement('div');
    wrap.className = 'm-ghost';
    wrap.setAttribute('inert', ''); wrap.setAttribute('aria-hidden', 'true');
    if (key) wrap.dataset.gk = key;
    Object.assign(wrap.style, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px', zIndex: g.z });
    let at = wrap;
    g.chain.forEach((a) => {
      const s = a.cloneNode(false);
      strip(s);
      s.style.setProperty('display', 'contents', 'important');
      at.appendChild(s); at = s;
    });
    strip(node);
    const st = node.style;
    // g.inner: the node sits inside a clipping window (the part a scroll container showed)
    const inn = g.inner || { x: 0, y: 0, w: g.w, h: g.h };
    if (g.inner) wrap.style.overflow = 'hidden';
    ['position:absolute', `inset:${inn.y}px auto auto ${inn.x}px`, 'margin:0', `width:${inn.w}px`, `height:${inn.h}px`, 'max-width:none', 'max-height:none',
      'min-width:0', 'min-height:0', 'transform:none', 'translate:none', 'scale:none', 'animation:none', 'transition:none'].forEach((d) => {
      const i = d.indexOf(':'); st.setProperty(d.slice(0, i), d.slice(i + 1));
    });
    at.appendChild(node);
    host.appendChild(wrap);
    (g.scrolls || []).forEach(([n, t, l]) => { if (wrap.contains(n)) { n.scrollTop = t; n.scrollLeft = l; } });
    return wrap;
  }
  function dropGhost(root, key) {
    root.querySelectorAll('#ghosts > .m-ghost').forEach((w) => { if (w.dataset.gk === key) w.remove(); });
  }
  // How far the exit of a key's ghost still has to go (1 = untouched, 0 = gone), or null: a
  // key that comes back re-enters from there.
  function ghostLeft(root, key) {
    let left = null;
    root.querySelectorAll('#ghosts > .m-ghost').forEach((w) => {
      if (w.dataset.gk !== key) return;
      w.getAnimations({ subtree: true }).forEach((a) => {
        try {
          const end = a.effect.getComputedTiming().endTime;
          if (end > 0 && end !== Infinity) left = Math.min(left == null ? 1 : left, 1 - Math.min(1, (a.currentTime || 0) / end));
        } catch { /* gone */ }
      });
    });
    return left;
  }
  // Exit: the reverse of the entrance, accelerating away, from wherever the old node was.
  function exit(root, rec, key) {
    const node = rec.el;
    const wrap = ghost(root, node, rec, key);
    if (!wrap) return;
    const tf = rec.tf && rec.tf !== 'none' ? rec.tf : 'none', op = rec.op == null ? 1 : Number(rec.op);
    const list = [];
    const fade = (tok = T.exitFx) => list.push(node.animate([{ opacity: op }, { opacity: 0 }], { duration: tok[0], easing: tok[1], fill: 'forwards' }));
    const move = (to, tok = T.exit) => list.push(node.animate([{ transform: tf }, { transform: to }], { duration: tok[0], easing: tok[1], fill: 'forwards' }));
    if (reduced(root)) fade(RM_IN);
    else {
      node.style.transformOrigin = originOf(node, rec.m === 'menu' ? 'top right' : 'center');
      switch (rec.m) {
        case 'sheet': move('translateY(100%)'); break;
        case 'dialog': move('scale(.9)'); fade(); break;
        case 'menu':
          if (node.classList.contains('fabmenu')) { move('translateY(8px)'); fade(); } else { move('scale(.92, .6)'); fade(); }
          break;
        case 'pop': move('scale(.85)'); fade(); break;
        case 'snack': move('translateY(8px)'); fade(); break;
        // The supporting pane is gone in 90 ms, before the reading column moves under it
        case 'side': move('translateX(24px)'); fade([OUT, FAST_OUT]); break;
        case 'through': fade([OUT, FAST_OUT]); break;
        case 'up': move('translateY(16px)'); fade(); break;
        default: fade(); // scrim, fade, reveal
      }
    }
    log('exit ' + rec.m + ' ' + key);
    done(list, () => wrap.remove());
  }
  // A revealed block that a render removed collapses in place, the reverse of its reveal:
  // the old node goes back where it was, inert, and its height, padding and margins run to 0
  // while it fades, so what is below it glides up instead of jumping (no layout jump). It is
  // an exit, so it accelerates away on the exit tokens, not a spring.
  // The render has already restored the scroll position into the shorter content, which the
  // browser clamped; with the block back, the old position is put back, so the content above
  // does not jump either and the clamp happens gradually as the block shrinks.
  // A collapse lives in #appbody, which the next render rebuilds: before() measures every
  // running one and after() starts it again from its current height (see `collapsing`).
  const collapsing = new Set(); // { node, key, scope, list }
  function collapse(root, rec, swaps) {
    const c = rec.coll, scope = root.querySelector('#' + rec.scope);
    if (!c || !scope) return false;
    let parent = scope;
    for (const i of c.path) { parent = parent && parent.children[i]; }
    let before = null;
    if (parent && sigOf(parent) === c.psig) before = parent.children[c.idx] || null;
    else {
      const prev = c.prev && scope.querySelector(c.prev);
      if (!prev) return false;
      parent = prev.parentElement; before = prev.nextElementSibling;
    }
    const node = rec.el;
    strip(node);
    node.setAttribute('inert', ''); node.setAttribute('aria-hidden', 'true');
    node.style.overflow = 'hidden'; node.style.pointerEvents = 'none';
    parent.insertBefore(node, before);
    const sc = clipOf(node, root);
    if (sc && c.st != null && c.st > sc.scrollTop) sc.scrollTop = c.st;
    const from = { height: c.h + 'px', minHeight: '0px', paddingTop: c.pt, paddingBottom: c.pb, marginTop: c.mt, marginBottom: c.mb };
    const to = Object.assign({}, ZERO, { marginBottom: zeroGap(node) + 'px' });
    const op = rec.cop == null ? 1 : rec.cop;
    // Swapped for a block that reveals beside it in the same render (a form for its saved
    // line): both run on the reveal's curve, so the total height changes one way only.
    // A collapse carried across a render (rec.tok, rec.left) keeps its curve and ends when it
    // would have, and the sibling whose margin it shifts goes on from where it was (rec.sib).
    const tok = rec.tok || (swaps && swaps.has(parent) ? T.sp : T.exit);
    const dur = rec.left != null ? Math.max(60, rec.left) : tok[0];
    const list = [
      node.animate([from, to], { duration: dur, easing: tok[1], fill: 'forwards' }),
      node.animate([{ opacity: op }, { opacity: 0 }], { duration: T.exitFx[0], easing: 'linear', fill: 'forwards' }),
    ];
    const shifts = sibShift(node).map(([s, prop, withEl, without]) => s.animate([{ [prop]: (rec.sib && rec.sib[prop]) || withEl }, { [prop]: without }], { duration: dur, easing: tok[1], fill: 'forwards' }));
    done(list, () => shifts.forEach((a) => a.cancel()));
    const run = { node, key: rec.key, scope: rec.scope, list, tok, dur };
    collapsing.add(run);
    log('collapse ' + (rec.key || ''));
    done(list, () => { if (run.list === list) { collapsing.delete(run); node.remove(); } });
    return true;
  }
  // before(): the collapses still running in a layer that is about to be rebuilt, measured as
  // they are now, so after() can carry them on.
  function heldCollapses(root, sc) {
    const out = [];
    collapsing.forEach((run) => {
      if (run.scope !== sc.id) return;
      // measured mid-run, before the cancel puts it back to full height
      if (run.node.isConnected && sc.contains(run.node)) {
        const cs = getComputedStyle(run.node);
        const coll = collapseInfo(run.node, sc);
        Object.assign(coll, { h: run.node.offsetHeight, pt: cs.paddingTop, pb: cs.paddingBottom, mt: cs.marginTop, mb: cs.marginBottom });
        const a = run.node.previousElementSibling, b = run.node.nextElementSibling;
        const sib = { marginBottom: a ? getComputedStyle(a).marginBottom : null, marginTop: b ? getComputedStyle(b).marginTop : null };
        const left = run.dur - (run.list[0].currentTime || 0);
        out.push({ el: run.node, key: run.key, scope: run.scope, coll, cop: Number(cs.opacity), tok: run.tok, left, sib });
      }
      const list = run.list;
      run.list = null;
      collapsing.delete(run);
      list.forEach((a) => { try { a.cancel(); } catch { /* gone */ } });
    });
    return out;
  }

  // ---------- route transitions ----------
  // routeRun: the entrance on routeTarget. routeChrome: a bar or rail that stayed and catches
  // up from an interrupted whole-screen route (kept apart: it targets another element).
  let routeRun = [], routeTarget = null, routeChrome = [];
  function stopRoute() { [...routeRun, ...routeChrome].forEach((a) => { try { a.cancel(); } catch { /* gone */ } }); routeRun = []; routeChrome = []; routeTarget = null; }
  const snapRun = (a) => ({ kf: a.effect.getKeyframes().map((k) => { const o = Object.assign({}, k); delete o.computedOffset; return o; }), timing: a.effect.getTiming(), t: a.currentTime });
  const replay = (el, runs) => runs.map((r) => { const a = el.animate(r.kf, r.timing); a.currentTime = r.t; return a; });
  // Where a running route entrance is right now, so an interrupting navigation starts the
  // outgoing ghost from there instead of popping it to full opacity at rest. `body` says what
  // was measured: the whole #appbody (a forward/back route) or only its .main (a tab switch
  // under navigation chrome that stayed put).
  function routeNow() {
    if (!routeTarget || !routeTarget.isConnected || !routeRun.length || !routeRun.some((a) => a.playState === 'running')) return null;
    const cs = getComputedStyle(routeTarget);
    if (cs.opacity === '') return null;
    const ch = routeChrome.find((a) => a.playState === 'running');
    const chromeOp = ch && ch.effect.target.isConnected ? Number(getComputedStyle(ch.effect.target).opacity) : 1;
    const body = routeTarget.id === 'appbody';
    // chrome: where the bar or rail is (the whole screen fades it; else its own catch-up)
    return { op: Number(cs.opacity), tf: !cs.transform || cs.transform === 'none' ? 'none' : cs.transform, body, chrome: body ? Number(cs.opacity) : chromeOp };
  }
  // A render that is not a navigation rebuilds #appbody while a tab switch is still playing on
  // its .main: the replacement .main takes over the running animations where they were, so the
  // new screen does not pop in (and a later navigation can still read where it is).
  function holdRoute(body) {
    if (!routeTarget || routeTarget === body || !body.contains(routeTarget) || !routeRun.some((a) => a.playState === 'running')) return null;
    const live = (a) => a.playState === 'running' || a.playState === 'paused';
    const held = { origin: routeTarget.style.transformOrigin, runs: routeRun.filter((a) => a.effect && a.effect.target === routeTarget).map(snapRun), chrome: routeChrome.filter(live).map(snapRun) };
    stopRoute();
    return held;
  }
  function resumeRoute(body, held) {
    const main = body.querySelector(':scope > .main');
    if (!main) return;
    main.style.transformOrigin = held.origin;
    routeRun = replay(main, held.runs);
    routeTarget = main;
    const chrome = body.querySelector(':scope > .navbar, :scope > .rail');
    routeChrome = chrome ? replay(chrome, held.chrome) : [];
    log('route resumed');
  }
  const chromeOf = (body) => (body.querySelector(':scope > .navbar') ? 'nav' : body.querySelector(':scope > .rail') ? 'rail' : 'none');
  function routeOut(root, snap, newBody) {
    const R = snap.route;
    // Same navigation chrome on both screens: only the content area moves and the bar stays.
    const newMain = newBody.querySelector(':scope > .main');
    const mainOnly = R.chrome !== 'none' && R.chrome === chromeOf(newBody) && R.main && newMain;
    const target = mainOnly ? newMain : newBody;
    let ghostNode, g;
    if (mainOnly) {
      ghostNode = R.main;
      g = Object.assign({}, R.mainGeom, { chain: [R.shell], scrolls: R.scrolls });
    } else {
      // The whole old #appbody: a shell with the old children, placed where #appbody was
      ghostNode = R.shell.cloneNode(false);
      R.kids.forEach((k) => ghostNode.appendChild(k));
      g = Object.assign({}, R.bodyGeom, { chain: [], scrolls: R.scrolls });
    }
    // An older route ghost only exists during the first OUT ms of the previous route, while
    // that route's new screen is still held at opacity 0; it fades out on its own, so it stays
    // (dropping it would blank the screen for a frame). Reduced motion has no such hold, so
    // there the older ghost goes and at most two screens show.
    if (reduced(root)) dropGhost(root, 'route');
    const wrap = ghost(root, ghostNode, g, 'route');
    const carry = snap.route.carry;
    // The bar or rail stays and was not at rest: it catches up from where it was
    const chromeFrom = mainOnly && carry && carry.chrome < 1 ? carry.chrome : 1;
    return { target, ghostNode, wrap, mainOnly: !!mainOnly, carry, chromeFrom };
  }
  // Fade-through opacity in both route kinds (MDC MaterialSharedAxis / MaterialFadeThrough):
  // the old screen is gone after 90 ms before the new one fades in, so two screens of text
  // never sit on top of each other. Shared axis X also slides both screens 30 dp.
  const OUT = 90;
  function routePlay(root, nav, r) {
    const { target, ghostNode, wrap } = r;
    let c = r.carry || { op: 1, tf: 'none' };
    const list = [], gl = [];
    const op = (el, a, b, d, e, delay = 0, fill = 'backwards') => el.animate([{ opacity: a }, { opacity: b }], { duration: d, easing: e, delay, fill });
    if (r.carry && !r.mainOnly && !c.body) {
      // The interrupted run moved only the old .main; the old bar or rail sat still. The whole
      // old screen leaves, and its .main starts from where it was inside it.
      const m = wrap && ghostNode.querySelector(':scope > .main');
      if (m) { m.style.opacity = c.op; if (c.tf !== 'none') { m.style.transformOrigin = '50% 40%'; m.style.transform = c.tf; } }
      const bar = wrap && ghostNode.querySelector(':scope > .navbar, :scope > .rail');
      if (bar && c.chrome < 1) bar.style.opacity = c.chrome;
      c = { op: 1, tf: 'none' };
    }
    if (r.chromeFrom < 1) {
      // The bar or rail stays, but the interrupted run had it below full opacity (it faded the
      // whole old screen, or the bar was still catching up): it comes up from there instead of
      // snapping.
      const chrome = target.parentElement && target.parentElement.querySelector(':scope > .navbar, :scope > .rail');
      if (chrome) { const [d, e] = reduced(root) ? RM_IN : T.fx; routeChrome = [op(chrome, r.chromeFrom, 1, d, e)]; }
    }
    if (c.tf !== 'none') ghostNode.style.transformOrigin = '50% 40%';
    if (reduced(root)) {
      if (wrap) gl.push(op(ghostNode, c.op, 0, 150, 'linear', 0, 'forwards'));
      list.push(op(target, 0, 1, 150, 'linear'));
    } else if (nav === 'through') {
      if (wrap) {
        gl.push(op(ghostNode, c.op, 0, OUT, FAST_OUT, 0, 'forwards'));
        if (c.tf !== 'none') gl.push(ghostNode.animate([{ transform: c.tf }, { transform: c.tf }], { duration: OUT, fill: 'forwards' }));
      }
      target.style.transformOrigin = '50% 40%';
      list.push(op(target, 0, 1, 210, T.emphDec, wrap ? OUT : 0));
      list.push(target.animate([{ transform: 'scale(.92)' }, { transform: 'none' }], { duration: 210, easing: T.emphDec, delay: wrap ? OUT : 0, fill: 'backwards' }));
    } else {
      const dir = nav === 'back' ? -1 : 1, s = T.slide;
      if (wrap) {
        gl.push(ghostNode.animate([{ transform: c.tf }, { transform: `translateX(${-dir * s}px)` }], { duration: T.exit[0], easing: T.exit[1], fill: 'forwards' }));
        gl.push(op(ghostNode, c.op, 0, OUT, FAST_OUT, 0, 'forwards'));
      }
      list.push(target.animate([{ transform: `translateX(${dir * s}px)` }, { transform: 'none' }], { duration: T.spSlow[0], easing: T.spSlow[1], fill: 'backwards' }));
      list.push(op(target, 0, 1, T.fxSlow[0] - 60, T.fxSlow[1], wrap ? OUT : 0));
    }
    routeRun = list; routeTarget = target;
    if (wrap) done(gl, () => wrap.remove());
    log('route ' + nav + (target.id ? ' body' : ' main'));
  }

  // ---------- before / after ----------
  const pending = {};
  const scopesOf = (root, layer) => (SCOPES[layer] || []).map((s) => root.querySelector(s)).filter(Boolean);

  function before(ctx) {
    const root = (ctx && ctx.root) || screenEl();
    const snap = { keyed: new Map(), morph: new Map(), flip: new Map(), route: null };
    pending[ctx.layer] = snap;
    if (!root || ctx.harness || ctx.first) { snap.skip = true; return; }
    const now = clock();
    const rm = reduced(root);
    scopesOf(root, ctx.layer).forEach((sc) => {
      const ghostLayer = sc.id !== 'appbody';
      sc.querySelectorAll('[data-mk]').forEach((el) => {
        const m = el.dataset.m || 'up';
        const rec = { el, v: el.dataset.mv || '', m, scope: sc.id, key: el.dataset.mk, inMain: !!el.closest('#appbody > .main'), inChrome: !!el.closest('#appbody > .navbar, #appbody > .rail') };
        const run = runs.get(el);
        if (run && now - run.t0 < run.end) rec.run = { type: run.type, t: now - run.t0 };
        if (ghostLayer || GHOSTY_APP.has(m)) Object.assign(rec, geom(el, root), { ghosty: true });
        else if (m === 'through' && !ctx.nav) rec.vis = visGeom(el, root);
        else if (m === 'reveal' && !ctx.nav && !rm) rec.coll = collapseInfo(el, sc);
        snap.keyed.set(el.dataset.mk, rec);
      });
      sc.querySelectorAll('[data-morph]').forEach((el) => snap.morph.set(el.dataset.morph, look(el, root)));
      sc.querySelectorAll('[data-flip]').forEach((el) => snap.flip.set(el.dataset.flip, { b: flipBox(el, root), mk: el.dataset.mk || '' }));
      // A bottom sheet that stays open but changes height with its content
      const sh = sc.id === 'overlay' && sc.querySelector(':scope > .sheet[data-mk]');
      if (sh) snap.sheet = { key: sh.dataset.mk, h: sh.offsetHeight, cls: sh.className };
      // Collapses still running in #appbody: a navigation drops them with the screen, any other
      // render carries them on
      if (sc.id === 'appbody') {
        if (ctx.nav) collapsing.forEach((run) => { if (run.scope === sc.id) collapsing.delete(run); }); // they finish inside the route ghost
        else snap.held = heldCollapses(root, sc);
      }
    });
    if (ctx.layer === 'app' && !ctx.nav) {
      const body = root.querySelector('#appbody');
      if (body) snap.heldRoute = holdRoute(body);
    }
    if (ctx.layer === 'app' && ctx.nav) {
      const body = root.querySelector('#appbody');
      if (body && body.firstChild) {
        const carry = routeNow();
        stopRoute(); // measure the old screen at rest
        const main = body.querySelector(':scope > .main');
        snap.route = {
          kids: [...body.childNodes], shell: body.cloneNode(false), chrome: chromeOf(body), main,
          bodyGeom: geom(body, root), mainGeom: main ? geom(main, root) : null, scrolls: scrollList(body), carry,
        };
      }
    }
  }

  function after(ctx) {
    const root = (ctx && ctx.root) || screenEl();
    const snap = pending[ctx.layer];
    pending[ctx.layer] = null;
    if (!root) return;
    if (ctx.harness || ctx.first || !snap || snap.skip) {
      // Harness changes (device, theme, variant…) and the first render never animate, and
      // ghosts of the old look must not linger.
      if (ctx.harness || ctx.first) { const g = root.querySelector('#ghosts'); if (g) g.innerHTML = ''; stopRoute(); }
      return;
    }
    tokens(root);
    const rm = reduced(root);

    // New keyed and morph elements, in document order (ancestors before descendants)
    const nowK = new Map(), nowM = new Map();
    scopesOf(root, ctx.layer).forEach((sc) => {
      sc.querySelectorAll('[data-mk]').forEach((el) => nowK.set(el.dataset.mk, el));
      sc.querySelectorAll('[data-morph]').forEach((el) => nowM.set(el.dataset.morph, el));
    });

    // Route transition: the new screen moves as one, nothing inside it animates on its own
    const body = root.querySelector('#appbody');
    const route = snap.route && body && ['forward', 'back', 'through'].includes(ctx.nav) ? routeOut(root, snap, body) : null;
    const inRoute = (el) => !!(route && route.target.contains(el));
    // A tab switch that this render interrupted carries on, on the new .main
    if (!route && snap.heldRoute && body) { try { resumeRoute(body, snap.heldRoute); } catch (e) { warn('route', e); } }

    // 1. Measure everything first: later animations change layout (reveals) or transforms.
    const entering = new Set();
    const underEnter = (el) => { for (let a = el.parentElement; a && a !== root; a = a.parentElement) if (entering.has(a)) return true; return false; };
    const morphs = [];
    nowM.forEach((el, k) => {
      const o = snap.morph.get(k);
      if (!o || rm || inRoute(el)) return;
      morphs.push([el, o, look(el, root)]);
    });
    // Layout shifts of [data-flip] blocks (the reading column and its toolbar when the
    // supporting pane opens or closes): measured now, played as a horizontal glide below.
    const flips = [];
    if (!rm) scopesOf(root, ctx.layer).forEach((sc) => sc.querySelectorAll('[data-flip]').forEach((el) => {
      const o = snap.flip.get(el.dataset.flip);
      if (!o || inRoute(el) || o.mk !== (el.dataset.mk || '')) return;
      const dx = o.b.x - flipBox(el, root).x;
      if (Math.abs(dx) > 0.5) flips.push([el, dx]);
    }));

    // 2. Exits: only the outermost leaving element of a ghost layer becomes a ghost; anything
    // inside a container that left or swapped goes with it. In #appbody, a revealed block
    // collapses in place, and a fade-through panel that another one replaces fades out first.
    let throughGhost = false, sideGhost = false, snackGhost = false;
    const throughIn = [...nowK].some(([k, el]) => !snap.keyed.has(k) && el.dataset.m === 'through' && !inRoute(el));
    // Parents that get a newly revealed block in this render: a collapse beside one is a swap
    const swaps = new Set([...nowK].filter(([k, el]) => !snap.keyed.has(k) && el.dataset.m === 'reveal').map(([, el]) => el.parentElement));
    snap.keyed.forEach((o, k) => {
      if (nowK.has(k) || o.el.isConnected) return;
      // it leaves with the old screen, unless it sat in navigation chrome that stays
      if (route && o.scope === 'appbody' && (!route.mainOnly || o.inMain)) return;
      for (let a = o.el.parentElement; a; a = a.parentElement) if (a.dataset && a.dataset.mk && !nowK.has(a.dataset.mk)) return;
      try {
        if (o.ghosty) {
          // chrome that stays while catching up: its leaving parts start from the bar's opacity
          if (route && o.inChrome && route.chromeFrom < 1) o.op = Number(o.op == null ? 1 : o.op) * route.chromeFrom;
          if (o.m === 'through') throughGhost = true;
          if (o.m === 'side') sideGhost = true;
          if (o.m === 'snack') snackGhost = true;
          exit(root, o, k);
        } else if (o.coll && !rm) collapse(root, o, swaps);
        else if (o.vis && throughIn) { throughGhost = true; exit(root, Object.assign({}, o, o.vis), k); }
      } catch (e) { warn('exit', e); }
    });
    // Collapses that were running when this render rebuilt #appbody go on from where they were
    // (a key that came back grows again from that height instead of from 0)
    const backs = new Map();
    (snap.held || []).forEach((h) => { try { if (!nowK.has(h.key)) collapse(root, h, swaps); else { backs.set(h.key, h); h.el.remove(); } } catch (e) { warn('collapse', e); } });

    // 3. Enters, value changes and resumes
    const plans = [];
    nowK.forEach((el, k) => {
      const o = snap.keyed.get(k);
      // The same key came back while its exit runs: the exit stops, and the entrance starts
      // about as far in as the ghost still showed.
      let left = null;
      if (!o) { left = ghostLeft(root, k); dropGhost(root, k); }
      if (inRoute(el) || underEnter(el)) return;
      if (!o) { entering.add(el); plans.push(['enter', el, null, left]); return; }
      if (o.v !== (el.dataset.mv || '')) plans.push(['change', el]);
      else if (o.run && o.run.type) plans.push(['resume', el, o.run]);
    });
    morphs.forEach(([el]) => { if (underEnter(el)) el._mSkip = true; });
    // Reveal heights, measured with the clip that the run will use
    const heights = new Map();
    if (!rm) plans.forEach(([kind, el, run]) => {
      const type = kind === 'resume' ? run.type : el.dataset.m;
      if (kind === 'change' || type !== 'reveal') return;
      el.style.overflow = 'hidden';
      const cs = getComputedStyle(el);
      heights.set(el, { h: el.offsetHeight, pt: cs.paddingTop, pb: cs.paddingBottom, mt: cs.marginTop, mb: cs.marginBottom });
      el.style.overflow = '';
    });

    // 4. Play. Entrances first: enter() starts by cancelling the element's earlier entrance,
    // and morphs and flips keep their own list, so an element that both resumes its entrance
    // and moves (a selection toolbar dragged while it pops in) does both.
    const revealed = [], revealRuns = [];
    plans.forEach(([kind, el, run, left]) => {
      try {
        if (kind === 'change') change(el, root);
        else {
          const type = kind === 'resume' ? run.type : (el.dataset.m || 'up');
          // A snackbar that replaces another waits until the old one has left the same spot.
          const delay = type === 'snack' && snackGhost ? (rm ? RM_IN[0] : T.exitFx[0]) : 0;
          const list = enter(el, type, root, { h: (heights.get(el) || {}).h ? heights.get(el) : null, t0: kind === 'resume' ? run.t : 0, frac: left || 0, back: backs.get(el.dataset.mk), delay, after: throughGhost && type === 'through' });
          if (type === 'reveal') { revealed.push(el); revealRuns.push(...list); }
        }
      } catch (e) { warn('enter', e); }
    });
    morphs.forEach(([el, o, n]) => { if (el._mSkip) { delete el._mSkip; return; } try { morph(el, o, n, root); } catch (e) { warn('morph', e); } });
    // A closing pane's ghost is gone (90 ms) before the column glides into its place.
    flips.forEach(([el, dx]) => { try { play(el, [{ transform: `translateX(${dx}px)` }, { transform: 'none' }], T.sp, { delay: sideGhost ? OUT : 0 }, morphing); log('flip ' + el.dataset.flip); } catch (e) { warn('flip', e); } });
    // A bottom sheet that stayed open but changed height with its content (a result replaced
    // by a longer one) grows or shrinks instead of jumping. A change of size class (.tall,
    // .fullh) has its own CSS transition.
    const sh = snap.sheet && !rm && root.querySelector('#overlay > .sheet[data-mk]');
    if (sh && sh.dataset.mk === snap.sheet.key && sh.className === snap.sheet.cls && snap.keyed.has(sh.dataset.mk)) {
      const h = sh.offsetHeight;
      if (Math.abs(h - snap.sheet.h) > 1) { try { play(sh, [{ height: snap.sheet.h + 'px' }, { height: h + 'px' }], T.spEdge, null, morphing); log('sheet height'); } catch (e) { warn('sheet', e); } }
    }
    // What was revealed comes on screen once it has grown (at once under reduced motion,
    // after focus has moved to it)
    if (revealed.length) {
      if (rm) setTimeout(() => showReveals(revealed, root), 0);
      else done(revealRuns, () => showReveals(revealed, root));
    }
    if (route) routePlay(root, ctx.nav, route);
    // A ripple whose control just left inside a ghost (a menu, toolbar or screen that is
    // exiting) fades out with it instead of outliving it over whatever comes next.
    // It moves above that ghost (same level, later in #ghosts), or the ghost would cover it.
    rips.forEach((r) => {
      const w = r.host.isConnected && r.host.closest('#ghosts > .m-ghost');
      if (!w) return;
      if (r.clip.isConnected && r.clip.compareDocumentPosition(w) & Node.DOCUMENT_POSITION_FOLLOWING) w.after(r.clip);
      r.fadeNow();
    });
  }

  // ---------- ripple (material-web numbers) ----------
  const rips = new Set(); // live ripples: { host, fadeNow }
  // Drawn in #ghosts over the control, clipped to its shape and to the nearest ancestor that
  // clips it (a scroll container, or a rounded toolbar that clips its actions, with that
  // ancestor's corners), so a click that re-renders the control does not cut the ripple off.
  function clipper(host, root) {
    for (let a = host.parentElement; a && a !== root; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible' || a.matches(SCROLLERS)) return a;
    }
    return null;
  }
  function ripple(host, ev, root) {
    const layer = root.querySelector('#ghosts');
    if (!layer) return;
    const b = box(host, root);
    if (b.w < 1 || b.h < 1) return;
    const cs = getComputedStyle(host);
    // Outer clip: the scroll viewport (or the screen), square. Inner clip, when a closer
    // ancestor clips the control (a rounded toolbar, a Variant B group), with its corners.
    const sc = host.parentElement && host.parentElement.closest(SCROLLERS);
    const c = sc && root.contains(sc) ? box(sc, root) : { x: 0, y: 0, w: root.offsetWidth, h: root.offsetHeight };
    const clip = document.createElement('div');
    clip.className = 'm-rip-clip';
    Object.assign(clip.style, { left: c.x + 'px', top: c.y + 'px', width: c.w + 'px', height: c.h + 'px', zIndex: zOf(host, root) });
    let inner = clip, o = c;
    const near = clipper(host, root);
    if (near && near !== sc && (!sc || sc.contains(near))) {
      const n = box(near, root);
      inner = document.createElement('div');
      inner.className = 'm-rip';
      Object.assign(inner.style, { left: n.x - c.x + 'px', top: n.y - c.y + 'px', width: n.w + 'px', height: n.h + 'px', borderRadius: getComputedStyle(near).borderRadius });
      clip.appendChild(inner);
      o = n;
    }
    const shape = document.createElement('div');
    shape.className = 'm-rip';
    Object.assign(shape.style, { left: b.x - o.x + 'px', top: b.y - o.y + 'px', width: b.w + 'px', height: b.h + 'px', borderRadius: cs.borderRadius, color: cs.color });
    const dot = document.createElement('i');
    const maxDim = Math.max(b.w, b.h), soft = Math.max(0.35 * maxDim, 75), init = Math.max(2, Math.floor(maxDim * 0.2));
    const endScale = (Math.hypot(b.w, b.h) + 10 + soft) / init;
    dot.style.width = dot.style.height = init + 'px';
    shape.appendChild(dot); inner.appendChild(shape); layer.appendChild(clip);
    const sr = root.getBoundingClientRect(), k = kOf(root);
    const kb = ev.clientX == null || (ev.clientX === 0 && ev.clientY === 0);
    const px = kb ? b.w / 2 : (ev.clientX - sr.left) / k - b.x, py = kb ? b.h / 2 : (ev.clientY - sr.top) / k - b.y;
    const end = `translate(${b.w / 2 - init / 2}px, ${b.h / 2 - init / 2}px) scale(${endScale})`;
    if (reduced(root)) dot.style.transform = end;
    else dot.animate([{ transform: `translate(${px - init / 2}px, ${py - init / 2}px) scale(1)` }, { transform: end }], { duration: 450, easing: STD, fill: 'forwards' });
    dot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 105, easing: 'linear', fill: 'forwards' });
    const t0 = performance.now();
    let ended = false, fading = false;
    const rec = { host, clip };
    // Variant B squares a pressed control's corners (a border-radius transition): the ripple's
    // shape follows it frame by frame, so the corners the control gains are tinted too.
    if (!reduced(root) && /border-radius|all/.test(cs.transitionProperty) && parseFloat(cs.transitionDuration) > 0) {
      const follow = () => { if (!clip.isConnected) return; if (host.isConnected && !host.closest('#ghosts')) shape.style.borderRadius = getComputedStyle(host).borderRadius; requestAnimationFrame(follow); };
      requestAnimationFrame(follow);
    }
    const fadeOut = (d) => {
      if (fading) return; fading = true;
      const f = dot.animate([{ opacity: getComputedStyle(dot).opacity }, { opacity: 0 }], { duration: d, easing: 'linear', fill: 'forwards' });
      const gone = () => { clip.remove(); rips.delete(rec); };
      f.finished.then(gone, gone);
    };
    rec.fadeNow = () => fadeOut(OUT);
    rips.add(rec);
    const release = () => {
      if (ended) return; ended = true;
      window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release);
      setTimeout(() => fadeOut(375), Math.max(0, 225 - (performance.now() - t0)));
    };
    window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);
    setTimeout(release, 3000); // a lost pointerup never leaves a ripple behind
  }
  document.addEventListener('pointerdown', (ev) => {
    try {
      if (ev.button !== 0) return;
      const root = screenEl();
      const host = ev.target && ev.target.closest && ev.target.closest('.sl');
      if (!root || !host || !root.contains(host) || host.closest('#ghosts')) return;
      if (host.matches('[disabled], [aria-disabled="true"]')) return;
      ripple(host, ev, root);
    } catch (e) { warn('ripple', e); }
  }, { passive: true, capture: true });

  // ---------- API ----------
  const guard = (name, fn) => (ctx) => { try { fn(ctx || {}); } catch (e) { warn(name, e); } };
  window.Motion = {
    before: guard('before', before),
    after: guard('after', after),
    // resetData(): forget every remembered value and drop running exits
    reset: guard('reset', () => {
      Object.keys(pending).forEach((k) => { pending[k] = null; });
      stopRoute();
      const g = document.getElementById('ghosts'); if (g) g.innerHTML = '';
      rips.clear();
      collapsing.clear();
    }),
    // glide(el, dy): layout just moved el up by dy px (negative: down), so it starts dy px
    // lower and glides into place from wherever it is, continuing a glide still running.
    // Up, something arrived below it (a sheet sliding in, a menu): it gets out of the way fast,
    // ahead of the arriving surface. Down, something left: it follows on the exit curve, behind
    // the leaving surface. Snaps under reduced motion.
    glide(el, dy) {
      try {
        const root = screenEl();
        if (!root || !el || !el.isConnected || reduced(root) || !isFinite(dy) || Math.abs(dy) < 0.5) return;
        if (!T) tokens(root);
        let cur = 0;
        const t = getComputedStyle(el).transform;
        if (t && t !== 'none') { const m = new DOMMatrixReadOnly(t); if (Math.abs(m.a - 1) < 1e-3 && Math.abs(m.d - 1) < 1e-3) cur = m.f; }
        stop(el, morphing);
        play(el, [{ transform: `translateY(${dy + cur}px)` }, { transform: 'none' }], dy > 0 ? T.spFast : T.exit, null, morphing);
        log('glide ' + (el.dataset.mk || el.className));
      } catch (e) { warn('glide', e); }
    },
    reduced: () => reduced(screenEl()),
    tokens: () => tokens(screenEl()),
    trace,
  };
})();
