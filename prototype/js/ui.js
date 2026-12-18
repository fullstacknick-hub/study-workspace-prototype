/* Small rendering helpers shared by all screens. Classic script: exposes window.UI. */
(function () {
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (name, cls = '') => `<span class="ic ${cls}" aria-hidden="true">${name}</span>`;

  // Mastery state: icon + label, same everywhere, never red. One spelling: en-GB, like the dates.
  const MASTERY = {
    new: { icon: 'fiber_new', label: 'New' }, // not a radio glyph: the state picker has real radios
    confused: { icon: 'help', label: 'Confused' },
    practicing: { icon: 'contrast', label: 'Practising' },
    explained: { icon: 'check', label: 'Explained' },
    retained: { icon: 'done_all', label: 'Retained' },
  };
  // key: a motion key (data-mk). The chip then pulses when the card's state changes (data-mv).
  const mastery = (state, key) => {
    const m = MASTERY[state] || MASTERY.new;
    const mk = key ? ` data-mk="${esc(key)}" data-mv="${esc(state)}"` : '';
    return `<span class="ms" data-state="${esc(state)}"${mk}>${ic(m.icon)}${m.label}</span>`;
  };
  // Human label for a stored state key ("practicing" -> "Practising"); keys never reach the screen.
  const stateLabel = (state) => (MASTERY[state] || MASTERY.new).label;

  // Origin marker for AI output, naming the AI's role ("AI hint", "AI translation").
  // Student-written content has no marker. Tapping the label shows model, task, date
  // and the passages that were sent (research AI-4, AI-5).
  const aiTag = (role = 'AI', edited = false, anchors = []) =>
    `<span class="origin"><button class="tag role" data-act="ai-info" data-role="${esc(role)}" data-anchors="${esc(anchors.join(','))}" aria-label="${esc(role)}. Show details">${esc(role)}</button>` +
    (edited ? `<span class="tag edited">Edited by you</span>` : '') + `</span>`;

  // Caution labels: exactly three phrases.
  const CAUTIONS = { image: 'Read from image, verify', low: 'Lower confidence', none: 'No evidence found' };
  const caution = (kind, extra) => `<span class="caution">${ic('warning')}${CAUTIONS[kind]}${extra ? `${NBSP}<span class="muted">· ${esc(extra)}</span>` : ''}</span>`;

  // Numbered source-link chip. One style everywhere.
  const src = (n, passageId) => `<button class="src" data-act="open-anchor" data-p="${esc(passageId)}" aria-label="Source ${n}">${n}</button>`;
  const srcList = (ids, start = 1) => ids.map((p, i) => src(start + i, p)).join('');

  const sourceIcon = (type) => ({ pdf: 'description', slides: 'slideshow', image: 'photo_camera', note: 'edit_note' }[type] || 'description');

  // Dates read "17 Dec" everywhere. The space is a no-break space (written as an escape so
  // it survives editors) so day and month never split across lines.
  const NBSP = '\u00A0';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDate = (iso) => {
    if (!iso) return '';
    const [, m, d] = String(iso).slice(0, 10).split('-').map(Number);
    return d + NBSP + MONTHS[m - 1];
  };
  // "2026-12-16 22:40" -> "16 Dec, 22:40"
  const fmtWhen = (s) => { const [day, time] = String(s || '').split(' '); return time ? `${fmtDate(day)}, ${time}` : fmtDate(day); };
  // Negative numbers use the real minus sign (U+2212), like the expressions they sit in.
  const num = (n) => String(n).replace(/^-/, '−');
  // Curly quotes around quoted text (student writing, passages, terms).
  const quote = (s) => `“${s}”`;

  // Counts: "1 source", "3 sources", "2 open questions". The number and its noun are joined
  // by no-break spaces, so a count never splits across lines. pl: an irregular plural.
  const plural = (n, word, pl) => `${n}${NBSP}${(n === 1 ? word : pl || word + 's').replace(/ /g, NBSP)}`;

  window.UI = { esc, ic, mastery, MASTERY, stateLabel, aiTag, caution, src, srcList, sourceIcon, fmtDate, fmtWhen, num, quote, NBSP, plural };
})();
