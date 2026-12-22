/*
 * The checks of the search in the student's own material (finder.js), run with the others of checks.js.
 * What they hold up: a passage is shown for a question only if it has the words, and an AI answer only
 * under the question it was prepared for.
 */
(function () {
  const { same, ok, none } = Checks, add = (name, fn) => Checks.add('finding', name, fn);
  const data = () => Store.fresh(APP_DATA);
  // One passage for each text, in one source.
  const only = (texts, more = {}) => ({ ...data(), cards: [], notes: [], glossary: [], topics: {}, sources: [{ id: 's', courseId: 'econ', title: 'Script' }], passages: texts.map((text, i) => ({ id: 'q' + i, sourceId: 's', anchor: { page: 1, para: i + 1 }, text, zh: '' })), ...more });
  const ids = (d, q, o) => Finder.find(d, q, o).passages.map((h) => h.id);
  const shown = (h) => h.marks.map(([a, b]) => h.text.slice(a, b));

  const ASKED = ['What is a tax?', 'elasticity', '弹性', '香烟税', '为什么香烟税的收入会越来越少？', 'Why do smokers not react much to a cigarette tax?', '标准误和标准差有什么区别', 'sample mean', '转述', 'How do I cite a page?', 'What does 95% confidence mean?', '缺乏弹性',
    'A theatre raises its ticket price from $20 to $25 and sales fall from 500 to 400. Use the midpoint method. Is demand elastic?', '某咖啡店把价格从 20 元提高到 25 元，销量从 300 杯降到 240 杯。用中点法求需求价格弹性。'];
  const NOTHING = ['What is the capital of France?', 'How do I cook rice with eggs?', '今天晚上吃什么好', '量子纠缠是怎么回事', 'purple monkey dishwasher price', '写一首关于春天的诗', '天气预报说明天会下雨吗', 'What time does the last bus to the city leave when prices increase?', 'xqzv', '？！…', '   ', '', 'the', '为什么', 'What does it mean?'];

  add('A Latin word matches whole, with its plain endings: “elastic” is not in “inelastic”, “tax” is in “taxes”', () => {
    const d = only(['Demand is inelastic here.', 'Demand is elastic here.', 'Taxes were raised.', 'A taxi waits.', 'It was taxed.', 'A plane lands.', 'We plan ahead.', 'They planned it.', 'Two studies agree.', 'One study.', 'The stress is high.', 'Elasticity is a ratio.']);
    same(['elastic', 'inelastic', 'tax', 'taxes', 'taxi', 'plan', 'plane', 'study', 'stress', 'ELASTIC'].map((q) => ids(d, q).join()), ['q1', 'q0', 'q2,q4', 'q2,q4', 'q3', 'q6,q7', 'q5', 'q8,q9', 'q10', 'q1'], 'passages');
  });
  add('While the student types, the last word may be the beginning of one, but not when it is a word itself', () => {
    const d = only(['Demand is elastic here.', 'A taxi waits.', 'The tax is high.']);
    same([ids(d, 'elas'), ids(d, 'elas', { typing: true }), ids(d, 'tax', { typing: true }), ids(d, 'elas taxi', { typing: true })], [[], ['q0'], ['q2'], ['q1']], 'passages');
  });
  add('Chinese is found by the student’s words, and a character alone never makes a hit of a longer question', () => {
    const d = only(['提高税率起初会增加税收。', '吸烟者对价格的反应很弱。', '大家来不及换车。']);
    same(['税', '价格', '为什么吸烟者对价格反应弱？', '香蕉的价格', '车票多少钱'].map((q) => ids(d, q).join()), ['q0', 'q1', 'q1', 'q1', ''], 'passages');
  });
  add('The glossary finds a thing in the other language: 弹性 finds elasticity, and back', () => {
    const texts = ['Elasticity has no units.', '弹性没有单位。', 'Supply has a slope.'], g = [{ id: 'g', courseId: 'econ', term: 'elasticity', translation: '弹性', definition: '', anchors: [] }];
    same([ids(only(texts, { glossary: g }), '弹性'), ids(only(texts, { glossary: g }), 'elasticity'), ids(only(texts), '弹性')], [['q1', 'q0'], ['q0', 'q1'], ['q1']], 'passages');
    const d = data(); d.passages.forEach((p) => { delete p.zh; });
    ok(ids(d, '标准误').includes('p-st4'), 'an English passage by a Chinese term of the glossary');
  });
  add('What the words are not in is not found: nonsense, other subjects and questions of small words give an empty list', () => {
    const d = data();
    none(NOTHING.flatMap((q) => ['', 'en', 'zh'].map((lang) => [q, lang, Finder.closest(d, q, { lang: lang || 'en' }).length])).filter((x) => x[2]).map(String), 'questions with a passage that is not about them');
    same(NOTHING.map((q) => Finder.find(d, q).total), NOTHING.map(() => 0), 'anything found');
  });
  add('Every passage shown exists, has the words it is shown for, and shows them', () => {
    const d = data(), bad = [];
    ASKED.forEach((q) => ['en', 'zh'].forEach((lang) => {
      const list = Finder.closest(d, q, { lang });
      if (!list.length) bad.push(`${q}: nothing found`);
      list.forEach((h) => {
        const p = d.passages.find((x) => x.id === h.id), own = p && [p.text, p.zh, p.en].includes(h.text);
        const words = [...shown(h), ...(h.heading ? h.heading.marks.map(([a, b]) => h.heading.text.slice(a, b)) : [])];
        if (!own || !d.sources.some((s) => s.id === p.sourceId)) bad.push(`${q}: ${h.id} is not a passage of the material`);
        if (!h.words.length || !words.length) bad.push(`${q}: ${h.id} shows none of the words`);
        if (h.from < 0 || h.to > h.text.length || h.from >= h.to || (h.marks.length && !h.marks.some(([a, b]) => a >= h.from && b <= h.to))) bad.push(`${q}: the part of ${h.id} that is shown has no word in it`);
      });
    }));
    none(bad, 'results');
  });
  add('A text with every word comes first, a rare word weighs more, equal ones keep the order of the material', () => {
    const d = only(['demand demand demand', 'price and demand', 'demand falls', 'The surplus', 'price alone', 'demand again']);
    same([ids(d, 'price demand')[0], ids(d, 'demand')], ['q1', ['q0', 'q1', 'q2', 'q5']], 'order');
    same(ids(d, 'surplus demand')[0], 'q3', 'the rarer word');
    same(JSON.stringify(Finder.find(data(), 'elasticity')), JSON.stringify(Finder.find(data(), 'elasticity')), 'the same twice');
  });
  add('The course that is chosen, deleted sources and passages left out are respected', () => {
    const d = data(), of = (list) => [...new Set(list.map((h) => d.sources.find((s) => s.id === h.rec.sourceId).courseId))];
    same(of(Finder.find(d, 'mean', { course: 'stat' }).passages), ['stat'], 'courses');
    same(Finder.find(d, 'elasticity', { course: 'writ' }).total, 0, 'elasticity in Academic writing');
    const first = Finder.closest(d, 'cigarette tax')[0].id;
    ok(!Finder.closest(d, 'cigarette tax', { not: [first] }).some((h) => h.id === first), 'a passage that was left out');
    d.sources = d.sources.filter((s) => s.id !== 's-ch5');
    ok(!Finder.find(d, 'elasticity').passages.some((h) => h.rec.sourceId === 's-ch5'), 'a passage without its source');
  });
  add('Cards, terms, notes and sources are found by what the student wrote in them', () => {
    const d = data(), c = d.cards[0];
    Object.assign(c, { note: 'Remember the zebra', ownPoints: ['A giraffe is tall'] }); d.notes.push({ id: 'nz', text: 'Buy a hippo [[g:g1]]', date: '2026-12-17' });
    const at = (q) => { const r = Finder.find(d, q); return ['cards', 'terms', 'notes', 'sources'].filter((k) => r[k].length).join(); };
    same([at('zebra'), at('giraffe'), at('hippo'), at('Paraphrasing')], ['cards', 'cards', 'notes', 'terms,sources'], 'lists');
    ok(Finder.find(d, d.glossary[0].term).notes.some((h) => h.id === 'nz' && !h.text.includes('[[')), 'a link in a note is found by the name it shows');
  });
  add('An AI answer stands under the question it was prepared for, and under no other', () => {
    const d = data(), a = d.ai.ask, zh = Content.ZH[a.q];
    same([a.q, a.q.toLowerCase().replace('?', ' ?'), zh].map((q) => !!Finder.prepared(d, q)), [true, true, true], 'its question');
    none([...ASKED, ...NOTHING, a.q + ' And why?', a.q.replace('midpoint', 'simple'), a.q.slice(0, -10), ...d.ai.asks.filter((x) => x.q !== a.q).map((x) => x.q)].filter((q) => Finder.prepared(d, q)), 'other questions with the answer');
    ok(Finder.prepared(d, a.q).ids.every((id) => d.passages.some((p) => p.id === id)), 'a cited passage that is not there');
    same([Finder.prepared(d, a.q, { course: 'econ' }), Finder.prepared(d, a.q, { course: 'stat' })].map(Boolean), [true, false], 'by course');
  });
  add('No AI answer when a passage it cites was deleted; one from a course that is never sent is held back', () => {
    const d = data(), q = d.ai.ask.q;
    d.courses[0].neverSend = true; same(Finder.prepared(d, q).held, true, 'held');
    d.passages = d.passages.filter((p) => p.id !== d.ai.ask.answer[0].anchors[0]);
    same(Finder.prepared(d, q), null, 'the answer');
  });
  add('A part of a long text is cut at its sentences, or between words, and keeps a marked word', () => {
    const long = Array.from({ length: 30 }, (_, i) => `Sentence number ${i} says little.`).join(' ') + ' Here is the walrus. ' + 'More follows here. '.repeat(20), d = only([long, 'word '.repeat(300) + 'walrus ' + 'word '.repeat(300), '字'.repeat(700) + '海象' + '字'.repeat(700)]);
    const parts = [...Finder.find(d, 'walrus').passages, ...Finder.find(d, '海象').passages].map((h) => h.text.slice(h.from, h.to));
    same(parts.map((s) => /walrus|海象/.test(s) && s.length < 340), [true, true, true], 'parts');
    const s = parts.find((x) => /Here is/.test(x));
    ok(/^[A-Z]/.test(s) && /\.$/.test(s.trim()), 'whole sentences');
    ok(parts.every((x) => !/\bwor$|^ord\b/.test(x)), 'a word cut in two');
  });
  add('What looks like code or a pattern is text like any other', () => {
    const d = only(['Use <b>bold</b> & "quotes".', 'a.*b (c) [d] \\ $1']);
    ['<b>', '.*', '(', '[[', '\\', '$1', '[[c:none]]', '<img src=x onerror=1>'].forEach((q) => Finder.find(d, q, { typing: true }));
    same(ids(d, 'bold'), ['q0'], 'a word beside a tag');
  });
  add('300 more passages and 1000 more cards are searched in less than 50 ms', () => {
    const d = data(), p = d.passages.slice(), c = d.cards.slice(), now = () => Date.now();
    for (let i = 0; i < 300; i++) d.passages.push({ ...p[i % p.length], id: 'x' + i, text: `${p[i % p.length].text} ${i}` });
    for (let i = 0; i < 1000; i++) d.cards.push({ ...c[i % c.length], id: 'y' + i, text: `${c[i % c.length].text} ${i}`, written: ['text'] });
    // The best of some runs: the machine may be busy with something else.
    const best = (q) => Math.min(...Array.from({ length: 8 }, () => { const t = now(); Finder.find(d, q, { typing: true }); return now() - t; }));
    none(['香烟税 elasticity demand', '弹性', ...ASKED.slice(-2)].map((q) => [q, best(q)]).filter(([, ms]) => ms >= 50).map(([q, ms]) => `${ms} ms: ${q}`), 'slow searches');
  });
})();
