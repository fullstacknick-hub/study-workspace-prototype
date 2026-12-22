/*
 * App controller and tester harness.
 * State lives in one object; screens render from it; clicks on [data-act] dispatch
 * to Screens.act. Settings and data persist in localStorage.
 *
 * The screen is a skeleton built once per device: status bar, #appbody (the route),
 * #overlay (sheets, dialogs, menus, selection toolbar), #snackhost, #ghosts (pages and sheets
 * that are leaving, owned by motion.js) and the gesture bar. render() replaces only #appbody
 * and #overlay, renderOverlay() only #overlay, and the snackbar has its own host, so showing
 * a snack never rebuilds a sheet under the user's cursor.
 */
(function () {
  const DEVICES = {
    phone: { w: 412, h: 915, label: 'Phone' },
    tabletp: { w: 800, h: 1280, label: 'Tablet portrait' },
    tablet: { w: 1280, h: 800, label: 'Tablet landscape' },
    window: { w: 0, h: 0, label: 'This window' },
  };
  const MOTION_KEY = 'studyproto.motion';

  // Where everything is saved (store.js). During a student test disk is a storage that is not kept.
  const device = Store.disk(() => localStorage), onDevice = Auth.repo;
  let disk = device;
  const firstStart = !disk.has(Store.KEY);
  // What belongs to the device, whoever uses it. From v5 only these settings carry over.
  const saved = disk.read(Store.KEY) || disk.read('studyproto.v5') || {};

  const S = window.S = {
    dev: saved.dev || 'phone',
    theme: saved.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), // the system's, until one is chosen
    lang: saved.lang === 'zh' ? 'zh' : 'en', // UI language. Sources, their titles and drafts stay as written
    reading: Object.assign({
      preset: 'auto',           // auto = light by day, dark when the system is dark
      size: 17, lhLatin: 1.5, lhCjk: 1.7, gap: 1.1, measure: 'medium',
      fontLatin: 'Literata', fontCjk: 'Noto Sans SC',
      view: null,               // null = by width: Original on phones, Both on wide screens
    }, saved.reading || {}),
    user: null, data: null, route: null, // who uses the app, their learning data and their page: see the last lines
    history: [],
    ui: {},                     // transient: selection, sheet, dialog, pane, form values
    snack: null,                // the snackbar lives outside S.ui so a route change cannot orphan it
    events: [],                 // interaction log for the student test
  };

  // Says whether the learning data is saved. With the storage full or blocked the prototype goes on in
  // memory: then S.data is the only copy of the newest work, and nothing may take its place.
  let kept = true;
  function persist() {
    const done = Store.save(disk, S.user.id, S);
    if (disk === device) kept = done;
    Store.saveSettings(disk, { dev: S.dev, theme: S.theme, lang: S.lang, reading: S.reading });
    return done;
  }
  // While typing: no render, so the words are saved a moment after the last key. failed: what to do then.
  let persisting = 0;
  const persistSoon = (failed) => { clearTimeout(persisting); persisting = setTimeout(() => { if (!persist() && failed) failed(); }, 400); };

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
  // Android window size classes (dp == CSS px here)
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
      frame.style.transform = frame.style.left = frame.style.top = '';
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
    // Centred on whole pixels: between two, every hairline would be drawn as two grey ones.
    const at = (start, room, len) => Math.round(start + (room - len * k) / 2) - start + 'px';
    frame.style.left = at(vp.left, vp.width, d.w + pad);
    frame.style.top = at(vp.top, vp.height, d.h + pad);
    frame.style.transform = `scale(${k})`;
  }

  function applyScheme() {
    screenEl.classList.toggle('scheme-dark', S.theme === 'dark');
    screenEl.classList.toggle('scheme-light', S.theme !== 'dark');
    document.body.classList.toggle('h-dark', S.theme === 'dark');
  }
  // UI language: i18n.js words every string from it; the app root carries lang="zh-CN" and
  // the .ui-zh class (Chinese type, tokens.css). Reading-surface typography is set per passage
  // in reading.css and does not change.
  function applyLang() {
    I18n.set(S.lang);
    screenEl.lang = S.lang === 'zh' ? 'zh-CN' : 'en';
    screenEl.classList.toggle('ui-zh', S.lang === 'zh');
  }

  function harnessButtons() {
    document.querySelectorAll('[data-dev]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dev === S.dev)));
    document.querySelectorAll('[data-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.theme === S.theme)));
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
    document.querySelectorAll('[data-motion]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.motion === MotionPref.pref)));
    // Only while a page that waits for an answer is open (review.js, samples.js).
    if (window.Review && S.route) $('fill-example').disabled = !Review.example();
  }

  // ---------- motion preference ----------
  // Full by default: the simulated phone has its own animation setting, and this PC's
  // reduced-motion setting would otherwise hide every animation from design review.
  // 'reduced', or 'system' while the OS asks for it, puts .rm on #screen; the tokens in motion.css
  // and motion.js follow that class, never the media query.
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
  const keepScroll = (scope) => [...scope.querySelectorAll('[data-keep-scroll]')].map((el) => [el.dataset.keepScroll, el.scrollTop, el.scrollLeft]);
  const restoreScroll = (scope, list) => list.forEach(([k, top, left = 0]) => {
    const el = scope.querySelector(`[data-keep-scroll="${CSS.escape(k)}"]`);
    if (el) { el.scrollTop = top; el.scrollLeft = left; }
  });

  // What is typed into a password field is nowhere but in the field: never in S, never in the markup.
  // A render of the same page carries it over by hand.
  const keepSecrets = () => [...screenEl.querySelectorAll('#appbody input[data-secret]')].map((el) => [el.id, el.value]);
  const restoreSecrets = (list) => list.forEach(([id, value]) => { const el = $(id); if (el) el.value = value; });

  // Width class on #screen, so #overlay and #snackhost can use it.
  const WCS = ['compact', 'medium', 'expanded', 'large', 'xlarge'];
  const stamp = () => WCS.forEach((c) => screenEl.classList.toggle('wc-' + c, S.wc === c));

  // ---------- focus manager ----------
  // Renders replace the focused node, so focus is saved by id (with the text selection)
  // or by its data-* signature, and put back afterwards. A newly opened dialog, menu or
  // sheet, and the reader's side pane, gets focus on its first item; when it closes, focus returns
  // to its opener.
  const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
  const LAYERS = [ // topmost first
    ['dialog', '#overlay .dialog'],
    ['menu', '#overlay .menu'],
    ['sheet', '#overlay .sheet'],
    ['pane', '#appbody .pane2'],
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
    first(el) {
      const scope = el.querySelector('.sbody, .pbody') || el;
      return scope.querySelector('[role="menuitem"], [role="radio"][aria-checked="true"]') || scope.querySelector(FOCUSABLE) || el.querySelector(FOCUSABLE);
    },
    // useNext=false: a snackbar render must not use up a focus target meant for the next render.
    restore(useNext = true) {
      const next = useNext ? this.next : null;
      if (useNext) this.next = null;
      if (!this.open || this.outside()) return;
      const now = this.layers();
      let target = null, named = false;
      for (const [k] of LAYERS) {
        if (now[k] && !this.open[k]) { this.openers[k] = this.saved || this.lastAct; target = this.first(now[k]); break; }
      }
      // A step that names where focus goes next (a revealed result, the next level)
      if (!target && next) { target = next.map((s) => screenEl.querySelector(s)).find(Boolean) || null; named = !!target; }
      // Sent into the pane from outside it: that control is the one to come back to.
      if (named && now.pane && now.pane.contains(target) && this.savedIn !== 'pane') this.openers.pane = this.saved || this.lastAct;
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
        // The pane is not modal: focus stays in it only if it was there.
        const top = LAYERS.filter(([k]) => k !== 'pane' || this.savedIn === k).map(([k]) => now[k]).find(Boolean);
        // The masthead's name stands before the title of a page below a section, so the title comes first.
        target = (top && this.first(top)) || screenEl.querySelector('#appbody .phead .title[tabindex]') || screenEl.querySelector('#appbody .name');
      }
      this.open = null;
      if (!target || document.activeElement === target) return;
      focusEl(target);
      // What a step just opened may lie below the fold of its sheet or page.
      if (named) target.scrollIntoView({ block: 'nearest' });
      const r = this.saved && this.saved.range;
      if (r && this.saved.sel === '#' + CSS.escape(target.id || '')) { try { target.setSelectionRange(r[0], r[1]); } catch { /* not a text control */ } }
    },
  };

  // ---------- snackbar ----------
  // A strip across the page, on top of the highest visible bar or sheet at the bottom. Under a
  // dialog the page's bars do not count: low on the screen the strip is clear of the dialog.
  // Offsets come from the layout (offsetTop), not from rects, which the frame's scale changes.
  const visible = (el) => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && el.offsetHeight > 0; };
  function topIn(el) {
    let y = 0, e = el;
    while (e && e !== screenEl) { y += e.offsetTop; e = e.offsetParent; }
    return y;
  }
  function placeSnack() {
    const sn = screenEl.querySelector('#snackhost .snack');
    if (!sn) return;
    const H = screenEl.clientHeight;
    let top = H;
    screenEl.querySelectorAll(screenEl.querySelector('#overlay .dialog') ? '.gesturebar' : '.navbar, .rvfoot, .readerbar:not(.away), .tasksheet, .srcask > .srcfoot, .gesturebar, #overlay .sheet').forEach((el) => {
      if (!el.closest('#ghosts') && visible(el)) top = Math.min(top, topIn(el));
    });
    sn.style.setProperty('--snack-b', H - top + 'px');
  }
  let snackSeq = 0;
  function renderSnack() {
    const host = $('snackhost');
    if (!host) return;
    Focus.save();
    host.innerHTML = S.snack ? Screens.snack(S.snack) : '';
    placeSnack();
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
  let renders = 0;
  // Another theme, language or size is no motion of the app: colours change at once.
  function still() { screenEl.classList.add('still'); requestAnimationFrame(() => requestAnimationFrame(() => screenEl.classList.remove('still'))); }
  // opts.nav: 'forward' | 'back' | 'through' (another section) | null; opts.harness: a harness
  // change, no motion. The motion engine unfolds a page or a sheet from ctx.from, the control that
  // was used, and folds a page back into ctx.to, the control that once opened it.
  const opener = () => Focus.lastAct && Focus.lastAct.sel;
  function render(opts = {}) {
    renders += 1;
    if (opts.harness) still();
    UI.keep(S.data.glossary.map((g) => g.translation));
    applyLang();
    applyScheme();
    fit();
    const { w, h } = size();
    S.wc = widthClass(w);
    S.size = { w, h };
    const nav = opts.nav || null;
    if (nav && S.snack && S.snack.undo) { S.snack = null; renderSnack(); }
    // A new screen starts at the top; any other render keeps every keyed scroll position.
    // Back and a return to a destination bring the positions saved when the screen was left.
    const scrolls = opts.scrolls || (nav === 'forward' || nav === 'through' ? keepScroll($('overlay') || screenEl) : keepScroll(screenEl));
    const secrets = nav ? [] : keepSecrets();
    Focus.save();
    const fresh = skeleton();
    // A new screen has no scroll position to keep: the reader goes back to its place in the text.
    if (fresh && S.route.at) S.ui.viewAnchor = S.route.at;
    const ctx = { layer: 'app', nav, root: screenEl, harness: !!opts.harness || fresh, quick: !pointerMode, from: opener(), to: opts.focus && opts.focus[0] };
    motion('before', ctx);
    $('appbody').innerHTML = Screens.render(S);
    $('overlay').innerHTML = Screens.overlay(S);
    stamp(); // before anything is measured
    restoreScroll(screenEl, scrolls);
    restoreSecrets(secrets);
    Screens.after && Screens.after(S, screenEl);
    placeSnack();
    motion('after', ctx);
    applyInert();
    harnessButtons();
    if (opts.focus) Focus.next = Focus.next || opts.focus;
    Focus.restore();
    persist();
  }
  // Re-render only the overlay layer (keeps text selection and scroll in the reader)
  function renderOverlay() {
    const o = $('overlay');
    if (!o) return;
    renders += 1;
    const ctx = { layer: 'overlay', nav: null, root: screenEl, quick: !pointerMode, from: opener() };
    const scrolls = keepScroll(o);
    Focus.save();
    motion('before', ctx);
    o.innerHTML = Screens.overlay(S);
    restoreScroll(o, scrolls);
    // Second pass: floating toolbars and menus are placed from their measured size, before
    // Motion.after reads where they ended up (render() does this inside Screens.after).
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
  // Other data than before: a page at its start, with no transient state left over (menus, form values,
  // snack, and anything motion.js remembers about the previous values).
  function restart(name) {
    const used = Focus.lastAct && Focus.lastAct.sel;
    S.route = { name }; S.history = []; S.ui = {}; S.todayOrder = null; S.pasted = null; navState = {};
    clearTimeout(App._st); S.snack = null;
    const host = $('snackhost'); if (host) host.innerHTML = '';
    Focus.openers = {}; Focus.lastAct = null;
    motion('reset', {});
    render({ harness: true });
    turned = used;
  }
  // Another tab of this browser saved something. What it saved is newer than what this tab holds, so it
  // comes in here before this tab saves again; the page stays. When somebody signed in or out there, or the
  // guest's work moved to an account, this tab starts again as whoever uses the app now. It saves nothing
  // until then, and waits a moment so that the other tab has written everything.
  let missed = false; // during a student test: for later
  const startAgain = () => { App.holdSaves(true); setTimeout(() => location.reload(), 300); };
  async function follow() {
    missed = disk !== device;
    if (missed || !kept || !S.user) return;
    if (!disk.has(Store.keyOf(S.user.id))) { startAgain(); return; }
    const { data } = Store.open(disk, S.user.id, APP_DATA), old = S.data;
    if (JSON.stringify(data) !== JSON.stringify(old)) {
      S.data = data;
      if (data.dayOffset !== old.dayOffset || Store.lost(old, data)) restart('today');
      else if (data.actingAs !== old.actingAs) App.setActor(data.actingAs); // the page can be one that this member may not see
      else render({ harness: true });
    }
    const now = await onDevice.current();
    if (disk === device && now.ok && now.user.id !== S.user.id) startAgain();
  }
  window.addEventListener('storage', (ev) => { if ([null, Auth.KEY, S.user && Store.keyOf(S.user.id)].includes(ev.key)) follow(); });
  const App = window.App = {
    S, render, renderOverlay, persist, persistSoon, placeSnack,
    // While on, everything is saved, accounts included, into a storage that nobody keeps: what is on
    // the device stays as it is, also when the page is reloaded in the middle.
    holdSaves(on) {
      const storage = Store.memory();
      disk = on ? Store.disk(() => storage) : device;
      Auth.repo = on ? Auth.local({ storage: () => storage, crypto: window.crypto }) : onDevice;
      if (!on && missed) follow();
    },
    // Another person uses the app: their data takes the place of what is open. So ask persist() first,
    // before the session changes, and do not go on when it says no. take: what the one before did moves to
    // this person. False when there was no room for that; then it is still where it was.
    enter(user, { take = false, page = 'today' } = {}) {
      persist();
      const moved = !take || Store.move(disk, S.user.id, user.id);
      if (user.id !== S.user.id) { const { data, bad } = Store.open(disk, user.id, APP_DATA); Object.assign(S, { user, data, unreadable: bad }); }
      // The guest's work is not acting as anybody: the new account starts as itself.
      if (take && moved) S.data.actingAs = 'me';
      restart(page);
      return moved;
    },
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
      const r = Screens.backTo();
      S.history.pop();
      const { _scroll: scrolls, _focus: focus } = r;
      delete r._scroll; delete r._focus;
      S.route = r;
      S.ui = {};
      render({ nav: 'back', scrolls: scrolls || null, focus: focus ? [focus] : null });
    },
    // The three sections (masthead, bottom bar) keep their state, as Android's multiple
    // back stacks do: switching away saves the route, scroll positions and back stack of the
    // destination being left (an open project included); switching back restores them.
    switchTo(name) {
      const body = $('appbody');
      const here = Screens.destOf(S.route);
      if (here === name) {
        // Choosing the section again on its own page goes to the top of the page.
        if (S.route.name === name) {
          if (body.querySelector('[data-act="close-pane"]')) { Screens.act['close-pane'](); return; }
          const sc = body && body.querySelector('.main .scroll');
          if (sc) sc.scrollTop = 0;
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
    // undo: offered as a word in the notice, which then waits until the page is left.
    snack(text, params, undo) {
      const id = ++snackSeq;
      S.snack = { id, text, params, undo };
      renderSnack();
      clearTimeout(App._st);
      if (undo) return;
      App._st = setTimeout(() => { if (S.snack && S.snack.id === id) App.closeSnack(); }, 4000);
    },
    // A deletion the student can take back, instead of a question before it. change() does it and draws the
    // page; Undo puts back what it changed and nothing else (Store.undo).
    undoable(text, params, change, after) {
      const was = JSON.parse(JSON.stringify(S.data));
      change();
      const now = JSON.parse(JSON.stringify(S.data));
      App.snack(text, params, () => { App.closeSnack(); Store.undo(S.data, was, now); if (after) after(); render(); });
    },
    closeSnack() {
      clearTimeout(App._st);
      if (!S.snack) return;
      S.snack = null;
      renderSnack();
    },
    log(type, detail = {}) {
      const e = Object.assign({ t: Date.now(), type, dev: S.dev, lang: S.lang, motion: MotionPref.pref, reducedMotion: MotionPref.reduced() }, detail);
      S.events.push(e);
      window.dispatchEvent(new CustomEvent('proto:event', { detail: e }));
    },
    // For the demo control: moves the day the data is on (0 is the sample's first day). Due dates,
    // checks and "today" follow. Today starts again from its list, because what was open there and
    // its order belong to the other day; a page of another section stays.
    setDay(offset) {
      S.data.dayOffset = offset;
      S.todayOrder = null; S.ui = {};
      delete navState.today;
      S.history = S.history.filter((r) => Screens.destOf(r) !== 'today');
      if (Screens.destOf(S.route) === 'today') S.route = { name: 'today' };
      render({ harness: true });
    },
    // For the demo control: another member acts in Projects. A page that was opened there from the student's
    // own library (a card that was handed in) is left for the page of Projects before it, and the page waiting in
    // another section's place or in a back stack goes too.
    setActor(id) {
      const own = (r) => Screens.destOf(r) === 'projects' && !['projects', 'project', 'task'].includes(r.name);
      const chosen = ({ heatDay, heatWeeks, ...r }) => r; // what was looked at in the activity
      const leave = (x) => {
        const history = x.history.filter((r) => !own(r)).map(chosen);
        return own(x.route) ? { route: history.pop() || { name: 'projects' }, scrolls: null, history } : { ...x, route: chosen(x.route), history };
      };
      S.data.actingAs = id; S.ui = {};
      Object.keys(navState).forEach((k) => { navState[k] = leave(navState[k]); });
      ({ route: S.route, history: S.history } = leave({ route: S.route, history: S.history }));
      render({ harness: true });
    },
    resetData() { S.data = Store.fresh(APP_DATA); restart('today'); },
    // The same without the sample course. Ask first where something was done (own-start in account.js).
    startOwn() { S.data = Store.empty(APP_DATA); restart('add'); },
  };

  let turned = null; // the control whose click rendered the page last
  screenEl.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || !screenEl.contains(el)) return;
    const fn = Screens.act[el.dataset.act];
    if (!fn) return;
    ev.preventDefault();
    const sig = Focus.sig(el);
    // The second click of a double click was meant for the control the first one used, not for what
    // the page shows there now.
    if (ev.detail > 1 && turned && sig.sel !== turned) return;
    Focus.lastAct = sig;
    // Using any control outside an open menu or selection toolbar closes it (OV-M4).
    let dismissed = false;
    if (S.ui.menu && !el.closest('.menu')) { S.ui.menu = null; dismissed = true; }
    if (S.ui.sel && !el.closest('.seltb, .menu')) { S.ui.sel = null; dismissed = true; }
    const n = renders;
    fn(el, S, ev);
    if (dismissed && renders === n) renderOverlay();
    turned = renders === n ? null : sig.sel;
  });
  // Enter in a form (Library search) runs the form's data-submit action; nothing navigates.
  screenEl.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.target.closest('[data-submit]');
    const fn = f && Screens.act[f.dataset.submit];
    if (fn) { Focus.lastAct = Focus.sig(document.activeElement); fn(f, S, ev); }
  });
  // The whole field of a date opens its calendar, not only the small sign at its end.
  screenEl.addEventListener('click', (ev) => {
    const f = ev.target.closest('input[type="date"]');
    if (f && f.showPicker) { f.focus(); try { f.showPicker(); } catch { /* not allowed here: the field can still be typed in */ } }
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
    const u = S.ui, has = (sel) => !!screenEl.querySelector(sel);
    if (u.dialog) { u.dialog = null; renderOverlay(); }
    else if (u.menu || u.sel) { u.menu = null; u.sel = null; renderOverlay(); }
    else if (u.result && has('#overlay :is(.sheet, .dialog)')) Screens.act.close();
    else if (has('#appbody .pane2')) Screens.act.pane({ dataset: {} });
    else if (has('[data-act="close-pane"]')) Screens.act['close-pane']();
    else if (S.route.task) Screens.act['src-close']();
    else return;
    ev.preventDefault();
  });

  // ---------- harness wiring ----------
  function onBar(ev) {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.dev) {
      // What is typed stays: also an open result with words of the student in it (its keys start with "r:").
      const { form, ferr, failed, rename, result } = S.ui, typed = result && Object.keys(form || {}).some((k) => k.startsWith('r:') && form[k]);
      S.dev = b.dataset.dev; S.ui = { form, ferr, failed, rename, ...(typed && { result, pane: S.ui.pane }) }; render({ harness: true });
    }
    else if (b.dataset.theme) { S.theme = b.dataset.theme; render({ harness: true }); }
    // A language switch is a harness change: no motion, and the open snack is reworded too.
    else if (b.dataset.lang) { S.lang = b.dataset.lang; render({ harness: true }); renderSnack(); App.log('ui-language', { to: S.lang }); }
    else if (b.dataset.motion) { MotionPref.set(b.dataset.motion); }
    else if (b.id === 'fill-example') Review.fill();
  }

  // The app starts as whoever used it last, or as the guest when that cannot be found out. Nobody has to
  // sign in: the first page offers it on a new device, and again after signing out. The bar works from the
  // first page on.
  (async () => {
    const now = await Auth.repo.current(), user = now.ok ? now.user : Auth.GUEST;
    const { data, route, bad } = Store.open(disk, user.id, APP_DATA);
    Object.assign(S, { user, data, route: route || { name: firstStart && user.guest ? 'welcome' : 'today' } });
    applyMotion();
    render({ harness: true });
    if (!now.ok || bad) App.snack(now.error || 'snack.unreadable');
    $('hbar').addEventListener('click', onBar);
    window.addEventListener('resize', () => { if (S.dev === 'window') render({ harness: true }); else fit(); });
    TestPanel.init(App);
  })();
})();
