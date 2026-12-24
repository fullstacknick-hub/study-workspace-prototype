/*
 * Drawing, actions and motion. A page is a layer that grew out of the tile it was opened from; one spring, 0 to 1,
 * drives all of it (place), so it can be caught by a finger, turned round and let go at any point.
 */
(function () {
  const { S, D, P, C, Src, w } = M, { Spring, soft, drop } = Motion;
  const $ = (id) => document.getElementById(id), root = $('root'), base = $('base'), pages = $('pages'), over = $('over');
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => S.motion === 'reduced' || (S.motion !== 'full' && mq.matches);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), all = (el, s) => [...el.querySelectorAll(s)];
  const box = (el) => { const r = el.getBoundingClientRect(), o = root.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
  const top = () => S.stack[S.stack.length - 1];

  // ---------- drawing ----------
  const sig = (el) => { const c = el && el.closest('[data-act], [data-input], [data-f], .ticks'); return !c ? null : c.id ? '#' + c.id : c.tagName.toLowerCase() + (c.className === 'ticks' ? '.ticks' : '') + Object.entries(c.dataset).filter(([k]) => ['act', 'id', 'pid', 'to', 'input', 'by', 'key', 'v', 'sheet', 'f', 'do'].includes(k)).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join(''); };
  // Digits roll from what stood there before.
  function setRoll(el, n) {
    const to = String(n), from = el.dataset.n; if (to === from) return;
    if (el.children.length !== to.length) { el.innerHTML = [...to].map((d) => el.firstElementChild.outerHTML).join(''); [...el.children].forEach((d, i) => d.firstElementChild.style.setProperty('--n', from.padStart(to.length, '0').slice(-to.length)[i])); void el.offsetWidth; }
    [...el.children].forEach((d, i) => { d.firstElementChild.style.setProperty('--n', to[i]); d.dataset.d = to[i]; }); el.dataset.n = to; el.nextElementSibling.textContent = to;
  }
  // Long questions step down the ladder of sizes; what still does not fit scrolls inside the tile and fades out.
  // Lines are counted, not the height of the letters: that differs from font to font, and shrinks while a tile is still growing in.
  function fit(el) {
    all(el, '.item .tx, .item .ex, .article .tx').forEach((x) => x.classList.toggle('long-fade', x.scrollHeight > x.clientHeight + 3));
    all(el, '[data-fit]').forEach((q) => {
      const sizes = q.dataset.fit.split(','), tile = q.classList.contains('q');
      for (const s of sizes) {
        q.classList.remove('f56', 'f40', 'f28', 'long-fade'); q.classList.add('f' + s);
        const line = parseFloat(getComputedStyle(q).lineHeight), r = document.createRange(); r.selectNodeContents(q);
        const n = Math.round(r.getBoundingClientRect().height / (q.getBoundingClientRect().width / q.offsetWidth || 1) / line);
        if (n <= (tile ? 7 : 5) && (!tile || n * line <= q.clientHeight + 2)) return;
      }
      if (tile && q.scrollHeight > q.clientHeight + 2) q.classList.add('long-fade');
    });
  }
  function paint(el, html) {
    const rolls = {}, scrolls = {}, knobs = {}, had = el.contains(document.activeElement) ? document.activeElement : null, f = sig(had), sel = had && 'selectionStart' in had ? had.selectionStart : null;
    all(el, '[data-roll]').forEach((x) => { rolls[x.dataset.roll] = x.dataset.n; }); all(el, '[data-scroll]').forEach((x) => { scrolls[x.dataset.scroll] = x.scrollTop; });
    all(el, '[data-knob]').forEach((x) => { knobs[x.dataset.knob] = x.style.getPropertyValue('--i'); });
    el.innerHTML = html;
    fit(el);
    // The black block of a row of choices slides from what was chosen before; its front edge goes first.
    all(el, '[data-knob]').forEach((x) => { const was = knobs[x.dataset.knob], i = x.style.getPropertyValue('--i'); if (was === undefined || was === i || calm()) return; x.style.setProperty('--i', was); void x.offsetWidth; x.dataset.way = +i > +was ? 'on' : 'back'; x.style.setProperty('--i', i); });
    all(el, '[data-scroll]').forEach((x) => { if (scrolls[x.dataset.scroll]) x.scrollTop = scrolls[x.dataset.scroll]; edges(x); });
    all(el, '[data-roll]').forEach((x) => { const was = rolls[x.dataset.roll], n = x.dataset.n; if (was && was !== n && was.length === n.length) { [...x.children].forEach((d, i) => d.firstElementChild.style.setProperty('--n', was[i])); void x.offsetWidth; x.dataset.n = was; setRoll(x, n); } });
    const back = f && el.querySelector(f); if (back) { back.focus({ preventScroll: true }); if (sel !== null && back.setSelectionRange) back.setSelectionRange(sel, sel); }
  }
  // move: items that change place travel there; the others appear.
  function drawBase(move) {
    const was = {}; if (move && !calm()) all(base, '[data-key]').forEach((x) => { was[x.dataset.key] = box(x); });
    const y = base.scrollTop; paint(base, V[S.view]()); base.scrollTop = y; edges(base);
    $('mini').textContent = t('nav.' + S.view);
    if (move && !calm()) all(base, '[data-key]').forEach((x) => { const a = was[x.dataset.key], b = box(x); if (a && a.w === b.w && Math.hypot(a.x - b.x, a.y - b.y) > 1 && !x.parentElement.closest('[data-key]')) x.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)` }, { transform: 'none' }], soft); else if (!a && Object.keys(was).length) x.animate([{ transform: 'translateY(-28px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], soft); });
  }
  const mounted = {}; // what a page still needs once it stands in the document: a canvas, a place on a dial
  const drawNav = () => paint($('nav'), V.nav());
  function drawLayer(l) { l.el.className = 'page' + (V.cls[l.route.kind] ? ' ' + V.cls[l.route.kind](l.route) : '') + (l.route.kind === 'reader' ? ` reads paper-${S.read.paper}` : '') + (l.el.classList.contains('moving') ? ' moving' : ''); paint(l.in, V[l.route.kind](l.route)); if (l.route.kind === 'reader') follow(l); if (mounted[l.route.kind]) mounted[l.route.kind](l); }
  const draw = () => { drawBase(); drawNav(); S.stack.forEach(drawLayer); if (S.sheet) paint(over.querySelector('.sheet'), V.sheet(S.sheet)); };
  // The first time a page is seen its tiles take their places, from the top left on.
  // way: from which side they come, when the student went along the bar.
  function arrive(way = 0) {
    if (calm()) { base.classList.add('fadein'); setTimeout(() => base.classList.remove('fadein'), 200); return; }
    all(base, '.head, .pills, .seg, .tile:not(.item *), .hd').map((el) => ({ el, b: box(el) })).filter(({ b }) => b.y < innerHeight).sort((a, b) => a.b.y + a.b.x / 2 - b.b.y - b.b.x / 2)
      .forEach(({ el }, i, l) => el.animate([{ transform: way ? `translateX(${way * 64}px) scale(.97)` : 'translateY(28px) scale(.95)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: drop.easing, delay: (i / l.length) * 140, fill: 'backwards' }));
  }

  // ---------- edges, title, end of the list ----------
  function edges(el) {
    const y = el.scrollTop, k = el === base ? clamp((y - 24) / 44) : 0;
    el.style.setProperty('--mf', 24 * clamp(y / 24) + 'px'); el.style.setProperty('--mb', 24 * clamp((el.scrollHeight - el.clientHeight - y) / 24) + 'px');
    if (el.dataset.scroll === 'reader') { const b = top() && top().in.querySelector('[data-topbar]'); el.style.setProperty('--mt', b && !b.classList.contains('away') ? 76 * clamp(y / 40) + 'px' : '0px'); }
    if (el !== base) return;
    el.style.setProperty('--mt', 52 * k + 'px'); $('mini').style.opacity = S.stack.length ? 0 : k;
    const h = base.querySelector('[data-big]'); if (h) { h.style.transform = `scale(${1 - 0.5 * k})`; h.style.opacity = 1 - k; }
  }
  document.addEventListener('scroll', (ev) => {
    const el = ev.target; if (!(el instanceof Element) || !el.matches('[data-scroll]')) return;
    edges(el);
    if (el.dataset.scroll !== 'reader') return;
    const l = top(), bar = l && l.in.querySelector('[data-topbar]'), y = el.scrollTop; if (!bar || l.jumping) return;
    if (Math.abs(y - (l.y || 0)) > 6) { bar.classList.toggle('away', y > (l.y || 0) && y > 90); l.y = y; edges(el); }
    follow(l); hidePick();
  }, true);
  const pull = new Spring(0, (y) => { if (pull && pull.el) pull.el.style.transform = y ? `translateY(${y}px)` : ''; }, { k: 300, z: 0.9, eps: 0.1 });
  document.addEventListener('wheel', (ev) => {
    const el = ev.target.closest('[data-scroll]'); if (!el || calm() || ev.ctrlKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    const end = el.scrollTop + el.clientHeight >= el.scrollHeight - 1; if ((ev.deltaY < 0 && el.scrollTop > 0) || (ev.deltaY > 0 && !end)) return;
    if (pull.el && pull.el !== el) pull.set(0); pull.el = el; pull.x -= ev.deltaY * 0.12 * (1 - clamp(Math.abs(pull.x) / 60)); pull.to(0);
  }, { passive: true });

  // ---------- 1. a tile becomes the page ----------
  const ground = (el) => { for (let e = el; e; e = e.parentElement) { if (e.matches('.hd')) return getComputedStyle(e.querySelector('.lid'), '::before').backgroundColor; const lid = e.classList.contains('dot') ? e.firstElementChild : e, c = getComputedStyle(lid).backgroundColor; if (!/rgba|transparent| \/ /.test(c)) return c; } return 'transparent'; };
  // What stands round the tile: it draws back while the tile grows. Only what is on the screen.
  function around(from) {
    const list = all(base, '.head, .pills, .seg, .tile, .hd, .strips li, .daily h2').filter((e) => !e.contains(from) && !from.contains(e));
    return list.filter((e) => !list.some((x) => x !== e && x.contains(e))).map((el) => ({ el, b: box(el) })).filter(({ b }) => b.y < innerHeight && b.y + b.h > 0);
  }
  function ready(l) {
    const below = S.stack[S.stack.indexOf(l) - 1], where = below ? below.in : base;
    if (!below) all(base, '[style*="transform"], [style*="opacity"]').forEach((e) => { if (!e.matches('[data-big]')) { e.style.transform = ''; e.style.opacity = ''; } });
    const from = (l.key && where.querySelector(`[data-tile="${l.key}"]`)) || (l.sig && (where.querySelector(l.sig) || (!below && $('nav').querySelector(l.sig)))) || (!below && l.key && where.querySelector('[data-key="hero"]'));
    let r = { x: innerWidth / 2 - 28, y: innerHeight / 2 - 28, w: 56, h: 56 }; l.around = []; l.ghost?.remove(); l.ghost = null; l.back = null; l.radius = 28;
    if (from) {
      if (!below && !from.closest('#nav')) { const q = box(from); if (q.y > innerHeight - 80 || q.y + q.h < 60) from.scrollIntoView({ block: 'center' }); }
      r = box(from); const cs = getComputedStyle(from), bg = ground(from); l.radius = from.matches('.strip') ? 0 : from.matches('.dot, .round, .field') ? r.w / 2 : 14; l.tint.style.background = bg;
      const g = from.cloneNode(true); g.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); g.className += ' ghost'; g.inert = true; g.setAttribute('aria-hidden', 'true');
      Object.assign(g.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', color: cs.color, background: 'none', transform: '', opacity: 1 }); ['--c', '--ct', '--cb', '--cbt'].forEach((v) => { if (cs.getPropertyValue(v)) g.style.setProperty(v, cs.getPropertyValue(v)); });
      l.tint.after(g); l.ghost = g; l.back = from; if (!below) l.around = around(from);
      const a = from.querySelector('[data-title]'), b = l.in.querySelector('[data-shared]');
      l.title = a && b ? { b, a: box(a), z: box(b), s: parseFloat(getComputedStyle(a).fontSize) / parseFloat(getComputedStyle(b).fontSize), c: getComputedStyle(a).color } : null;
      if (l.title) { const x = g.querySelector('[data-title]'); if (x) x.style.visibility = 'hidden'; }
    } else l.title = null;
    l.rect = r; l.el.classList.add('moving');
  }
  function place(l, p) {
    const { rect: r } = l, W = root.clientWidth, H = root.clientHeight, q = 1 - p, c = clamp(p); l.p = p;
    l.el.style.clipPath = `inset(${r.y * q}px ${(W - r.x - r.w) * q}px ${(H - r.y - r.h) * q}px ${r.x * q}px round ${Math.max(0, l.radius * q)}px)`;
    l.tint.style.opacity = 1 - clamp(c * 1.5 - 0.2); l.el.style.setProperty('--o', clamp((c - 0.35) / 0.5));
    if (l.ghost) l.ghost.style.opacity = 1 - clamp(c * 3);
    if (l.title) { const { b, a, z, s, c: col } = l.title; b.style.transformOrigin = '0 0'; b.style.position = 'relative'; b.style.zIndex = 2; b.style.transform = `translate(${(a.x - z.x) * q}px, ${(a.y - z.y) * q}px) scale(${1 + (s - 1) * q})`; b.style.color = `color-mix(in srgb, var(--ink) ${c * 100}%, ${col})`; }
    const mx = r.x + r.w / 2, my = r.y + r.h / 2;
    l.around.forEach(({ el, b }) => { const dx = b.x + b.w / 2 - mx, dy = b.y + b.h / 2 - my, d = Math.hypot(dx, dy) || 1; el.style.transform = `translate(${(dx / d) * 110 * p}px, ${(dy / d) * 110 * p}px)`; el.style.opacity = 1 - clamp(c * 1.6); });
  }
  function settle(l) { // the page fills the screen
    l.el.classList.remove('moving'); l.el.style.clipPath = ''; l.tint.style.opacity = 0; l.ghost?.remove(); l.ghost = null; if (l.title) Object.assign(l.title.b.style, { transform: '', color: '', position: '', zIndex: '' });
    l.around.forEach(({ el }) => { el.style.transform = ''; el.style.opacity = ''; }); base.inert = true; $('nav').hidden = true; S.stack.forEach((x) => { x.el.inert = x !== l; });
  }
  function open(route, from) {
    hidePick(); const el = document.createElement('section'); el.className = 'page'; el.innerHTML = '<div class="tint"></div><div class="in"></div>'; pages.append(el);
    const tile = from && from.closest('[data-tile]'), l = { route, el, in: el.lastElementChild, tint: el.firstElementChild, key: tile && tile.dataset.tile, sig: sig(from), p: 0 };
    S.stack.push(l); drawLayer(l); if (route.kind === 'reader') { if (route.pid) show(l, route.pid); else if (route.at) resume(l, route.at); }
    l.spring = new Spring(0, (p) => place(l, p)); const target = () => { const h = l.in.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } tell(); };
    if (calm()) { l.around = []; el.animate([{ opacity: 0 }, { opacity: 1 }], 150); settle(l); l.spring.x = 1; return target(); }
    ready(l); place(l, 0); l.spring.to(1).then((ok) => { if (ok) { settle(l); target(); } });
  }
  function close(v) {
    const l = top(); if (!l || l.closing) { if (l) return; return; } l.closing = true; hidePick(); shutSheet();
    const i = S.stack.indexOf(l), below = S.stack[i - 1]; if (below) drawLayer(below); else drawBase(); base.inert = !!below; if (!below) $('nav').hidden = false; if (below) below.el.inert = false;
    const gone = () => { l.around.forEach(({ el }) => { el.style.transform = ''; el.style.opacity = ''; }); l.el.remove(); S.stack = S.stack.filter((x) => x !== l); edges(base); const f = l.back && l.back.isConnected ? l.back : (below ? below.in : base).querySelector('h1'); if (f) { if (!f.matches('button')) f.tabIndex = -1; f.focus({ preventScroll: true }); } tell(); };
    if (calm()) { l.around = []; l.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' }).finished.then(gone); return; }
    ready(l); place(l, l.spring.x); l.spring.to(0, v).then((ok) => { if (ok) gone(); });
  }
  // A finger from the left edge holds the page and can put it back.
  root.addEventListener('pointerdown', (ev) => {
    const l = top(); if (!l || calm() || S.sheet || ev.clientX > 22 || l.closing) return;
    const x0 = ev.clientX; let x = x0, at = ev.timeStamp, v = 0, on = false;
    const move = (e) => { if (!on && e.clientX - x0 < 8) return; if (!on) { on = true; if (S.stack.length === 1) drawBase(); ready(l); l.spring.stop(); } v = (e.clientX - x) / Math.max(1, e.timeStamp - at) * 1000; x = e.clientX; at = e.timeStamp; l.spring.x = clamp(1 - ((x - x0) / innerWidth) * 0.9); place(l, l.spring.x); e.preventDefault(); };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!on) return; const s = -v / innerWidth; if (l.spring.x + s * 0.2 < 0.7) close(s); else l.spring.to(1, s).then((ok) => { if (ok) settle(l); }); };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });

  // ---------- 2. the seam between two pages ----------
  function seam(l, dir, change) {
    const old = l.in.querySelector('.scroll'); if (l.seam) l.seam.end();
    if (calm()) { change(); l.in.querySelector('.scroll').animate([{ opacity: 0 }, { opacity: 1 }], 150); return; }
    const o = box(l.el), b = box(old), y = old.scrollTop, copy = () => { const c = old.cloneNode(true); c.removeAttribute('data-scroll'); Object.assign(c.style, { position: 'absolute', left: 0, top: 0, width: b.w + 'px', height: b.h + 'px', maskImage: 'none', transformOrigin: '0 0' }); return c; };
    const cover = document.createElement('div'), A = document.createElement('div'), B = document.createElement('div'); cover.className = 'seam'; Object.assign(cover.style, { left: b.x - o.x + 'px', top: b.y - o.y + 'px', width: b.w + 'px', height: b.h + 'px', right: 'auto', bottom: 'auto' });
    const a1 = copy(), b1 = copy(); A.append(a1); B.append(b1); cover.append(A, B); cover.inert = true; change();
    const now = l.in.querySelector('.scroll'); l.in.append(cover); a1.scrollTop = b1.scrollTop = y;
    const W = b.w, draw = (p) => {
      const c = clamp(p), x = W * (1 - c), s = Math.min(x, 72 * Math.sin(Math.PI * c)), rest = W - x + s; // rest: what the new page covers, pressed into s
      if (dir > 0) { A.style.clipPath = `inset(0 ${rest}px 0 0)`; Object.assign(B.style, { left: x - s + 'px', width: s + 'px', right: 'auto' }); b1.style.transform = `scaleX(${rest ? s / rest : 0}) translateX(${-(x - s)}px)`; now.style.transform = `translateX(${x}px)`; }
      else { A.style.clipPath = `inset(0 0 0 ${rest}px)`; Object.assign(B.style, { left: W - x + 'px', width: s + 'px', right: 'auto' }); b1.style.transform = `scaleX(${rest ? s / rest : 0})`; now.style.transform = `translateX(${-x}px)`; }
    };
    now.style.zIndex = 1; now.style.position = 'relative';
    const end = () => { sp.stop(); cover.remove(); now.style.transform = now.style.zIndex = now.style.position = ''; l.seam = null; }, sp = new Spring(0, draw, { k: 300, z: 0.9 }); l.seam = { end }; draw(0); sp.to(1).then((ok) => { if (ok) end(); });
  }

  // ---------- 4. the answer turns over ----------
  function flip(l, change) {
    if (calm()) { change(); drawLayer(l); return; }
    const box1 = l.in.querySelector('.scroll'); box1.style.perspective = '1800px'; l.el.classList.add('flat'); let done = false;
    const sp = new Spring(0, (a) => { if (a >= 90 && !done) { done = true; change(); drawLayer(l); l.el.classList.add('flat'); const s = l.in.querySelector('.scroll'); s.style.perspective = '1800px'; s.scrollTop = 0; } l.in.querySelector('.leaf').style.transform = `scale(${1 - 0.08 * Math.sin((clamp(a / 180) * Math.PI))}) rotateY(${a < 90 ? a : a - 180}deg)`; }, { k: 300, z: 0.86, eps: 0.05 });
    sp.to(180).then(() => { l.el.classList.remove('flat'); l.in.querySelector('.leaf').style.transform = ''; l.in.querySelector('.scroll').style.perspective = ''; const h = l.in.querySelector('.score, .question'); if (h) h.focus({ preventScroll: true }); });
  }

  // ---------- 3. a course opens and closes ----------
  function fold(id) {
    const shut = !S.folded[id], sec = base.querySelector(`[data-key="course-${id}"]`), part = sec.querySelector('.fold'); S.folded[id] = shut; sec.querySelector('.hdb').setAttribute('aria-expanded', !shut);
    if (calm()) { part.hidden = shut; part.animate([{ opacity: 0 }, { opacity: 1 }], 150); return; }
    if (part.run) { part.run.forEach((a) => a.reverse()); return; } // turned round on the way
    part.hidden = false; const list = [...part.firstElementChild.children], h = part.offsetHeight, end = drop.duration + (list.length - 1) * 30; part.style.overflow = 'clip'; part.style.overflowClipMargin = '4px';
    const run = [part.animate([{ height: 0 }, { height: h + 'px' }], { duration: end, easing: soft.easing, fill: 'both' })].concat(list.map((el, i) => el.animate([{ transform: `translateY(${-el.offsetTop + part.offsetTop - el.offsetHeight * 0.7}px) scale(.86)`, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }], { duration: drop.duration, delay: i * 30, endDelay: end - drop.duration - i * 30, easing: drop.easing, fill: 'both' })));
    part.run = run; if (shut) run.forEach((a) => { a.currentTime = end; a.reverse(); });
    const finish = () => { if (run[0].playState !== 'finished') return; run.forEach((a) => a.cancel()); part.run = null; part.style.overflow = ''; part.hidden = !!S.folded[id]; }; run[0].onfinish = finish;
  }

  // ---------- 5. a source is picked up and put into a course ----------
  let ate = false;
  base.addEventListener('pointerdown', (ev) => {
    const el = ev.target.closest('[data-drag]'); if (!el || ev.button) return;
    const x0 = ev.clientX, y0 = ev.clientY, touch = ev.pointerType !== 'mouse'; let h = null, timer = touch ? setTimeout(() => lift(), 380) : 0, x = x0, y = y0, at = ev.timeStamp, vx = 0, vy = 0, over1 = null;
    const lift = () => {
      const b = box(el), c = el.cloneNode(true); c.className += ' held'; Object.assign(c.style, { width: b.w + 'px', height: b.h + 'px' }); root.append(c); ate = true;
      h = { b, c, gx: x - b.x, gy: y - b.y, s: new Spring(1, () => put(), { eps: 0.001 }), px: b.x, py: b.y }; el.classList.add('slot'); root.classList.add('dragging');
      const line = document.createElement('div'); line.className = 'slotline'; Object.assign(line.style, { left: el.offsetLeft + 'px', top: el.offsetTop + 'px', width: b.w + 'px', height: b.h + 'px' }); el.parentElement.style.position = 'relative'; el.parentElement.append(line); h.line = line; put(); if (!calm()) h.s.to(1.03); if (navigator.vibrate) navigator.vibrate(10);
    };
    const put = () => { h.c.style.transform = `translate(${h.px}px, ${h.py}px) scale(${h.s.x})`; };
    const move = (e) => {
      const dt = Math.max(1, e.timeStamp - at); vx = ((e.clientX - x) / dt) * 1000; vy = ((e.clientY - y) / dt) * 1000; x = e.clientX; y = e.clientY; at = e.timeStamp;
      if (!h) { if (Math.hypot(x - x0, y - y0) > 8) { if (touch) return drop1(true); lift(); } else return; }
      h.px = x - h.gx; h.py = y - h.gy; put(); if (e.cancelable) e.preventDefault();
      const o = document.elementsFromPoint(x, y).map((k) => k.closest('[data-course]')).find(Boolean) || null; if (o !== over1) { if (over1) over1.classList.remove('gape'); over1 = o; if (o && o.dataset.course !== Src(el.dataset.drag).courseId) o.classList.add('gape'); }
      if (y < 90) base.scrollTop -= 10; else if (y > innerHeight - 90) base.scrollTop += 10;
    };
    const drop1 = (quit) => {
      clearTimeout(timer); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop); removeEventListener('touchmove', hold);
      if (!h) return; setTimeout(() => { ate = false; }, 0); root.classList.remove('dragging'); const s = Src(el.dataset.drag), to = over1 && !quit ? over1.dataset.course : null, own = to === s.courseId; if (over1) over1.classList.remove('gape');
      const clean = () => { h.c.remove(); h.line.remove(); el.classList.remove('slot'); };
      if (to && !own) {
        const r = box(over1), gx = r.x + r.w / 2 - h.b.w / 2, gy = r.y + r.h / 2 - h.b.h / 2, sx = h.px, sy = h.py, was = s.courseId; over1.classList.add('gape'); const lid = over1;
        const end = () => { lid.classList.remove('gape'); clean(); s.courseId = to; M.save(); drawBase(true); const d = base.querySelector(`[data-dot="${s.id}"]`); if (d) d.classList.add('new'); say(w('movedTo', { c: M.course(to).name }), () => { s.courseId = was; M.save(); drawBase(true); say(w('undone')); }); };
        if (calm()) return end(); const sp = new Spring(0, (p) => { h.c.style.transform = `translate(${sx + (gx - sx) * p}px, ${sy + (gy - sy) * p}px) scale(${Math.max(0, 1.03 - 0.98 * p)})`; h.c.style.opacity = 1 - clamp(p * 1.4 - 0.6); }, { k: 380, z: 0.88, eps: 0.01 }); sp.to(1).then(end); return;
      }
      if (own) { over1.classList.add('shake'); const o = over1; setTimeout(() => o.classList.remove('shake'), 320); say(w('sameCourse')); }
      if (calm()) return clean(); const b = box(el), dx = h.px - b.x, dy = h.py - b.y, d = Math.hypot(dx, dy) || 1, sp = new Spring(1, (p) => { h.c.style.transform = `translate(${b.x + dx * p}px, ${b.y + dy * p}px) scale(${1 + 0.03 * clamp(p)})`; }, { k: 360, z: 0.8, eps: 0.002 }); sp.to(0, clamp((vx * dx + vy * dy) / (d * d), -12, 12)).then(clean); // goes on with the finger's speed
    };
    const up = () => drop1(), stop = () => drop1(true), hold = (e) => { if (h && e.cancelable) e.preventDefault(); };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', stop); addEventListener('touchmove', hold, { passive: false });
  });

  // ---------- the ruler ----------
  function mark(l, i, num, says) {
    const r = l.in.querySelector('.ruler'); if (!r) return; all(r, '.ticks span').forEach((x, j) => x.classList.toggle('at', j === i)); setRoll(r.querySelector('[data-roll]'), num);
    const s = r.querySelector('.ticks'); s.setAttribute('aria-valuenow', i + 1); s.setAttribute('aria-valuetext', says); const b = all(r, '.turn .round'); b[0].classList.toggle('off', i <= 0); b[1].classList.toggle('off', i >= +r.dataset.count - 1);
  }
  const pageOf = (l) => { const s = l.in.querySelector('.scroll'), line = s.clientHeight * 0.4, ps = all(s, '.para'), y = s.getBoundingClientRect().top; if (s.scrollTop + s.clientHeight >= s.scrollHeight - 2) return +ps[ps.length - 1].dataset.page; return +(ps.filter((p) => p.getBoundingClientRect().top - y < line).pop() || ps[0]).dataset.page; };
  function follow(l) { const s = Src(l.route.sid); if (!l.in.querySelector('.ruler') && !l.in.querySelector('.para')) return; const n = pageOf(l); if (S.stack.includes(l) && !l.route.panel) { D.reading[s.id] = { page: n, date: M.TODAY }; s.lastOpened = M.TODAY; s.progress = Math.max(s.progress || 0, Math.min(1, (n - s.firstPage + 1) / s.pages)); } l.page = n; mark(l, n - s.firstPage, n, w('pageOf', { i: n })); }
  function show(l, pid) { const p = l.in.querySelector(`.para[data-pid="${pid}"]`), s = l.in.querySelector('.scroll'); all(s, '.here').forEach((x) => x.classList.remove('here')); if (p) { p.classList.add('here'); s.scrollTop = p.offsetTop - 96; } l.y = s.scrollTop; edges(s); follow(l); }
  // A source goes on at the page where it was left. No passage is lit: nobody asked for one.
  function resume(l, page) { const p = l.in.querySelector(`.para[data-page="${page}"]`), s = l.in.querySelector('.scroll'); if (p && p.previousElementSibling) { l.y = s.scrollTop = p.offsetTop - 96; edges(s); } follow(l); }
  function turnTo(l, kind, j, dir) {
    if (kind === 'card') { const id = S.order[j]; if (id && id !== l.route.id) seam(l, dir, () => { l.route = { kind: 'card', id }; l.key = 'card-' + id; drawLayer(l); l.in.querySelector('.scroll').scrollTop = 0; }); return; }
    const s = Src(l.route.sid), n = s.firstPage + j, have = M.pagesOf(s.id); if (!have.includes(n)) { say(w('noPage', { n })); return follow(l); } if (n === l.page) return follow(l);
    l.jumping = true; seam(l, dir, () => { const p = l.in.querySelector(`.para[data-page="${n}"]`), k = l.in.querySelector('.scroll'); k.scrollTop = p.offsetTop - 96; l.y = k.scrollTop; edges(k); l.page = n; mark(l, j, n, w('pageOf', { i: n })); }); setTimeout(() => { l.jumping = false; }, 80);
  }
  const atOf = (l, kind) => (kind === 'card' ? S.order.indexOf(l.route.id) : l.page - Src(l.route.sid).firstPage);
  function step(kind, by) {
    const l = top(), i = atOf(l, kind); if (kind === 'card') { if (S.order[i + by]) turnTo(l, kind, i + by, by); return; }
    const s = Src(l.route.sid), next = M.pagesOf(s.id).filter((n) => (n - l.page) * by > 0).sort((a, b) => (a - b) * by)[0]; if (next) turnTo(l, kind, next - s.firstPage, by); else say(w('noPage', { n: l.page + by }));
  }
  pages.addEventListener('pointerdown', (ev) => {
    const el = ev.target.closest('.ticks'); if (!el || ev.button) return; const l = top(), r = el.closest('.ruler'), kind = r.dataset.ruler, n = +r.dataset.count, from = atOf(l, kind); let j = from; el.setPointerCapture(ev.pointerId);
    const read = (e) => { const b = el.getBoundingClientRect(), k = clamp(Math.floor(((e.clientX - b.left) / b.width) * n), 0, n - 1); if (k !== j) { j = k; if (navigator.vibrate) navigator.vibrate(4); } const num = kind === 'card' ? M.two(j + 1) : Src(l.route.sid).firstPage + j; mark(l, j, num, kind === 'card' ? w('cardsOf', { i: j + 1, n }) : w('pageOf', { i: num })); };
    const up = () => { el.removeEventListener('pointermove', read); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); if (j !== from) turnTo(l, kind, j, Math.sign(j - from)); }; read(ev); el.addEventListener('pointermove', read); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });

  // ---------- notices, sheets, the selection ----------
  let sayT = 0; const hooks = {};
  function say(text, undo) { const el = $('say'); el.innerHTML = `<span>${M.esc(text)}</span>${undo ? `<button data-act="undo">${w('undo')}</button>` : ''}`; hooks.undo = undo; el.classList.toggle('high', !!S.stack.length); el.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => el.classList.remove('on'), undo ? 9000 : 3600); }
  function sheet(x) {
    if (S.sheet) { S.sheet = x; paint(over.querySelector('.sheet'), V.sheet(x)); return; }
    hidePick(); S.sheet = x; over.innerHTML = '<div class="veil" data-act="sheet-close"></div><div class="sheet glass" role="dialog" aria-modal="true"></div>'; const el = over.lastElementChild, veil = over.firstElementChild; el.innerHTML = V.sheet(x); S.from = sig(document.activeElement); all(root, '.ruler, .nav').forEach((r) => { r.style.visibility = 'hidden'; });
    S.sheetS = new Spring(1, (p) => { el.style.transform = `translate(-50%, ${p * 100}%)`; veil.style.opacity = clamp(1 - p); }, { k: 360, z: 0.88 }); el.style.transform = 'translate(-50%, 100%)';
    const at = () => { const h = el.querySelector('h2'); if (h) h.focus({ preventScroll: true }); }; if (calm()) { S.sheetS.set(0); el.animate([{ opacity: 0 }, { opacity: 1 }], 150); at(); } else { S.sheetS.set(1); S.sheetS.to(0); at(); }
  }
  function shutSheet() { if (!S.sheet) return; S.sheet = null; const parts = [...over.children].filter((x) => x.id !== 'pick'), end = () => { parts.forEach((x) => x.remove()); all(root, '.ruler, .nav').forEach((r) => { r.style.visibility = ''; }); }; const f = S.from && (top() ? top().in : root).querySelector(S.from); if (f) f.focus({ preventScroll: true }); if (calm()) return end(); parts[1].inert = true; parts[0].style.pointerEvents = 'none'; S.sheetS.to(1).then((ok) => { if (ok) end(); }); }
  let pick = null; const hidePick = () => { const p = $('pick'); if (p) { p.remove(); if (pick.whole) all(pages, '.here').forEach((x) => x.classList.remove('here')); } };
  function menu(x, r) {
    pick = x; hidePick(); const el = document.createElement('div'); el.id = 'pick'; el.className = 'glass'; el.innerHTML = ['ask', 'confused', 'make', 'mark', 'more'].map((k) => `<button data-act="sel" data-do="${k}">${w(k === 'more' ? 'moreActs' : k)}</button>`).join(''); over.append(el);
    const o = root.getBoundingClientRect(), W = el.offsetWidth, y = r.top - o.top - 70; el.style.left = clamp(r.left - o.left + r.width / 2 - W / 2, 8, root.clientWidth - W - 8) + 'px'; el.style.top = (y > 12 ? y : Math.min(r.bottom - o.top + 14, root.clientHeight - 160)) + 'px';
    if (!calm()) el.animate([{ transform: 'scale(.9) translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], soft);
  }
  // Selecting is hard to find on a phone, so a touch on a paragraph takes all of it. A second touch puts it down.
  pages.addEventListener('click', (ev) => {
    const l = top(), p = ev.target.closest('.para > p'); if (!l || l.route.kind !== 'reader' || S.sheet || !p || ev.target.closest('button, a') || !getSelection().isCollapsed) return;
    const at = p.parentElement, on = pick && pick.whole && $('pick') && pick.pid === at.dataset.pid; hidePick(); if (on) return; const x = P(at.dataset.pid), y = p.getBoundingClientRect();
    at.classList.add('here'); menu({ pid: x.id, quote: p.matches('.zh') && x.lang !== 'zh' ? x.zh : x.text, whole: true }, { left: y.left, width: y.width, top: y.top, bottom: ev.clientY });
  });
  let selT = 0; document.addEventListener('selectionchange', () => { clearTimeout(selT); selT = setTimeout(() => {
    const l = top(), s = getSelection(); if (!l || l.route.kind !== 'reader' || S.sheet) return; if (!s.rangeCount || s.isCollapsed) { if (!pick || !pick.whole) hidePick(); return; }
    const a = s.anchorNode.parentElement.closest('.para p'), quote = s.toString().replace(/\s+/g, ' ').trim(); if (!a || !l.in.contains(a) || quote.length < 2) return hidePick();
    menu({ pid: a.closest('.para').dataset.pid, quote }, s.getRangeAt(0).getBoundingClientRect());
  }, 140); });
  over.addEventListener('pointerdown', (ev) => { if (ev.target.closest('#pick')) ev.preventDefault(); });
  function panel(x) { const l = top(); l.route.panel = x; if (!x) { shutSheet(); drawLayer(l); return; } if (V.wide()) { const had = l.in.querySelector('.pane'); drawLayer(l); const p = l.in.querySelector('.pane'); if (!had && !calm()) p.animate([{ transform: 'translateX(110%)' }, { transform: 'none' }], soft); } else sheet({ sheet: 'pane', panel: x }); }
  function ask(x) { x.state = 'loading'; panel(x); setTimeout(() => { const l = top(); if (!l || l.route.panel !== x) return; x.state = S.online ? 'done' : 'offline'; if (!S.online && !S.queue.some((q) => q.pid === x.pid)) S.queue.push({ pid: x.pid, quote: x.quote, kind: 'ask' }); panel(x); }, 1300); }
  // A deletion or a change is made at once; Undo puts back what it touched and keeps what came after it (Store.undo).
  function undoable(text, change) { const was = JSON.parse(JSON.stringify(D)); change(); const now = JSON.parse(JSON.stringify(D)); draw(); say(text, () => { Store.undo(D, was, now); M.save(); draw(); say(w('undone')); }); }

  // ---------- actions ----------
  const card = (el) => ({ kind: 'card', id: el.dataset.id });
  const redraw = () => drawLayer(top());
  const ACT = {
    nav(el) { if (S.view === el.dataset.to) return base.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); const l = ['today', 'library', 'projects', 'focus'], way = Math.sign(l.indexOf(el.dataset.to) - l.indexOf(S.view)); S.view = el.dataset.to; S.find = null; S.state = null; base.scrollTop = 0; drawBase(); drawNav(); arrive(way); tell(); },
    no(el) { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 320); say(w(el.dataset.why)); },
    // Every other page: data-to is its name, data-id what it is about.
    go(el) { const { to, id, ...more } = el.dataset; shutSheet(); open({ kind: to, id, ...(more.v && { v: { from: more.v } }) }, el); },
    judge(el) { flip(top(), () => M.judge(el.dataset.id, !!el.dataset.clear)); },
    'open-card'(el) { shutSheet(); open(card(el), el); }, 'open-source'(el) { open({ kind: 'reader', sid: el.dataset.id, at: (D.reading[el.dataset.id] || {}).page }, el); }, 'open-article'(el) { open({ kind: 'article', id: el.dataset.id }, el); },
    source(el) { const pid = el.dataset.pid, id = el.dataset.card, l = top(); if (id && M.rec(id).page !== 'result') M.rec(id).saw = true; if (l && l.route.kind === 'reader' && l.route.sid === P(pid).sourceId) { shutSheet(); show(l, pid); return; } shutSheet(); open({ kind: 'reader', sid: P(pid).sourceId, pid }, el); },
    close: () => close(), more() { S.more = !S.more; drawBase(true); }, tab(el) { S.tab = el.dataset.v; drawBase(); arrive(); }, fold(el) { if (!S.find) fold(el.dataset.id); },
    find() { S.find = ''; drawBase(true); $('find').focus(); }, 'find-close'() { S.find = null; drawBase(true); },
    help(el) { const r = M.rec(el.dataset.id), n = r.help; if (el.classList.contains('off')) return say(t('help.afterAttempt')); if (el.matches('.acts *') && n) return say(w('practiceHelp')); r.help = n + 1; redraw(); const h = all(top().in, '.hint')[n]; if (h) { if (!calm()) h.animate([{ transform: 'translateY(-12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], soft); (h.nextElementSibling || h).scrollIntoView({ block: 'nearest' }); } },
    submit(el) { const id = el.dataset.id; if (!M.rec(id).text.trim()) { say(w('write')); top().in.querySelector('textarea').focus(); return; } flip(top(), () => M.submit(id)); if (navigator.vibrate) navigator.vibrate(24); }, dunno(el) { flip(top(), () => M.submit(el.dataset.id, true)); },
    follow(el) { const id = el.dataset.id; if (!M.rec(id).follow.trim()) return say(w('write')); M.answerFollow(id); redraw(); const s = top().in.querySelector('.change'); if (s) { s.scrollIntoView({ block: 'center' }); if (!calm()) s.animate([{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], soft); } },
    show(el) { M.rec(el.dataset.id).show = true; redraw(); }, again(el) { flip(top(), () => M.retry(el.dataset.id)); }, next(el) { turnTo(top(), 'card', S.order.indexOf(el.dataset.id), 1); },
    step: (el) => step(el.dataset.kind, +el.dataset.by), sheet: (el) => sheet({ ...el.dataset }), 'sheet-close'() { const l = top(); if (l && l.route.panel) panel(null); else shutSheet(); },
    override(el) { M.override(el.dataset.id, el.dataset.to); const y = M.rec(el.dataset.id).why; shutSheet(); redraw(); if (y) say(M.why(y)); },
    read(el) { const { key, v } = el.dataset; S.read[key] = key === 'trans' ? v === 'true' : v; redraw(); sheet(S.sheet); }, size(el) { S.read.size = clamp(S.read.size + +el.dataset.by, 12, 28); redraw(); sheet(S.sheet); },
    made(el) { panel({ kind: 'made', pid: el.dataset.pid }); }, 'pane-close': () => panel(null), retry: () => ask(top().route.panel), 'explain-edit'() { const x = top().route.panel; x.edit = true; panel(x); }, 'explain-save'() { const x = top().route.panel; S.explain[x.pid] = x.text ?? S.explain[x.pid] ?? Content.local(D.ai.explain[x.pid]); x.edit = false; panel(x); },
    sel(el) {
      const x = el.closest('#pick') ? pick : top().route.panel, cid = Src(P(x.pid).sourceId).courseId, go = el.dataset.do; hidePick(); getSelection().removeAllRanges(); const l = top();
      if (go === 'ask') return ask({ kind: 'ask', pid: x.pid, quote: x.quote });
      if (go === 'mark') return sheet({ sheet: 'marks', pid: x.pid, quote: x.quote });
      if (go === 'more') return sheet({ sheet: 'more', pid: x.pid, quote: x.quote });
      const q = x.whole ? M.question(x.pid) : x.quote; if (go === 'make') { const id = M.fresh(cid, x.pid, q, 'new'); if (l.route.panel && !V.wide()) panel(null); redraw(); say(M.told(id), () => { M.drop(id); redraw(); }); return; }
      const c = D.cards.find((k) => k.anchors.includes(x.pid)), id = c ? c.id : M.fresh(cid, x.pid, q, 'new'), y = M.apply(id, { type: 'mark-confused' }); delete S.rec[id]; S.done = S.done.filter((k) => k !== id); if (!S.order.includes(id)) S.order.push(id); S.reason[id] = { key: 'markedToday', p: {} }; if (l.route.kind === 'reader') redraw(); say(M.why(y));
    },
    undo() { const u = hooks.undo; hooks.undo = null; $('say').classList.remove('on'); if (u) u(); },
  };
  let saveT = 0; const keep = (now) => { clearTimeout(saveT); saveT = setTimeout(() => { if (!M.save()) say(w('full')); }, now ? 0 : 400); };
  root.addEventListener('click', (ev) => { const el = ev.target.closest('[data-act]'); if (ate) { ev.preventDefault(); return; } if (el && el.getAttribute('aria-disabled') === 'true' && el.dataset.why) return say(w(el.dataset.why)); if (el && ACT[el.dataset.act]) { ACT[el.dataset.act](el); keep(); } });
  addEventListener('pagehide', () => { if (!M.gone) M.save(); });
  root.addEventListener('pointerdown', (ev) => { const r = ev.target.closest('.round, .strip, .hero'); if (!r || calm()) return; const c = r.matches('.round') ? 'go' : 'run'; r.classList.remove(c); void r.offsetWidth; r.classList.add(c); setTimeout(() => r.classList.remove(c), 360); });
  const typed = {}; // what a page does while the student types
  root.addEventListener('input', (ev) => {
    const el = ev.target, k = el.dataset.input; keep();
    if (el.dataset.f) { const r = top().route; (r.v = r.v || {})[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value; if (typed[r.kind]) typed[r.kind](el, r); return; }
    if (typed[k]) return typed[k](el);
    if (k === 'find') { S.find = el.value; drawBase(); return; }
    if (k === 'answer') { M.rec(el.dataset.id).text = el.value; const b = top().in.querySelector('[data-act=submit]'); b.classList.toggle('wait', !el.value.trim()); const h = top().in.querySelector('.help > .pill.off'); if (h && el.value.trim().length > 7) { h.classList.remove('off'); h.removeAttribute('aria-disabled'); } }
    if (k === 'follow') M.rec(el.dataset.id).follow = el.value; if (k === 'explain') top().route.panel.text = el.value;
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') back();
    const tk = ev.target.closest && ev.target.closest('.ticks'); if (tk && ['ArrowLeft', 'ArrowRight'].includes(ev.key)) { ev.preventDefault(); step(tk.closest('.ruler').dataset.ruler, ev.key === 'ArrowRight' ? 1 : -1); }
  });

  // ---------- the frame round the app ----------
  const tell = () => { if (parent !== window) parent.postMessage({ type: 'app-page', view: S.view, page: top() ? top().route.kind : null }, location.origin); };
  const night = matchMedia('(prefers-color-scheme: dark)'), dark = () => S.theme === 'dark' || (S.theme === 'system' && night.matches);
  // New colours spread out from the place that was touched.
  let touched = null; addEventListener('pointerdown', (ev) => { touched = { x: ev.clientX, y: ev.clientY, t: performance.now() }; }, true);
  function reveal(change) {
    if (!document.startViewTransition || calm() || document.hidden) return change();
    const { x, y } = touched && performance.now() - touched.t < 1500 ? touched : { x: innerWidth / 2, y: innerHeight / 2 }, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), run = document.startViewTransition(change);
    run.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 620, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {}); run.finished.catch(() => {});
  }
  function dress() { I18n.set(S.lang); const h = document.documentElement; h.lang = S.lang === 'zh' ? 'zh-CN' : 'en'; h.className = [dark() ? 'dark' : 'light', 'p-' + S.palette, calm() ? 'rm' : '', S.strips === 'plain' ? 'quiet-strips' : ''].join(' '); }
  addEventListener('message', (ev) => {
    if (ev.origin !== location.origin || !ev.data || ev.data.type !== 'controls') return; const x = ev.data; const look = () => { ['lang', 'theme', 'motion', 'strips'].forEach((k) => { if (x[k]) S[k] = x[k]; }); dress(); }; if ('online' in x) S.online = x.online; if (x.skip) return App.skip(x.skip); if (x.theme && x.theme !== S.theme && !x.go && !x.nextDay) return reveal(() => { look(); draw(); }); look();
    if (x.nextDay) { nextDay(); return; } if ('online' in x && x.online && S.queue.length) setTimeout(ready1, 900);
    if (x.go) { S.stack.forEach((l) => { l.spring.stop(); l.el.remove(); }); S.stack = []; shutSheet(); base.inert = false; $('nav').hidden = false; S.view = ['library', 'projects', 'focus'].includes(x.go) ? x.go : 'today'; S.find = null; S.state = null; base.scrollTop = 0; drawBase(); drawNav(); if (x.go === 'card') first('card'); if (x.go === 'reader') first('reader'); if (x.go.includes(':')) goto(x.go); return; } draw();
  });
  const first = (k) => { const id = S.order.find((x) => !S.done.includes(x)) || S.order[0], el = base.querySelector('.hero'); if (k === 'card') open({ kind: 'card', id }, el); else { S.view = 'library'; drawBase(); drawNav(); open({ kind: 'reader', sid: 's-ch5' }, base.querySelector('[data-tile="src-s-ch5"]')); } };
  // "kind:id" opens a page from the frame or from ?open=. The tile it grows out of is looked for in the library too.
  function goto(q) {
    const i = q.indexOf(':'), k = q.slice(0, i), id = q.slice(i + 1), tile = { card: 'card-', source: 'src-', article: 'art-' }[k], at = `[data-tile="${tile ? tile + id : k}"]`, find = () => base.querySelector(at) || $('nav').querySelector(at);
    if (!find() && k !== 'article') { S.view = ['project', 'task'].includes(k) ? 'projects' : k === 'running' ? 'focus' : 'library'; if (S.view === 'library') S.tab = 'sources'; drawBase(); drawNav(); }
    open(k === 'source' ? { kind: 'reader', sid: id } : { kind: k, id }, find());
  }
  const home = () => { S.stack.forEach((l) => { l.spring.stop(); l.el.remove(); }); S.stack = []; shutSheet(); base.inert = false; $('nav').hidden = false; };
  // For the demonstration: tomorrow. Checks come due, words that were not submitted stay.
  function nextDay() { home(); D.dayOffset += 1; M.startDay(); S.view = 'today'; base.scrollTop = 0; draw(); arrive(); M.save(); say(w('dayIs', { d: I18n.dateLong(M.TODAY) })); tell(); }
  // Questions asked without a connection are answered as soon as there is one.
  function ready1() { const n = S.queue.length; if (!n || !S.online) return; S.queue = []; draw(); say(w('queued', { n })); keep(); }
  // ---------- the window ----------
  // What is really seen of it: Android makes the window lower for a keyboard, iOS lays the keyboard over it. window.css uses the marks.
  const seen = window.visualViewport, WRITES = 'textarea, [contenteditable], input:not([type=range], [type=checkbox], [type=radio], [type=file])', most = {}; let W0 = innerWidth, H0 = 0;
  function room() {
    const W = innerWidth, over = seen && seen.scale < 1.05 ? innerHeight - seen.height : 0, laid = over > 60, H = Math.round(laid ? seen.height : innerHeight), h = document.documentElement, f = document.activeElement; most[W] = Math.max(most[W] || 0, innerHeight);
    const low = H <= 500, typing = !!f && f.matches(WRITES) && H < most[W] - 120, began = typing && !h.hasAttribute('data-typing');
    h.style.setProperty('--H', H + 'px'); root.style.top = laid ? seen.offsetTop + 'px' : ''; h.toggleAttribute('data-low', low); h.toggleAttribute('data-aside', W >= 1000 || (low && W >= 600)); h.toggleAttribute('data-typing', typing);
    if (W !== W0) { W0 = W; draw(); } else if (H0 && H !== H0 && !typing) fit(root); H0 = H; if (began) f.scrollIntoView({ block: 'nearest' });
  }
  addEventListener('resize', room); if (seen) ['resize', 'scroll'].forEach((e) => seen.addEventListener(e, room)); ['focusin', 'focusout'].forEach((e) => addEventListener(e, () => setTimeout(room))); [mq, night].forEach((m) => m.addEventListener('change', () => { dress(); draw(); }));
  // Called when every page is registered.
  // One step back: the last thing that was opened goes. False when nothing is open.
  function back() { if ($('pick')) { getSelection().removeAllRanges(); hidePick(); } else if (S.sheet) ACT['sheet-close'](); else if (top() && top().route.panel) panel(null); else if (top()) close(); else if (S.find !== null) ACT['find-close'](); else return false; return true; }
  // The device's own back does the same. One entry of the history is kept ahead for it, and only while something is open.
  let ahead = false; const hold = () => { if (!ahead && (S.sheet || S.stack.some((l) => !l.closing))) { ahead = true; history.pushState(0, ''); } };
  addEventListener('popstate', () => { ahead = false; if (back()) hold(); else history.back(); });
  // Every Chinese font gives a character the same width, but digits and Latin letters differ. With these two small fonts
  // the page stands as it will stay, while the large Chinese ones are still on their way. After 4 s it goes on without them.
  const measured = () => Promise.race([Promise.all(['16px "Inter Tight"', '16px "Source Serif 4"'].map((f) => document.fonts.load(f, 'a1'))), new Promise((r) => setTimeout(r, 4000))]).catch(() => {});
  async function start() { await measured(); document.addEventListener('click', () => setTimeout(hold)); M.startDay(); dress(); room(); draw(); arrive(); document.fonts.addEventListener('loadingdone', () => fit(root)); const q = new URLSearchParams(location.search).get('open'); if (q) goto(q); }
  window.App = { start, open, close, step, top, say, sheet, shutSheet, panel, draw, redraw, drawBase, drawLayer, undoable, nextDay, dress, reveal, drawNav, back, home, goto, keep, calm, flip, act: ACT, mounted, typed, Spring, soft, clamp, box, root, show };
})();
