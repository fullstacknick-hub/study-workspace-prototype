/*
 * Shared engine of the three direction samples (stage 0). It holds everything that must be the same
 * in all of them, so the only difference between the samples is the design: the data (the app's own
 * sample data and six real articles), the words, the state, the actions and the motion engine.
 *
 * A direction provides window.DIRECTION = { id, render(c) }. render returns the HTML of the whole
 * screen from c (see view()). Contract for the markup:
 *   data-act="..."      a control; actions are listed in ACT below
 *   data-key="..."      an item that can change place. It glides to its new place (motion 1: position)
 *   data-level="..."    the open detail (one at a time). It enters and leaves (motion 2: level).
 *                       On opening, --ox --oy --ow --oh hold the opener's rectangle relative to it
 *   data-state="..."    on an element that also has data-skey: when the value of data-state changes
 *                       between two renders the element gets the class .changed (motion 3: state)
 *   data-scroll="..."   a scroll container; its position survives renders
 *   data-title          the heading that takes focus when a level opens (needs tabindex="-1")
 * Durations and curves come only from the direction's motion.css:
 *   --position-d/-e, --level-in-d/-e, --level-out-d/-e, --state-d/-e, and the keyframes
 *   level-in, level-out and state. With reduced motion everything is a short fade.
 *
 * Nothing is stored and the app's own saved data is never read or written.
 */
