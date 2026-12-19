/*
 * Sample data for the front-end prototype.
 * Shapes follow the functional spec's shared data model (Source, Anchor, Passage,
 * Card, GlossaryEntry, Course, Project, SessionRecord) so the same records can seed
 * the later back end. All course text below is written for this prototype; it is
 * sample material, not taken from a published textbook.
 */
window.APP_DATA = {
  student: { id: 'me', name: 'You' },

  courses: [
    { id: 'econ', name: 'Principles of Microeconomics', code: 'ECON 1101', term: 'Autumn 2026', language: 'en' },
    { id: 'stat', name: 'Statistics for Social Science', code: 'STAT 2001', term: 'Autumn 2026', language: 'en' },
    { id: 'writ', name: 'Academic Writing in English', code: 'ENG 1003', term: 'Autumn 2026', language: 'en' },
  ],

  sources: [
    { id: 's-ch5', courseId: 'econ', type: 'pdf', title: 'Chapter 5: Elasticity', detail: 'Course reader, English', detailKey: 'src.readerEn', pages: 24, language: 'en', imported: '2026-12-02', lastOpened: '2026-12-16', progress: 0.38, versionGroup: 'ch5' },
    { id: 's-l6', courseId: 'econ', type: 'slides', title: 'Lecture 6: Elasticity', detail: 'Slides exported as PDF', detailKey: 'src.slidesPdf', pages: 38, language: 'en', imported: '2026-12-09', lastOpened: '2026-12-15', progress: 0.5, versionGroup: 'l6', newVersion: true },
    { id: 's-ps3', courseId: 'econ', type: 'image', title: 'Problem set 3', detail: '2 photos, recognized text', detailKey: 'src.photos', detailP: { n: 2 }, pages: 2, language: 'en', imported: '2026-12-14', lastOpened: '2026-12-14', progress: 1, ocrFlag: true },
    { id: 's-n1', courseId: 'econ', type: 'note', title: 'My notes: elasticity', detail: 'Typed note', detailKey: 'src.typedNote', pages: 1, language: 'zh', imported: '2026-12-10', lastOpened: '2026-12-16', progress: 1 },
    { id: 's-st7', courseId: 'stat', type: 'pdf', title: 'Chapter 7: Sampling distributions', detail: 'Course reader, English', detailKey: 'src.readerEn', pages: 31, language: 'en', imported: '2026-11-25', lastOpened: '2026-12-11', progress: 0.72 },
    { id: 's-st9', courseId: 'stat', type: 'slides', title: 'Lecture 9: Confidence intervals', detail: 'Slides exported as PDF', detailKey: 'src.slidesPdf', pages: 41, language: 'en', imported: '2026-12-08', lastOpened: '2026-12-12', progress: 0.2 },
    { id: 's-w2', courseId: 'writ', type: 'pdf', title: 'Paraphrasing and citation guide', detail: 'Handout, English', detailKey: 'src.handoutEn', pages: 12, language: 'en', imported: '2026-11-18', lastOpened: '2026-12-03', progress: 1 },
  ],

  // Passages of Chapter 5, section 5.1 to 5.2. Anchor = page + paragraph.
  passages: [
    {
      id: 'p1', sourceId: 's-ch5', anchor: { page: 112, para: 1 }, heading: '5.1 Price elasticity of demand',
      text: 'Price elasticity of demand measures how strongly the quantity demanded of a good responds to a change in its price. It is calculated as the percentage change in quantity demanded divided by the percentage change in price. Because price and quantity demanded move in opposite directions, the result is negative; economists usually report its absolute value.',
      zh: '需求价格弹性衡量的是某种商品的需求量对其价格变化的反应程度。它等于需求量变动的百分比除以价格变动的百分比。由于价格与需求量呈反方向变动，计算结果为负数；经济学家通常报告其绝对值。',
      terms: ['price elasticity of demand', 'quantity demanded'],
    },
    {
      id: 'p2', sourceId: 's-ch5', anchor: { page: 112, para: 2 },
      text: 'When the absolute value is greater than 1, demand is elastic: quantity responds more than proportionally to price. When it is less than 1, demand is inelastic. When it equals exactly 1, demand is unit elastic, and a change in price leaves total spending on the good unchanged.',
      zh: '当绝对值大于 1 时，需求富有弹性：需求量的变动比例大于价格的变动比例。当绝对值小于 1 时，需求缺乏弹性。当它恰好等于 1 时，需求为单位弹性，价格变化不会改变消费者在该商品上的总支出。',
      // The student corrected the model's wording ("总花费" -> "总支出"); the AI original stays viewable.
      zhEdited: true,
      zhOriginal: '当绝对值大于 1 时，需求是有弹性的：数量的反应超过价格的比例。当小于 1 时，需求缺乏弹性。当恰好等于 1 时，需求是单位弹性，价格变化使该商品的总花费保持不变。',
      terms: ['elastic', 'inelastic', 'unit elastic'],
    },
    {
      id: 'p3', sourceId: 's-ch5', anchor: { page: 113, para: 1 },
      text: 'To avoid getting a different answer depending on the direction of the change, the midpoint method divides each change by the average of the starting and ending values. If the price of a concert ticket rises from $40 to $60 while tickets sold fall from 1,200 to 900, the percentage change in price is 40% and the percentage change in quantity is about 28.6%, so the elasticity is about 0.71 and demand is inelastic over this range.',
      zh: '为了避免因变动方向不同而得到不同的结果，中点法用起点值与终点值的平均数去除各自的变动量。如果音乐会门票的价格从 40 美元涨到 60 美元，而售出的门票从 1,200 张降到 900 张，那么价格变动的百分比为 40%，需求量变动的百分比约为 28.6%，因此弹性约为 0.71，在这一区间内需求缺乏弹性。',
      terms: ['midpoint method'],
      formula: true,
    },
    {
      id: 'p4', sourceId: 's-ch5', anchor: { page: 113, para: 2 },
      text: 'Along a straight-line demand curve the slope is constant, but elasticity is not. At high prices and low quantities, a one-unit change in quantity is a large percentage of a small number, so demand is elastic; at low prices and high quantities the same change is a small percentage, so demand is inelastic.',
      zh: '在一条直线型需求曲线上，斜率是不变的，但弹性却会变化。在高价格、低需求量的区段，需求量变动一个单位相对于较小的基数而言是很大的百分比，因此需求富有弹性；在低价格、高需求量的区段，同样的变动只是很小的百分比，因此需求缺乏弹性。',
      terms: ['demand curve'],
    },
    {
      id: 'p5', sourceId: 's-ch5', anchor: { page: 114, para: 1 },
      text: 'Several factors shape how elastic demand is. Goods with close substitutes, such as one brand of bottled water, tend to have elastic demand. Necessities such as insulin tend to have inelastic demand. Demand also becomes more elastic as the time horizon lengthens, because buyers find more ways to adjust.',
      zh: '有几个因素决定需求弹性的大小。有相近替代品的商品（例如某一品牌的瓶装水）往往需求富有弹性。胰岛素这样的必需品往往需求缺乏弹性。随着时间跨度的延长，需求也会变得更富有弹性，因为购买者能找到更多的调整方式。',
      terms: ['substitutes', 'necessities', 'time horizon'],
    },
    {
      id: 'p6', sourceId: 's-ch5', anchor: { page: 115, para: 1 }, heading: '5.2 Elasticity and total revenue',
      text: 'Total revenue is the price of a good times the quantity sold. If demand is inelastic, a price increase raises total revenue, because the fall in quantity is proportionally smaller than the rise in price. If demand is elastic, a price increase lowers total revenue.',
      zh: '总收益等于商品价格乘以销售量。如果需求缺乏弹性，提价会使总收益增加，因为需求量下降的比例小于价格上涨的比例。如果需求富有弹性，提价会使总收益减少。',
      terms: ['total revenue'],
    },
    {
      id: 'p7', sourceId: 's-ch5', anchor: { page: 115, para: 2 },
      text: 'Cigarette taxes show why this matters for policy. Because smokers respond only weakly to price in the short run, a higher tax raises revenue at first; over several years, as fewer young people start smoking, quantity falls further and the revenue gain shrinks.',
      zh: '香烟税说明了这一点在政策上的意义。由于吸烟者在短期内对价格的反应很弱，提高税率起初会增加税收；但在数年之内，随着开始吸烟的年轻人减少，需求量会进一步下降，税收的增幅也随之缩小。',
      terms: ['total revenue'],
      lowConfidence: 'Term “revenue gain” is not in your glossary',
      lowConfidenceWhy: { key: 'caution.notInGlossary', p: { term: '“revenue gain”' } }, // the same, worded in the UI language (i18n.js)
    },
    // Lecture slides
    { id: 'p-l14', sourceId: 's-l6', anchor: { page: 14, para: 1 }, heading: 'Slide 14',
      text: 'Elasticity varies along a linear demand curve. Upper half: |E| > 1 (elastic). Midpoint: |E| = 1. Lower half: |E| < 1 (inelastic).',
      zh: '弹性沿线性需求曲线变化。上半段：|E| > 1（富有弹性）。中点：|E| = 1。下半段：|E| < 1（缺乏弹性）。' },
    { id: 'p-l21', sourceId: 's-l6', anchor: { page: 21, para: 1 }, heading: 'Slide 21',
      text: 'Short-run vs long-run: gasoline demand elasticity about 0.1 to 0.3 in the first year, about 0.6 to 0.8 after five years.',
      zh: '短期与长期：汽油需求弹性在第一年约为 0.1 至 0.3，五年后约为 0.6 至 0.8。' },
    // Statistics, for "related from earlier"
    { id: 'p-st3', sourceId: 's-st7', anchor: { page: 203, para: 3 },
      text: 'A percentage change depends on the base you divide by; reporting changes relative to a midpoint or average makes them symmetric.',
      zh: '百分比变化取决于所除的基数；以中点或平均值为基准报告变化，可以使其对称。' },
  ],

  glossary: [
    { id: 'g1', term: 'price elasticity of demand', translation: '需求价格弹性', definition: 'Percentage change in quantity demanded divided by percentage change in price.', field: 'Economics', anchors: ['p1'], locked: true },
    { id: 'g2', term: 'elastic', translation: '富有弹性', definition: 'Absolute elasticity greater than 1.', field: 'Economics', anchors: ['p2'], locked: true },
    { id: 'g3', term: 'inelastic', translation: '缺乏弹性', definition: 'Absolute elasticity less than 1.', field: 'Economics', anchors: ['p2'], locked: true },
    { id: 'g4', term: 'midpoint method', translation: '中点法', definition: 'Divides each change by the average of the start and end values.', field: 'Economics', anchors: ['p3'], locked: true },
    { id: 'g5', term: 'total revenue', translation: '总收益', definition: 'Price times quantity sold.', field: 'Economics', anchors: ['p6'], locked: false },
    { id: 'g6', term: 'substitutes', translation: '替代品', definition: 'Goods that can be used in place of each other.', field: 'Economics', anchors: ['p5'], locked: false },
  ],

  // Highlights and notes attach to the original text (F3.7). The student names
  // what each highlighter color means.
  highlighterMeaning: { y: 'Exam', g: 'Definition', b: 'Example', p: 'Ask in class' },
  annotations: [
    { id: 'a1', passageId: 'p1', color: 'g', quote: 'the percentage change in quantity demanded divided by the percentage change in price' },
    { id: 'a2', passageId: 'p3', color: 'y', quote: 'the midpoint method divides each change by the average of the starting and ending values' },
    { id: 'a3', passageId: 'p5', color: 'b', quote: 'one brand of bottled water' },
    { id: 'a4', passageId: 'p7', color: 'p', quote: 'smokers respond only weakly to price in the short run' },
  ],
  // Translation runs per page on demand (F3.1). Page 112 was translated earlier.
  translatedPages: { 's-ch5': [112] },
  // Last position per device, for "continue on this device" (spec: continuity).
  deviceState: { tablet: { sourceId: 's-ch5', page: 113, date: '2026-12-16' } },
  // Requests made offline wait here and run when the connection returns.
  // Notes the student writes on a passage (reader > More > Add note).
  notes: [],
  offlineQueue: [{ id: 'oq1', task: 'Translate page 114', sourceId: 's-ch5', made: '2026-12-16 22:40' }],

  // Mastery states: new, confused, practicing, explained, retained.
  // history is the mastery-event log: every change has a visible reason. reason is the English
  // sentence (logs, exports); why names it for the UI (i18n.js, why.*) in the student's language.
  cards: [
    { id: 'c1', courseId: 'econ', type: 'question', text: 'Why does elasticity change along a straight demand line when the slope stays the same?', note: 'I don’t see why a constant slope does not mean constant responsiveness.', anchors: ['p-l14'], state: 'confused', origin: 'student', edited: false, due: '2026-12-17', ladderKey: 'line',
      history: [{ date: '2026-12-15', from: 'new', to: 'confused', event: 'mark-confused', reason: 'Marked as confusing by you on 15\u00A0Dec, on Lecture 6, slide 14.', why: { key: 'markConfusedAt', p: { date: '2026-12-15', anchor: 'p-l14' } } }] },
    { id: 'c2', courseId: 'econ', type: 'concept', text: 'Price elasticity of demand: what it measures and how to read its size', anchors: ['p1', 'p2'], state: 'explained', origin: 'ai', edited: true, due: '2026-12-17', checksPassed: 0, step: 0,
      // A check asks something different from what was practised (report 04, T6 guard).
      check: {
        prompt: 'A café raises the price of a flat white by 10% and sells 4% fewer cups. Is demand elastic or inelastic over this range, and how do you know?',
        keyPoints: [
          { text: 'Elasticity is 4% ÷ 10% = 0.4', anchor: 'p1', match: [['0.4', '0,4', '4/10', '4 / 10', '4 ÷ 10', 'four tenths']], matchZh: [['0.4', '4/10', '4÷10']] },
          { text: 'Below 1, so demand is inelastic', anchor: 'p2', match: [['inelastic', 'less than 1', 'below 1', 'less than one']], matchZh: [['缺乏弹性', '小于 1', '小于1']] },
        ],
      },
      followUp: { q: 'What would an elasticity of 0.3 tell you about demand for insulin?', match: [['inelastic', 'necessit', 'little', 'small', 'barely', 'not much']], matchZh: [['缺乏弹性', '必需', '很小', '变化不大']] },
      // Key points are stored and editable, so grading cannot drift between runs.
      // "match" drives the prototype's mock judge only: every group needs one hit.
      keyPoints: [
        { text: 'It is the percentage change in quantity demanded divided by the percentage change in price', anchor: 'p1', match: [['percent', '%'], ['divid', 'over', 'ratio', '/', 'compared']], matchZh: [['百分比', '%'], ['除', '比']] },
        { text: 'An absolute value above 1 means elastic demand', anchor: 'p2', match: [['elastic'], ['above 1', 'greater than 1', 'bigger than 1', 'more than 1', 'above one', 'greater than one', 'bigger than one', 'more than one', '> 1', '>1']], matchZh: [['富有弹性', '有弹性'], ['大于 1', '大于1', '超过 1', '超过1']] },
        { text: 'Below 1 means inelastic; exactly 1 means unit elastic', anchor: 'p2', match: [['inelastic', 'below 1', 'less than 1', 'below one', 'less than one', 'unit']], matchZh: [['缺乏弹性', '小于 1', '小于1', '单位弹性']] },
      ],
      history: [
        { date: '2026-12-11', from: 'new', to: 'practicing', event: 'attempt', reason: 'Practising since 11\u00A0Dec: you made a first attempt.', why: { key: 'attempt', p: { date: '2026-12-11' } } },
        { date: '2026-12-15', from: 'practicing', to: 'explained', event: 'teachback', reason: 'Explained: all key points, no contradictions, follow-up answered. First check without help on 17\u00A0Dec.', why: { key: 'tbPass', p: { date: '2026-12-17' } } },
      ] },
    { id: 'c3', courseId: 'econ', type: 'concept', text: 'Midpoint method for percentage changes', anchors: ['p3', 'p-st3'], state: 'practicing', origin: 'ai', edited: false, due: '2026-12-17', ladderKey: 'midpoint',
      followUp: { q: 'Prices go from $8 to $12. Which number do you divide the $4 change by, and why?', match: [['10', 'average', 'midpoint', 'mean']], matchZh: [['10', '平均', '中点']] },
      history: [{ date: '2026-12-13', from: 'confused', to: 'practicing', event: 'attempt', reason: 'Practising since 13\u00A0Dec: you made a first attempt.', why: { key: 'attempt', p: { date: '2026-12-13' } } }] },
    { id: 'c4', courseId: 'econ', type: 'question', text: 'If demand is inelastic and the price rises, which way does total revenue move, and why?', anchors: ['p6'], state: 'new', origin: 'ai', edited: false, due: '2026-12-18', ladderKey: 'revenue',
      keyPoints: [
        { text: 'Total revenue is price times quantity', anchor: 'p6', match: [['revenue', 'p × q', 'p*q', 'price times', 'price x']], matchZh: [['总收益', '价格乘']] },
        { text: 'With inelastic demand quantity falls proportionally less than price rises', anchor: 'p6', match: [['inelastic', 'less', 'smaller']], matchZh: [['缺乏弹性', '小于', '较小']] },
        { text: 'So total revenue rises', anchor: 'p6', match: [['rise', 'increase', 'goes up', 'higher']], matchZh: [['增加', '上升', '提高']] },
      ],
      followUp: { q: 'A bus company faces elastic demand. Should it raise fares to earn more? Why or why not?', match: [['no', 'not', 'lower', 'fall', 'decrease', 'less']], matchZh: [['不', '降低', '减少']] } },
    { id: 'c5', courseId: 'econ', type: 'term', text: 'Substitutes and elasticity', anchors: ['p5'], state: 'retained', origin: 'student', edited: false, due: '2027-01-09', checksPassed: 3, step: 3,
      history: [
        { date: '2026-11-24', from: 'explained', to: 'retained', event: 'check', reason: 'Retained: 2 checks passed on different days. Next check on 8\u00A0Dec.', why: { key: 'retained', p: { n: 2, next: '2026-12-08' } } },
        { date: '2026-12-10', from: 'retained', to: 'retained', event: 'check', reason: 'Retained. Checked on 10\u00A0Dec. Next check on 9\u00A0Jan.', why: { key: 'retainedAgain', p: { date: '2026-12-10', next: '2027-01-09' } } },
      ] },
    { id: 'c6', courseId: 'stat', type: 'concept', text: 'Standard error vs standard deviation', anchors: ['p-st3'], state: 'practicing', origin: 'student', edited: false, due: '2026-12-17' },
    { id: 'c7', courseId: 'stat', type: 'question', text: 'Why does the sampling distribution narrow as n grows?', anchors: ['p-st3'], state: 'explained', origin: 'ai', edited: false, due: '2026-12-19', checksPassed: 1, step: 1 },
    { id: 'c8', courseId: 'econ', type: 'concept', text: 'Cross elasticity of demand', anchors: ['p5'], state: 'new', origin: 'ai', edited: false, due: null },
    { id: 'c9', courseId: 'econ', type: 'concept', text: 'Why long-run demand is more elastic than short-run demand', anchors: ['p5', 'p-l21'], state: 'practicing', origin: 'student', edited: false, due: '2026-12-18' },
    { id: 'c10', courseId: 'stat', type: 'term', text: 'Confidence level vs confidence interval', anchors: [], state: 'new', origin: 'ai', edited: false, due: null },
  ],

  // Practice items (F2.5), each anchored. Answering moves new/confused cards to practicing.
  practice: [
    { id: 'q-mid', cardId: 'c3', anchors: ['p3'], type: 'mc',
      q: 'A price rises from $8 to $12 and quantity falls from 110 to 90. Using the midpoint method, what is the percentage change in price?',
      options: ['33%', '40%', '50%', '20%'], answer: 1,
      why: 'ΔP = 4 and the average price is 10, so 4 ÷ 10 = 40%. Dividing by the starting price would give 50%.' },
    { id: 'q-tr', cardId: 'c4', anchors: ['p6'], type: 'mc',
      q: 'Demand for a good is inelastic. The seller raises the price. What happens to total revenue?',
      options: ['It rises', 'It falls', 'It stays the same', 'It depends only on the slope'], answer: 0,
      why: 'With inelastic demand the fall in quantity is proportionally smaller than the rise in price, so price × quantity goes up.' },
  ],

  // Mock model output, keyed by task. The prototype never calls a model.
  ai: {
    model: 'Small model (mock output in this prototype)',
    // Which canned help ladder a passage's confusion card uses.
    ladderByPassage: { p4: 'line', 'p-l14': 'line', p3: 'midpoint', p6: 'revenue' },
    // Apply-or-why follow-up asked after the key points are covered (report 04, T4 guard).
    followUps: {
      line: { q: 'Where on a straight demand line is demand unit elastic, and why there?', match: [['middle', 'midpoint', 'half', 'centre', 'center']], matchZh: [['中点', '中间', '一半']] },
      midpoint: { q: 'Prices go from $8 to $12. Which number do you divide the $4 change by, and why?', match: [['10', 'average', 'midpoint', 'mean']], matchZh: [['10', '平均', '中点']] },
    },
    // Teach-back key points for cards made from a passage (stored on the card in the app).
    keyPoints: {
      line: [
        { text: 'Slope compares unit changes; elasticity compares percentage changes', anchor: 'p4', match: [['percent', '%'], ['slope', 'unit']], matchZh: [['百分比', '%'], ['斜率', '单位']] },
        { text: 'The same unit change is a different percentage at different points (P/Q changes along the line)', anchor: 'p4', match: [['top', 'high price', 'small', 'low quantit', 'where', 'position', 'p/q', 'base', 'starting']], matchZh: [['高价', '顶部', '较小', '基数', '位置', 'p/q']] },
        { text: 'Upper part elastic, lower part inelastic, unit elastic at the midpoint', anchor: 'p-l14', match: [['inelastic', 'lower', 'bottom', 'below']], matchZh: [['缺乏弹性', '下半', '底部', '低价']] },
      ],
      midpoint: [
        { text: 'Each change is divided by the average of the start and end values', anchor: 'p3', match: [['average', 'midpoint', 'mean']], matchZh: [['平均', '中点']] },
        { text: 'So the answer is the same whether the value rises or falls', anchor: 'p3', match: [['same', 'direction', 'both ways', 'symmetric', 'either way']], matchZh: [['相同', '一样', '方向', '对称']] },
      ],
    },
    ladder: {
      midpoint: [
        { level: 'Hint', text: 'Compare dividing by the starting value with dividing by the average. Which one gives the same size of change in both directions?' },
        { level: 'Pointer', text: 'Your chapter and your statistics notes both cover this.', anchors: ['p3', 'p-st3'] },
        { level: 'One step', text: 'Going from 40 to 60 is +50% of 40, but going from 60 to 40 is −33% of 60. The midpoint method divides both by 50.' },
        { level: 'Full explanation', text: 'A simple percentage depends on the base, so a rise and a fall between the same two values give different answers. The midpoint method divides each change by the average of the two values, which makes the result the same in both directions.', anchors: ['p3', 'p-st3'] },
      ],
      revenue: [
        { level: 'Hint', text: 'Total revenue is P × Q. Ask which of the two changes by the larger percentage.' },
        { level: 'Pointer', text: 'One passage in your chapter answers this.', anchors: ['p6'] },
        { level: 'One step', text: 'Inelastic means quantity falls by a smaller percentage than price rises.' },
        { level: 'Full explanation', text: 'If price rises 10% and quantity falls only 4%, P × Q rises by about 5.6%. So with inelastic demand a price rise increases total revenue.', anchors: ['p6'] },
      ],
      line: [
        { level: 'Hint', text: 'Elasticity compares percentage changes, not unit changes. Ask what happens to a percentage when the number you divide by is small.' },
        { level: 'Pointer', text: 'Two of your own passages answer this directly.', anchors: ['p4', 'p-st3'] },
        { level: 'One step', text: 'Near the top of the line, Q is small. A drop of one unit in Q is therefore a large percentage change in Q, while the same price step is a small percentage of a high P.' },
        { level: 'Full explanation', text: 'Slope is ΔP/ΔQ in units, which is the same everywhere on a straight line. Elasticity is (ΔQ/Q)/(ΔP/P), which also depends on where you are: the ratio P/Q falls as you move down the line. High P and low Q give |E| > 1; low P and high Q give |E| < 1; the midpoint gives exactly 1.', anchors: ['p4', 'p-l14'] },
      ],
    },
    teachback: {
      c2: {
        prompt: 'Explain price elasticity of demand as if to a classmate who missed the lecture.',
        sample: 'It tells you how much people change how much they buy when the price changes. You divide the percent change in quantity by the percent change in price. If it is bigger than one, people react a lot, so demand is elastic, like bottled water brands.',
        covered: ['Ratio of percentage changes (quantity over price)', 'Greater than 1 means elastic'],
        missing: ['Less than 1 means inelastic, equal to 1 is unit elastic'],
        contradictions: [],
        followUps: ['What would an elasticity of 0.3 tell you about insulin?'],
        anchors: ['p1', 'p2'],
      },
    },
    translateWord: {
      'midpoint method': { translation: '中点法', note: 'Locked glossary term' },
      'unit elastic': { translation: '单位弹性', note: 'Not in your glossary yet' },
    },
    explain: {
      p4: 'The passage contrasts two measures. Slope counts units: how many dollars per ticket. Elasticity counts percentages, so the same unit step means more where the starting quantity is small.',
    },
    breakdown: {
      p4: [
        ['Along a straight-line demand curve', 'where: a linear demand curve'],
        ['the slope is constant,', 'claim 1: ΔP/ΔQ never changes'],
        ['but elasticity is not.', 'claim 2: the contrast the sentence is about'],
      ],
    },
    ask: {
      q: 'Why is the midpoint method used instead of a simple percentage?',
      answer: [
        { text: 'A simple percentage change gives a different answer for a rise than for a fall between the same two prices, because the base you divide by changes.', anchors: ['p3'] },
        { text: 'The midpoint method divides by the average of the two values, so the result is the same in both directions.', anchors: ['p3', 'p-st3'] },
      ],
    },
    calc: {
      p3: {
        expression: 'E = (ΔQ / Q̄) ÷ (ΔP / P̄)',
        vars: [['P₁', 40], ['P₂', 60], ['Q₁', 1200], ['Q₂', 900]],
      },
    },
    related: {
      p4: ['p-l14', 'p-st3'],
      p3: ['p-st3'],
      p6: ['p7'],
    },
  },

  projects: [
    {
      id: 'pr1', courseId: 'econ', name: 'Group report: should the city raise its cigarette tax?',
      due: '2027-01-08',
      members: [
        { id: 'me', name: 'You' },
        { id: 'm2', name: 'Lin Xiao' },
        { id: 'm3', name: 'Zhou Zihan' },
        { id: 'm4', name: 'Chen Yu' },
      ],
      draft: [
        { id: 'd1', section: 'Background', claims: [
          { text: 'Smokers respond only weakly to cigarette prices in the short run.', status: 'supported', evidence: ['p7'] },
          { text: 'Demand for necessities such as insulin is inelastic.', status: 'supported', evidence: ['p5'] },
        ] },
        { id: 'd2', section: 'Argument', claims: [
          { text: 'Because demand is inelastic, a higher tax raises total revenue at first.', status: 'supported', evidence: ['p6', 'p7'] },
          { text: 'Revenue keeps rising every year after the tax increase.', status: 'none', evidence: [] },
          { text: 'Long-run demand is more elastic than short-run demand.', status: 'partly', evidence: ['p5', 'p-l21'] },
        ] },
      ],
      questions: [
        { id: 'q1', text: 'Find a local estimate of cigarette demand elasticity', owner: 'Zhou Zihan', status: 'open' },
        { id: 'q2', text: 'Check whether slide 21 numbers are for gasoline only', owner: 'You', status: 'checking' },
        { id: 'q3', text: 'Agree on the revenue time frame (1 year or 5 years)', owner: 'Lin Xiao', status: 'resolved', evidence: ['p7'] },
      ],
    },
  ],

  sessions: [],
};
