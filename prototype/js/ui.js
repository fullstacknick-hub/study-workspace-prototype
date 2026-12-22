/* Small rendering helpers shared by all screens. Classic script: exposes window.UI.
   Every word on screen comes from i18n.js (window.t), so this file holds no UI text. */
(function () {
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // An icon of the sprite in index.html, so nothing has to be loaded before it shows. "m:<state>" is the
  // glyph of a learning state.
  const ic = (name, cls = '') => (String(name).startsWith('m:')
    ? `<svg class="ic mg ${cls}" aria-hidden="true" focusable="false"><use href="#g-${name.slice(2)}"/></svg>`
    : `<svg class="ic ${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`);

  // The two drawn marks of the page heads: an arrow back and a cross.
  const stroke = (d) => `<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
  const ARROW = stroke('M20 12H5M11 5.5 4.5 12 11 18.5'), CROSS = stroke('M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5');

  // Chinese has no spaces, so a headline can break in the middle of a word. This keeps words whole,
  // "第八次" and "p-value" too. Takes and returns HTML; tags hold no Chinese text, so they stay as they are.
  const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
  const ORD = '第[一二三四五六七八九十百]+[\\u4e00-\\u9fff]', RUN = new RegExp(`${ORD}|(?:(?!第[一二三四五六七八九十百])[\\u4e00-\\u9fff]){2,}`, 'g');
  // keep: words of the student's own courses that no dictionary has whole (标准差), from the glossary.
  let known = null;
  const keep = (list) => { const own = [...new Set(list)].filter((x) => /^[\u4e00-\u9fff]{2,7}$/.test(x)).sort((a, b) => b.length - a.length); known = own.length ? new RegExp(`(${own.join('|')})`) : null; };
  const cut = (run) => (known ? run.split(known) : [run]).flatMap((x, i) => (i % 2 ? [{ segment: x }] : [...seg.segment(x)]));
  const words = (html) => {
    const s = String(html).replace(/\b\w-\w+/g, '<span class="nowrap">$&</span>');
    return seg ? s.replace(RUN, (run) => (new RegExp('^' + ORD).test(run) ? [{ segment: run }] : cut(run))
      .map((w) => (w.segment.length > 1 ? `<span class="nowrap">${w.segment}</span>` : w.segment)).join('')) : s;
  };

  // Mastery state: glyph + label, same everywhere, never red. The label follows the UI
  // language (English in en-GB, like the dates); keys never reach the screen. The glyphs are one
  // drawn ring that fills as the card is learnt (docs/SIGNATURE_SHEET.md, section c). New is
  // dashed, so it is never mistaken for the state picker's radios.
  const STATES = ['new', 'confused', 'practicing', 'explained', 'retained'];
  const MASTERY = Object.fromEntries(STATES.map((k) => [k, { icon: 'm:' + k, get label() { return t('state.' + k); } }]));
  // key: a motion key (data-mk). A rule is drawn under the state when it changes (data-mv).
  // Motion keys and values are state keys, never the translated label.
  const mastery = (state, key) => {
    const m = MASTERY[state] || MASTERY.new;
    const mk = key ? ` data-mk="${esc(key)}" data-mv="${esc(state)}"` : '';
    return `<span class="ms" data-state="${esc(state)}"${mk}>${ic(m.icon)}${m.label}</span>`;
  };
  // Human label for a stored state key ("practicing" -> "Practising" / "练习中").
  const stateLabel = (state) => (MASTERY[state] || MASTERY.new).label;

  // Origin marker for AI output, naming the AI's role ("AI hint", "AI translation").
  // Student-written content has no marker. Tapping the label shows model, task, date
  // and the passages that were sent (research AI-4, AI-5). role: an i18n key (role.*).
  const aiTag = (role = 'role.answer', edited = false, anchors = []) => {
    const label = t(role);
    return `<span class="origin"><button class="tag role" data-act="ai-info" data-role="${esc(role)}" data-anchors="${esc(anchors.join(','))}" aria-label="${esc(t('role.details', { role: label }))}">${esc(label)}</button>` +
      (edited ? `<span class="tag edited">${t('ai.editedByYou')}</span>` : '') + `</span>`;
  };

  // Caution labels: exactly three phrases.
  const caution = (kind, extra) => `<span class="caution">${ic('warning')}${t('caution.' + kind)}${extra ? `${NBSP}· ${esc(extra)}` : ''}</span>`;

  // Numbered source-link chip. One style everywhere. The screens register UI.anchorLabel and
  // UI.passage, so the screen-reader label names the passage ("Source 1: Chapter 5: Elasticity,
  // p. 112"), and a chip whose passage is gone shows as unavailable (signature sheet, section d).
  const src = (n, passageId) => {
    const U = window.UI;
    const gone = !!U.passage && !U.passage(passageId);
    const where = !gone && U.anchorLabel ? U.anchorLabel(passageId) : '';
    const label = (where ? t('anchor.sourceAt', { n, anchor: where }) : t('anchor.source', { n })) + (gone ? t('anchor.unavailable') : '');
    return gone
      ? `<span class="src unavailable" role="button" aria-disabled="true" tabindex="0" aria-label="${esc(label)}">${n}</span>`
      : `<button class="src" data-act="open-anchor" data-p="${esc(passageId)}" aria-label="${esc(label)}">${n}</button>`;
  };

  // Dates read "17 Dec" in English and "12月17日" in Chinese (i18n.js). The English space is a
  // no-break space so day and month never split across lines.
  const NBSP = ' ';
  const fmtDate = (iso) => I18n.date(iso);
  // Negative numbers use the real minus sign (U+2212), like the expressions they sit in.
  const num = (n) => String(n).replace(/^-/, '−');
  // Curly quotes around quoted text (student writing, passages, terms). Mainland Chinese uses
  // the same “ ” marks, so one helper serves both languages.
  const quote = (s) => `“${String(s).replace(/“/g, '‘').replace(/”/g, '’')}”`; // quotes inside are single

  // Where an element or a text range shows, in unscaled px relative to root (#screen): the device
  // frame is scaled to fit the window, so a rect is never used as it is.
  const box = (el, root) => {
    const s = root.getBoundingClientRect(), r = el.getBoundingClientRect(), k = s.width / root.offsetWidth || 1;
    const x = (r.left - s.left) / k, y = (r.top - s.top) / k, w = r.width / k, h = r.height / k;
    return { x, y, w, h, r: x + w, b: y + h };
  };

  window.UI = { keep, esc, ic, words, ARROW, CROSS, mastery, MASTERY, stateLabel, aiTag, caution, src, fmtDate, num, quote, NBSP, box };
})();
