/*
 * Data, words, state and the learning rules of the open page. The data begins as a copy of data.js and is kept in this
 * browser under fswiss.v1 (the name it had as a sample; changing it would lose what is saved), one record for each
 * person; ?keep=off keeps nothing. The rules come from domain.js, the marking from grade.js, the plan of the day from
 * plan.js. The day is Store.today: it goes on with the calendar, or with the button of the frame.
 */
(function () {
  const q = new URLSearchParams(location.search), KEEP = q.get('keep') !== 'off', KEY = 'fswiss.v1', disk = Store.disk(() => localStorage);
  const device = (KEEP && disk.read(KEY)) || {}, user = device.user || { id: 'guest', guest: true };
  const kept = (KEEP && disk.read(KEY + '.' + user.id, (x) => !!x.data)) || {};
  const D = kept.data ? Store.migrate(kept.data, window.APP_DATA) : Store.fresh(window.APP_DATA), today = () => Store.today(D);
  D.typed = D.typed || {}; // the words of forms that are not saved yet
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- words ----------
  // The words that the rules share are in i18n.js, used with t(). These are the words of the pages, used with w().
  const W = {
    add: ['Add material', '添加资料'], 
    exam: ['Exam in', '离考试'], days: [['day', 'days'], '天'], noExam: ['No exam', '没有考试'], min: ['min', '分钟'],
    more: [['{n} more', '{n} more'], '还有 {n} 张'], less: ['Show fewer', '收起'], next: ['Up next', '接下来'], done: ['Reviewed today', '今天复习了'],
    allDone: ['All {n} done', '{n} 张都复习完了'], startAll: [['Start: {c} card, about {m} min', 'Start: {c} cards, about {m} min'], '开始，{c} 张约 {m} 分钟'], goOnAll: [['Go on: {c} card, about {m} min', 'Go on: {c} cards, about {m} min'], '继续，还有 {c} 张约 {m} 分钟'],
    readOn: ['Read on', '接着读'], readAt: ['Read on, page {n}', '接着读，第 {n} 页'], groupN: [['{n} group task', '{n} group tasks'], '小组任务 {n} 件'], groupDue: ['The next is due {d}', '最近一件{d}截止'], examIn: [['{n} day until the exam: {c}', '{n} days until the exam: {c}'], '{c}，离考试 {n} 天'], withLib: ['What you can do with your material', '用资料能做的事'],
    daily: ['Daily reading', '每日阅读'], until: ['As of {d}', '截至 {d}'], toSite: ['Read on the original site', '去原站阅读'], ours: ['Summary written for this app', '本应用写的摘要'], cover: ['Picture: {c}. {l}', '图片：{c}。{l}'],
    courses: [['{n} course', '{n} courses'], '{n} 门课程'], reviewed: ['Reviewed', '复习过'], seeGraph: ['{c}: see its cards in the graph, {n} of {m} reviewed', '{c}：在图谱里看，{m} 张卡片复习过 {n} 张'], files: [['{n} source', '{n} sources'], '{n} 份资料'],
    search: ['Search the library', '搜索资料库'], clear: ['Clear the search', '清空搜索'], close: ['Close', '关闭'], none: ['Nothing found for “{q}”', '没有找到“{q}”'],
    noCards: ['No cards in this course yet. Select a passage while reading to make one.', '这门课还没有卡片。阅读时选中一段就能做一张。'], noNotes: ['No notes in this course yet.', '这门课还没有笔记。'], openFirst: ['Open its first source', '打开它的第一份资料'],
    pdf: ['PDF', 'PDF'], slides: ['Slide', '幻灯'], image: ['Photo', '照片'], note: ['Note', '笔记'], readTo: ['{p} of {n} pages', '读到 {p} / {n} 页'],
    
    movedTo: ['Moved to {c}', '已移到{c}'], sameCourse: ['It is already in this course.', '它本来就在这门课里。'], undo: ['Undo', '撤销'], undone: ['Put back', '已放回'],
    back: ['Back', '返回'], explain: ['Explain it in your own words', '用自己的话讲一遍'], hint: ['Hint', '提示'], dunno: ['I don’t know', '不会'], submit: ['Submit', '提交'], write: ['Write a sentence or two first.', '先写一两句再提交。'],
    asked: ['wrote this question from', '出了这道题，依据'], yours: ['Your question, about', '你提的问题，出自'], edited: ['Edited by you', '你已修改'],
    practiceHelp: ['Help is open, so this answer counts as practice.', '看过提示，这次回答只算练习。'], practiceSource: ['You opened the source, so this answer counts as practice.', '看过原文，这次回答只算练习。'], practiceAgain: ['Another try at the same question, so it counts as practice.', '同一道题再答一遍，只算练习。'],
    nextLevel: ['Next: {l}', '再看一级：{l}'], points: ['of {n} key points', '/ {n} 个要点'], marked: ['compared your answer with your material', '拿你的回答对照了资料'],
    missing: ['One point is missing', '还差一个要点'], against: ['This contradicts your material', '这里和资料矛盾'], showMissing: ['Show what is missing', '看差了什么'], again: ['Answer again', '再答一遍'], nextCard: ['Next card', '下一张'], finish: ['Back to Today', '回到今天'],
    yourAnswer: ['Your answer', '你的回答'], noAnswer: ['You said you don’t know yet.', '你说还不会。'], follow: ['One more question', '追问一句'], followNo: ['That does not answer it yet. Your explanation stays complete; try the question once more.', '还没答到点上。前面的要点都讲到了，这一问再想想。'],
    stateAsk: ['Where are you with this card?', '这张卡片学到哪一步了？'], stateKept: ['State unchanged', '状态不变'], sourceN: ['Source {n}: {s}', '出处 {n}：{s}'],
    prev: ['Previous', '上一张'], prevP: ['Previous page', '上一页'], nextP: ['Next page', '下一页'], cardsOf: ['Card {i} of {n}', '第 {i} 张，共 {n} 张'], pageOf: ['Page {i}', '第 {i} 页'], noPage: ['The demo has no text for page {n}.', '演示里没有第 {n} 页的文字。'],
    ask: ['Ask', '提问'], confused: ['Don’t get it', '没看懂'], make: ['Make card', '做成卡片'], mark: ['Mark', '标记'], made: ['Card made. It is asked today.', '已做成卡片，今天会问你。'], madeNext: ['Card made. It comes up tomorrow.', '已做成卡片，明天来问你。'], madeLater: ['Card made. At most {n} new cards come up in a day, so it waits its turn.', '已做成卡片。每天最多 {n} 张新卡片，这张往后排。'], explained: ['explained the passage you selected', '解释了你选中的这一段'],
    loading: ['Reading your passage', '正在读这一段'], offline: ['No connection', '没有网络'], offlineText: ['Asking needs the network. Your selection is kept.', '提问需要联网。你选中的内容还在。'], retry: ['Try again', '重试'], edit: ['Correct it', '我来改'], save: ['Save', '保存'],
    text: ['Text and paper', '文字和纸张'], size: ['Size', '字号'], font: ['Font', '字体'], serif: ['Serif', '宋体'], sans: ['Sans', '黑体'], kai: ['Kai', '楷体'], paper: ['Paper', '纸色'], plain: ['Plain', '素白'], warm: ['Warm', '暖黄'], green: ['Green', '浅绿'], night: ['Night', '夜间'], smaller: ['Smaller', '小一号'], larger: ['Larger', '大一号'],
    notes: ['Notes', '笔记'], aiTransEdited: ['AI translation, edited by you', 'AI 翻译，你已修改'],
    trans: ['Translation', '译文'], on: ['Shown', '显示'], off: ['Hidden', '隐藏'], aiTrans: ['AI translation', 'AI 翻译'], noCourse: ['No course', '没有课程'], gone: ['The passage was deleted', '原文已删除'], paraOf: ['{s}, paragraph {n}', '{s}，第 {n} 段'], practiceEarly: ['Its check is not due yet, so this counts as practice.', '还没到自测的日子，这次只算练习。'],
    selfCompare: ['Compare it with your source', '和原文对一对'], selfWhy: ['This card has no key points, so you judge it yourself.', '这张卡片没有要点，由你自己判断。'], selfYes: ['Explained clearly', '讲清楚了'], selfNo: ['Not clear yet', '还没讲清'], byYou: ['Judged by you', '你自己判断'], nothing: ['The passage is gone, so there is nothing to compare with.', '原文已经删除，没有可对照的内容。'],
    readTip: ['Tap a paragraph, or select a few words, to ask about it or make a card.', '点一段，或选中几个字，就能提问或做成卡片。'], tellIt: ['Explain in your own words: “{s}”', '用自己的话讲讲：“{s}”'],
    endCards: [['{n} card comes from this source.', '{n} cards come from this source.'], '这份资料做成了 {n} 张卡片。'], endDue: [['Review the {n} due today', 'Review the {n} due today'], '复习今天要问的 {n} 张'], endNone: ['Tap a passage you want to remember and make it a card. It is asked again after some days.', '想记住哪一段，就点它做成卡片，过几天会再来问你。'],
    fromHere: [['{n} card from this passage', '{n} cards from this passage'], '这一段做成了 {n} 张卡片'],
  };
  const COURSE = { econ: ['Economic Analysis', '经济分析导论', 'E', '经'], stat: ['Statistics and Computing', '统计学与统计计算导论', 'S', '统'], writ: ['Writing Academically', '学术写作', 'W', '写'] };

  const S = {
    view: ['today', 'library', 'projects', 'focus'].includes(q.get('view')) ? q.get('view') : 'today', stack: [], tab: 'sources', find: null, folded: {}, more: false,
    day: '', order: [], reason: {}, rec: {}, done: [], queue: [], quiz: {}, user,
    lang: q.get('lang') || device.lang || 'zh', theme: q.get('theme') || device.theme || 'light', motion: q.get('motion') || device.motion || 'system', palette: q.get('palette') || device.palette || 'tiles', strips: q.get('strips') || 'colour', run: null, clock: 'work', online: q.get('net') !== 'off',
    read: { size: 18, font: 'serif', paper: 'plain', trans: true }, explain: {},
  };
  const STATE = ['tab', 'folded', 'day', 'order', 'reason', 'rec', 'done', 'read', 'explain', 'queue', 'quiz', 'run', 'clock'], OURS = ['ai', 'practice', 'regions', 'topics'];
  STATE.forEach((k) => { if (kept.state && k in kept.state) S[k] = kept.state[k]; });
  // There were two places to ask, each with a list of its own. The questions of the other one are now in the conversation.
  if (kept.state) [...(kept.state.queue || []), ...(kept.state.asked || [])].filter((x) => x.q && !D.chat.some((y) => y.q === x.q)).forEach((x) => D.chat.unshift({ id: Store.newId('q'), q: x.q, at: x.at || today(), kind: 'ask', minutes: 0 }));
  // Words that were not submitted go on to the next day; everything else of a card's page belongs to one day.
  function startDay() {
    const day = today(); if (S.day !== day) {
      const rows = Plan.today(D, day), old = S.rec; S.rec = {}; S.reason = {}; S.done = []; S.day = day; S.more = false;
      S.order = rows.map((r) => { S.reason[r.card.id] = r.reason; return r.card.id; });
      Object.entries(old).forEach(([id, r]) => { if (r.page === 'ask' && r.text && C(id)) rec(id).text = r.text; });
    }
    S.order = S.order.filter((id) => C(id)); S.done = S.done.filter((id) => C(id));
  }
  function save() {
    if (!KEEP) return true;
    const data = { ...D }; OURS.forEach((k) => delete data[k]);
    return disk.write(KEY + '.' + S.user.id, { data, state: Object.fromEntries(STATE.map((k) => [k, S[k]])) }) && disk.write(KEY, { lang: S.lang, theme: S.theme, motion: S.motion, palette: S.palette, user: S.user });
  }
  I18n.set(S.lang);
  const zi = () => (S.lang === 'zh' ? 1 : 0);
  const w = (k, p = {}) => { if (!W[k]) { window.missed = (window.missed || '') + k + ' '; return k; } let s = W[k][zi()]; if (Array.isArray(s)) s = p.n === 1 ? s[0] : s[1]; return s.replace(/\{(\w+)\}/g, (m, x) => p[x] ?? m); };
  const two = (n) => String(n).padStart(2, '0');

  // ---------- lookups ----------
  const P = (id) => D.passages.find((p) => p.id === id), C = (id) => D.cards.find((c) => c.id === id), Src = (id) => D.sources.find((s) => s.id === id);
  const local = (s) => Content.local(s), text = (c, f = 'text') => Content.of(c, f);
  const course = (id) => {
    const c = D.courses.find((x) => x.id === id) || { name: w('noCourse'), hue: 8 }, called = c.name || w('untitled'), n = !c.renamed && COURSE[id], days = c.exam ? Domain.daysBetween(today(), c.exam) : -1, first = [...(c.short || called)][0].toUpperCase();
    return { id, k: 'k' + c.hue, name: n ? n[zi()] : called, badge: n ? n[2 + zi()] : first, code: c.code, exam: days < 0 ? null : days, never: !!c.neverSend };
  };
  const srcTitle = (s) => (s ? local(s.title) : w('gone'));
  const anchor = (pid) => { const p = P(pid), s = p && Src(p.sourceId); if (!s) return w('gone'); return s.type === 'article' ? w('paraOf', { s: s.title, n: p.anchor.para }) : t(s.type === 'slides' ? 'anchor.slide' : 'anchor.page', { title: srcTitle(s), page: p.anchor.page }); };
  const pagesOf = (sid) => [...new Set(D.passages.filter((p) => p.sourceId === sid).map((p) => p.anchor.page))];
  // A card whose question the student rewrote is no longer what its check and key points were made for.
  const own = (c) => (c.written || []).includes('text'), isCheck = (c) => Domain.isCheckDue(c, today());
  // The record of a card for today. The question is fixed when the card is first shown, because a miss changes the state.
  const rec = (id) => { const c = C(id); return S.rec[id] || (S.rec[id] = { mode: isCheck(c) ? 'check' : 'teach', text: '', help: 0, saw: false, page: 'ask', tries: 0, was: c.state, early: !isCheck(c) && (c.state === 'explained' || c.state === 'retained') }); };
  const prompt = (id) => { const c = C(id); return rec(id).mode === 'check' && c.check && !own(c) ? local(c.check.prompt) : text(c); };
  const points = (id) => { const c = C(id); return own(c) ? [] : (rec(id).mode === 'check' && c.check ? c.check.keyPoints : c.keyPoints || D.ai.keyPoints[c.ladderKey]) || []; };
  const followUp = (id) => C(id).followUp || D.ai.followUps[C(id).ladderKey];
  const practice = (r) => (r.early ? 'practiceEarly' : r.tries ? 'practiceAgain' : r.help ? 'practiceHelp' : r.saw ? 'practiceSource' : null);
  // An estimate made for this demo: a check 3 minutes, an explanation 5, a first try 4.
  const minutes = (course) => S.order.filter((id) => !S.done.includes(id) && (!course || C(id).courseId === course)).reduce((n, id) => n + ({ check: 3, teach: C(id).state === 'new' ? 4 : 5 })[rec(id).mode], 0);
  const reviewed = (list) => list.filter((c) => Plan.reviewed(D, c)).length;
  const why = (y) => { const p = { ...y.p }; ['date', 'next'].forEach((k) => { if (p[k]) p[k] = I18n.date(p[k]); }); ['from', 'to'].forEach((k) => { if (p[k]) p[k] = t('state.' + p[k]); }); if (p.anchor) p.anchor = anchor(p.anchor); return t('why.' + y.key, p); };

  // ---------- learning ----------
  function apply(id, ev) { const c = C(id), out = Domain.transition(c, ev, today()); if (out.reason) D.cards[D.cards.indexOf(c)] = out.card; return out.why; }
  // What Plan, the export and the activity of a project read: a record for each answer.
  function finish(id, pass) {
    if (!S.done.includes(id)) S.done.push(id); const r = rec(id), n = points(id).length;
    D.review[id] = { date: today(), page: 'done', tries: r.tries, result: true };
    D.sessions.push({ card: id, date: today(), event: !n ? 'self-assess' : r.mode === 'check' ? 'check' : 'teach-back', pass, text: r.text, help: r.help, assisted: !!r.held, ...(n && { keyPoints: `${r.result.covered.length}/${n}` }) });
    Tasks.output(D, 'reviewDone', id);
  }
  // dunno: the student says they can't answer. That is a miss like any other.
  function submit(id, dunno) {
    const r = rec(id), kps = points(id), again = r.tries > 0, assisted = !!practice(r);
    r.was = C(id).state; r.dunno = dunno; r.show = false; r.why = null;
    // Without key points nobody but the student can say whether it was right: they compare it with the source.
    if (!kps.length) { r.result = { covered: [], missing: [], contradictions: [] }; r.held = practice(r); r.again = again; r.tries += 1; r.page = 'compare'; if (dunno) judge(id, false); return; }
    r.result = Grade.grade(dunno ? '' : r.text, kps);
    const pass = Domain.teachbackPasses(r.result);
    r.held = practice(r); r.tries += 1; r.page = 'result'; r.pass = pass;
    // An explanation that has everything is followed by one more question before the state changes.
    if (pass && r.mode === 'teach' && !assisted) { r.page = 'follow'; r.follow = r.follow || ''; return; }
    r.why = again ? null : apply(id, r.mode === 'check' ? { type: 'check', pass, assisted } : { type: 'teachback', pass, assisted });
    finish(id, pass);
  }
  function judge(id, clear) {
    const r = rec(id), assisted = !!r.held; r.page = 'result'; r.pass = clear; r.self = true;
    r.why = r.again ? null : apply(id, { type: r.mode === 'check' ? 'check' : 'teachback', pass: clear, assisted, self: true }); finish(id, clear);
  }
  function answerFollow(id) {
    const r = rec(id); r.followNo = !Grade.answersFollowUp(r.follow, followUp(id));
    if (r.followNo) return false;
    r.page = 'result'; r.was = C(id).state; r.why = apply(id, { type: 'teachback', pass: true, assisted: r.saw }); if (r.saw) r.held = 'practiceSource'; finish(id, true); return true;
  }
  const retry = (id) => { const r = rec(id); r.page = 'ask'; r.text = ''; };
  const override = (id, to) => { const r = rec(id); r.was = C(id).state; r.why = apply(id, { type: 'override', to }); };
  // A card the student or the app made. While the day is not done it is asked today (Plan.firstDay), so new material
  // has something to do at once; it then stands at the end of today's row.
  const fresh = (courseId, pid, text, state, more = {}) => { const id = Store.newId('c'), day = state === 'new' ? Plan.firstDay(D, today()) : today(); D.cards.push({ id, courseId, type: 'question', text, note: '', anchors: pid ? [pid] : [], state, origin: 'student', edited: false, due: day, ladderKey: pid && !more.plain ? D.ai.ladderByPassage[pid] : null, history: [], ...more }); Tasks.output(D, 'card', id); join(id); return id; };
  function join(id) { const r = Plan.today(D, today()).find((x) => x.card.id === id); if (r && !S.order.includes(id)) { S.order.push(id); S.reason[id] = r.reason; } }
  // The question for a whole passage: its heading or its first sentence, to be told in the student's own words.
  const question = (pid) => { const p = P(pid), s = (p.heading || p.text.split(/(?<=[.。!！?？])\s*/)[0]).trim(); return w('tellIt', { s: s.length > 60 ? s.slice(0, 60).trim() + '…' : s }); };
  // What was said about a new card is what will happen to it.
  const told = (id) => (S.order.includes(id) ? w('made') : C(id).due > today() ? w('madeNext') : w('madeLater', { n: Plan.NEW_A_DAY }));
  function drop(id) { D.cards = D.cards.filter((c) => c.id !== id); S.order = S.order.filter((x) => x !== id); S.done = S.done.filter((x) => x !== id); delete S.rec[id]; delete S.reason[id]; }

  window.M = { D, S, W, KEY, KEEP, disk, esc, w, zi, two, P, C, Src, local, text, own, course, anchor, srcTitle, pagesOf, rec, prompt, points, followUp, practice, minutes, reviewed, why, submit, judge, answerFollow, retry, override, apply, fresh, question, told, drop, finish, startDay, save, get TODAY() { return today(); } };
})();
