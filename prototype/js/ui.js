/* Small rendering helpers shared by all screens. Classic script: exposes window.UI.
   Every word on screen comes from i18n.js (window.t), so this file holds no UI text. */
(function () {
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // A Material Symbol by its ligature name. "m:<state>" draws that mastery glyph from the sprite
  // in index.html instead, so every call site that shows a state gets the drawn series.
  const ic = (name, cls = '') => (String(name).startsWith('m:')
    ? `<svg class="ic mg ${cls}" aria-hidden="true" focusable="false"><use href="#g-${name.slice(2)}"/></svg>`
    : `<span class="ic ${cls}" aria-hidden="true">${name}</span>`);

  // Mastery state: glyph + label, same everywhere, never red. The label follows the UI
  // language (English in en-GB, like the dates); keys never reach the screen. The glyphs are one
  // drawn ring that fills as the card is learnt (docs/SIGNATURE_SHEET.md, section c). New is
  // dashed, so it is never mistaken for the state picker's radios.
  const STATES = ['new', 'confused', 'practicing', 'explained', 'retained'];
  const MASTERY = Object.fromEntries(STATES.map((k) => [k, { icon: 'm:' + k, get label() { return t('state.' + k); } }]));
  // key: a motion key (data-mk). The chip then pulses when the card's state changes (data-mv).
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
  const caution = (kind, extra) => `<span class="caution">${ic('warning')}${t('caution.' + kind)}${extra ? `${NBSP}<span class="muted">· ${esc(extra)}</span>` : ''}</span>`;

  // Flags are never states and never change the glyph: a 16 px symbol and words after the state
  // label, in a fixed order: check due, source changed, set by you (signature sheet, section c).
  // The outlined tag shape stays reserved for AI origin.
  const FLAGS = { checkDue: 'event_upcoming', sourceChanged: 'difference', setByYou: 'person_edit' };
  const flag = (kind) => `<span class="flag">${ic(FLAGS[kind], 's16')}${t('flag.' + kind)}</span>`;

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
  const srcList = (ids, start = 1) => ids.map((p, i) => src(start + i, p)).join('');

  const sourceIcon = (type) => ({ pdf: 'description', slides: 'slideshow', image: 'photo_camera', note: 'edit_note' }[type] || 'description');

  // Dates read "17 Dec" in English and "12月17日" in Chinese (i18n.js). The English space is a
  // no-break space so day and month never split across lines.
  const NBSP = ' ';
  const fmtDate = (iso) => I18n.date(iso);
  // "2026-12-16 22:40" -> "16 Dec, 22:40" / "12月16日 22:40"
  const fmtWhen = (s) => I18n.when(s);
  // Negative numbers use the real minus sign (U+2212), like the expressions they sit in.
  const num = (n) => String(n).replace(/^-/, '−');
  // Curly quotes around quoted text (student writing, passages, terms). Mainland Chinese uses
  // the same “ ” marks, so one helper serves both languages.
  const quote = (s) => `“${s}”`;

  window.UI = { esc, ic, flag, mastery, MASTERY, stateLabel, aiTag, caution, src, srcList, sourceIcon, fmtDate, fmtWhen, num, quote, NBSP };
})();
