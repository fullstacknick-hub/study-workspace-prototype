/*
 * The browser walk: the second half of node prototype/js/test.js (check.js starts it).
 *
 * 1. Views: every page, sheet and dialog in VIEWS, at three sizes, in two languages, light and dark.
 *    Each is looked at by scan.js and must not cause a script or console error. The last check fails
 *    when a route or a kind of sheet has no view here, so a new page needs its row in VIEWS. Then
 *    signature.html, in both languages.
 * 2. Reading pages: what can lie over the reading page, on each page colour the student can choose.
 * 3. Journeys: whole tasks with real clicks and real typing, with full and with reduced motion.
 *
 * A view: [name, route, options]. The options run in the page, on fresh sample data, in this order:
 *   data(S)  changes the data before the page is drawn
 *   then(S)  acts on the drawn page, for example opens a sheet
 *   on       the sizes it exists at, when not all: 'phone tabletp tablet'
 */
const fs = require('fs'), path = require('path');
const B = require('./browser'), scan = require('./scan');

const SIZES = ['phone', 'tabletp', 'tablet'], LANGS = ['en', 'zh'], THEMES = ['light', 'dark'];
const CH5 = { name: 'reader', sourceId: 's-ch5' };
const sheet = (r) => `(S) => Screens.kit.openResult(${JSON.stringify(r)})`;
// An article in the library with two pasted paragraphs: an English one the student translated, and a Chinese one.
const pasted = `(S) => {
  const s = ArticleSource.add(S.data, ReadingList.item('cigarette-price-elasticity-nepal'), 'econ', ARTICLES.captured);
  const [a, b] = ArticleSource.paste(S.data, s.id, 'A paragraph that a student pasted, for this check.\\n\\n学生粘贴的一段中文，只在检查里用。');
  ArticleSource.translate(S.data, a.id, '学生为检查写的译文。');
  if (S.route.name === 'reader') S.route.sourceId = s.id;
  S.ui.revealed = { [a.id]: true, [b.id]: true }; S.ui.pasted = [a.id, b.id]; S.ui.art = s.id;
}`;
// Data that begins with the student's own material. With text: one course and a source with that text, open.
const OWN_TEXT = 'Week 2: supply\n\nThe supply curve shows how much sellers offer at each price. It slopes upwards when a higher price covers the cost of a further unit.\n\n供给曲线说明在每个价格下卖方愿意卖多少。';
const OWN = (S) => { S.data = Store.empty(APP_DATA); };
const ownText = (more = '') => `(S) => {
  S.data = Store.empty(APP_DATA);
  S.data.courses.push({ id: 'k1', name: 'Labour economics', short: 'Labour', code: 'EC3353', exam: Domain.addDays(Store.today(S.data), 12), written: ['name', 'short'] });
  S.data.sources.push({ id: 'sx', courseId: 'k1', type: 'text', file: 'paste', title: 'Week 2: supply', detailKey: 'src.ownPaste', pages: 1, language: 'en', outline: [], progress: 0, imported: Store.today(S.data), lastOpened: Store.today(S.data) });
  ${JSON.stringify(OWN_TEXT.split('\n\n').slice(1))}.forEach((text, i) => S.data.passages.push({ id: 'px' + (i + 1), sourceId: 'sx', anchor: { page: 1, para: i + 1 }, text, kind: 'added', lang: i ? 'zh' : 'en' }));
  ${more}
}`;
const HOSTILE = 'const bad = `"><img src=x onerror="console.error(1)"><h1>${"x".repeat(90)}`; S.data.sources[0].title = bad; S.data.passages[0].text = bad; Object.assign(S.data.courses[0], { name: bad, short: bad.slice(0, 30), code: "<b>" });';
const READ = `async (S) => { S.data.adding.text = ${JSON.stringify(OWN_TEXT)}; await Adding.take({ text: S.data.adding.text }); }`;
// Answers a card so that a point is missing, and opens its first source (return-source.js).
const MISS = `() => { Review.fill(); document.querySelector('[data-act="rv-submit"]').click(); document.querySelector('.srcoffer .btn').click(); }`;
const VIEWS = [
  ['today', { name: 'today' }],
  ['today, all reviewed', { name: 'today' }, { data: (S) => { for (let r; (r = Plan.today(S.data, '2026-12-17')).length;) r.forEach(({ card: c }) => { S.data.review[c.id] = { date: '2026-12-17', page: 'done', text: 'x', tries: 1 }; if (c.state === 'new') { (c.history = c.history || []).push({ date: '2026-12-17', from: 'new', to: 'practicing', event: 'teach-back' }); c.state = 'practicing'; } }); } }],
  ['today, no cards', { name: 'today' }, { data: (S) => { S.data.cards = []; } }],
  ['today, a card from a Chinese note', { name: 'today' }, { data: (S) => { S.data.cards = [{ id: 'cn', courseId: 'econ', text: t('card.passageIDontGet', { q: UI.quote(S.data.passages.find((p) => p.id === 'p-n1').text.slice(0, 14)) }), anchors: ['p-n1'], state: 'confused', due: '2026-12-17', ladderKey: 'line', history: [] }]; } }],
  ['card beside today', { name: 'today', cardId: 'c2' }],
  ['card, question', { name: 'card', cardId: 'c1', from: 'library' }],
  ['card, half an answer', { name: 'card', cardId: 'c1', from: 'library' }, { then: () => Review.fill() }],
  ['card, points missing', { name: 'card', cardId: 'c1', from: 'library' }, { then: () => { Review.fill(); document.querySelector('[data-act="rv-submit"]').click(); } }],
  ['card, a contradiction', { name: 'card', cardId: 'c2', from: 'library' }, { data: (S) => { S.data.review.c2 = { date: '2026-12-17', page: 'ask', helped: false, tries: 0, text: 'Demand is inelastic because elasticity is greater than 1.' }; }, then: () => document.querySelector('[data-act="rv-submit"]').click() }],
  ['card, not remembered', { name: 'card', cardId: 'c2', from: 'library' }, { then: () => document.querySelector('[data-act="rv-forgot"]').click() }],
  ['card, follow-up', { name: 'card', cardId: 'c3', from: 'library' }, { data: (S) => { S.data.review.c3 = { date: '2026-12-17', page: 'follow', mode: 'teach', text: 'x', fu: '', tries: 1 }; } }],
  ['card, passed', { name: 'card', cardId: 'c7', from: 'library' }, { data: (S) => { S.data.review.c7 = { date: '2026-12-17', page: 'done', mode: 'teach', text: 'It is the percentage change in quantity divided by the percentage change in price.', fu: 'It would fall.', tries: 1, passed: true }; Object.assign(S.data.cards.find((c) => c.id === 'c7'), { state: 'explained', due: '2026-12-18' }); } }],
  ['card, almost', { name: 'card', cardId: 'c3', from: 'library' }, { data: (S) => { S.data.review.c3 = { date: '2026-12-17', page: 'done', mode: 'teach', text: 'x', fu: 'My answer', tries: 1, passed: false }; } }],
  ['card, a second check on one day', { name: 'card', cardId: 'c2', from: 'library' }, { data: (S) => { S.data.cards[1].reviews = [{ date: '2026-12-17', rating: 3, state: 'explained', event: 'check' }]; S.data.review.c2 = { date: '2026-12-17', page: 'ask', helped: false, tries: 0, text: SAMPLES.c2[I18n.lang].check[1] }; }, then: () => document.querySelector('[data-act="rv-submit"]').click() }],
  ['card, no key points', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { S.data.cards[0].ladderKey = null; S.data.review.c1 = { date: '2026-12-17', page: 'result', mode: 'teach', text: 'My answer', result: null, tries: 1 }; } }],
  ['library', { name: 'library' }],
  ['library, by date', { name: 'library', sort: 'recent', course: 'econ' }],
  ['library, cards', { name: 'library', tab: 'cards' }],
  ['library, no cards in a state', { name: 'library', tab: 'cards', filter: 'retained', course: 'writ' }],
  ['library, glossary', { name: 'library', tab: 'glossary' }, { data: (S) => { S.ui.glossOpen = 'g1'; } }],
  ['library, a source', { name: 'library', sourceId: 's-ch5' }],
  ['library, a term', { name: 'library', tab: 'glossary', termId: 'g7' }],
  ['reader', CH5, { data: (S) => { S.data.notes.push({ id: 'n1', passageId: 'p1', text: 'My note', date: '2026-12-17' }); S.ui.revealed = { p1: true, p4: true }; } }],
  ['reader, both languages', CH5, { data: (S) => { S.reading.view = 'both'; } }],
  ['reader, slides', { name: 'reader', sourceId: 's-l6' }],
  ['reader, a photo', { name: 'reader', sourceId: 's-ps3' }, { data: (S) => { S.ui.revealed = { 'p-ps1': true, 'p-ps3': true }; } }],
  ['reader, the student’s notes', { name: 'reader', sourceId: 's-n1' }, { data: (S) => { S.ui.revealed = { 'p-n1': true }; } }],
  ['reader, the notes translated', { name: 'reader', sourceId: 's-n1' }, { data: (S) => { S.reading.view = 'both'; S.data.translatedPages['s-n1'] = [1]; } }],
  ['reader, no text', CH5, { data: (S) => { S.data.passages = S.data.passages.filter((p) => p.sourceId !== 's-ch5'); } }],
  ['reader, largest text', CH5, { data: (S) => { S.reading.size = 28; S.ui.revealed = { p1: true }; } }],
  ['library, found', { name: 'library', q: 'elastic', all: ['terms'] }],
  ['library, found in Chinese', { name: 'library', q: '香烟税' }],
  ['library, nothing found', { name: 'library', q: 'photosynthesis', course: 'econ' }],
  ['ask, no question yet', { name: 'ask' }],
  ['ask, an empty question', { name: 'ask' }, { then: () => document.querySelector('[data-act="ask-go"]').click() }],
  ['ask, the question is changed', { name: 'ask', q: 'What is a tax?', typed: 'What is a tax on cigarettes?' }],
  ['ask, passages and no answer', { name: 'ask', q: 'Why do smokers not react much to a cigarette tax?' }],
  ['ask, in Chinese', { name: 'ask', q: '为什么香烟税的收入会越来越少？', course: 'econ' }],
  ['ask, nothing found', { name: 'ask', q: 'What is photosynthesis?' }],
  ['ask, a card has the question', { name: 'ask', q: 'x' }, { data: (S) => { S.route.q = S.data.cards[1].text; } }],
  ['ask, a course is never sent', { name: 'ask', q: 'x' }, { data: (S) => { S.route.q = S.data.ai.ask.q; S.data.courses[0].neverSend = true; } }],
  ['sheet: a passage for the card', { name: 'ask', q: 'What is a tax?' }, { then: sheet({ kind: 'card-passage', ids: ['p7', 'p-ps3'], use: 'save' }) }],
  ['problem', { name: 'problem' }],
  ['problem, found', { name: 'problem' }, { data: (S) => { S.data.drafts.problem = { now: { problem: 'A theatre raises its ticket price from $20 to $25 and sales fall from 500 to 400. Use the midpoint method. Is demand elastic?' }, was: {} }; } }],
  ['problem, in Chinese', { name: 'problem' }, { data: (S) => { S.data.drafts.problem = { now: { problem: '某咖啡店把价格从 20 元提高到 25 元，销量从 300 杯降到 240 杯。用中点法求需求价格弹性。' }, was: {} }; } }],
  ['problem, nothing found', { name: 'problem' }, { data: (S) => { S.data.drafts.problem = { now: { problem: 'Balance the equation of photosynthesis.' }, was: {} }; } }],
  ['problem, a card was made', { name: 'problem', made: 'c2' }],
  ['answer', { name: 'ask', q: 'x' }, { data: (S) => { S.route.q = Content.local(S.data.ai.ask.q); } }],
  ['answer, a source is gone', { name: 'ask', q: 'x' }, { data: (S) => { S.route.q = Content.local(S.data.ai.ask.q); S.data.passages = S.data.passages.filter((p) => !S.data.ai.ask.answer[0].anchors.includes(p.id)); } }],
  ['progress', { name: 'progress' }],
  ['progress, the day was taken back', { name: 'progress' }, { data: (S) => { S.data.cards[0].history.push({ date: '2026-12-22', from: 'practicing', to: 'confused' }); } }],
  ['projects', { name: 'projects' }],
  ['project, draft', { name: 'project', projectId: 'pr1', tab: 'draft' }],
  ['project, claims checked', { name: 'project', projectId: 'pr1', tab: 'draft' }, { data: (S) => { S.data.projects[0].checked = true; } }],
  ['project, a source the student attached', { name: 'project', projectId: 'pr1', tab: 'draft' }, { data: (S) => { const p = S.data.projects[0]; p.checked = true; p.draft.flatMap((d) => d.claims || []).filter((c) => ['none', 'partly'].includes(c.status)).forEach((c) => { c.evidence = [...c.evidence, 'p7']; c.mine = ['p7']; if (c.status === 'none') c.status = 'attached'; }); } }],
  ['sheet: a discussion', { name: 'project', projectId: 'pr1', tab: 'board' }, { then: sheet({ kind: 'talk' }) }],
  ['sheet: evidence for a question', { name: 'project', projectId: 'pr1', tab: 'board' }, { then: sheet({ kind: 'question-sources', q: 'q2' }) }],
  ['sheet: sources for a sentence', { name: 'project', projectId: 'pr1', tab: 'draft' }, { data: (S) => { S.data.projects[0].checked = true; }, then: (S) => { const d = S.data.projects[0].draft.find((x) => (x.claims || []).some((c) => c.status === 'none')); Screens.kit.openResult({ kind: 'claim-sources', d: d.id, i: d.claims.findIndex((c) => c.status === 'none') }); } }],
  ['project, board', { name: 'project', projectId: 'pr1', tab: 'board' }],
  ['project, members', { name: 'project', projectId: 'pr1', tab: 'members' }],
  ['project, tasks', { name: 'project', projectId: 'pr1', tab: 'tasks' }],
  ['project, no tasks', { name: 'project', projectId: 'pr1', tab: 'tasks' }, { data: (S) => { S.data.projects[0].tasks = []; } }],
  ['project, activity', { name: 'project', projectId: 'pr1', tab: 'activity' }],
  ['project, activity of a day', { name: 'project', projectId: 'pr1', tab: 'activity', heatDay: { member: 'm4', day: '2026-12-15' } }],
  ['project, activity of earlier weeks', { name: 'project', projectId: 'pr1', tab: 'activity', heatWeeks: 4 }],
  ['project, activity for another member', { name: 'project', projectId: 'pr1', tab: 'activity', heatDay: { member: 'me', day: '2026-12-15' } }, { data: (S) => { S.data.actingAs = 'm2'; } }],
  ['projects, for an outsider', { name: 'projects' }, { data: (S) => { S.data.actingAs = 'outsider'; } }],
  ['project, for an outsider', { name: 'project', projectId: 'pr1', tab: 'activity' }, { data: (S) => { S.data.actingAs = 'outsider'; } }],
  ['task, for an outsider', { name: 'task', projectId: 'pr1', taskId: 'k5' }, { data: (S) => { S.data.actingAs = 'outsider'; } }],
  ['task, to claim', { name: 'task', projectId: 'pr1', taskId: 'k1' }],
  ['task, in progress', { name: 'task', projectId: 'pr1', taskId: 'k2' }, { data: (S) => { S.data.actingAs = 'm4'; } }],
  ['task, in progress by another', { name: 'task', projectId: 'pr1', taskId: 'k2' }],
  ['task, submitted', { name: 'task', projectId: 'pr1', taskId: 'k3' }],
  ['task, not for its submitter', { name: 'task', projectId: 'pr1', taskId: 'k4' }, { data: (S) => { S.data.actingAs = 'm2'; } }],
  ['task, returned without a comment', { name: 'task', projectId: 'pr1', taskId: 'k4' }, { then: () => document.querySelector('[data-type="return"]').click() }],
  ['task, returned', { name: 'task', projectId: 'pr1', taskId: 'k5' }],
  ['task, approved', { name: 'task', projectId: 'pr1', taskId: 'k6' }],
  ['task, approved, a card of the student', { name: 'task', projectId: 'pr1', taskId: 'k5' }, { data: (S) => { const x = S.data.projects[0].tasks.find((y) => y.id === 'k5'); x.state = 'approved'; x.items = [{ type: 'card', id: 'c2' }, { type: 'card', id: 'c5' }]; } }],
  ['task, its work is gone', { name: 'task', projectId: 'pr1', taskId: 'k5' }, { data: (S) => { S.data.cards = S.data.cards.filter((c) => c.id !== 'c5'); } }],
  ['card, missed on three days', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { ['2026-12-14', '2026-12-15', '2026-12-17'].forEach((date) => S.data.sessions.push({ card: 'c1', event: 'self-assess', pass: false, date })); Object.assign(S.data.cards[0], { ownPoints: ['A point of my own'] }); S.data.review.c1 = { date: '2026-12-17', page: 'result', mode: 'teach', self: 'notYet', text: 'My answer', helped: false, tries: 1 }; } }],
  ['task, gone', { name: 'task', projectId: 'pr1', taskId: 'x' }],
  ['sheet: create task', { name: 'project', projectId: 'pr1', tab: 'tasks' }, { then: () => { Screens.kit.openResult({ kind: 'new-task', projectId: 'pr1' }); document.querySelector('[data-act="add-task"]').click(); } }],
  ['sheet: assign', { name: 'task', projectId: 'pr1', taskId: 'k1' }, { then: sheet({ kind: 'assign-task' }) }],
  ['sheet: submit, nothing chosen', { name: 'task', projectId: 'pr1', taskId: 'k2' }, { data: (S) => { S.data.actingAs = 'm4'; }, then: () => { Screens.kit.openResult({ kind: 'submit-task' }); document.querySelector('[data-act="send-task"]').click(); } }],
  ['sheet: submit again', { name: 'task', projectId: 'pr1', taskId: 'k5' }, { then: sheet({ kind: 'submit-task' }) }],
  ['sheet: a shared card', { name: 'task', projectId: 'pr1', taskId: 'k5' }, { data: (S) => { S.data.actingAs = 'm2'; }, then: sheet({ kind: 'shared-item', type: 'card', id: 'c2' }) }],
  ['sheet: a shared source', { name: 'task', projectId: 'pr1', taskId: 'k3' }, { data: (S) => { S.data.actingAs = 'm2'; }, then: sheet({ kind: 'shared-item', type: 'source', id: 's-l6' }) }],
  ['sheet: a part of the draft', { name: 'task', projectId: 'pr1', taskId: 'k4' }, { then: sheet({ kind: 'shared-item', type: 'draft', id: 'd2' }) }],
  ['settings', { name: 'settings' }],
  ['settings, signed in', { name: 'settings' }, { data: (S) => { S.user = { id: 'u-1', name: I18n.lang === 'zh' ? '林一' : 'Robin', email: 'robin@example.org' }; } }],
  ['settings, a long name and address', { name: 'settings' }, { data: (S) => { S.user = { id: 'u-1', name: 'R'.repeat(40), email: 'r'.repeat(60) + '@' + 'example'.repeat(6) + '.org' }; }, then: (S) => App.snack('snack.signedIn', { name: S.user.name }) }],
  ['settings, no accounts here', { name: 'settings' }, { data: () => { Auth.repo = Auth.local({ storage: () => localStorage, crypto: {} }); } }],
  ['settings, storage is blocked', { name: 'settings' }, { data: () => { Auth.repo = Auth.local({ storage: () => null, crypto }); } }],
  ['welcome', { name: 'welcome' }],
  ['welcome, the guest has data', { name: 'welcome' }, { data: (S) => { S.data.dayOffset = 1; } }],
  ['welcome, no accounts here', { name: 'welcome' }, { data: () => { Auth.repo = Auth.local({ storage: () => localStorage, crypto: {} }); } }],
  ['sign in', { name: 'signin' }],
  ['sign in, the guest has data', { name: 'signin' }, { data: (S) => { S.data.dayOffset = 1; } }],
  ['sign in, no accounts here', { name: 'signin' }, { data: () => { Auth.repo = Auth.local({ storage: () => null, crypto }); } }],
  ['sign in, at work', { name: 'signin' }, { data: () => { Auth.repo = { ...Auth.repo, login: () => new Promise(() => {}) }; }, then: () => { document.getElementById('in-email').value = 'a@example.org'; document.getElementById('in-password').value = 'x'; document.querySelector('[data-act="sign-in"]').click(); } }],
  ['sign in, not saved', { name: 'signin' }, { data: (S) => { S.ui.failed = 'acc.errSave'; } }],
  ['create account', { name: 'signup' }],
  ['create account, every field wrong', { name: 'signup' }, { data: (S) => { S.data.dayOffset = 1; }, then: () => document.querySelector('[data-act="sign-up"]').click() }],
  ['sheet: no password recovery', { name: 'signin' }, { then: sheet({ kind: 'acc-forgot' }) }],
  ['sheet: no email verification', { name: 'settings' }, { then: sheet({ kind: 'acc-verify' }) }],
  ['model provider', { name: 'provider' }],
  ['fonts', { name: 'fonttest' }],
  ['fonts, a passage', { name: 'fonttest' }, { then: () => document.querySelector('[data-act="ft-start"]').click() }],
  ['fonts, a question', { name: 'fonttest' }, { then: () => { document.querySelector('[data-act="ft-start"]').click(); document.querySelector('[data-act="ft-done"]').click(); } }],
  ['fonts, the result', { name: 'fonttest' }, { then: (S) => { document.querySelector('[data-act="ft-start"]').click(); for (let i = 0; i < 8; i++) { S.ui.ft.t0 -= 2e4; document.querySelector('[data-act="ft-done"]').click(); document.querySelector('[data-act="ft-answer"]').click(); } } }],
  // Own material and courses (stage 7)
  ['add', { name: 'add' }],
  ['add, a file that cannot be read', { name: 'add' }, { then: () => Adding.take(new File(['x'], 'Lecture 4.key')) }],
  ['add, nothing pasted', { name: 'add' }, { then: () => document.querySelector('[data-act="add-next"]').click() }],
  ['add, at work', { name: 'add' }, { then: () => { const f = new File(['x'], 'Lecture 4.pdf'); f.arrayBuffer = () => new Promise(() => {}); Adding.take(f); } }],
  ['add-check, what was read', { name: 'add' }, { then: READ }],
  ['add-check, without a course', { name: 'add' }, { data: OWN, then: `async (S) => { await (${READ})(S); document.querySelector('[data-act="do-add"]').click(); }` }],
  ['add-check, after a reload', { name: 'add-check' }],
  ['sheet: a way to add that is not available', { name: 'add' }, { then: sheet({ kind: 'cap-none', what: 'photo' }) }],
  ['course, a new one', { name: 'course' }, { then: () => document.querySelector('[data-act="course-save"]').click() }],
  ['course, to change', { name: 'course', courseId: 'econ' }],
  ['sheet: a course with something in it', { name: 'course', courseId: 'econ' }, { then: sheet({ kind: 'course-full' }) }],
  ['sheet: start with own material', { name: 'settings' }, { then: sheet({ kind: 'own-start' }) }],
  ...[['today'], ['library'], ['library', { tab: 'cards' }], ['library', { tab: 'glossary' }], ['library', { tab: 'notes' }], ['projects'], ['progress'], ['graph'], ['graph', { list: true }], ['settings'], ['welcome'], ['articles']]
    .map(([name, more = {}]) => ['empty, ' + [name, ...Object.values(more)].join(' '), { name, ...more }, { data: OWN }]),
  ['own, a course without sources', { name: 'library' }, { data: ownText('S.data.sources = []; S.data.passages = [];') }],
  ['own, hostile names, library', { name: 'library' }, { data: ownText(HOSTILE) }],
  ['own, hostile names, reader', { name: 'reader', sourceId: 'sx' }, { data: ownText(HOSTILE) }],
  ['own, hostile names, course', { name: 'course', courseId: 'k1' }, { data: ownText(HOSTILE), then: sheet({ kind: 'course-full' }) }],
  ['own, library', { name: 'library' }, { data: ownText() }],
  ['own, reader', { name: 'reader', sourceId: 'sx' }, { data: ownText('S.reading.view = "both"; S.ui.revealed = { px1: true }; ArticleSource.translate(S.data, "px2", "The supply curve says how much sellers want to sell at each price.");') }],
  ['own, about a source', { name: 'source', sourceId: 'sx' }, { data: ownText() }],
  ...['explain', 'breakdown', 'ask', 'calc', 'related'].map((kind) => ['own, result: ' + kind, { name: 'reader', sourceId: 'sx' }, { data: ownText(), then: sheet({ kind, pid: 'px1' }) }]),
  ['own, result: new term', { name: 'reader', sourceId: 'sx' }, { data: ownText(), then: sheet({ kind: 'addterm', pid: 'px1', text: 'supply curve' }) }],
  ['own, a passage marked', { name: 'reader', sourceId: 'sx' }, { data: ownText(), then: (S) => { S.ui.sel = { pid: 'px1', text: 'supply curve', x: 200, y: 400, y2: 430 }; Screens.act['sel-confused'](); } }],
  ['sheet: about a card', { name: 'card', cardId: 'c2', from: 'library' }, { data: (S) => { S.ui.showHistory = 'c2'; }, then: sheet({ kind: 'about', cardId: 'c2' }) }],
  ['sheet: change state', { name: 'library', tab: 'cards' }, { then: sheet({ kind: 'override', cardId: 'c2', pick: 'retained' }) }],
  ['sheet: hint', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { S.data.help.c1 = { date: '2026-12-17', opened: 2, attempt: '', se: '' }; }, then: sheet({ kind: 'hint', cardId: 'c1' }) }],
  ['sheet: passage', { name: 'card', cardId: 'c1', from: 'library' }, { then: sheet({ kind: 'passage', anchor: 'p4' }) }],
  ['sheet: practice', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { S.ui.answer = { 'q-line': 1 }; }, then: sheet({ kind: 'quiz', cardId: 'c1' }) }],
  ['sheet: reset', { name: 'settings' }, { then: sheet({ kind: 'reset' }) }],
  ['sheet: page and fonts', { name: 'settings' }, { then: sheet({ kind: 'reading' }) }],
  ['result: confused, all help open', CH5, { data: (S) => { S.data.help.c1 = { date: '2026-12-17', opened: 4, attempt: 'My attempt', se: '' }; }, then: sheet({ kind: 'confused', pid: 'p4', cardId: 'c1' }) }],
  ['result: ask, attempt needed', CH5, { data: (S) => { S.data.help['ask-p4'] = { date: '2026-12-17', opened: 2, attempt: '', se: '' }; }, then: (S) => { Screens.kit.openResult({ kind: 'ask', pid: 'p4' }); document.querySelector('[data-act="save-attempt"]').click(); } }],
  ['result: translation of a term', CH5, { then: sheet({ kind: 'translate', pid: 'p2', text: 'elastic' }) }],
  ['result: explanation', CH5, { then: sheet({ kind: 'explain', pid: 'p2' }) }],
  ['result: explanation from two sources', { name: 'reader', sourceId: 's-n1' }, { then: sheet({ kind: 'explain', pid: 'p-n2' }) }],
  ['result: breakdown', CH5, { then: sheet({ kind: 'breakdown', pid: 'p7' }) }],
  ['result: calculation', CH5, { then: sheet({ kind: 'calc', pid: 'p3' }) }],
  ['result: new term', CH5, { then: (S) => { Screens.kit.openResult({ kind: 'addterm', pid: 'p2', text: 'unit elastic' }); document.getElementById('gz').value = ''; document.querySelector('[data-act="save-term"]').click(); } }],
  ['result: note', CH5, { then: () => { Screens.kit.openResult({ kind: 'note', pid: 'p1' }); document.querySelector('[data-act="save-note"]').click(); } }],
  ['result: related', CH5, { then: sheet({ kind: 'related', pid: 'p1' }), on: 'phone tabletp' }],
  ['result: notes', CH5, { then: sheet({ kind: 'notes' }), on: 'phone tabletp' }],
  ['result: glossary', CH5, { then: sheet({ kind: 'glossary' }), on: 'phone tabletp' }],
  ...['reading', 'related', 'notes', 'glossary', 'result'].map((pane) => [`pane: ${pane}`, CH5, { data: `(S) => { S.ui.pane = '${pane}'; }`, on: 'tablet' }]),
  ['dialog: ai-info', CH5, { then: () => { Screens.kit.openResult({ kind: 'explain', pid: 'p2' }); document.querySelector('#screen .result .tag.role').click(); } }],
  ['menu of the reader', CH5, { then: () => document.querySelector('[data-act="reader-more"]').click() }],
  ['menu of a selection', CH5, { then: (S) => { S.ui.sel = { pid: 'p3', text: 'average', x: 200, y: 400, y2: 430 }; App.renderOverlay(); document.querySelector('[data-act="sel-more"]').click(); } }],
  ['toolbar of a selection', CH5, { then: (S) => { S.ui.sel = { pid: 'p3', text: 'average', x: 200, y: 400, y2: 430 }; App.renderOverlay(); } }],
  // Stage 4: back to the source after a miss
  ['back to the source', { name: 'card', cardId: 'c2', from: 'library' }, { then: MISS }],
  ['back to the source, its points shown', { name: 'card', cardId: 'c2', from: 'library' }, { then: `(S) => { (${MISS})(S); if (S.wc === 'compact') document.querySelector('[data-act="src-size"]').click(); document.querySelector('[data-act="rv-points"]').click(); }` }],
  ['back to the source, a result over it', { name: 'card', cardId: 'c2', from: 'library' }, { then: `(S) => { (${MISS})(S); Screens.kit.openResult({ kind: 'explain', pid: 'p2' }); }` }],
  ['back to the source, from the follow-up', { name: 'card', cardId: 'c9', from: 'library' }, { data: (S) => { S.data.review.c9 = { date: '2026-12-17', page: 'done', mode: 'teach', text: 'x', fu: 'My answer', tries: 1, passed: false }; }, then: (S) => { document.querySelector('.srcoffer li:last-child .li').click(); if (S.wc === 'compact') document.querySelector('[data-act="src-size"]').click(); } }],
  ['back to the source, from a practice question', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { S.ui.answer = { 'q-line': 1 }; }, then: () => { Screens.kit.openResult({ kind: 'quiz', cardId: 'c1' }); document.querySelector('#overlay .srcoffer .btn').click(); } }],
  ['card, answer again', { name: 'card', cardId: 'c2', from: 'library' }, { then: `(S) => { (${MISS})(S); document.querySelector('[data-act="src-answer"]').click(); }` }],
  ['card, answered again', { name: 'card', cardId: 'c2', from: 'library' }, { data: (S) => { S.data.cards[1].state = 'practicing'; S.data.cards[1].due = '2026-12-18'; S.data.review.c2 = { date: '2026-12-17', page: 'ask', text: SAMPLES.c2[I18n.lang].check[1], helped: true, tries: 1, asked: { mode: 'check', own: true, text: S.data.cards[1].check.prompt, points: S.data.cards[1].check.keyPoints } }; }, then: () => document.querySelector('[data-act="rv-submit"]').click() }],
  ['card, words of the day before, written with help', { name: 'card', cardId: 'c2', from: 'library' }, { data: (S) => { S.data.review.c2 = { date: '2026-12-16', page: 'ask', helped: true, tries: 0, text: 'Half an answer' }; } }],
  ['card, points shown', { name: 'card', cardId: 'c2', from: 'library' }, { data: (S) => { S.data.review.c2 = { date: '2026-12-17', page: 'ask', helped: false, tries: 0, text: 'Demand is inelastic because elasticity is greater than 1.' }; }, then: () => { document.querySelector('[data-act="rv-submit"]').click(); document.querySelector('[data-act="rv-points"]').click(); } }],
  ['card, follow-up answered after the source', { name: 'card', cardId: 'c3', from: 'library' }, { data: (S) => { S.data.review.c3 = { date: '2026-12-17', page: 'done', mode: 'teach', text: 'x', fu: 'y', tries: 1, passed: false, answered: true, helped: true }; } }],
  ['card, unclear, no key points', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { S.data.cards[0].ladderKey = null; }, then: () => document.querySelector('[data-act="rv-forgot"]').click() }],
  ['sheet: practice, the explanation', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { S.ui.answer = { 'q-line': 1 }; }, then: sheet({ kind: 'quiz', cardId: 'c1', shown: true }) }],
  ['progress, back to the source', { name: 'progress' }, { data: (S) => { S.data.sessions.push({ id: 's1', card: 'c2', event: 'help', level: 'Pointer', via: 'source', from: 'check', passages: ['p1'], ms: 1000, t: 1, date: '2026-12-17', by: 'guest' }); } }],
  ['notice', { name: 'library' }, { then: () => App.snack('snack.seSaved') }],
  // Daily reading (stage 3). Nepal: English, no picture, more than one course word; scrappage: a photo;
  // the delivery study: Chinese, with a long name of its site.
  ['today, the reading', { name: 'today' }, { data: (S) => { S.data.feed.saves['cigarette-price-elasticity-nepal'] = '2026-12-16'; }, then: () => document.querySelector('.daily').scrollIntoView() }],
  ['today, an article', { name: 'today', articleId: 'cigarette-price-elasticity-nepal' }],
  ['article, a photo', { name: 'article', articleId: '360info-vehicle-scrappage' }],
  ['article, Chinese, in the library', { name: 'article', articleId: 'cuhksz-delivery-pickup' }, { data: (S) => { ArticleSource.add(S.data, ReadingList.item('cuhksz-delivery-pickup'), 'econ', ARTICLES.captured); S.data.feed.likes['cuhksz-delivery-pickup'] = S.data.feed.saves['cuhksz-delivery-pickup'] = '2026-12-17'; } }],
  ['articles', { name: 'articles' }],
  ['articles, one open', { name: 'articles', show: 'academic', articleId: 'academic-integrity-four-countries' }],
  ['articles, none saved', { name: 'articles', show: 'saved' }],
  ['sheet: add an article', { name: 'article', articleId: 'cam-cold-heating-emissions' }, { then: sheet({ kind: 'add-article', article: 'cam-cold-heating-emissions', course: 'econ' }) }],
  ['library, an article', { name: 'library' }, { data: `(S) => { (${pasted})(S); S.route.sourceId = S.ui.art; }` }],
  ['reader, an article with nothing pasted', { name: 'reader' }, { data: (S) => { S.route.sourceId = ArticleSource.add(S.data, ReadingList.item('cuhksz-delivery-pickup'), 'econ', ARTICLES.captured).id; } }],
  ['reader, a pasted article', { name: 'reader' }, { data: pasted }],
  ['reader, a pasted article, both languages', { name: 'reader' }, { data: `(S) => { (${pasted})(S); S.reading.view = 'both'; }` }],
  ['reader, a paragraph that changed its language', { name: 'reader' }, { data: `(S) => { (${pasted})(S); ArticleSource.change(S.data, S.ui.pasted[0], '学生后来换成了中文。'); }` }],
  ['sheet: paragraph, empty', { name: 'reader' }, { data: pasted, then: (S) => { Screens.kit.openResult({ kind: 'change-pasted', para: S.ui.pasted[0] }); document.getElementById('cp').value = ''; document.querySelector('[data-act="save-pasted"]').click(); } }],
  ['reader, a paragraph was deleted', { name: 'reader' }, { data: pasted, then: (S) => Screens.act['delete-pasted']({ dataset: { p: S.ui.pasted[0] } }) }],
  ['sheet: own translation', { name: 'reader' }, { data: pasted, then: (S) => Screens.kit.openResult({ kind: 'own-translation', para: S.ui.pasted[1] }) }],
  ['term, from a deleted paragraph', { name: 'library', tab: 'glossary' }, { data: (S) => { S.data.glossary[0].anchors = ['gone']; S.ui.glossOpen = 'g1'; } }],
  ['card, its paragraph was deleted', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { Object.assign(S.data.cards[0], { ladderKey: null, anchors: ['gone'] }); S.data.review.c1 = { date: '2026-12-17', page: 'result', mode: 'teach', text: 'My answer', result: null, self: null, tries: 1 }; } }],
  ['card, own points beside the answer', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { S.data.cards[0].ownPoints = ['My point', '我的要点']; S.data.review.c1 = { date: '2026-12-17', page: 'result', mode: 'teach', as: 'teach', text: 'My answer', result: null, self: null, tries: 1 }; } }],
  ['card, judged clear', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { S.data.cards[0].ladderKey = null; S.data.cards[0].history.push({ date: '2026-12-17', from: 'practicing', to: 'explained', self: true }); S.data.review.c1 = { date: '2026-12-17', page: 'result', mode: 'teach', text: 'My answer', result: null, self: 'clear', passed: true, tries: 1 }; } }],
  ['card, not remembered, no key points', { name: 'card', cardId: 'c1', from: 'library' }, { data: (S) => { S.data.cards[0].ladderKey = null; S.data.review.c1 = { date: '2026-12-17', page: 'result', mode: 'check', text: '', result: null, self: 'notYet', tries: 1 }; } }],
  // Links, notes and the pages of items
  ['library, notes', { name: 'library', tab: 'notes' }],
  ['library, a new note that is not saved', { name: 'library', tab: 'notes' }, { data: (S) => { S.data.drafts = { new: { now: { text: 'Half a thought about [[g:g3]]' }, was: {}, route: { courseId: '' } } }; } }],
  ['library, no notes', { name: 'library', tab: 'notes' }, { data: (S) => { S.data.notes = []; } }],
  ['library, a card', { name: 'library', tab: 'cards', cardId: 'c3' }],
  ['library, a note', { name: 'library', tab: 'notes', noteId: 'n-tax' }],
  ['about a source', { name: 'source', sourceId: 's-ch5' }],
  ['about a card', { name: 'cardinfo', cardId: 'c4' }, { data: (S) => { S.data.cards[3].ownPoints = ['My point', '我的要点']; } }],
  ['about a card, its check is due', { name: 'cardinfo', cardId: 'c2' }],
  ['a term', { name: 'term', termId: 'g3' }, { data: (S) => { S.ui.allMentions = true; } }],
  ['a term, a new name', { name: 'term', termId: 'g8' }, { then: () => { document.querySelector('[data-act="rename"]').click(); Screens.kit.fieldFail('rn-term', 'err.name'); } }],
  ['a note', { name: 'note', noteId: 'n-spread' }],
  ['a note, names that lead nowhere', { name: 'note', noteId: 'nx' }, { data: (S) => { const x = { courseId: null, passageId: null, date: '2026-12-17' }; S.data.notes.push({ id: 'nx', text: '[[elastic]] [[Income effect]] 看[[收入效应]]。', ...x }, { id: 'ny', title: 'elastic', text: '', ...x }); } }],
  ['a note that is gone', { name: 'note', noteId: 'n-none' }],
  ['edit a card', { name: 'edit', ref: 'c:c3' }, { then: () => { document.getElementById('ed-question').value = ''; Screens.input.edit(document.getElementById('ed-question')); document.querySelector('[data-act="edit-save"]').click(); } }],
  ['edit a note', { name: 'edit', ref: 'n:n-slope' }],
  ['a new note', { name: 'edit' }],
  ['a new note, the list of names', { name: 'edit' }, { then: () => { const f = document.getElementById('ed-text'); f.focus(); f.value = 'A [['; f.setSelectionRange(4, 4); f.dispatchEvent(new Event('input', { bubbles: true })); } }],
  ['sheet: the item has changed', { name: 'edit', ref: 'n:n-tax' }, { data: (S) => { S.data.drafts = { 'n:n-tax': { now: { text: 'Mine', title: 'My title' }, was: { text: 'x', title: 'y' } } }; }, then: sheet({ kind: 'edit-clash', fields: ['title', 'text'] }) }],
  ['sheet: discard the changes', { name: 'edit', ref: 'n:n-tax' }, { then: sheet({ kind: 'edit-drop' }) }],
  ['sheet: a name that several have', { name: 'note', noteId: 'n-tax' }, { data: (S) => { S.data.notes.push({ id: 'ny', title: 'elastic', text: '', courseId: null, passageId: null }); }, then: sheet({ kind: 'link-miss', from: 'n:n-tax', raw: '[[elastic]]', name: 'elastic', why: 'many' }) }],
  ['sheet: a name nothing has', { name: 'note', noteId: 'n-tax' }, { then: sheet({ kind: 'link-miss', from: 'n:n-tax', raw: '[[x]]', name: 'Income effect', why: 'none' }) }],
  ['library, a card was deleted', { name: 'library', tab: 'cards' }, { then: () => Screens.act.delete({ dataset: { ref: 'c:c1' } }) }],
  // The graph
  ['graph', { name: 'graph' }, { data: (S) => { S.data.cards[2].note = '[[g:g4]] [[c:c1]]'; } }],
  ['graph, an item', { name: 'graph', pick: 'c:c3' }, { data: (S) => { S.data.cards[2].note = '[[g:g4]] [[c:c1]]'; S.data.graph.moved = { 'g:g4': [40, 40] }; } }],
  ['graph, only its connections', { name: 'graph', focus: { type: 'source', id: 's-st7' }, direct: true }],
  ['graph, a card whose check is due', { name: 'graph', pick: 'c:c2' }],
  ['graph, as a list', { name: 'graph', list: true }],
  ['graph, as a list with an item', { name: 'graph', list: true, course: 'stat', pick: 'g:g8' }],
  ['graph, nothing to show', { name: 'graph', off: ['source', 'card', 'term', 'note'] }],
  ['graph, a search', { name: 'graph' }, { then: () => { const q = document.getElementById('gr-q'); q.value = I18n.lang === 'zh' ? '弹性' : 'elastic'; q.dispatchEvent(new Event('input', { bubbles: true })); } }],
];
// What can lie over the reading page. Looked at on every page colour.
const PRESETS = ['light', 'sepia', 'green', 'dark'];
const OVER_TEXT = /^(back to the source.*|reader|reader, both.*|reader, a pasted article.*|result: (confused|translation|explanation|calculation|new term).*|pane: (reading|notes|result)|dialog.*|menu.*|toolbar.*|card, (points|a contra|almost).*|sheet: (hint|about).*)$/;

