/*
 * The motion engine. It plays the second and the third motion of css/motion.css, and marks what the fourth
 * draws a line under:
 *
 *   Unfold  [data-mk][data-m="level"]  a pane, sheet, dialog or menu opens out of the control that was used
 *           and folds back into it, also from the middle of opening. A control outside of it cannot be its
 *           starting point: then it opens from its nearest edge, over its whole width. A page below another one
 *           (navigation forward and back) does the same with the whole page. The edge of the paper is
 *           drawn while it moves. data-home names the control a level folds into, when that is not the
 *           one that opened it.
 *   Shift   [data-mk][data-m="item"]   an item that keeps its key and has another height on the page
 *           travels there along its column. An item that changes column just appears.
 *   Stroke  [data-mk][data-mv]         a new value under the same key gets .changed: motion.css draws a
 *           line under it.
 *
 * app.js calls before(ctx) right before it replaces a layer's DOM and after(ctx) right after;
 * ctx = { layer: 'app' | 'overlay', nav, root, harness, quick, from, to }. from and to are selectors of
 * the control that was used and of the one a page folds back into. quick: from the keyboard, so
 * nothing travels or unfolds.
 *
 * What leaves is the old node itself, inert in #ghosts, so renders never touch it. Durations and
 * curves come from motion.css. With reduced motion only what is new fades in, on paper of its own, and what
 * leaves is gone at once: two pages never show through each other. Nothing here moves focus (app.js owns it).
 */