(function () {
  const D = window.APP_DATA, A = window.ARTICLES, TODAY = '2026-12-17';
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hasCjk = (s) => /[\u3400-\u9fff]/.test(String(s ?? ''));

  // ---------- words ----------
  // The app's own strings come from js/i18n.js (t). These are new and used only by the samples;
  // the ones that survive move to i18n.js and docs/MICROCOPY.md with the feature.
  const W = {
    due: ['Due today', '今天要复习'], done: ['Reviewed today', '今天已复习'], daily: ['Daily reading', '每日阅读'],
    press: ['Foreign press', '外刊'], paper: ['Academic', '学术资料'], news: ['Research news', '科研新闻'],
    until: ['Articles as of {d}', '内容截至 {d}'], minutes: ['{n} min read', '约 {n} 分钟'],
    inEn: ['In English', '英文'], inZh: ['In Chinese', '中文'],
    because: ['Because you are taking {c}', '因为你在学{c}'], original: ['Read on the original site', '去原站阅读'],
    save: ['Save', '收藏'], saved: ['Saved', '已收藏'], allCourses: ['All courses', '全部课程'],
    sort: ['Order', '排序'], byCourse: ['By course', '按课程'], byRecent: ['Last opened', '最近打开'],
    outline: ['Contents', '目录'], sample: ['A passage from it', '其中一段'], cards: ['Cards', '卡片'], terms: ['Terms', '术语'],
    readFont: ['Reading font', '阅读字体'], sans: ['Sans', '黑体'], serif: ['Serif', '宋体'], kai: ['Kai', '楷体'],
    pages: [['{n} page', '{n} pages'], '{n} 页'], slides: [['{n} slide', '{n} slides'], '{n} 张幻灯片'], readPct: ['{n}% read', '已读 {n}%'], readAll: ['Read', '已读完'],
    source: ['Sources', '出处'], backTo: ['Back to {s}', '返回{s}'], onlyTwo: ['This sample has Today and Library only.', '小样只做了“今天”和“资料库”。'],
    courses: ['Courses', '课程'], locked: ['Translation locked', '译法已锁定'], notLocked: ['Not locked', '未锁定'],
    next: ['Next up', '接下来'], allDone: ['All of today’s cards are reviewed', '今天的卡片都复习完了'],
    cardsDue: [['{n} card', '{n} cards'], '{n} 张卡片'], items: [['{n} item', '{n} items'], '{n} 项'],
  };
  const w = (k, p = {}) => {
    let s = W[k][I18n.lang === 'zh' ? 1 : 0];
    if (Array.isArray(s)) s = p.n === 1 ? s[0] : s[1];
    return s.replace(/\{(\w+)\}/g, (m, x) => p[x] ?? m);
  };
  // Course names whose Chinese version js/content-zh.js does not have yet.
  const COURSE_ZH = { econ: '经济分析导论', stat: '统计学与统计计算导论', writ: '学术写作：人文与社会科学' };
  const COURSE_SHORT = { econ: ['Economics', '经济学'], stat: ['Statistics', '统计学'], writ: ['Academic writing', '学术写作'] };

  // ---------- state ----------
  const q = new URLSearchParams(location.search);
  const S = {
    screen: q.get('screen') === 'library' ? 'library' : 'today',
    level: null,            // { kind: 'card' | 'article' | 'source' | 'term', id }
    tab: 'sources', course: 'all', sort: 'byCourse', font: 'sans',
    done: [], saved: {}, locked: Object.fromEntries(D.glossary.map((g) => [g.id, g.locked])), answers: {}, note: '',
    lang: q.get('lang') === 'en' ? 'en' : 'zh', theme: q.get('theme') === 'dark' ? 'dark' : 'light',
    motion: ['full', 'reduced'].includes(q.get('motion')) ? q.get('motion') : 'system',
  };
  if (q.get('open')) { const [kind, id] = q.get('open').split(':'); S.level = { kind, id }; }
  if (['sources', 'cards', 'glossary'].includes(q.get('tab'))) S.tab = q.get('tab');
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => S.motion === 'reduced' || (S.motion === 'system' && mq.matches);
  // The same classes as the app: compact < 600, medium < 840, wide from 840.
  const width = () => (innerWidth < 600 ? 'compact' : innerWidth < 840 ? 'medium' : 'wide');

  // ---------- what a direction draws from ----------
  const P = (id) => D.passages.find((p) => p.id === id);
  const local = (s) => Content.local(s);
  const en = (s) => (hasCjk(s) ? esc(s) : `<span lang="en">${esc(s)}</span>`);
  const course = (id) => {
    const c = D.courses.find((x) => x.id === id);
    return { id, code: c.code, name: S.lang === 'zh' ? COURSE_ZH[id] : c.name, short: COURSE_SHORT[id][S.lang === 'zh' ? 1 : 0] };
  };
  const anchor = (pid) => {
    const p = P(pid), s = D.sources.find((x) => x.id === p.sourceId);
    return t(s.type === 'slides' ? 'anchor.slide' : 'anchor.page', { title: s.title, page: p.anchor.page });
  };
  const glyph = (state) => `<svg class="mg" viewBox="0 0 24 24" aria-hidden="true"><use href="#g-${state}"/></svg>`;
  const card = (c) => ({ id: c.id, course: course(c.courseId), text: en(local(c.text)), state: c.state, stateLabel: t('state.' + c.state), glyph: glyph(c.state),
    todo: t({ explained: 'card.do.check', retained: 'card.do.check', confused: 'card.do.confused', practicing: 'card.do.practicing', new: 'card.do.new' }[c.state]),
    prompt: en(local(c.check && Domain.isCheckDue(c, TODAY) ? c.check.prompt : c.text)), done: S.done.includes(c.id),
    anchors: c.anchors.map((id, i) => ({ n: i + 1, label: esc(anchor(id)) })), answer: S.answers[c.id] || '' });
  const article = (a) => ({ ...a, title: en(a.title), rawTitle: a.title, course: course(a.courseId), date: I18n.date(a.date), dateYear: I18n.dateYear(a.date),
    minutes: a.minutes ? w('minutes', { n: a.minutes }) : '', langLabel: w(a.lang === 'zh' ? 'inZh' : 'inEn'), section: a.section, sectionLabel: w(a.section),
    reason: w('because', { c: course(a.courseId).short }), saved: !!S.saved[a.id], url: esc(a.url), source: en(a.source) });
  const source = (s) => {
    const ps = D.passages.filter((p) => p.sourceId === s.id), pct = Math.round(s.progress * 100), first = ps.find((p) => p.zh) || ps[0];
    return { id: s.id, type: s.type, title: en(s.title), rawTitle: s.title, course: course(s.courseId), size: w(s.type === 'slides' ? 'slides' : 'pages', { n: s.pages }),
      kind: esc(s.detailKey ? t(s.detailKey, s.detailP || {}) : s.detail), pct, progress: pct >= 100 ? w('readAll') : w('readPct', { n: pct }),
      imported: I18n.date(s.imported), opened: s.lastOpened || s.imported, openedLabel: I18n.date(s.lastOpened || s.imported),
      outline: (s.outline || []).map((o) => ({ title: en(o.title), page: t(s.type === 'slides' ? 'reader.slide' : 'reader.page', { n: o.page }) })),
      cards: D.cards.filter((c) => c.anchors.some((a) => P(a) && P(a).sourceId === s.id)).map(card),
      terms: D.glossary.filter((g) => g.anchors.some((a) => P(a) && P(a).sourceId === s.id)).map(term),
      // en and zh of one passage; the student's own Chinese note has its text in Chinese.
      passage: first && { en: esc(first.lang === 'zh' ? first.en : first.text), zh: esc(first.lang === 'zh' ? first.text : first.zh), where: esc(anchor(first.id)) } };
  };
  const term = (g) => ({ id: g.id, course: course(g.courseId), term: en(g.term), zh: `<span lang="zh-CN">${esc(g.translation)}</span>`, definition: en(local(g.definition)), locked: S.locked[g.id], lockedLabel: w(S.locked[g.id] ? 'locked' : 'notLocked'), anchors: g.anchors.map((id, i) => ({ n: i + 1, label: esc(anchor(id)) })) });

  function view() {
    const dueRaw = Domain.queue(D.cards, TODAY), inCourse = (x) => S.course === 'all' || x.courseId === S.course;
    const order = { econ: 0, stat: 1, writ: 2 };
    const bySort = S.sort === 'byRecent' ? (a, b) => (b.lastOpened || b.imported).localeCompare(a.lastOpened || a.imported) : (a, b) => order[a.courseId] - order[b.courseId];
    const L = S.level, find = { card: () => card(D.cards.find((c) => c.id === L.id)), article: () => article(A.items.find((a) => a.id === L.id)), source: () => source(D.sources.find((s) => s.id === L.id)), term: () => term(D.glossary.find((g) => g.id === L.id)) };
    return {
      S, w, t, esc, width: width(), dark: S.theme === 'dark', today: I18n.dateLong(TODAY), zh: S.lang === 'zh',
      due: dueRaw.filter((c) => !S.done.includes(c.id)).map(card), done: S.done.map((id) => card(D.cards.find((c) => c.id === id))),
      sections: ['press', 'paper', 'news'].map((id) => ({ id, label: w(id), items: A.items.filter((a) => a.section === id).map(article) })),
      until: w('until', { d: I18n.dateYear(A.checked) }),
      courses: D.courses.map((c) => ({ ...course(c.id), on: S.course === c.id, sources: D.sources.filter((s) => s.courseId === c.id).length, cards: D.cards.filter((x) => x.courseId === c.id).length, terms: D.glossary.filter((g) => g.courseId === c.id).length })),
      sources: D.sources.filter(inCourse).sort(bySort).map(source), cards: D.cards.filter(inCourse).map(card), terms: D.glossary.filter(inCourse).map(term),
      tabs: [['sources', t('lib.sources')], ['cards', t('lib.cards')], ['glossary', t('lib.glossary')]].map(([id, label]) => ({ id, label, on: S.tab === id })),
      nav: [['today', t('nav.today')], ['library', t('nav.library')], ['projects', t('nav.projects')]].map(([id, label]) => ({ id, label, on: S.screen === id })),
      fonts: ['sans', 'serif', 'kai'].map((id) => ({ id, label: w(id), on: S.font === id })),
      level: L && { kind: L.kind, id: L.id, item: find[L.kind]() },
      // Ready-made parts, so the three samples say the same thing: the reading passage and the note field.
      reading: (p) => (p ? `<div class="reading"><p class="en" lang="en">${p.en}</p><p class="zh" lang="zh-CN">${p.zh}</p></div>` : ''),
      glyph,
    };
  }

  // ---------- actions ----------
  // Sequence numbers keep an old timer from clearing a newer note.
  let noteSeq = 0, opener = null;
  const open = (kind) => (el) => { opener = sig(el); S.level = { kind, id: el.dataset.id }; };
  const ACT = {
    nav(el) { const to = el.dataset.to; if (to === 'projects') return ACT.note(w('onlyTwo')); S.screen = to; S.level = null; },
    'open-card': open('card'), 'open-article': open('article'), 'open-source': open('source'), 'open-term': open('term'),
    start(el) { const first = view().due[0]; if (first) { opener = sig(el); S.level = { kind: 'card', id: first.id }; } },
    close() { S.level = null; },
    // The card leaves the list of due cards and joins the reviewed ones: motion 1 and 3 together.
    submit(el) { const id = el.dataset.id; if (!S.done.includes(id)) S.done.push(id); S.level = null; },
    save(el) { const id = el.dataset.id; S.saved[id] = !S.saved[id]; },
    lock(el) { const id = el.dataset.id; S.locked[id] = !S.locked[id]; },
    tab(el) { S.tab = el.dataset.id; S.level = null; }, course(el) { S.course = el.dataset.id; S.level = null; }, sort(el) { S.sort = el.dataset.id; }, font(el) { S.font = el.dataset.id; },
    note(text) { S.note = text; const n = ++noteSeq; setTimeout(() => { if (n === noteSeq) { S.note = ''; render(); } }, 3000); },
  };

  // ---------- motion ----------
  const root = document.getElementById('root');
  const css = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
  const ms = (v) => (v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000) || 0;
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const each = (sel, fn) => root.querySelectorAll(sel).forEach(fn);
  // Focus is saved as the control's data-* signature, because a render replaces the node.
  const sig = (el) => { const c = el && el.closest('[data-act], [data-input]'); return c && root.contains(c) ? c.tagName.toLowerCase() + Object.entries(c.dataset).filter(([k]) => ['act', 'id', 'to', 'input'].includes(k)).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('') : null; };
  const finished = (el, d, fn) => { let ran = false; const go = () => { if (!ran) { ran = true; fn(); } }; el.addEventListener('animationend', (e) => { if (e.target === el) go(); }); setTimeout(go, d + 80); };

  let last = { screen: null, level: null };
  function render({ still = false } = {}) {
    I18n.set(S.lang);
    const h = document.documentElement;
    h.lang = S.lang === 'zh' ? 'zh-CN' : 'en';
    h.className = [S.theme, reduced() ? 'rm' : '', 'w-' + width(), 'font-' + S.font].join(' ');
    // Before: places, states, scroll, focus, and the level that may be leaving.
    const places = {}, states = {}, scrolls = {}, focus = sig(document.activeElement), oldLevel = root.querySelector('[data-level]');
    each('[data-key]', (el) => { places[el.dataset.key] = box(el); });
    each('[data-skey]', (el) => { states[el.dataset.skey] = el.dataset.state; });
    each('[data-scroll]', (el) => { scrolls[el.dataset.scroll] = el.scrollTop; });
    const oldBox = oldLevel && box(oldLevel), from = opener && root.querySelector(opener), fromBox = from && box(from);
    const ghost = oldLevel && oldLevel.cloneNode(true);
    root.innerHTML = DIRECTION.render(view());
    each('[data-scroll]', (el) => { if (el.dataset.scroll in scrolls) el.scrollTop = scrolls[el.dataset.scroll]; });
    const level = root.querySelector('[data-level]'), id = level && level.dataset.level, sameScreen = last.screen === S.screen;
    const set = (el, b, o) => { const r = o || { x: b.x, y: b.y, w: b.w, h: b.h }; el.style.setProperty('--ox', r.x - b.x + 'px'); el.style.setProperty('--oy', r.y - b.y + 'px'); el.style.setProperty('--ow', r.w + 'px'); el.style.setProperty('--oh', r.h + 'px'); };
    if (!still && last.screen) {
      // 1. Position
      if (!reduced() && sameScreen) {
        const opt = { duration: ms(css(root, '--position-d')), easing: css(root, '--position-e') || 'ease' };
        each('[data-key]', (el) => {
          const a = places[el.dataset.key]; if (!a || (level && level.contains(el))) return;
          const b = box(el), dx = a.x - b.x, dy = a.y - b.y;
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], opt);
        });
      }
      // 2. Level
      if (level && id !== last.level) { set(level, box(level), fromBox); level.classList.add('enter'); finished(level, ms(css(root, '--level-in-d')), () => level.classList.remove('enter')); }
      if (ghost && !level && sameScreen) {
        const back = opener && root.querySelector(opener);
        ghost.removeAttribute('data-level'); ghost.className += ' ghost leave'; ghost.inert = true; ghost.setAttribute('aria-hidden', 'true');
        ghost.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
        Object.assign(ghost.style, { position: 'fixed', left: oldBox.x + 'px', top: oldBox.y + 'px', width: oldBox.w + 'px', height: oldBox.h + 'px', margin: 0 });
        set(ghost, oldBox, back && box(back));
        root.append(ghost); finished(ghost, ms(css(root, '--level-out-d')), () => ghost.remove());
      }
      // 3. State
      each('[data-skey]', (el) => { const v = states[el.dataset.skey]; if (v !== undefined && v !== el.dataset.state) el.classList.add('changed'); });
    }
    // Focus: into a level that opens, back to its opener when it closes, else where it was.
    let target = null;
    if (level && id !== last.level && last.screen) target = level.querySelector('[data-title]');
    else if (!level && last.level) target = opener && root.querySelector(opener);
    else if (focus) target = root.querySelector(focus);
    if (!target && last.level && !level) target = root.querySelector('[data-screen-title]');
    if (target) target.focus({ preventScroll: true });
    last = { screen: S.screen, level: id };
  }

  root.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || !ACT[el.dataset.act]) return;
    ACT[el.dataset.act](el); render(); tell();
  });
  // Typing only keeps the text; no render under the cursor.
  root.addEventListener('input', (ev) => { const el = ev.target.closest('[data-input="answer"]'); if (el) S.answers[el.dataset.id] = el.value; });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && S.level) { ACT.close(); render(); tell(); } });
  let lastW = width(); addEventListener('resize', () => { if (width() !== lastW) { lastW = width(); render({ still: true }); } });
  mq.addEventListener('change', () => render({ still: true }));
  // directions/index.html sends the controls and hears which screen is showing.
  const tell = () => { if (parent !== window) parent.postMessage({ type: 'direction', screen: S.screen }, location.origin); };
  addEventListener('message', (ev) => {
    if (ev.origin !== location.origin || !ev.data || ev.data.type !== 'controls') return;
    const { screen, lang, theme, motion } = ev.data;
    if (screen && screen !== S.screen) { S.screen = screen; S.level = null; }
    if (lang) S.lang = lang; if (theme) S.theme = theme; if (motion) S.motion = motion;
    render({ still: true });
  });
  // The mastery glyphs of the signature sheet, section (c).
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <mask id="k-explained" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><path d="M7.4 12.4 10.5 15.4 16.6 9.3" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></mask>
    <mask id="k-retained" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><path d="M5.4 12.6 8.3 15.5 13.9 9.9 M12 14.8 12.7 15.5 18.3 9.9" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></mask>
    <symbol id="g-new" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4.2 2.869" stroke-dashoffset="2.1"/></symbol>
    <symbol id="g-confused" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.6 9.7C9.6 8.4 10.7 7.4 12 7.4S14.4 8.3 14.4 9.6C14.4 10.8 13.5 11.3 12.8 11.7 12.2 12.1 12 12.6 12 13.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.1" fill="currentColor"/></symbol>
    <symbol id="g-practicing" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M12 2A10 10 0 1 1 12 22 10 10 0 1 1 12 2ZM4 12A8 8 0 0 1 20 12Z"/></symbol>
    <symbol id="g-explained" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor" mask="url(#k-explained)"/></symbol>
    <symbol id="g-retained" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor" mask="url(#k-retained)"/></symbol></defs></svg>`);
  window.Core = { S, view, render, ACT };
  render({ still: true });
})();
