/* Small rendering helpers shared by all screens. Classic script: exposes window.UI.
   Every word on screen comes from i18n.js (window.t), so this file holds no UI text. */
(function () {
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (name, cls = '') => `<span class="ic ${cls}" aria-hidden="true">${name}</span>`;

  // Mastery state: icon + label, same everywhere, never red. The label follows the UI
  // language (English in en-GB, like the dates); keys never reach the screen.
  const ICONS = { new: 'fiber_new', confused: 'help', practicing: 'contrast', explained: 'check', retained: 'done_all' }; // new: not a radio glyph, the state picker has real radios
  const MASTERY = Object.fromEntries(Object.keys(ICONS).map((k) => [k, { icon: ICONS[k], get label() { return t('state.' + k); } }]));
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

  // Numbered source-link chip. One style everywhere.
  const src = (n, passageId) => `<button class="src" data-act="open-anchor" data-p="${esc(passageId)}" aria-label="${esc(t('anchor.source', { n }))}">${n}</button>`;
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

  window.UI = { esc, ic, mastery, MASTERY, stateLabel, aiTag, caution, src, srcList, sourceIcon, fmtDate, fmtWhen, num, quote, NBSP };
})();
