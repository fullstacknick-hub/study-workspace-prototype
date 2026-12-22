/*
 * Screens of the front-end flow prototype.
 *
 * Information architecture (research 05): Today (first screen), Library, Projects. Tablets name
 * the sections in the masthead, phones in a bar at the bottom; Add and Settings are words in the
 * masthead. No navigation in the reader or a review session. Results open in a bottom sheet on
 * compact and medium widths and in the supporting pane on expanded widths; a translation shows
 * under its paragraph, side by side only when each column is at least 20 em.
 * Learning rules (research 04) live in domain.js. All model output is canned.
 */
(function () {
  // Every word on screen comes from i18n.js through t(key, params); motion keys (data-mk,
  // data-mv) and data-msg carry keys and ids only, never translated text, so a language switch
  // never looks like a content change to motion.js.
  const { esc, ic, words, mastery, aiTag, caution, src, fmtDate, quote, stateLabel, num, box } = UI;
  const TODAY = () => Store.today(S.data); // the day the data is on (store.js)
  // Separator of metadata ("ECON 1101 · due 8 Jan"): a no-break space before the dot, so a
  // wrapped line never starts with it.
  const SEP = UI.NBSP + '<span class="dot">·</span> ';
  let S;

  // ---------- lookups ----------
  const P = (id) => S.data.passages.find((p) => p.id === id);
  const SRC = (id) => S.data.sources.find((s) => s.id === id);
  const CARD = (id) => S.data.cards.find((c) => c.id === id);
  const TERM = (id) => S.data.glossary.find((g) => g.id === id);
  const COURSE = (id) => S.data.courses.find((c) => c.id === id);
  // "Economics" for the facts line under a card, where the course's full name does not fit.
  const courseShort = (id) => { const c = COURSE(id) || {}; return Content.of(c, c.short ? 'short' : 'name'); };
  const compact = () => S.wc === 'compact';
  const medium = () => S.wc === 'medium';
  const wide = () => !compact() && !medium();
  // The reader's supporting pane. Beside a source opened after a miss stands the question instead (return-source.js).
  const hasPane = () => wide() && !S.route.task;
  // Reader view: phones and medium widths open on the original, wide screens on both (research 08, section 4).
  const view = () => S.reading.view || (wide() ? 'both' : 'original');
  const anchorLabel = (pid) => {
    const p = P(pid); if (!p) return t('anchor.gone');
    const s = SRC(p.sourceId);
    if (p.kind === 'summary') return t('anchor.summary', { title: s.title });
    if (s.type === 'article') return t('anchor.article', { title: s.title, para: p.anchor.para });
    return t(s.type === 'slides' ? 'anchor.slide' : 'anchor.page', { title: s.title, page: p.anchor.page });
  };
  // One sentence naming what the model was asked to do with which passage (the AI details' Task line).
  function taskText(role, anchors) {
    const n = S.data.glossary.filter((g) => g.locked).length;
    const first = P(anchors[0]);
    if (role === 'ai.translation') {
      const toEn = first && langOf(first) === 'zh';
      if (anchors.length > 1 && first) return t(toEn ? 'task.translationManyEn' : 'task.translationMany', { k: anchors.length, title: SRC(first.sourceId).title, n });
      return first ? t(toEn ? 'task.translationEn' : 'task.translation', { para: first.anchor.para, anchor: anchorLabel(first.id), n }) : t('task.translationMany', { k: 0, title: '', n });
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
    Domain.isCheckDue(card, TODAY()) && 'checkDue',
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
    if (p.missed) { const m = Content.local(p.missed); p.missed = m === p.missed ? m.charAt(0).toLowerCase() + m.slice(1) : m; }
    return t('why.' + h.why.key, p);
  };
  // Course content and the student's words can be in the other language than the UI: card questions and
  // canned model output in English, notes in Chinese. They are marked with their language, so they keep
  // its glyphs (apostrophes, quotes) and its voice in screen readers. In an English sentence that quotes
  // Chinese, only the Chinese is marked.
  const hasCjk = (s) => /[\u3400-\u9fff]/.test(String(s ?? ''));
  const enAttr = (s) => (!hasCjk(s) ? ' lang="en"' : I18n.lang === 'zh' ? '' : ' lang="zh"');
  const en = (s) => (!hasCjk(s) ? `<span lang="en">${esc(s)}</span>` : I18n.lang === 'zh' ? esc(s)
    : esc(s).replace(/[\u3400-\u9fff][\s\S]*[\u3400-\u9fff][，。；：！？、）]*|[\u3400-\u9fff]/, '<span lang="zh">$&</span>'));
  // The language a passage is written in, and its words. An article's summary was written in both
  // languages, so it is in the one of the interface.
  const langOf = (p) => (p.kind === 'summary' ? I18n.lang : p.lang || 'en');
  const textOf = (p) => (p.kind === 'summary' && I18n.lang === 'zh' ? p.zh : p.text);
  const trOf = (p) => (p.kind === 'summary' ? '' : (langOf(p) === 'zh' ? p.en : p.zh) || ''); // its translation, if there is one
  const sentences = (p) => textOf(p).split(/(?<=\.)\s|(?<=[。！？])/);
  // A source's kind ("Course reader, English"): worded in the UI language when the data names it.
  const srcDetail = (s) => (s.type === 'article' ? t('src.article', { s: en(ReadingList.publisher(s)) }) : s.detailKey ? t(s.detailKey, s.detailP || {}) : esc(s.detail));
  // Source numbers stay on the line of the word they follow: the last word of the sentence, or its
  // last Chinese character, with the punctuation after it. write turns each part into HTML.
  const cited = (text, nums, write = esc) => {
    const cut = text.search(/(?:[\u3400-\u9fff]|[^\s\u3400-\u9fff]+)[，。；：！？、”’）]*$/);
    return `<span${enAttr(text)}>${write(text.slice(0, cut))}</span><span class="nowrap"><span${enAttr(text)}>${write(text.slice(cut))}</span> ${nums}</span>`;
  };
  const chips = (ids, start = 1) => ids.map((id, i) => src(start + i, id)).join('');
  // Sources list: rows with the same numbers as the inline chips (research 08, LY-11)
  const sourceRows = (ids) => `<ul class="list srcrows">${ids.map((id, i) => (!P(id) ? `<li class="li"><span class="src unavailable" aria-hidden="true">${i + 1}</span><span class="sp">${t('anchor.gone')}</span></li>` : `<li><button class="li" data-act="open-anchor" data-p="${esc(id)}">
      <span class="src" aria-hidden="true">${i + 1}</span><span class="body"><span class="sp">${esc(anchorLabel(id))}</span><span class="sp">${en(snippet(id))}</span></span></button></li>`)).join('')}</ul>`;
  // The student's name for a highlighter colour.
  const meaning = (k) => Content.local(S.data.highlighterMeaning[k]);
  // The opening words of a passage, so two anchors on one page are told apart.
  const snippet = (pid) => { const p = P(pid); if (!p) return ''; const x = textOf(p); if (langOf(p) === 'zh') return quote(x.length > 24 ? x.slice(0, 22) + '…' : x); const w = x.split(/\s+/); return quote(w.slice(0, 9).join(' ') + (w.length > 9 ? '…' : '')); };
  // What was made for a card belongs to the question it was made for. With a question of the student's it is
  // no longer used: it would mark the answer against the old one.
  const reworded = (card) => (card.written || []).includes('text');
  const ladderFor = (card) => (!reworded(card) && S.data.ai.ladder[card.ladderKey]) || null;
  // With key points of their own the student compares the answer with them, so there is nothing to grade.
  const compares = (card) => !!card.ownPoints || reworded(card);
  const checkOf = (card) => (compares(card) ? null : card.check) || null;
  const keyPointsFor = (card) => (compares(card) ? [] : card.keyPoints) || (S.data.ai.keyPoints || {})[card.ladderKey] || [];
  const followUpFor = (card) => (reworded(card) ? null : card.followUp || (S.data.ai.followUps || {})[card.ladderKey]) || null;
  const quizFor = (card) => (!reworded(card) && S.data.practice.find((x) => x.cardId === card.id)) || null;
  const ui = (k) => (S.ui[k] = S.ui[k] || {});
  // Help-ladder progress per card (or per passage question, "ask-<pid>"): levels opened, the
  // saved attempt and self-explanation. It lives in the data, so it survives navigation and
  // reloads, and belongs to the day it was opened: a later review starts the ladder again, and what was
  // written stands in the records.
  const helpOf = (id) => {
    const h = S.data.help[id];
    return h && h.date === TODAY() ? h : (S.data.help[id] = { date: TODAY(), opened: 0, attempt: '', se: '' });
  };
  // The order of Today's list for this visit. A card that a check or a teach-back moves out of the
  // queue keeps its number in the review (reset on nav).
  const todayIds = () => {
    const q = Plan.today(S.data, TODAY()).map((r) => r.card.id);
    if (S.todayOrderOf !== TODAY()) { S.todayOrder = null; S.todayOrderOf = TODAY(); } // the order of another day
    S.todayOrder = [...new Set([...(S.todayOrder || []).filter((id) => CARD(id)), ...q])];
    return S.todayOrder;
  };
  // Typed field values live in S.ui.form, so a re-render (sheet resize, a control nearby)
  // never erases them. Keys starting with "r:" belong to the open result and reset with it.
  const F = (k, d = '') => (S.ui.form && k in S.ui.form ? S.ui.form[k] : d);
  // So does a fault of its fields; one of the page below stays.
  const below = (id) => { const el = document.getElementById(id); return !!el && !el.closest('#overlay, .pane2'); };
  const clearResultForm = () => { S.ui.ferr = Object.fromEntries(Object.entries(S.ui.ferr || {}).filter(([id]) => below(id))); if (S.ui.form) Object.keys(S.ui.form).forEach((k) => { if (k.startsWith('r:')) delete S.ui.form[k]; }); };
  // Inline field validation (FC-10): S.ui.ferr maps a field id to its message (an i18n key). The field
  // shows the error state and supporting text; typing clears it in place.
  const ferr = (id) => (S.ui.ferr || {})[id] || '';
  const tfCls = (id) => (ferr(id) ? 'tf error' : 'tf');
  const tfAria = (id) => (ferr(id) ? `aria-invalid="true" aria-describedby="${id}-sup"` : '');
  const tfSup = (id, hint = '') => (ferr(id) ? `<div class="support" id="${id}-sup">${esc(I18n.has(ferr(id)) ? t(ferr(id)) : ferr(id))}</div>` : hint ? `<div class="support">${esc(hint)}</div>` : '');
  // One word of a choice. Weight and the green line mark the chosen one; data-word keeps room for the bold form.
  const plain = (html) => String(html).replace(/<[^>]*>/g, '');
  const cbtn = (on, attrs, label) => `<button class="pick cb${on ? ' on' : ''}" data-word="${plain(label)}" ${attrs} aria-pressed="${on}">${label}</button>`;
  const tabBar = (items, cur, act, label) => `<div class="tabs" role="tablist" aria-label="${esc(label)}">${items.map(([id, l]) =>
    `<button class="pick tb${cur === id ? ' on' : ''}" data-word="${plain(l)}" data-act="${act}" data-tab="${id}" role="tab" aria-selected="${cur === id}">${l}</button>`).join('')}</div>`;
  // The reader's supporting pane is this wide; sideBySideFits() and the CSS (--pane2-w) share it.
  const PANE2_W = { expanded: 400, large: 440, xlarge: 440 };

  // ---------- chrome ----------
  const DEST = [
    { id: 'today', label: 'nav.today' },
    { id: 'library', label: 'nav.library' },
    { id: 'projects', label: 'nav.projects' },
  ];
  // The section a route belongs to; none for Settings and the pages under it.
  const destOf = (r) => { const { dest = null } = ROUTES[r.name] || {}; return typeof dest === 'function' ? dest(r) : dest; };

  const nav = (cls = '') => `<nav class="nav ${cls}" aria-label="${t('nav.main')}">${DEST.map((d) => `<button class="pick" data-word="${t(d.label)}" data-act="nav" data-to="${d.id}"${destOf(S.route) === d.id ? ' aria-current="page"' : ''}>${t(d.label)}</button>`).join('')}</nav>`;
  // The masthead: the page's name, the date or a count beside it, Add and Settings, and from
  // medium widths on the sections. tag: 'p' over a page that has a title of its own.
  // more: a word of the page itself, beside Add and before Settings.
  // Beside the sections the chosen one is the page's name, so it is not shown twice on one line.
  function masthead(name, line = '', tag = 'h1', more = '') {
    return `<header class="mast"><div class="who"><${tag} class="name${!compact() && destOf(S.route) ? ' vh' : ''}" tabindex="-1">${name}</${tag}>${line ? `<p class="line">${line}</p>` : ''}</div>
      <div class="side"><div class="ear"><button class="word" data-act="capture">${t('nav.capture')}</button>${more}<button class="word" data-act="go" data-to="settings">${t('nav.settings')}</button></div>${compact() ? '' : nav()}</div></header>`;
  }
  // A section's own page. On phones the masthead scrolls away with the page.
  const page = (key, head, body) => (compact() ? `<div class="scroll" data-keep-scroll="${key}">${head}${body}</div>` : `${head}<div class="scroll" data-keep-scroll="${key}">${body}</div>`);
  // The sections stand on every page but those that take the whole window (bare: the reader, a review,
  // Settings; 'phone': only there): in the masthead or, on phones, at the bottom.
  const hasNav = () => { const { bare } = ROUTES[S.route.name] || {}; return bare !== true && !(bare && compact()); };
  const shell = (inner) => `<div class="main">${inner}</div>${compact() && hasNav() ? nav('navbar') : ''}`;
  // The first line of a page below a section. Like the running head of an inner page of a newspaper, on
  // tablets it carries the sections, so the masthead stays on the front pages.
  const bar = (inner) => `<div class="bar-top">${inner}${!compact() && hasNav() && destOf(S.route) ? nav('running') : ''}</div>`;
  // Back names the section it returns to; from deeper pages it is just "Back".
  // With no page before it (after a reload), Back goes to the page it was opened from (back), to the page over it (up), or to its section.
  const backTo = () => { const { up } = ROUTES[S.route.name] || {}; return S.history[S.history.length - 1] || (S.route.task || S.route).back || (up ? up(S.route) : { name: destOf(S.route) || 'today' }); };
  const backLabel = () => {
    const d = DEST.find((x) => x.id === backTo().name);
    return d ? t('common.backTo', { s: t(d.label) }) : t('common.back');
  };
  const backBtn = () => `<button class="word back" data-act="back">${UI.ARROW}${backLabel()}</button>`;
  // The head of a page below a section: the way back, the page's actions, then its title.
  // inline: the title stays on the first line, where the page needs the height (the reader).
  // The title takes focus (tabindex -1) when a step leaves nothing better to focus (app.js).
  function topbar({ title, actions = '', sub = '', inline = false }) {
    const aside = actions && !inline && !compact(); // beside the sections an action would read as one of them
    const head = `<div class="ttl${aside ? ' withact' : ''}"><h1 class="title" tabindex="-1">${en(title)}</h1>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}${aside ? actions : ''}</div>`;
    return `<header class="phead${inline ? ' inline' : ''}">${bar(backBtn() + (inline ? head : '') + (aside ? '' : actions))}${inline ? '' : head}</header>`;
  }

  const closeBtn = () => `<button class="word back" data-act="close-pane">${UI.CROSS}${t('common.close')}</button>`;
  // Wide windows: a list in its column and, behind the column rule, what was opened from it. It
  // folds back into its row (home), whichever control opened it.
  const beside = (head, key, list, home, detail) => shell(`${head}<div class="panes"><div class="listpane"><div class="scroll" data-keep-scroll="${key}">${list}</div></div>
      <section class="detailpane" data-mk="story" data-m="level" data-home='#appbody .row${home}'>${detail}</section></div>`);
  // One part of a listing: a rule, and the part's name hanging at the left where there is room.
  const group = (name, note, body) => `<section class="group"><div class="hang"><h2>${name}</h2>${note ? `<p>${note}</p>` : ''}</div><div>${body}</div></section>`;
  // The facts under a headline, in one line. first: markup that is an item of its own (a state).
  const facts = (list, first = '') => `<span class="facts">${first}${list.filter(Boolean).map((x) => `<span>${x}</span>`).join('')}</span>`;
  const courseName = (c) => words(en(Content.of(c, 'name')));
  const choice = (label, act, items, cur) => `<div class="optrow" data-keep-scroll="${act}" role="group" aria-label="${esc(label)}">${items.map(([v, l]) => `<button class="pick chip${cur === v ? ' on' : ''}" data-act="${act}" data-v="${v}" data-word="${plain(l)}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;

  // =====================================================================
  // HELP LADDER in the reader (a passage marked "I don't get this", a question about a passage).
  // The card itself is js/review.js.
  // =====================================================================
  // Help ladder. Each level's output reveals in place under its row; the attempt and the
  // self-explanation are sub-sections of the same block, so the rhythm comes from CSS.
  function helpBlock(card) {
    const steps = ladderFor(card);
    const help = helpOf(card.id);
    // No hints for the passage: one sentence, instead of five levels that each say so. What was opened or
    // written before stays.
    if (!steps && !help.opened && !help.attempt) return `<div class="block"><h3 class="tb-h">${t('help.title')}</h3><p>${t('help.noCanned')}</p></div>`;
    const opened = help.opened;
    const attempt = help.attempt;
    const rows = Domain.LADDER.map((lv, i) => {
      const st = Domain.levelState(opened, i, !!attempt);
      const step = steps && steps[i];
      const trail = st === 'open' ? '' : st === 'next' ? `<button class="btn text" data-act="ladder" data-card="${card.id}" data-level="${i}">${t('help.show')}</button>`
        : `<span>${st === 'needs-attempt' ? t('help.afterAttempt') : t('help.afterLevel', { n: i })}</span>`;
      const out = st === 'open' ? `<div class="hout" data-mk="hout:${card.id}:${i}" tabindex="-1" aria-label="${esc(t('help.' + lv.id))}"><div class="aibox"><div class="hdr">${aiTag('role.' + lv.id, false, (step && step.anchors) || card.anchors)}</div>
          <p class="t-bm">${step ? en(Content.local(step.text)) : t('help.noCanned')}</p>
          ${step && step.anchors ? sourceRows(step.anchors) : ''}</div></div>` : '';
      return `<li class="${st}"><div class="hrow"><span class="num">${i + 1}</span><span class="hbody"><span class="hd">${t('help.' + lv.id)}</span><span class="sp">${t('help.' + lv.id + '.desc')}</span></span>${trail}</div>${out}</li>`;
    }).join('');
    const needAttempt = opened >= 2 && !attempt;
    // Sentence-length answers get a growing text area, not a one-line input (FC-11).
    // Once saved, the explanation stands in place of the field, as the student's own text.
    const selfExplain = opened >= 4 ? `<section class="subsec"><h3 class="tb-h lg">${t('help.seTitle')}</h3>
      ${help.se ? `<p data-mk="se-saved:${card.id}" tabindex="-1">${t('help.seSaved', { text: en(help.se) })}</p>`
        : `<div><div class="${tfCls('se-' + card.id)}"><label for="se-${card.id}">${t('help.seLabel')}</label><textarea id="se-${card.id}" rows="2" style="--rows:2" data-input="form" data-k="se:${card.id}" ${tfAria('se-' + card.id)}>${esc(F('se:' + card.id))}</textarea>${tfSup('se-' + card.id)}</div>
      <div class="exits"><button class="btn outlined" data-act="save-se" data-card="${card.id}">${t('common.save')}</button></div></div>`}</section>` : '';
    return `<div class="block">
      <h3 class="tb-h">${t('help.title')}</h3>
      <p>${t('help.rule')}</p>
      <ul class="helplist">${rows}</ul>
      ${needAttempt ? `<section class="subsec"><h3 class="tb-h lg">${t('help.attemptFirst')}</h3>
        <p>${t('help.attemptHow')}</p>
        <div class="${tfCls('at-' + card.id)}"><label for="at-${card.id}">${t('help.attemptLabel')}</label><textarea id="at-${card.id}" rows="2" style="--rows:2" data-input="attempt-text" data-card="${card.id}" ${tfAria('at-' + card.id)}>${esc((ui('attemptText'))[card.id] || '')}</textarea>${tfSup('at-' + card.id)}</div>
        <div class="exits"><button class="btn outlined" data-act="save-attempt" data-card="${card.id}">${t('help.saveAttempt')}</button></div></section>` : ''}
      ${attempt ? `<p data-mk="attempt-saved:${card.id}" tabindex="-1">${t('help.yourAttempt', { text: en(attempt) })}</p>` : ''}
      ${selfExplain}
    </div>`;
  }

  // =====================================================================
  // LIBRARY
  // =====================================================================
  // On a phone a choice is one word, the one that is set, and opens the others: the list starts higher.
  const chooser = (label, act, items, cur) => { const [v, l] = items.find(([x]) => x === cur) || items[0]; return `<button class="word choose${v !== items[0][0] ? ' on' : ''}" data-act="choose" data-do="${act}" aria-haspopup="menu" aria-label="${esc(label)}: ${plain(l)}">${l}</button>`; };
  let LIB_CHOICES = {}; // of the list on screen, for the menu that opens from a word
  const inCourse = (x) => !S.route.course || x.courseId === S.route.course;
  const LIB = {
    sources: { label: 'lib.sources', count: 'lib.countSources', items: () => S.data.sources.filter(inCourse) },
    cards: { label: 'lib.cards', count: 'lib.countCards', items: () => S.data.cards.filter((c) => inCourse(c) && (!S.route.filter || c.state === S.route.filter)) },
    glossary: { label: 'lib.glossary', count: 'lib.countTerms', items: () => S.data.glossary.filter(inCourse) },
    notes: { label: 'graph.notes', count: 'lib.countNotes', items: () => S.data.notes.filter((n) => !S.route.course || Links.courseOf(S.data, { type: 'note', id: n.id }) === S.route.course) },
  };
  // none: what an empty course says; without it, it is left out. In the list of sources the course can be changed.
  const byCourse = (items, row, cls = '', none = '') => S.data.courses.map((c) => {
    const list = items.filter((x) => x.courseId === c.id);
    return list.length || (none && inCourse({ courseId: c.id })) ? group(courseName(c), Courses.note(c, !!none), list.length ? `<ul class="${cls}">${list.map(row).join('')}</ul>` : `<p class="t-bl">${none}</p>`) : '';
  }).join('');
  // Nothing of this kind yet: how it comes about, and the next step, which is always a source first.
  const nothing = (key, filled = true) => `<div class="empty"><p>${t(key)}</p>${S.data.sources.length ? (S.route.name === 'library' ? `<button class="btn outlined" data-act="lib-tab" data-tab="sources">${t('empty.toSources')}</button>` : `<button class="btn filled" data-act="nav" data-to="library">${t('empty.toSources')}</button>`) : `<button class="btn filled" data-act="capture">${t('today.addFirst')}</button>`}</div>`;
  const opened = (s) => s.lastOpened || s.imported;
  const sizeText = (s) => (s.type === 'article' ? t('lib.countParas', { n: ArticleSource.pasted(S.data, s.id).length }) : t(s.type === 'slides' ? 'lib.countSlides' : 'lib.countPages', { n: s.pages }));
  // How far an article was read is not known: it is read on its own site.
  const progress = (s) => (s.type === 'article' ? sizeText(s) : s.progress >= 1 ? t('lib.read', { size: sizeText(s) }) : !s.progress ? sizeText(s) : t(s.type === 'slides' ? 'lib.atSlide' : 'lib.atPage', { n: Math.max(1, Math.round(s.progress * s.pages)), total: s.pages }));
  const current = (key, id) => (wide() && S.route[key] === id ? ' aria-current="true"' : '');
  // A title the student gave stands over the question.
  const cardHead = (c) => ((c.written || []).includes('title') && c.title ? `<span><span class="head">${words(en(c.title))}</span><span class="def">${en(Content.of(c, 'text'))}</span></span>` : `<span class="head">${words(en(Content.of(c, 'text')))}</span>`);
  const cardRow = (c, notes) => LinkPages.row({ type: 'card', id: c.id }, cardHead(c), facts(notes, mastery(c.state)));
  const cardNotes = (c) => [...cardFlags(c).map((k) => t('flag.' + k)), c.origin === 'ai' && t('lib.aiProposed') + (c.edited ? t('lib.editedSuffix') : ''), ...Tasks.usedIn(S.data, c.id).map((p) => t('work.used', { project: esc(quote(shortName(p))) }))];
  const termHead = (g) => `<span class="twin"><span class="head">${en(g.term)}</span><span class="head" lang="zh">${esc(g.translation)}</span></span>`;
  const lockMark = (g, text) => `<span data-mk="lock:${g.id}" data-mv="${g.locked}">${text}</span>`;
  // What an open term shows under its headline: in the list on narrow windows, beside it on wide ones.
  const termMore = (g, more) => `<p>${lockMark(g, g.locked ? t('gloss.lockedDesc') : t('gloss.notLocked'))}</p>
      <div class="exits"><button class="btn outlined" data-act="gloss-lock" data-g="${g.id}">${g.locked ? t('gloss.unlock') : t('gloss.lock')}</button>${more || `<button class="btn text" data-act="open-link" data-ref="g:${g.id}">${t('item.more')}</button>`}</div>
      <h3 class="sect">${t('ask.sources')}</h3>${sourceRows(g.anchors)}`;

  function listing(tab, items) {
    if (tab === 'sources' && !S.data.courses.length) return nothing('empty.lib');
    if (tab === 'cards' && !S.data.cards.length) return nothing('empty.cards');
    if (tab === 'glossary' && !S.data.glossary.length) return nothing('empty.terms');
    if (!items.length && tab !== 'notes' && (tab !== 'sources' || S.route.sort === 'recent')) return `<p class="empty">${tab === 'cards' ? t('empty.noCardsState') : t('common.noneYet')}</p>`;
    if (tab === 'cards') return byCourse(items, (c) => cardRow(c, cardNotes(c)));
    if (tab === 'notes') return LinkPages.noteList(items);
    if (tab === 'glossary') {
      return byCourse(items, (g) => {
        const open = !wide() && S.ui.glossOpen === g.id;
        return `<li><button class="row trm" data-act="${wide() ? 'pick-term' : 'gloss-open'}" data-g="${g.id}"${wide() ? current('termId', g.id) : ` aria-expanded="${open}"`}>${termHead(g)}<span class="def">${en(Content.local(g.definition))}</span>${g.locked && !open ? `<span class="mark">${t('gloss.locked')}</span>` : ''}</button>${open ? `<div class="more">${termMore(g)}</div>` : ''}</li>`;
      }, 'dict');
    }
    const recent = S.route.sort === 'recent';
    const row = (s) => `<li data-mk="src:${s.id}" data-m="item"><button class="row file" data-act="${wide() ? 'pick-source' : 'open-source'}" data-src="${s.id}"${current('sourceId', s.id)}>
        <span class="head">${words(en(s.title))}</span><span class="notes"><span class="kind">${s.ocrFlag ? caution('image') : srcDetail(s)}</span><span class="prog">${progress(s)}</span><span class="seen">${recent ? esc(courseShort(s.courseId)) : t('lib.lastOpened', { date: fmtDate(opened(s)) })}${s.newVersion ? SEP + t('lib.newVersion') : ''}</span></span></button></li>`;
    if (!recent) return byCourse(items, row, '', t('empty.course'));
    const days = [...new Set(items.map(opened))].sort().reverse();
    return days.map((d) => group(fmtDate(d), '', `<ul>${items.filter((s) => opened(s) === d).map(row).join('')}</ul>`)).join('');
  }
  function libraryList(tab) {
    // The field finds while the student types (ask.js). Enter submits the form, which asks (app.js routes submit
    // to data-submit); every button in it is type="button", so none is the form's default button.
    const q = S.route.q || '', search = `<form class="search" role="search" data-submit="ask">
        ${ic('search')}<input class="q" id="lib-q" type="search" enterkeyhint="search" autocomplete="off" aria-label="${t('lib.search')}" data-input="lib-q" placeholder="${t('lib.search')}"${Ask.lang(q)} value="${esc(q)}">
        <button class="btn text" data-act="lib-clear" type="button"${q ? '' : ' hidden'}>${t('find.clear')}</button><button class="btn text" data-act="ask" type="button">${t('lib.ask')}</button></form>`;
    return `<div class="listing">${S.data.sources.length || S.data.notes.length || q ? `<div class="tools">${search}</div>` : ''}<div id="lib-under">${libraryUnder(tab)}</div></div>`;
  }
  // What stands under the search: the tab that is open, or what was found.
  function libraryUnder(tab = S.route.tab || 'sources') {
    const courses = [['', t('ask.allCourses')], ...S.data.courses.map((c) => [c.id, en(courseShort(c.id))])];
    const pick = compact() ? chooser : choice, toProgress = `<button class="btn text" data-act="go" data-to="progress">${t('nav.progress')}</button>`;
    const states = [['', t('lib.allStates')], ...Domain.STATES.map((k) => [k, stateLabel(k)])];
    LIB_CHOICES = { 'lib-course': courses, 'lib-sort': [['course', t('lib.byCourse')], ['recent', t('lib.byRecent')]], 'lib-filter': states };
    const end = tab === 'sources' ? chooser(t('lib.sort'), 'lib-sort', LIB_CHOICES['lib-sort'], S.route.sort || 'course')
      : tab === 'cards' ? `<div class="states">${chooser(t('lib.filter'), 'lib-filter', states, S.route.filter || '')}${toProgress}</div>` : '';
    const course = pick(t('lib.course'), 'lib-course', courses, S.route.course || '');
    if ((S.route.q || '').trim()) return `<div class="tools"><div class="picks">${course}</div></div>${Ask.results()}`;
    return `<div class="tools"><div class="tabrow">${tabBar(Object.entries(LIB).map(([id, l]) => [id, t(l.label)]), tab, 'lib-tab', t('nav.library'))}</div>
        ${S.data.courses.length ? `<div class="picks">${tab === 'sources' && !compact() ? `<div class="addcourse">${course}${Courses.newBtn('btn text')}</div>${end}` : `${course}${end}${tab === 'sources' ? Courses.newBtn('btn text') : ''}`}</div>` : ''}</div>
      <div role="tabpanel">${listing(tab, LIB[tab].items())}</div>`;
  }
  function library() {
    const tab = S.route.tab || 'sources';
    const head = masthead(t('nav.library'), '', 'h1', `<button class="word" data-act="graph">${t('graph.title')}</button>`), list = libraryList(tab);
    const s = tab === 'sources' && SRC(S.route.sourceId), g = tab === 'glossary' && TERM(S.route.termId), x = wide() && LinkPages.beside(S.route);
    if (wide() && s) return beside(head, 'lib:' + tab, list, `[data-src="${s.id}"]`, sourceDetail(s));
    if (x) return beside(head, 'lib:' + tab, list, x.home, x.html);
    if (wide() && g) return beside(head, 'lib:' + tab, list, `[data-g="${g.id}"]`, termDetail(g));
    return shell(page('lib:' + tab, head, list));
  }
  const inPane = (key, body) => `<div class="bar-top">${closeBtn()}</div><div class="scroll" data-keep-scroll="${key}"><div class="listing">${body}</div></div>`;
  const sourceDetail = (s) => inPane('srcd:' + s.id, LinkPages.body({ type: 'source', id: s.id }));
  const termDetail = (g) => inPane('term:' + g.id, LinkPages.body({ type: 'term', id: g.id }));
  // What stands under a source's name, in the pane and on its own page (link-pages.js). more: further buttons.
  function sourceAbout(s, more) {
    const from = (x) => x.anchors.some((a) => (P(a) || {}).sourceId === s.id);
    const cards = S.data.cards.filter(from), terms = S.data.glossary.filter(from), outline = s.outline || [], notes = S.data.notes.filter((n) => (P(n.passageId) || {}).sourceId === s.id);
    return `${facts([courseName(COURSE(s.courseId)), srcDetail(s), t('lib.imported', { date: fmtDate(s.imported) }), progress(s)])}
      <div class="exits"><button class="btn filled" data-act="open-source" data-src="${s.id}">${t('common.open')}</button>${more}</div>
      <div class="withside"><div>${cards.length ? `<h3 class="sect">${t('lib.cards')}<span>${t('lib.countCards', { n: cards.length })}</span></h3><ul>${cards.map((c) => cardRow(c, [])).join('')}</ul>` : `<p>${t('empty.noCardsSource')}</p>`}${notes.length ? `<h3 class="sect">${t('graph.notes')}<span>${t('lib.countNotes', { n: notes.length })}</span></h3><ul>${notes.map((n) => LinkPages.noteRow(n)).join('')}</ul>` : ''}</div>
        ${outline.length || terms.length ? `<aside>${outline.length ? `<h3 class="sect">${t('lib.contents')}</h3><ul>${outline.map((o) => `<li><button class="row toc" data-act="open-source" data-src="${s.id}" data-page="${o.page}"><span>${words(en(o.title))}</span><span>${t(s.type === 'slides' ? 'reader.slide' : 'reader.page', { n: o.page })}</span></button></li>`).join('')}</ul>` : ''}
          ${terms.length ? `<h3 class="sect">${t('lib.glossary')}</h3><ul>${terms.map((g) => `<li><button class="row toc" data-act="open-link" data-ref="g:${g.id}"><b>${en(g.term)}</b><span lang="zh">${esc(g.translation)}</span></button></li>`).join('')}</ul>` : ''}</aside>` : ''}</div>`;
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
    return { cls: `rs ${preset} measure-${R.measure}`, style };
  }
  function markup(p) {
    let h = esc(textOf(p));
    S.data.annotations.filter((a) => a.passageId === p.id).forEach((a) => {
      const q = esc(a.quote);
      // Color is never the only signal: screen readers hear "Highlighted: Exam", in the student's own word.
      const m = meaning(a.color);
      h = h.replace(q, `<mark class="${a.color}" title="${esc(t('reader.highlight', { m }))}" aria-description="${esc(t('reader.highlighted', { m }))}">${q}</mark>`.replace(/\$/g, '$$$$'));
    });
    // The first place where the term stands, as a whole word, never inside a tag or an entity. In a
    // Chinese text that is the Chinese term.
    S.data.glossary.filter((g) => g.anchors[0] === p.id).forEach((g) => {
      const zh = langOf(p) === 'zh' && hasCjk(textOf(p)), term = esc((zh ? g.translation : g.term).trim()).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!term) return;
      let done = false;
      h = h.replace(new RegExp(`<[^>]*>|${zh ? '' : '(?<![\\p{L}\\p{N}])'}(${term})${zh ? '' : '(?![\\p{L}\\p{N}])'}|&#?\\w+;`, 'giu'), (m, hit) => (hit && !done ? (done = true, `<b class="def">${m}</b>`) : m));
    });
    return h;
  }
  // Every locked term in one pass, the longest first, so a term is never marked inside another one's
  // mark. Saved data may hold a locked term without a translation.
  function zhText(p) {
    const h = esc((S.ui.showOriginal || {})[p.id] && p.zhOriginal ? p.zhOriginal : p.zh);
    const terms = new Map(S.data.glossary.filter((g) => g.locked && g.translation.trim()).map((g) => [esc(g.translation.trim()), g.term]));
    if (!terms.size) return h;
    const any = [...terms.keys()].sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    return h.replace(new RegExp(any, 'g'), (x) => `<span class="term-locked" title="${esc(t('reader.lockedTerm', { term: terms.get(x) }))}">${x}</span>`);
  }
  const pageTranslated = (p) => (S.data.translatedPages[p.sourceId] || []).includes(p.anchor.page);
  // A paragraph the student pasted has the place for its translation open in Both: they can write one.
  // In a source the student added there can be many paragraphs, so only a translation that exists shows there.
  const showsTranslation = (p) => (view() === 'both' && (p.kind === 'pasted' || (p.kind === 'added' && trOf(p)) || pageTranslated(p))) || !!(S.ui.revealed || {})[p.id];
  const ownTranslated = (p) => p.kind === 'pasted' || p.kind === 'added'; // no model ever translated these
  const aiTranslated = (p) => !ownTranslated(p) && !!trOf(p);
  // Translation layer: role label once per block; exceptions per paragraph (research 08, LY-15; 03, AI-4/5)
  // label: the passages the role label covers, none when a label above covers this one.
  // The markers are UI text, so they carry the UI language inside the paragraph. A Chinese original,
  // such as the student's own notes, has an English translation.
  function zhBlock(p, label) {
    if (!trOf(p)) return ReadingList.noTranslation(p);
    const own = ownTranslated(p), marks = own ? [ReadingList.ownTranslation(p)] : [];
    // The role label is the same tappable tag as everywhere else, so the details open from the page too.
    if (label && !own) marks.push(aiTag('ai.translation', false, label));
    if (p.zhEdited) {
      const showing = !!(S.ui.showOriginal || {})[p.id];
      marks.push(`<span class="tag edited">${t('ai.editedByYou')}</span><button class="linkbtn" data-act="show-ai-original" data-pid="${p.id}"${showing ? ` aria-description="${esc(t('ai.showingOriginal'))}"` : ''}>${showing ? t('ai.showYours') : t('ai.showOriginal')}</button>`);
    }
    if (p.formula) marks.push(caution('low', t('caution.formula')));
    else if (p.lowConfidence) marks.push(caution('low', p.lowConfidenceWhy ? t(p.lowConfidenceWhy.key, p.lowConfidenceWhy.p) : p.lowConfidence));
    const to = langOf(p) === 'zh' ? 'en' : 'zh';
    return `<div class="para ${to}" data-pid="${p.id}" data-tr="1"${own ? ' data-own="1"' : ''} lang="${to}">${marks.length ? `<div class="marks" lang="${uiLang()}">${marks.join('')}</div>` : ''}<span class="zt">${to === 'zh' ? zhText(p) : esc(p.en)}</span></div>`;
  }
  // Side by side only when each column keeps at least 20 em (research 08, section 4).
  // Room = window - the page margins - the supporting pane; the two columns share a 32 px gutter.
  const pageRoom = () => S.size.w - 64 - (S.ui.pane ? PANE2_W[S.wc] || 440 : 0);
  const sideBySideFits = () => hasPane() && (pageRoom() - 32) / 2 >= 20 * S.reading.size;
  // The margin with the notes stays beside two columns too, where they are wide enough without it.
  const marginFits = () => (pageRoom() - 208 - 32) / 2 >= 20 * S.reading.size;

  // A paragraph as it was written, with the student's marks: icons in front of it, or in words in the margin
  // where the page has one (css/reading.css).
  function original(p) {
    const lang = langOf(p), confusedCard = S.data.cards.find((c) => c.anchors[0] === p.id && c.state === 'confused');
    const notes = S.data.notes.filter((n) => n.passageId === p.id);
    const pmark = (icon, title, words) => `<span class="pmark" title="${esc(title)}">${ic(icon)}<span class="pmt">${words}</span></span>`;
    const note = notes.length && Links.plain(S.data, Content.of(notes[notes.length - 1], 'text'));
    const marks = (confusedCard ? pmark('m:confused', t('reader.markedConfusing'), t('reader.markedConfusing')) : '') + (note ? pmark('sticky_note_2', t('common.yourNote', { note }), en(note)) : '');
    const body = `${marks && `<span class="marks own" lang="${uiLang()}">${marks}</span>`}<span class="zt">${markup(p)}</span>`;
    return `<p class="para ${p.kind === 'summary' ? '' : 'tap '}${lang}" data-pid="${p.id}" lang="${lang}">${body}</p>`;
  }

  function reader() {
    const s = SRC(S.route.sourceId);
    if (!s) return shell(topbar({ title: t('item.gone') }));
    // An article has no pages: its link and summary, the paragraphs the student pasted, and the place to paste.
    const article = s.type === 'article', ps = S.data.passages.filter((p) => p.sourceId === s.id && p.kind !== 'summary');
    const pages = [...new Set(ps.map((p) => p.anchor.page))];
    const { cls, style } = rsAttrs();
    const mark = (p, x) => (ReturnSource.here(p.id) ? ReturnSource.mark(p.id, x) : x); // the passage of an open question
    const both = view() === 'both';
    const sbs = both && sideBySideFits();
    // The translation is labelled only where there is one, and the label names every passage it covers.
    const shownIn = (list) => list.filter((p) => showsTranslation(p) && aiTranslated(p)).map((p) => p.id), done = shownIn(ps), zh = s.language === 'zh', tongue = (l) => (article ? '' : `${SEP}${l === 'zh' ? `<span lang="zh">${t('lang.zh')}</span>` : t('lang.en')}`);
    let html = sbs && ps.length ? `<div class="colhead"><span>${t('reader.original')}${tongue(zh ? 'zh' : 'en')}</span><span>${t('reader.translation')}${tongue(zh ? 'en' : 'zh')}${done.length ? ` ${aiTag('ai.translation', false, done)}` : ''}</span></div>` : '';
    if (article) html = ReadingList.readerTop(s, (p) => mark(p, original(p))) + html;
    const slides = s.type === 'slides';
    // Until the first card of the student's own material there is one line that says how one is made.
    if (S.data.own && !S.data.cards.length && ps.length) html += `<div class="pageblock">${t('reader.howMark')}</div>`;
    pages.forEach((pg) => {
      const pp = ps.filter((p) => p.anchor.page === pg);
      const translated = pageTranslated(pp[0]);
      // data-page finds the divider for a jump to a page (after()); its text is translated.
      if (!article && s.pages > 1) html += `<div class="pg" data-page="${pg}"><span>${t(slides ? 'reader.slide' : 'reader.page', { n: pg })}</span></div>`;
      if (both && !translated && !article) {
        html += !pp.some(trOf) ? `<div class="pageblock">${t('reader.noTr')}</div>` : !pp.some(aiTranslated) ? '' : `<div class="pageblock">${t(pp.some((x) => (S.ui.revealed || {})[x.id]) ? 'reader.partTr' : slides ? 'reader.slideNotTr' : 'reader.pageNotTr', { n: pg })} <button class="btn outlined" data-act="translate-page" data-src="${s.id}" data-page="${pg}">${t(slides ? 'reader.translateSlide' : 'reader.translatePage')}</button></div>`;
      }
      let labeled = false; // in "Both", the role label shows once per page, not on every paragraph
      pp.forEach((p) => {
        // A slide heading that only repeats the divider ("Slide 14") is not shown twice (TY-M5).
        // The heading is course content, so it is compared with the English divider text.
        const lang = langOf(p), heading = p.heading && p.heading !== `${slides ? 'Slide' : 'Page'} ${pg}` ? `<h3 class="rsh" lang="${lang}">${esc(p.heading)}</h3>` : '';
        const tr = showsTranslation(p);
        const orig = original(p);
        if (sbs) html += heading + `<div class="pair ${(S.ui.pairSel === p.id) ? 'sel' : ''}">${orig}${tr ? zhBlock(p) : '<div></div>'}</div>`;
        else if (tr) { html += heading + mark(p, `<div class="inter">${orig}${zhBlock(p, !both ? [p.id] : labeled ? null : shownIn(pp))}</div>`); labeled = labeled || aiTranslated(p); }
        else html += heading + mark(p, orig);
      });
    });
    // A photographed source says what Library says about it (its text was read from the
    // image and needs verifying), not that recognition is still pending.
    if (article) html += ReadingList.pasteBox(s);
    else if (!ps.length) html = `<div class="empty"><p class="t-bm">${s.ocrFlag ? t('empty.ocr') : t('empty.noText')}</p></div>`;
    const col = `<div class="${cls}" data-keep-scroll="reader" id="rs"><div class="col ${sbs ? 'sbs' + (marginFits() ? ' noted' : '') : ''}">${html}</div></div>`;
    // "pp. 112–115", "p. 203" for one page, nothing for a source without text (TY-M1).
    const range = !pages.length || article ? '' : pages.length === 1 ? t(slides ? 'reader.rangeS' : 'reader.rangeP', { a: pages[0] })
      : t(slides ? 'reader.rangeSS' : 'reader.rangePP', { a: pages[0], b: pages[pages.length - 1] });
    // The whole screen is the page the student chose: its bars and the pane beside it too.
    const onPage = (inner) => shell(`<div class="readpage ${cls}" style="${esc(style)}">${topbar({ title: article ? ReadingList.publisher(s) : s.title, sub: range, inline: true })}${inner}</div>`);
    if (S.route.task) return onPage(ReturnSource.page(col));
    // No page actions on a source without text: nothing to view, ask about or resize. The bar
    // keeps its scrolled-away state across renders (S.ui.rbAway, after()).
    const word = (act, label, attrs = '', on = false) => `<button class="word ${on ? 'on' : ''}" data-act="${act}" ${attrs}>${label}</button>`;
    const tools = !ps.length && !article ? '' : `<div class="readerbar ${S.ui.rbAway ? 'away' : ''}" role="toolbar" aria-label="${t('reader.pageActions')}">
      <div class="cg" role="group" aria-label="${t('reader.view')}">${[['original', 'reader.original'], ['both', 'reader.both']].map(([v, l]) => cbtn(view() === v, `data-act="view" data-v="${v}"`, t(l))).join('')}</div>
      ${word('ask', t('lib.ask'), `aria-label="${t('reader.askAria')}"`)}${word('pane-or-sheet', t('reader.glossary'), 'data-pane="glossary"', wide() && S.ui.pane === 'glossary')}${word('reading-settings', t('reader.text'), '', wide() && S.ui.pane === 'reading')}${word('reader-more', t('common.more'), 'aria-haspopup="menu"')}</div>`;
    if (wide()) {
      const pane = S.ui.pane;
      const tabs = [['result', 'pane.result'], ['related', 'pane.related'], ['notes', 'pane.notes'], ['glossary', 'reader.glossary']];
      // Reading settings are a pane occupant of their own on wide screens (D6), with a plain
      // title instead of the switcher, so they never replace the Result.
      const head = pane === 'reading' ? `<h2 class="title">${t('reader.settings')}</h2>`
        : `<div class="switcher" role="tablist" aria-label="${t('pane.beside')}">${tabs.map(([id, l]) =>
          `<button class="pick chip${pane === id ? ' on' : ''}" data-word="${t(l)}" data-act="pane" data-pane="${id}" role="tab" aria-selected="${pane === id}">${t(l)}</button>`).join('')}</div>`;
      const occupant = pane === 'result' && S.ui.result ? `result:${S.ui.result.kind}:${S.ui.result.pid || ''}` : pane;
      const side = pane ? `<aside class="pane2" data-mk="pane2" data-m="level" aria-label="${t('pane.beside')}"><div class="phd">${head}
        <button class="word" data-act="pane" data-pane="" aria-label="${t('pane.close')}">${t('common.close')}</button></div><div class="pbody" data-keep-scroll="pane:${occupant}">${pane === 'reading' ? readingSettings(false) : paneBody(pane)}</div></aside>`
        : '';
      return onPage(`<div class="reader-wrap"><div class="reader">${col}${tools}</div>${side}</div>`);
    }
    return onPage(`<div class="reader">${col}${tools}</div>`);
  }
  // The student's highlights: a row that opens the passage, as long as it is there.
  const wordRows = (list) => `<ul>${list.map((x) => { const tag = P(x.passageId) ? 'button' : 'div'; return `<li><${tag} class="row"${tag === 'button' ? ` data-act="open-anchor" data-p="${esc(x.passageId)}"` : ''}><span class="t-bl">${en(x.quote)}</span>${facts([esc(anchorLabel(x.passageId))])}</${tag}></li>`; }).join('')}</ul>`;
  // The passage an action of the whole page is about, until the student has touched one.
  const firstPid = () => (S.data.passages.find((p) => p.sourceId === S.route.sourceId) || {}).id;
  function paneBody(pane) {
    if (pane === 'result') return S.ui.result ? resultView(S.ui.result) : `<div class="empty"><p>${t('empty.pane')}</p><button class="btn outlined" data-act="pane" data-pane="related">${t('pane.showRelated')}</button></div>`;
    if (pane === 'related') {
      const pid = (S.ui.sel && S.ui.sel.pid) || S.ui.focus || firstPid();
      const rel = S.data.ai.related[pid];
      if (!rel) return `<p>${t('empty.notRelated')}</p>`; // nothing was prepared, which is not the same as nothing found
      return `<p>${t('pane.relatedTo', { anchor: esc(anchorLabel(pid)) })}</p>
        ${rel.length ? `<ul class="rel">${rel.map((r, i) => `<li><p class="facts">${src(i + 1, r)}<span>${esc(anchorLabel(r))}</span></p><p class="t-bl" lang="${langOf(P(r))}">${esc(textOf(P(r)))}</p></li>`).join('')}</ul>` : `<p>${t('empty.noRelated')}</p>`}
        <div class="exits"><button class="btn text" data-act="snack" data-msg="snack.noAi" aria-disabled="true">${t('pane.compare')}</button></div>`;
    }
    if (pane === 'glossary') {
      return `<p>${t('pane.glossaryNote')}</p><ul>${S.data.glossary.map((g) => `<li class="row">${termHead(g)}<span class="def">${en(Content.local(g.definition))}</span>${g.locked ? `<span class="mark">${t('gloss.locked')}</span>` : ''}</li>`).join('')}</ul>`;
    }
    const { notes } = S.data;
    return `${notes.length ? `<h3 class="sect">${t('pane.yourNotes')}</h3><ul>${notes.map((n) => LinkPages.noteRow(n)).join('')}</ul>` : ''}${Object.keys(S.data.highlighterMeaning).map((k) => {
      const own = S.data.annotations.filter((a) => a.color === k);
      return `<h3 class="sect"><mark class="hlkey ${k}">${esc(meaning(k))}</mark></h3>${own.length ? wordRows(own) : `<p>${t('common.none')}</p>`}`;
    }).join('')}`;
  }

  // ---------- results: one view for sheet and pane ----------
  function exits(kinds, ctx) {
    const b = {
      save: `<button class="btn outlined" data-act="save-card" data-pid="${ctx.pid}" data-kind="${esc(ctx.kind || '')}">${t('exit.save')}</button>`,
      still: `<button class="btn outlined" data-act="still" data-pid="${ctx.pid}">${t('action.stillDontGet')}</button>`,
      attach: `<button class="btn text" data-act="write-note" data-pid="${ctx.pid}">${t('exit.attach')}</button>`,
    };
    return `<div class="exits">${kinds.map((k) => b[k]).join('')}</div>`;
  }
  function resultView(r) {
    const { view } = sheetOf(r.kind);
    if (view) return view(r);
    const p = r.pid && P(r.pid);
    switch (r.kind) {
      case 'confused': {
        const card = CARD(r.cardId);
        return `<div class="result"><h3>${t('res.confused')}</h3>${facts([t(r.again ? 'res.haveCard' : 'res.newCard'), esc(anchorLabel(r.pid))], mastery('confused'))}
          <div class="tf"><label for="cnote">${t('res.noteLabel')}</label><textarea id="cnote" class="grow1" rows="1"${enAttr(card.note)} data-links data-input="card-note" data-card="${card.id}">${esc(Links.toEdit(S.data, card.note))}</textarea></div>
          ${ladderFor(card) || S.data.help[card.id] ? helpBlock(card) : ""}
          <div class="exits"><button class="btn outlined" data-act="open-card" data-card="${card.id}" data-from="library">${t('res.openCard')}</button></div></div>`;
      }
      case 'translate': {
        const fromZh = hasCjk(r.text), g = S.data.glossary.find((x) => (fromZh ? x.translation.trim() === r.text : x.term.toLowerCase() === r.text.toLowerCase()));
        const w = S.data.ai.translateWord[r.text.toLowerCase()];
        return `<div class="result"><h3>${t('res.translation')}</h3>
          ${g ? `<p class="t-hs">${fromZh ? en(g.term) : `<span lang="zh">${esc(g.translation)}</span>`}</p><p>${t('res.fromGlossary')}${g.locked ? t('res.lockedSuffix') : ''}</p>`
              : w ? `<div class="aibox"><div class="hdr">${aiTag('ai.translation', false, [r.pid])}</div><p class="t-hs" lang="zh">${esc(w.translation)}</p></div>` : `<p>${t('res.cannedFew')}</p>`}
          <div class="exits">${g ? '' : `<button class="btn outlined" data-act="add-term" data-pid="${r.pid}" data-text="${esc(r.text)}">${t('res.addTerm')}</button>`}
          ${g ? `<button class="btn text" data-act="edit" data-ref="g:${esc(g.id)}">${t('res.wrongTr')}</button>` : ''}</div></div>`;
      }
      case 'explain': {
        const from = S.data.ai.explainFrom[r.pid] || [r.pid], text = S.data.ai.explain[r.pid];
        if (!text) return `<div class="result"><h3>${t('res.explain')}</h3><p class="t-bl">${t('res.explainFallback')}</p>${exits(['save', 'still'], r)}</div>`;
        return `<div class="result"><h3>${t('res.explain')}</h3><div class="aibox"><div class="hdr">${aiTag('role.explain', false, from)}</div>
          <p class="t-bm">${en(Content.local(text))}</p>
          ${sourceRows(from)}</div>${exits(['save', 'still', 'attach'], r)}</div>`;
      }
      case 'breakdown': {
        const rows = S.data.ai.breakdown[r.pid];
        if (!rows) return `<div class="result"><h3>${t('res.breakdown')}</h3><p class="t-bl">${t('res.breakdownFew')}</p>${exits(['save', 'still'], r)}</div>`;
        return `<div class="result"><h3>${t('res.breakdown')}</h3><div class="aibox"><div class="hdr">${aiTag('role.breakdown', false, [r.pid])}</div>
          <table class="steps prose"><thead><tr><th>${t('res.part')}</th><th>${t('res.whatItDoes')}</th></tr></thead><tbody>${rows.map(([a, b]) => `<tr><td>${en(a)}</td><td>${en(Content.local(b))}</td></tr>`).join('')}</tbody></table>
          </div>${exits(['save', 'still'], r)}</div>`;
      }
      case 'ask': {
        // Questions from a reading selection start at the lowest help level (research 05, PL-4).
        const tmp = { id: 'ask-' + r.pid, ladderKey: S.data.ai.ladderByPassage[r.pid], anchors: [r.pid], state: 'new' };
        return `<div class="result"><h3>${t('res.ask')}</h3>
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
        const fromZh = hasCjk(r.text); // selected in a Chinese text: it is the translation, and the English term is asked for
        const word = !fromZh && S.data.ai.translateWord[r.text.toLowerCase()], gz = F('r:gz', fromZh ? r.text : (word || {}).translation || '');
        const gd = F('r:gd', r.text.toLowerCase() === 'unit elastic' ? Content.local('Absolute elasticity exactly equal to 1.') : '');
        const lock = F('r:glock', true);
        return `<div class="result"><h3>${t('res.addTerm')}</h3>
          <div class="${tfCls('gt')}"><label for="gt">${t('res.term')}</label><input id="gt" data-input="form" data-k="r:gt" ${tfAria('gt')} value="${esc(F('r:gt', fromZh ? '' : r.text))}">${tfSup('gt')}</div>
          ${word ? `<div class="aibox"><div class="hdr">${aiTag('role.entry', false, [r.pid])}<span>${t('res.editBefore')}</span></div>` : '<div>'}
          <div class="${tfCls('gz')}"><label for="gz">${t('res.chinese')}</label><input id="gz" lang="zh" data-input="form" data-k="r:gz" ${tfAria('gz')} value="${esc(gz)}">${tfSup('gz')}</div>
          <div class="tf"><label for="gd">${t('res.definition')}</label><textarea id="gd" rows="2" style="--rows:2" data-input="form" data-k="r:gd">${esc(gd)}</textarea></div></div>
          <label class="setrow"><span class="body"><span class="t-bl">${t('res.lockThis')}</span><span>${t('res.lockThisNote')}</span></span><input type="checkbox" class="sw" id="glock" data-change="form" data-k="r:glock" ${lock ? 'checked' : ''}></label>
          <div class="exits"><button class="btn filled" data-act="save-term" data-pid="${r.pid}">${lock ? t('gloss.lock') : t('res.addTermBtn')}</button></div></div>`;
      }
      case 'note':
        // r.err is an i18n key, so the message follows a language switch.
        return `<div class="result"><h3>${t('res.note')}</h3><div class="tf ${r.err ? 'error' : ''}"><label for="nt">${t('res.yourNote')}</label>
          <textarea id="nt" rows="3" style="--rows:3" data-links data-input="form" data-k="r:note" ${r.err ? 'aria-invalid="true" aria-describedby="nt-sup"' : ''}>${esc(F('r:note'))}</textarea>
          ${r.err ? `<div class="support" id="nt-sup">${esc(t(r.err))}</div>` : ''}</div>
          <div class="exits"><button class="btn filled" data-act="save-note" data-pid="${r.pid}">${t('res.saveNote')}</button></div></div>`;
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
        return `<div class="result"><h3>${t('card.changeState')}</h3><p>${t('res.overrideNote')}</p>
          <ul class="list" role="radiogroup" aria-label="${t('res.cardState')}">${Domain.STATES.map((st) => `<li><button class="li ${pick === st ? 'sel' : ''}" role="radio" aria-checked="${pick === st}" data-act="pick-state" data-to="${st}">
            <span class="lead">${ic(UI.MASTERY[st].icon)}</span><span class="body"><span class="hd">${UI.MASTERY[st].label}</span>${card.state === st ? `<span class="sp">${t('res.current')}</span>` : ''}</span></button></li>`).join('')}</ul>
          <div class="exits"><button class="btn text" data-act="close">${t('common.cancel')}</button><button class="btn filled" data-act="do-override" data-card="${card.id}" ${pick === card.state ? 'disabled' : ''}>${t('res.change')}</button></div></div>`;
      }
      case 'reset':
        return `<div class="result"><h3>${t(S.data.own ? 'set.toSampleQ' : 'set.resetQ')}</h3><p class="t-bl">${t('set.resetWarn')}</p>
          <div class="exits"><button class="btn text" data-act="close">${t('common.cancel')}</button><button class="btn danger" data-act="do-reset">${t('set.resetYes')}</button></div></div>`;
      case 'ai-info':
        // r.role is the role label's i18n key (role.*, ai.translation). The details name the model,
        // the task, the date and the passages sent (research 03, AI-4; signature sheet, section b).
        return `<div class="result"><h3>${esc(t(r.role))}</h3>
          <ul class="ruled">${[t('res.model', { m: esc(Content.local(S.data.ai.model)) }), t('res.task', { task: esc(taskText(r.role, r.anchors)) }), t('res.madeOn', { date: fmtDate(TODAY()) }), t('res.termsApplied', { n: S.data.glossary.filter((g) => g.locked).length })].map((x) => `<li>${x}</li>`).join('')}</ul>
          ${r.anchors.length ? `<h4 class="tb-h">${t('res.passagesSent')}</h4>${sourceRows(r.anchors)}` : ''}</div>`;
    }
    return '';
  }

  // titled=false in the supporting pane, whose header already says "Reading settings".
  // A swatch carries the classes of its page, so it shows that page's own paper and ink
  // (reading.css). Auto is half a light page and half a dark one. The font names are specimens.
  function readingSettings(titled = true) {
    const R = S.reading, Aa = I18n.lang === 'zh' ? '文' : 'Aa';
    const presets = [['auto'], ['light', ''], ['sepia', 'sepia'], ['green', 'green'], ['dark', 'dark']];
    const swatch = (cls) => `<span class="rs ${cls}">${Aa}</span>`;
    const fonts = (list, key, attrs, name) => `<div class="optrow">${Object.keys(list).map((f) => `<button class="fontbtn tick${R[key] === f ? ' on' : ''}" data-act="rs-font" data-k="${key}" data-v="${esc(f)}" aria-pressed="${R[key] === f}" style="font-family:${esc(list[f])}"${attrs}>${name(f)}</button>`).join('')}</div>`;
    return `<div class="result rset">${titled ? `<h3>${t('reader.settings')}</h3>` : ''}
      <h4 class="tb-h" id="pg-l">${t('rs.page')}</h4>
      <div class="presets" role="group" aria-labelledby="pg-l">${presets.map(([id, cls]) => `<button class="preset tick${R.preset === id ? ' on' : ''}" data-act="rs-preset" data-v="${id}" aria-pressed="${R.preset === id}"><span class="swatch" aria-hidden="true">${id === 'auto' ? swatch('') + swatch('dark') : swatch(cls)}</span>${t('rs.' + id)}</button>`).join('')}</div>
      <h4 class="tb-h" id="sz-l">${t('rs.size', { n: R.size })}</h4><input type="range" class="sld" min="12" max="28" step="1" value="${R.size}" style="--p:${((R.size - 12) / 16) * 100}%" data-input="rs-size-live" data-change="rs-size" aria-labelledby="sz-l">
      <h4 class="tb-h">${t('rs.fontLatin')}</h4>${fonts(FONT_LATIN, 'fontLatin', '', en)}
      <h4 class="tb-h">${t('rs.fontCjk')}</h4>${fonts(FONT_CJK, 'fontCjk', ' lang="zh"', (f) => `<span lang="en">${esc(f)}</span> 弹性${FONT_MISSING[f] ? `<span class="fnote" lang="${uiLang()}">${esc(t(FONT_MISSING[f]))}</span>` : ''}`)}
      <h4 class="tb-h" id="lw-l">${t('rs.width')}</h4><div class="cg" role="group" aria-labelledby="lw-l">${['narrow', 'medium', 'wide'].map((m) => cbtn(R.measure === m, `data-act="rs-measure" data-v="${m}"`, t('rs.' + m))).join('')}</div>
      <div class="exits"><button class="btn outlined" data-act="go" data-to="fonttest">${t('set.compare')}</button></div></div>`;
  }

  // =====================================================================
  // PROGRESS
  // =====================================================================
  function progressScreen() {
    if (!S.data.cards.length) return shell(`${topbar({ title: t('nav.progress') })}<div class="scroll">${nothing('empty.progress')}</div>`);
    const by = S.data.courses.map((c) => ({ c, cards: S.data.cards.filter((x) => x.courseId === c.id) })).filter((x) => x.cards.length);
    // Only real moves: a passed check or a retry that keeps the state is not a move. The demo control can
    // take the day back, so a record may carry a later date than today.
    const weekAgo = Domain.addDays(TODAY(), -6);
    const moved = S.data.cards.flatMap((c) => (c.history || []).filter((h) => h.date >= weekAgo && h.date <= TODAY() && h.from !== h.to).map((h) => ({ c, h }))).sort((a, b) => b.h.date.localeCompare(a.h.date));
    const confused = S.data.cards.filter((c) => c.state === 'confused').map((c) => {
      const since = ((c.history || []).filter((h) => h.to === 'confused').slice(-1)[0] || {}).date || TODAY();
      return { c, days: Math.max(0, Domain.daysBetween(since, TODAY())) };
    });
    const bars = (cards) => { const n = Domain.stateCounts(cards); return `<div class="bars">${Domain.STATES.filter((k) => n[k]).map((k) => `<button class="bar" data-act="cards-of" data-course="${esc(cards[0].courseId)}" data-v="${k}"><span class="n">${n[k]}</span><span class="ms">${ic(UI.MASTERY[k].icon)}${stateLabel(k)}</span></button>`).join('')}</div>`; };
    return shell(`${topbar({ title: t('nav.progress') })}<div class="scroll" data-keep-scroll="progress"><div class="listing">
      ${confused.length ? group(t('prog.still'), t('lib.countCards', { n: confused.length }), `<ul>${confused.map(({ c, days }) => cardRow(c, [days === 0 ? t('prog.markedToday') : t('prog.markedAgo', { n: days })])).join('')}</ul>`) : ''}
      ${by.map(({ c, cards }) => group(courseName(c), t('lib.countCards', { n: cards.length }), bars(cards))).join('')}
      ${ReturnSource.progress()}
      ${group(t('prog.moved'), '', moved.length ? `<ul>${moved.map(({ c, h }) => `<li class="row crd"><span class="head">${words(en(Content.of(c, 'text')))}</span>${facts([fmtDate(h.date), `${stateLabel(h.from)} → ${stateLabel(h.to)}`])}</li>`).join('')}</ul>` : `<p>${t('prog.noMoves')}</p>`)}
      <div class="exits"><button class="btn filled" data-act="nav" data-to="today">${t('prog.review')}</button></div>
      </div></div>`);
  }

  // =====================================================================
  // PROJECTS
  // =====================================================================
  const projectName = (p) => Content.local(p.name);
  const shortName = (p) => projectName(p).replace(/^(Group report: |小组报告：)/, '').replace(/^./, (c) => c.toUpperCase()); // keeps the question mark
  // The student's draft sentence: hyphenated compounds ("long-run") never break at their
  // hyphen, and the source numbers stay with its last word.
  const draftText = (text, cites) => {
    const keep = (s) => esc(s).replace(/(\w+)-(\w+)/g, '<span class="nowrap">$1-$2</span>');
    return cites ? cited(text, cites, keep) : keep(text);
  };
  // A checked sentence with its status marker in front. The marker is an inline-block, which
  // Chrome may break after even before a no-break space, so it sits in one nowrap span with
  // the sentence's first word and never ends a line on its own. The marker is UI text inside
  // the student's prose, so it carries the UI language.
  const claimSpan = (d, cl, k, checked) => {
    const cites = checked && cl.evidence.length ? chips(cl.evidence) : '';
    if (!checked) return `<span class="claim">${draftText(cl.text, cites)}</span>`;
    const mark = `<span class="claimmark" data-mk="cm:${d.id}:${k}" data-mv="${cl.status}"><span class="status" lang="${uiLang()}">${t('claim.' + cl.status)}</span></span>`;
    const cut = cl.text.indexOf(' ');
    const head = cut < 0 ? draftText(cl.text, cites) : esc(cl.text.slice(0, cut));
    const tail = cut < 0 ? '' : draftText(cl.text.slice(cut), cites);
    return `<span class="claim st-${cl.status}"><span class="nowrap">${mark}${head}</span>${tail}</span>`;
  };
  const projectFacts = (p) => facts([esc(COURSE(p.courseId).code), t('proj.due', { date: fmtDate(p.due) }), ProjectWork.waiting(p), t('proj.countOpen', { n: p.questions.filter((q) => q.status !== 'resolved').length })]);
  const inside = (p) => Tasks.isMember(p, Tasks.current(S.data)); // people outside the group see the name only
  function projectsList() {
    return `${ProjectWork.acting()}<ul class="projects">${S.data.projects.map((p) => `<li><button class="row" data-act="open-project" data-project="${p.id}"${current('projectId', p.id)}><span class="head">${words(en(projectName(p)))}</span>${inside(p) ? projectFacts(p) : facts([t('work.closed')])}</button></li>`).join('')}</ul>`;
  }
  const exportBtn = (p) => `<button class="word" data-act="export-draft" data-project="${esc(p.id)}">${t('proj.export')}</button>`;
  function projects() {
    if (!S.data.projects.length) return shell(page('projects', masthead(t('nav.projects')), nothing('empty.projects')));
    const head = masthead(t('nav.projects'), t('proj.count', { n: S.data.projects.length }));
    if (wide()) {
      S.route.projectId = S.route.projectId || S.data.projects[0].id; // the first project is open from the start
      const p = S.data.projects.find((x) => x.id === S.route.projectId);
      return shell(`${head}<div class="panes"><div class="listpane"><div class="scroll">${projectsList()}</div></div>
        <div class="detailpane"><div class="phead"><div class="ttl withact"><h2 class="title">${words(en(shortName(p)))}</h2>${inside(p) ? exportBtn(p) : ''}</div></div>${projectBody(p)}</div></div>`);
    }
    return shell(page('projects', head, `<div class="pad">${projectsList()}</div>`));
  }
  function projectScreen() {
    const p = S.data.projects.find((x) => x.id === S.route.projectId);
    if (!p) return shell(topbar({ title: t('item.gone') }));
    return shell(`${topbar({ title: shortName(p), actions: inside(p) ? exportBtn(p) : '' })}${ProjectWork.acting()}${projectBody(p)}`);
  }
  function projectBody(p) {
    if (!inside(p)) return ProjectWork.closed();
    const tab = S.route.tab || 'tasks';
    let c = '';
    if (ProjectWork.tabs[tab]) c = ProjectWork.tabs[tab](p); // tasks, activity
    else if (tab === 'draft') {
      const checked = !!p.checked; // kept with the project, so a look at a source does not lose the check
      const all = p.draft.flatMap((d) => d.claims);
      const count = (st) => all.filter((x) => x.status === st).length;
      const sum = [['supported', 'proj.sumSupported'], ['partly', 'proj.sumPartly'], ['attached', 'claim.sumAttached'], ['none', 'proj.sumNone'], ['own', 'proj.sumOwn']].map(([st, key]) => [count(st), key]).filter(([n, key]) => n || !['proj.sumOwn', 'claim.sumAttached'].includes(key));
      // Each "Needs evidence" row is keyed, so the rows under one that leaves move up in place.
      c = `<div class="draft">${p.draft.map((d) => `<h3>${en(d.section)}</h3><p${enAttr(d.claims.map((cl) => cl.text).join(' '))}>${d.claims.map((cl, k) => claimSpan(d, cl, k, checked)).join(' ')}</p>`).join('')}</div>
        <div class="exits"><button class="btn filled" data-act="claim-check" data-project="${p.id}">${t('proj.runCheck')}</button>
        ${checked ? `<span class="facts" data-mk="claimsum" data-mv="${sum.map(([n]) => n).join('-')}">${sum.map(([n, key]) => `<span>${t(key, { n })}</span>`).join('')}</span>` : `<span>${t('proj.checkNote')}</span>`}</div>
        ${checked ? `<section><h3 class="sect part" id="needs-evidence" tabindex="-1">${t('proj.needs')}</h3><ul>${p.draft.flatMap((d) => d.claims.map((cl, i) => ({ d, cl, i }))).filter(({ cl }) => ['none', 'partly', 'attached'].includes(cl.status)).map(({ d, cl, i }) => `
          <li class="row" data-mk="cr:${d.id}:${i}" data-m="item"><span class="head">${en(cl.text)}</span><span class="facts"><span data-mk="crst:${d.id}:${i}" data-mv="${cl.status}">${t('claim.' + cl.status)}</span>${Ask.byStudent(cl)}</span>
          ${cl.evidence.length ? sourceRows(cl.evidence) : ''}
          <div class="exits">
            <button class="btn outlined" data-act="claim-question" data-d="${d.id}" data-i="${i}">${t('proj.createQ')}</button>
            <button class="btn text" data-act="claim-search" data-d="${d.id}" data-i="${i}">${t('proj.searchAll')}</button>${(cl.mine || []).length ? `
            <button class="btn text" data-act="claim-detach" data-d="${d.id}" data-i="${i}">${t('claim.detach')}</button>` : ''}
            <button class="btn text" data-act="claim-own" data-d="${d.id}" data-i="${i}">${t('proj.markOwn')}</button></div>
          </li>`).join('') || `<li class="row">${t('proj.allDone')}</li>`}</ul></section>` : ''}`;
    } else if (tab === 'board') {
      // One column for each state, under each other on phones. A question made by the claim check
      // is stored as a key and the claim (q.claim), so it follows the UI language; the others are
      // the group's own words, and the sample's have a Chinese version.
      const item = (q) => `<li class="row" data-mk="q:${q.id}" data-m="item"><span class="head" data-mk="qst:${q.id}" data-mv="${q.status}">${q.claim ? t('proj.findEvidence', { q: quote(en(q.claim)) }) : en(Content.local(q.text))}</span>
        ${facts([en(ProjectWork.name(p, q.owner)), q.fromClaim && t('proj.fromCheck')])}
        ${q.evidence ? `<span class="facts">${chips(q.evidence)}<span>${esc(anchorLabel(q.evidence[0]))}</span></span>` : ''}
        ${q.status !== 'resolved' ? `<button class="btn text" data-act="resolve" data-q="${q.id}">${t('proj.resolve')}</button>` : ''}</li>`;
      c = `<div class="board">${['open', 'checking', 'resolved'].map((st) => {
        const list = p.questions.filter((q) => q.status === st);
        return `<section><h3 class="sect">${t('board.' + st)}<span>${list.length}</span></h3><ul>${list.map(item).join('') || `<li class="row">${t('common.none')}</li>`}</ul></section>`;
      }).join('')}</div>
        <div class="exits"><button class="btn outlined" data-act="talk">${t('proj.paste')}</button></div>`;
    } else {
      c = `<ul>${p.members.map((m) => `<li class="row"><span class="head">${en(ProjectWork.name(p, m.id))}</span>${facts([m.id === Tasks.current(S.data) ? t('proj.sharingOff') : t('proj.notShared')])}</li>`).join('')}</ul>
        <p class="after">${t('proj.whoCan')}</p>`;
    }
    return `${tabBar([['tasks', t('work.tasks')], ['draft', t('proj.draft')], ['board', t('proj.board')], ['activity', t('work.activity')], ['members', t('proj.members')]], tab, 'proj-tab', t('proj.tabs'))}<div class="scroll" data-keep-scroll="proj:${p.id}:${tab}"><div class="listing projbody">${c}</div></div>`;
  }

  // =====================================================================
  // SETTINGS, FONT TEST
  // =====================================================================
  const defaultUrl = (style) => `https://opencode.ai/inference/go/${style === 'anthropic' ? 'anthropic' : 'openai'}/v1`;
  const provider = () => Object.assign({ name: 'OpenCode Go', style: 'openai-chat', url: '', headers: 'x-opencode-session: (new id per conversation)' }, S.data.provider);
  const setProvider = (values) => { S.data.provider = Object.assign(provider(), values); };
  const setGo = (act, name, sub, attrs = '', end = '') => `<button class="setrow" data-act="${act}" ${attrs}><span class="body"><span class="t-bl">${name}</span><span>${sub}</span></span>${end}</button>`;
  const API = [['openai-chat', 'Chat', 'OpenAI Chat Completions'], ['openai-resp', 'Responses', 'OpenAI Responses API'], ['anthropic', 'Anthropic', 'Anthropic Messages API']];
  function settingsScreen() {
    const pv = provider();
    return shell(`${topbar({ title: t('set.title') })}<div class="scroll" data-keep-scroll="settings"><div class="listing">
      ${Account.settings()}
      ${group(t('set.reading'), '', setGo('reading-settings', t('set.pageFonts'), [en(S.reading.fontLatin), en(S.reading.fontCjk), t('set.textSize', { n: S.reading.size })].join(SEP))
        + setGo('go', t('set.compare'), t('set.compareSub'), 'data-to="fonttest"'))}
      ${group(t('set.ai'), '', setGo('go', t('set.provider'), [en(pv.name), en(API.find(([k]) => k === pv.style)[1])].join(SEP), 'data-to="provider"')
        + S.data.courses.map((c) => `<label class="setrow"><span class="body"><span class="t-bl">${courseName(c)}</span><span>${t('set.neverSend')}</span></span><input type="checkbox" class="sw" data-change="never-send" data-course="${c.id}" ${c.neverSend ? 'checked' : ''}></label>`).join('')
        + `<p class="settext">${t('set.privacyText')}</p>`)}
      ${group(t('set.data'), '', setGo('export-sessions', t('set.export'), t('set.exportSub')) + setGo('reset', t(S.data.own ? 'set.toSample' : 'set.reset'), t('set.resetSub')) + (S.data.own ? '' : setGo('own-start', t('own.title'), t('own.text'))))}
      </div></div>`);
  }
  // The service that answers. Its settings are kept (S.data.provider) as they are typed; the key is not
  // stored by the prototype. The base URL follows the API style until the student edits it.
  function providerScreen() {
    const pv = provider(), style = pv.style;
    return shell(`${topbar({ title: t('set.provider') })}<div class="scroll" data-keep-scroll="provider"><div class="listing"><div class="form">
        <div class="tf"><label for="pn">${t('set.name')}</label><input id="pn" data-input="prov" data-k="name" value="${esc(pv.name)}"></div>
        <div class="fieldgroup"><span class="fieldlabel" id="api-l">${t('set.apiStyle')}</span><div class="cg" role="group" aria-labelledby="api-l">${API.map(([k, l, title]) => cbtn(style === k, `data-act="api-style" data-v="${k}" title="${title}"`, l)).join('')}</div></div>
        <div class="tf"><label for="pu">${t('set.baseUrl')}</label><textarea id="pu" class="grow1" rows="1" inputmode="url" autocapitalize="off" spellcheck="false" data-input="prov" data-k="url">${esc(pv.url || defaultUrl(style))}</textarea></div>
        <div class="tf"><label for="ph">${t('set.headers')}</label><textarea id="ph" class="grow1" rows="1" autocapitalize="off" spellcheck="false" data-input="prov" data-k="headers">${esc(pv.headers)}</textarea></div>
        <div class="tf"><label for="pk">${t('set.key')}</label><input id="pk" type="password" data-input="form" data-k="set:pk" value="${esc(F('set:pk'))}" autocomplete="off" aria-describedby="pk-sup"><div class="support" id="pk-sup">${t('set.keyNote')}</div></div>
        <div class="exits"><button class="btn outlined" data-act="snack" data-msg="snack.noAi" aria-disabled="true">${t('set.test')}</button></div></div>
      ${group(t('set.models'), '', ['fast', 'strong'].map((k) => setGo('snack', t('set.' + k), t(`set.${k}Sub`), 'data-msg="snack.noAi" aria-disabled="true"', `<span class="tag na">${t('acc.na')}</span>`)).join(''))}
      </div></div>`);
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
  // The letter before an answer to choose from, as on a printed question sheet.
  const optMark = (i) => `<span class="n" aria-hidden="true">${'ABCD'[i]}</span>`;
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
        <div class="optrow" role="group" aria-label="${t('ft.other')}">${Object.keys(FONT_LATIN).filter((f) => f !== A).map((f) => `<button class="fontbtn tick${B === f ? ' on' : ''}" data-act="ft-other" data-f="${esc(f)}" aria-pressed="${B === f}" style="font-family:${esc(FONT_LATIN[f])}">${en(f)}</button>`).join('')}</div>
        <p>${t('ft.rule')}</p>
        <div class="exits"><button class="btn filled" data-act="ft-start">${t('common.start')}</button></div>`;
    } else if (st.i < FT_PASSAGES.length) {
      const p = FT_PASSAGES[(st.i + st.rot) % FT_PASSAGES.length];
      const f = FT_ORDER[st.i] === 'A' ? A : B;
      const step = `<p>${t('ft.passage', { i: st.i + 1, total: FT_PASSAGES.length })}</p>`;
      if (!st.answering) {
        body = `${step}<p class="ft-pass" lang="en" style="font-family:${esc(FONT_LATIN[f])}">${esc(p.text)}</p>
          <div class="exits"><button class="btn filled" data-act="ft-done">${t('ft.done')}</button></div>`;
      } else {
        body = `${step}<p class="t-tl" lang="en">${esc(p.q)}</p><div class="mc" lang="en">${p.a.map((a, j) => `<button class="opt" data-act="ft-answer" data-j="${j}">${optMark(j)}<span>${esc(a)}</span></button>`).join('')}</div>`;
      }
    } else {
      const r = ftResult(st);
      const winner = r.suggest ? B : A;
      if (r.skimmed) body = `<p class="t-tl">${t('ft.again')}</p><p class="t-bm">${t('ft.skimmed')}</p><div class="exits"><button class="btn filled" data-act="ft-start">${t('ft.startAgain')}</button><button class="btn text" data-act="back">${t('ft.keep', { f: esc(A) })}</button></div>`;
      else
      body = `<p class="t-tl">${r.suggest ? t('ft.suggest', { f: fontSpan(B) }) : t('ft.noDiff', { f: fontSpan(A) })}</p>
        <table class="steps prose"><thead><tr><th>${t('ft.round')}</th><th style="font-family:${esc(FONT_LATIN[A])}">${esc(A)}</th><th style="font-family:${esc(FONT_LATIN[B])}">${esc(B)}</th></tr></thead><tbody>
        ${r.pairs.map((p, k) => `<tr><td>${k + 1}</td><td>${t('ft.wpm', { n: p.a })}</td><td>${t('ft.wpm', { n: p.b })}${p.bWins ? SEP + t('ft.faster') : ''}</td></tr>`).join('')}
        <tr><td>${t('ft.correct')}</td><td>${t('ft.ofFour', { n: r.okA })}</td><td>${t('ft.ofFour', { n: r.okB })}</td></tr></tbody></table>
        <p>${t('ft.summary', { f: esc(B), n: r.wins })}</p>
        <div class="exits">${r.suggest ? `<button class="btn filled" data-act="ft-use" data-f="${esc(B)}">${t('ft.use', { f: esc(B) })}</button><button class="btn text" data-act="back">${t('ft.keep', { f: esc(A) })}</button>` : `<button class="btn filled" data-act="back">${t('ft.keep', { f: esc(winner) })}</button>`}</div>`;
    }
    return shell(`${topbar({ title: t('set.compare') })}<div class="scroll"><div class="block"><div class="fonttest">${body}</div></div></div>`);
  }

  // =====================================================================
  // ROUTER, OVERLAY, AFTER
  // =====================================================================
  // Every page by its route name, and the section it belongs to: an id from DEST or a function of the
  // route. Other files add theirs with Screens.add.
  const ROUTES = {
    library: { view: library, dest: 'library' },
    reader: { view: reader, dest: 'library', bare: true },
    progress: { view: progressScreen, dest: 'library' },
    projects: { view: projects, dest: 'projects' },
    project: { view: projectScreen, dest: 'projects' },
    settings: { view: settingsScreen, bare: true },
    provider: { view: providerScreen, bare: true, up: () => ({ name: 'settings' }) },
    fonttest: { view: fontTest, bare: true, up: () => ({ name: 'settings' }) },
  };

  function render(state) {
    S = state;
    ReadingList.fit();
    // Wide layouts show a card inside Today's list-detail, and a project inside Projects.
    if (wide() && S.route.name === 'card' && (S.route.from || 'today') === 'today') S.route = { name: 'today', cardId: S.route.cardId };
    if (wide() && S.route.name === 'project') S.route = { ...S.route, name: 'projects' };
    // Turned upright, what was open beside a list becomes a page of its own, with the list behind it.
    const { name, cardId, projectId, termId } = S.route;
    if (!wide() && ((name === 'today' && cardId) || (name === 'projects' && projectId))) {
      if ((S.history[S.history.length - 1] || {}).name !== name) S.history.push({ name });
      S.route = cardId ? { name: 'card', cardId, from: 'today', queue: todayIds() } : { ...S.route, name: 'project' };
    } else if (!wide() && name === 'library' && termId) { S.ui.glossOpen = termId; delete S.route.termId; }
    else if (!wide() && name === 'library' && LinkPages.shown(S.route)) {
      const { cardId: card, noteId: note, ...list } = S.route;
      S.history.push(list); S.route = card ? { name: 'cardinfo', cardId: card } : { name: 'note', noteId: note };
    }
    if (S.root) {
      // The student's own prose outside the reader (project draft) follows the reading font and size (TY-M3).
      S.root.style.setProperty('--rs-font-latin', FONT_LATIN[S.reading.fontLatin]);
      S.root.style.setProperty('--rs-size', S.reading.size + 'px');
      // One stack for mixed text: the student's Latin face, then their Chinese face for the characters it lacks.
      S.root.style.setProperty('--rv-font', `'${S.reading.fontLatin}', ${FONT_CJK[S.reading.fontCjk]}`);
      S.root.style.setProperty('--pane2-w', (PANE2_W[S.wc] || 400) + 'px');
    }
    return (ROUTES[S.route.name] || ROUTES.today).view();
  }

  // Results by kind (S.ui.result.kind). A kind that needs nothing special has no entry.
  //   label    i18n key of the name for screen readers and, without a title in the view, of the sheet
  //   modal    a decision, not a reading aid: with a scrim (OV-11, MF-6)
  //   own      the view carries its own Cancel / confirm row
  //   tall     a form or a long result: opens at a taller partial height (OV-13)
  //   long     the view's title needs the full width: it stays in the body, under the label
  //   view(r)  draws it, for kinds that other files add with Screens.add; the rest are in resultView()
  const SHEETS = {
    confused: { tall: true }, ask: { tall: true }, calc: { tall: true }, glossary: { tall: true }, notes: { tall: true },
    addterm: { label: 'res.addTerm', tall: true },
    note: { label: 'res.note', tall: true },
    reading: { label: 'reader.settings', tall: true },
    override: { label: 'card.changeState', modal: true, own: true, tall: true },
    reset: { label: 'set.reset', modal: true, own: true },
  };
  const sheetOf = (kind) => SHEETS[kind] || {};
  // Shown beside the text on wide windows. Reading settings have a pane of their own there.
  const besideText = (kind) => kind !== 'reading' && !sheetOf(kind).modal;
  const inReaderPane = () => hasPane() && S.route.name === 'reader' && S.ui.result && besideText(S.ui.result.kind);
  function overlay(state) {
    S = state;
    let h = '';
    const u = S.ui;
    if (u.result && !inReaderPane()) {
      const r = u.result, { label: name = 'common.result', modal, own, tall, long } = sheetOf(r.kind);
      const label = t(name);
      // One sheet and one dialog at a time: another result in an open sheet just takes its place.
      if (wide() && (S.route.name !== 'reader' || modal)) {
        h += `<div class="scrim" data-act="close"></div><section class="dialog" role="dialog" aria-modal="true" aria-label="${esc(label)}" data-mk="dialog" data-m="level" data-keep-scroll="dialog:${esc(r.kind)}">${resultView(r)}${own ? '' : `<div class="acts"><button class="btn text" data-act="close">${t('common.close')}</button></div>`}</section>`;
      } else {
        // Standard bottom sheet: no scrim, partial height first, the source quote pinned on top.
        // Decisions open as modal sheets: a scrim, and taps outside only dismiss. A short one shows all
        // it has, so it offers no larger size.
        const quote = r.text || (r.pid && P(r.pid) ? textOf(P(r.pid)) : '');
        const view = resultView(r);
        // Without a quote, the result's title moves into the header row, beside the two words that
        // resize and close the sheet. CSS hides the original h3 only on .titled sheets.
        const title = !quote && !long && (view.match(/^<div class="result[^"]*"><h3>([\s\S]*?)<\/h3>/) || [])[1];
        const cls = ['sheet', tall && 'tall', u.sheetFull && 'fullh', title && 'titled'].filter(Boolean).join(' ');
        const id = `${esc(r.kind)}:${esc(r.pid || r.cardId || '')}`;
        h += `${modal ? '<div class="scrim" data-act="close"></div>' : ''}<section class="${cls}" role="dialog" ${modal ? 'aria-modal="true"' : ''} aria-label="${esc(label)}" data-mk="sheet" data-m="level">
          <div class="shead">${quote ? `<button class="squote" data-act="open-anchor" data-p="${esc(r.pid)}"><span class="sqt" lang="${/[\u3400-\u9fff]/.test(quote) ? 'zh' : 'en'}">${esc(quote)}</span></button>` : `<h2 class="stitle">${title || label}</h2>`}
          ${modal && !tall ? '' : `<button class="word" data-act="sheet-size">${t(u.sheetFull ? 'sheet.shrink' : 'sheet.expand')}</button>`}<button class="word" data-act="close">${t('common.close')}</button></div>
          <div class="sbody" data-keep-scroll="sheet:${id}">${view}</div></section>`;
      }
    }
    // The selection's overflow menu replaces its toolbar, as Android's text toolbar does (OV-8).
    if (u.sel && !(u.menu && u.menu.pid)) h += selToolbar(u.sel);
    if (u.menu) h += menu(u.menu);
    // AI details stack above whatever result is open, so closing them returns to it (OV-12).
    if (u.dialog) {
      // One action row (OV-18): Regenerate and Close together, at the end.
      h += `<div class="scrim dlg" data-act="close-dialog"></div><section class="dialog stacked" role="dialog" aria-modal="true" aria-label="${esc(u.dialog.role ? t(u.dialog.role) : t('common.details'))}" data-mk="dialog2" data-m="level">${resultView(u.dialog)}
        <div class="acts"><button class="btn text" data-act="snack" data-msg="snack.noAi" aria-disabled="true">${t('res.regenerate')}</button><button class="btn text" data-act="close-dialog">${t('common.close')}</button></div></section>`;
    }
    return h;
  }
  // The snackbar renders into #snackhost on its own (app.js), never with the overlay.
  // s.text is an i18n key (with s.params), a state-change result ({ why, reason }), or
  // plain text; it is worded at render time, so a language switch rewords an open snack.
  const snackText = (s) => (s.text && typeof s.text === 'object' ? whyText(s.text) : I18n.has(s.text) ? t(s.text, s.params || {}) : String(s.text || ''));
  const snack = (s) => `<div class="snack" role="status"><span class="stx">${en(snackText(s))}</span>${s.undo ? `<button class="word undo" data-act="undo">${t('common.undo')}</button>` : ''}<button class="word" data-act="close-snack">${t('common.ok')}</button></div>`;

  // Platform text-selection toolbar with the study actions first (research 08, section 5).
  // The template only estimates the position; place() measures the rendered bar and puts it
  // beside the selection inside the reading area (OV-9).
  function selToolbar(sel) {
    const x = Math.max(8, Math.min(sel.x - 160, S.size.w - 8 - 320));
    const above = sel.y - 56 >= 104;
    const y = above ? sel.y - 56 : sel.y2 + 8;
    return `<div class="seltb" role="toolbar" aria-label="${t('sel.toolbar')}" style="left:${Math.round(x)}px;top:${Math.round(y)}px">
      <button class="fa" data-act="sel-confused">${t('action.dontGet')}</button>
      <button class="fa" data-act="sel-translate">${t('sel.translate')}</button>
      <button class="fa" data-act="sel-explain">${t('sel.explain')}</button>
      <button class="fa" data-act="sel-more" aria-label="${t('sel.more')}">${t('common.more')}</button></div>`;
  }
  function menuItems(m) {
    if (m.kind === 'choose') return LIB_CHOICES[m.act];
    const p = m.pid && P(m.pid);
    return m.kind === 'reader'
      ? [['related', t('res.related')], ['notes', t('res.notes')], ['find', t('menu.find')], ['about', t('item.aboutSource')]]
      : [['addterm', t('res.addTerm')], ['breakdown', t('menu.breakdown')], ['ask', t('menu.ask')],
        ...(p && p.formula ? [['calc', t('res.calc')]] : []),
        ['hl-y', t('menu.highlight', { m: meaning('y') })], ['note', t('menu.addNote')], ['related', t('res.related')], ['copy', t('menu.copy')]];
  }
  // Overflow menus. The reader menu opens upward from the word More; the selection menu takes the
  // toolbar's place and grows away from the selection (OV-8). place() sets the final spot.
  function menu(m) {
    const items = menuItems(m);
    const a = m.anchor || { x: 8, y: 104, r: 216, b: 152 };
    const H = items.length * 48 + 8;
    const up = m.kind === 'reader' || m.dir === 'up';
    const y = m.kind === 'reader' ? a.y - 8 - H : up ? a.b - H : a.y;
    const x = Math.max(8, Math.min(a.r - 200, S.size.w - 208));
    return `<div class="menu" role="menu" aria-label="${m.kind === 'choose' ? esc(m.label) : t(m.kind === 'reader' ? 'menu.reader' : 'sel.menu')}" style="left:${Math.round(x)}px;top:${Math.round(Math.max(8, y))}px" data-mk="menu:${m.kind || 'sel'}" data-m="level">${items.map(([k, l]) => m.kind === 'choose' ? `<button class="mi${m.cur === k ? ' on' : ''}" role="menuitemradio" aria-checked="${m.cur === k}" data-act="chosen" data-v="${k}">${l}</button>` : `<button class="mi" role="menuitem" data-act="mi" data-k="${k}">${esc(l)}</button>`).join('')}</div>`;
  }

  // ---------- overlay geometry ----------
  // Layout top of an element, where it rests.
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
    root.querySelectorAll('#overlay .sheet, #appbody .tasksheet').forEach((sh) => { if (sh.offsetHeight) lim = Math.min(lim, layoutTop(sh, root)); });
    return { x: A.x + 8, y: A.y + 8, r: A.r - 8, b: lim - 8 };
  }
  const selRect = (sel, root) => { const b = box(sel.getRangeAt(0), root); return { x: b.x + b.w / 2, y: b.y, y2: b.b }; };
  // The live selection rect, while the browser still holds the selection inside the text.
  function liveSelRect(root) {
    const s = window.getSelection();
    if (!s || !s.rangeCount || s.isCollapsed) return null;
    const rs = root.querySelector('#rs');
    if (!rs || !rs.contains(s.anchorNode)) return null;
    const r = s.getRangeAt(0).getBoundingClientRect();
    if (!r.width && !r.height) return null;
    return selRect(s, root);
  }
  const TALL_H = 0.74; // the height of .sheet.tall in components.css
  let rsScrolling = 0; // timer id while the text scrolls: the toolbar stays hidden (OV-M1)
  // Second pass after every render: measure the rendered toolbar and menu and place them.
  function place(state, root) {
    S = state;
    root = root || S.root;
    if (!root) return;
    try {
      // A standard sheet whose content would fit at the taller partial height opens at that
      // height, so its last action never rests half under the gesture bar.
      const sh = root.querySelector('#overlay .sheet:not(.tall, .fullh)');
      const sb = sh && sh.querySelector('.sbody');
      if (sb && sb.scrollHeight > sb.clientHeight + 1 && sh.offsetHeight + sb.scrollHeight - sb.clientHeight <= root.clientHeight * TALL_H) sh.classList.add('tall');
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
          // 8 px above the reader's bar, right edges aligned with More.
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
        mn.style.left = Math.round(m.kind === 'choose' ? Math.min(Math.max(8, a.x - 16), R.r - W) : Math.max(R.x, Math.min(a.r - W, R.r - W))) + 'px';
      }
    } catch (e) { if (!place.warned) { place.warned = true; console.warn('place()', e); } }
  }

  let shown = null, placeSaving = 0;
  function after(state, root) {
    S = state;
    S.root = root;
    const body = root.querySelector('#appbody');
    if (body) body.className = `appbody wc-${S.wc} ${compact() ? 'col' : ''}`;
    // Of words that scroll sideways the chosen one is in sight, whole.
    root.querySelectorAll('#appbody :is(.tabs, .picks .optrow, .switcher)').forEach((row) => {
      const on = row.querySelector('.on, [aria-selected="true"]');
      if (!on || row.scrollWidth <= row.clientWidth) return;
      const a = box(on, root), b = box(row, root), past = Math.max(0, a.r + 24 - b.r) || Math.min(0, a.x - 24 - b.x);
      if (past) row.scrollLeft += past;
    });
    // Scrolls the app makes itself (a jump to a paragraph or page, the reading anchor put back)
    // re-sync the reader toolbar's scroll watch, so they never count as the student scrolling.
    const progScroll = (sc) => { if (sc && sc._rbSync) sc._rbSync(); };
    const scrollTo = (pid, flash) => requestAnimationFrame(() => {
      const el = root.querySelector(`#appbody .rs [data-pid="${pid}"]:not([data-tr])`);
      const sc = root.querySelector('#rs');
      if (!el || !sc) return;
      // A third down the page, or higher when the whole paragraph would not fit there.
      const sheetOpen = S.ui.result && !inReaderPane(), p = box(el, root), top = box(sc, root).y;
      sc.scrollTop += p.y - top - Math.max(16, Math.min(sheetOpen ? 16 : sc.clientHeight / 3, readArea(root).b - top - p.h));
      progScroll(sc);
      if (flash) el.classList.add('flash');
    });
    // While a bottom sheet is open, pad the text so even the last paragraph can sit above it.
    const rsEl = root.querySelector('#rs');
    if (rsEl) rsEl.style.paddingBottom = S.ui.result && !inReaderPane() ? Math.round(S.size.h * TALL_H) + 'px' : '';
    // Original <-> Both: the paragraph the student was reading keeps its place on screen,
    // although translations are now inserted (or removed) above it. A shorter page can end before the
    // paragraph reaches its place, so the place is remembered, with the scroll position it got (put).
    if (rsEl && S.ui.viewAnchor) {
      const { pid, off } = S.ui.viewAnchor; delete S.ui.viewAnchor;
      const p = rsEl.querySelector(`.para[data-pid="${CSS.escape(pid)}"]:not([data-tr])`);
      if (p) { rsEl.scrollTop += box(p, root).y - box(rsEl, root).y - off; S.route.at = { pid, off, put: rsEl.scrollTop }; progScroll(rsEl); }
    }
    if (S.route.flash) { const pid = S.route.flash; delete S.route.flash; scrollTo(pid, !ReturnSource.here(pid)); }
    if (S.ui.scrollToPid) { const pid = S.ui.scrollToPid; delete S.ui.scrollToPid; scrollTo(pid, false); }
    if (S.route.page && S.route.name === 'reader') {
      const pg = S.route.page; delete S.route.page;
      requestAnimationFrame(() => {
        // By data-page, not by the divider's text, which is translated ("Page 113", "第 113 页").
        const div = root.querySelector(`.pg[data-page="${CSS.escape(String(pg))}"]`);
        if (div) { div.scrollIntoView({ block: 'start' }); progScroll(root.querySelector('#rs')); }
      });
    }
    // Beside an open page the list shows the row it was opened from.
    const here = root.querySelector('#appbody .listpane .row[aria-current]'), id = here && (here.dataset.card || here.dataset.src || here.dataset.g || here.dataset.ref || here.dataset.article);
    if (here && id !== shown) here.scrollIntoView({ block: 'nearest' });
    shown = id;
    // The reader's bar steps aside while the student scrolls down through the text and comes
    // back on any scroll up or at the end (OV-17).
    // The state is kept in S.ui.rbAway, so a re-render draws the bar where it was (reader()).
    if (rsEl && !rsEl.dataset.rbWatch) {
      rsEl.dataset.rbWatch = 1; // after() also runs again for the same DOM (openResult)
      const rb = root.querySelector('#appbody .readerbar');
      let y = rsEl.scrollTop;
      rsEl._rbSync = () => { y = rsEl.scrollTop; };
      // The place in the text travels with the route, so a reload or a turned tablet comes back to it.
      rsEl.addEventListener('scroll', () => {
        if (S.route.at && S.route.at.put === rsEl.scrollTop) return; // the app put it there, the student did not scroll
        clearTimeout(placeSaving);
        placeSaving = setTimeout(() => { if (rsEl.isConnected) { S.route.at = readingAt(); App.persist(); } }, 300);
      }, { passive: true });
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
    afters.forEach((f) => f(S.route, root));
  }

  // ---------- selection and paragraph taps ----------
  function onSelection(state, root, ev) {
    S = state;
    if (S.route.name !== 'reader') return;
    const t = ev && ev.target;
    if (t && t.closest && t.closest('.seltb, .menu, .sheet, .pane2, .phead, .readerbar, .scrim, .snack, .dialog, button, a')) return;
    const sel = window.getSelection();
    const para = t && t.closest && t.closest('.rs [data-pid]');
    // A drag that starts in a paragraph may end in the margin: the selection names the paragraph.
    const an = sel && !sel.isCollapsed && sel.anchorNode;
    const selPara = para || (an && (an.nodeType === 1 ? an : an.parentElement).closest('.rs [data-pid]'));
    if (sel && !sel.isCollapsed && selPara && sel.toString().trim()) {
      const text = sel.toString().trim();
      S.ui.sel = { pid: selPara.dataset.pid, text, ...selRect(sel, root) };
      S.ui.menu = null; S.ui.focus = selPara.dataset.pid;
      App.closeSnack(); // a notice would lie over the toolbar of a selection low on the page
      App.log('select', { passage: selPara.dataset.pid, chars: text.length });
      App.renderOverlay();
      return;
    }
    // A tap that only dismisses a menu or the selection toolbar does nothing else (OV-14).
    if ((S.ui.sel || S.ui.menu) && (!sel || sel.isCollapsed)) { S.ui.sel = null; S.ui.menu = null; App.renderOverlay(); return; }
    // The student's own text in the language of the app needs no translation: a tap takes the whole paragraph.
    if (para && !S.ui.sel && !S.ui.menu && ((p) => p.kind === 'added' && !trOf(p) && langOf(p) === I18n.lang)(P(para.dataset.pid)) && !sel.toString()) { sel.selectAllChildren(para); onSelection(S, root, ev); return; }
    if (para && P(para.dataset.pid).kind === 'summary') return; // written in both languages: no translation to show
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
  const PANE_FIRST = '#appbody .pane2 .pbody :is(input, textarea, button)'; // when the pane was open already
  const openResult = (r) => {
    S.ui.result = r; S.ui.sel = null; S.ui.menu = null; S.ui.sheetFull = false; S.ui.dialog = null;
    clearResultForm();
    if (r.pid) S.ui.scrollToPid = r.pid;
    if (hasPane() && S.route.name === 'reader' && besideText(r.kind)) { S.ui.pane = 'result'; App.focusAfter(PANE_FIRST); App.render(); }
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
  const asName = (f) => quote(f.length > 90 ? f.slice(0, 88) + '…' : f), firstSentence = (pid) => asName(sentences(P(pid))[0]);
  const cardBase = (pid, text, note) => {
    const p = P(pid);
    return { id: Store.newId('c'), courseId: SRC(p.sourceId).courseId, type: 'question', text, note: note || '', anchors: [pid], state: 'new', origin: 'student', edited: false, due: Plan.firstDay(S.data, TODAY()), ladderKey: S.data.ai.ladderByPassage[pid] || null, history: [] };
  };
  // A few selected words name the question. More than that is named by the sentence it begins in, whole: a
  // question that breaks off in the middle of one is no question. A paragraph is named by its first sentence.
  const wordsOf = (pid, text) => {
    const flat = (x) => String(x || '').replace(/\s+/g, ' ').trim(), s = flat(text), few = s.length <= (hasCjk(s) ? 16 : 40);
    if (s.length < 2 || flat(textOf(P(pid))) === s) return firstSentence(pid);
    const from = few ? null : sentences(P(pid)).find((x) => { const y = flat(x); return y.includes(s) || s.startsWith(y) || [...y].some((c, i) => y.length - i > 3 && s.startsWith(y.slice(i))); });
    return from ? asName(flat(from)) : s.length <= 60 ? quote(s) : firstSentence(pid);
  };
  // "I don't get this": a confusion card, marked confused at once (T2). The same words of the same passage are the
  // same card: it is marked again, and no second one is made.
  const newCardFromPassage = (pid, text) => {
    const marked = wordsOf(pid, text), q = t('card.passageIDontGet', { q: marked }), have = S.data.cards.find((c) => c.anchors[0] === pid && (c.marked === marked || c.text === q));
    const { card, why } = Domain.transition(have || cardBase(pid, q), { type: 'mark-confused' }, TODAY());
    if (have) { if (why) updateCard(card); return Object.assign({ again: true }, card); }
    S.data.cards.push(Object.assign(card, { marked })); // the title is in one language and can be rewritten
    App.log('card-created', { card: card.id, passage: pid });
    return card;
  };
  // "Save as card" on a result: a new card that says what it is for, with no confusion mark.
  const SAVED_AS = { explain: (pid) => t('card.savedExplain', { q: firstSentence(pid) }), breakdown: (pid) => t('card.savedBreakdown', { q: firstSentence(pid) }), calc: (pid) => t('card.savedCalc', { q: firstSentence(pid) }), ask: (pid) => t('card.savedAsk', { q: firstSentence(pid) }) };
  // A question made from something the student saw elsewhere (project-work.js): new, with its passages.
  const addCard = (anchors, text, more) => {
    const card = Object.assign(cardBase(anchors[0], text), { anchors, ladderKey: null }, more);
    S.data.cards.push(card);
    App.log('card-created', { card: card.id, passage: anchors[0], from: 'project' });
    return card;
  };
  const newSavedCard = (pid, kind) => {
    const card = cardBase(pid, (SAVED_AS[kind] || SAVED_AS.explain)(pid));
    card.history = [{ date: TODAY(), from: 'new', to: 'new', event: 'save', reason: 'Saved by you from a result, with its source anchors.', why: { key: 'saved', p: {} } }];
    S.data.cards.push(card);
    App.log('card-created', { card: card.id, passage: pid, from: kind || 'result' });
    return card;
  };
  const savedCard = () => (S.data.cards[S.data.cards.length - 1].due > TODAY() ? 'snack.savedTomorrow' : 'snack.savedCard');
  const updateCard = (card) => { const i = S.data.cards.findIndex((c) => c.id === card.id); S.data.cards[i] = card; };
  // The place in the text: the first paragraph on screen and its offset.
  const readingAt = () => {
    const rs = document.getElementById('rs'), top = rs && box(rs, S.root).y;
    const p = rs && [...rs.querySelectorAll('.para[data-pid]:not([data-tr])')].find((x) => box(x, S.root).b > top + 1);
    return p ? { pid: p.dataset.pid, off: box(p, S.root).y - top } : undefined;
  };
  // Before a render that re-wraps the reading column (Original / Both, the supporting pane
  // opening or closing): after() puts the paragraph back, so what is being read keeps its place.
  const anchorReading = () => { const { at } = S.route, rs = document.getElementById('rs'); S.ui.viewAnchor = at && rs && at.put === rs.scrollTop ? at : readingAt(); };

  const act = {
    // Each destination comes back where the student left it (route and scroll, app.js).
    nav(el) { S.todayOrder = null; App.switchTo(el.dataset.to); },
    go(el) { App.go(el.dataset.to); },
    back() { App.back(); },
    // Wide windows: what is open beside the list folds back into its row.
    'close-pane'() {
      const { cardId, sourceId, termId, noteId, articleId, top, ...route } = S.route, ref = LinkPages.shown(S.route);
      S.route = route; S.ui = {};
      App.focusAfter('#appbody .row' + (ref ? `[data-ref="${Links.keyOf(ref)}"]` : cardId ? `[data-card="${cardId}"]` : sourceId ? `[data-src="${sourceId}"]` : articleId ? `[data-article="${articleId}"]` : `[data-g="${termId}"]`));
      App.render(top == null ? {} : { scrolls: [[route.name, top]] }); // where the page stood before it folded to a list
    },
    close() { closeResult(); App.render(); },
    'close-dialog'() { S.ui.dialog = null; App.renderOverlay(); },
    'close-snack'() { App.closeSnack(); },
    undo() { if (S.snack && S.snack.undo) S.snack.undo(); },
    snack(el) { App.snack(el.dataset.msg); },
    // Resizes the sheet in place: no re-render, so fields, scroll and focus stay (FC-6b).
    'sheet-size'(el) {
      S.ui.sheetFull = !S.ui.sheetFull;
      el.closest('.sheet').classList.toggle('fullh', S.ui.sheetFull);
      el.textContent = t(S.ui.sheetFull ? 'sheet.shrink' : 'sheet.expand');
      App.placeSnack();
    },
    'ai-info'(el) { S.ui.dialog = { kind: 'ai-info', role: el.dataset.role, anchors: (el.dataset.anchors || '').split(',').filter(Boolean) }; App.renderOverlay(); },
    'open-card'(el) {
      const id = el.dataset.card;
      if (id !== S.route.cardId || S.route.name !== 'today') Review.enter(id);
      App.focusAfter('#rv-h');
      if (wide() && (el.dataset.from || 'today') === 'today' && S.route.name === 'today') { S.route = { name: 'today', cardId: id }; S.ui = {}; App.render(); return; }
      if (el.dataset.replace && S.route.name === 'card') { S.route = Object.assign({}, S.route, { cardId: id }); S.ui = {}; App.render(); return; }
      const from = el.dataset.from || 'today';
      const queue = Plan.today(S.data, TODAY()).map((r) => r.card.id);
      App.go('card', { cardId: id, from, queue: from === 'today' && queue.includes(id) ? queue : undefined });
    },
    'open-source'(el) { SRC(el.dataset.src).lastOpened = TODAY(); App.go('reader', { sourceId: el.dataset.src, page: el.dataset.page ? Number(el.dataset.page) : undefined }); App.log('open-source', { source: el.dataset.src }); },
    'pick-source'(el) { S.route = Object.assign({}, S.route, { sourceId: el.dataset.src }); App.render(); },
    'pick-term'(el) { S.route = Object.assign({}, S.route, { termId: el.dataset.g }); App.render(); },
    'open-project'(el) { if (wide()) { const switching = S.route.name !== 'projects'; S.history = []; S.route = { name: 'projects', projectId: el.dataset.project, tab: el.dataset.tab }; S.ui = {}; App.render({ nav: switching ? 'through' : null }); } else App.go('project', { projectId: el.dataset.project, tab: el.dataset.tab }); },
    'open-anchor'(el) {
      const p = P(el.dataset.p); if (!p) return;
      App.log('open-anchor', { passage: p.id });
      // The rule is visual only, so screen readers hear where they landed.
      const n = el.classList.contains('src') ? el.textContent.trim() : '';
      announce(n ? t('anchor.opened', { n, anchor: anchorLabel(p.id) }) : t('anchor.openedRow', { anchor: anchorLabel(p.id) }));
      if (S.route.name === 'reader' && S.route.sourceId === p.sourceId) { S.ui.result = null; S.route.flash = p.id; App.render(); return; }
      // From a source opened after a miss, the way back to it also survives a reload.
      App.go('reader', { sourceId: p.sourceId, flash: p.id, back: S.route.task ? { ...S.route } : S.route.back });
    },
    'lib-tab'(el) { S.route = Object.assign({}, S.route, { tab: el.dataset.tab, sourceId: undefined, termId: undefined, cardId: undefined, noteId: undefined }); App.render(); },
    choose(el) {
      const act = el.dataset.do, cur = { 'lib-course': S.route.course || '', 'lib-sort': S.route.sort || 'course', 'lib-filter': S.route.filter || '' }[act];
      S.ui.menu = { kind: 'choose', act, cur, label: el.getAttribute('aria-label').split(':')[0], anchor: box(el, S.root), dir: 'down' };
      App.focusAfter('#overlay .menu .mi.on'); App.renderOverlay();
    },
    chosen(el) { const m = S.ui.menu; S.ui.menu = null; App.focusAfter(`#appbody [data-do="${m.act}"]`); act[m.act](el); },
    'lib-course'(el) { S.route = Object.assign({}, S.route, { course: el.dataset.v }); App.render(); },
    'lib-sort'(el) { S.route = Object.assign({}, S.route, { sort: el.dataset.v }); App.render(); },
    // From a number in Progress to the cards it counts: a front page, so nothing is before it.
    'cards-of'(el) { S.history = []; S.route = { name: 'library', tab: 'cards', filter: el.dataset.v, course: el.dataset.course }; S.ui = {}; App.focusAfter('.states .on'); App.render({ nav: 'back' }); },
    'lib-filter'(el) { S.route = Object.assign({}, S.route, { filter: el.dataset.v }); App.render(); },
    'gloss-open'(el) { S.ui.glossOpen = S.ui.glossOpen === el.dataset.g ? null : el.dataset.g; App.render(); },
    'gloss-lock'(el) { const g = TERM(el.dataset.g); g.locked = !g.locked; App.render(); App.snack(g.locked ? 'snack.termLocked' : 'snack.termUnlocked', { t: quote(g.translation) }); },
    'proj-tab'(el) { S.route = Object.assign({}, S.route, { tab: el.dataset.tab }); App.render(); },

    // reader
    view(el) {
      anchorReading();
      S.reading.view = el.dataset.v;
      if (el.dataset.v === 'both') { S.data.passages.filter((p) => p.sourceId === S.route.sourceId && pageTranslated(p)).forEach((p) => App.log('translation-shown', { passage: p.id, via: 'both' })); }
      App.render();
    },
    'translate-page'(el) {
      const pg = Number(el.dataset.page), found = S.data.passages.filter((p) => p.sourceId === el.dataset.src && p.anchor.page === pg && trOf(p));
      if (!found.length) { App.snack('reader.noTr'); return; }
      const list = S.data.translatedPages[el.dataset.src] = S.data.translatedPages[el.dataset.src] || [];
      if (!list.includes(pg)) list.push(pg);
      found.forEach((p) => App.log('translation-shown', { passage: p.id, via: 'page' }));
      App.render();
      App.snack('snack.translated', { page: pg, n: S.data.glossary.filter((g) => g.locked).length });
    },
    'sel-translate'() {
      const sel = S.ui.sel; const p = P(sel.pid);
      if (p.kind !== 'summary' && (!sel.text || sel.text.length > p.text.length * 0.6)) {
        S.ui.revealed = Object.assign({}, S.ui.revealed, { [p.id]: true });
        S.ui.sel = null;
        if (trOf(p)) App.log('translation-shown', { passage: p.id, via: 'selection' });
        App.render();
        return;
      }
      App.log('translate-phrase', { passage: p.id, text: sel.text });
      openResult({ kind: 'translate', pid: p.id, text: sel.text });
    },
    'sel-explain'() { const s = S.ui.sel; openResult({ kind: 'explain', pid: s.pid, text: s.text }); },
    'sel-confused'() {
      const pid = S.ui.sel.pid;
      const card = newCardFromPassage(pid, S.ui.sel.text);
      openResult({ kind: 'confused', pid, cardId: card.id, text: S.ui.sel.text, again: card.again });
      App.log('mark-confused', { passage: pid, card: card.id });
    },
    // The menu remembers the toolbar's rect and which side of the selection it was on, so it
    // grows away from the selected text (OV-8 verify).
    'sel-more'(el) {
      const s = S.ui.sel;
      const tb = el.closest('.seltb');
      const anchor = tb ? box(tb, S.root) : { x: s.x - 100, y: s.y2 + 8, r: s.x + 100, b: s.y2 + 56 };
      S.ui.menu = { pid: s.pid, anchor, dir: anchor.b <= s.y + 1 ? 'up' : 'down' };
      App.renderOverlay();
    },
    'reader-more'(el) { S.ui.menu = { kind: 'reader', anchor: box(el, S.root) }; App.renderOverlay(); },
    mi(el) {
      const k = el.dataset.k; const m = S.ui.menu; const pid = m.pid || S.ui.focus || firstPid(); const text = S.ui.sel ? S.ui.sel.text : '';
      S.ui.menu = null;
      if (['breakdown', 'ask', 'calc', 'note'].includes(k)) { openResult({ kind: k, pid, text }); App.log('action', { k, passage: pid }); return; }
      if (k === 'addterm') { openResult({ kind: 'addterm', pid, text: text || (P(pid).terms || [''])[0] }); return; }
      // From the page menu these cover the whole source: a titled sheet, no paragraph quote.
      if (k === 'related' || k === 'notes') { if (hasPane()) { anchorReading(); S.ui.pane = k; S.ui.sel = null; App.focusAfter(PANE_FIRST); App.render(); } else openResult({ kind: k, pid: m.kind === 'reader' ? undefined : pid }); return; }
      if (k === 'hl-y') { S.data.annotations.push({ id: Store.newId('a'), passageId: pid, color: 'y', quote: text || sentences(P(pid))[0] }); S.ui.sel = null; App.render(); App.snack('snack.highlighted', { m: quote(meaning('y')) }); return; }
      if (k === 'about') { App.go('source', { sourceId: S.route.sourceId }); return; }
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
      if (wide() && S.route.name === 'reader') { anchorReading(); S.ui.pane = S.ui.pane === 'reading' ? null : 'reading'; S.ui.sel = null; App.focusAfter(PANE_FIRST); App.render(); return; }
      openResult({ kind: 'reading' });
    },
    'pane-or-sheet'(el) { if (wide()) { anchorReading(); S.ui.pane = S.ui.pane === el.dataset.pane ? null : el.dataset.pane; App.focusAfter(PANE_FIRST); App.render(); } else openResult({ kind: el.dataset.pane }); },
    pane(el) { anchorReading(); S.ui.pane = el.dataset.pane || null; App.render(); },
    'show-ai-original'(el) { const id = el.dataset.pid; S.ui.showOriginal = Object.assign({}, S.ui.showOriginal, { [id]: !(S.ui.showOriginal || {})[id] }); App.render(); },
    'rs-preset'(el) { S.reading.preset = el.dataset.v; App.render(); },
    'rs-font'(el) { S.reading[el.dataset.k] = el.dataset.v; App.render(); },
    'rs-measure'(el) { S.reading.measure = el.dataset.v; App.render(); },
    'write-note'(el) { openResult({ kind: 'note', pid: el.dataset.pid }); },
    'add-term'(el) { openResult({ kind: 'addterm', pid: el.dataset.pid, text: el.dataset.text }); },
    'save-term'(el) {
      const value = (id) => document.getElementById(id).value.trim(), term = value('gt'), translation = value('gz');
      if (!term) { fieldFail('gt', 'err.term'); return; }
      if (!translation) { fieldFail('gz', 'err.termZh'); return; }
      const locked = document.getElementById('glock').checked;
      S.data.glossary.push({ id: Store.newId('g'), ...Store.placeOf(S.data, el.dataset.pid), term, translation, definition: value('gd'), anchors: [el.dataset.pid], locked });
      closeResult(); App.render(); App.snack(locked ? 'snack.termLockedNew' : 'snack.termAdded', { t: quote(term) });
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
      S.data.notes.push({ id: Store.newId('n'), passageId: el.dataset.pid, text: Links.toStored(S.data, text), date: TODAY() });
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
      S.data.sessions.push({ card: id, event: 'self-explain', text, date: TODAY() });
      App.focusAfter(`[data-mk="se-saved:${id}"]`);
      rerenderResult(); App.persist();
      App.snack('snack.seSaved');
    },
    'pick-state'(el) { S.ui.result = Object.assign({}, S.ui.result, { pick: el.dataset.to }); rerenderResult(); },
    'save-card'(el) {
      newSavedCard(el.dataset.pid, el.dataset.kind);
      closeResult(); App.render(); App.snack(savedCard());
    },
    still(el) {
      const pid = el.dataset.pid;
      const card = newCardFromPassage(pid);
      openResult({ kind: 'confused', pid, cardId: card.id, again: card.again });
    },

    // help ladder and attempts
    ladder(el) {
      const id = el.dataset.card, lvl = Number(el.dataset.level);
      const help = helpOf(id);
      const st = Domain.levelState(help.opened, lvl, !!help.attempt);
      if (st !== 'next') { App.snack(st === 'needs-attempt' ? 'err.ladderAttempt' : 'err.ladderOrder'); return; }
      help.opened += 1;
      const card = CARD(id);
      S.data.sessions.push({ card: id, event: 'help', level: Domain.LADDER[lvl].name, date: TODAY(), t: Date.now() });
      if (card) Review.helped(card); // the same help as on the card's own page: today's answer is practice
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
        const { card: c2, reason, why } = Domain.transition(card, { type: 'attempt' }, TODAY());
        if (reason) { updateCard(c2); App.snack({ why, reason }); }
      }
      S.data.sessions.push({ card: id, event: 'attempt', text, date: TODAY() });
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
      const { card: c2, reason, why } = Domain.transition(card, { type: 'attempt' }, TODAY());
      if (reason) { updateCard(c2); App.snack({ why, reason }); }
      S.data.sessions.push({ card: card.id, event: 'practice', correct: i === item.answer, ...((S.ui.result || {}).helped && { assisted: true }), date: TODAY() });
      App.focusAfter('#quiz-why'); // the option just used is disabled now
      App.render();
    },
    override(el) { openResult({ kind: 'override', cardId: el.dataset.card }); },
    'do-override'(el) {
      const card = CARD(el.dataset.card);
      const to = S.ui.result && S.ui.result.pick;
      closeResult();
      if (!to || to === card.state) { App.render(); return; }
      const { card: c2, reason, why } = Domain.transition(card, { type: 'override', to, why: 'Disputed by the student' }, TODAY());
      if (reason) updateCard(c2);
      App.render(); if (reason) App.snack({ why, reason });
    },
    history(el) { S.ui.showHistory = S.ui.showHistory === el.dataset.card ? null : el.dataset.card; App.render(); },

    // projects
    'claim-check'(el) { S.data.projects.find((x) => x.id === el.dataset.project).checked = true; App.log('claim-check', {}); App.render(); },
    'claim-question'(el) {
      const p = S.data.projects[0]; const d = p.draft.find((x) => x.id === el.dataset.d); const cl = d.claims[Number(el.dataset.i)];
      p.questions.unshift({ id: Store.newId('q'), text: `Find evidence: ${quote(cl.text)}`, claim: cl.text, owner: Tasks.current(S.data), status: 'open', fromClaim: true });
      App.render(); App.snack('snack.questionAdded');
    },
    'claim-own'(el) {
      const p = S.data.projects[0]; const d = p.draft.find((x) => x.id === el.dataset.d); const cl = d.claims[Number(el.dataset.i)];
      cl.status = 'own'; App.focusAfter('#needs-evidence'); App.render(); App.snack('snack.markedOwn');
    },
    // settings
    // Kept in the data at once. A base URL the student has not edited follows the style.
    'api-style'(el) { const pv = provider(); setProvider({ url: pv.url === defaultUrl(pv.style) ? '' : pv.url, style: el.dataset.v }); App.render(); },
    'export-sessions'() {
      const blob = new Blob([JSON.stringify({ sessions: S.data.sessions, cards: S.data.cards.map((c) => ({ id: c.id, state: c.state, history: c.history, reviews: c.reviews || [] })) }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'session-records.json'; a.click();
    },
    reset() { openResult({ kind: 'reset' }); },
    'do-reset'() { App.resetData(); App.snack('snack.reset'); },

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

  // Typing into a field that shows an error clears the error in place, with no re-render. A hint stays.
  const clearErr = (el) => {
    const tf = el.closest('.tf.error');
    if (!tf || !el.value.trim()) return;
    tf.classList.remove('error'); el.removeAttribute('aria-invalid');
    const sup = tf.querySelector('.support:not(.hint)'), hint = tf.querySelector('.support.hint');
    if (sup) sup.remove();
    if (hint) el.setAttribute('aria-describedby', hint.id); else el.removeAttribute('aria-describedby');
    if (S.ui.ferr) delete S.ui.ferr[el.id];
    if (S.ui.result) delete S.ui.result.err;
  };
  const input = {
    'attempt-text'(el) { clearErr(el); ui('attemptText')[el.dataset.card] = el.value; },
    'card-note'(el) { const c = CARD(el.dataset.card); if (c) { if (!c.note || c.asks) c.asks = !!el.value.trim(); Links.write(c, { note: Links.toStored(S.data, el.value) }); App.persistSoon(); } },
    // Model provider fields: saved as they are typed (no Save button to forget).
    prov(el) { setProvider({ [el.dataset.k]: el.value }); App.persist(); },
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
  };

  // ---------- for other files ----------
  // A new file draws with Screens.kit and brings in its parts with one call after this script:
  //   Screens.add({
  //     routes: { name: { view: () => html, dest: 'library', up: (route) => route, bare: true } }, // up: where Back goes without a history; bare: no sections; both optional
  //     sheets: { kind: { view: (r) => html, label: 'some.key', modal: true } }, // shown by openResult({ kind })
  //     act: { 'data-act name'(el) {} }, input: {}, change: {},
  //     after(route, root) {}, // after every render
  //   });
  // A name that is taken is a mistake, so it stops the page instead of replacing the first one.
  const afters = [];
  function add({ after: hook, ...parts }) {
    if (hook) afters.push(hook);
    const tables = { routes: ROUTES, sheets: SHEETS, act, input, change };
    Object.entries(parts).forEach(([kind, entries]) => Object.entries(entries).forEach(([name, x]) => {
      if (tables[kind][name]) throw new Error(`Screens.add: ${kind} "${name}" exists already`);
      tables[kind][name] = x;
    }));
  }
  const kit = {
    // the day, the records, the window
    TODAY, P, SRC, CARD, TERM, COURSE, updateCard, compact, medium, wide,
    // pages and their parts
    libraryUnder, shell, page, bar, masthead, topbar, shortName, beside, inPane, group, facts, tabBar, choice, cbtn, optMark, backBtn, closeBtn,
    // words, sources and lists
    en, enAttr, langOf, textOf, courseName, courseShort, srcDetail, anchorLabel, snippet, chips, sourceRows, cited, cardRow, cardNotes, addCard, termHead, termMore, sourceAbout, nothing, whyText, rsAttrs,
    // fields that keep their value and show their error in place: data-input="form" data-k="key"
    F, tfCls, tfAria, tfSup, fieldFail, clearErr,
    // sheets and panes
    openResult, rerenderResult, closeResult, PANE_FIRST, anchorReading, announce,
    // help and the review
    savedCard, helpOf, ladderFor, checkOf, keyPointsFor, followUpFor, quizFor, todayIds,
  };
  window.Screens = { kit, add, names: (kind) => Object.keys({ routes: ROUTES, sheets: SHEETS }[kind]), render, overlay, snack, after, act, input, change, onSelection, place, destOf, backTo };
})();