// Sent into the page: fresh sample data, the view, and no motion left running.
async function show(route, reading, data, then) {
  App.holdSaves(false); S.user = Auth.GUEST; // the accounts of the device again, if the last view had others
  App.closeSnack(); App.resetData();
  S.route = route;
  Object.assign(S.reading, { size: 17, view: null, preset: 'auto', fontLatin: 'Literata', fontCjk: 'Noto Sans SC' }, reading);
  if (data) data(S);
  App.render({ harness: true });
  if (then) await then(S);
  const frame = () => new Promise(requestAnimationFrame);
  await frame(); await frame();
  document.getAnimations().forEach((a) => a.finish());
  await frame();
}

// taken: the numbers of the checks that another browser beside this one has begun. Each takes the next free one.
async function run({ only = '', shots = '', each, taken = new Set() }) {
  let number = 0;
  const site = await B.serve(), chrome = await B.launch();
  let page;
  const E = (...args) => page.eval(...args);
  const ensure = (x, what) => { if (!x) throw new Error(what); };
  const equal = (got, want, what) => ensure(JSON.stringify(got) === JSON.stringify(want), `${what}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
  const errors = () => page.errors.splice(0);
  const picture = (...name) => (shots ? page.shot(path.join(shots, name.join('-').replace(/[^\w-]+/g, '_') + '.png'), '#screen') : null);

  // One check: a name, then what it does. It starts on fresh data and fails on any error in the page.
  async function check(group, name, fn) {
    const n = number++;
    if (!`${group}: ${name}`.includes(only) || taken.has(n)) return;
    taken.add(n);
    const r = { group, name, state: 'ok', msg: '' };
    try {
      await reset();
      const note = await fn();
      const bad = errors();
      ensure(!bad.length, bad.join('\n'));
      if (note) r.name += ` (${note})`;
    } catch (e) {
      r.state = 'failed'; r.msg = [e.message, ...errors()].join('\n');
      if (shots) await picture('failed', group, name).catch(() => {});
    }
    each(r);
  }
  async function reset() {
    await page.size(1500, 1480);
    await E(() => { App.holdSaves(true); localStorage.clear(); }); // held, so nothing is written back while the page closes
    await page.reload();
    await E(() => App.resetData()); await E(FONTS); // past the first page of a new device
    page.dialogs.length = 0;
  }
  const press = (...data) => E((list) => list.forEach(([k, v]) => document.querySelector(`#hbar [data-${k}="${v}"]`).click()), data);
  const setUp = (dev, lang, theme = 'light', motion = 'reduced') => press(['dev', dev], ['lang', lang], ['theme', theme], ['motion', motion]);
  const code = (fn) => (fn ? String(fn) : 'null');
  const open = ([, route, o = {}], reading = {}) => E(`(${show})(${JSON.stringify(route)}, ${JSON.stringify(reading)}, ${code(o.data)}, ${code(o.then)})`);

  // Looks at many views and reports each fault once, with the views it shows in.
  async function lookAt(views, label, reading) {
    const found = new Map(), add = (f, v) => found.set(f, [...(found.get(f) || []), v]);
    for (const v of views) {
      try { await open(v, reading); } catch (e) { add('does not open: ' + e.message.split('\n')[0], v[0]); continue; }
      (await E(`(${scan})()`)).forEach((f) => add(f, v[0]));
      errors().forEach((e) => add(e, v[0]));
      await picture(...label, v[0]);
    }
    ensure(!found.size, [...found].map(([f, where]) => `${f}\n   in ${where.slice(0, 4).join('; ')}${where.length > 4 ? ` and ${where.length - 4} more` : ''}`).join('\n'));
    return `${views.length} views`;
  }

  const J = { site: site.url, SIZES, check, ensure, equal, errors, setUp, open, picture, scan: () => E(`(${scan})()`), get page() { return page; }, tab: () => chrome.page({ background: true }), E };
  try {
    page = await chrome.page({ width: 1500, height: 1480 });
    await page.goto(site.url);
    for (const dev of SIZES) for (const lang of LANGS) for (const theme of THEMES) {
      await check('views', `${dev}, ${lang}, ${theme}`, async () => { await setUp(dev, lang, theme); return lookAt(VIEWS.filter(([, , o = {}]) => !o.on || o.on.includes(dev)), [dev, lang, theme]); });
    }
    for (const dev of SIZES) for (const preset of PRESETS) {
      await check('reading page', `${dev}, ${preset}, app light and dark`, async () => {
        const views = VIEWS.filter(([n, , o = {}]) => OVER_TEXT.test(n) && (!o.on || o.on.includes(dev))), done = [];
        for (const theme of THEMES) { await setUp(dev, theme === 'light' ? 'zh' : 'en', theme); done.push(await lookAt(views, [dev, preset, theme], { preset })); }
        return done.join(' + ');
      });
    }
    await check('views', 'every route and every kind of sheet has a view', async () => {
      const routes = await E(() => Screens.names('routes')), kinds = await E(() => Screens.names('sheets'));
      const inCode = [...fs.readFileSync(path.join(B.ROOT, 'js/screens.js'), 'utf8').matchAll(/^ {6}case '([\w-]+)':/gm)].map((m) => m[1]);
      const seen = JSON.stringify(VIEWS.map(([n, route, o = {}]) => [n, route, String(o.then)])).replace(/\\/g, '');
      const has = (key, x) => new RegExp(`"?${key}"?: ?["']${x}["']`).test(seen) || seen.includes(': ' + x);
      const missing = [...routes.filter((x) => !has('name', x)).map((x) => 'route ' + x), ...[...new Set([...kinds, ...inCode])].filter((x) => !has('kind', x)).map((x) => 'sheet ' + x)];
      ensure(!missing.length, 'no view in walk.js for: ' + missing.join(', '));
    });
    await check('views', 'signature.html, in both languages', async () => {
      try {
        await page.goto(site.url + 'signature.html');
        await E(FONTS);
        for (const lang of LANGS) {
          await page.click(`[data-set="lang"][data-v="${lang}"]`); await page.click('[data-set="motion"][data-v="reduced"]');
          const found = await E(`(${scan})()`);
          ensure(!found.length, `${lang}:\n${found.join('\n')}`);
        }
      } finally { await page.goto(site.url); }
    });
    await require('./journeys')(J);
    await require('./journeys-6')(J);
    await require('./journeys-3')(J);
    await require('./journeys-4')(J);
    await require('./journeys-7')(J);
    await require('./journeys-5')(J);
    await require('./journeys-5-graph')(J);
    await require('./journeys-8')(J);
    await require('./journeys-9')(J);
    await require('./journeys-10')(J);
    await require('./journeys-11')(J);
  } finally { await chrome.close(); site.close(); }
}

module.exports = { run };// The page shows before its fonts are there; what is measured is the page with them, where they can be had.
const FONTS = `Promise.race([Promise.all(['700 20px "Source Serif 4"', '400 16px "Source Sans 3"', '700 16px "Source Sans 3"', '400 17px Literata'].map((f) => document.fonts.load(f).catch(() => 0))).then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 4000))]).then(() => 1)`;
