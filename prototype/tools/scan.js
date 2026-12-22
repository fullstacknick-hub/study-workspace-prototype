/*
 * Looks at the page as it is shown now and returns what breaks the rules of type and layout, one
 * sentence for each fault. It runs inside the page (walk.js sends it there), so it uses nothing from
 * this file or from Node. The device frame must not be scaled (walk.js sees to that). On signature.html,
 * which has no device, it looks at the whole page.
 *
 *   size       no text under 14 px, in the app none under 16; the words of the reading page are the
 *              student's own choice and exempt, the app's marks between them are not
 *   ink        no text faded with opacity
 *   width      nothing leaves the screen at the side, is cut off there or scrolls sideways
 *   contrast   text has 4.5:1 or more against what is really painted behind it
 *   words      no missing key, empty placeholder or "undefined"; text in the other language than the
 *              page around it is marked with its lang
 *   source     every mark of an AI output names the passages it was made from, and every translation
 *              stands under such a mark, or says that the student wrote it
 *   lines      at most six dividing lines on one screen
 *   controls   every button and field leads to a handler, and every field has a name
 */
module.exports = function scan() {
  const MOST_LINES = 6;
  const faults = new Set(), screen = document.getElementById('screen') || document.body, edge = screen.getBoundingClientRect();
  if (Math.abs(edge.width - screen.offsetWidth) > 0.5) return ['the device frame is scaled, so nothing was measured'];
  const name = (el) => { const c = el.closest('[class]'), s = el.textContent.trim() || el.value || el.placeholder || ''; return `${c === el ? '' : el.tagName.toLowerCase() + ' in '}${c ? '.' + c.getAttribute('class').trim().split(/\s+/).join('.') : ''} “${s.slice(0, 40)}”`; };
  const fault = (what, el) => faults.add(`${what}: ${name(el)}`);
  const styles = new Map(), css = (el) => styles.get(el) || styles.set(el, getComputedStyle(el)).get(el);

  // ---------- colour ----------
  const rgba = (s) => {
    const n = (s.match(/-?[\d.]+(e-\d+)?/g) || []).map(Number);
    if (s.startsWith('rgb')) return [n[0], n[1], n[2], n[3] ?? 1];
    if (s.startsWith('color(srgb')) return [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1];
    throw new Error('A colour this check cannot read: ' + s);
  };
  const over = (top, under, a = top[3]) => [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1);
  const light = (c) => c.slice(0, 3).map((x) => { const v = x / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const opacity = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(css(e).opacity); return o; };
  const fill = (el) => { const c = rgba(css(el).backgroundColor); c[3] *= opacity(el); return c; };
  // What is painted behind el at a point: the layers there from top to bottom, whatever their place
  // in the document. null: el is covered there. Off the screen the ancestors stand in for the layers.
  function behind(el, x, y) {
    const layers = document.elementsFromPoint(x, y), at = layers.findIndex((e) => e === el || el.contains(e));
    if (at >= 0 && layers.slice(0, at).some((e) => fill(e)[3] > 0.01)) return null;
    let stack = at >= 0 ? layers.slice(at) : [];
    if (at < 0) { if (layers.length && y < edge.bottom && y > edge.top && layers.some((e) => screen.contains(e) && fill(e)[3] > 0.01 && !e.contains(el))) return null; for (let e = el; e; e = e.parentElement) stack.push(e); }
    const seen = [];
    for (const e of stack) {
      if (css(e).backgroundImage !== 'none') fault('a picture or gradient stands behind text, check it by hand', el);
      const c = fill(e);
      if (c[3] > 0.01) seen.push(c);
      if (c[3] > 0.99) break;
    }
    return seen.reverse().reduce((under, c) => over(c, under), [255, 255, 255, 1]);
  }
  function contrast(el, colour, rects) {
    for (const r of rects.slice(0, 6)) {
      const bg = behind(el, r.left + r.width / 2, r.top + r.height / 2);
      if (!bg) continue;
      const c = rgba(colour), q = ratio(over(c, bg, c[3] * opacity(el)), bg);
      if (q < 4.5) fault(`contrast ${q.toFixed(2)}`, el);
      return;
    }
  }

  // ---------- every piece of text ----------
  const inApp = (el) => !!el.closest('#appbody, #overlay, #snackhost');
  const shown = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !el.closest('.vh, .ic, #ghosts, #announce');
  const least = (el) => (inApp(el) ? 16 : 14);
  const ownSize = (el) => !!el.closest('.rs .col :is(.para, .rsh)') && !el.closest('.marks, .pmark, button');
  function text(el, s, st, rects) {
    const size = parseFloat(st.fontSize);
    if (size < least(el) && !ownSize(el)) fault(`${size} px`, el);
    if (opacity(el) < 1) fault('faded with opacity', el);
    contrast(el, st.color, rects);
    if (/\bundefined\b|\bNaN\b|\[object |\{\w+\}/.test(s)) fault('bad text', el);
    if (/^[a-z]+(\.\w+)+$/i.test(s) && !I18n.has(s) && Object.keys(I18n.rows).some((k) => k.startsWith(s.split('.')[0] + '.'))) fault('a missing key', el);
    if (inApp(el)) {
      const lang = el.closest('[lang]').lang.slice(0, 2), han = /[\u3400-\u9fff]/;
      const line = el.closest('p, h1, h2, h3, h4, li, td, button, label, .head, .facts > span') || el;
      if (lang === 'zh' && !el.matches('input, textarea') && !han.test(line.textContent) && /[a-z]{3,} [a-z]{3,}/i.test(s)) fault('English text inside Chinese', el);
      if (lang === 'en' && han.test(s)) fault('Chinese text inside English', el);
    }
  }
  function sides(el, rects) {
    for (let a = el.parentElement && el; a && a !== document.body; a = a.parentElement) {
      const x = css(a).overflowX;
      if (x === 'visible') continue;
      if (a.matches('.tabs, .switcher')) return; // rows of tabs may scroll sideways
      const b = a.getBoundingClientRect();
      if (rects.some((r) => r.right > b.right + 1 || r.left < b.left - 1)) { fault(a === screen ? 'leaves the screen at the side' : 'cut off at the side', el); return; }
    }
  }
  // A modal layer makes the page inert, and inert or click-through elements are not found at a point.
  const inert = [...document.querySelectorAll('[inert]')], all = document.createElement('style');
  inert.forEach((e) => { e.inert = false; });
  all.textContent = '* { pointer-events: auto !important; }';
  document.head.append(all);
  try {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      const el = n.parentElement, s = n.data.trim();
      if (!s || el.closest('script, style, svg, textarea, select') || !shown(el)) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
      if (!rects.length) continue;
      text(el, s, css(el), rects);
      sides(el, rects);
    }
    document.querySelectorAll('input:not([type=checkbox], [type=radio], [type=range]), textarea, select').forEach((el) => {
      if (!shown(el)) return;
      const empty = !el.value, s = empty ? el.placeholder : el.value;
      if (s) text(el, s, empty ? getComputedStyle(el, '::placeholder') : css(el), [el.getBoundingClientRect()]);
      sides(el, [el.getBoundingClientRect()]);
    });
    document.querySelectorAll('body *').forEach((el) => {
      if (!shown(el)) return;
      if (['auto', 'scroll'].some((v) => css(el).overflowX === v) && el.scrollWidth > el.clientWidth + 1 && !el.matches('.tabs, .switcher')) fault(`scrolls sideways by ${el.scrollWidth - el.clientWidth} px`, el);
      ['::before', '::after'].forEach((p) => { const st = getComputedStyle(el, p); if (/[\w\u3400-\u9fff]/.test(st.content.replace(/^(none|normal|counter.*)$/, ''))) { if (parseFloat(st.fontSize) < least(el) && !ownSize(el)) fault(`${st.fontSize} in ${p}`, el); } });
    });
    document.querySelectorAll('#appbody .tag.role, #overlay .tag.role').forEach((el) => { if (shown(el) && !el.dataset.anchors) fault('an AI output without its source', el); });
    document.querySelectorAll('#appbody .aibox, #overlay .aibox').forEach((el) => { if (shown(el) && !el.querySelector('.tag.role')) fault('an AI output without its label', el); });
    const named = [...document.querySelectorAll('#rs .tag.role[data-role="ai.translation"]')].filter(shown).flatMap((el) => el.dataset.anchors.split(','));
    document.querySelectorAll('#rs [data-own]').forEach((el) => { if (shown(el) && !el.querySelector('.tag.edited')) fault('a translation by the student that does not say so', el); });
    document.querySelectorAll('#rs [data-tr]:not([data-own])').forEach((el) => { if (shown(el) && !named.includes(el.dataset.pid)) fault('a translation without a label that names its passage', el); });
    document.querySelectorAll('input, textarea, select').forEach((el) => { const by = [...el.labels, document.getElementById(el.getAttribute('aria-labelledby') || '')]; if (shown(el) && !el.ariaLabel && !by.some((x) => x && x.textContent.trim())) fault('a field without a name', el); });
    if (window.Screens) {
      const kinds = { act: 'act', submit: 'act', input: 'input', change: 'change' };
      Object.entries(kinds).forEach(([kind, table]) => screen.querySelectorAll(`[data-${kind}]`).forEach((el) => { if (typeof Screens[table][el.dataset[kind]] !== 'function') fault(`does nothing, no handler for data-${kind}="${el.dataset[kind]}"`, el); }));
      screen.querySelectorAll('button:not([data-act])').forEach((el) => { if (shown(el)) fault('a button without data-act', el); });
    }
  } finally { all.remove(); inert.forEach((e) => { e.inert = true; }); }
  // ---------- lines ----------
  // Lines part a page into its parts and nothing smaller, so there are few of them (--part-line).
  const line = (el) => { const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;color:var(--outline-variant)'; el.append(probe); const c = getComputedStyle(probe).color; probe.remove(); return c; };
  const at = document.querySelector('#screen .main');
  if (at) {
    const colour = line(at), lines = [...screen.querySelectorAll('.main, .main *')].filter((el) => {
      const r = el.getBoundingClientRect(), c = css(el);
      if (['Top', 'Right', 'Bottom', 'Left'].every((s) => parseFloat(c[`border${s}Width`]))) return false; // a square, not a line
      return r.width && r.top < edge.bottom && r.bottom > edge.top && [['Top', r.top], ['Left', edge.top + 1]].some(([side, y]) => parseFloat(c[`border${side}Width`]) && c[`border${side}Color`] === colour && y > edge.top && y < edge.bottom);
    });
    if (lines.length > MOST_LINES) fault(`${lines.length} dividing lines on one screen, at most ${MOST_LINES}`, lines[0]);
  }
  return [...faults];
};
