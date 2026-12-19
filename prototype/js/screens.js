/*
 * Screens of the front-end flow prototype.
 *
 * Information architecture (research 05): Today (first screen), Library, Projects;
 * Settings from the top bar. Layout (research 08): flexible navigation bar on phones,
 * collapsed rail with a FAB on tablets, no navigation in the reader or a review
 * session; results in a standard bottom sheet on compact and medium widths and in
 * the supporting pane on expanded widths; translation revealed under its paragraph,
 * side by side only when each column is at least 20 em.
 * Learning rules (research 04) live in domain.js. All model output is canned.
 */
(function () {
  // Every word on screen comes from i18n.js through t(key, params); motion keys (data-mk,
  // data-mv, data-morph) and data-msg carry keys and ids only, never translated text, so a
  // language switch never looks like a content change to motion.js.
  const { esc, ic, mastery, aiTag, caution, src, fmtDate, fmtWhen, quote, stateLabel, num } = UI;
  const TODAY = '2026-12-17'; // the sample data's "today"
  // Separator of metadata ("ECON 1101 · due 8 Jan"): a no-break space before the dot, so a
  // wrapped line never starts with it.
  const SEP = UI.NBSP + '· ';
  let S;

  // ---------- lookups ----------
  const P = (id) => S.data.passages.find((p) => p.id === id);
  const SRC = (id) => S.data.sources.find((s) => s.id === id);
  const CARD = (id) => S.data.cards.find((c) => c.id === id);
  const COURSE = (id) => S.data.courses.find((c) => c.id === id);
  const compact = () => S.wc === 'compact';
  const medium = () => S.wc === 'medium';
  const wide = () => !compact() && !medium();
  // Reader view: phones and medium widths open on the original, wide screens on both (research 08, section 4).
  const view = () => S.reading.view || (wide() ? 'both' : 'original');
  const anchorLabel = (pid) => {
    const p = P(pid); if (!p) return '';
    const s = SRC(p.sourceId);
    return t(s.type === 'slides' ? 'anchor.slide' : 'anchor.page', { title: s.title, page: p.anchor.page });
  };
  // One sentence naming what the model was asked to do with which passage (the AI details' Task line).
  function taskText(role, anchors) {
    const n = S.data.glossary.filter((g) => g.locked).length;
    const first = P(anchors[0]);
    if (role === 'ai.translation') {
      if (anchors.length > 1 && first) return t('task.translationMany', { k: anchors.length, title: SRC(first.sourceId).title, n });
      return first ? t('task.translation', { para: first.anchor.para, anchor: anchorLabel(first.id), n }) : t('task.translationMany', { k: 0, title: '', n });
    }
    if (role === 'role.card' && !first) return t('task.cardNoSource');
    return t('task.' + role.replace(/^role\./, ''), { anchor: first ? anchorLabel(first.id) : '' });
  }
  // Polite live region outside the re-rendered screen (index.html). Cleared first so a repeat is read again.
  function announce(msg) {
    const live = document.getElementById('announce'); if (!live) return;
    live.textContent = '';
    setTimeout(() => { live.textContent = msg; }, 50);
  }
  // Source chips (UI.src) name their passage for screen readers and show a missing one as unavailable.
  UI.anchorLabel = anchorLabel;
  UI.passage = (pid) => P(pid);
  // A card's flags, in the signature sheet's fixed order (section c). Source changed: one of the
  // card's passages comes from a source with a newer version (the check itself, T12, is not built).
  const cardFlags = (card) => [
    Domain.isCheckDue(card, TODAY) && 'checkDue',
    card.anchors.some((a) => { const p = P(a); return p && SRC(p.sourceId).newVersion; }) && 'sourceChanged',
    card.setByStudent && 'setByYou',
  ].filter(Boolean);
  // A state change's reason in the UI language: history entries and Domain.transition
  // results carry why = { key, p } (dates ISO, states as keys); older saved data has only
  // the English reason, which is shown as it is.
  const whyText = (h) => {
    if (!h) return '';
    if (!h.why) return h.reason || '';
    const p = Object.assign({}, h.why.p);
    ['date', 'next'].forEach((k) => { if (p[k]) p[k] = fmtDate(p[k]); });
    ['from', 'to'].forEach((k) => { if (p[k]) p[k] = stateLabel(p[k]); });
    if (p.anchor) p.anchor = anchorLabel(p.anchor);
    return t('why.' + h.why.key, p);
  };
  // English course content (card questions, titles, canned model output) inside Chinese UI text:
  // marked lang="en", so it keeps Latin glyphs (apostrophes, quotes) and a Latin voice in
  // screen readers. Text with Chinese characters is left as it is.
  const hasCjk = (s) => /[\u3400-\u9fff]/.test(String(s ?? ''));
  const enAttr = (s) => (hasCjk(s) ? '' : ' lang="en"');
  const en = (s) => (hasCjk(s) ? esc(s) : `<span lang="en">${esc(s)}</span>`);
  const owner = (name) => (name === 'You' ? t('common.you') : name); // the student is stored as "You"
  // A source's kind ("Course reader, English"): worded in the UI language when the data names it.
  const srcDetail = (s) => (s.detailKey ? t(s.detailKey, s.detailP || {}) : esc(s.detail));
  // Between two sentences: a space in English, none after a Chinese full stop.
  const sentGap = () => (I18n.lang === 'zh' ? '' : ' ');
  const chips = (ids, start = 1) => ids.map((id, i) => src(start + i, id)).join('');
  // Sources list: 48 dp rows with the same numbers as the inline chips (research 08, LY-11)
  const sourceRows = (ids) => `<ul class="list srcrows">${ids.map((id, i) => `<li><button class="li src-row sl" data-act="open-anchor" data-p="${esc(id)}">
      <span class="src" aria-hidden="true">${i + 1}</span><span class="body"><span class="sp">${esc(anchorLabel(id))}</span><span class="sp">${en(snippet(id))}</span></span></button></li>`).join('')}</ul>`;
  // The opening words of a passage, so two anchors on one page are told apart.
  const snippet = (pid) => { const p = P(pid); if (!p) return ''; const w = p.text.split(/\s+/); return quote(w.slice(0, 9).join(' ') + (w.length > 9 ? '…' : '')); };
  const DO = { explained: 'card.do.check', retained: 'card.do.check', confused: 'card.do.confused', practicing: 'card.do.practicing', new: 'card.do.new' };
  const ladderFor = (card) => S.data.ai.ladder[card.ladderKey] || null;
  const keyPointsFor = (card) => card.keyPoints || (S.data.ai.keyPoints || {})[card.ladderKey] || [];
  const followUpFor = (card) => card.followUp || (S.data.ai.followUps || {})[card.ladderKey] || null;
  const ui = (k) => (S.ui[k] = S.ui[k] || {});
  // Help-ladder progress per card (or per passage question, "ask-<pid>"): levels opened, the
  // saved attempt and self-explanation. It lives in the data, so it survives navigation and
  // reloads, and belongs to the day it was opened (a later review starts the ladder again).
  const helpOf = (id) => {
    const h = (S.data.help = S.data.help || {})[id];
    return h && h.date === TODAY ? h : (S.data.help[id] = { date: TODAY, opened: 0, attempt: '', se: '' });
  };
  // The order of Today's list for this visit: a card a check or teach-back moves out of the
  // queue stays in the tablet list (marked reviewed) while its result is open (reset on nav).
  const todayIds = () => {
    const q = Domain.queue(S.data.cards, TODAY).map((c) => c.id);
    S.todayOrder = [...new Set([...(S.todayOrder || []).filter((id) => CARD(id)), ...q])];
    return S.todayOrder;
  };
  // Typed field values live in S.ui.form, so a re-render (sheet resize, a control nearby)
  // never erases them. Keys starting with "r:" belong to the open result and reset with it.
  const F = (k, d = '') => (S.ui.form && k in S.ui.form ? S.ui.form[k] : d);
  const clearResultForm = () => { S.ui.ferr = null; if (S.ui.form) Object.keys(S.ui.form).forEach((k) => { if (k.startsWith('r:')) delete S.ui.form[k]; }); };
  const TYPE = { concept: 'type.concept', question: 'type.question', term: 'type.term' };
  // Inline field validation (FC-10): S.ui.ferr maps a field id to its message (an i18n key). The field
  // shows the error state and supporting text; typing clears it in place.
  const ferr = (id) => (S.ui.ferr || {})[id] || '';
  const tfCls = (id) => (ferr(id) ? 'tf error' : 'tf');
  const tfAria = (id) => (ferr(id) ? `aria-invalid="true" aria-describedby="${id}-sup"` : '');
  const tfSup = (id, hint = '') => (ferr(id) ? `<div class="support" id="${id}-sup">${esc(I18n.has(ferr(id)) ? t(ferr(id)) : ferr(id))}</div>` : hint ? `<div class="support">${esc(hint)}</div>` : '');
  // A submitted answer is quoted text, not a read-only field (D9).
  const answerView = (text, lang) => `<div class="answer"><span class="cap">${t('common.youWrote')}</span><p class="txt" lang="${lang === 'zh' ? 'zh' : 'en'}">${esc(text)}</p></div>`;
  // Connected button group button: the check is always there and shows only when on, so
  // the group keeps its width (FC-15); the label sits in .cbl so it can ellipsize (FC-5).
  // morph: a motion key per button, so selecting one morphs its shape and colour in place.
  const cbtn = (on, attrs, label, check = true, morph = '') => `<button class="cb sl ${on ? 'on' : ''}" ${attrs} aria-pressed="${on}"${morph ? ` data-morph="${esc(morph)}"` : ''}>${check ? ic('check', 'chk') : ''}<span class="cbl">${label}</span></button>`;
  // Tab bars: the selected tab carries the indicator, keyed per bar, so it slides between tabs.
  const tabBar = (bar, items, cur, act, label) => `<div class="tabs" role="tablist" aria-label="${esc(label)}">${items.map(([id, l]) =>
    `<button class="tb sl ${cur === id ? 'on' : ''}" data-act="${act}" data-tab="${id}" role="tab" aria-selected="${cur === id}">${l}${cur === id ? `<span class="tind" data-morph="${bar}-ind" aria-hidden="true"></span>` : ''}</button>`).join('')}</div>`;
  // The reader's supporting pane is this wide; sideBySideFits() and the CSS (--pane2-w) share it.
  const PANE2_W = { expanded: 400, large: 440, xlarge: 440 };

  // ---------- chrome ----------
  const DEST = [
    { id: 'today', label: 'nav.today', icon: 'today' },
    { id: 'library', label: 'nav.library', icon: 'library_books' },
    { id: 'projects', label: 'nav.projects', icon: 'group' },
  ];
  const destOf = (r) => ({ today: 'today', card: r.from || 'today', progress: 'today', library: 'library', reader: 'library', ask: 'library', projects: 'projects', project: 'projects' }[r.name] || null);
  const dueCount = () => Domain.queue(S.data.cards, TODAY).length;

  // The active indicator is its own element beside the pill (not inside the state layer),
  // keyed per destination: the new one grows out from its icon and the old one fades, as M3
  // navigation bars and rails do (no slide between destinations).
  function navItem(d, cur, bar) {
    const on = cur === d.id;
    const n = d.id === 'today' ? dueCount() : 0;
    return `<button class="nv ${on ? 'on' : ''}" data-act="nav" data-to="${d.id}" ${on ? 'aria-current="page"' : ''}>
      ${on ? `<span class="ind" data-mk="${bar}-ind:${d.id}" data-m="ind" aria-hidden="true"></span>` : ''}<span class="pill sl">${ic(d.icon)}</span>${n ? `<span class="badge" data-mk="badge" data-mv="${n}" data-m="pop">${n}</span>` : ''}<span class="lbl">${t(d.label)}</span></button>`;
  }
  const navbar = () => `<nav class="navbar" aria-label="${t('nav.main')}">${DEST.map((d) => navItem(d, destOf(S.route), 'nav')).join('')}</nav>`;
  const rail = () => `<nav class="rail" aria-label="${t('nav.main')}"><button class="railfab sl" data-act="capture" aria-label="${t('nav.capture')}">${ic('add')}</button>${DEST.map((d) => navItem(d, destOf(S.route), 'rail')).join('')}</nav>`;

  // nav:false = secondary screen (reader, review session, teach-back, settings pages): no bar, no rail.
  function shell(inner, { nav = true } = {}) {
    if (!nav) return `<div class="main">${inner}</div>`;
    if (compact()) return `<div class="main">${inner}</div>${navbar()}`;
    return `${rail()}<div class="main">${inner}</div>`;
  }
  // One title size (title-large) everywhere; a long title ellipsizes and extra facts such
  // as the reader's page range go on a subtitle line, not beside the title (TY-17).
  // wrap: a title that is the screen's only name for its subject (a project on a phone)
  // takes two lines instead of being cut mid-word; two 28 dp lines fit the 64 dp bar.
  // Keylines come from CSS: 16/24 dp without a navigation icon, 56 after one (SP-13).
  function topbar({ title, back, close, actions = '', sub = '', wrap = false }) {
    const lead = back ? `<button class="ib sl" data-act="back" aria-label="${t('common.back')}">${ic('arrow_back')}</button>`
      : close ? `<button class="ib sl" data-act="back" aria-label="${t('common.close')}">${ic('close')}</button>` : '';
    // The title takes focus (tabindex -1) when a step leaves nothing better to focus (app.js).
    const head = sub ? `<div class="ttl"><h1 class="title" tabindex="-1">${en(title)}</h1><span class="sub">${esc(sub)}</span></div>` : `<h1 class="title" tabindex="-1">${en(title)}</h1>`;
    return `<header class="tab${wrap ? ' wrap' : ''}">${lead}${head}${actions}</header>`;
  }
  // type="button": inside the Library search form it must never be the form's default
  // button, which Enter would press.
  const settingsBtn = () => `<button class="ib sl" type="button" data-act="go" data-to="settings" aria-label="${t('nav.settings')}">${ic('settings')}</button>`;

  // =====================================================================
  // TODAY
  // =====================================================================
  function todayList() {
    const q = Domain.queue(S.data.cards, TODAY);
    const n = (st) => q.filter((c) => c.state === st).length;
    const checks = n('explained') + n('retained');
    const parts = [checks && t('today.checks', { n: checks }), n('confused') && t('lib.countConfused', { n: n('confused') }), n('practicing') && t('today.toPractise', { n: n('practicing') })].filter(Boolean);
    const sel = S.route.cardId;
    // On tablets the list keeps this visit's order: a card a check just moved out of the queue
    // stays, marked as reviewed, while its result is open beside it.
    const due = new Set(q.map((c) => c.id));
    const rows = wide() ? todayIds().map(CARD) : q;
    // Card questions are never cut: the row grows and its icon aligns with the first line (TY-10).
    const items = rows.map((c) => `<li><button class="li two cq sl ${wide() && sel === c.id ? 'sel' : ''}" data-act="open-card" data-card="${c.id}">
        <span class="lead">${ic(due.has(c.id) ? UI.MASTERY[c.state].icon : 'task_alt')}</span>
        <span class="body"><span class="hd card-q">${en(c.text)}</span><span class="sp">${due.has(c.id) ? `${UI.MASTERY[c.state].label}${SEP}${t(DO[c.state])}` : `${t('today.reviewedToday')}${SEP}${UI.MASTERY[c.state].label}`}${SEP}<span class="nowrap">${esc(COURSE(c.courseId).code)}</span></span></span></button></li>`).join('');
    const ds = S.data.deviceState.tablet;
    const cont = ds ? SRC(ds.sourceId) : null;
    const pr = S.data.projects[0];
    const mine = pr.questions.filter((x) => x.owner === 'You' && x.status !== 'resolved');
    const econ = Domain.stateCounts(S.data.cards.filter((c) => c.courseId === 'econ'));
    const oq = S.data.offlineQueue || [];
    const nd = nextDue();
    const n0 = S.data.cards.length;
    // Nothing due: say when the next review is, not how cards are made (the student has cards).
    const sub = q.length ? parts.join(SEP)
      : n0 ? `${nd ? `${t('today.nextReview', { date: fmtDate(nd) })}${SEP}` : ''}${t('lib.countCards', { n: n0 })}`
      : t('today.emptyCards');
    // The queued task is stored as "Translate page 114"; its page number is all the UI needs.
    const qpage = (o) => (/(\d+)\s*$/.exec(o.task) || [])[1] || '';
    return `
      <div class="lede"><h2 class="big" data-mk="today-count" data-mv="${q.length}">${q.length ? t('today.toReview', { n: q.length }) : t('today.nothingDue')}</h2>
        <p class="t-bm muted">${sub}</p></div>
      ${q.length ? `<div class="cta"><button class="btn filled sl primary-action" data-act="open-card" data-card="${q[0].id}" id="start-review">${ic('play_arrow')}${t('today.startReview')}</button></div>`
        : `<div class="cta"><button class="btn tonal sl" data-act="nav" data-to="library">${ic('library_books')}${t('today.openLibrary')}</button></div>`}
      ${rows.length ? `<div class="sec"><h2>${t('today.dueNow')}</h2></div>
      <div class="group"><ul class="list">${items}</ul></div>` : ''}
      ${cont ? `<div class="sec"><h2>${t('today.continue')}</h2></div>
      <div class="group"><button class="li two sl" data-act="open-source" data-src="${cont.id}" data-page="${ds.page}">
        <span class="lead">${thumb(cont)}</span>
        <span class="body"><span class="hd">${en(cont.title)}</span><span class="sp">${t('today.page', { page: ds.page })}${SEP}${t('today.lastRead', { date: fmtDate(ds.date) })}</span></span>
        <span class="trail">${ic('chevron_right')}</span></button></div>` : ''}
      ${mine.length ? `<div class="sec"><h2>${t('today.assigned')}</h2></div>
      <div class="group"><ul class="list">${mine.map((x) => `<li><button class="li two cq sl" data-act="open-project" data-project="${pr.id}" data-tab="board">
        <span class="lead">${ic(BOARD[x.status].icon)}</span><span class="body"><span class="hd">${en(x.text)}</span><span class="sp">${t(BOARD[x.status].label)}${SEP}${esc(shortName(pr.name))}</span></span></button></li>`).join('')}</ul></div>` : ''}
      ${oq.length ? `<div class="sec"><h2>${t('today.waiting')}</h2></div>
      <div class="group">${oq.map((o) => `<div class="li two cq"><span class="lead">${ic('cloud_off')}</span><span class="body"><span class="hd">${t('today.offlineTask', { page: qpage(o), title: esc(SRC(o.sourceId).title) })}</span><span class="sp">${t('today.offlineAsked', { when: esc(fmtWhen(o.made)) })}</span></span></div>`).join('')}</div>` : ''}
      <div class="sec"><h2>${t('today.afterUpdate')}</h2></div>
      <div class="group"><button class="li two sl" data-act="snack" data-msg="snack.versionPlanned">
        <span class="lead">${ic('difference')}</span><span class="body"><span class="hd">${t('today.newVersion', { title: 'Lecture 6' })}</span><span class="sp">${t('today.slideChanged', { n: 1 })}</span></span></button></div>
      <div class="sec"><h2>Microeconomics</h2><button class="btn text sl" data-act="go" data-to="progress">${t('nav.progress')}</button></div>
      <div class="progline">${Domain.STATES.map((st) => `<span class="ms" data-mk="prog:${st}" data-mv="${econ[st]}">${ic(UI.MASTERY[st].icon)}<b>${econ[st]}</b> ${I18n.lang === 'zh' ? UI.MASTERY[st].label : UI.MASTERY[st].label.toLowerCase()}</span>`).join('')}</div>`;
  }

  // The earliest future review, for the "nothing due" states.
  const nextDue = () => S.data.cards.filter((c) => c.due && c.due > TODAY && c.state !== 'new').map((c) => c.due).sort()[0];

  function today() {
    if (wide()) {
      const q = Domain.queue(S.data.cards, TODAY);
      // Resolve the card the detail pane shows before the list is built, so its row is selected on first load (SP-6).
      const cid = S.route.cardId || (q[0] && q[0].id);
      if (cid) S.route.cardId = cid;
      const card = cid && CARD(cid);
      const nd = nextDue();
      const none = q.length ? `<div class="empty"><p>${t('today.selectCard')}</p></div>`
        : `<div class="empty"><div class="stack"><p class="t-tm">${t('today.upToDate')}</p><p class="t-bm muted">${nd ? t('today.nextOn', { date: fmtDate(nd) }) : t('today.noneScheduled')}</p></div></div>`;
      // The detail content is keyed by card, so choosing another card fades it through and
      // its scroll position starts at the top.
      return shell(`${topbar({ title: t('nav.today'), actions: settingsBtn() })}
        <div class="panes"><div class="listpane"><div class="scroll" data-keep-scroll="today">${todayList()}</div></div>
        <div class="detailpane">${card ? `<div class="scroll" data-keep-scroll="card:${card.id}"><div class="col-m" data-mk="detail:${card.id}" data-m="through">${cardDetail(card)}</div></div>${docked(card, true)}` : none}</div></div>`);
    }
    return shell(`${topbar({ title: t('nav.today'), actions: settingsBtn() })}<div class="scroll" data-keep-scroll="today">${todayList()}</div>`);
  }

  // =====================================================================
  // CARD: help ladder, attempt, practice, check without help
  // =====================================================================
  function cardHead(card, { sources = true } = {}) {
    const course = COURSE(card.courseId);
    const last = (card.history || []).slice(-1)[0];
    return `<div class="cardhead">
        <div class="cardmeta">${mastery(card.state, 'ms:' + card.id)}<span class="t-bs muted">${esc(course.code)}${SEP}${TYPE[card.type] ? t(TYPE[card.type]) : esc(card.type)}</span>
          ${cardFlags(card).map(UI.flag).join('')}${card.origin === 'ai' ? aiTag('role.card', card.edited, card.anchors) : ''}</div>
        <h2 class="q ${sources ? '' : 'sm'}">${en(card.text)}</h2>
        ${card.note ? `<p class="note">${t('common.yourNote', { note: en(card.note.replace(/'/g, '’')) })}</p>` : ''}
        ${sources && card.anchors.length ? sourceRows(card.anchors) : ''}
        ${last ? `<div class="reason">${ic('info', 's20')}<span><span class="t-lm ovl">${t('card.whyState')}</span>${esc(whyText(last))}</span></div>` : ''}
      </div>`;
  }
  function cardDetail(card) {
    // Keep the check and its judged result on screen after it moves the card out of today's queue.
    const checkDue = Domain.isCheckDue(card, TODAY) || !!((S.ui.check || {})[card.id] || {}).result;
    let body = '';
    if (checkDue) body = checkBlock(card);
    else if (card.state === 'retained' || card.state === 'explained') body = `<div class="block"><p class="t-bm">${t('card.nextCheck', { date: fmtDate(card.due) })}</p></div>` + practiceBlock(card);
    else body = helpBlock(card) + practiceBlock(card);
    const foot = `<div class="block"><div class="exits">
        <button class="btn text sl" data-act="override" data-card="${card.id}">${ic('edit')}${t('card.changeState')}</button>
        <button class="btn text sl" data-act="history" data-card="${card.id}" aria-expanded="${S.ui.showHistory === card.id}">${ic('history')}${t('card.history', { n: (card.history || []).length })}</button></div>
        ${S.ui.showHistory === card.id ? `<ul class="tb-list hist" data-mk="hist:${card.id}" data-m="reveal">${(card.history || []).map((h) => `<li>${ic(UI.MASTERY[h.to].icon)}<span><b>${fmtDate(h.date)}${SEP}${stateLabel(h.from)} → ${stateLabel(h.to)}${I18n.lang === 'zh' ? '。' : '.'}</b>${sentGap()}${esc(whyText(h))}</span></li>`).join('')}</ul>` : ''}</div>`;
    return cardHead(card, { sources: !checkDue }) + body + foot;
  }
  // The one primary action of a card screen follows the card's state (research 05, PL-5).
  // Compact: full width. Wider: content width, at the end of the text column (SP-9).
  // keyed: in Today's detail pane the bar fades through with the card it belongs to.
  function docked(card, keyed = false) {
    if (Domain.isCheckDue(card, TODAY) || card.state === 'retained' || card.state === 'explained') return '';
    // A judged check shows its own next step (Next card); no second primary action beside it.
    if (((S.ui.check || {})[card.id] || {}).result) return '';
    return `<div class="docked"${keyed ? ` data-mk="dock:${card.id}" data-m="through"` : ''}><div class="col-m dk"><button class="btn filled sl primary-action" data-act="start-teachback" data-card="${card.id}">${ic('record_voice_over')}${t('card.startTeachback')}</button></div></div>`;
  }
  function cardScreen() {
    const card = CARD(S.route.cardId);
    if (!card) return shell(topbar({ title: t('card.title'), back: true }), { nav: false });
    // The review keeps the queue it started with, so a card that a check moves out of
    // today's queue keeps its place and its "Next" button. A card opened from Library is not
    // a review: no counter, no Next.
    const ids = S.route.queue || [];
    const i = ids.indexOf(card.id);
    const next = i >= 0 && ids[i + 1];
    const title = i >= 0 ? t('card.review', { i: i + 1, total: ids.length }) : t('card.title');
    // One readable column on tablets (SP-9, FC-12). The column is keyed by card, so "Next"
    // fades the next card through instead of swapping it in place.
    return shell(`${topbar({ title, close: true, actions: next ? `<button class="btn text sl trail-btn" data-act="open-card" data-card="${next}" data-replace="1">${t('common.next')}${ic('chevron_right')}</button>` : '' })}
      <div class="scroll" data-keep-scroll="card:${card.id}"><div class="col-m" data-mk="card:${card.id}" data-m="through">${cardDetail(card)}</div></div>${docked(card)}`, { nav: false });
  }

  // Help ladder. Each level's output reveals in place under its row; the attempt and the
  // self-explanation are sub-sections of the same block, so the rhythm comes from CSS.
  function helpBlock(card) {
    const steps = ladderFor(card);
    const help = helpOf(card.id);
    const opened = help.opened;
    const attempt = help.attempt;
    const rows = Domain.LADDER.map((lv, i) => {
      const st = Domain.levelState(opened, i, !!attempt);
      const step = steps && steps[i];
      const trail = st === 'open' ? '' : st === 'next' ? `<button class="btn text sl" data-act="ladder" data-card="${card.id}" data-level="${i}">${t('help.show')}</button>`
        : `<span class="t-bs muted">${st === 'needs-attempt' ? t('help.afterAttempt') : t('help.afterLevel', { n: i })}</span>`;
      const out = st === 'open' ? `<div class="hout" data-mk="hout:${card.id}:${i}" data-m="reveal" tabindex="-1" aria-label="${esc(t('help.' + lv.id))}"><div class="aibox"><div class="hdr">${aiTag('role.' + lv.id, false, (step && step.anchors) || card.anchors)}</div>
          <p class="t-bm">${step ? en(step.text) : t('help.noCanned')}</p>
          ${step && step.anchors ? sourceRows(step.anchors) : ''}</div></div>` : '';
      return `<li class="${st}"><div class="hrow"><span class="num">${i + 1}</span><span class="hbody"><span class="hd">${t('help.' + lv.id)}</span><span class="sp">${t('help.' + lv.id + '.desc')}</span></span>${trail}</div>${out}</li>`;
    }).join('');
    const needAttempt = opened >= 2 && !attempt;
    // Sentence-length answers get a growing text area, not a one-line input (FC-11).
    // Once saved, the explanation shows as the student's own text (kept with the card): it reveals
    // while the field with its button collapses (both keyed), so nothing below jumps.
    const selfExplain = opened >= 4 ? `<section class="subsec" data-mk="se:${card.id}" data-m="reveal"><h3 class="tb-h lg">${t('help.seTitle')}</h3>
      ${help.se ? `<p class="t-bm muted iconline" data-mk="se-saved:${card.id}" data-m="reveal" tabindex="-1">${ic('check', 's20')}<span>${t('help.seSaved', { text: en(help.se) })}</span></p>`
        : `<div class="fgrp" data-mk="seform:${card.id}" data-m="reveal"><div class="${tfCls('se-' + card.id)}"><label for="se-${card.id}">${t('help.seLabel')}</label><textarea id="se-${card.id}" rows="2" style="--rows:2" data-input="form" data-k="se:${card.id}" ${tfAria('se-' + card.id)} placeholder="${esc(t('help.sePh'))}">${esc(F('se:' + card.id))}</textarea>${tfSup('se-' + card.id)}</div>
      <div class="exits"><button class="btn tonal sl" data-act="save-se" data-card="${card.id}">${ic('check')}${t('common.save')}</button></div></div>`}</section>` : '';
    return `<div class="block">
      <h3 class="tb-h">${t('help.title')}</h3>
      <p class="t-bm muted">${t('help.rule')}</p>
      <ul class="helplist">${rows}</ul>
      ${needAttempt ? `<section class="subsec" data-mk="attempt:${card.id}" data-m="reveal"><h3 class="tb-h lg">${t('help.attemptFirst')}</h3>
        <p class="t-bm muted">${t('help.attemptHow')}</p>
        <div class="${tfCls('at-' + card.id)}"><label for="at-${card.id}">${t('help.attemptLabel')}</label><textarea id="at-${card.id}" rows="2" style="--rows:2" data-input="attempt-text" data-card="${card.id}" ${tfAria('at-' + card.id)} placeholder="${esc(t('help.attemptPh'))}">${esc((ui('attemptText'))[card.id] || '')}</textarea>${tfSup('at-' + card.id)}</div>
        <div class="exits"><button class="btn tonal sl" data-act="save-attempt" data-card="${card.id}">${ic('check')}${t('help.saveAttempt')}</button></div></section>` : ''}
      ${attempt ? `<p class="t-bm muted iconline" data-mk="attempt-saved:${card.id}" data-m="reveal" tabindex="-1">${ic('check', 's20')}<span>${t('help.yourAttempt', { text: en(attempt) })}</span></p>` : ''}
      ${selfExplain}
    </div>`;
  }

  function practiceBlock(card) {
    const item = S.data.practice.find((x) => x.cardId === card.id);
    if (!item) return '';
    const ans = (ui('answer'))[item.id];
    return `<div class="block"><h3 class="tb-h lg">${t('practice.title')}</h3>
      <div class="aibox"><div class="hdr">${aiTag('role.question', false, item.anchors)}<span class="t-bs muted">${t('practice.from', { anchor: esc(anchorLabel(item.anchors[0])) })}</span></div>
      <p class="t-bl">${en(item.q)}</p>
      <div class="mc">${item.options.map((o, i) => {
        const cls = ans == null ? '' : i === item.answer ? 'right' : i === ans ? 'wrong' : '';
        const mark = ans == null ? ic('radio_button_unchecked') : i === item.answer ? ic('check_circle') : i === ans ? ic('cancel') : ic('radio_button_unchecked');
        return `<button class="opt sl ${cls}" data-act="answer" data-item="${item.id}" data-i="${i}" ${ans != null ? 'disabled' : ''}>${mark}<span>${en(o)}</span>${ans != null && i === item.answer ? '<span class="t-bs muted end" data-mk="right:' + item.id + '" data-m="fade">' + t('practice.correct') + '</span>' : ''}</button>`;
      }).join('')}</div>
      ${ans != null ? `<p class="t-bm" data-mk="why:${item.id}" data-m="reveal">${en(item.why)}</p>` : ''}
      <div class="exits"><button class="btn text sl" data-act="snack" data-msg="snack.badQuestion">${ic('flag')}${t('practice.bad')}</button></div></div></div>`;
  }

  // Check without help (T6-T8): closed book, a prompt that differs from the practised one.
  function checkBlock(card) {
    const st = (ui('check'))[card.id] || {};
    const prompt = (card.check && card.check.prompt) || t('check.prompt', { text: card.text });
    // The judged result and its exits reveal together under the student's answer.
    return `<div class="block"><div class="helpoff">${ic('visibility_off')}<span><b>${t('check.helpOff')}</b>${sentGap()}${t('check.helpOffBody')}</span></div></div>
      <div class="block"><p class="prompt">${en(prompt)}</p>
      ${langPicker(card.id)}
      ${st.result ? answerView(st.text || '', langOf(card.id)) : `<div class="${tfCls('ck-' + card.id)}"><label for="ck-${card.id}">${t('common.yourAnswer')}</label>
        <textarea id="ck-${card.id}" rows="4" style="--rows:4" data-input="check-text" data-card="${card.id}" ${tfAria('ck-' + card.id)}>${esc(st.text || '')}</textarea>${tfSup('ck-' + card.id)}</div>`}
      ${st.result ? judgedView(st.result, card, 'check', `<div class="exits">${nextAfter(card)}<button class="btn text sl" data-act="dispute" data-card="${card.id}">${ic('gavel')}${t('check.dispute')}</button></div>`)
        : `<div class="exits"><button class="btn filled sl primary-action" data-act="check-submit" data-card="${card.id}">${ic('fact_check')}${t('check.submit')}</button></div>`}</div>`;
  }
  // After a judged answer: go on to the next card of the review, or finish it.
  // A review (phone: the route's queue) goes on in its order. Today's list-detail goes on to the
  // next card still due in the list. A card opened from Library is not part of a review.
  function nextAfter(card) {
    let next = null;
    if (S.route.queue) { const ids = S.route.queue; next = ids[ids.indexOf(card.id) + 1]; }
    else if (S.route.name === 'today') {
      const due = new Set(Domain.queue(S.data.cards, TODAY).map((c) => c.id));
      const ids = todayIds(), i = ids.indexOf(card.id);
      next = [...ids.slice(i + 1), ...ids.slice(0, Math.max(0, i))].find((x) => x !== card.id && due.has(x));
    } else return '';
    if (next) return `<button class="btn filled sl primary-action" data-act="open-card" data-card="${next}" data-replace="1">${ic('arrow_forward')}${t('check.nextCard')}</button>`;
    return wide() ? '' : `<button class="btn filled sl primary-action" data-act="nav" data-to="today">${ic('done_all')}${t('check.finish')}</button>`;
  }
  // The answer language is the student's choice per card; the button for Chinese is marked
  // lang="zh" only in the English UI (in the Chinese UI the whole app is zh-CN).
  const langPicker = (id) => {
    const l = (ui('lang'))[id] || 'en';
    return `<div class="cg langpick" role="group" aria-label="${t('check.answerLang')}">${[['en', 'lang.en'], ['zh', 'lang.zh']].map(([k, label]) => cbtn(l === k, `data-act="lang" data-card="${id}" data-v="${k}" ${k === 'zh' && I18n.lang !== 'zh' ? 'lang="zh"' : ''}`, t(label), true, `lang:${id}:${k}`)).join('')}</div>`;
  };

  // =====================================================================
  // TEACH-BACK: closed book, key points with quotes, one apply-or-why follow-up
  // =====================================================================
  function teachbackScreen() {
    const card = CARD(S.route.cardId);
    const st = (ui('tb'))[card.id] || {};
    const sample = (S.data.ai.teachback[card.id] || {}).sample;
    const fu = followUpFor(card);
    let res = '';
    if (st.result) {
      res = judgedView(st.result, card, 'tb');
      // The follow-up question and the final verdict each reveal when they first appear. Once
      // answered, the field with its button collapses while the quoted answer reveals.
      if (st.result.keyPass && fu && !st.assisted) {
        res += `<section class="subsec" data-mk="fu:${card.id}" data-m="reveal"><h3 class="tb-h lg">${t('tb.oneMore')}</h3><p class="t-bl">${en(fu.q)}</p>
          ${st.final ? `<div data-mk="fuans:${card.id}" data-m="reveal">${answerView(st.fuText || '', langOf(card.id))}</div>`
            : `<div class="fgrp" data-mk="fuform:${card.id}" data-m="reveal"><div class="${tfCls('fu')}"><label for="fu">${t('common.yourAnswer')}</label><textarea id="fu" rows="2" style="--rows:2" data-input="fu-text" data-card="${card.id}" ${tfAria('fu')}>${esc(st.fuText || '')}</textarea>${tfSup('fu')}</div>
          <div class="exits"><button class="btn filled sl primary-action" data-act="fu-submit" data-card="${card.id}">${ic('send')}${t('tb.answer')}</button></div></div>`}</section>`;
      }
      if (st.final) {
        res += `<div class="final" data-mk="final:${card.id}" data-m="reveal" tabindex="-1"><div class="reason">${ic(UI.MASTERY[CARD(card.id).state].icon, 's20')}<span>${esc(finalText(st.final))}</span></div>
          <div class="exits"><button class="btn outlined sl" data-act="back">${ic('arrow_back')}${t('tb.backToCard')}</button><button class="btn text sl" data-act="dispute" data-card="${card.id}">${ic('gavel')}${t('check.dispute')}</button></div></div>`;
      }
    }
    return shell(`${topbar({ title: t('tb.title'), close: true })}
      <div class="scroll" data-keep-scroll="tb"><div class="block col-m top">
        <div class="card fill tbcard"><p class="t-bm muted">${t('tb.prompt')}</p><p class="prompt">${en(card.text)}</p></div>
        <div class="helpoff">${ic('visibility_off')}<span>${t('tb.hidden')}${sentGap()}${st.assisted ? `<b>${t('tb.opened')}</b>` : `<button class="linkbtn" data-act="tb-peek" data-card="${card.id}">${t('tb.showSources')}</button>${sentGap()}${t('tb.thenPractice')}`}</span></div>
        ${st.assisted ? `<div data-mk="tb-src:${card.id}" data-m="reveal">${sourceRows(card.anchors)}</div>` : ''}
        ${langPicker(card.id)}
        ${st.result ? answerView(st.text || '', langOf(card.id)) : `<div class="${tfCls('tb')}"><label for="tb">${t('tb.yourExplanation')}</label>
          <textarea id="tb" rows="5" style="--rows:5" data-input="tb-text" data-card="${card.id}" ${tfAria('tb')}>${esc(st.text || '')}</textarea>${tfSup('tb')}</div>`}
        <div class="exits">${st.result ? (CARD(card.id).state === "explained" ? "" : `<button class="btn outlined sl" data-act="tb-reset" data-card="${card.id}">${ic('replay')}${t('tb.tryAgain')}</button>`)
          : `<button class="btn filled sl primary-action" data-act="tb-check" data-card="${card.id}">${ic('fact_check')}${t('tb.check')}</button>
             <button class="ib sl" data-act="snack" data-msg="snack.voice" aria-label="${t('tb.speak')}">${ic('mic')}</button>
             ${sample ? `<button class="btn text sl" data-act="tb-sample" data-card="${card.id}">${t('tb.sample')}</button>` : ''}`}</div>
        ${res}
      </div></div>`, { nav: false });
  }
  // The verdict under a teach-back: { why, reason } from Domain.transition, plus a lead
  // sentence key (the follow-up was missed) or 'tb.notPassed' when nothing changed.
  const finalText = (f) => {
    if (typeof f === 'string') return f; // older in-memory state
    const lead = f.lead ? t(f.lead) : '';
    const body = whyText(f);
    return [lead, body].filter(Boolean).join(sentGap());
  };

  // Shared result view for teach-backs and checks: quotes prove each decision.
  // The quote that proves a decision sits on its own muted line under the key point (TY-21).
  // kind keys the reveal ('check' or 'tb'); tail (the exits) reveals with the result.
  function judgedView(r, card, kind, tail = '') {
    return `<div class="judged" data-mk="judged:${kind}:${card.id}" data-m="reveal" tabindex="-1" aria-label="${t('common.result')}"><div class="aibox"><div class="hdr">${aiTag('role.check', false, card.anchors)}<span class="t-bs muted">${t('judged.compared')}</span></div>
      <h4 class="tb-h">${t('judged.covered', { n: r.covered.length, total: r.covered.length + r.missing.length })}</h4>
      <ul class="tb-list">${r.covered.map((k) => `<li>${ic('check')}<span><span class="kp">${en(k.text)}</span><span class="kq">${t('common.youWroteQ', { q: quote(en(k.quote)) })}</span></span></li>`).join('') || `<li class="muted">${t('common.noneYet')}</li>`}</ul>
      ${r.missing.length ? `<h4 class="tb-h">${t('judged.missing')}</h4><ul class="tb-list">${r.missing.map((k) => `<li>${ic('radio_button_unchecked')}<span>${en(k.text)} ${src(1, k.anchor)}</span></li>`).join('')}</ul>` : ''}
      <h4 class="tb-h">${t('judged.contradicts')}</h4>
      <ul class="tb-list">${r.contradictions.length ? r.contradictions.map((x) => `<li>${ic('swap_horiz')}<span><span class="kp">${t('common.youWroteQ', { q: quote(en(x.quote)) })}</span><span class="kq">${t('judged.sourceSays', { q: quote(en(x.source)) })} ${src(1, x.anchor)}</span></span></li>`).join('') : `<li>${ic('check')}<span>${t('judged.noContra')}</span></li>`}</ul>
      </div>
      ${r.reason || r.why ? `<div class="reason">${ic(UI.MASTERY[CARD(card.id).state].icon, 's20')}<span>${esc(whyText(r))}</span></div>` : ''}${tail}</div>`;
  }

  // Mock grader. The app sends this to the "grade teach-back" task, one key point per
  // request, and checks in code that every quote really appears in the student's text.
  function grade(text, kps, lang) {
    // Latin sentences end at . ! ? followed by a space (so "0.4" stays whole); Chinese at 。！？
    const sentences = text.split(/(?<=[.!?])\s+|(?<=[。！？])\s*|\n+/).map((x) => x.trim()).filter(Boolean);
    const hits = (sent, groups) => (groups || []).every((g) => g.some((w) => sent.toLowerCase().includes(w)));
    const covered = [], missing = [];
    kps.forEach((k) => {
      const groups = lang === 'zh' ? (k.matchZh || k.match) : k.match;
      const quote = sentences.find((s) => hits(s, groups)) || (hits(text, groups) ? text.slice(0, 120) : null);
      if (quote) covered.push(Object.assign({}, k, { quote })); else missing.push(k);
    });
    const contradictions = [];
    sentences.forEach((s) => {
      if (/inelastic[^.]*(greater|more|bigger|above) than (1|one)/i.test(s) || /缺乏弹性[^。]*大于\s*1/.test(s)) contradictions.push({ quote: s, source: 'When it is less than 1, demand is inelastic.', anchor: 'p2' });
      if (/slope[^.]*(is|equals|=) (the )?elasticity/i.test(s) || /斜率[^。]*(就是|等于)弹性/.test(s)) contradictions.push({ quote: s, source: 'Along a straight-line demand curve the slope is constant, but elasticity is not.', anchor: 'p4' });
    });
    return { covered, missing, contradictions };
  }

  // =====================================================================
  // LIBRARY
  // =====================================================================
  function thumb(s, size = '') {
    const cls = s.type === 'slides' ? 'slides' : s.type === 'image' ? 'photo' : s.type === 'note' ? 'note' : '';
    return `<span class="thumb ${cls} ${size}" aria-hidden="true"><i></i><i></i><i class="s"></i><i></i><i class="s"></i></span>`;
  }
  function libraryList() {
    const tab = S.route.tab || 'sources';
    let content = '';
    if (tab === 'sources') {
      // Course name on one line, counts as supporting text under it; the code never splits (TY-9).
      content = S.data.courses.map((c) => {
        const list = S.data.sources.filter((s) => s.courseId === c.id);
        const cc = S.data.cards.filter((x) => x.courseId === c.id);
        const conf = cc.filter((x) => x.state === 'confused').length;
        return `<div class="sec sec-stack"><h2>${en(c.name)}${SEP}<span class="nowrap">${esc(c.code)}</span></h2><span class="t-bs muted">${t('lib.countSources', { n: list.length })}${SEP}${t('lib.countCards', { n: cc.length })}${conf ? `${SEP}${t('lib.countConfused', { n: conf })}` : ''}</span></div><div class="group dense"><ul class="list">${list.map((s) => `<li>
          <button class="li two sl ${wide() && S.route.sourceId === s.id ? 'sel' : ''}" data-act="${wide() ? 'pick-source' : 'open-source'}" data-src="${s.id}">
          <span class="lead">${thumb(s)}</span>
          <span class="body"><span class="hd doc-title">${en(s.title)}</span><span class="sp">${s.ocrFlag ? caution('image') : `${srcDetail(s)}${SEP}${t(s.type === 'slides' ? 'lib.countSlides' : 'lib.countPages', { n: s.pages })}${s.newVersion ? SEP + t('lib.newVersion') : ''}`}</span></span>
          <span class="trail">${s.progress >= 1 ? t('lib.read') : t('lib.pct', { pct: Math.round(s.progress * 100) })}</span>
          </button></li>`).join('')}</ul></div>`;
      }).join('');
    } else if (tab === 'cards') {
      // Filter chips: one row that scrolls sideways, not two rows over the list (SP-24)
      const f = S.route.filter || 'all';
      const fl = ['all', ...Domain.STATES].map((st) => `<button class="chip sl ${f === st ? 'on' : ''}" data-act="lib-filter" data-f="${st}" aria-pressed="${f === st}">${f === st ? ic('check') : ''}${st === 'all' ? t('lib.all') : UI.MASTERY[st].label}</button>`).join('');
      const list = S.data.cards.filter((c) => f === 'all' || c.state === f);
      content = `<div class="optrow scrollx" role="group" aria-label="${t('lib.filter')}">${fl}</div><div class="group dense" data-mk="cards:${f}" data-m="through"><ul class="list">${list.map((c) => `<li>
        <button class="li two cq sl" data-act="open-card" data-card="${c.id}" data-from="library"><span class="lead">${ic(UI.MASTERY[c.state].icon)}</span>
        <span class="body"><span class="hd card-q">${en(c.text)}</span><span class="sp">${[UI.MASTERY[c.state].label, ...cardFlags(c).map((k) => t('flag.' + k))].join(SEP)}${SEP}${esc(COURSE(c.courseId).code)}${c.origin === 'ai' ? SEP + t('lib.aiProposed') + (c.edited ? t('lib.editedSuffix') : '') : ''}</span></span></button></li>`).join('') || `<li class="empty"><p>${t('empty.noCardsState')}</p></li>`}</ul></div>`;
    } else {
      const open = S.ui.glossOpen;
      content = `<div class="sec sec-stack"><h2>Microeconomics</h2><span class="t-bs muted">${t('lib.countTerms', { n: S.data.glossary.length })}${SEP}${t('lib.countLocked', { n: S.data.glossary.filter((g) => g.locked).length })}</span></div>
        <div class="group dense"><ul class="list">${S.data.glossary.map((g) => `<li>
        <button class="li two cq sl" data-act="gloss-open" data-g="${g.id}" aria-expanded="${open === g.id}"><span class="lead">${ic(g.locked ? 'lock' : 'lock_open')}</span>
        <span class="body"><span class="hd">${en(g.term)}${SEP}<span lang="zh" class="nowrap">${esc(g.translation)}</span></span><span class="sp">${g.locked ? t('gloss.lockedDesc') : t('gloss.notLocked')}</span></span>
        <span class="trail">${ic(open === g.id ? 'expand_less' : 'expand_more')}</span></button>
        ${open === g.id ? `<div class="gdetail" data-mk="gloss:${g.id}" data-m="reveal"><p class="t-bm">${en(g.definition)}</p>
          ${sourceRows(g.anchors)}
          <div class="exits"><button class="btn outlined sl" data-act="gloss-lock" data-g="${g.id}">${ic(g.locked ? 'lock_open' : 'lock')}${g.locked ? t('gloss.unlock') : t('gloss.lock')}</button></div></div>` : ''}
        </li>`).join('')}</ul></div>`;
    }
    // The "Ask" button keeps the hint that the bar also answers questions, so the
    // placeholder can be short enough for 16 px text on a phone (FC-3).
    // Enter submits the form, which asks (app.js routes submit to data-submit); every button in
    // it is type="button", so none is the form's default button.
    const search = `<div class="pad searchrow"><form class="search" role="search" data-submit="ask">
        ${ic('search')}<input class="q" id="lib-q" type="search" enterkeyhint="search" autocomplete="off" aria-label="${t('lib.search')}" data-input="lib-q" placeholder="${t('lib.search')}" value="${esc(S.ui.q ?? S.route.q ?? '')}">
        <button class="btn text sl" data-act="ask" type="button">${t('lib.ask')}</button>${compact() ? settingsBtn() : ''}</form></div>`;
    // The tab content is keyed by tab, so switching tabs fades it through (no spacer: the
    // scroll area's own end padding clears the FAB, SP-10).
    return `${search}${tabBar('lib', [['sources', t('lib.sources')], ['cards', t('lib.cards')], ['glossary', t('lib.glossary')]], tab, 'lib-tab', t('nav.library'))}<div role="tabpanel" data-mk="libtab:${tab}" data-m="through">${content}</div>`;
  }
  function library() {
    // Phone Capture (D4): the menu lives in .main next to the FAB, so both share one
    // containing block and the items always sit above the FAB, never over it. The scrim
    // covers only .main, so the navigation bar stays usable; tapping it closes the menu.
    const open = !!S.ui.fabmenu;
    const fab = compact() ? `${open ? '<div class="scrim fab-scrim" data-act="capture" data-mk="fabscrim" data-m="scrim" aria-hidden="true"></div>' : ''}
      <button class="fab sl" data-act="capture" data-morph="fab" aria-haspopup="menu" aria-expanded="${open}" ${open ? `aria-label="${t('nav.closeCapture')}"` : ''}>${ic(open ? 'close' : 'add_a_photo')}<span class="flbl" ${open ? 'aria-hidden="true"' : ''}>${t('nav.capture')}</span></button>
      ${open ? `<div class="fabmenu" role="menu" aria-label="${t('nav.capture')}" data-mk="fabmenu" data-m="menu" data-origin="bottom right">${CAPTURE.slice(0, 5).map(([i, a], k, all) => `<button class="fmi sl" role="menuitem" style="--i:${all.length - 1 - k}" data-act="snack" data-msg="snack.${a}">${ic(i)}${t(a)}</button>`).join('')}</div>` : ''}` : '';
    if (wide()) {
      S.route.sourceId = S.route.sourceId || 's-ch5'; // the row of the source shown in detail is selected (SP-6)
      const s = SRC(S.route.sourceId);
      return shell(`${topbar({ title: t('nav.library'), actions: settingsBtn() })}
        <div class="panes"><div class="listpane"><div class="scroll" data-keep-scroll="lib">${libraryList()}</div></div>
        <div class="detailpane">${sourceDetail(s)}</div></div>`);
    }
    const head = compact() ? '' : topbar({ title: t('nav.library'), actions: settingsBtn() });
    return shell(`${head}<div class="scroll" data-keep-scroll="lib">${libraryList()}</div>${fab}`);
  }
  function sourceDetail(s) {
    const cards = S.data.cards.filter((c) => c.anchors.some((a) => (P(a) || {}).sourceId === s.id));
    const terms = S.data.glossary.filter((g) => g.anchors.some((a) => (P(a) || {}).sourceId === s.id));
    // Keyed by source: picking another one fades the detail through and starts at the top.
    return `<div class="scroll" data-keep-scroll="srcd:${s.id}"><div class="srcd" data-mk="srcd:${s.id}" data-m="through"><div class="srchead">
        ${thumb(s, 'lg')}
        <div class="info"><h2 class="t-hs doc-title">${en(s.title)}</h2>
        <p class="t-bm muted">${esc(COURSE(s.courseId).name)}${SEP}${srcDetail(s)}${SEP}${t('lib.imported', { date: fmtDate(s.imported) })}</p>
        <div class="lp"><i style="width:${Math.round(s.progress * 100)}%"></i></div>
        <p class="t-bs muted">${t('lib.pctRead', { pct: Math.round(s.progress * 100) })}</p></div></div>
        <div class="exits"><button class="btn filled sl primary-action" data-act="open-source" data-src="${s.id}">${ic('menu_book')}${t('common.open')}</button></div>
        <div class="sec"><h2>${t('lib.cardsFrom', { n: cards.length })}</h2></div>
        <ul class="list">${cards.map((c) => `<li><button class="li two cq sl" data-act="open-card" data-card="${c.id}" data-from="library"><span class="lead">${ic(UI.MASTERY[c.state].icon)}</span><span class="body"><span class="hd card-q">${en(c.text)}</span><span class="sp">${UI.MASTERY[c.state].label}</span></span></button></li>`).join('') || `<li class="t-bm muted">${t('empty.noCardsSource')}</li>`}</ul>
        <div class="sec"><h2>${t('lib.termsFrom', { n: terms.length })}</h2></div>
        <div class="optrow">${terms.map((g) => `<span class="chip">${ic(g.locked ? 'lock' : 'lock_open')}${en(g.term)}${SEP}<span lang="zh">${esc(g.translation)}</span></span>`).join('') || `<span class="t-bm muted">${t('common.noneYet')}</span>`}</div>
      </div></div>`;
  }

  // =====================================================================
  // READER
  // =====================================================================
  // Single quotes inside the stacks, and esc() wherever one goes into an attribute: a double
  // quote used to end style="…" early, so every non-default font was silently ignored (TY-1).
  const FONT_LATIN = { Literata: "Literata, Georgia, serif", Merriweather: "Merriweather, Georgia, serif", 'Noto Serif': "'Noto Serif', Georgia, serif", 'Noto Sans': "'Noto Sans', 'Segoe UI', sans-serif", 'Atkinson Hyperlegible': "'Atkinson Hyperlegible', Verdana, sans-serif" };
  const FONT_CJK = { 'Noto Sans SC': "'Noto Sans SC', 'Microsoft YaHei', sans-serif", 'Noto Serif SC': "'Noto Serif SC', SimSun, serif", 'LXGW WenKai': "'LXGW WenKai', KaiTi, STKaiti, serif" };
  // Faces the page offers but does not load (TY-M2): LXGW WenKai is not on Google Fonts, and
  // no other font host is allowed here, so the list says so instead of silently showing KaiTi.
  const FONT_MISSING = { 'LXGW WenKai': 'font.missing' };
  // lang attribute value of the UI language, for UI text set inside content of the other language.
  const uiLang = () => (I18n.lang === 'zh' ? 'zh-CN' : 'en');
  function rsAttrs() {
    const R = S.reading;
    const preset = R.preset === 'auto' ? (S.theme === 'dark' ? 'dark' : '') : R.preset === 'light' ? '' : R.preset;
    const style = `--rs-size:${R.size}px;--rs-lh-latin:${R.lhLatin};--rs-lh-cjk:${R.lhCjk};--rs-gap:${R.gap};--rs-font-latin:${FONT_LATIN[R.fontLatin]};--rs-font-cjk:${FONT_CJK[R.fontCjk]}`;
    return { cls: `rs ${preset} measure-${R.measure}`, style, preset };
  }
  function markup(p) {
    let h = esc(p.text);
    S.data.annotations.filter((a) => a.passageId === p.id).forEach((a) => {
      const q = esc(a.quote);
      // Color is never the only signal: screen readers hear "Highlighted: Exam", in the student's own word.
      const m = S.data.highlighterMeaning[a.color];
      h = h.replace(q, `<mark class="${a.color}" title="${esc(t('reader.highlight', { m }))}" aria-description="${esc(t('reader.highlighted', { m }))}">${q}</mark>`);
    });
    S.data.glossary.filter((g) => g.anchors[0] === p.id).forEach((g) => {
      h = h.replace(new RegExp(`\\b(${g.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'i'), '<b class="def">$1</b>');
    });
    return h;
  }
  function zhText(p) {
    let h = esc((S.ui.showOriginal || {})[p.id] && p.zhOriginal ? p.zhOriginal : p.zh);
    S.data.glossary.filter((g) => g.locked).forEach((g) => { h = h.split(esc(g.translation)).join(`<span class="term-locked" title="${esc(t('reader.lockedTerm', { term: g.term }))}">${esc(g.translation)}</span>`); });
    return h;
  }
  const pageTranslated = (p) => (S.data.translatedPages[p.sourceId] || []).includes(p.anchor.page);
  const showsTranslation = (p) => (view() === 'both' && pageTranslated(p)) || !!(S.ui.revealed || {})[p.id];
  // Translation layer: role label once per block; exceptions per paragraph (research 08, LY-15; 03, AI-4/5)
  // The markers are UI text, so they carry the UI language inside the Chinese paragraph.
  function zhBlock(p, { label }) {
    const marks = [];
    // The role label is the same tappable tag as everywhere else, so the details open from the page too.
    if (label) marks.push(aiTag('ai.translation', false, [p.id]));
    if (p.zhEdited) {
      const showing = !!(S.ui.showOriginal || {})[p.id];
      marks.push(`<span class="tag edited">${t('ai.editedByYou')}</span><button class="linkbtn" data-act="show-ai-original" data-pid="${p.id}"${showing ? ` aria-description="${esc(t('ai.showingOriginal'))}"` : ''}>${showing ? t('ai.showYours') : t('ai.showOriginal')}</button>`);
    }
    if (p.formula) marks.push(caution('low', t('caution.formula')));
    else if (p.lowConfidence) marks.push(caution('low', p.lowConfidenceWhy ? t(p.lowConfidenceWhy.key, p.lowConfidenceWhy.p) : p.lowConfidence));
    // Keyed per passage: a translation that appears under its paragraph reveals in place.
    return `<div class="para zh zh-size" data-pid="${p.id}" data-zh="1" lang="zh" data-mk="zh:${p.id}" data-m="reveal">${marks.length ? `<div class="marks" lang="${uiLang()}">${marks.join('')}</div>` : ''}<span class="zt">${zhText(p)}</span></div>`;
  }
  // Side by side only when each column keeps at least 20 em (research 08, section 4).
  // Room = window - reader padding (48 + 32) - the supporting pane and its 24 dp margin,
  // and the two columns share a 32 dp gutter.
  function sideBySideFits() {
    if (!wide()) return false;
    const avail = S.size.w - 80 - (S.ui.pane ? (PANE2_W[S.wc] || 440) + 24 : 0);
    return (avail - 32) / 2 >= 20 * S.reading.size;
  }

  function reader() {
    const s = SRC(S.route.sourceId || 's-ch5');
    const ps = S.data.passages.filter((p) => p.sourceId === s.id);
    const pages = [...new Set(ps.map((p) => p.anchor.page))];
    const { cls, style, preset } = rsAttrs();
    const both = view() === 'both';
    const sbs = both && sideBySideFits();
    const queued = (S.data.offlineQueue || []).filter((o) => o.sourceId === s.id);
    let html = sbs ? `<div class="colhead"><span>${t('reader.original')}${SEP}${t('lang.en')}</span><span>${t('reader.translation')}${SEP}中文${SEP}${aiTag('ai.translation', false, ps.filter(pageTranslated).map((p) => p.id))}${SEP}${t('reader.lockedTerms', { n: S.data.glossary.filter((g) => g.locked).length })}</span></div>` : '';
    const slides = s.type === 'slides';
    pages.forEach((pg) => {
      const pp = ps.filter((p) => p.anchor.page === pg);
      const translated = pageTranslated(pp[0]);
      // data-page finds the divider for a jump to a page (after()); its text is translated.
      html += `<div class="pg" data-page="${pg}"><span>${t(slides ? 'reader.slide' : 'reader.page', { n: pg })}</span><hr></div>`;
      if (both && !translated) {
        const q = queued.find((o) => o.task.endsWith(' ' + pg));
        html += `<div class="pageblock">${q ? `${ic('cloud_off', 's20')} ${t('reader.waitingPage', { when: esc(fmtWhen(q.made)) })}`
          : `${t(slides ? 'reader.slideNotTr' : 'reader.pageNotTr', { n: pg })} <button class="btn outlined sl" data-act="translate-page" data-src="${s.id}" data-page="${pg}">${ic('translate')}${t(slides ? 'reader.translateSlide' : 'reader.translatePage')}</button>`}</div>`;
      }
      let labeled = false; // in "Both", the role label shows once per page, not on every paragraph
      pp.forEach((p) => {
        // A slide heading that only repeats the divider ("Slide 14") is not shown twice (TY-M5).
        // The heading is course content, so it is compared with the English divider text.
        const heading = p.heading && p.heading !== `${slides ? 'Slide' : 'Page'} ${pg}` ? `<h3 class="rsh">${esc(p.heading)}</h3>` : '';
        const tr = showsTranslation(p);
        const confusedCard = S.data.cards.find((c) => c.anchors[0] === p.id && c.state === 'confused');
        const notes = (S.data.notes || []).filter((n) => n.passageId === p.id);
        const pm = (confusedCard ? `<span class="pmark" title="${esc(t('reader.markedConfusing'))}">${ic('help')}</span>` : '') +
          (notes.length ? `<span class="pmark" title="${esc(t('common.yourNote', { note: notes[notes.length - 1].text }))}">${ic('sticky_note_2')}</span>` : '');
        const orig = `<p class="para tap" data-pid="${p.id}" lang="en">${pm}${markup(p)}</p>`;
        if (sbs) html += heading + `<div class="pair ${(S.ui.pairSel === p.id) ? 'sel' : ''}">${orig}${tr ? zhBlock(p, { label: false }) : '<div></div>'}</div>`;
        else if (tr) { html += heading + `<div class="inter">${orig}${zhBlock(p, { label: !both || !labeled })}</div>`; labeled = true; }
        else html += heading + orig;
      });
    });
    // A photographed source says what Library says about it (its text was read from the
    // image and needs verifying), not that recognition is still pending.
    if (!ps.length) html = `<div class="empty"><p class="t-bm">${s.ocrFlag ? t('empty.ocr') : t('empty.noText')}</p></div>`;
    // The column is keyed by view and layout, so Original / Both / side by side fade through;
    // a single translation revealed by a tap still reveals on its own (zh:<pid>).
    const col = `<div class="${cls}" style="${esc(style)}" data-keep-scroll="reader" id="rs"><div class="col ${sbs ? 'sbs' : ''}" data-flip="rscol" data-mk="rscol:${view()}:${sbs ? 'sbs' : 'one'}" data-m="through">${html}</div></div>`;
    // "pp. 112–115", "p. 203" for one page, nothing for a source without text (TY-M1).
    // It is the app bar's subtitle, so the title keeps the full width (TY-17).
    const range = !pages.length ? '' : pages.length === 1 ? t(slides ? 'reader.rangeS' : 'reader.rangeP', { a: pages[0] })
      : t(slides ? 'reader.rangeSS' : 'reader.rangePP', { a: pages[0], b: pages[pages.length - 1] });
    const bar = topbar({ title: s.title, back: true, sub: range });
    // No page actions on a source without text: nothing to view, ask about or resize. The bar
    // keeps its scrolled-away state across renders (S.ui.rbAway, after()).
    const tools = !ps.length ? '' : `<div class="readerbar ${S.ui.rbAway ? 'away' : ''}" data-flip="readerbar" role="toolbar" aria-label="${t('reader.pageActions')}">
      <div class="cg" role="group" aria-label="${t('reader.view')}">${[['original', 'reader.original'], ['both', 'reader.both']].map(([v, l]) => cbtn(view() === v, `data-act="view" data-v="${v}"`, t(l), false, `view:${v}`)).join('')}</div>
      <button class="ib sl" data-act="ask" aria-label="${t('reader.askAria')}">${ic('help_center')}</button>
      <button class="ib sl ${wide() && S.ui.pane === 'glossary' ? 'on' : ''}" data-act="pane-or-sheet" data-pane="glossary" aria-label="${t('reader.glossary')}">${ic('dictionary')}</button>
      <button class="ib sl ${wide() && S.ui.pane === 'reading' ? 'on' : ''}" data-act="reading-settings" aria-label="${t('reader.settings')}">${ic('format_size')}</button>
      <button class="ib sl" data-act="reader-more" aria-label="${t('common.more')}">${ic('more_vert')}</button></div><div class="rsfade ${preset}" aria-hidden="true"></div>`;
    if (wide()) {
      const pane = S.ui.pane;
      const tabs = [['result', 'pane.result'], ['related', 'pane.related'], ['notes', 'pane.notes'], ['glossary', 'reader.glossary']];
      // Reading settings are a pane occupant of their own on wide screens (D6), with a plain
      // title instead of the switcher, so they never replace the Result.
      const head = pane === 'reading' ? `<h2 class="title">${t('reader.settings')}</h2>`
        : `<div class="switcher" role="tablist" aria-label="${t('pane.beside')}">${tabs.map(([id, l]) =>
          `<button class="chip sl ${pane === id ? 'on' : ''}" data-act="pane" data-pane="${id}" role="tab" aria-selected="${pane === id}">${t(l)}${id === 'related' ? UI.NBSP + '2' : ''}</button>`).join('')}</div>`;
      const occupant = pane === 'result' && S.ui.result ? `result:${S.ui.result.kind}:${S.ui.result.pid || ''}` : pane;
      const side = pane ? `<aside class="pane2" data-mk="pane2" data-m="side" aria-label="${t('pane.beside')}"><div class="phd">${head}
        <button class="ib sl" data-act="pane" data-pane="" aria-label="${t('pane.close')}">${ic('close')}</button></div><div class="pbody" data-keep-scroll="pane:${occupant}" data-mk="pbody:${occupant}" data-m="through">${pane === 'reading' ? readingSettings(false) : paneBody(pane)}</div></aside>`
        : '';
      return shell(`${bar}<div class="reader-wrap"><div class="reader">${col}${tools}</div>${side}</div>`, { nav: false });
    }
    return shell(`${bar}<div class="reader">${col}${tools}</div>`, { nav: false });
  }
  function paneBody(pane) {
    if (pane === 'result') return S.ui.result ? resultView(S.ui.result) : `<div class="empty"><p>${t('empty.pane')}</p><button class="btn outlined sl" data-act="pane" data-pane="related">${t('pane.showRelated')}</button></div>`;
    if (pane === 'related') {
      const pid = (S.ui.sel && S.ui.sel.pid) || S.ui.focus || 'p4';
      const rel = S.data.ai.related[pid] || [];
      return `<p class="t-bm muted">${t('pane.relatedTo', { anchor: esc(anchorLabel(pid)) })}</p>
        ${rel.length ? `<div class="rel">${rel.map((r, i) => `<div class="card out"><p class="t-bs muted">${src(i + 1, r)} ${esc(anchorLabel(r))}</p><p class="t-bm" lang="en">${esc(P(r).text)}</p></div>`).join('')}</div>` : `<p class="t-bm">${t('empty.noRelated')}</p>`}
        <div class="exits"><button class="btn text sl" data-act="snack" data-msg="snack.compare">${ic('compare')}${t('pane.compare')}</button></div>`;
    }
    if (pane === 'glossary') {
      return `<p class="t-bm muted">${t('pane.glossaryNote')}</p><ul class="list">${S.data.glossary.map((g) => `<li class="li two"><span class="lead">${ic(g.locked ? 'lock' : 'lock_open')}</span><span class="body"><span class="hd">${en(g.term)}${SEP}<span lang="zh" class="nowrap">${esc(g.translation)}</span></span><span class="sp">${en(g.definition)}</span></span></li>`).join('')}</ul>`;
    }
    const ann = S.data.annotations;
    const notes = S.data.notes || [];
    return `${notes.length ? `<div class="sec"><h2>${t('pane.yourNotes')}</h2></div>
      <div class="anchors-list">${notes.map((n) => `<div class="anchor-row">${src(1, n.passageId)}<span class="t-bm">${en(n.text)}${UI.NBSP}<span class="muted">· ${fmtDate(n.date)}</span></span></div>`).join('')}</div>` : ''}${Object.entries(S.data.highlighterMeaning).map(([k, v]) => `<div class="sec"><h2><mark class="hlkey ${k}">${esc(v)}</mark></h2></div>
      ${ann.filter((a) => a.color === k).length ? `<div class="anchors-list">${ann.filter((a) => a.color === k).map((a) => `<div class="anchor-row">${src(1, a.passageId)}<span class="t-bm">${en(a.quote)}</span></div>`).join('')}</div>` : `<p class="t-bm muted">${t('common.none')}</p>`}`).join('')}`;
  }

  // ---------- results: one view for sheet and pane ----------
  function exits(kinds, ctx) {
    const b = {
      save: `<button class="btn tonal sl" data-act="save-card" data-pid="${ctx.pid}" data-kind="${esc(ctx.kind || '')}">${ic('note_stack_add')}${t('exit.save')}</button>`,
      still: `<button class="btn outlined sl" data-act="still" data-pid="${ctx.pid}">${ic('help')}${t('action.stillDontGet')}</button>`,
      attach: `<button class="btn text sl" data-act="snack" data-msg="snack.attach">${ic('attach_file')}${t('exit.attach')}</button>`,
    };
    return `<div class="exits">${kinds.map((k) => b[k]).join('')}</div>`;
  }
  function resultView(r) {
    const p = r.pid && P(r.pid);
    switch (r.kind) {
      case 'confused': {
        const card = CARD(r.cardId);
        return `<div class="result"><h3>${t('res.confused')}</h3><div class="cardmeta">${mastery('confused')}<span class="t-bs muted">${t('res.newCard')}${SEP}${esc(anchorLabel(r.pid))}</span></div>
          <div class="tf"><label for="cnote">${t('res.noteLabel')}</label><input id="cnote" data-input="card-note" data-card="${card.id}" value="${esc(card.note || '')}" placeholder="${esc(t('res.notePh'))}"></div>
          ${helpBlock(card)}
          <div class="exits"><button class="btn outlined sl" data-act="open-card" data-card="${card.id}">${ic('style')}${t('res.openCard')}</button></div></div>`;
      }
      case 'translate': {
        const g = S.data.glossary.find((x) => x.term.toLowerCase() === r.text.toLowerCase());
        const w = S.data.ai.translateWord[r.text.toLowerCase()];
        return `<div class="result"><h3>${t('res.translation')}</h3>
          ${g ? `<p class="t-hs" lang="zh">${esc(g.translation)}</p><p class="t-bm muted iconline">${ic('lock', 's20')}<span>${t('res.fromGlossary')}${g.locked ? t('res.lockedSuffix') : ''}</span></p>`
              : `<div class="aibox"><div class="hdr">${aiTag('ai.translation', false, [r.pid])}</div><p class="t-hs" lang="zh">${esc(w ? w.translation : '（示例译文）')}</p>
                 ${w ? '' : `<p class="t-bs muted">${t('res.cannedFew')}</p>`}</div>`}
          <div class="exits">${g ? '' : `<button class="btn tonal sl" data-act="add-term" data-pid="${r.pid}" data-text="${esc(r.text)}">${ic('playlist_add')}${t('res.addTerm')}</button>`}
          <button class="btn text sl" data-act="snack" data-msg="snack.correction">${ic('edit')}${t('res.wrongTr')}</button></div></div>`;
      }
      case 'explain':
        return `<div class="result"><h3>${t('res.explain')}</h3><div class="aibox"><div class="hdr">${aiTag('role.explain', false, [r.pid])}</div>
          <p class="t-bm">${S.data.ai.explain[r.pid] ? en(S.data.ai.explain[r.pid]) : t('res.explainFallback')}</p>
          ${sourceRows([r.pid])}</div>${exits(['save', 'still', 'attach'], r)}</div>`;
      case 'breakdown': {
        const rows = S.data.ai.breakdown[r.pid];
        return `<div class="result"><h3>${t('res.breakdown')}</h3><div class="aibox"><div class="hdr">${aiTag('role.breakdown', false, [r.pid])}</div>
          ${rows ? `<table class="steps prose"><thead><tr><th>${t('res.part')}</th><th>${t('res.whatItDoes')}</th></tr></thead><tbody>${rows.map(([a, b]) => `<tr><td>${en(a)}</td><td>${en(b)}</td></tr>`).join('')}</tbody></table>` : `<p class="t-bm muted">${t('res.breakdownFew')}</p>`}
          </div>${exits(['save', 'still'], r)}</div>`;
      }
      case 'ask': {
        // Questions from a reading selection start at the lowest help level (research 05, PL-4).
        const tmp = { id: 'ask-' + r.pid, ladderKey: S.data.ai.ladderByPassage[r.pid], anchors: [r.pid], state: 'new' };
        return `<div class="result"><h3>${t('res.ask')}</h3>
          <p class="t-bm muted">${t('res.askNote')}</p>
          ${helpBlock(tmp)}${exits(['save', 'still'], r)}</div>`;
      }
      case 'calc': {
        const c = S.data.ai.calc[r.pid];
        if (!c) return `<div class="result"><h3>${t('res.calc')}</h3><p class="t-bm">${t('res.calcSelect')}</p></div>`;
        const v = Object.fromEntries(c.vars);
        const out = Domain.midpointElasticity(v['P₁'], v['P₂'], v['Q₁'], v['Q₂']);
        const kind = { elastic: 'calc.elastic', inelastic: 'calc.inelastic', 'unit elastic': 'calc.unit' }[out.kind];
        return `<div class="result"><h3>${t('res.calc')}</h3>
          <div class="aibox"><div class="hdr">${aiTag('role.expr', false, [r.pid])}</div>
          <p class="expr">${esc(c.expression)}</p>
          <div class="optrow">${c.vars.map(([k, val]) => `<span class="chip">${esc(k)} = ${num(val)}</span>`).join('')}</div></div>
          <h4 class="tb-h">${t('res.computed')}</h4>
          <table class="steps"><thead><tr><th>${t('res.step')}</th><th>${t('res.value')}</th></tr></thead><tbody>${out.steps.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>
          <p class="t-bl">${t('res.calcVerdict', { abs: out.abs, kind: t(kind) })}</p>
          ${exits(['save', 'still'], r)}</div>`;
      }
      case 'addterm': {
        // Values live in S.ui.form ("r:" keys reset with the result), so a re-render keeps edits (FC-6).
        const gz = F('r:gz', (S.data.ai.translateWord[r.text.toLowerCase()] || {}).translation || '');
        const gd = F('r:gd', r.text.toLowerCase() === 'unit elastic' ? 'Absolute elasticity exactly equal to 1.' : '');
        const lock = F('r:glock', true);
        return `<div class="result"><h3>${t('res.addTerm')}</h3>
          <div class="${tfCls('gt')}"><label for="gt">${t('res.term')}</label><input id="gt" data-input="form" data-k="r:gt" ${tfAria('gt')} value="${esc(F('r:gt', r.text))}">${tfSup('gt')}</div>
          <div class="aibox"><div class="hdr">${aiTag('role.entry', false, [r.pid])}<span class="t-bs muted">${t('res.editBefore')}</span></div>
          <div class="tf"><label for="gz">${t('res.chinese')}</label><input id="gz" lang="zh" data-input="form" data-k="r:gz" value="${esc(gz)}"></div>
          <div class="tf"><label for="gd">${t('res.definition')}</label><textarea id="gd" rows="2" style="--rows:2" data-input="form" data-k="r:gd">${esc(gd)}</textarea></div></div>
          <label class="setrow flush"><span class="body"><span class="t-bl">${t('res.lockThis')}</span><span class="t-bm muted">${t('res.lockThisNote')}</span></span><input type="checkbox" class="sw" id="glock" data-change="form" data-k="r:glock" ${lock ? 'checked' : ''}></label>
          <div class="exits"><button class="btn filled sl primary-action" data-act="save-term" data-pid="${r.pid}">${ic(lock ? 'lock' : 'playlist_add')}${lock ? t('gloss.lock') : t('res.addTermBtn')}</button></div></div>`;
      }
      case 'note':
        // r.err is an i18n key, so the message follows a language switch.
        return `<div class="result"><h3>${t('res.note')}</h3><div class="tf ${r.err ? 'error' : ''}"><label for="nt">${t('res.yourNote')}</label>
          <textarea id="nt" rows="3" style="--rows:3" data-input="form" data-k="r:note" ${r.err ? 'aria-invalid="true" aria-describedby="nt-sup"' : ''}>${esc(F('r:note'))}</textarea>
          ${r.err ? `<div class="support" id="nt-sup">${esc(t(r.err))}</div>` : ''}</div>
          <div class="exits"><button class="btn filled sl" data-act="save-note" data-pid="${r.pid}">${t('res.saveNote')}</button></div></div>`;
      case 'related':
        return `<div class="result"><h3>${t('res.related')}</h3>${paneBody('related')}</div>`;
      case 'notes':
        return `<div class="result"><h3>${t('res.notes')}</h3>${paneBody('notes')}</div>`;
      case 'glossary':
        return `<div class="result"><h3>${t('reader.glossary')}</h3>${paneBody('glossary')}</div>`;
      case 'reading':
        return readingSettings();
      case 'override': {
        // A real choice (MF-6): pick a state, then Change; Cancel leaves the card as it is.
        const card = CARD(r.cardId);
        const pick = r.pick || card.state;
        return `<div class="result"><h3>${t('res.override')}</h3><p class="t-bm muted">${t('res.overrideNote')}</p>
          <ul class="list" role="radiogroup" aria-label="${t('res.cardState')}">${Domain.STATES.map((st) => `<li><button class="li sl ${pick === st ? 'sel' : ''}" role="radio" aria-checked="${pick === st}" data-act="pick-state" data-to="${st}">
            <span class="lead">${ic(UI.MASTERY[st].icon)}</span><span class="body"><span class="hd">${UI.MASTERY[st].label}</span>${card.state === st ? `<span class="sp">${t('res.current')}</span>` : ''}</span>
            <span class="trail">${ic(pick === st ? 'radio_button_checked' : 'radio_button_unchecked')}</span></button></li>`).join('')}</ul>
          <div class="exits"><button class="btn text sl" data-act="close">${t('common.cancel')}</button><button class="btn filled sl" data-act="do-override" data-card="${card.id}" ${pick === card.state ? 'disabled' : ''}>${t('res.change')}</button></div></div>`;
      }
      case 'ai-info':
        // r.role is the role label's i18n key (role.*, ai.translation). The details name the model,
        // the task, the date and the passages sent (research 03, AI-4; signature sheet, section b).
        return `<div class="result"><h3>${esc(t(r.role))}</h3>
          <ul class="tb-list"><li>${ic('memory')}<span>${t('res.model', { m: esc(S.data.ai.model) })}</span></li><li>${ic('assignment')}<span>${t('res.task', { task: esc(taskText(r.role, r.anchors)) })}</span></li><li>${ic('event')}<span>${t('res.madeOn', { date: fmtDate(TODAY) })}</span></li>
          <li>${ic('lock')}<span>${t('res.termsApplied', { n: S.data.glossary.filter((g) => g.locked).length })}</span></li></ul>
          ${r.anchors.length ? `<h4 class="tb-h">${t('res.passagesSent')}</h4>${sourceRows(r.anchors)}` : ''}</div>`;
      case 'capture-menu':
        return `<div class="result"><h3>${t('nav.capture')}</h3><ul class="list">${CAPTURE.map(([i, a]) => `<li><button class="li two sl" data-act="snack" data-msg="snack.${a}"><span class="lead">${ic(i)}</span><span class="body"><span class="hd">${t(a)}</span><span class="sp">${t(a + '.sub')}</span></span></button></li>`).join('')}</ul></div>`;
    }
    return '';
  }
  // Capture actions: icon and i18n key. The key names the label (cap.x), its supporting text
  // (cap.x.sub) and what the prototype says when it is chosen (snack.cap.x).
  const CAPTURE = [
    ['upload_file', 'cap.import'],
    ['photo_camera', 'cap.photo'],
    ['edit_note', 'cap.note'],
    ['quiz', 'cap.problem'],
    ['center_focus_strong', 'cap.camera'],
  ];

  // titled=false in the supporting pane, whose header already says "Reading settings".
  // Inline styles left here are data: the preset swatches and the font specimens.
  function readingSettings(titled = true) {
    const R = S.reading;
    const presets = [['auto', 'rs.auto', '#FFFFFF', '#1A1A1A'], ['light', 'rs.light', '#FFFFFF', '#1A1A1A'], ['sepia', 'rs.sepia', '#F4ECD8', '#5B4636'], ['green', 'rs.green', '#D3EBCF', '#1F2E22'], ['dark', 'rs.dark', '#121212', '#E0E0E0']];
    return `<div class="result rset">${titled ? `<h3>${t('rs.title')}</h3>` : ''}
      <h4 class="tb-h" id="pg-l">${t('rs.page')}</h4>
      <div class="presets" role="group" aria-labelledby="pg-l">${presets.map(([id, l, bg, fg]) => `<button class="preset sl ${R.preset === id ? 'on' : ''} ${id}" data-act="rs-preset" data-v="${id}" style="background:${id === 'auto' ? 'linear-gradient(90deg, #fff 50%, #121212 50%)' : bg};color:${fg}" aria-pressed="${R.preset === id}"><span class="plbl">${t(l)}</span></button>`).join('')}</div>
      <h4 class="tb-h" id="sz-l">${t('rs.size', { n: R.size })}</h4><input type="range" class="sld" min="12" max="28" step="1" value="${R.size}" style="--p:${((R.size - 12) / 16) * 100}%" data-input="rs-size-live" data-change="rs-size" aria-labelledby="sz-l">
      <h4 class="tb-h">${t('rs.fontLatin')}</h4><div class="optrow">${Object.keys(FONT_LATIN).map((f) => `<button class="fontbtn sl ${R.fontLatin === f ? 'on' : ''}" data-act="rs-font" data-k="fontLatin" data-v="${esc(f)}" aria-pressed="${R.fontLatin === f}" style="font-family:${esc(FONT_LATIN[f])}">${esc(f)}</button>`).join('')}</div>
      <h4 class="tb-h">${t('rs.fontCjk')}</h4><div class="optrow">${Object.keys(FONT_CJK).map((f) => `<button class="fontbtn sl ${R.fontCjk === f ? 'on' : ''}" data-act="rs-font" data-k="fontCjk" data-v="${esc(f)}" aria-pressed="${R.fontCjk === f}" style="font-family:${esc(FONT_CJK[f])}" lang="zh"><span lang="en">${esc(f)}</span> 弹性${FONT_MISSING[f] ? `<span class="fnote" lang="${uiLang()}">${esc(t(FONT_MISSING[f]))}</span>` : ''}</button>`).join('')}</div>
      <h4 class="tb-h" id="lw-l">${t('rs.width')}</h4><div class="cg full" role="group" aria-labelledby="lw-l">${['narrow', 'medium', 'wide'].map((m) => cbtn(R.measure === m, `data-act="rs-measure" data-v="${m}"`, t('rs.' + m), true, `rsm:${m}`)).join('')}</div>
      <div class="exits"><button class="btn outlined sl" data-act="go" data-to="fonttest">${ic('timer')}${t('set.compare')}</button></div></div>`;
  }

  // =====================================================================
  // ASK, PROGRESS
  // =====================================================================
  function askScreen() {
    const a = S.data.ai.ask;
    const general = !!S.ui.general;
    const scope = S.ui.scope || 'course';
    // The question bar is one line and editable: a tap goes back to the search with the
    // question in it (FC-4), instead of looking like a field that ignores taps.
    const q = S.route.q || a.q;
    return shell(`${topbar({ title: t('ask.title'), back: true })}
      <div class="scroll"><div class="block col-m top">
        <button class="search askq sl" data-act="ask-edit" aria-label="${esc(t('ask.edit', { q }))}">${ic('search')}<span class="q">${en(q)}</span>${ic('edit')}</button>
        <div class="optrow" role="group" aria-label="${t('ask.scope')}">${[['course', 'ask.thisCourse'], ['all', 'ask.allCourses']].map(([k, l]) => `<button class="chip sl ${scope === k ? 'on' : ''}" data-act="scope" data-v="${k}" aria-pressed="${scope === k}">${scope === k ? ic('check') : ''}${t(l)}</button>`).join('')}</div>
        <label class="setrow flush"><span class="body"><span class="t-bl">${t('ask.general')}</span><span class="t-bm muted">${t('ask.generalOff')}</span></span>
          <input type="checkbox" class="sw" data-change="general" ${general ? 'checked' : ''}></label>
        <div class="aibox" data-mk="answer:${scope}" data-m="through"><div class="hdr">${aiTag('role.answer', false, ['p3', 'p-st3'])}<span class="t-bs muted">${t('ask.from', { n: 2 })}</span></div>
          ${a.answer.map((s) => `<p class="t-bl">${en(s.text)} ${s.anchors.map((x) => src(['p3', 'p-st3'].indexOf(x) + 1, x)).join('')}</p>`).join('')}</div>
        <h3 class="tb-h">${t('ask.sources')}</h3>${sourceRows(['p3', 'p-st3'])}
        ${exits(['save', 'still', 'attach'], { pid: 'p3', kind: 'answer' })}
      </div></div>`, { nav: !compact() });
  }
  function progressScreen() {
    const by = S.data.courses.map((c) => ({ c, n: Domain.stateCounts(S.data.cards.filter((x) => x.courseId === c.id)), total: S.data.cards.filter((x) => x.courseId === c.id).length })).filter((x) => x.total);
    // Only real moves: a passed check or a retry that keeps the state is not a move.
    const moved = S.data.cards.flatMap((c) => (c.history || []).filter((h) => h.date >= '2026-12-11' && h.from !== h.to).map((h) => ({ c, h }))).sort((a, b) => b.h.date.localeCompare(a.h.date));
    const confused = S.data.cards.filter((c) => c.state === 'confused').map((c) => {
      const since = ((c.history || []).filter((h) => h.to === 'confused').slice(-1)[0] || {}).date || TODAY;
      return { c, days: Domain.daysBetween(since, TODAY) };
    });
    // Section headings are title-medium; bars pair a label-large state with a right-aligned
    // count (TY-16). The bar width is data, so it stays inline.
    return shell(`${topbar({ title: t('nav.progress'), back: true })}<div class="scroll"><div class="block col-m top">
      ${confused.length ? `<h2 class="tb-h lg">${t('prog.still')}</h2><ul class="tb-list">${confused.map(({ c, days }) => `<li>${ic('help')}<span>${en(c.text)}${UI.NBSP}<span class="muted">· ${days === 0 ? t('prog.markedToday') : t('prog.markedAgo', { n: days })}</span></span></li>`).join('')}</ul>` : ''}
      ${by.map(({ c, n, total }) => `<h2 class="tb-h lg">${en(c.name)}${SEP}<span class="nowrap">${t('lib.countCards', { n: total })}</span></h2><div class="bars">${Domain.STATES.map((st) => `<div class="bar"><span class="ms">${ic(UI.MASTERY[st].icon)}${UI.MASTERY[st].label}</span><span class="trk"><i style="width:${total ? (n[st] / total) * 100 : 0}%"></i></span><span class="n">${n[st]}</span></div>`).join('')}</div>`).join('')}
      <h2 class="tb-h lg">${t('prog.moved')}</h2>
      ${moved.length ? `<ul class="tb-list">${moved.map(({ c, h }) => `<li>${ic(UI.MASTERY[h.to].icon)}<span><span class="kp">${en(c.text)}</span><span class="meta">${fmtDate(h.date)}${SEP}${stateLabel(h.from)} → ${stateLabel(h.to)}</span></span></li>`).join('')}</ul>` : `<p class="t-bm muted">${t('prog.noMoves')}</p>`}
      <div class="exits"><button class="btn filled sl primary-action" data-act="nav" data-to="today">${ic('play_arrow')}${t('prog.review')}</button></div>
      </div></div>`);
  }

  // =====================================================================
  // PROJECTS
  // =====================================================================
  const BOARD = { open: { icon: 'pending', label: 'board.open' }, checking: { icon: 'manage_search', label: 'board.checking' }, resolved: { icon: 'task_alt', label: 'board.resolved' } };
  const CLAIM = { supported: { icon: 'verified', label: 'claim.supported' }, partly: { icon: 'rule', label: 'claim.partly' }, none: { icon: 'warning', label: 'claim.none' }, own: { icon: 'person', label: 'claim.own' } };
  const shortName = (n) => n.replace(/^Group report: /, '').replace(/^./, (c) => c.toUpperCase()); // keeps the question mark
  // The student's draft sentence: hyphenated compounds ("long-run") never break at their
  // hyphen, and the citation chips stay on the line of the sentence's last word.
  const draftText = (text, cites) => {
    const keep = (s) => esc(s).replace(/(\w+)-(\w+)/g, '<span class="nowrap">$1-$2</span>');
    if (!cites) return keep(text);
    const cut = text.lastIndexOf(' ');
    return `${keep(text.slice(0, cut + 1))}<span class="nowrap">${keep(text.slice(cut + 1))} ${cites}</span>`;
  };
  // A checked sentence with its status marker in front. The marker is an inline-block, which
  // Chrome may break after even before a no-break space, so it sits in one nowrap span with
  // the sentence's first word and never ends a line on its own. The marker is UI text inside
  // the student's prose, so it carries the UI language.
  const claimSpan = (d, cl, k, checked) => {
    const cites = checked && cl.evidence.length ? chips(cl.evidence) : '';
    if (!checked) return `<span class="claim">${draftText(cl.text, cites)}</span>`;
    const mark = `<span class="claimmark" data-mk="cm:${d.id}:${k}" data-mv="${cl.status}" data-m="pop"><span class="status" lang="${uiLang()}">${ic(CLAIM[cl.status].icon)}${t(CLAIM[cl.status].label)}</span></span>`;
    const cut = cl.text.indexOf(' ');
    const head = cut < 0 ? draftText(cl.text, cites) : esc(cl.text.slice(0, cut));
    const tail = cut < 0 ? '' : draftText(cl.text.slice(cut), cites);
    return `<span class="claim st-${cl.status}"><span class="nowrap">${mark}${head}</span>${tail}</span>`;
  };
  function projectsList() {
    // The same grouped, inset list as Today and Library, so the list-detail screens line up.
    return `<div class="group"><ul class="list">${S.data.projects.map((p) => `<li><button class="li three sl ${wide() && S.route.projectId === p.id ? 'sel' : ''}" data-act="open-project" data-project="${p.id}">
      <span class="lead">${ic('description')}</span><span class="body"><span class="hd">${en(p.name)}</span>
      <span class="sp"><span class="nowrap">${esc(COURSE(p.courseId).code)}</span>${SEP}${t('proj.due', { date: fmtDate(p.due) })}${SEP}${t('proj.countMembers', { n: p.members.length })}${SEP}${t('proj.countOpen', { n: p.questions.filter((q) => q.status !== 'resolved').length })}</span></span></button></li>`).join('')}</ul></div>
      <p class="t-bm muted pad foot">${t('proj.optional')}</p>`;
  }
  function projects() {
    if (wide()) {
      S.route.projectId = S.route.projectId || 'pr1'; // its row is selected on first load (SP-6)
      const p = S.data.projects.find((x) => x.id === S.route.projectId);
      return shell(`${topbar({ title: t('nav.projects'), actions: settingsBtn() })}<div class="panes"><div class="listpane"><div class="scroll">${projectsList()}</div></div>
        <div class="detailpane">${projectBody(p, true)}</div></div>`);
    }
    return shell(`${topbar({ title: t('nav.projects'), actions: settingsBtn() })}<div class="scroll">${projectsList()}</div>`);
  }
  function projectScreen() {
    const p = S.data.projects.find((x) => x.id === S.route.projectId);
    return shell(`${topbar({ title: shortName(p.name), back: true, wrap: compact(), actions: `<button class="ib sl" data-act="snack" data-msg="snack.export" aria-label="${t('proj.export')}">${ic('ios_share')}</button>` })}${projectBody(p, false)}`);
  }
  function projectBody(p, inPane) {
    const tab = S.route.tab || (compact() ? 'board' : 'draft');
    let c = '';
    if (tab === 'draft') {
      const checked = !!S.ui.claimsChecked;
      const all = p.draft.flatMap((d) => d.claims);
      const count = (st) => all.filter((x) => x.status === st).length;
      // Claim-status labels are UI chips in the UI face, not words in the serif prose (TY-11).
      // Each marker pops in on the first check and pulses when its status changes, and stays on
      // the line of its sentence's first word (claimSpan). Each "Needs evidence" row is keyed,
      // so a claim that leaves the list collapses in place.
      c = `<div class="pad projdraft">
        <div class="exits"><button class="btn filled sl primary-action" data-act="claim-check" data-project="${p.id}">${ic('fact_check')}${t('proj.runCheck')}</button>
        <span class="t-bs muted" ${checked ? `data-mk="claimsum" data-mv="${count('supported')}-${count('partly')}-${count('none')}-${count('own')}"` : ''}>${checked ? `${t('proj.sumSupported', { n: count('supported') })}${SEP}${t('proj.sumPartly', { n: count('partly') })}${SEP}${t('proj.sumNone', { n: count('none') })}${count('own') ? `${SEP}${t('proj.sumOwn', { n: count('own') })}` : ''}` : t('proj.checkNote')}</span></div>
        <div class="draft">${p.draft.map((d) => `<h3>${en(d.section)}</h3><p${enAttr(d.claims.map((cl) => cl.text).join(' '))}>${d.claims.map((cl, k) => claimSpan(d, cl, k, checked)).join(' ')}</p>`).join('')}</div>
        ${checked ? `<section class="subsec" data-mk="claims:${p.id}" data-m="reveal"><h3 class="tb-h lg" id="needs-evidence" tabindex="-1">${t('proj.needs')}</h3><div class="claimres">${p.draft.flatMap((d) => d.claims.map((cl, i) => ({ d, cl, i }))).filter(({ cl }) => cl.status === 'none' || cl.status === 'partly').map(({ d, cl, i }) => `
          <div class="cr" data-mk="cr:${d.id}:${i}" data-m="reveal"><span class="st" data-mk="crst:${d.id}:${i}" data-mv="${cl.status}">${ic(CLAIM[cl.status].icon)}${t(CLAIM[cl.status].label)}</span><span class="tx">${en(cl.text)}</span>
          ${cl.evidence.length ? sourceRows(cl.evidence) : ''}
          <div class="exits">
            <button class="btn tonal sl" data-act="claim-question" data-d="${d.id}" data-i="${i}">${ic('add_task')}${t('proj.createQ')}</button>
            <button class="btn text sl" data-act="claim-search" data-d="${d.id}" data-i="${i}">${ic('travel_explore')}${t('proj.searchAll')}</button>
            <button class="btn text sl" data-act="claim-own" data-d="${d.id}" data-i="${i}">${ic('person')}${t('proj.markOwn')}</button></div>
          </div>`).join('') || `<p class="t-bm muted">${t('proj.allDone')}</p>`}</div></section>` : ''}</div>`;
    } else if (tab === 'board') {
      // A new question (from the claim check) slides in; a resolved one pulses its status icon.
      // A question made by the claim check is stored as a key and the claim (q.claim), so it
      // follows the UI language; the others are the group's own words.
      c = `<ul class="list">${p.questions.map((q) => `<li class="li three" data-mk="q:${q.id}" data-m="up"><span class="lead" data-mk="qst:${q.id}" data-mv="${q.status}">${ic(BOARD[q.status].icon)}</span><span class="body"><span class="hd">${q.claim ? t('proj.findEvidence', { q: quote(en(q.claim)) }) : en(q.text)}</span>
        <span class="sp">${t(BOARD[q.status].label)}${SEP}${esc(owner(q.owner))}${q.fromClaim ? SEP + t('proj.fromCheck') : ''}</span>
        ${q.evidence ? `<span class="evid">${chips(q.evidence)} <span class="t-bs muted">${esc(anchorLabel(q.evidence[0]))}</span></span>` : ''}
        ${q.status !== 'resolved' ? `<span><button class="btn text sl flushl" data-act="resolve" data-q="${q.id}">${ic('link')}${t('proj.resolve')}</button></span>` : ''}</span></li>`).join('')}</ul>
        <div class="pad foot"><button class="btn outlined sl" data-act="snack" data-msg="snack.paste">${ic('content_paste')}${t('proj.paste')}</button></div>`;
    } else {
      c = `<ul class="list">${p.members.map((m) => `<li class="li two"><span class="lead">${ic('account_circle')}</span><span class="body"><span class="hd">${esc(owner(m.name))}</span><span class="sp">${m.id === 'me' ? t('proj.sharingOff') : t('proj.notShared')}</span></span></li>`).join('')}</ul>
        <p class="t-bm muted pad foot">${t('proj.whoCan')}</p>`;
    }
    // Keyed by project and tab: switching either fades the content through.
    return `${tabBar('proj', [['draft', t('proj.draft')], ['board', t('proj.board')], ['members', t('proj.members')]], tab, 'proj-tab', t('proj.tabs'))}<div class="scroll" data-keep-scroll="proj:${p.id}:${tab}"><div data-mk="proj:${p.id}:${tab}" data-m="through">${c}</div></div>`;
  }

  // =====================================================================
  // SETTINGS, FONT TEST
  // =====================================================================
  const defaultUrl = (style) => `https://opencode.ai/inference/go/${style === 'anthropic' ? 'anthropic' : 'openai'}/v1`;
  const provider = () => (S.data.provider = Object.assign({ name: 'OpenCode Go', style: 'openai-chat', url: '', headers: 'x-opencode-session: (new id per conversation)' }, S.data.provider || {}));
  function settingsScreen() {
    // Provider settings are kept (S.data.provider) as they are typed; the key is not stored
    // by the prototype. The base URL follows the API style until the student edits it.
    const pv = provider();
    const style = pv.style;
    // One centred column on tablets (SP-9); groups are block flow, spaced by their own rules.
    return shell(`${topbar({ title: t('set.title'), back: true })}<div class="scroll"><div class="col-m settings">
      <h2 class="subhead">${t('set.reading')}</h2>
      <button class="setrow sl" data-act="reading-settings">${ic('format_size')}<span class="body"><span class="t-bl">${t('set.pageFonts')}</span><span class="t-bm muted">${esc(S.reading.fontLatin)}${SEP}${esc(S.reading.fontCjk)}${SEP}${t('set.textSize', { n: S.reading.size })}</span></span></button>
      <button class="setrow sl" data-act="go" data-to="fonttest">${ic('timer')}<span class="body"><span class="t-bl">${t('set.compare')}</span><span class="t-bm muted">${t('set.compareSub')}</span></span></button>
      <h2 class="subhead">${t('set.colors')}</h2>
      <div class="optrow"><div class="cg" role="group" aria-label="${t('set.colors')}">${[['device', 'set.followDevice'], ['neutral', 'set.neutral']].map(([id, l]) => { const on = (id === 'neutral') === (S.seed === 'off'); return cbtn(on, `data-act="app-colors" data-v="${id}"`, t(l), true, `appc:${id}`); }).join('')}</div></div>
      <p class="t-bm muted pad">${t('set.colorsNote')}</p>
      <h2 class="subhead">${t('set.provider')}</h2>
      <div class="pad">
        <div class="tf"><label for="pn">${t('set.name')}</label><input id="pn" data-input="prov" data-k="name" value="${esc(pv.name)}"></div>
        <div class="fieldgroup"><span class="fieldlabel" id="api-l">${t('set.apiStyle')}</span><div class="cg full" role="group" aria-labelledby="api-l">${[['openai-chat', 'Chat'], ['openai-resp', 'Responses'], ['anthropic', 'Anthropic']].map(([k, l]) => cbtn(style === k, `data-act="api-style" data-v="${k}" title="${k === 'anthropic' ? 'Anthropic Messages API' : k === 'openai-chat' ? 'OpenAI Chat Completions' : 'OpenAI Responses API'}"`, l, true, `api:${k}`)).join('')}</div></div>
        <div class="tf"><label for="pu">${t('set.baseUrl')}</label><textarea id="pu" class="grow1" rows="1" inputmode="url" autocapitalize="off" spellcheck="false" data-input="prov" data-k="url">${esc(pv.url || defaultUrl(style))}</textarea></div>
        <div class="tf"><label for="ph">${t('set.headers')}</label><textarea id="ph" class="grow1" rows="1" autocapitalize="off" spellcheck="false" data-input="prov" data-k="headers">${esc(pv.headers)}</textarea></div>
        <div class="tf"><label for="pk">${t('set.key')}</label><input id="pk" type="password" data-input="form" data-k="set:pk" value="${esc(F('set:pk'))}" autocomplete="off" aria-describedby="pk-sup"><div class="support" id="pk-sup">${t('set.keyNote')}</div></div>
        <div class="exits"><button class="btn tonal sl" data-act="snack" data-msg="snack.testConn">${ic('network_check')}${t('set.test')}</button></div>
      </div>
      ${[['set.fast', 'set.fastSub'], ['set.strong', 'set.strongSub']].map(([k, d]) => `<button class="setrow sl" data-act="snack" data-msg="snack.models">${ic('neurology')}<span class="body"><span class="t-bl">${t(k)}</span><span class="t-bm muted">${t(d)}</span></span><span class="t-bm muted">${t('set.notSet')}</span></button>`).join('')}
      <h2 class="subhead">${t('set.privacy')}</h2>
      <p class="t-bm pad">${t('set.privacyText')}</p>
      ${S.data.courses.map((c) => `<label class="setrow"><span class="body"><span class="t-bl">${en(c.name)}</span><span class="t-bm muted">${t('set.neverSend')}</span></span><input type="checkbox" class="sw" data-change="never-send" data-course="${c.id}" ${c.neverSend ? 'checked' : ''}></label>`).join('')}
      <h2 class="subhead">${t('set.data')}</h2>
      <button class="setrow sl" data-act="export-sessions">${ic('download')}<span class="body"><span class="t-bl">${t('set.export')}</span><span class="t-bm muted">${t('set.exportSub')}</span></span></button>
      <button class="setrow sl" data-act="reset">${ic('restart_alt')}<span class="body"><span class="t-bl">${t('set.reset')}</span><span class="t-bm muted">${t('set.resetSub')}</span></span></button>
      </div></div>`, { nav: false });
  }

  // "Compare two fonts" (research 02, item 3): one font against another, 4 pairs in the
  // order A B B A A B B A, passages rotated between runs, one question after each.
  // A switch is suggested only if the other font wins at least 3 of 4 pairs with no
  // fewer correct answers. Latin script only until it is tested with Chinese readers.
  const FT_PASSAGES = [
    { text: 'Many public libraries now lend more than books. They lend laptops, cameras and even tools, because a drill used twice a year is cheaper to share than to own. Borrowers sign a short form, keep the item for a week and bring it back to the same desk. Staff check each item before it goes out again, and broken items are repaired from a small yearly budget.', q: 'How long do borrowers usually keep an item?', a: ['A week', 'A month'], right: 0 },
    { text: 'Bridges grow slightly longer on hot days and shorter on cold nights. Engineers leave small gaps, called expansion joints, so the deck can move without cracking. You can often feel one as a light bump when a car crosses. Without the gaps, the forces would build up in the concrete and steel, and over many seasons the structure could bend at its weakest point.', q: 'Why do bridges have expansion joints?', a: ['So rain can drain away', 'So the deck can move as the temperature changes'], right: 1 },
    { text: 'Honeybees find flowers by color and by smell, and they also remember where good flowers grow. A bee that finds a rich patch returns to the hive and dances to show the others where it is. The angle of the dance points toward the patch relative to the sun, and the length of the dance tells the other bees how far they will have to fly.', q: 'What does the length of the dance tell other bees?', a: ['How far to fly', 'Which color to look for'], right: 0 },
    { text: 'Night trains are returning to several European routes. A traveller boards in the evening, sleeps in a narrow bunk and wakes up in another country, which saves both a hotel night and an early flight. Operators say the trains fill fastest on Friday nights and before school holidays. The main limits are old carriages and the high price of track access in some countries.', q: 'When do the trains fill fastest?', a: ['On Monday mornings', 'On Friday nights and before school holidays'], right: 1 },
    { text: 'Rice terraces are cut into steep hillsides so that water can be held on level steps. Water enters at the top and flows slowly down from one step to the next, carrying nutrients with it. The walls of each step must be repaired every year, often by the whole village working together. Where people leave the villages, the walls collapse and the soil washes away.', q: 'What happens when the walls are not repaired?', a: ['The soil washes away', 'The rice grows faster'], right: 0 },
    { text: 'Some cities paint roofs white to keep buildings cool. A white surface reflects most of the sunlight that would otherwise heat the roof, so the rooms below need less air conditioning. Studies in hot cities found the top floor a few degrees cooler. In cold places the effect can work against people, because the roof also gains less heat from the sun in winter.', q: 'Why can white roofs be a problem in cold places?', a: ['They need more paint', 'They gain less heat in winter'], right: 1 },
    { text: 'Before clocks were common, many towns set their time by the sun, so noon came a few minutes later in a town to the west. Railways made this confusing, because a timetable had to list a different local time at each station. Time zones solved the problem by giving whole regions the same clock time, even though the sun is not exactly overhead at noon everywhere.', q: 'What problem did time zones solve?', a: ['A different local time at each station', 'Trains running too fast'], right: 0 },
    { text: 'Octopuses can change the color and texture of their skin in less than a second. Special cells near the surface hold pigment, and small muscles stretch or squeeze them to show more or less color. An octopus uses this to hide from predators and to surprise its prey. Most octopuses are thought to be color-blind, so how they match colors so well is still being studied.', q: 'What is still being studied?', a: ['How fast octopuses swim', 'How they match colors'], right: 1 },
  ];
  const FT_ORDER = ['A', 'B', 'B', 'A', 'A', 'B', 'B', 'A'];
  function ftResult(st) {
    const pairs = [0, 1, 2, 3].map((k) => {
      const two = st.res.slice(k * 2, k * 2 + 2);
      const a = two.find((r) => r.slot === 'A'), b = two.find((r) => r.slot === 'B');
      return { a: a.wpm, b: b.wpm, bWins: b.wpm > a.wpm };
    });
    const wins = pairs.filter((p) => p.bWins).length;
    const ok = (slot) => st.res.filter((r) => r.slot === slot && r.correct).length;
    const med = (slot) => { const v = st.res.filter((r) => r.slot === slot).map((r) => r.wpm).sort((x, y) => x - y); return Math.round((v[1] + v[2]) / 2); };
    // Faster than 600 words per minute is skimming, not reading: such a run suggests nothing.
    const skimmed = st.res.some((r) => r.wpm > 600);
    return { pairs, wins, skimmed, okA: ok('A'), okB: ok('B'), medA: med('A'), medB: med('B'), suggest: !skimmed && wins >= 3 && ok('B') >= ok('A') };
  }
  function fontTest() {
    const st = S.ui.ft || { i: -1, res: [] };
    const A = S.reading.fontLatin;
    const B = st.other || Object.keys(FONT_LATIN).find((f) => f !== A);
    let body;
    // Font-family values are the specimens being compared, so they stay inline (escaped, TY-1).
    // The passages, questions and answers are English test material (the comparison is for
    // Latin script only), so they stay in English, marked lang="en", in either UI language.
    const fontSpan = (f) => `<span style="font-family:${esc(FONT_LATIN[f])}">${esc(f)}</span>`;
    if (st.i === -1) {
      body = `<p class="t-bl">${t('ft.intro')}</p>
        <h2 class="tb-h">${t('ft.with', { font: esc(A) })}</h2>
        <div class="optrow" role="group" aria-label="${t('ft.other')}">${Object.keys(FONT_LATIN).filter((f) => f !== A).map((f) => `<button class="fontbtn sl ${B === f ? 'on' : ''}" data-act="ft-other" data-f="${esc(f)}" aria-pressed="${B === f}" style="font-family:${esc(FONT_LATIN[f])}">${esc(f)}</button>`).join('')}</div>
        <p class="t-bm muted">${t('ft.rule')}</p>
        <div class="exits"><button class="btn filled sl primary-action" data-act="ft-start">${ic('play_arrow')}${t('common.start')}</button></div>`;
    } else if (st.i < FT_PASSAGES.length) {
      const p = FT_PASSAGES[(st.i + st.rot) % FT_PASSAGES.length];
      const f = FT_ORDER[st.i] === 'A' ? A : B;
      const step = `<p class="t-lm muted ft-step">${t('ft.passage', { i: st.i + 1, total: FT_PASSAGES.length })}</p>`;
      if (!st.answering) {
        body = `${step}<p class="ft-pass" lang="en" style="font-family:${esc(FONT_LATIN[f])}">${esc(p.text)}</p>
          <div class="exits"><button class="btn filled sl primary-action" data-act="ft-done">${t('ft.done')}</button></div>`;
      } else {
        body = `${step}<p class="t-tl" lang="en">${esc(p.q)}</p><div class="mc" lang="en">${p.a.map((a, j) => `<button class="opt sl" data-act="ft-answer" data-j="${j}">${ic('radio_button_unchecked')}<span>${esc(a)}</span></button>`).join('')}</div>`;
      }
    } else {
      const r = ftResult(st);
      const winner = r.suggest ? B : A;
      if (r.skimmed) body = `<p class="t-tl">${t('ft.again')}</p><p class="t-bm">${t('ft.skimmed')}</p><div class="exits"><button class="btn filled sl primary-action" data-act="ft-start">${ic('replay')}${t('ft.startAgain')}</button><button class="btn text sl" data-act="back">${t('ft.keep', { f: esc(A) })}</button></div>`;
      else
      body = `<p class="t-tl">${r.suggest ? t('ft.suggest', { f: fontSpan(B) }) : t('ft.noDiff', { f: fontSpan(A) })}</p>
        <table class="steps prose ft-table"><thead><tr><th>${t('ft.round')}</th><th style="font-family:${esc(FONT_LATIN[A])}">${esc(A)}</th><th style="font-family:${esc(FONT_LATIN[B])}">${esc(B)}</th></tr></thead><tbody>
        ${r.pairs.map((p, k) => `<tr><td>${k + 1}</td><td>${t('ft.wpm', { n: p.a })}</td><td>${t('ft.wpm', { n: p.b })}${p.bWins ? SEP + t('ft.faster') : ''}</td></tr>`).join('')}
        <tr><td>${t('ft.correct')}</td><td>${t('ft.ofFour', { n: r.okA })}</td><td>${t('ft.ofFour', { n: r.okB })}</td></tr></tbody></table>
        <p class="t-bm muted">${t('ft.summary', { f: esc(B), n: r.wins })}</p>
        <div class="exits">${r.suggest ? `<button class="btn filled sl primary-action" data-act="ft-use" data-f="${esc(B)}">${ic('check')}${t('ft.use', { f: esc(B) })}</button><button class="btn text sl" data-act="back">${t('ft.keep', { f: esc(A) })}</button>` : `<button class="btn filled sl primary-action" data-act="back">${ic('check')}${t('ft.keep', { f: esc(winner) })}</button>`}</div>`;
    }
    // Each step (intro, passage, question, result) is keyed, so moving on fades it through.
    return shell(`${topbar({ title: t('set.compare'), back: true })}<div class="scroll"><div class="block col-m narrow top" data-mk="ft:${st.i}:${st.answering ? 'q' : 'p'}" data-m="through">${body}</div></div>`, { nav: false });
  }

  // =====================================================================
  // ROUTER, OVERLAY, AFTER
  // =====================================================================
  const ROUTES = { today, card: cardScreen, teachback: teachbackScreen, library, reader, ask: askScreen, progress: progressScreen, projects, project: projectScreen, settings: settingsScreen, fonttest: fontTest };

  function render(state) {
    S = state;
    // Wide layouts show a card inside Today's list-detail, and a project inside Projects.
    if (wide() && S.route.name === 'card' && (S.route.from || 'today') === 'today') S.route = { name: 'today', cardId: S.route.cardId };
    if (wide() && S.route.name === 'project') S.route = { name: 'projects', projectId: S.route.projectId, tab: S.route.tab };
    if (S.root) {
      S.root.style.setProperty('--title-font', FONT_LATIN[S.reading.fontLatin]);
      // The student's own prose outside the reader (project draft) follows the reading font and size (TY-M3).
      S.root.style.setProperty('--rs-font-latin', FONT_LATIN[S.reading.fontLatin]);
      S.root.style.setProperty('--rs-size', S.reading.size + 'px');
      S.root.style.setProperty('--pane2-w', (PANE2_W[S.wc] || 400) + 'px');
    }
    return (ROUTES[S.route.name] || today)();
  }

  // Results that are decisions, not reading aids: modal, with a scrim (OV-11, MF-6).
  const MODAL = ['override', 'capture-menu'];
  const OWN_ACTIONS = ['override']; // these views carry their own Cancel / confirm row
  // Forms and long results open at a taller partial height (OV-13)
  const TALL = ['confused', 'ask', 'addterm', 'note', 'calc', 'reading', 'override', 'glossary', 'notes', 'capture-menu'];
  const inReaderPane = () => wide() && S.route.name === 'reader' && S.ui.result && !['reading', ...MODAL].includes(S.ui.result.kind);
  const RESULT_LABEL = { override: 'card.changeState', 'capture-menu': 'nav.capture', reading: 'reader.settings', note: 'res.note', addterm: 'res.addTerm' };
  function overlay(state) {
    S = state;
    let h = '';
    const u = S.ui;
    if (u.result && !inReaderPane()) {
      const r = u.result;
      const label = t(RESULT_LABEL[r.kind] || 'common.result');
      // Motion keys: one sheet, one dialog and their scrims at a time; the body is keyed by
      // what it shows, so a different result in an open sheet fades through.
      if (wide() && S.route.name !== 'reader' || (wide() && MODAL.includes(r.kind))) {
        h += `<div class="scrim" data-act="close" data-mk="scrim" data-m="scrim"></div><section class="dialog" role="dialog" aria-modal="true" aria-label="${esc(label)}" data-mk="dialog" data-m="dialog" data-keep-scroll="dialog:${esc(r.kind)}">${resultView(r)}${OWN_ACTIONS.includes(r.kind) ? '' : `<div class="acts"><button class="btn text sl" data-act="close">${t('common.close')}</button></div>`}</section>`;
      } else {
        // Standard bottom sheet: no scrim, partial height first, the source quote pinned on top.
        // Decisions open as modal sheets: a scrim, and taps outside only dismiss.
        const modal = MODAL.includes(r.kind);
        const quote = r.text || (r.pid && P(r.pid) ? P(r.pid).text : '');
        const view = resultView(r);
        // Without a quote, the result's title moves into the header row, so no empty 56 dp
        // row sits above it (SP-5). CSS hides the original h3 only on .titled sheets.
        const title = !quote && (view.match(/^<div class="result[^"]*"><h3>([\s\S]*?)<\/h3>/) || [])[1];
        const cls = ['sheet', 'std', modal && 'modal', TALL.includes(r.kind) && 'tall', u.sheetFull && 'fullh', title && 'titled'].filter(Boolean).join(' ');
        const id = `${esc(r.kind)}:${esc(r.pid || r.cardId || '')}`;
        h += `${modal ? '<div class="scrim" data-act="close" data-mk="scrim" data-m="scrim"></div>' : ''}<section class="${cls}" role="dialog" ${modal ? 'aria-modal="true"' : ''} aria-label="${esc(label)}" data-mk="sheet" data-m="sheet">
          <button class="handle" data-act="sheet-size" aria-label="${t(u.sheetFull ? 'sheet.shrink' : 'sheet.expand')}"></button>
          <div class="shead">${quote ? `<button class="squote" data-act="open-anchor" data-p="${esc(r.pid)}"><span class="sqt" lang="${/[\u3400-\u9fff]/.test(quote) ? 'zh' : 'en'}">${esc(quote)}</span></button>` : `<h2 class="stitle">${title || ''}</h2>`}
          <button class="ib sl" data-act="close" aria-label="${t('common.close')}">${ic('close')}</button></div>
          <div class="sbody" data-keep-scroll="sheet:${id}" data-mk="sbody:${id}" data-m="through">${view}</div></section>`;
      }
    }
    // The selection's overflow menu replaces its toolbar, as Android's text toolbar does (OV-8).
    if (u.sel && !(u.menu && u.menu.pid)) h += selToolbar(u.sel);
    if (u.menu) h += menu(u.menu);
    // AI details stack above whatever result is open, so closing them returns to it (OV-12).
    if (u.dialog) {
      // One action row (OV-18): Regenerate and Close together, at the end.
      h += `<div class="scrim dlg" data-act="close-dialog" data-mk="scrim2" data-m="scrim"></div><section class="dialog stacked" role="dialog" aria-modal="true" aria-label="${esc(u.dialog.role ? t(u.dialog.role) : t('common.details'))}" data-mk="dialog2" data-m="dialog">${resultView(u.dialog)}
        <div class="acts"><button class="btn text sl" data-act="snack" data-msg="snack.regenerate">${ic('refresh')}${t('res.regenerate')}</button><button class="btn text sl" data-act="close-dialog">${t('common.close')}</button></div></section>`;
    }
    return h;
  }
  // The snackbar renders into #snackhost on its own (app.js), never with the overlay.
  // Keyed by snack id: a new message replaces the old one with an exit and an entrance.
  // s.text is an i18n key (with s.params), a state-change result ({ why, reason }), or
  // plain text; it is worded at render time, so a language switch rewords an open snack.
  const snackText = (s) => (s.text && typeof s.text === 'object' ? whyText(s.text) : I18n.has(s.text) ? t(s.text, s.params || {}) : String(s.text || ''));
  const snack = (s) => `<div class="snack" role="status" data-mk="snack:${s.id}" data-m="snack"><span class="stx">${esc(snackText(s))}</span><button class="btn text sl" data-act="close-snack">${t('common.ok')}</button></div>`;

  // Platform text-selection toolbar with the study actions first (research 08, section 5).
  // The template only estimates the position; place() measures the rendered bar and puts it
  // beside the selection inside the reading area (OV-9). It pops from the side that faces
  // the selection and glides when the selection moves.
  function selToolbar(sel) {
    const x = Math.max(8, Math.min(sel.x - 160, S.size.w - 8 - 320));
    const above = sel.y - 56 >= 104;
    const y = above ? sel.y - 56 : sel.y2 + 8;
    return `<div class="seltb" role="toolbar" aria-label="${t('sel.toolbar')}" style="left:${Math.round(x)}px;top:${Math.round(y)}px" data-mk="seltb" data-m="pop" data-origin="${above ? 'bottom center' : 'top center'}" data-morph="seltb">
      <button class="fa sl" data-act="sel-confused">${t('action.dontGet')}</button>
      <button class="fa sl" data-act="sel-translate">${t('sel.translate')}</button>
      <button class="fa sl" data-act="sel-explain">${t('sel.explain')}</button>
      <button class="ib sl" data-act="sel-more" aria-label="${t('sel.more')}">${ic('more_vert')}</button></div>`;
  }
  function menuItems(m) {
    const p = m.pid && P(m.pid);
    return m.kind === 'reader'
      ? [['related', 'link', t('res.related')], ['notes', 'sticky_note_2', t('res.notes')], ['find', 'search', t('menu.find')]]
      : [['addterm', 'playlist_add', t('res.addTerm')], ['breakdown', 'segment', t('menu.breakdown')], ['ask', 'help_center', t('menu.ask')],
        ...(p && p.formula ? [['calc', 'calculate', t('res.calc')]] : []),
        ['hl-y', 'ink_highlighter', t('menu.highlight', { m: S.data.highlighterMeaning.y })], ['note', 'sticky_note_2', t('menu.addNote')], ['related', 'link', t('res.related')], ['copy', 'content_copy', t('menu.copy')]];
  }
  // Overflow menus. The reader menu opens upward from its ⋮; the selection menu takes the
  // toolbar's place and grows away from the selection (OV-8). place() sets the final spot.
  function menu(m) {
    const items = menuItems(m);
    const a = m.anchor || { x: 8, y: 104, r: 216, b: 152 };
    const H = items.length * 48 + 8;
    const up = m.kind === 'reader' || m.dir === 'up';
    const y = m.kind === 'reader' ? a.y - 8 - H : up ? a.b - H : a.y;
    const x = Math.max(8, Math.min(a.r - 200, S.size.w - 208));
    return `<div class="menu" role="menu" aria-label="${t(m.kind === 'reader' ? 'menu.reader' : 'sel.menu')}" style="left:${Math.round(x)}px;top:${Math.round(Math.max(8, y))}px" data-mk="menu:${m.kind || 'sel'}" data-m="menu" data-origin="${up ? 'bottom right' : 'top right'}">${items.map(([k, i, l]) => `<button class="mi sl" role="menuitem" data-act="mi" data-k="${k}">${ic(i)}${esc(l)}</button>`).join('')}</div>`;
  }

  // ---------- overlay geometry ----------
  // Rects relative to #screen in unscaled px (the device frame is scaled to fit the window).
  function box(el, root = S.root) {
    const sr = root.getBoundingClientRect(), k = sr.width / root.offsetWidth || 1, r = el.getBoundingClientRect();
    const x = (r.left - sr.left) / k, y = (r.top - sr.top) / k;
    return { x, y, r: (r.right - sr.left) / k, b: (r.bottom - sr.top) / k, w: r.width / k, h: r.height / k };
  }
  // Layout top of an element (offsets ignore transforms, so a sheet still sliding in or a
  // toolbar half way out is measured where it rests).
  function layoutTop(el, root) {
    let y = 0, e = el;
    while (e && e !== root) { y += e.offsetTop; e = e.offsetParent; }
    return e === root ? y : box(el, root).y;
  }
  // The part of the reading surface free for floating text controls: #rs minus the reader
  // toolbar (when shown) and an open bottom sheet, with an 8 dp margin on every side.
  function readArea(root) {
    const rs = root.querySelector('#rs');
    if (!rs) return null;
    const A = box(rs, root);
    let lim = A.b;
    const rb = root.querySelector('#appbody .readerbar');
    if (rb && !rb.classList.contains('away') && rb.offsetHeight) lim = Math.min(lim, layoutTop(rb, root));
    const sh = root.querySelector('#overlay .sheet');
    if (sh && sh.offsetHeight) lim = Math.min(lim, layoutTop(sh, root));
    return { x: A.x + 8, y: A.y + 8, r: A.r - 8, b: lim - 8 };
  }
  // The live selection rect, while the browser still holds the selection inside the text.
  function liveSelRect(root) {
    const s = window.getSelection();
    if (!s || !s.rangeCount || s.isCollapsed) return null;
    const rs = root.querySelector('#rs');
    if (!rs || !rs.contains(s.anchorNode)) return null;
    const r = s.getRangeAt(0).getBoundingClientRect();
    if (!r.width && !r.height) return null;
    const sr = root.getBoundingClientRect(), k = sr.width / root.offsetWidth || 1;
    return { x: (r.left + r.width / 2 - sr.left) / k, y: (r.top - sr.top) / k, y2: (r.bottom - sr.top) / k };
  }
  let rsScrolling = 0; // timer id while the text scrolls: the toolbar stays hidden (OV-M1)
  // Second pass after every render: measure the rendered toolbar and menu and place them.
  function place(state, root) {
    S = state;
    root = root || S.root;
    if (!root) return;
    try {
      // A standard sheet whose content would fit at the taller partial height opens at that
      // height, so its last action never rests half under the gesture bar. The max-height
      // transition is finished at once: this is the sheet's first size, not a resize.
      const sh = root.querySelector('#overlay .sheet.std:not(.tall):not(.fullh)');
      const sb = sh && sh.querySelector('.sbody');
      if (sb && sb.scrollHeight > sb.clientHeight + 1 && sh.offsetHeight + sb.scrollHeight - sb.clientHeight <= root.clientHeight * 0.66) {
        sh.classList.add('tall');
        sh.getAnimations().forEach((an) => { if (an.transitionProperty === 'max-height') an.finish(); });
      }
      const A = readArea(root);
      const tb = root.querySelector('#overlay .seltb');
      if (tb && S.ui.sel && A) {
        const live = liveSelRect(root);
        if (live) Object.assign(S.ui.sel, live);
        const sel = S.ui.sel, W = tb.offsetWidth, H = tb.offsetHeight, G = 8;
        // The selection has scrolled out of the free area: keep the bar hidden until it is back.
        const out = sel.y2 < A.y || sel.y > A.b;
        const x = W > A.r - A.x ? Math.max(8, Math.min(sel.x - W / 2, S.size.w - 8 - W)) : Math.max(A.x, Math.min(sel.x - W / 2, A.r - W));
        const above = sel.y - G - H >= A.y;
        const y = above ? sel.y - G - H : Math.max(A.y, Math.min(sel.y2 + G, A.b - H));
        tb.style.left = Math.round(x) + 'px';
        tb.style.top = Math.round(y) + 'px';
        tb.dataset.origin = above ? 'bottom center' : 'top center';
        tb.classList.toggle('away', out || !!rsScrolling);
      }
      const mn = root.querySelector('#overlay .menu');
      const m = S.ui.menu;
      if (mn && m) {
        const R = A || { x: 8, y: 8, r: S.size.w - 8, b: S.size.h - 8 };
        mn.style.maxHeight = '';
        const W = mn.offsetWidth, H = mn.scrollHeight + (mn.offsetHeight - mn.clientHeight);
        let a, up;
        if (m.kind === 'reader') {
          // 8 dp above the reader toolbar (not just its ⋮), right edges aligned with the ⋮ (SP-19).
          const btn = root.querySelector('#appbody .readerbar [data-act="reader-more"]');
          const bar = btn && btn.closest('.readerbar');
          a = btn ? box(btn, root) : m.anchor;
          const bot = Math.min(a.y, bar ? layoutTop(bar, root) : a.y) - 8;
          up = true;
          const h = Math.min(H, bot - R.y);
          mn.style.top = Math.round(bot - h) + 'px';
          if (h < H) mn.style.maxHeight = Math.round(h) + 'px';
        } else {
          // In place of the toolbar: grows up from the toolbar's bottom edge when the bar sat
          // above the selection, down from its top edge when it sat below. If it does not fit
          // on that side it flips to the other; if it fits on neither, it covers the selection
          // rather than hide items behind an inner scroll (every item stays visible).
          a = m.anchor;
          const sel = S.ui.sel || { y: a.b + 8, y2: a.b + 8 };
          // Clamped to the free area, so the menu never covers the reader toolbar or a sheet.
          const upBot = Math.min(R.b, m.dir === 'up' ? a.b : sel.y - 8), downTop = Math.max(R.y, m.dir === 'up' ? sel.y2 + 8 : a.y);
          const roomUp = upBot - R.y, roomDown = R.b - downTop;
          const pref = m.dir === 'up';
          const fits = (u) => H <= (u ? roomUp : roomDown);
          up = fits(pref) ? pref : fits(!pref) ? !pref : pref;
          const h = Math.max(48, Math.min(H, R.b - R.y));
          const top = up ? upBot - h : downTop;
          mn.style.top = Math.round(Math.max(R.y, Math.min(top, R.b - h))) + 'px';
          if (h < H) mn.style.maxHeight = Math.round(h) + 'px';
        }
        mn.style.left = Math.round(Math.max(R.x, Math.min(a.r - W, R.r - W))) + 'px';
        mn.dataset.origin = up ? 'bottom right' : 'top right';
      }
    } catch (e) { if (!place.warned) { place.warned = true; console.warn('place()', e); } }
  }

  function after(state, root) {
    S = state;
    S.root = root;
    const body = root.querySelector('#appbody');
    if (body) body.className = `appbody wc-${S.wc} ${compact() ? 'col' : ''}`;
    // Scrolls the app makes itself (a jump to a paragraph or page, the reading anchor put back)
    // re-sync the reader toolbar's scroll watch, so they never count as the student scrolling.
    const progScroll = (sc) => { if (sc && sc._rbSync) sc._rbSync(); };
    const scrollTo = (pid, flash) => requestAnimationFrame(() => {
      const el = root.querySelector(`#appbody .rs [data-pid="${pid}"]:not([data-zh])`);
      const sc = root.querySelector('#rs');
      if (!el || !sc) return;
      const sheetOpen = S.ui.result && !inReaderPane();
      sc.scrollTop += el.getBoundingClientRect().top - sc.getBoundingClientRect().top - (sheetOpen ? 16 : sc.clientHeight / 3);
      progScroll(sc);
      if (flash) { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1200); }
    });
    // A Capture menu taller than the room above the FAB scrolls, and opens at its end, so the
    // items nearest the FAB show (components.css .fabmenu).
    const fm = root.querySelector('#appbody .fabmenu');
    if (fm) fm.scrollTop = fm.scrollHeight;
    // While a bottom sheet is open, pad the text so even the last paragraph can sit above it.
    const rsEl = root.querySelector('#rs');
    if (rsEl) rsEl.style.paddingBottom = S.ui.result && !inReaderPane() ? Math.round(S.size.h * 0.5) + 'px' : '';
    // Original <-> Both: the paragraph the student was reading keeps its place on screen,
    // although translations are now inserted (or removed) above it.
    if (rsEl && S.ui.viewAnchor) {
      const { pid, off } = S.ui.viewAnchor; delete S.ui.viewAnchor;
      const p = rsEl.querySelector(`.para[data-pid="${CSS.escape(pid)}"]:not([data-zh])`);
      if (p) { const k = root.getBoundingClientRect().width / root.offsetWidth || 1; rsEl.scrollTop += (p.getBoundingClientRect().top - rsEl.getBoundingClientRect().top) / k - off; progScroll(rsEl); }
    }
    if (S.route.flash) { const pid = S.route.flash; delete S.route.flash; scrollTo(pid, true); }
    if (S.ui.scrollToPid) { const pid = S.ui.scrollToPid; delete S.ui.scrollToPid; scrollTo(pid, false); }
    if (S.route.page && S.route.name === 'reader') {
      const pg = S.route.page; delete S.route.page;
      requestAnimationFrame(() => {
        // By data-page, not by the divider's text, which is translated ("Page 113", "第 113 页").
        const div = root.querySelector(`.pg[data-page="${CSS.escape(String(pg))}"]`);
        if (div) { div.scrollIntoView({ block: 'start' }); progScroll(root.querySelector('#rs')); }
      });
    }
    // The top app bar takes the container colour once content scrolls under it (SP-23). Set
    // it now too: render() has already restored the scroll position of a re-rendered screen.
    root.querySelectorAll('#appbody .main').forEach((m) => {
      const bar = m.querySelector(':scope > .tab');
      const sc = m.querySelector('.scroll, .rs');
      if (!bar || !sc) return;
      const upd = () => bar.classList.toggle('scrolled', sc.scrollTop > 0);
      // A fresh bar takes its colour without the colour transition (it is not a change the
      // student made); later scrolls fade it as before.
      bar.classList.add('snap'); upd(); getComputedStyle(bar).backgroundColor; bar.classList.remove('snap');
      if (!sc.dataset.barWatch) { sc.dataset.barWatch = 1; sc.addEventListener('scroll', upd, { passive: true }); }
    });
    // The reader's floating toolbar steps aside while the student scrolls down through the
    // text and comes back on any scroll up or at the end (OV-17, M3 Expressive toolbar).
    // The state is kept in S.ui.rbAway, so a re-render draws the bar where it was (reader()).
    if (rsEl && !rsEl.dataset.rbWatch) {
      rsEl.dataset.rbWatch = 1; // after() also runs again for the same DOM (openResult)
      const rb = root.querySelector('#appbody .readerbar');
      let y = rsEl.scrollTop;
      rsEl._rbSync = () => { y = rsEl.scrollTop; };
      if (rb) rsEl.addEventListener('scroll', () => {
        const d = rsEl.scrollTop - y;
        y = rsEl.scrollTop;
        if (Math.abs(d) < 4) return;
        const atEnd = rsEl.scrollTop + rsEl.clientHeight >= rsEl.scrollHeight - 8;
        const away = d > 0 && !atEnd && !S.ui.sel && !S.ui.menu;
        if (rb.classList.contains('away') === away) return;
        rb.classList.toggle('away', away);
        S.ui.rbAway = away;
        App.placeSnack();
      }, { passive: true });
    }
    // Floating text controls do not stay over lines they no longer belong to (OV-M1): an
    // open menu closes as soon as the text scrolls; the selection toolbar hides while it
    // scrolls and comes back beside the selection when scrolling stops (Android's floating
    // action mode), or goes away if the selection is gone.
    if (rsEl && !rsEl.dataset.selWatch) {
      rsEl.dataset.selWatch = 1;
      rsEl.addEventListener('scroll', () => {
        if (!S.ui.sel && !S.ui.menu) return;
        clearTimeout(rsScrolling);
        rsScrolling = setTimeout(() => {
          rsScrolling = 0;
          if (!S.ui.sel) return;
          if (!liveSelRect(root)) { S.ui.sel = null; App.renderOverlay(); return; }
          place(S, root);
        }, 150);
        if (S.ui.menu) { S.ui.menu = null; App.renderOverlay(); }
        const tb = root.querySelector('#overlay .seltb');
        if (tb) tb.classList.add('away');
      }, { passive: true });
    }
    place(S, root);
  }

  // ---------- selection and paragraph taps ----------
  function onSelection(state, root, ev) {
    S = state;
    if (S.route.name !== 'reader') return;
    const t = ev && ev.target;
    if (t && t.closest && t.closest('.seltb, .menu, .sheet, .pane2, .tab, .readerbar, .scrim, .snack, .dialog, button, a')) return;
    const sel = window.getSelection();
    const sr = root.getBoundingClientRect();
    const k = sr.width / root.offsetWidth;
    const para = t && t.closest && t.closest('.rs [data-pid]');
    // A drag that starts in a paragraph may end in the margin: the selection names the paragraph.
    const an = sel && !sel.isCollapsed && sel.anchorNode;
    const selPara = para || (an && (an.nodeType === 1 ? an : an.parentElement).closest('.rs [data-pid]'));
    if (sel && !sel.isCollapsed && selPara && sel.toString().trim()) {
      const rr = sel.getRangeAt(0).getBoundingClientRect();
      const text = sel.toString().trim();
      S.ui.sel = { pid: selPara.dataset.pid, text, x: (rr.left + rr.width / 2 - sr.left) / k, y: (rr.top - sr.top) / k, y2: (rr.bottom - sr.top) / k };
      S.ui.menu = null; S.ui.focus = selPara.dataset.pid;
      App.log('select', { passage: selPara.dataset.pid, chars: text.length });
      App.renderOverlay();
      return;
    }
    // A tap that only dismisses a menu or the selection toolbar does nothing else (OV-14).
    if ((S.ui.sel || S.ui.menu) && (!sel || sel.isCollapsed)) { S.ui.sel = null; S.ui.menu = null; App.renderOverlay(); return; }
    if (para) {
      // A tap reveals or hides the translation under the paragraph; the original stays (research 08, LY-8).
      const pid = para.dataset.pid;
      S.ui.sel = null; S.ui.menu = null; S.ui.focus = pid;
      if (view() === 'both' && sideBySideFits()) { S.ui.pairSel = S.ui.pairSel === pid ? null : pid; App.render(); return; }
      if (view() === 'original') {
        const on = !(S.ui.revealed || {})[pid];
        S.ui.revealed = Object.assign({}, S.ui.revealed, { [pid]: on });
        App.log(on ? 'translation-shown' : 'translation-hidden', { passage: pid, via: 'tap' });
        App.render();
      }
      return;
    }
    if (S.ui.sel || S.ui.menu) { S.ui.sel = null; S.ui.menu = null; App.renderOverlay(); }
  }

  // ---------- actions ----------
  const openResult = (r) => {
    S.ui.result = r; S.ui.sel = null; S.ui.menu = null; S.ui.sheetFull = false; S.ui.dialog = null;
    clearResultForm();
    if (r.pid) S.ui.scrollToPid = r.pid;
    if (wide() && S.route.name === 'reader' && !['reading', ...MODAL].includes(r.kind)) { S.ui.pane = 'result'; App.render(); }
    else if (r.kind === 'confused') App.render(); // the new confusion marker shows in the text at once
    else { App.renderOverlay(); if (r.pid) after(S, S.root); }
  };
  // Re-render whatever shows the open result: the sheet or dialog, or the reader's pane.
  const rerenderResult = () => { if (S.ui.result && !inReaderPane()) App.renderOverlay(); else App.render(); };
  // A field that fails validation shows the message under itself and takes focus (FC-10),
  // instead of a snackbar that may cover the button the student just pressed.
  const fieldFail = (id, msg) => {
    S.ui.ferr = { [id]: msg };
    rerenderResult();
    const f = document.getElementById(id); if (f) f.focus();
  };
  const closeResult = () => { S.ui.result = null; S.ui.sheetFull = false; clearResultForm(); };
  const firstSentence = (pid) => { const f = P(pid).text.split(/(?<=\.)\s/)[0]; return quote(f.length > 90 ? f.slice(0, 88) + '…' : f); };
  const cardBase = (pid, text, note) => {
    const p = P(pid);
    return { id: 'c' + (S.data.cards.length + 1) + '-' + pid, courseId: SRC(p.sourceId).courseId, type: 'question', text, note: note || '', anchors: [pid], state: 'new', origin: 'student', edited: false, due: TODAY, ladderKey: S.data.ai.ladderByPassage[pid] || null, history: [] };
  };
  // "I don't get this": a confusion card, marked confused at once (T2).
  const newCardFromPassage = (pid, note) => {
    const { card } = Domain.transition(cardBase(pid, t('card.passageIDontGet', { q: firstSentence(pid) }), note), { type: 'mark-confused' }, TODAY);
    S.data.cards.push(card);
    App.log('card-created', { card: card.id, passage: pid });
    return card;
  };
  // "Save as card" on a result: a new card that says what it is for, with no confusion mark.
  const SAVED_AS = { answer: () => S.route.q || S.data.ai.ask.q, explain: (pid) => t('card.savedExplain', { q: firstSentence(pid) }), breakdown: (pid) => t('card.savedBreakdown', { q: firstSentence(pid) }), calc: (pid) => t('card.savedCalc', { q: firstSentence(pid) }), ask: (pid) => t('card.savedAsk', { q: firstSentence(pid) }) };
  const newSavedCard = (pid, kind) => {
    const card = cardBase(pid, (SAVED_AS[kind] || SAVED_AS.explain)(pid));
    card.history = [{ date: TODAY, from: 'new', to: 'new', event: 'save', reason: 'Saved by you from a result, with its source anchors.', why: { key: 'saved', p: {} } }];
    S.data.cards.push(card);
    App.log('card-created', { card: card.id, passage: pid, from: kind || 'result' });
    return card;
  };
  const updateCard = (card) => { const i = S.data.cards.findIndex((c) => c.id === card.id); S.data.cards[i] = card; };
  // Before a render that re-wraps the reading column (Original / Both, the supporting pane
  // opening or closing): remember the first paragraph on screen and its offset, and after()
  // puts it back there, so the paragraph being read keeps its place.
  const anchorReading = () => {
    const rs = document.getElementById('rs');
    if (!rs) return;
    const k = S.root.getBoundingClientRect().width / S.root.offsetWidth || 1, top = rs.getBoundingClientRect().top;
    const p = [...rs.querySelectorAll('.para[data-pid]:not([data-zh])')].find((x) => x.getBoundingClientRect().bottom > top + 1);
    if (p) S.ui.viewAnchor = { pid: p.dataset.pid, off: (p.getBoundingClientRect().top - top) / k };
  };
  const langOf = (id) => (S.ui.lang || {})[id] || 'en';

  const act = {
    // A top-level destination switch: motion uses a fade-through, not a slide.
    // Each destination comes back where the student left it (route and scroll, app.js).
    nav(el) { S.todayOrder = null; App.switchTo(el.dataset.to); },
    go(el) { App.go(el.dataset.to); },
    back() { App.back(); },
    close() { closeResult(); App.render(); },
    'close-dialog'() { S.ui.dialog = null; App.renderOverlay(); },
    'close-snack'() { App.closeSnack(); },
    // Picking a capture item closes the phone FAB menu and the tablet Capture sheet or dialog alike.
    snack(el) {
      const cap = S.ui.result && S.ui.result.kind === 'capture-menu';
      const wasOpen = S.ui.fabmenu || cap;
      S.ui.fabmenu = false;
      if (cap) closeResult();
      if (wasOpen) App.render();
      App.snack(el.dataset.msg);
    },
    // Resizes the sheet in place: no re-render, so fields, scroll and focus stay (FC-6b).
    'sheet-size'(el) {
      S.ui.sheetFull = !S.ui.sheetFull;
      const sh = el.closest('.sheet');
      // Where the sheet's top ends, read before its max-height transition starts (the class
      // toggled with transitions off, measured, toggled back), so the snack glides there with
      // the sheet instead of waiting for it, and never sits over the handle.
      // Not while a transition runs: a second tap reverses it from where it is, and turning
      // transitions off would make it jump; the transitionend below places the snack then.
      let dy = null;
      if (sh && !sh.getAnimations().length) {
        const t = sh.style.transition, y0 = sh.offsetTop;
        sh.style.transition = 'none';
        sh.classList.toggle('fullh', S.ui.sheetFull); dy = sh.offsetTop - y0;
        sh.classList.toggle('fullh', !S.ui.sheetFull); void sh.offsetTop;
        sh.style.transition = t;
      }
      if (sh) {
        sh.classList.toggle('fullh', S.ui.sheetFull);
        el.setAttribute('aria-label', t(S.ui.sheetFull ? 'sheet.shrink' : 'sheet.expand'));
      }
      // The transitionend below stays as a correction (content that changed meanwhile).
      App.placeSnack(dy != null ? { sheetDy: dy } : {});
      // One pending handler per sheet: a second tap mid-transition reverses it (the old run is
      // cancelled, a new one starts), so only the end of the last run places the snack.
      if (sh) {
        if (sh._snackDone) sh.removeEventListener('transitionend', sh._snackDone);
        sh._snackDone = (e) => {
          if (e.target !== sh || e.propertyName !== 'max-height') return;
          sh.removeEventListener('transitionend', sh._snackDone); sh._snackDone = null;
          App.placeSnack();
        };
        sh.addEventListener('transitionend', sh._snackDone);
      }
    },
    'ai-info'(el) { S.ui.dialog = { kind: 'ai-info', role: el.dataset.role, anchors: (el.dataset.anchors || '').split(',').filter(Boolean) }; App.renderOverlay(); },
    'open-card'(el) {
      const id = el.dataset.card;
      if (wide() && (el.dataset.from || 'today') === 'today' && S.route.name === 'today') { S.route = { name: 'today', cardId: id }; S.ui = {}; App.render(); return; }
      if (el.dataset.replace && S.route.name === 'card') { S.route = Object.assign({}, S.route, { cardId: id }); S.ui = {}; App.render(); return; }
      const from = el.dataset.from || 'today';
      const queue = Domain.queue(S.data.cards, TODAY).map((c) => c.id);
      App.go('card', { cardId: id, from, queue: from === 'today' && queue.includes(id) ? queue : undefined });
    },
    'open-source'(el) { App.go('reader', { sourceId: el.dataset.src, page: el.dataset.page ? Number(el.dataset.page) : undefined }); App.log('open-source', { source: el.dataset.src }); },
    'pick-source'(el) { S.route = Object.assign({}, S.route, { sourceId: el.dataset.src }); App.render(); },
    'open-project'(el) { if (wide()) { const switching = S.route.name !== 'projects'; S.history = []; S.route = { name: 'projects', projectId: el.dataset.project, tab: el.dataset.tab }; S.ui = {}; App.render({ nav: switching ? 'through' : null }); } else App.go('project', { projectId: el.dataset.project, tab: el.dataset.tab }); },
    'open-anchor'(el) {
      const p = P(el.dataset.p); if (!p) return;
      App.log('open-anchor', { passage: p.id });
      // The outline is visual only, so screen readers hear where they landed.
      const n = el.classList.contains('src') ? el.textContent.trim() : '';
      announce(n ? t('anchor.opened', { n, anchor: anchorLabel(p.id) }) : t('anchor.openedRow', { anchor: anchorLabel(p.id) }));
      if (S.route.name === 'reader' && S.route.sourceId === p.sourceId) { S.ui.result = null; S.route.flash = p.id; App.render(); return; }
      App.go('reader', { sourceId: p.sourceId, flash: p.id });
    },
    'lib-tab'(el) { S.route = Object.assign({}, S.route, { tab: el.dataset.tab }); App.render(); },
    'lib-filter'(el) { S.route = Object.assign({}, S.route, { filter: el.dataset.f }); App.render(); },
    'gloss-open'(el) { S.ui.glossOpen = S.ui.glossOpen === el.dataset.g ? null : el.dataset.g; App.render(); },
    'gloss-lock'(el) { const g = S.data.glossary.find((x) => x.id === el.dataset.g); g.locked = !g.locked; App.render(); App.snack(g.locked ? 'snack.termLocked' : 'snack.termUnlocked', { t: quote(g.translation) }); },
    // The typed query travels with the route, so the Answer screen shows what was asked.
    // The Library route keeps the typed text too, so Back returns to the search as it was.
    ask() {
      const q = (S.ui.q || '').trim() || undefined;
      if (S.route.name === 'library') S.route.q = S.ui.q || undefined;
      App.go('ask', { q });
    },
    // Tapping the question on the Answer screen returns to the search with it, ready to edit (FC-4).
    'ask-edit'() {
      const q = S.route.q || S.data.ai.ask.q;
      const prev = S.history[S.history.length - 1];
      if (prev && prev.name === 'library') App.back(); else App.go('library');
      S.ui.q = q;
      App.render();
      const f = document.getElementById('lib-q');
      if (f) { f.focus(); f.select(); }
    },
    scope(el) { S.ui.scope = el.dataset.v; App.render(); },
    capture() {
      if (compact()) { S.ui.fabmenu = !S.ui.fabmenu; App.render(); return; }
      openResult({ kind: 'capture-menu' });
    },
    'proj-tab'(el) { S.route = Object.assign({}, S.route, { tab: el.dataset.tab }); App.render(); },

    // reader
    view(el) {
      anchorReading();
      S.reading.view = el.dataset.v;
      if (el.dataset.v === 'both') { S.data.passages.filter((p) => p.sourceId === (S.route.sourceId || 's-ch5') && pageTranslated(p)).forEach((p) => App.log('translation-shown', { passage: p.id, via: 'both' })); }
      App.render();
    },
    'translate-page'(el) {
      const list = S.data.translatedPages[el.dataset.src] = S.data.translatedPages[el.dataset.src] || [];
      const pg = Number(el.dataset.page);
      if (!list.includes(pg)) list.push(pg);
      S.data.passages.filter((p) => p.sourceId === el.dataset.src && p.anchor.page === pg).forEach((p) => App.log('translation-shown', { passage: p.id, via: 'page' }));
      App.render();
      App.snack('snack.translated', { page: pg, n: S.data.glossary.filter((g) => g.locked).length });
    },
    'sel-translate'() {
      const sel = S.ui.sel; const p = P(sel.pid);
      if (!sel.text || sel.text.length > p.text.length * 0.6) {
        S.ui.revealed = Object.assign({}, S.ui.revealed, { [p.id]: true });
        S.ui.sel = null;
        App.log('translation-shown', { passage: p.id, via: 'selection' });
        App.render();
        return;
      }
      App.log('translate-phrase', { passage: p.id, text: sel.text });
      openResult({ kind: 'translate', pid: p.id, text: sel.text });
    },
    'sel-explain'() { const s = S.ui.sel; openResult({ kind: 'explain', pid: s.pid, text: s.text }); },
    'sel-confused'() {
      const pid = S.ui.sel.pid;
      const card = newCardFromPassage(pid);
      openResult({ kind: 'confused', pid, cardId: card.id, text: S.ui.sel.text });
      App.log('mark-confused', { passage: pid, card: card.id });
    },
    // The menu remembers the toolbar's rect and which side of the selection it was on, so it
    // grows away from the selected text (OV-8 verify).
    'sel-more'(el) {
      const s = S.ui.sel;
      const tb = el.closest('.seltb');
      const anchor = tb ? box(tb) : { x: s.x - 100, y: s.y2 + 8, r: s.x + 100, b: s.y2 + 56 };
      S.ui.menu = { pid: s.pid, anchor, dir: anchor.b <= s.y + 1 ? 'up' : 'down' };
      App.renderOverlay();
    },
    'reader-more'(el) { S.ui.menu = { kind: 'reader', anchor: box(el) }; App.renderOverlay(); },
    mi(el) {
      const k = el.dataset.k; const m = S.ui.menu; const pid = m.pid || S.ui.focus || 'p4'; const text = S.ui.sel ? S.ui.sel.text : '';
      S.ui.menu = null;
      if (['breakdown', 'ask', 'calc', 'note'].includes(k)) { openResult({ kind: k, pid, text }); App.log('action', { k, passage: pid }); return; }
      if (k === 'addterm') { openResult({ kind: 'addterm', pid, text: text || (P(pid).terms || [''])[0] }); return; }
      // From the page menu these cover the whole source: a titled sheet, no paragraph quote.
      if (k === 'related' || k === 'notes') { if (wide()) { anchorReading(); S.ui.pane = k; S.ui.sel = null; App.render(); } else openResult({ kind: k, pid: m.kind === 'reader' ? undefined : pid }); return; }
      if (k === 'hl-y') { S.data.annotations.push({ id: 'a' + Date.now(), passageId: pid, color: 'y', quote: text || P(pid).text.split(/(?<=\.)\s/)[0] }); S.ui.sel = null; App.render(); App.snack('snack.highlighted', { m: quote(S.data.highlighterMeaning.y) }); return; }
      if (k === 'find') { App.renderOverlay(); App.snack('snack.find'); return; }
      if (k === 'copy') {
        // The clipboard API first; the older copy command on the live selection as a fallback.
        const done = () => App.snack('snack.copied');
        const fallback = () => { let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } App.snack(ok ? 'snack.copied' : 'err.clipboard'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
        S.ui.sel = null; App.renderOverlay();
      }
    },
    // Wide reader: reading settings are a supporting-pane occupant, beside the text (D6).
    'reading-settings'() {
      if (wide() && S.route.name === 'reader') { anchorReading(); S.ui.pane = S.ui.pane === 'reading' ? null : 'reading'; S.ui.sel = null; App.render(); return; }
      openResult({ kind: 'reading' });
    },
    'pane-or-sheet'(el) { if (wide()) { anchorReading(); S.ui.pane = S.ui.pane === el.dataset.pane ? null : el.dataset.pane; App.render(); } else openResult({ kind: el.dataset.pane }); },
    pane(el) { anchorReading(); S.ui.pane = el.dataset.pane || null; App.render(); },
    'show-ai-original'(el) { const id = el.dataset.pid; S.ui.showOriginal = Object.assign({}, S.ui.showOriginal, { [id]: !(S.ui.showOriginal || {})[id] }); App.render(); },
    'rs-preset'(el) { S.reading.preset = el.dataset.v; App.render(); },
    'rs-font'(el) { S.reading[el.dataset.k] = el.dataset.v; App.render(); },
    'rs-measure'(el) { S.reading.measure = el.dataset.v; App.render(); },
    'add-term'(el) { openResult({ kind: 'addterm', pid: el.dataset.pid, text: el.dataset.text }); },
    'save-term'(el) {
      const term = (document.getElementById('gt') || {}).value || '';
      if (!term.trim()) { fieldFail('gt', 'err.term'); return; }
      const locked = !!(document.getElementById('glock') || {}).checked;
      S.data.glossary.push({ id: 'g' + (S.data.glossary.length + 1), term: term.trim(), translation: (document.getElementById('gz') || {}).value || '', definition: (document.getElementById('gd') || {}).value || '', field: 'Economics', anchors: [el.dataset.pid], locked });
      closeResult(); App.render(); App.snack(locked ? 'snack.termLockedNew' : 'snack.termAdded', { t: quote(term.trim()) });
    },
    // The typed note is kept on the passage; an empty note is not "saved" (MF-1).
    'save-note'(el) {
      const text = String(F('r:note')).trim();
      if (!text) {
        S.ui.result = Object.assign({}, S.ui.result, { err: 'err.note' });
        rerenderResult();
        const f = document.getElementById('nt'); if (f) f.focus();
        return;
      }
      (S.data.notes = S.data.notes || []).push({ id: 'n' + Date.now(), passageId: el.dataset.pid, text, date: TODAY });
      App.log('note', { passage: el.dataset.pid });
      closeResult(); App.render(); App.snack('snack.noteSaved');
    },
    'save-se'(el) {
      const id = el.dataset.card;
      const text = String(F('se:' + id)).trim();
      if (text.length < 8) { fieldFail('se-' + id, 'err.se'); return; }
      // Kept with the card's help state (and persisted): it shows in place of the field, so a
      // second press cannot add a duplicate record.
      helpOf(id).se = text;
      if (S.ui.form) delete S.ui.form['se:' + id];
      S.data.sessions.push({ card: id, event: 'self-explain', text, date: TODAY });
      App.focusAfter(`[data-mk="se-saved:${id}"]`);
      rerenderResult(); App.persist();
      App.snack('snack.seSaved');
    },
    'pick-state'(el) { S.ui.result = Object.assign({}, S.ui.result, { pick: el.dataset.to }); rerenderResult(); },
    'save-card'(el) {
      newSavedCard(el.dataset.pid, el.dataset.kind);
      closeResult(); App.render(); App.snack('snack.savedCard');
    },
    still(el) {
      const pid = el.dataset.pid;
      const card = newCardFromPassage(pid);
      openResult({ kind: 'confused', pid, cardId: card.id });
    },

    // help ladder and attempts
    ladder(el) {
      const id = el.dataset.card, lvl = Number(el.dataset.level);
      const help = helpOf(id);
      const st = Domain.levelState(help.opened, lvl, !!help.attempt);
      if (st !== 'next') { App.snack(st === 'needs-attempt' ? 'err.ladderAttempt' : 'err.ladderOrder'); return; }
      help.opened += 1;
      const card = CARD(id);
      S.data.sessions.push({ card: id, event: 'help', level: Domain.LADDER[lvl].name, date: TODAY, t: Date.now() });
      App.log('ladder-open', { card: card ? id : null, level: lvl, passage: card ? card.anchors[0] : id.replace('ask-', '') });
      // Focus goes to the help that just opened, not back to the top of the page.
      App.focusAfter(`[data-mk="hout:${id}:${lvl}"]`);
      rerenderResult(); App.persist();
    },
    'save-attempt'(el) {
      const id = el.dataset.card;
      const text = ((ui('attemptText'))[id] || '').trim();
      if (text.length < 8) { fieldFail('at-' + id, 'err.attempt'); return; }
      helpOf(id).attempt = text;
      const card = CARD(id);
      if (card) {
        const { card: c2, reason, why } = Domain.transition(card, { type: 'attempt' }, TODAY);
        if (reason) { updateCard(c2); App.snack({ why, reason }); }
      }
      S.data.sessions.push({ card: id, event: 'attempt', date: TODAY });
      // Next: the level the attempt unlocked
      App.focusAfter(`button[data-act="ladder"][data-card="${id}"]`, `[data-mk="attempt-saved:${id}"]`);
      rerenderResult(); App.persist();
    },

    // practice, teach-back, checks
    answer(el) {
      const item = S.data.practice.find((x) => x.id === el.dataset.item);
      const i = Number(el.dataset.i);
      S.ui.answer = Object.assign({}, S.ui.answer, { [item.id]: i });
      const card = CARD(item.cardId);
      const { card: c2, reason, why } = Domain.transition(card, { type: 'attempt' }, TODAY);
      if (reason) { updateCard(c2); App.snack({ why, reason }); }
      S.data.sessions.push({ card: card.id, event: 'practice', correct: i === item.answer, date: TODAY });
      App.render();
    },
    lang(el) { S.ui.lang = Object.assign({}, S.ui.lang, { [el.dataset.card]: el.dataset.v }); App.render(); },
    'start-teachback'(el) { App.go('teachback', { cardId: el.dataset.card }); },
    'tb-peek'(el) { const id = el.dataset.card; ui('tb')[id] = Object.assign({}, S.ui.tb[id], { assisted: true }); App.render(); },
    'tb-sample'(el) { const id = el.dataset.card; ui('tb')[id] = Object.assign({}, S.ui.tb[id], { text: S.data.ai.teachback[id].sample }); App.render(); },
    'tb-check'(el) {
      const id = el.dataset.card; const card = CARD(id);
      const st = (ui('tb'))[id] || {};
      const text = (st.text || '').trim();
      if (text.length < 20) { fieldFail('tb', 'err.tb'); return; }
      if (!keyPointsFor(card).length) { App.snack('empty.noKeyPoints'); return; }
      const r = grade(text, keyPointsFor(card), langOf(id));
      r.keyPass = Domain.teachbackPasses(r);
      const fu = followUpFor(card);
      let final = null;
      if (!r.keyPass || !fu || st.assisted) {
        const { card: c2, reason, why } = Domain.transition(card, { type: 'teachback', pass: r.keyPass && !fu, assisted: !!st.assisted }, TODAY);
        if (reason) updateCard(c2);
        // Kept as { why, reason } (or a lead key), so the verdict follows the UI language.
        final = reason ? { why, reason } : { lead: 'tb.notPassed' };
      }
      S.ui.tb[id] = Object.assign({}, st, { result: r, final });
      S.data.sessions.push({ card: id, event: 'teach-back', keyPoints: r.covered.length + '/' + (r.covered.length + r.missing.length), assisted: !!st.assisted, date: TODAY });
      App.log('teachback', { card: id, keyPass: r.keyPass });
      App.focusAfter(`[data-mk="judged:tb:${id}"]`); App.render();
    },
    'fu-submit'(el) {
      const id = el.dataset.card; const card = CARD(id); const st = S.ui.tb[id]; const fu = followUpFor(card);
      const ans = (st.fuText || '').trim();
      if (ans.length < 4) { fieldFail('fu', 'err.fu'); return; }
      const groups = langOf(id) === 'zh' ? (fu.matchZh || fu.match) : fu.match;
      const ok = groups.every((g) => g.some((w) => ans.toLowerCase().includes(w)));
      const { card: c2, reason, why } = Domain.transition(card, { type: 'teachback', pass: ok }, TODAY);
      if (reason) updateCard(c2);
      S.ui.tb[id] = Object.assign({}, st, { final: ok ? { why, reason } : { lead: 'tb.fuMiss', why, reason } });
      App.focusAfter(`[data-mk="final:${id}"]`); App.render();
    },
    'tb-reset'(el) { const id = el.dataset.card; S.ui.tb[id] = { text: S.ui.tb[id].text }; App.render(); },
    'check-submit'(el) {
      const id = el.dataset.card; const card = CARD(id);
      const st = (ui('check'))[id] || {};
      const text = (st.text || '').trim();
      if (text.length < 10) { fieldFail('ck-' + id, 'err.check'); return; }
      const kps = (card.check && card.check.keyPoints) || keyPointsFor(card);
      if (!kps.length) { App.snack('empty.noKeyPointsCheck'); return; }
      const r = grade(text, kps, langOf(id));
      const pass = Domain.teachbackPasses(r);
      const { card: c2, reason, why } = Domain.transition(card, { type: 'check', pass, missed: r.missing[0] && r.missing[0].text.toLowerCase() }, TODAY);
      if (reason) updateCard(c2);
      r.reason = reason; r.why = why;
      S.ui.check[id] = Object.assign({}, st, { result: r });
      S.data.sessions.push({ card: id, event: 'check', pass, date: TODAY });
      App.log('check', { card: id, pass });
      App.focusAfter(`[data-mk="judged:check:${id}"]`); App.render();
    },
    dispute(el) { openResult({ kind: 'override', cardId: el.dataset.card }); },
    override(el) { openResult({ kind: 'override', cardId: el.dataset.card }); },
    'do-override'(el) {
      const card = CARD(el.dataset.card);
      const to = (S.ui.result && S.ui.result.pick) || el.dataset.to;
      closeResult();
      if (!to || to === card.state) { App.render(); return; }
      const { card: c2, reason, why } = Domain.transition(card, { type: 'override', to, why: 'Disputed by the student' }, TODAY);
      if (reason) updateCard(c2);
      App.render(); if (reason) App.snack({ why, reason });
    },
    history(el) { S.ui.showHistory = S.ui.showHistory === el.dataset.card ? null : el.dataset.card; App.render(); },

    // projects
    'claim-check'() { S.ui.claimsChecked = true; App.log('claim-check', {}); App.render(); },
    'claim-question'(el) {
      const p = S.data.projects[0]; const d = p.draft.find((x) => x.id === el.dataset.d); const cl = d.claims[Number(el.dataset.i)];
      p.questions.unshift({ id: 'q' + (p.questions.length + 1), text: `Find evidence: ${quote(cl.text)}`, claim: cl.text, owner: 'You', status: 'open', fromClaim: true });
      App.render(); App.snack('snack.questionAdded');
    },
    'claim-search'(el) {
      const p = S.data.projects[0]; const d = p.draft.find((x) => x.id === el.dataset.d); const cl = d.claims[Number(el.dataset.i)];
      if (cl.status === 'none') { cl.status = 'partly'; cl.evidence = ['p7']; App.render(); App.snack('snack.foundPartly', { anchor: anchorLabel('p7') }); }
      else App.snack('snack.noOther');
    },
    'claim-own'(el) {
      const p = S.data.projects[0]; const d = p.draft.find((x) => x.id === el.dataset.d); const cl = d.claims[Number(el.dataset.i)];
      cl.status = 'own'; App.focusAfter('#needs-evidence'); App.render(); App.snack('snack.markedOwn');
    },
    resolve(el) {
      const p = S.data.projects[0]; const q = p.questions.find((x) => x.id === el.dataset.q);
      q.status = 'resolved'; q.evidence = q.evidence || ['p-l21'];
      App.render(); App.snack('snack.resolved', { anchor: anchorLabel(q.evidence[0]) });
    },

    // settings
    'app-colors'(el) { if (el.dataset.v === 'neutral') { if (S.seed !== 'off') S.lastSeed = S.seed; S.seed = 'off'; } else S.seed = S.lastSeed || 'harbor'; App.render(); },
    // Kept in the data at once. A base URL the student has not edited follows the style.
    'api-style'(el) { const pv = provider(); if (!pv.url || pv.url === defaultUrl(pv.style)) pv.url = ''; pv.style = el.dataset.v; App.render(); },
    'export-sessions'() {
      const blob = new Blob([JSON.stringify({ sessions: S.data.sessions, cards: S.data.cards.map((c) => ({ id: c.id, state: c.state, history: c.history, reviews: c.reviews || [] })) }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'session-records.json'; a.click();
    },
    reset() { App.resetData(); App.snack('snack.reset'); },

    // font test
    'ft-other'(el) { S.ui.ft = Object.assign({ i: -1, res: [] }, S.ui.ft, { other: el.dataset.f }); App.render(); },
    'ft-start'() {
      const other = (S.ui.ft && S.ui.ft.other) || Object.keys(FONT_LATIN).find((f) => f !== S.reading.fontLatin);
      S.ftRuns = (S.ftRuns || 0) + 1; // rotate passages between runs so text and font are not tied
      S.ui.ft = { i: 0, res: [], other, rot: (S.ftRuns * 3) % FT_PASSAGES.length, t0: Date.now() };
      App.render();
    },
    'ft-done'() { const st = S.ui.ft; st.ms = Date.now() - st.t0; st.answering = true; App.render(); },
    'ft-answer'(el) {
      const st = S.ui.ft; const p = FT_PASSAGES[(st.i + st.rot) % FT_PASSAGES.length];
      const words = p.text.split(/\s+/).length;
      const slot = FT_ORDER[st.i];
      st.res.push({ slot, font: slot === 'A' ? S.reading.fontLatin : st.other, wpm: Math.round(words / (st.ms / 60000)), correct: Number(el.dataset.j) === p.right });
      st.i += 1; st.answering = false; st.t0 = Date.now();
      if (st.i >= FT_PASSAGES.length) { const r = ftResult(st); S.fontTest = { a: S.reading.fontLatin, b: st.other, res: st.res, wins: r.wins, suggest: r.suggest }; App.log('font-test', S.fontTest); }
      App.render();
    },
    'ft-use'(el) { S.reading.fontLatin = el.dataset.f; App.back(); App.snack('snack.fontSet', { f: el.dataset.f }); },
  };

  // Typing into a field that shows an error clears the error in place, with no re-render.
  const clearErr = (el) => {
    const tf = el.closest('.tf.error');
    if (!tf || !el.value.trim()) return;
    tf.classList.remove('error'); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby');
    const sup = tf.querySelector('.support'); if (sup) sup.remove();
    if (S.ui.ferr) delete S.ui.ferr[el.id];
    if (S.ui.result) delete S.ui.result.err;
  };
  const input = {
    'tb-text'(el) { clearErr(el); const id = el.dataset.card; ui('tb')[id] = Object.assign({}, S.ui.tb[id], { text: el.value }); },
    'fu-text'(el) { clearErr(el); const id = el.dataset.card; ui('tb')[id] = Object.assign({}, S.ui.tb[id], { fuText: el.value }); },
    'check-text'(el) { clearErr(el); const id = el.dataset.card; ui('check')[id] = Object.assign({}, S.ui.check[id], { text: el.value }); },
    'attempt-text'(el) { clearErr(el); ui('attemptText')[el.dataset.card] = el.value; },
    'card-note'(el) { const c = CARD(el.dataset.card); if (c) c.note = el.value; },
    'lib-q'(el) { S.ui.q = el.value; },
    // Model provider fields: saved as they are typed (no Save button to forget).
    prov(el) { provider()[el.dataset.k] = el.value; App.persist(); },
    // Generic field state: data-k names the value in S.ui.form.
    form(el) {
      (S.ui.form = S.ui.form || {})[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value;
      if (el.type !== 'checkbox') clearErr(el);
    },
    // While dragging, only the slider fill and its label follow; the size applies on release (FC-13).
    'rs-size-live'(el) {
      const v = Number(el.value), min = Number(el.min), max = Number(el.max);
      el.style.setProperty('--p', ((v - min) / (max - min)) * 100 + '%');
      const l = document.getElementById('sz-l'); if (l) l.textContent = t('rs.size', { n: v });
    },
  };
  const change = {
    form(el) { input.form(el); if (el.dataset.k === 'r:glock') rerenderResult(); }, // the button reads Lock term or Add term
    'never-send'(el) { const c = COURSE(el.dataset.course); if (c) c.neverSend = el.checked; App.persist(); },
    'rs-size'(el) { S.reading.size = Number(el.value); App.render(); },
    general(el) { S.ui.general = el.checked; App.snack(el.checked ? 'snack.generalOn' : 'snack.generalOff'); },
  };

  window.Screens = { render, overlay, snack, after, act, input, change, onSelection, place, destOf };
})();
