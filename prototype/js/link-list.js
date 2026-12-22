/*
 * The list that opens when [[ is typed in a textarea with data-links. It lies over the page beside the
 * caret and is kept apart from the render: the field never loses its place, its selection, or the
 * characters a Chinese keyboard has not finished. What it offers comes from Links.suggest.
 */
(function () {
  const { en, announce } = Screens.kit, { box } = UI;
  const ID = 'lk-list', screen = document.getElementById('screen');
  let L = null;    // { field, items, at (of the [[), i (the marked one) }
  let shut = null; // the [[ the student closed the list for, until they leave it
  const COMBO = { role: 'combobox', 'aria-autocomplete': 'list', 'aria-haspopup': 'listbox', 'aria-expanded': 'true', 'aria-controls': ID };
  const listEl = () => document.getElementById(ID);

  function close() {
    if (!L) return;
    [...Object.keys(COMBO), 'aria-activedescendant'].forEach((a) => L.field.removeAttribute(a));
    if (listEl()) listEl().remove();
    L = null;
  }
  // Where a place in the text stands on the screen, from a copy of the field that is not shown.
  function spot(field, at) {
    const cs = getComputedStyle(field), copy = document.createElement('div'), mark = document.createElement('span');
    ['font', 'letterSpacing', 'padding', 'border', 'boxSizing', 'textAlign', 'lineBreak', 'textAutospace'].forEach((p) => { copy.style[p] = cs[p]; });
    Object.assign(copy.style, { position: 'absolute', visibility: 'hidden', top: 0, left: 0, width: field.offsetWidth + 'px', whiteSpace: 'pre-wrap', overflowWrap: 'break-word' });
    copy.lang = field.lang || screen.lang;
    mark.textContent = '\u200b';
    copy.append(field.value.slice(0, at), mark);
    screen.append(copy);
    const b = box(field, screen), out = { x: b.x + mark.offsetLeft - field.scrollLeft, y: b.y + mark.offsetTop - field.scrollTop, h: mark.offsetHeight };
    copy.remove();
    return out;
  }
  // Under the line that is being written, or over it where the list would lie behind the keyboard, which
  // takes the lower part of the screen on a touch device.
  function put(el) {
    const M = 8, W = screen.offsetWidth, high = document.getElementById('appbody').offsetTop + M, low = screen.offsetHeight * (S.dev === 'window' ? 1 : 0.6) - M;
    const at = spot(L.field, L.at), line = spot(L.field, L.field.selectionStart), under = low - (line.y + line.h + 4), over = line.y - 4 - high;
    el.style.maxHeight = '';
    const h = el.offsetHeight, down = under >= Math.min(h, 168) || under >= over, max = Math.max(96, Math.min(h, down ? under : over));
    el.style.maxHeight = max + 'px';
    el.style.left = Math.round(Math.max(M, Math.min(at.x, W - el.offsetWidth - M))) + 'px';
    el.style.top = Math.round(down ? line.y + line.h + 4 : line.y - 4 - max) + 'px';
  }
  function mark(i) {
    const rows = [...listEl().querySelectorAll('[role="option"]')];
    L.i = i;
    rows.forEach((r, k) => r.setAttribute('aria-selected', String(k === i)));
    if (rows[i]) { rows[i].scrollIntoView({ block: 'nearest' }); L.field.setAttribute('aria-activedescendant', rows[i].id); } else L.field.removeAttribute('aria-activedescendant');
  }
  // typed false: the caret only moved. In a link that is finished it goes on its way without a list.
  function update(field, typed) {
    const o = field.selectionStart === field.selectionEnd && Links.open(field.value, field.selectionStart);
    if (!o || (o.closed && !typed)) { shut = null; close(); return; }
    if (shut === o.at) return;
    const own = S.route.name === 'edit' && S.route.ref, ref = own && Links.refOf(own);
    const items = Links.suggest(S.data, o.q, { not: ref, courseId: ref ? Links.courseOf(S.data, ref) : S.route.courseId }), before = L && L.items.length;
    L = { field, items, at: o.at, i: 0 };
    let el = listEl();
    if (!el) { el = document.createElement('ul'); el.id = ID; el.className = 'lklist'; el.setAttribute('role', 'listbox'); screen.append(el); }
    el.setAttribute('aria-label', t('link.list'));
    Object.entries(COMBO).forEach(([a, v]) => field.setAttribute(a, v));
    el.innerHTML = items.map((x, i) => `<li role="option" id="${ID}-${i}" data-i="${i}"><span class="hd">${en(x.name)}</span>${Screens.kit.facts([LinkPages.kind(x.ref.type), LinkPages.courseOf(x.ref), x.other && en(x.other)])}</li>`).join('') || `<li class="none" role="presentation">${t('link.none')}</li>`;
    el.scrollTop = 0;
    mark(items.length ? 0 : -1); put(el);
    if (before !== items.length) announce(items.length ? t('link.found', { n: items.length }) : t('link.none'));
  }
  function pick(i) {
    const { field, items } = L, o = Links.open(field.value, field.selectionStart), x = items[i];
    if (!x || !o) { close(); return; }
    field.setRangeText(`[[${x.label}]]`, o.at, o.end, 'end');
    close();
    field.dispatchEvent(new InputEvent('input', { bubbles: true })); // the field's own handler stores it
  }

  const linked = (el) => el.matches('textarea[data-links]');
  // While a Chinese keyboard is composing, the field holds letters that are not the text yet, and Enter
  // belongs to the keyboard.
  screen.addEventListener('input', (ev) => { if (linked(ev.target) && !ev.isComposing) update(ev.target, true); });
  screen.addEventListener('compositionend', (ev) => { if (linked(ev.target)) update(ev.target, true); });
  screen.addEventListener('keydown', (ev) => {
    if (!L || ev.target !== L.field || ev.isComposing || ev.keyCode === 229) return;
    const n = L.items.length, to = { ArrowDown: L.i + 1, ArrowUp: L.i - 1 }[ev.key];
    if (to !== undefined && n) mark((to + n) % n);
    else if ((ev.key === 'Enter' || ev.key === 'Tab') && n && !ev.shiftKey) pick(L.i);
    else if (ev.key === 'Escape') { shut = L.at; close(); } else return;
    ev.preventDefault();
  });
  // Moved with a key or a click, the caret can enter a [[ or leave it.
  screen.addEventListener('keyup', (ev) => { if (linked(ev.target) && !ev.isComposing && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(ev.key)) update(ev.target); });
  screen.addEventListener('click', (ev) => {
    const row = ev.target.closest(`#${ID} [role="option"]`);
    if (row && L) pick(Number(row.dataset.i)); else if (linked(ev.target)) update(ev.target);
  });
  screen.addEventListener('mousedown', (ev) => { if (ev.target.closest('#' + ID)) ev.preventDefault(); }); // the field keeps the focus
  screen.addEventListener('focusout', (ev) => { if (L && ev.target === L.field) { shut = null; close(); } });
  screen.addEventListener('scroll', (ev) => { if (L && listEl() && ev.target !== listEl()) put(listEl()); }, true);
})();
