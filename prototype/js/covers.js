/*
 * Covers. A source is shown by its own first page: the page of the PDF, the first slide, the
 * photo. Importer (import.js) makes that image for files the student adds. This file draws
 * covers for the sample sources, whose files do not exist, and a plain title cover for
 * anything without a usable first page (typed notes, text files, locked or damaged files).
 *
 * Covers.art(source, size): 'page' (the cover page), 'tile' (the shelf), 'card' (Today),
 * 'row' (lists). The box always keeps the file's own shape, so a slide is wide and a page is
 * tall, and nothing is cropped. Sample covers are original drawings; no publisher's or
 * university's design is copied.
 */
(function () {
  const { esc, ic } = UI;
  // One hue per course, so the title covers of a course read as a set. No purple (research 03).
  const HUES = { econ: 215, stat: 40, writ: 140 };
  const MORE = [185, 75, 250, 110, 20, 165];
  const hueOf = (courseId) => {
    if (HUES[courseId] != null) return HUES[courseId];
    const i = S.data.courses.filter((c) => HUES[c.id] == null).findIndex((c) => c.id === courseId);
    return MORE[Math.max(0, i) % MORE.length];
  };

  // ---------- drawn first pages for the sample sources ----------
  // viewBox is 210 wide for pages and 320 for slides. Text is at least 22 units, which is 16 px
  // on the narrowest shelf tile; lists use the drawing without its text (.ct).
  const lines = (x, y, w, n, gap = 9) => Array.from({ length: n }, (_, i) =>
    `<rect x="${x}" y="${y + i * gap}" width="${i === n - 1 ? w * 0.6 : w}" height="3" rx="1.5" fill="#1d2b2f" opacity=".16"/>`).join('');
  const bell = (cx, base, sd, h) => {
    let d = '';
    for (let i = -30; i <= 30; i++) { const z = i / 10; d += `${i === -30 ? 'M' : 'L'}${(cx + z * sd).toFixed(1)} ${(base - h * Math.exp(-z * z / 2)).toFixed(1)}`; }
    return d;
  };
  const ART = {
    's-ch5': `<rect width="210" height="297" fill="#fff"/>
      <text class="ct" x="18" y="92" font-size="92" font-weight="600" fill="#17525a">5</text>
      <text class="ct" x="18" y="128" font-size="29" font-weight="600" fill="#12262a">Elasticity</text>
      <path d="M22 152V266H192" fill="none" stroke="#12262a" stroke-width="2"/>
      <path d="M22 160 105 211 105 266 22 266Z" fill="#17525a" opacity=".12"/>
      <path d="M22 160 190 263" fill="none" stroke="#17525a" stroke-width="5" stroke-linecap="round"/>
      <path d="M22 211H105V266" fill="none" stroke="#12262a" stroke-width="1.5" stroke-dasharray="4 4"/>
      <circle cx="105" cy="211" r="6.5" fill="#fff" stroke="#17525a" stroke-width="4"/>`,
    's-l6': `<rect width="320" height="180" fill="#123f47"/>
      <path d="M176 24V152H302" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>
      <path d="M180 36 292 146" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M176 91H236V152" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 5" opacity=".7"/>
      <text class="ct" x="20" y="60" font-size="30" font-weight="400" fill="#cfe6e8">Lecture 6</text>
      <text class="ct" x="20" y="100" font-size="34" font-weight="600" fill="#fff">Elasticity</text>`,
    's-ps3': `<rect width="210" height="280" fill="#8b8377"/><rect y="210" width="210" height="70" fill="#7b7368"/>
      <g transform="rotate(-2.4 105 140)"><rect x="14" y="14" width="182" height="254" fill="#f7f6f1"/>
      ${Array.from({ length: 13 }, (_, i) => `<path d="M14 ${46 + i * 17}H196" stroke="#9db8c9" stroke-width="1" opacity=".65"/>`).join('')}
      <path d="M40 14V268" stroke="#d39a94" stroke-width="1.4"/>
      <text class="ct" x="50" y="42" font-size="24" font-weight="600" fill="#26364d" transform="rotate(-1 50 42)">Problem set 3</text>
      <g fill="none" stroke="#26364d" stroke-width="2.2" stroke-linecap="round">
      <path d="M50 61q6-9 11 0t10 0 12-1 9 1 14-2 10 2 13-1 12 1M50 78q8-8 13 0t12-1 10 1 15-1 8 1"/>
      <path d="M54 102V178H140M56 106q26 46 80 66"/><path d="M54 140H88V178" stroke-dasharray="3 5"/>
      <path d="M150 112q6-7 10 0t9 0 8-1M150 130q8-7 12 0t12 0M50 200q7-9 12 0t12 0 10-1 14 1 12-2 13 1 11 0M50 217q9-8 13 0t11 0 13-1 12 1M50 234q6-8 12 0t14-1 9 1 13 0"/>
      <path d="M118 229h44M118 234h44" stroke-width="1.6"/></g></g>`,
    's-st7': `<rect width="210" height="297" fill="#fff"/>
      <text class="ct" x="18" y="92" font-size="92" font-weight="600" fill="#8a3f1d">7</text>
      <text class="ct" x="18" y="124" font-size="27" font-weight="600" fill="#2a1a12">Sampling</text>
      <text class="ct" x="18" y="153" font-size="27" font-weight="600" fill="#2a1a12">distributions</text>
      <path d="${bell(105, 266, 29, 42)}" fill="none" stroke="#8a3f1d" stroke-width="3" opacity=".45"/>
      <path d="${bell(105, 266, 17, 66)}" fill="none" stroke="#8a3f1d" stroke-width="3" opacity=".7"/>
      <path d="${bell(105, 266, 10, 94)}" fill="#8a3f1d" fill-opacity=".14" stroke="#8a3f1d" stroke-width="4"/>
      <path d="M14 267H196" stroke="#2a1a12" stroke-width="2"/>`,
    's-st9': `<rect width="320" height="180" fill="#f6f1ec"/>
      <path d="M244 18V164" stroke="#2a1a12" stroke-width="2" stroke-dasharray="5 5"/>
      ${[[206, 262], [224, 284], [212, 270], [258, 306], [200, 254], [226, 280], [216, 274]].map(([a, b], i) =>
        `<path d="M${a} ${30 + i * 20}H${b}" stroke="${i === 3 ? '#b3261e' : '#8a3f1d'}" stroke-width="4" stroke-linecap="round"/><circle cx="${(a + b) / 2}" cy="${30 + i * 20}" r="5" fill="${i === 3 ? '#b3261e' : '#8a3f1d'}"/>`).join('')}
      <text class="ct" x="20" y="56" font-size="26" fill="#6b4632">Lecture 9</text>
      <text class="ct" x="20" y="92" font-size="30" font-weight="600" fill="#2a1a12">Confidence</text>
      <text class="ct" x="20" y="126" font-size="30" font-weight="600" fill="#2a1a12">intervals</text>`,
    's-w2': `<rect width="210" height="297" fill="#fff"/><rect width="210" height="112" fill="#2f5a36"/>
      <text class="ct" x="18" y="46" font-size="25" font-weight="600" fill="#fff">Paraphrasing</text>
      <text class="ct" x="18" y="77" font-size="25" font-weight="600" fill="#fff">and citation</text>
      <path d="M24 146q-8 8-6 20h13v-13h-8q1-4 6-8zM46 146q-8 8-6 20h13v-13h-8q1-4 6-8z" fill="#2f5a36"/>
      ${lines(64, 147, 124, 3)}<path d="M105 188v22m-8-8 8 8 8-8" fill="none" stroke="#2f5a36" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${lines(22, 226, 166, 4)}<rect x="140" y="250" width="40" height="9" rx="3" fill="#2f5a36" opacity=".35"/>`,
  };

  const TYPE_ICON = { pdf: 'description', slides: 'slideshow', image: 'photo_camera', note: 'edit_note', doc: 'article' };
  const aspect = (s) => s.aspect || (s.type === 'slides' ? 1.778 : s.type === 'image' || s.type === 'note' ? 0.75 : 0.707);

  // The visible title: an imported file keeps its own name; sample titles have a Chinese form.
  const title = (s) => Content.local(s.title);

  function art(s, size = 'tile') {
    const url = window.Importer ? Importer.coverUrl(s.id) : null;
    const plain = s.cover === 'title';
    const ar = url || !plain ? aspect(s) : (s.type === 'slides' ? 1.778 : 0.75);
    let inner, cls = '';
    if (url && !plain) inner = `<img src="${url}" alt="" decoding="async" draggable="false">`;
    else if (ART[s.id] && !plain) inner = `<svg viewBox="0 0 ${s.type === 'slides' ? '320 180' : s.type === 'image' ? '210 280' : '210 297'}" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">${ART[s.id]}</svg>`;
    else {
      cls = 'tcov';
      const c = S.data.courses.find((x) => x.id === s.courseId);
      inner = size === 'row' ? ic(TYPE_ICON[s.type] || 'description')
        : `<span class="tt"${/[\u3400-\u9fff]/.test(title(s)) ? ' lang="zh"' : ' lang="en"'}>${esc(title(s))}</span><span class="tc">${esc(c ? c.code : '')}</span>`;
    }
    return `<span class="cover ${size} ${cls}" style="--ar:${ar.toFixed(3)};--ch:${hueOf(s.courseId)}" aria-hidden="true">${inner}</span>`;
  }

  window.Covers = { art, aspect, hueOf, title, TYPE_ICON, isTitle: (s) => s.cover === 'title' || (!(window.Importer && Importer.coverUrl(s.id)) && !ART[s.id]) };
})();
