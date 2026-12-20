/*
 * The motion engine. It plays the three motions of css/motion.css and nothing else:
 *
 *   Position  [data-mk][data-m="item"]   an item that keeps its key and has another height on the
 *             page travels there along its column. An item that changes column just appears.
 *   Level     [data-mk][data-m="level"]  a pane, sheet, dialog or menu unfolds out of the control
 *             that opened it and folds back into it. A page below another one (navigation forward
 *             and back) does the same with the whole page. data-home names the control a level
 *             folds into, when that is not the one that opened it.
 *   State     [data-mk][data-mv]         a new value under the same key gets .changed: motion.css
 *             draws a rule under it.
 *
 * app.js calls before(ctx) right before it replaces a layer's DOM and after(ctx) right after;
 * ctx = { layer: 'app' | 'overlay', nav, root, harness, from, to }. from and to are selectors of
 * the control that was used and of the one a page folds back into.
 *
 * What leaves is the old node itself, inert in #ghosts, so renders never touch it. Durations and
 * curves come from motion.css; with reduced motion a level fades and nothing else moves.
 * Nothing here moves focus (app.js owns it).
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

  // The opener's place inside the level. An opener beside or above it leaves a line on that edge,
  // and without an opener the level unfolds from its top edge.
  function fold(level, opener) {
    const o = opener || { x: level.x, y: level.y, w: level.w, h: 0 };
    const within = (v, max) => Math.min(Math.max(v, 0), max) + 'px';
    return `inset(${within(o.y - level.y, level.h)} ${within(level.x + level.w - o.x - o.w, level.w)} ${within(level.y + level.h - o.y - o.h, level.h)} ${within(o.x - level.x, level.w)})`;
  }
  const opening = (root, level, opener) => (reduced(root) ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: fold(level, opener) }, { clipPath: FULL }]);
  function unfold(root, el, key, frames, at = 0) {
    const run = el.animate(frames, token(root, 'level-in')), was = unfolding.get(key);
    run.currentTime = at;
    unfolding.set(key, { run, frames });
    if (was) was.run.cancel();
    run.onfinish = run.oncancel = () => {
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
  function leave(root, wrap, level, opener) {
    const frames = opening(root, level, opener).reverse();
    const run = wrap.animate(frames, { ...token(root, 'level-out'), fill: 'forwards' });
    run.onfinish = () => wrap.remove();
  }
  const scrolled = (els) => els.flatMap((e) => (e.querySelectorAll ? [e, ...e.querySelectorAll('[data-keep-scroll]')] : [])).filter((e) => e.scrollTop).map((e) => [e, e.scrollTop]);
  const scrollBack = (list) => list.forEach(([e, y]) => { e.scrollTop = y; });

  // ---------- around a render ----------
  function before(ctx) {
    const { root } = ctx;
    if (ctx.harness) { reset(); old = null; return; }
    const from = find(root, ctx.from);
    old = { items: {}, values: {}, levels: new Map(), from: from && box(from, root) };
    all(ctx, '[data-m="item"]').forEach((el) => { old.items[el.dataset.mk] = box(el, root); });
    all(ctx, '[data-mv]').forEach((el) => { old.values[el.dataset.mk] = el.dataset.mv; });
    all(ctx, '[data-m="level"]').forEach((el) => {
      const shells = [];
      for (let a = el.parentElement; a !== root; a = a.parentElement) shells.unshift(a);
      old.levels.set(el.dataset.mk, { el, b: box(el, root), z: getComputedStyle(el).zIndex, shells, home: el.dataset.home, scrolls: scrolled([el]) });
    });
    if (ctx.nav === 'forward' || ctx.nav === 'back') {
      const body = root.querySelector('#appbody'), nodes = [...body.childNodes];
      old.page = { nodes, cls: body.className, b: box(body, root), scrolls: scrolled(nodes) };
    }
  }

  function after(ctx) {
    const { root } = ctx;
    if (!old) return;
    all(ctx, '[data-mv]').forEach((el) => {
      const v = old.values[el.dataset.mk];
      if (v !== undefined && v !== el.dataset.mv) el.classList.add('changed');
    });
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
      unfold(root, el, key, opening(root, box(el, root), old.from));
    });
    old.levels.forEach((l, key) => {
      if (now.has(key) || ctx.nav) return;
      const g = ghost(root, [l.el], l.shells, l.b);
      g.style.zIndex = l.z === 'auto' ? 2 : l.z; // 1 is the page (#appbody)
      scrollBack(l.scrolls);
      const home = find(root, l.home || openers[key]);
      leave(root, g, l.b, home && box(home, root));
    });

    if (old.page) {
      const { nodes, cls, b, scrolls } = old.page, shell = document.createElement('div');
      shell.className = cls;
      root.querySelectorAll('#ghosts > .m-ghost').forEach((g) => g.remove());
      const wrap = ghost(root, nodes, [shell], b, ctx.nav === 'forward' ? 'page under' : 'page over');
      scrollBack(scrolls);
      const body = root.querySelector('#appbody');
      if (ctx.nav === 'forward') unfold(root, body, 'page', opening(root, b, old.from));
      else {
        if (unfolding.has('page')) unfolding.get('page').run.cancel();
        const home = find(root, ctx.to);
        leave(root, wrap, b, home && box(home, root));
      }
    }
    old = null;
  }
  function reset() {
    unfolding.forEach(({ run }) => run.cancel());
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
