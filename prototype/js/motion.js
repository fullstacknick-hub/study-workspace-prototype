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
  // where it rests and its current transform is carried over separately.
  function layoutPos(el, root) {
    let x = 0, y = 0, e = el;
    while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    if (e === root) return { x, y };
    const b = box(el, root);
    return { x: b.x, y: b.y };
  }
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
  function geom(el, root) {
    const cs = getComputedStyle(el), p = layoutPos(el, root);
    const chain = [];
    for (let a = el.parentElement; a && a !== root; a = a.parentElement) chain.unshift(a);
    return { x: p.x, y: p.y, w: el.offsetWidth, h: el.offsetHeight, z: zOf(el, root), tf: cs.transform, op: cs.opacity, chain, scrolls: scrollList(el) };
  }
  const R4 = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'];
  // A morph's look. Radii are capped at half the box, so 999px never reaches an interpolation.
  function look(el, root) {
    const cs = getComputedStyle(el), b = box(el, root);
    const cap = Math.min(b.w, b.h) / 2;
    const lbl = el.querySelector(':scope > .flbl'), icon = el.querySelector(':scope > .ic');
    return {
      b, r: R4.map((p) => Math.min(parseFloat(cs[p]) || 0, cap)), bg: cs.backgroundColor, color: cs.color, abs: cs.position === 'absolute' || cs.position === 'fixed',
      pl: cs.paddingLeft, lbl: lbl ? Number(getComputedStyle(lbl).opacity) : null, icon: icon ? icon.textContent : null,
    };
  }
  // An in-place fade-through panel's geometry for its exit: the old panel, clipped to the part
  // its scroll container showed (offsets alone would ignore the scroll position).
  function visGeom(el, root) {
    const sc = el.parentElement && el.parentElement.closest(SCROLLERS);
    const v = box(sc || el.parentElement || el, root), b = box(el, root), cs = getComputedStyle(el);
    const chain = [];
    for (let a = el.parentElement; a && a !== root; a = a.parentElement) chain.unshift(a);
    return { x: v.x, y: v.y, w: v.w, h: v.h, z: zOf(el, root), tf: 'none', op: cs.opacity, chain, scrolls: [], inner: { x: b.x - v.x, y: b.y - v.y, w: el.offsetWidth, h: el.offsetHeight } };
  }
  // Where a revealed block sat, so a later render that removes it can put it back in flow and
  // collapse it: its parent (by child-index path and look) and its index there, or the
  // element before it (by id, data-mk or data-pid) when the parent itself was rebuilt.
  const sigOf = (el) => el.tagName + '.' + el.className;
  const keyOf = (el) => (el && (el.id ? '#' + CSS.escape(el.id) : el.dataset.mk ? `[data-mk="${CSS.escape(el.dataset.mk)}"]` : el.dataset.pid ? `[data-pid="${CSS.escape(el.dataset.pid)}"]:not([data-zh])` : null)) || null;
  function collapseInfo(el, scope) {
    const path = [];
    let p = el.parentElement;
    for (let a = p; a && a !== scope; a = a.parentElement) path.unshift([...a.parentElement.children].indexOf(a));
    const cs = getComputedStyle(el);
    return {
      path, psig: sigOf(p), idx: [...p.children].indexOf(el), prev: keyOf(el.previousElementSibling),
      h: el.offsetHeight, pt: cs.paddingTop, pb: cs.paddingBottom, mt: cs.marginTop, mb: cs.marginBottom,
    };
  }

  // ---------- playing ----------
  // Every animation this file starts is finite and remembered per element, so it can be
  // cancelled before another starts, and resumed on the replacement node after a render.
  const mine = new WeakMap(); // el -> Animation[]
  const runs = new WeakMap(); // el -> { type, t0, dur }: a running entrance, for resume
  function play(el, kf, [d, e], extra) {
    const a = el.animate(kf, Object.assign({ duration: d, easing: e, fill: 'backwards' }, extra || {}));
    const list = (mine.get(el) || []).filter((x) => x.playState !== 'finished' && x.playState !== 'idle');
    list.push(a); mine.set(el, list);
    return a;
  }
  function stop(el) {
    (mine.get(el) || []).forEach((a) => { try { if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.cancel(); } catch { /* gone */ } });
    mine.delete(el);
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

  // Entrances. t0 = ms already elapsed (resume after a re-render).
  function enter(el, type, root, opt = {}) {
    stop(el);
    const t0 = opt.t0 || 0;
    const cs = getComputedStyle(el);
    const tf = cs.transform === 'none' ? 'none' : cs.transform, op = cs.opacity;
    const list = [];
    const seek = () => { if (t0) list.forEach((a) => { a.currentTime = t0; }); };
    const start = clock() - t0;
    const remember = () => runs.set(el, { type, t0: start, end: Math.max(0, ...list.map((a) => a.effect.getComputedTiming().endTime)) });
    if (reduced(root)) {
      list.push(play(el, [{ opacity: 0 }, { opacity: op }], RM_IN));
      seek(); remember(); log('enter-rm ' + (el.dataset.mk || type));
      return list;
    }
    const fade = (tok = T.fx, delay = 0) => list.push(play(el, [{ opacity: 0 }, { opacity: op }], tok, { delay }));
    const move = (from, tok = T.sp, delay = 0) => list.push(play(el, [{ transform: from }, { transform: tf }], tok, { delay }));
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
      case 'sheet': move('translateY(100%)', T.sp); break;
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
      case 'reveal': list.push(...reveal(el, opt.h, root)); break;
      default: move('translateY(16px)', T.sp); fade(T.fx); // up
    }
    seek(); remember();
    log((t0 ? 'resume ' : 'enter ') + type + ' ' + (el.dataset.mk || ''));
    return list;
  }

  // In-flow expansion: height, padding and margins grow from 0 with a fade; clipped while it runs.
  // h was measured before any animation started this pass (see after()).
  function reveal(el, m, root) {
    if (!m || !m.h) return [];
    el.style.overflow = 'hidden';
    const from = { height: '0px', minHeight: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px' };
    const to = { height: m.h + 'px', minHeight: '0px', paddingTop: m.pt, paddingBottom: m.pb, marginTop: m.mt, marginBottom: m.mb };
    const a = play(el, [from, to], T.sp);
    const f = play(el, [{ opacity: 0 }, { opacity: 1 }], T.fxSlow, { delay: 40 });
    done([a, f], () => { el.style.overflow = ''; if (el.isConnected && !reduced(root)) showWhole(el, root); });
    return [a, f];
  }
  // After a reveal, scroll just enough that the revealed block is on screen (a judged result
  // under the answer would otherwise grow below the fold). Waits for the growth: a smooth
  // scroll started earlier is clamped to the old, shorter scroll range.
  function showWhole(el, root) {
    if ((el.dataset.mk || '').startsWith('zh:')) return; // reading: never move the text under the eye
    const sc = el.parentElement && el.parentElement.closest('.scroll, .sbody, .pbody');
    if (!sc) return;
    const k = kOf(root), b = el.getBoundingClientRect(), s = sc.getBoundingClientRect();
    const top = (b.top - s.top) / k, below = (b.bottom - s.bottom) / k + 16;
    if (below > 0 && top > 0) sc.scrollBy({ top: Math.min(below, top - 16), behavior: 'smooth' });
  }

  // A value changed in place (mastery chip, counts, claim status): a short pulse and a colour flash.
  function change(el, root) {
    if (reduced(root)) return;
    stop(el);
    const cs = getComputedStyle(el);
    const inline = cs.display === 'inline';
    if (!inline) {
      el.style.transformOrigin = /^(block|flex|grid|flow-root|list-item)$/.test(cs.display) ? '0 50%' : 'center';
      play(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.35 }, { transform: 'scale(1)' }], [Math.max(T.spFast[0] * 1.4, 280), STD]);
    }
    play(el, [{ color: T.primary }, { color: T.primary, offset: 0.3 }, { color: cs.color }], T.fxSlow);
    log('change ' + el.dataset.mk);
  }

  // FLIP between two looks of the same data-morph key. Absolutely placed elements (FAB,
  // indicators, selection toolbar) also move and resize, animating width and height so the
  // content is never stretched; in-flow ones (connected buttons) only change shape and colour,
  // because their position shifts with the layout around them.
  function morph(el, o, n, root) {
    stop(el);
    const list = [];
    const moved = n.abs && (Math.abs(o.b.x - n.b.x) > 0.5 || Math.abs(o.b.y - n.b.y) > 0.5 || Math.abs(o.b.w - n.b.w) > 0.5 || Math.abs(o.b.h - n.b.h) > 0.5);
    const rDiff = o.r.some((r, i) => Math.abs(r - n.r[i]) > 0.5);
    const radii = (r) => Object.fromEntries(R4.map((p, i) => [p, r[i] + 'px']));
    if (moved) {
      // Where the element lands with its old size (anchoring decides: right/bottom for the FAB)
      const sw = el.style.width, sh = el.style.height;
      el.style.width = o.b.w + 'px'; el.style.height = o.b.h + 'px';
      const m = box(el, root);
      el.style.width = sw; el.style.height = sh;
      // The leading padding morphs too, so content pinned to the leading edge (the FAB icon)
      // glides with the box instead of jumping to its new inset.
      const from = Object.assign({ width: o.b.w + 'px', height: o.b.h + 'px', paddingLeft: o.pl, transform: `translate(${o.b.x - m.x}px, ${o.b.y - m.y}px)` }, radii(o.r));
      const to = Object.assign({ width: n.b.w + 'px', height: n.b.h + 'px', paddingLeft: n.pl, transform: 'none' }, radii(n.r));
      list.push(play(el, [from, to], T.spFast));
    } else if (rDiff) list.push(play(el, [radii(o.r), radii(n.r)], T.spFast));
    if (o.bg !== n.bg || o.color !== n.color) list.push(play(el, [{ backgroundColor: o.bg, color: o.color }, { backgroundColor: n.bg, color: n.color }], T.fx));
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
  // while it fades, so what is below it glides up instead of jumping (no layout jump).
  function collapse(root, rec) {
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
    const from = { height: c.h + 'px', minHeight: '0px', paddingTop: c.pt, paddingBottom: c.pb, marginTop: c.mt, marginBottom: c.mb };
    const to = { height: '0px', minHeight: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px' };
    const list = [
      node.animate([from, to], { duration: T.sp[0], easing: T.sp[1], fill: 'forwards' }),
      node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T.exitFx[0], easing: 'linear', fill: 'forwards' }),
    ];
    log('collapse ' + (rec.key || ''));
    done(list, () => node.remove());
    return true;
  }

  // ---------- route transitions ----------
  let routeRun = [], routeTarget = null;
  function stopRoute() { routeRun.forEach((a) => { try { a.cancel(); } catch { /* gone */ } }); routeRun = []; routeTarget = null; }
  // Where a running route entrance is right now, so an interrupting navigation starts the
  // outgoing ghost from there instead of popping it to full opacity at rest.
  function routeNow() {
    if (!routeTarget || !routeRun.length || !routeRun.some((a) => a.playState === 'running')) return null;
    const cs = getComputedStyle(routeTarget);
    return { op: Number(cs.opacity), tf: cs.transform === 'none' ? 'none' : cs.transform };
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
    // An older route ghost that is still fading is nearly gone: drop it, so at most two
    // screens are ever on screen at once.
    dropGhost(root, 'route');
    const wrap = ghost(root, ghostNode, g, 'route');
    return { target, ghostNode, wrap, mainOnly: !!mainOnly, carry: snap.route.carry };
  }
  // Fade-through opacity in both route kinds (MDC MaterialSharedAxis / MaterialFadeThrough):
  // the old screen is gone after 90 ms before the new one fades in, so two screens of text
  // never sit on top of each other. Shared axis X also slides both screens 30 dp.
  const OUT = 90;
  function routePlay(root, nav, r) {
    const { target, ghostNode, wrap } = r;
    const c = r.carry || { op: 1, tf: 'none' };
    if (c.tf !== 'none') ghostNode.style.transformOrigin = '50% 40%';
    const list = [], gl = [];
    const op = (el, a, b, d, e, delay = 0, fill = 'backwards') => el.animate([{ opacity: a }, { opacity: b }], { duration: d, easing: e, delay, fill });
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
        const rec = { el, v: el.dataset.mv || '', m, scope: sc.id, key: el.dataset.mk, inMain: !!el.closest('#appbody > .main') };
        const run = runs.get(el);
        if (run && now - run.t0 < run.end) rec.run = { type: run.type, t: now - run.t0 };
        if (ghostLayer || GHOSTY_APP.has(m)) Object.assign(rec, geom(el, root), { ghosty: true });
        else if (m === 'through' && !ctx.nav) rec.vis = visGeom(el, root);
        else if (m === 'reveal' && !ctx.nav && !rm) rec.coll = collapseInfo(el, sc);
        snap.keyed.set(el.dataset.mk, rec);
      });
      sc.querySelectorAll('[data-morph]').forEach((el) => snap.morph.set(el.dataset.morph, look(el, root)));
      sc.querySelectorAll('[data-flip]').forEach((el) => snap.flip.set(el.dataset.flip, { b: box(el, root), mk: el.dataset.mk || '' }));
    });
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
      const dx = o.b.x - box(el, root).x;
      if (Math.abs(dx) > 0.5) flips.push([el, dx]);
    }));

    // 2. Exits: only the outermost leaving element of a ghost layer becomes a ghost; anything
    // inside a container that left or swapped goes with it. In #appbody, a revealed block
    // collapses in place, and a fade-through panel that another one replaces fades out first.
    let throughGhost = false, sideGhost = false;
    const throughIn = [...nowK].some(([k, el]) => !snap.keyed.has(k) && el.dataset.m === 'through' && !inRoute(el));
    snap.keyed.forEach((o, k) => {
      if (nowK.has(k) || o.el.isConnected) return;
      // it leaves with the old screen, unless it sat in navigation chrome that stays
      if (route && o.scope === 'appbody' && (!route.mainOnly || o.inMain)) return;
      for (let a = o.el.parentElement; a; a = a.parentElement) if (a.dataset && a.dataset.mk && !nowK.has(a.dataset.mk)) return;
      try {
        if (o.ghosty) {
          if (o.m === 'through') throughGhost = true;
          if (o.m === 'side') sideGhost = true;
          exit(root, o, k);
        } else if (o.coll && !rm) collapse(root, o);
        else if (o.vis && throughIn) { throughGhost = true; exit(root, Object.assign({}, o, o.vis), k); }
      } catch (e) { warn('exit', e); }
    });

    // 3. Enters, value changes and resumes
    const plans = [];
    nowK.forEach((el, k) => {
      const o = snap.keyed.get(k);
      if (!o) dropGhost(root, k); // the same key came back: its exit stops
      if (inRoute(el) || underEnter(el)) return;
      if (!o) { entering.add(el); plans.push(['enter', el]); return; }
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

    // 4. Play
    morphs.forEach(([el, o, n]) => { if (el._mSkip) { delete el._mSkip; return; } try { morph(el, o, n, root); } catch (e) { warn('morph', e); } });
    // A closing pane's ghost is gone (90 ms) before the column glides into its place.
    flips.forEach(([el, dx]) => { try { play(el, [{ transform: `translateX(${dx}px)` }, { transform: 'none' }], T.sp, { delay: sideGhost ? OUT : 0 }); log('flip ' + el.dataset.flip); } catch (e) { warn('flip', e); } });
    plans.forEach(([kind, el, run]) => {
      try {
        if (kind === 'change') change(el, root);
        else {
          const type = kind === 'resume' ? run.type : (el.dataset.m || 'up');
          enter(el, type, root, { h: (heights.get(el) || {}).h ? heights.get(el) : null, t0: kind === 'resume' ? run.t : 0, after: throughGhost && type === 'through' });
        }
      } catch (e) { warn('enter', e); }
    });
    if (route) routePlay(root, ctx.nav, route);
    // A ripple whose control just left inside a ghost (a menu, toolbar or screen that is
    // exiting) fades out with it instead of outliving it over whatever comes next.
    rips.forEach((r) => { if (r.host.isConnected && r.host.closest('#ghosts')) r.fadeNow(); });
  }

  // ---------- ripple (material-web numbers) ----------
  const rips = new Set(); // live ripples: { host, fadeNow }
  // Drawn in #ghosts over the control, clipped to its shape and to its scroll container, so a
  // click that re-renders the control does not cut the ripple off.
  function ripple(host, ev, root) {
    const layer = root.querySelector('#ghosts');
    if (!layer) return;
    const b = box(host, root);
    if (b.w < 1 || b.h < 1) return;
    const cs = getComputedStyle(host);
    const sc = host.parentElement && host.parentElement.closest(SCROLLERS);
    const c = sc ? box(sc, root) : { x: 0, y: 0, w: root.offsetWidth, h: root.offsetHeight };
    const clip = document.createElement('div');
    clip.className = 'm-rip-clip';
    Object.assign(clip.style, { left: c.x + 'px', top: c.y + 'px', width: c.w + 'px', height: c.h + 'px', zIndex: zOf(host, root) });
    const shape = document.createElement('div');
    shape.className = 'm-rip';
    Object.assign(shape.style, { left: b.x - c.x + 'px', top: b.y - c.y + 'px', width: b.w + 'px', height: b.h + 'px', borderRadius: cs.borderRadius, color: cs.color });
    const dot = document.createElement('i');
    const maxDim = Math.max(b.w, b.h), soft = Math.max(0.35 * maxDim, 75), init = Math.max(2, Math.floor(maxDim * 0.2));
    const endScale = (Math.hypot(b.w, b.h) + 10 + soft) / init;
    dot.style.width = dot.style.height = init + 'px';
    shape.appendChild(dot); clip.appendChild(shape); layer.appendChild(clip);
    const sr = root.getBoundingClientRect(), k = kOf(root);
    const kb = ev.clientX == null || (ev.clientX === 0 && ev.clientY === 0);
    const px = kb ? b.w / 2 : (ev.clientX - sr.left) / k - b.x, py = kb ? b.h / 2 : (ev.clientY - sr.top) / k - b.y;
    const end = `translate(${b.w / 2 - init / 2}px, ${b.h / 2 - init / 2}px) scale(${endScale})`;
    if (reduced(root)) dot.style.transform = end;
    else dot.animate([{ transform: `translate(${px - init / 2}px, ${py - init / 2}px) scale(1)` }, { transform: end }], { duration: 450, easing: STD, fill: 'forwards' });
    dot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 105, easing: 'linear', fill: 'forwards' });
    const t0 = performance.now();
    let ended = false, fading = false;
    const rec = { host };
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
    }),
    reduced: () => reduced(screenEl()),
    tokens: () => tokens(screenEl()),
    trace,
  };
})();