(function () {
  const { box } = UI;
  const SCOPES = { app: ['#appbody', '#overlay'], overlay: ['#overlay'] };
  const FULL = 'inset(0px 0px 0px 0px)';
  const unfolding = new Map(); // key -> { run, frames }: levels that are opening
  const openers = {};          // key -> selector of the control that opened the level
  let old = null;

  const all = (ctx, sel) => SCOPES[ctx.layer].flatMap((s) => [...ctx.root.querySelectorAll(`${s} ${sel}`)]);
  const find = (root, sel) => { try { return sel ? root.querySelector(sel) : null; } catch { return null; } };
  const reduced = (root) => root.classList.contains('rm');
  function token(root, name) {
    const css = getComputedStyle(root), d = css.getPropertyValue(`--${name}-d`).trim();
    return { duration: parseFloat(d) * (d.endsWith('ms') ? 1 : 1000) || 0, easing: css.getPropertyValue(`--${name}-e`).trim() || 'linear' };
  }

  // The opener's place inside the level. Without one, or with one outside, it is the nearest edge: the foot of
  // the screen for a sheet that stands on it, else the top or the bottom, whichever the opener is nearer to.
  function fold(level, opener) {
    const inside = opener && opener.x < level.r && opener.r > level.x && opener.y < level.b && opener.b > level.y;
    const low = level.foot || (opener && opener.y >= level.b);
    const o = inside ? opener : { x: level.x, y: low ? level.b : level.y, w: level.w, h: 0 };
    const within = (v, max) => Math.min(Math.max(v, 0), max) + 'px';
    return `inset(${within(o.y - level.y, level.h)} ${within(level.x + level.w - o.x - o.w, level.w)} ${within(level.y + level.h - o.y - o.h, level.h)} ${within(o.x - level.x, level.w)})`;
  }
  const opening = (root, level, opener) => (reduced(root) ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: fold(level, opener) }, { clipPath: FULL }]);
  // The place of a level, and whether it stands on the foot of the screen.
  const place = (el, root) => { const b = box(el, root); return { ...b, foot: b.b > root.offsetHeight - 40 && b.y > 60 }; };
  // The edge of the paper: a line that moves with the clip and is gone when the level rests.
  function edge(root, b, frames, timing, z) {
    if (!frames[0].clipPath) return null;
    const hold = document.createElement('div'), line = document.createElement('i');
    hold.className = 'm-ghost';
    Object.assign(hold.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px', zIndex: z });
    line.className = 'm-edge'; hold.append(line); root.querySelector('#ghosts').append(hold);
    const run = line.animate(frames.map((f) => ({ inset: f.clipPath.replace(/^inset\(|\)$/g, '') })), { ...timing, fill: 'forwards' });
    run.onfinish = run.oncancel = () => hold.remove();
    return run;
  }
  function unfold(root, el, key, frames, at = 0) {
    const timing = token(root, 'level-in'), run = el.animate(frames, timing), was = unfolding.get(key), z = getComputedStyle(el).zIndex;
    const line = edge(root, box(el, root), frames, timing, z === 'auto' ? 2 : Number(z) + 1);
    [run, line].forEach((r) => { if (r) r.currentTime = at; });
    unfolding.set(key, { run, frames, line });
    if (was) { was.run.cancel(); if (was.line) was.line.cancel(); }
    run.onfinish = run.oncancel = () => {
      if (line) line.cancel();
      if ((unfolding.get(key) || {}).run !== run) return;
      unfolding.delete(key);
      if (key === 'page') root.querySelectorAll('#ghosts > .under').forEach((g) => g.remove());
    };
  }

  // ---------- what leaves ----------
  // Copies of the old ancestors keep the styles of the old place. Around a level they make no box.
  function ghost(root, nodes, shells, b, cls = '') {
    const wrap = document.createElement('div');
    wrap.className = ('m-ghost ' + cls).trim();
    wrap.inert = true;
    Object.assign(wrap.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' });
    let at = wrap;
    shells.forEach((s) => { const c = s.cloneNode(false); if (!cls) c.style.display = 'contents'; at.append(c); at = c; });
    at.append(...nodes);
    wrap.querySelectorAll('[id], [data-act], [data-mk]').forEach((n) => ['id', 'data-act', 'data-mk'].forEach((a) => n.removeAttribute(a)));
    root.querySelector('#ghosts').append(wrap);
    return wrap;
  }
  // half: the clip of a level that was still opening. It goes back from there.
  function leave(root, wrap, level, opener, half) {
    const [shut, open] = opening(root, level, opener), frames = [half ? { clipPath: half } : open, shut], timing = token(root, 'level-out');
    edge(root, level, frames, timing, (Number(wrap.style.zIndex) || 2) + 1);
    wrap.animate(frames, { ...timing, fill: 'forwards' }).onfinish = () => wrap.remove();
  }
  const clip = (el, key) => { const c = unfolding.has(key) && getComputedStyle(el).clipPath; return c && c.startsWith('inset') ? c : null; };
  const scrolled = (els) => els.flatMap((e) => (e.querySelectorAll ? [e, ...e.querySelectorAll('[data-keep-scroll]')] : [])).filter((e) => e.scrollTop).map((e) => [e, e.scrollTop]);
  const scrollBack = (list) => list.forEach(([e, y]) => { e.scrollTop = y; });

  // ---------- around a render ----------
  function before(ctx) {
    const { root } = ctx;
    if (ctx.harness) { reset(); old = null; return; }
    const from = find(root, ctx.from);
    if (ctx.quick) reset();
    old = { items: {}, values: {}, levels: new Map(), from: from && box(from, root) };
    all(ctx, '[data-m="item"]').forEach((el) => { old.items[el.dataset.mk] = box(el, root); });
    all(ctx, '[data-mv]').forEach((el) => { old.values[el.dataset.mk] = el.dataset.mv; });
    all(ctx, '[data-m="level"]').forEach((el) => {
      const shells = [];
      for (let a = el.parentElement; a !== root; a = a.parentElement) shells.unshift(a);
      old.levels.set(el.dataset.mk, { el, b: place(el, root), half: clip(el, el.dataset.mk), z: getComputedStyle(el).zIndex, shells, home: el.dataset.home, scrolls: scrolled([el]) });
    });
    if (ctx.nav === 'forward' || ctx.nav === 'back') {
      const body = root.querySelector('#appbody'), nodes = [...body.childNodes];
      old.page = { nodes, cls: body.className, b: box(body, root), half: clip(body, 'page'), scrolls: scrolled(nodes) };
    }
  }

  function after(ctx) {
    const { root } = ctx;
    if (!old) return;
    all(ctx, '[data-mv]').forEach((el) => {
      const v = old.values[el.dataset.mk];
      if (v !== undefined && v !== el.dataset.mv) el.classList.add('changed');
    });
    if (ctx.quick) { old = null; return; }
    if (!ctx.nav && !reduced(root)) all(ctx, '[data-m="item"]').forEach((el) => {
      const a = old.items[el.dataset.mk], b = a && box(el, root);
      if (a && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) > 1) el.animate([{ transform: `translateY(${a.y - b.y}px)` }, { transform: 'none' }], token(root, 'position'));
    });

    const now = new Map(all(ctx, '[data-m="level"]').map((el) => [el.dataset.mk, el]));
    now.forEach((el, key) => {
      const was = old.levels.get(key), going = unfolding.get(key);
      // A render in the middle of the motion goes on from where it was.
      if (was && going) unfold(root, el, key, going.frames, going.run.currentTime);
      if (was) return;
      openers[key] = ctx.from;
      unfold(root, el, key, opening(root, place(el, root), old.from));
    });
    old.levels.forEach((l, key) => {
      if (now.has(key) || ctx.nav || reduced(root)) return;
      const g = ghost(root, [l.el], l.shells, l.b);
      g.style.zIndex = l.z === 'auto' ? 2 : l.z; // 1 is the page (#appbody)
      scrollBack(l.scrolls);
      const home = find(root, l.home || openers[key]);
      leave(root, g, l.b, home && box(home, root), l.half);
    });

    if (old.page && reduced(root)) {
      const body = root.querySelector('#appbody');
      if (ctx.nav === 'forward') unfold(root, body, 'page', opening(root)); // back is where one was
    } else if (old.page) {
      const { nodes, cls, b, half, scrolls } = old.page, shell = document.createElement('div');
      shell.className = cls;
      root.querySelectorAll('#ghosts > .m-ghost').forEach((g) => g.remove());
      const wrap = ghost(root, nodes, [shell], b, ctx.nav === 'forward' ? 'page under' : 'page over');
      scrollBack(scrolls);
      const body = root.querySelector('#appbody');
      if (ctx.nav === 'forward') unfold(root, body, 'page', opening(root, b, old.from));
      else {
        if (unfolding.has('page')) unfolding.get('page').run.cancel();
        const home = find(root, ctx.to);
        leave(root, wrap, b, home && box(home, root), half);
      }
    }
    old = null;
  }
  function reset() {
    unfolding.forEach(({ run, line }) => { run.cancel(); if (line) line.cancel(); });
    unfolding.clear();
    document.querySelectorAll('#ghosts > .m-ghost').forEach((g) => g.remove());
  }

  // ---------- input during a motion ----------
  // A clipped level takes no taps where it has not unfolded yet. A tap therefore finishes the
  // motion at once and goes to what is now under the finger. The second click of a double click
  // was not meant for what has just opened (app.js drops it).
  let hurried = false;
  document.addEventListener('pointerdown', () => {
    hurried = unfolding.size > 0;
    [...unfolding.values()].forEach(({ run }) => run.finish());
  }, true);
  document.addEventListener('click', (ev) => {
    if (!hurried || !ev.isTrusted || ev.detail > 1) return;
    hurried = false;
    const el = document.elementFromPoint(ev.clientX, ev.clientY);
    if (!el || el.contains(ev.target)) return;
    ev.preventDefault(); ev.stopPropagation();
    const field = el.closest('input, textarea');
    if (field) field.focus();
    el.click();
  }, true);

  window.Motion = { before, after, reset };
})();
