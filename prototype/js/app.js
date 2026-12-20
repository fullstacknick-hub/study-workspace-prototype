/*
 * App controller and tester harness.
 * State lives in one object; screens render from it; clicks on [data-act] dispatch
 * to Screens.act. Settings and data persist in localStorage.
 *
 * The screen is a skeleton built once per device: status bar, #appbody (the route),
 * #overlay (sheets, dialogs, menus, selection toolbar), #snackhost, #ghosts (owned by
 * motion.js) and the gesture bar. render() replaces only #appbody and #overlay,
 * renderOverlay() only #overlay, and the snackbar has its own host, so showing a
 * snack never rebuilds a sheet under the user's cursor.
 */
(function () {
  const DEVICES = {
    phone: { w: 412, h: 915, label: 'Phone' },
    tabletp: { w: 800, h: 1280, label: 'Tablet portrait' },
    tablet: { w: 1280, h: 800, label: 'Tablet landscape' },
    window: { w: 0, h: 0, label: 'This window' },
  };
  // Simulated wallpaper colors (seed hues, tonal-spot chromas). "Off" is the app's own
  // fallback: a low-chroma muted-teal neutral scheme instead of Material's purple
  // baseline (research AE-3) or a slate blue, which reads as AI-template default
  // (research 03). It is also the fixed scheme for the student test.
  const TONAL = { pc: 36, sc: 16, tc: 24, nc: 6, nvc: 8 };
  const SEEDS = [
    { id: 'off', name: 'Device colors off: app default (neutral muted teal)', h: 200, pc: 18, sc: 9, tc: 16, nc: 3, nvc: 4 },
    { id: 'moss', name: 'Wallpaper: moss', h: 135, ...TONAL },
    { id: 'harbor', name: 'Wallpaper: harbor', h: 245, ...TONAL },
    { id: 'clay', name: 'Wallpaper: clay', h: 50, ...TONAL },
    { id: 'rose', name: 'Wallpaper: rose (frame turns reddish; red is not reserved in the frame)', h: 15, ...TONAL },
  ];
  // v6: the card page keeps its answers in data.review, and the sample cards carry key points that
  // older saved data lacks. Only the harness settings (device, variant, theme, wallpaper, reading,
  // language) carry over from v5; the sample data starts again.
  const STORE = 'studyproto.v6';
  const OLD_STORE = 'studyproto.v5';
  const MOTION_KEY = 'studyproto.motion';

  const saved = (() => {
    try {
      const v = JSON.parse(localStorage.getItem(STORE));
      if (v) return v;
      const o = JSON.parse(localStorage.getItem(OLD_STORE)) || {};
      return { dev: o.dev, variant: o.variant, theme: o.theme, seed: o.seed, reading: o.reading, lang: o.lang };
    } catch { return {}; }
  })();

  const S = window.S = {
    dev: saved.dev || 'phone',
    variant: saved.variant || 'a',
    theme: saved.theme || 'light',
    seed: saved.seed || 'off',
    lang: saved.lang === 'zh' ? 'zh' : 'en', // UI language (chrome only; course content keeps its own)
    reading: Object.assign({
      preset: 'auto',           // auto = light by day, dark when the system is dark
      size: 17, lhLatin: 1.5, lhCjk: 1.7, gap: 1.1, measure: 'medium',
      fontLatin: 'Literata', fontCjk: 'Noto Sans SC',
      view: null,               // null = by width: Original on phones, Both on wide screens
    }, saved.reading || {}),
    data: saved.data || JSON.parse(JSON.stringify(window.APP_DATA)),
    route: saved.route || { name: 'today' },
    history: [],
    ui: {},                     // transient: selection, sheet, dialog, pane, form values
    snack: null,                // the snackbar lives outside S.ui so a route change cannot orphan it
    events: [],                 // interaction log for the student test
  };

  const persist = () => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ dev: S.dev, variant: S.variant, theme: S.theme, seed: S.seed, lang: S.lang, reading: S.reading, data: S.data, route: S.route }));
    } catch { /* storage full or blocked: prototype keeps working in memory */ }
  };

  // ---------- layout helpers ----------
  const $ = (id) => document.getElementById(id);
  const screenEl = $('screen');

  function size() {
    if (S.dev === 'window') {
      const r = $('viewport').getBoundingClientRect();
      return { w: Math.round(r.width), h: Math.round(r.height) };
    }
    return { w: DEVICES[S.dev].w, h: DEVICES[S.dev].h };
  }
  // Material window size classes (dp == CSS px here)
  function widthClass(w) {
    if (w < 600) return 'compact';
    if (w < 840) return 'medium';
    if (w < 1200) return 'expanded';
    if (w < 1600) return 'large';
    return 'xlarge';
  }

  function fit() {
    const frame = $('frame'), dev = $('device');
    if (S.dev === 'window') {
      frame.className = 'frame window';
      frame.style.transform = '';
      screenEl.style.width = screenEl.style.height = '';
      return;
    }
    frame.className = 'frame';
    const d = DEVICES[S.dev];
    screenEl.style.width = d.w + 'px';
    screenEl.style.height = d.h + 'px';
    dev.className = 'device ' + (S.dev === 'phone' ? 'phone' : 'tablet');
    const vp = $('viewport').getBoundingClientRect();
    const pad = S.dev === 'phone' ? 20 : 28;
    const k = Math.min((vp.width - 32) / (d.w + pad), (vp.height - 32) / (d.h + pad), 1);
    frame.style.transform = `translate(-50%, -50%) scale(${k})`;
  }

  function applyScheme() {
    const seed = SEEDS.find((s) => s.id === S.seed) || SEEDS[0];
    ['h', 'pc', 'sc', 'tc', 'nc', 'nvc'].forEach((k) => screenEl.style.setProperty('--' + k, seed[k]));
    screenEl.classList.toggle('scheme-dark', S.theme === 'dark');
    screenEl.classList.toggle('scheme-light', S.theme !== 'dark');
    screenEl.classList.toggle('va', S.variant === 'a');
    screenEl.classList.toggle('vb', S.variant === 'b');
    document.body.classList.toggle('h-dark', S.theme === 'dark');
  }
  // UI language: i18n.js words every string from it; the app root carries lang="zh-CN" and
  // the .ui-zh class (Chinese UI font stack, no Latin tracking; tokens.css). Reading-surface
  // typography is set per passage in reading.css and does not change.
  function applyLang() {
    I18n.set(S.lang);
    screenEl.lang = S.lang === 'zh' ? 'zh-CN' : 'en';
    screenEl.classList.toggle('ui-zh', S.lang === 'zh');
  }

  function harnessButtons() {
    document.querySelectorAll('[data-dev]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dev === S.dev)));
    document.querySelectorAll('[data-var]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.var === S.variant)));
    document.querySelectorAll('[data-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.theme === S.theme)));
    document.querySelectorAll('[data-seed]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.seed === S.seed)));
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
    document.querySelectorAll('[data-motion]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.motion === MotionPref.pref)));
    // Only while a page that waits for an answer is open (review.js, samples.js).
    if (window.Review) $('fill-example').disabled = !Review.example();
  }

  // ---------- motion preference ----------
  // Full by default: the simulated phone has its own animation setting, and this PC's
  // reduced-motion setting would otherwise hide every animation from design review.
  // 'reduced', or 'system' while the OS asks for it, puts .rm on #screen; all reduced
  // behaviour (CSS and motion.js) hangs on that class, never on the media query.
  const PREFS = ['full', 'reduced', 'system'];
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const MotionPref = window.MotionPref = {
    pref: (() => { try { const p = localStorage.getItem(MOTION_KEY); return PREFS.includes(p) ? p : 'full'; } catch { return 'full'; } })(),
    reduced() { return this.pref === 'reduced' || (this.pref === 'system' && !!(mq && mq.matches)); },
    // persist=false: the student test follows the participant's system without replacing the owner's choice
    set(p, persist = true) {
      if (!PREFS.includes(p)) return;
      this.pref = p;
      if (persist) { try { localStorage.setItem(MOTION_KEY, p); } catch { /* blocked storage */ } }
      applyMotion();
      window.dispatchEvent(new CustomEvent('proto:motion', { detail: { pref: p, reduced: this.reduced() } }));
    },
  };
  function applyMotion() {
    screenEl.classList.toggle('rm', MotionPref.reduced());
    harnessButtons();
  }
  if (mq) (mq.addEventListener ? mq.addEventListener('change', applyMotion) : mq.addListener(applyMotion));

  // motion.js hooks. They must never break a render, so failures are logged once.
  let motionFailed = false;
  function motion(phase, ctx) {
    const M = window.Motion;
    if (!M || typeof M[phase] !== 'function') return;
    try { M[phase](ctx); } catch (e) { if (!motionFailed) { motionFailed = true; console.warn('Motion.' + phase + ' failed', e); } }
  }

  // ---------- skeleton ----------
  let builtFor = null;
  // Returns true when it had to (re)build, i.e. on the first render and on a device change.
  function skeleton() {
    if (builtFor === S.dev && $('appbody')) return false;
    builtFor = S.dev;
    const framed = S.dev !== 'window';
    screenEl.innerHTML =
      (framed ? `<div class="statusbar"><span>10:24</span><span>${UI.ic('signal_cellular_alt')} ${UI.ic('wifi')} ${UI.ic('battery_5_bar')}</span></div>` : '') +
      '<div class="appbody" id="appbody"></div><div id="overlay"></div><div id="snackhost"></div><div id="ghosts" aria-hidden="true"></div>' +
      (framed ? '<div class="gesturebar"><i></i></div>' : '');
    return true;
  }

  // Scroll positions survive renders for every [data-keep-scroll] element with the same key.
  const keepScroll = (scope) => [...scope.querySelectorAll('[data-keep-scroll]')].map((el) => [el.dataset.keepScroll, el.scrollTop]);
  const restoreScroll = (scope, list) => list.forEach(([k, top]) => {
    const el = scope.querySelector(`[data-keep-scroll="${CSS.escape(k)}"]`);
    if (el) el.scrollTop = top;
  });

  // Width class and bottom-bar state on #screen, so #overlay and #snackhost can use them.
  const WCS = ['compact', 'medium', 'expanded', 'large', 'xlarge'];
  const HAS = { nav: '.navbar', rail: '.rail', fab: '.fab', docked: '.docked', readerbar: '.readerbar' };
  function stamp() {
    WCS.forEach((c) => screenEl.classList.toggle('wc-' + c, S.wc === c));
    const body = $('appbody');
    Object.entries(HAS).forEach(([k, sel]) => screenEl.classList.toggle('has-' + k, !!(body && body.querySelector(sel))));
  }

  // ---------- focus manager ----------
  // Renders replace the focused node, so focus is saved by id (with the text selection)
  // or by its data-* signature, and put back afterwards. A newly opened dialog, menu or
  // sheet gets focus on its first item; when it closes, focus returns to its opener.
  const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
  const LAYERS = [ // topmost first
    ['dialog', '#overlay .dialog'],
    ['menu', '#overlay .menu'],
    ['fabmenu', '#appbody .fabmenu'],
    ['sheet', '#overlay .sheet'],
  ];
  // Input modality: focus that a tap or click moves programmatically gets .no-ring, because
  // Android shows no focus indicator for touch. The next key press shows rings again.
  let pointerMode = false;
  document.addEventListener('pointerdown', () => { pointerMode = true; }, true);
  document.addEventListener('keydown', (ev) => {
    if (['Shift', 'Control', 'Alt', 'Meta'].includes(ev.key)) return;
    pointerMode = false;
    const a = document.activeElement; if (a && a.classList) a.classList.remove('no-ring');
  }, true);
  const focusEl = (el) => {
    if (pointerMode) { el.classList.add('no-ring'); el.addEventListener('blur', () => el.classList.remove('no-ring'), { once: true }); }
    el.focus({ preventScroll: true, focusVisible: !pointerMode });
  };
  const Focus = {
    openers: {}, lastAct: null, saved: null, open: null, next: null, wasIn: false,
    sig(el) {
      if (!el || el === document.body || !screenEl.contains(el)) return null;
      if (el.id) {
        let range = null;
        try { if (typeof el.selectionStart === 'number') range = [el.selectionStart, el.selectionEnd]; } catch { /* not a text control */ }
        return { sel: '#' + CSS.escape(el.id), range };
      }
      const host = el.closest('[data-act], [data-input], [data-change]');
      if (!host || !screenEl.contains(host)) return null;
      const layer = host.closest('#overlay') ? '#overlay ' : host.closest('#snackhost') ? '#snackhost ' : '#appbody ';
      const attrs = Object.entries(host.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${CSS.escape(v)}"]`).join('');
      return { sel: layer + host.tagName.toLowerCase() + attrs, range: null };
    },
    find(s) { try { return s && screenEl.querySelector(s.sel); } catch { return null; } },
    layers() { const o = {}; LAYERS.forEach(([k, sel]) => { o[k] = screenEl.querySelector(sel); }); return o; },
    outside() { const a = document.activeElement; return !!(a && a.closest && a.closest('#hbar, #tpanel')); },
    save() {
      const a = document.activeElement;
      this.wasIn = !!(a && a !== document.body && screenEl.contains(a));
      this.saved = this.sig(a);
      this.open = this.layers();
      // The layer focus is in: if that layer closes, focus goes to its opener, even when a
      // look-alike control (same data-act) exists in the layer below.
      this.savedIn = null;
      for (const [k] of LAYERS) if (this.open[k] && a && this.open[k].contains(a)) { this.savedIn = k; break; }
    },
    first(k, el) {
      const scope = (k === 'sheet' && el.querySelector('.sbody')) || el;
      return scope.querySelector('[role="menuitem"], [role="radio"][aria-checked="true"]') || scope.querySelector(FOCUSABLE) || el.querySelector(FOCUSABLE);
    },
    // useNext=false: a snackbar render must not use up a focus target meant for the next render.
    restore(useNext = true) {
      const next = useNext ? this.next : null;
      if (useNext) this.next = null;
      if (!this.open || this.outside()) return;
      const now = this.layers();
      let target = null;
      for (const [k] of LAYERS) {
        if (now[k] && !this.open[k]) { this.openers[k] = this.saved || this.lastAct; target = this.first(k, now[k]); break; }
      }
      // A step that names where focus goes next (a revealed result, the next level)
      if (!target && next) target = next.map((s) => screenEl.querySelector(s)).find(Boolean) || null;
      const closedIn = this.savedIn && !now[this.savedIn];
      if (!target && closedIn && this.openers[this.savedIn]) { target = this.find(this.openers[this.savedIn]); delete this.openers[this.savedIn]; }
      if (!target && !closedIn) target = this.find(this.saved);
      if (!target) {
        for (const [k] of LAYERS) {
          if (!now[k] && this.open[k] && this.openers[k]) { target = this.find(this.openers[k]); delete this.openers[k]; if (target) break; }
        }
      }
      // The control that was used is gone and nothing replaces it: focus the screen's title
      // (or the top layer), never <body>, so keyboard and switch users keep their place.
      if (!target && this.wasIn && !screenEl.contains(document.activeElement)) {
        const top = LAYERS.map(([k]) => now[k]).find(Boolean);
        target = (top && this.first('sheet', top)) || screenEl.querySelector('#appbody .main > .tab .title, #appbody .tab .title');
      }
      this.open = null;
      if (!target || document.activeElement === target) return;
      focusEl(target);
      const r = this.saved && this.saved.range;
      if (r && this.saved.sel === '#' + CSS.escape(target.id || '')) { try { target.setSelectionRange(r[0], r[1]); } catch { /* not a text control */ } }
    },
  };

  // ---------- snackbar ----------
  // Placed 8 dp above the highest visible bottom obstacle. Offsets come from the layout
  // (offsetTop), not from rects, so a sheet that is still sliding in is measured where it ends.
  const visible = (el) => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && el.offsetHeight > 0; };
  function offsetIn(el) {
    let x = 0, y = 0, e = el;
    while (e && e !== screenEl) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    if (e !== screenEl) { // fixed or detached: fall back to the rendered rect
      const sr = screenEl.getBoundingClientRect(), r = el.getBoundingClientRect(), k = sr.width / screenEl.offsetWidth || 1;
      return { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k };
    }
    return { x, y };
  }
  // opts.glide = false: place without motion (harness changes and screen rebuilds never animate)
  function placeSnack(opts = {}) {
    const sn = screenEl.querySelector('#snackhost .snack');
    if (!sn) return;
    const H = screenEl.clientHeight;
    let top = H - 8; // nothing below: 16 dp from the screen edge
    screenEl.querySelectorAll('.navbar, .docked, .readerbar:not(.away), .fab, .fabmenu, .gesturebar, #overlay .sheet').forEach((el) => {
      if (el.closest('#ghosts') || !visible(el)) return;
      // opts.sheetDy: how far a resizing sheet's top will still move (its max-height transition
      // has only just started)
      if (opts.sheetDy != null && el.matches('#overlay .sheet')) { top = Math.min(top, offsetIn(el).y + opts.sheetDy); return; }
      // the FAB menu box is padded so its pills' shadows are not clipped: measure its first item
      top = Math.min(top, offsetIn(el).y + (el.classList.contains('fabmenu') ? parseFloat(getComputedStyle(el).paddingTop) || 0 : 0));
    });
    // A snack that was already placed glides to its new place when an obstacle opens or
    // closes under it (FAB menu, sheet, reader toolbar); a new one just takes its place.
    // Motion.glide plays translateY(dy) -> none and does nothing under reduced motion.
    const b = Math.max(16, Math.round(H - top + 8));
    const oldB = parseFloat(getComputedStyle(sn).bottom);
    sn.style.setProperty('--snack-b', b + 'px');
    if (opts.glide !== false && sn._b != null && Math.abs(b - oldB) > 0.5 && window.Motion && Motion.glide) Motion.glide(sn, b - oldB);
    sn._b = b;
    // Compact: 16 dp side margins. Wider: start at the content margin past the rail.
    const rail = screenEl.querySelector('#appbody .rail');
    const left = S.wc === 'compact' ? 16 : (rail && visible(rail) ? offsetIn(rail).x + rail.offsetWidth : 0) + 24;
    sn.style.setProperty('--snack-l', Math.round(left) + 'px');
  }
  let snackSeq = 0;
  function renderSnack() {
    const host = $('snackhost');
    if (!host) return;
    const ctx = { layer: 'snack', nav: null, root: screenEl };
    Focus.save();
    motion('before', ctx);
    host.innerHTML = S.snack ? Screens.snack(S.snack) : '';
    placeSnack();
    motion('after', ctx);
    Focus.restore(false);
  }

  // ---------- modal layers ----------
  // While a modal dialog or sheet is open, everything under it is inert (no focus, no taps,
  // hidden from assistive tech); its own scrim stays live so a tap outside still dismisses.
  // Tab and Shift+Tab wrap inside it (keydown handler below).
  const topModal = () => { const m = screenEl.querySelectorAll('#overlay [aria-modal="true"]'); return m[m.length - 1] || null; };
  function applyInert() {
    const top = topModal();
    const body = $('appbody'), ov = $('overlay');
    if (body) body.inert = !!top;
    if (ov) [...ov.children].forEach((c) => { c.inert = !!top && c !== top && !c.classList.contains('scrim'); });
  }

  // ---------- render ----------
  let renders = 0, firstRender = true;
  // opts.nav: 'forward' | 'back' | 'through' | null; opts.harness: a harness change, no motion.
  function render(opts = {}) {
    renders += 1;
    applyLang();
    applyScheme();
    fit();
    const { w, h } = size();
    S.wc = widthClass(w);
    S.size = { w, h };
    const nav = opts.nav || null;
    // A new screen starts at the top; any other render keeps every keyed scroll position.
    // Back and a return to a destination bring the positions saved when the screen was left.
    const scrolls = opts.scrolls || (nav === 'forward' || nav === 'through' ? keepScroll($('overlay') || screenEl) : keepScroll(screenEl));
    Focus.save();
    const fresh = skeleton();
    const ctx = { layer: 'app', nav, root: screenEl, harness: !!opts.harness || fresh, first: firstRender };
    motion('before', ctx);
    $('appbody').innerHTML = Screens.render(S);
    $('overlay').innerHTML = Screens.overlay(S);
    restoreScroll(screenEl, scrolls);
    Screens.after && Screens.after(S, screenEl);
    stamp();
    placeSnack({ glide: !ctx.harness && !ctx.first });
    motion('after', ctx);
    applyInert();
    harnessButtons();
    if (opts.focus) Focus.next = Focus.next || opts.focus;
    Focus.restore();
    firstRender = false;
    persist();
  }
  // Re-render only the overlay layer (keeps text selection and scroll in the reader)
  function renderOverlay() {
    const o = $('overlay');
    if (!o) return;
    renders += 1;
    const ctx = { layer: 'overlay', nav: null, root: screenEl };
    const scrolls = keepScroll(o);
    Focus.save();
    motion('before', ctx);
    o.innerHTML = Screens.overlay(S);
    restoreScroll(o, scrolls);
    // Second pass: floating toolbars and menus are placed from their measured size, before
    // Motion.after reads the final geometry (render() does this inside Screens.after).
    Screens.place && Screens.place(S, screenEl);
    placeSnack();
    motion('after', ctx);
    applyInert();
    Focus.restore();
  }

  // ---------- navigation and events ----------
  // Saved state per top-level destination (route, scroll positions, back stack), keyed by the
  // destination a route belongs to (Screens.destOf: an open project belongs to Projects).
  let navState = {};
  const App = window.App = {
    S, render, renderOverlay, persist, placeSnack,
    // The screen being left remembers its scroll positions and the control that left it, so
    // Back returns to the same place in the list with focus on that control (as Android does).
    go(name, params = {}) {
      const body = $('appbody');
      S.history.push(Object.assign({}, S.route, { _scroll: body ? keepScroll(body) : null, _focus: Focus.lastAct && Focus.lastAct.sel }));
      S.route = Object.assign({ name }, params);
      S.ui = {};
      render({ nav: 'forward' });
    },
    back() {
      const r = S.history.pop() || { name: 'today' };
      const { _scroll: scrolls, _focus: focus } = r;
      delete r._scroll; delete r._focus;
      S.route = r;
      S.ui = {};
      render({ nav: 'back', scrolls: scrolls || null, focus: focus ? [focus] : null });
    },
    // Top-level destinations (navigation bar, rail) keep their state, as Android's multiple
    // back stacks do: switching away saves the route, scroll positions and back stack of the
    // destination being left (an open project included); switching back restores them.
    switchTo(name) {
      const body = $('appbody');
      const here = Screens.destOf(S.route);
      if (here === name) {
        // Reselecting the destination on its root screen scrolls it to the top (M3), with no
        // route transition; an open Capture menu closes.
        if (S.route.name === name) {
          if (S.ui.fabmenu) { S.ui.fabmenu = false; render(); }
          const sc = body && body.querySelector('.main .scroll, .main .rs');
          if (sc) sc.scrollTo({ top: 0, behavior: MotionPref.reduced() ? 'auto' : 'smooth' });
          return;
        }
        // From a screen inside it (an open project, Progress): up to its root, as Back does,
        // to the root's place in the back stack when it is there.
        const i = S.history.map((r) => r.name).lastIndexOf(name);
        const r = i >= 0 ? S.history[i] : { name };
        S.history = i >= 0 ? S.history.slice(0, i) : [];
        const { _scroll: scrolls, _focus: focus } = r;
        delete r._scroll; delete r._focus;
        S.route = r; S.ui = {};
        delete navState[name];
        render({ nav: 'back', scrolls: scrolls || null, focus: focus ? [focus] : null });
        return;
      }
      if (here) navState[here] = { route: S.route, scrolls: body ? keepScroll(body) : [], history: S.history.slice() };
      const back = navState[name];
      S.ui = {};
      S.route = back ? back.route : { name };
      S.history = back ? back.history.slice() : [];
      render({ nav: 'through', scrolls: back ? back.scrolls : null });
    },
    focusAfter(...sels) { Focus.next = sels; },
    // text: an i18n key (worded with params), a state-change result { why, reason }, or plain
    // text. Screens.snack words it at render time, so it follows a language switch.
    snack(text, params) {
      const id = ++snackSeq;
      S.snack = { id, text, params };
      renderSnack();
      clearTimeout(App._st);
      App._st = setTimeout(() => { if (S.snack && S.snack.id === id) App.closeSnack(); }, 4000);
    },
    closeSnack() {
      clearTimeout(App._st);
      if (!S.snack) return;
      S.snack = null;
      renderSnack();
    },
    log(type, detail = {}) {
      const e = Object.assign({ t: Date.now(), type, variant: S.variant, dev: S.dev, lang: S.lang, motion: MotionPref.pref, reducedMotion: MotionPref.reduced() }, detail);
      S.events.push(e);
      window.dispatchEvent(new CustomEvent('proto:event', { detail: e }));
    },
    // Back to the sample data with no transient state left over (menus, form values,
    // snack, and anything motion.js remembers about the previous values).
    resetData() {
      S.data = JSON.parse(JSON.stringify(window.APP_DATA));
      S.route = { name: 'today' }; S.history = []; S.ui = {}; S.todayOrder = null; navState = {};
      clearTimeout(App._st); S.snack = null;
      const host = $('snackhost'); if (host) host.innerHTML = '';
      Focus.openers = {}; Focus.lastAct = null;
      motion('reset', {});
      render({ harness: true });
    },
    widthClass,
  };

  screenEl.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || !screenEl.contains(el)) return;
    const fn = Screens.act[el.dataset.act];
    if (!fn) return;
    ev.preventDefault();
    Focus.lastAct = Focus.sig(el);
    // Using any control outside an open menu or selection toolbar closes it (OV-M4).
    let dismissed = false;
    if (S.ui.menu && !el.closest('.menu')) { S.ui.menu = null; dismissed = true; }
    if (S.ui.sel && !el.closest('.seltb, .menu')) { S.ui.sel = null; dismissed = true; }
    const n = renders;
    fn(el, S, ev);
    if (dismissed && renders === n) renderOverlay();
  });
  // Enter in a form (Library search) runs the form's data-submit action; nothing navigates.
  screenEl.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.target.closest('[data-submit]');
    const fn = f && Screens.act[f.dataset.submit];
    if (fn) { Focus.lastAct = Focus.sig(document.activeElement); fn(f, S, ev); }
  });
  screenEl.addEventListener('input', (ev) => {
    const el = ev.target.closest('[data-input]');
    if (!el) return;
    const fn = Screens.input[el.dataset.input];
    if (fn) fn(el, S, ev);
  });
  screenEl.addEventListener('change', (ev) => {
    const el = ev.target.closest('[data-change]');
    if (!el) return;
    const fn = Screens.change[el.dataset.change];
    if (fn) fn(el, S, ev);
  });
  // Text selection inside the reading surface opens the floating toolbar.
  const onSelect = (ev) => setTimeout(() => Screens.onSelection && Screens.onSelection(S, screenEl, ev), 10);
  screenEl.addEventListener('mouseup', onSelect);
  screenEl.addEventListener('touchend', onSelect);
  // One Escape handler for the whole page (focus is often on <body> after a render).
  // The harness bar and the test panel keep their own keys.
  // Tab and Shift+Tab stay inside an open modal layer (the layers under it are inert too).
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Tab' || ev.defaultPrevented) return;
    const top = topModal();
    if (!top) return;
    const items = [...top.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1], a = document.activeElement;
    if (!top.contains(a) && !(a && a.closest && a.closest('#hbar, #tpanel'))) { ev.preventDefault(); focusEl(first); return; }
    if (!top.contains(a)) return; // the harness and test panel keep normal tabbing
    if (ev.shiftKey && a === first) { ev.preventDefault(); focusEl(last); }
    else if (!ev.shiftKey && a === last) { ev.preventDefault(); focusEl(first); }
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || ev.defaultPrevented) return;
    if (ev.target && ev.target.closest && ev.target.closest('#hbar, #tpanel')) return;
    const u = S.ui;
    if (u.dialog) { u.dialog = null; renderOverlay(); }
    else if (u.menu || u.sel) { u.menu = null; u.sel = null; renderOverlay(); }
    else if (u.result) { u.result = null; u.sheetFull = false; render(); }
    else if (u.fabmenu) { u.fabmenu = false; render(); }
    else return;
    ev.preventDefault();
  });

  // ---------- harness wiring ----------
  const seedsEl = $('seeds');
  seedsEl.insertAdjacentHTML('beforeend', SEEDS.map((s) =>
    s.id === 'off'
      ? `<button data-seed="off" id="seed-off" title="${UI.esc(s.name)}">Off</button>`
      : `<button class="sw8" data-seed="${s.id}" id="seed-${s.id}" title="${UI.esc(s.name)}" aria-label="${UI.esc(s.name)}" style="background: lch(60% 40 ${s.h})"></button>`
  ).join(''));
  $('hbar').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.dev) { S.dev = b.dataset.dev; S.ui = {}; render({ harness: true }); }
    else if (b.dataset.var) { S.variant = b.dataset.var; render({ harness: true }); App.log('variant', { to: S.variant }); }
    else if (b.dataset.theme) { S.theme = b.dataset.theme; render({ harness: true }); }
    else if (b.dataset.seed) { S.seed = b.dataset.seed; render({ harness: true }); }
    // A language switch is a harness change: no motion, and the open snack is reworded too.
    else if (b.dataset.lang) { S.lang = b.dataset.lang; render({ harness: true }); renderSnack(); App.log('ui-language', { to: S.lang }); }
    else if (b.dataset.motion) { MotionPref.set(b.dataset.motion); }
    else if (b.id === 'fill-example') Review.fill();
  });
  window.addEventListener('resize', () => { if (S.dev === 'window') render({ harness: true }); else fit(); });

  applyMotion();
  render({ harness: true });
  window.TestHarness && window.TestHarness.init(App);
})();
