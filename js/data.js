/*
 * Sample data for the front end.
 * Shapes follow the functional spec's shared data model (Source, Anchor, Passage,
 * Card, GlossaryEntry, Course, Project, SessionRecord) so the same records can seed
 * the later back end. All course text below is original sample material, not taken from
 * a published textbook.
 *
 * One language per string: everything here is English, and content-zh.js maps the exact
 * English sentence to its Chinese version. Source passages are the exception, because they
 * carry their own translation: an English passage has text + zh (and headingZh), the
 * student's Chinese note has lang 'zh', text + en (and headingEn).
 */
(function () {
  // Course codes, titles and exam dates of one real university per region (NUS, Michigan).
  // exam is null when the course has none; examTime is null when no slot is confirmed.
  const REGIONS = {
    sg: {
      courses: {
        econ: { name: 'Introduction to Economic Analysis', code: 'EC1101E', term: 'AY2026/27 Semester 2', exam: '2027-04-24', examTime: '13:00' },
        stat: { name: 'Introduction to Statistics and Statistical Computing', code: 'ST1131', term: 'AY2026/27 Semester 2', exam: '2027-04-29', examTime: '13:00' },
        writ: { name: 'Writing Academically: Arts and Social Sciences', code: 'FAS1101', term: 'AY2026/27 Semester 2', exam: null, examTime: null },
      },
      project: { name: 'Group report: should Singapore raise its cigarette tax?', due: '2027-03-05' },
    },
    us: {
      courses: {
        econ: { name: 'Principles of Economics I', code: 'ECON 101', term: 'Fall 2026', exam: '2026-12-21', examTime: null },
        stat: { name: 'Introduction to Statistics and Data Analysis', code: 'STATS 250', term: 'Fall 2026', exam: '2026-12-18', examTime: null },
        writ: { name: 'Writing and Academic Inquiry', code: 'ENGLISH 125', term: 'Fall 2026', exam: null, examTime: null },
      },
      project: { name: 'Group report: should the city raise its cigarette tax?', due: '2026-12-18' },
    },
  };

  // ---------- key points and follow-ups, one set per idea ----------
  // Stored and editable, so grading cannot drift between runs. match and matchZh drive the
  // sample grader only: every group needs one hit, in one sentence or across the whole answer.
  // The words are lower case, because the answer is lower-cased before it is compared.
  const KEY_POINTS = {
    measure: [
      { text: 'It is the percentage change in quantity demanded divided by the percentage change in price', anchor: 'p1', match: [['percent', '%'], ['divid', 'over', 'ratio', '/', 'compared']], matchZh: [['百分比', '%'], ['除', '比']] },
      { text: 'An absolute value above 1 means elastic demand', anchor: 'p2', match: [['elastic'], ['above 1', 'greater than 1', 'bigger than 1', 'more than 1', 'larger than 1', 'over 1', 'above one', 'greater than one', 'bigger than one', 'more than one', 'larger than one', '> 1', '>1']], matchZh: [['富有弹性', '有弹性'], ['大于 1', '大于1', '超过 1', '超过1', '大于一']] },
      { text: 'Below 1 means inelastic; exactly 1 means unit elastic', anchor: 'p2', match: [['inelastic', 'below 1', 'less than 1', 'smaller than 1', 'below one', 'less than one', 'smaller than one', 'unit']], matchZh: [['缺乏弹性', '小于 1', '小于1', '小于一', '单位弹性']] },
    ],
    midpoint: [
      { text: 'Each change is divided by the average of the start and end values', anchor: 'p3', match: [['average', 'midpoint', 'mean', 'middle']], matchZh: [['平均', '中点']] },
      { text: 'So the answer is the same whether the value rises or falls', anchor: 'p3', match: [['same', 'direction', 'both ways', 'symmetric', 'either way', 'up or down']], matchZh: [['相同', '一样', '方向', '对称']] },
    ],
    line: [
      { text: 'Slope compares unit changes; elasticity compares percentage changes', anchor: 'p4', match: [['percent', '%'], ['slope', 'unit']], matchZh: [['百分比', '%'], ['斜率', '单位']] },
      { text: 'The same unit change is a different percentage at different points (P/Q changes along the line)', anchor: 'p4', match: [['top', 'high price', 'small', 'low quantit', 'where', 'position', 'p/q', 'base', 'starting', 'different point']], matchZh: [['高价', '价格高', '顶部', '上端', '上半', '较小', '很小', '基数', '位置', 'p/q']] },
      { text: 'Upper part elastic, lower part inelastic, unit elastic at the midpoint', anchor: 'p-l14', match: [['inelastic', 'lower', 'bottom', 'below']], matchZh: [['缺乏弹性', '下半', '下端', '底部', '低价']] },
    ],
    revenue: [
      { text: 'Total revenue is price times quantity', anchor: 'p6', match: [['revenue', 'p × q', 'p*q', 'p x q', 'price times', 'price x', 'price ×']], matchZh: [['总收益', '总收入', '价格乘', '价格 ×']] },
      { text: 'With inelastic demand quantity falls proportionally less than price rises', anchor: 'p6', match: [['inelastic', 'less', 'smaller', 'only a little']], matchZh: [['缺乏弹性', '小于', '较小', '更小', '少一点']] },
      { text: 'So total revenue rises', anchor: 'p6', match: [['rise', 'increase', 'goes up', 'go up', 'higher', 'more revenue', 'grow']], matchZh: [['增加', '上升', '提高', '变多', '更多']] },
    ],
    factors: [
      { text: 'A good with close substitutes has more elastic demand', anchor: 'p5', match: [['substitut', 'alternative', 'switch', 'replace', 'similar'], ['elastic', 'sensitive', 'respond', 'react', 'falls a lot', 'drops a lot']], matchZh: [['替代', '换', '类似'], ['弹性', '敏感', '反应', '下降很多', '减少很多']] },
      { text: 'Buyers switch to another good when the price rises', anchor: 'p5', match: [['switch', 'another', 'other', 'change to', 'move to', 'turn to', 'instead']], matchZh: [['转', '换', '改买', '别的', '其他', '另一']] },
      { text: 'A good with few substitutes, such as a necessity, has inelastic demand', anchor: 'p5', match: [['inelastic', 'less elastic', 'few substitut', 'no substitut', 'no close substitut', 'without substitut', 'necessit', 'insulin']], matchZh: [['缺乏弹性', '没有替代', '很少替代', '替代品少', '替代品很少', '必需', '胰岛素']] },
    ],
    time: [
      { text: 'In the short run buyers have few ways to adjust', anchor: 'p5', match: [['short run', 'short-run', 'short term', 'short-term', 'at first', 'right away', 'immediately', 'first year', 'soon after'], ['few', 'cannot', 'can not', 'can\'t', 'can’t', 'hard', 'little', 'not ', 'stuck', 'limited', 'inelastic', 'no time', 'less']], matchZh: [['短期', '一开始', '起初', '马上', '立刻', '第一年'], ['来不及', '难', '少', '不', '没', '无法', '有限', '缺乏弹性', '小']] },
      { text: 'With more time they find other ways to adjust, such as a smaller car or public transport', anchor: 'p5', match: [['long run', 'long-run', 'long term', 'long-term', 'more time', 'over time', 'later', 'years', 'longer', 'eventually', 'time passes'], ['adjust', 'find', 'switch', 'change', 'substitut', 'alternative', 'replace', 'buy', 'move', 'adapt']], matchZh: [['长期', '时间长', '更多时间', '时间一长', '越长', '几年', '以后', '久'], ['调整', '换', '替代', '改', '找', '适应', '选择']] },
      { text: 'So the same price rise reduces quantity more in the long run', anchor: 'p-l21', match: [['more elastic', 'falls more', 'fall more', 'drops more', 'drop more', 'larger', 'bigger', 'greater', 'further', 'more responsive', 'respond more', 'react more', 'more sensitive', 'higher elasticity', 'reduce', 'cut', '0.6', '0.8']], matchZh: [['更有弹性', '更富有弹性', '更大', '变大', '更多', '更高', '进一步', '0.6', '0.8']] },
    ],
    tax: [
      { text: 'In the short run smokers respond weakly, so demand is inelastic', anchor: 'p7', match: [['inelastic', 'weak', 'barely', 'little', 'hardly', 'not respond', 'addict', 'small', 'not change much', 'few people']], matchZh: [['缺乏弹性', '很弱', '很小', '不大', '几乎', '上瘾', '成瘾', '少一点']] },
      { text: 'So a higher tax raises revenue at first', anchor: 'p7', match: [['revenue', 'money', 'income'], ['rise', 'raise', 'increase', 'more', 'higher', 'goes up', 'grow']], matchZh: [['税收', '收入', '收益'], ['增加', '上升', '提高', '更多', '增长']] },
      { text: 'Over several years quantity falls further and the gain shrinks', anchor: 'p7', match: [['year', 'long run', 'long-run', 'long term', 'long-term', 'over time', 'later', 'eventually'], ['fall', 'shrink', 'smaller', 'less', 'fewer', 'decrease', 'drop', 'declin', 'slow', 'quit']], matchZh: [['年', '长期', '以后', '时间', '后来'], ['下降', '减少', '缩小', '变小', '更少', '变慢', '戒烟']] },
    ],
    cross: [
      { text: 'It is the percentage change in quantity of one good divided by the percentage change in price of another', anchor: 'p-l24', match: [['percent', '%', 'quantity', 'demand', 'respond', 'react'], ['another', 'other good', 'other product', 'second good', 'good b', 'different good', 'related good', 'other one']], matchZh: [['百分比', '%', '变动', '变化', '反应'], ['另一', '其他商品', '别的商品', '商品 b', '商品b', '相关商品']] },
      { text: 'Positive means the goods are substitutes', anchor: 'p-l24', match: [['positive', 'above zero', 'above 0', 'greater than 0', 'greater than zero', 'more than zero', '> 0', '>0', 'plus sign'], ['substitut', 'replace', 'instead', 'alternativ', 'compet']], matchZh: [['正', '大于 0', '大于0', '大于零'], ['替代', '代替']] },
      { text: 'Negative means the goods are complements', anchor: 'p-l24', match: [['negative', 'below zero', 'below 0', 'less than 0', 'less than zero', '< 0', '<0', 'minus'], ['complement', 'together', 'used with', 'go with', 'pair']], matchZh: [['负', '小于 0', '小于0', '小于零'], ['互补', '一起', '搭配']] },
    ],
    sampdist: [
      { text: 'A sample mean changes from one sample to the next', anchor: 'p-st1', match: [['sample'], ['differ', 'chang', 'var', 'not the same', 'each']], matchZh: [['样本'], ['不同', '变化', '变', '不一样', '每']] },
      { text: 'The sampling distribution collects the means of all possible samples of the same size', anchor: 'p-st1', match: [['mean', 'average'], ['all possible', 'every', 'many', 'all the', 'repeat', 'each sample', 'again']], matchZh: [['均值', '平均'], ['所有', '每个', '每次', '多次', '重复', '许多', '很多']] },
      { text: 'Its average equals the population mean', anchor: 'p-st1', match: [['population', 'true mean', 'true average', 'unbiased']], matchZh: [['总体', '真实均值', '真实的平均', '无偏']] },
    ],
    sampling: [
      { text: 'In a larger sample, high and low values cancel out', anchor: 'p-st2', match: [['cancel', 'balance', 'averag', 'offset', 'even out', 'outlier', 'extreme', 'less influence', 'less weight', 'unusual']], matchZh: [['抵消', '平衡', '中和', '极端', '异常', '影响变小', '影响更小', '平均掉']] },
      { text: 'So sample means stay closer to the population mean', anchor: 'p-st2', match: [['close', 'near', 'less spread', 'narrow', 'less vari', 'vary less', 'cluster', 'rarely', 'precise', 'accurate', 'tight']], matchZh: [['接近', '靠近', '集中', '更窄', '变窄', '更准', '准确', '偏离', '波动', '差别更小']] },
      { text: 'The standard error, s / √n, gets smaller as n grows', anchor: 'p-st4', match: [['standard error', '√', 'square root', 'root of n', 'root n', 'sqrt', 'spread', 'divid', 'smaller', 'shrink']], matchZh: [['标准误', '√', '平方根', '根号', '开方', '离散', '除以', '更小', '变小', '缩小']] },
    ],
    clt: [
      { text: 'The sampling distribution of the mean approaches a normal distribution', anchor: 'p-st6', match: [['normal', 'bell']], matchZh: [['正态', '钟形']] },
      { text: 'This happens as the sample size increases', anchor: 'p-st6', match: [['larger', 'large', 'increase', 'bigger', 'big', 'grow', 'more data', 'sample size', '30']], matchZh: [['增大', '变大', '越大', '足够大', '大样本', '样本容量', '样本量', '30']] },
      { text: 'It holds whatever the shape of the population', anchor: 'p-st6', match: [['any', 'whatever', 'regardless', 'even if', 'even when', 'not normal', 'no matter', 'skew', 'shape', 'population']], matchZh: [['无论', '不管', '任何', '即使', '总体', '偏态', '形状']] },
    ],
    stderr: [
      { text: 'The standard deviation describes the spread of individual values', anchor: 'p-st4', match: [['standard deviation', 'sd', 's.d.'], ['individual', 'value', 'data', 'observation', 'within', 'each', 'spread', 'people', 'students', 'point']], matchZh: [['标准差'], ['个体', '数值', '数据', '观测', '样本内', '每个', '离散', '各个', '单个']] },
      { text: 'The standard error describes how far the sample mean may be from the population mean', anchor: 'p-st4', match: [['standard error', 'std error', 's.e.'], ['mean', 'average', 'estimate', 'sample']], matchZh: [['标准误'], ['均值', '平均', '估计', '样本']] },
      { text: 'The standard error is estimated as s / √n, so it falls as n grows', anchor: 'p-st4', match: [['root', '√', 'sqrt', 'divid', 'larger sample', 'bigger sample', 'sample size', 'larger n', 'bigger n', 'n grows', 'n increases', 'more data', 'smaller', 'fall', 'shrink']], matchZh: [['根号', '√', '平方根', '除', '样本越大', 'n 越大', 'n越大', '样本量', '样本容量', '增大', '变大', '更小', '变小']] },
    ],
    confidence: [
      { text: 'The confidence interval is a range calculated from one sample', anchor: 'p-ci5', match: [['range', 'interval', 'between', 'lower and upper'], ['sample', 'data', 'estimate', 'margin', 'mean', 'value', 'contain', 'calculat', 'number']], matchZh: [['范围', '区间'], ['样本', '数据', '估计', '误差', '均值', '算', '数值']] },
      { text: 'The confidence level is the share of such intervals that would contain the population mean', anchor: 'p-ci8', match: [['level', '95', '%', 'percent'], ['repeat', 'many', 'long run', 'times', 'share', 'proportion', 'of the intervals', 'of intervals', 'method', 'again', 'how often', 'procedure']], matchZh: [['水平', '95', '%'], ['重复', '多次', '许多', '很多', '比例', '方法', '反复', '长期', '100 次', '100次', '100 个', '100个']] },
    ],
    interval: [
      { text: 'An interval is the point estimate plus or minus a margin of error', anchor: 'p-ci5', match: [['estimate', 'mean', 'average', 'point', 'middle'], ['margin', 'plus', 'minus', '±', 'error', '+', 'add', 'each side', 'both sides']], matchZh: [['估计', '均值', '平均', '中间'], ['误差', '±', '加', '减', '两边', '两侧']] },
      { text: 'The margin of error is the critical value times the standard error', anchor: 'p-ci5', match: [['critical', '1.96', '2.58', 'multipl', 'times', '×', 'standard error']], matchZh: [['临界', '1.96', '2.58', '乘', '×', '标准误']] },
      { text: 'A higher confidence level or a smaller sample makes it wider', anchor: 'p-ci17', match: [['wide', 'narrow', 'larger', 'smaller', 'longer', 'shorter']], matchZh: [['宽', '窄', '更大', '更小']] },
    ],
    paraphrase: [
      { text: 'A paraphrase uses your own words and your own sentence structure', anchor: 'p-w1', match: [['own words', 'own sentence', 'own language', 'structure', 'rewrite', 'reword', 'restate', 'different words']], matchZh: [['自己的话', '自己的语言', '句子结构', '句式', '重新', '换一种', '重写']] },
      { text: 'Changing a few words is patchwriting, not paraphrasing', anchor: 'p-w1', match: [['few words', 'some words', 'patchwrit', 'synonym', 'swap', 'copy', 'copied', 'replac']], matchZh: [['几个词', '拼凑', '同义词', '替换', '抄', '换词']] },
      { text: 'A paraphrase still needs a citation', anchor: 'p-w3', match: [['cite', 'citation', 'citing', 'source', 'reference', 'credit', 'author']], matchZh: [['引用', '出处', '注明', '来源', '作者', '标注']] },
    ],
    citing: [
      { text: 'Cite any idea, figure or argument that came from someone else', anchor: 'p-w3', match: [['idea', 'figure', 'argument', 'data', 'fact', 'else', 'other', 'author', 'borrow', 'source'], ['cite', 'citation', 'citing', 'credit', 'reference', 'acknowledg']], matchZh: [['观点', '数据', '论点', '别人', '他人', '作者', '来源', '文献'], ['引用', '注明', '出处', '标注', '说明']] },
      { text: 'This covers quotations, paraphrases and summaries', anchor: 'p-w3', match: [['paraphras', 'quot', 'summar', 'own words']], matchZh: [['转述', '引文', '概括', '摘要', '直接引用', '自己的话', '总结', '改写']] },
      { text: 'Put the citation beside the claim it supports', anchor: 'p-w4', match: [['beside', 'next to', 'right after', 'near', 'same sentence', 'close to', 'after the', 'where', 'which sentence', 'immediately', 'each claim', 'signal']], matchZh: [['旁', '紧跟', '后面', '紧接', '附近', '同一句', '哪句', '哪些句', '每个', '之后']] },
    ],
  };

  // One apply-or-why question per idea, asked after the key points are covered (report 04, T4 guard).
  const FOLLOW_UPS = {
    measure: { q: 'What would an elasticity of 0.3 tell you about demand for insulin?', match: [['inelastic', 'necessit', 'little', 'small', 'barely', 'not much', 'hardly']], matchZh: [['缺乏弹性', '必需', '很小', '不大', '很少', '几乎']] },
    midpoint: { q: 'Prices go from $8 to $12. Which number do you divide the $4 change by, and why?', match: [['10', 'average', 'midpoint', 'mean']], matchZh: [['10', '平均', '中点']] },
    line: { q: 'Where on a straight demand line is demand unit elastic, and why there?', match: [['middle', 'midpoint', 'half', 'centre', 'center']], matchZh: [['中点', '中间', '一半']] },
    revenue: { q: 'A bus company faces elastic demand. Should it raise fares to earn more? Why or why not?', match: [['no', 'lower', 'fall', 'decrease', 'less', 'lose']], matchZh: [['不', '降低', '减少', '下降']] },
    factors: { q: 'A new bus line opens beside an old one. What happens to the elasticity of demand for the old line, and why?', match: [['elastic', 'increase', 'rise', 'higher', 'goes up', 'larger', 'greater', 'bigger'], ['substitut', 'alternative', 'choice', 'choose', 'switch', 'option', 'other', 'another', 'new line']], matchZh: [['弹性', '变大', '更大', '增大', '提高', '上升'], ['替代', '选择', '换', '新线', '新的', '另一']] },
    time: { q: 'The price of gasoline jumps this month. To predict sales next month, would you use the first-year or the five-year elasticity, and why?', match: [['first', 'short', '0.1', '0.3', 'one-year', 'one year']], matchZh: [['第一年', '短期', '0.1', '0.3', '一年']] },
    tax: { q: 'A cheap substitute for cigarettes appears in year three. What would you expect to happen to the extra tax revenue, and why?', match: [['fall', 'less', 'lower', 'shrink', 'smaller', 'drop', 'decrease', 'declin', 'fewer', 'down', 'elastic']], matchZh: [['减少', '下降', '缩小', '更少', '变少', '变小', '降低', '更小', '更有弹性', '富有弹性']] },
    cross: { q: 'Bus fares rise by 10% and bicycle sales rise by 3%. What is the cross elasticity, and what does its sign tell you?', match: [['0.3', '3/10', '3 / 10', 'positive', 'three tenths'], ['substitut', 'replace', 'instead', 'switch', 'alternativ']], matchZh: [['0.3', '3/10', '正'], ['替代', '代替', '换', '改']] },
    sampdist: { q: 'You draw one sample and plot its 50 values. Is that a sampling distribution? Why or why not?', match: [['no', 'isn\'t', 'isn’t'], ['one sample', 'single', 'individual', 'value', 'mean', 'many samples', 'data', 'repeat']], matchZh: [['不', '否'], ['一个样本', '单个', '个体', '数值', '均值', '平均', '数据', '多个样本', '很多样本']] },
    sampling: { q: 'A classmate says that doubling the sample halves the standard error. What is wrong with that?', match: [['root', 'sqrt', '√', 'four', '4', 'quadrupl', '1.4', '0.7', '70', '71', '29', '30']], matchZh: [['平方根', '根号', '√', '四倍', '4', '1.4', '0.7', '70', '71', '29', '30']] },
    clt: { q: 'Incomes in a city are strongly skewed. Would you trust the normal approximation with n = 10? Why or why not?', match: [['no', 'too small', 'larger', 'bigger', 'more']], matchZh: [['不', '太小', '更大', '更多']] },
    stderr: { q: 'You survey four times as many students. What happens to the standard deviation, and what happens to the standard error?', match: [['half', 'halv', 'smaller', 'shrink', 'decrease', 'fall', 'drop', 'less', 'lower'], ['same', 'similar', 'about', 'stay', 'not change', 'unchanged', 'roughly', 'constant']], matchZh: [['一半', '减半', '变小', '减小', '更小', '下降', '缩小'], ['不变', '差不多', '大致', '基本', '保持', '相近', '不会', '没有变']] },
    confidence: { q: 'You move from 95% to 99% confidence with the same data. What happens to the interval, and why?', match: [['wide', 'larger', 'bigger', 'longer', 'increase', 'grow']], matchZh: [['宽', '变大', '更大', '增大', '变长', '扩大']] },
    interval: { q: 'Two surveys have the same standard deviation, but one has four times the sample. How do their intervals compare?', match: [['half', 'narrow', 'smaller', 'shorter', 'tight', 'wider', 'twice']], matchZh: [['一半', '窄', '更小', '变小', '更短', '宽', '两倍']] },
    paraphrase: { q: 'Your sentence keeps the original order of ideas but swaps six words for synonyms. Is it a paraphrase? Why or why not?', match: [['no', 'isn\'t', 'isn’t'], ['structure', 'patchwrit', 'same', 'order', 'word', 'synonym', 'copy', 'own']], matchZh: [['不', '否'], ['结构', '拼凑', '一样', '相同', '顺序', '词', '自己']] },
    citing: { q: 'You take a figure from a report and round it. Do you still need to cite the report? Why?', match: [['yes', 'still', 'need', 'must', 'should', 'cite'], ['report', 'source', 'from', 'not mine', 'not my', 'someone', 'idea', 'figure', 'data', 'number', 'belong']], matchZh: [['要', '需要', '应该', '仍', '是'], ['报告', '来源', '出自', '来自', '别人', '不是自己', '数据', '数字']] },
  };

  // ---------- prepared answers for Ask ----------
  // keywords: every group needs one hit. The first item that matches wins, so narrow topics
  // come before broad ones. All anchors of one answer stay inside one course.
  const ASKS = [
    { q: 'Why is the midpoint method used instead of a simple percentage?', keywords: [['midpoint method', 'midpoint formula', '中点法', '中点公式'], ['why', 'instead', 'simple', 'percent', 'use', '为什么', '百分比', '普通', '用']],
      answer: [
        { text: 'A simple percentage change gives a different answer for a rise than for a fall between the same two prices, because the base you divide by changes.', anchors: ['p3'] },
        { text: 'The midpoint method divides by the average of the two values, so the result is the same in both directions.', anchors: ['p3', 'p-l9'] },
      ] },
    { q: 'What is cross elasticity, and what does its sign mean?', keywords: [['cross elasticity', 'cross-price', 'cross price', 'complement', '交叉', '互补']],
      answer: [
        { text: 'Cross elasticity is the percentage change in quantity of one good divided by the percentage change in price of another good.', anchors: ['p-l24'] },
        { text: 'A positive sign means the goods are substitutes, a negative sign means they are complements, and a value near zero means they are unrelated.', anchors: ['p-l24'] },
      ] },
    { q: 'Why does the extra revenue from a cigarette tax shrink over time?', keywords: [['tax', 'cigarette', 'smok', '税', '香烟', '吸烟'], ['revenue', 'raise', 'time', 'year', 'shrink', 'elastic', 'demand', '税收', '收入', '收益', '时间', '年', '长期', '弹性', '需求']],
      answer: [
        { text: 'Smokers respond only weakly to price at first, so a higher tax brings in more revenue in the short run.', anchors: ['p7'] },
        { text: 'Over several years fewer young people start smoking and quantity falls further, so the gain shrinks.', anchors: ['p7'] },
        { text: 'Other goods follow the same pattern: for gasoline, elasticity rises from about 0.1 to 0.3 in the first year to about 0.6 to 0.8 after five years.', anchors: ['p-l21'] },
      ] },
    { q: 'Why does elasticity change along a straight demand line?', keywords: [['straight', 'linear', 'slope', 'along', '直线', '线性', '斜率'], ['elastic', '弹性']],
      answer: [
        { text: 'The slope compares unit changes, so it is the same everywhere on the line. Elasticity compares percentage changes, which depend on the price and quantity you start from.', anchors: ['p4'] },
        { text: 'Demand is elastic in the upper half, unit elastic at the midpoint and inelastic in the lower half.', anchors: ['p-l14'] },
      ] },
    { q: 'Why is long-run demand more elastic than short-run demand?', keywords: [['long run', 'long-run', 'short run', 'short-run', 'long term', 'short term', '长期', '短期'], ['elastic', 'demand', '弹性', '需求']],
      answer: [
        { text: 'With more time buyers find more ways to adjust, so quantity reacts more to the same change in price.', anchors: ['p5'] },
        { text: 'For gasoline, elasticity is about 0.1 to 0.3 in the first year and about 0.6 to 0.8 after five years.', anchors: ['p-l21'] },
      ] },
    { q: 'When does a price increase raise total revenue?', keywords: [['revenue', 'earn', '总收益', '收益', '收入'], ['price', 'raise', 'rise', 'increase', 'elastic', '价格', '提价', '涨价', '弹性']],
      answer: [
        { text: 'When demand is inelastic, quantity falls by a smaller percentage than price rises, so price times quantity goes up.', anchors: ['p6'] },
        { text: 'When demand is elastic, the same price increase lowers total revenue. At unit elasticity total revenue does not change.', anchors: ['p6', 'p-l18'] },
      ] },
    { q: 'What is the difference between the standard error and the standard deviation?', keywords: [['standard error', '标准误'], ['standard deviation', 'difference', 'what is', '标准差', '区别', '不同', '是什么']],
      answer: [
        { text: 'The standard deviation describes how far individual values lie from the mean within one sample.', anchors: ['p-st4'] },
        { text: 'The standard error describes how far the sample mean is likely to lie from the population mean, and it is estimated as s / √n.', anchors: ['p-st4'] },
        { text: 'With 64 students and a standard deviation of 8 hours, the standard error is 1 hour.', anchors: ['p-st5'] },
      ] },
    { q: 'How much larger must a sample be to halve the standard error?', keywords: [['sample', '样本'], ['halve', 'half', 'narrow', 'larger', 'size', 'how large', 'grow', '减半', '一半', '变窄', '多大', '越大', '变大', '增加']],
      answer: [
        { text: 'It must be four times as large, because the spread of the sampling distribution shrinks with the square root of n.', anchors: ['p-st2'] },
        { text: 'For example, with a standard deviation of 8 hours, 64 students give a standard error of 1 hour and 256 students give 0.5 hours.', anchors: ['p-st5'] },
      ] },
    { q: 'What does 95% confidence mean?', keywords: [['confidence', '置信'], ['95', 'mean', 'level', 'interval', 'what', '水平', '区间', '意思', '什么']],
      answer: [
        { text: 'If you repeated the sampling many times, about 95% of the intervals built this way would contain the population mean.', anchors: ['p-ci8'] },
        { text: 'One finished interval either contains the population mean or does not, so the 95% describes the method and not that single interval.', anchors: ['p-ci8'] },
        { text: 'With the same data, a 99% interval is wider than a 95% interval.', anchors: ['p-ci12', 'p-ci17'] },
      ] },
    { q: 'Do I need a citation when I paraphrase?', keywords: [['paraphras', 'own words', '转述', '改写', '自己的话'], ['cit', 'reference', 'source', 'plagiar', '引用', '出处', '注明', '抄袭']],
      answer: [
        { text: 'Yes. Cite every idea, figure or argument that came from someone else, whether you quote it or paraphrase it.', anchors: ['p-w3'] },
        { text: 'A paraphrase also needs its own words and its own sentence structure. Changing a few words is patchwriting.', anchors: ['p-w1'] },
      ] },
  ];

  // Reading progress is derived from the last page read, so the page, the bar and the text agree.
  const withProgress = (s) => Object.assign(s, { progress: Math.round(((s.lastPage - s.firstPage + 1) / s.pages) * 100) / 100 });

  // The group's tasks, one for each state (tasks.js). Each step: [time, member, event, what it brought].
  const TO = { create: 'open', claim: 'doing', assign: 'doing', submit: 'submitted', startReview: 'reviewing', approve: 'approved', return: 'returned' };
  const task = (id, title, text, due, steps) => {
    const timeline = steps.map(([at, actor, event, more], i) => ({ at: '2026-' + at, actor, event, from: i ? TO[steps[i - 1][2]] : null, to: TO[event], note: '', ...more }));
    const last = (...events) => timeline.filter((e) => events.includes(e.event)).pop() || {};
    const taken = last('claim', 'assign'), sent = last('submit');
    return { id, title, text, due, state: timeline[timeline.length - 1].to, assignee: taken.member || taken.actor || null, submitter: sent.actor || null, reviewer: last('startReview').actor || null, items: sent.items || [], timeline };
  };
  const TASKS = [
    task('k1', 'List the arguments against a higher tax', 'Two or three points that a reader may raise, each with a passage behind it.', '2027-01-08', [['12-14 20:05', 'm2', 'create']]),
    task('k2', 'Plan the presentation', 'Five minutes in all. Write down who presents which part.', '2027-01-15', [['12-10 18:20', 'm2', 'create'], ['12-13 10:40', 'm4', 'claim']]),
    task('k3', 'Collect the course material on cigarette prices', 'Everything from the reader and the slides that the report can cite.', '2026-12-18', [['12-07 19:10', 'm2', 'create'], ['12-07 21:30', 'm3', 'claim'],
      ['12-15 21:15', 'm3', 'submit', { items: [{ type: 'source', id: 's-ch5' }, { type: 'source', id: 's-l6' }], note: 'Pages 112 to 115 and slides 14 to 21 are the useful ones.' }]]),
    task('k4', 'Write the Argument section', 'Three sentences. Say what holds in the short run and what changes later.', '2026-12-18', [['12-04 18:10', 'm4', 'create'], ['12-04 18:12', 'm4', 'assign', { member: 'm2' }],
      ['12-14 22:30', 'm2', 'submit', { items: [{ type: 'draft', id: 'd2' }] }], ['12-16 19:45', 'm4', 'startReview']]),
    task('k5', 'Make cards on the key terms', 'The group uses them to prepare for questions after the presentation.', '2026-12-21', [['12-07 19:15', 'm2', 'create'], ['12-08 09:20', 'me', 'claim'],
      ['12-12 16:05', 'me', 'submit', { items: [{ type: 'card', id: 'c2' }, { type: 'card', id: 'c5' }] }], ['12-14 12:30', 'm3', 'startReview'],
      ['12-14 12:50', 'm3', 'return', { note: 'Please add one on the long run and the short run. The Argument section depends on it.' }]]),
    task('k6', 'Write the Background section', 'What the reader has to know about elasticity before the argument starts.', '2026-12-04', [['11-24 18:00', 'm2', 'create'], ['11-24 20:40', 'm4', 'claim'],
      ['12-01 21:50', 'm4', 'submit', { items: [{ type: 'draft', id: 'd1' }] }], ['12-02 17:30', 'm2', 'startReview'], ['12-02 17:55', 'm2', 'approve', { note: 'Both sentences have a source.' }]]),
  ];
  // What the members did in the weeks before. By day: c a new card, r a completed review of a card. The tasks add
  // the work submitted and reviewed. The student's own days follow the histories of the cards above.
  const DAYS = {
    m2: { '11-18': 'cc', '11-20': 'r', '11-23': 'crr', '11-26': 'rr', '11-30': 'c', '12-03': 'rrr', '12-07': 'cc', '12-08': 'rr', '12-10': 'ccrrrr', '12-13': 'crr', '12-15': 'rr' },
    m3: { '11-19': 'c', '11-25': 'rr', '11-28': 'ccr', '12-02': 'r', '12-05': 'crrrr', '12-06': 'rr', '12-09': 'c', '12-12': 'rrr', '12-16': 'cr' },
    m4: { '11-24': 'c', '11-27': 'rr', '12-01': 'r', '12-06': 'cc', '12-07': 'r', '12-11': 'crr', '12-13': 'r', '12-15': 'ccrrr', '12-16': 'rr' },
    me: { '11-24': 'r', '12-10': 'r', '12-15': 'cr' },
  };
  const KIND = { submit: 'submit', approve: 'review', return: 'review' };
  const ACTIVITY = [
    ...TASKS.flatMap((x) => x.timeline.filter((e) => KIND[e.event]).map((e) => ({ at: e.at, member: e.actor, kind: KIND[e.event], ref: x.id }))),
    ...Object.entries(DAYS).flatMap(([member, days]) => Object.entries(days).flatMap(([d, what]) => [...what].map((w, i) => (
      { at: `2026-${d} ${14 + i}:${10 + ((Number(d.slice(3)) * 7 + i * 11) % 50)}`, member, kind: w === 'c' ? 'card' : 'reviewDone', ref: w === 'c' && member === 'me' ? 'c1' : null })))),
  ].sort((a, b) => a.at.localeCompare(b.at)).map((e, i) => ({ id: 'act' + (i + 1), ...e }));

  window.APP_DATA = {
    start: '2026-12-17', // the first day of this data, and the days the demo control added (store.js, today)
    dayOffset: 0,
    actingAs: 'me', // who acts in Projects, for a demonstration (tasks.js)
    student: { id: 'me', name: 'You' },

    regions: REGIONS,
    // The default set is Singapore. The ids never change with the region, so cards and sources still link.
    // aiRule: what the student says the course allows; null until they set it.
    // short: the name for tight places, such as the facts under a card. hue: its colour, 1 to 6 (tokens.css).
    courses: [['econ', 'Economics'], ['stat', 'Statistics'], ['writ', 'Academic writing']]
      .map(([id, short], i) => Object.assign({ id, short }, REGIONS.sg.courses[id], { language: 'en', aiRule: null, hue: i + 1 })),

    // firstPage: the printed number of the first page; lastPage: the last page read.
    // aspect: width / height. outline: headings that exist as passages, so every row can be opened.
    sources: [
      { id: 's-ch5', courseId: 'econ', type: 'pdf', title: 'Chapter 5: Elasticity', detail: 'Course reader, English', detailKey: 'src.readerEn', pages: 24, firstPage: 112, lastPage: 113, aspect: 0.707, language: 'en', imported: '2026-12-02', lastOpened: '2026-12-16', versionGroup: 'ch5',
        outline: [{ title: '5.1 Price elasticity of demand', page: 112 }, { title: 'The midpoint method', page: 113 }, { title: 'What makes demand elastic', page: 114 }, { title: '5.2 Elasticity and total revenue', page: 115 }] },
      { id: 's-l6', courseId: 'econ', type: 'slides', title: 'Lecture 6: Elasticity', detail: 'Slides exported as PDF', detailKey: 'src.slidesPdf', pages: 38, firstPage: 1, lastPage: 21, aspect: 1.778, language: 'en', imported: '2026-12-09', lastOpened: '2026-12-15', versionGroup: 'l6', newVersion: true,
        outline: [{ title: 'What elasticity measures', page: 4 }, { title: 'The midpoint formula, worked', page: 9 }, { title: 'Elasticity along a straight demand line', page: 14 }, { title: 'Elasticity and total revenue', page: 18 }, { title: 'Short run and long run', page: 21 }, { title: 'Cross elasticity of demand', page: 24 }] },
      { id: 's-ps3', courseId: 'econ', type: 'image', title: 'Problem set 3', detail: '2 photos, recognized text', detailKey: 'src.photos', detailP: { n: 2 }, pages: 2, firstPage: 1, lastPage: 2, aspect: 0.75, language: 'en', imported: '2026-12-14', lastOpened: '2026-12-14', ocrFlag: true,
        outline: [{ title: 'Problem 1', page: 1 }, { title: 'Problem 2', page: 1 }, { title: 'Problem 3', page: 2 }] },
      { id: 's-n1', courseId: 'econ', type: 'note', title: 'My notes: elasticity', detail: 'Typed note', detailKey: 'src.typedNote', pages: 1, firstPage: 1, lastPage: 1, aspect: 0.75, language: 'zh', imported: '2026-12-10', lastOpened: '2026-12-16',
        outline: [{ title: '百分比，不是单位', page: 1 }, { title: '短期和长期', page: 1 }] },
      { id: 's-st7', courseId: 'stat', type: 'pdf', title: 'Chapter 7: Sampling distributions', detail: 'Course reader, English', detailKey: 'src.readerEn', pages: 31, firstPage: 196, lastPage: 204, aspect: 0.707, language: 'en', imported: '2026-11-25', lastOpened: '2026-12-11',
        outline: [{ title: '7.2 The sampling distribution of the mean', page: 203 }, { title: '7.3 Standard error', page: 204 }, { title: 'The central limit theorem', page: 204 }] },
      { id: 's-st9', courseId: 'stat', type: 'slides', title: 'Lecture 9: Confidence intervals', detail: 'Slides exported as PDF', detailKey: 'src.slidesPdf', pages: 41, firstPage: 1, lastPage: 8, aspect: 1.778, language: 'en', imported: '2026-12-08', lastOpened: '2026-12-12',
        outline: [{ title: 'Point estimate and interval estimate', page: 5 }, { title: 'What 95% confidence means', page: 8 }, { title: 'Worked example: weekly study time', page: 12 }, { title: 'What changes the width', page: 17 }] },
      { id: 's-w2', courseId: 'writ', type: 'pdf', title: 'Paraphrasing and citation guide', detail: 'Handout, English', detailKey: 'src.handoutEn', pages: 12, firstPage: 1, lastPage: 12, aspect: 0.707, language: 'en', imported: '2026-11-18', lastOpened: '2026-12-03',
        outline: [{ title: 'What a paraphrase is', page: 2 }, { title: 'Read, look away, write', page: 3 }, { title: 'When to cite', page: 7 }, { title: 'Signal phrases and in-text citations', page: 8 }] },
    ].map(withProgress),

    // Anchor = page + paragraph. Within a source the passages are in reading order.
    passages: [
      // Chapter 5
      {
        id: 'p1', sourceId: 's-ch5', anchor: { page: 112, para: 1 }, heading: '5.1 Price elasticity of demand', headingZh: '5.1 需求价格弹性',
        text: 'Price elasticity of demand measures how strongly the quantity demanded of a good responds to a change in its price. It is calculated as the percentage change in quantity demanded divided by the percentage change in price. Because price and quantity demanded move in opposite directions, the result is negative; economists usually report its absolute value.',
        zh: '需求价格弹性衡量的是某种商品的需求量对其价格变化的反应程度。它等于需求量变动的百分比除以价格变动的百分比。由于价格与需求量呈反方向变动，计算结果为负数；经济学家通常报告其绝对值。',
        terms: ['price elasticity of demand', 'quantity demanded', 'absolute value'],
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
        id: 'p3', sourceId: 's-ch5', anchor: { page: 113, para: 1 }, heading: 'The midpoint method', headingZh: '中点法',
        text: 'To avoid getting a different answer depending on the direction of the change, the midpoint method divides each change by the average of the starting and ending values. If the price of a concert ticket rises from $40 to $60 while tickets sold fall from 1,200 to 900, the percentage change in price is 40% and the percentage change in quantity is about 28.6%, so the elasticity is about 0.71 and demand is inelastic over this range.',
        zh: '为了避免因变动方向不同而得到不同的结果，中点法用起点值与终点值的平均数去除各自的变动量。如果音乐会门票的价格从 40 美元涨到 60 美元，而售出的门票从 1,200 张降到 900 张，那么价格变动的百分比为 40%，需求量变动的百分比约为 28.6%，因此弹性约为 0.71，在这一区间内需求缺乏弹性。',
        terms: ['midpoint method'],
        formula: true,
      },
      {
        id: 'p4', sourceId: 's-ch5', anchor: { page: 113, para: 2 },
        text: 'Along a straight-line demand curve the slope is constant, but elasticity is not. At high prices and low quantities, a one-unit change in quantity is a large percentage of a small number, so demand is elastic; at low prices and high quantities the same change is a small percentage, so demand is inelastic.',
        zh: '在一条直线型需求曲线上，斜率是不变的，但弹性却会变化。在高价格、低需求量的区段，需求量变动一个单位相对于较小的基数而言是很大的百分比，因此需求富有弹性；在低价格、高需求量的区段，同样的变动只是很小的百分比，因此需求缺乏弹性。',
        terms: ['demand curve', 'slope'],
      },
      {
        id: 'p5', sourceId: 's-ch5', anchor: { page: 114, para: 1 }, heading: 'What makes demand elastic', headingZh: '哪些因素使需求富有弹性',
        text: 'Several factors shape how elastic demand is. Goods with close substitutes, such as one brand of bottled water, tend to have elastic demand. Necessities such as insulin tend to have inelastic demand. Demand also becomes more elastic as the time horizon lengthens, because buyers find more ways to adjust.',
        zh: '有几个因素决定需求弹性的大小。有相近替代品的商品（例如某一品牌的瓶装水）往往需求富有弹性。胰岛素这样的必需品往往需求缺乏弹性。随着时间跨度的延长，需求也会变得更富有弹性，因为购买者能找到更多的调整方式。',
        terms: ['substitutes', 'necessities', 'time horizon'],
      },
      {
        id: 'p6', sourceId: 's-ch5', anchor: { page: 115, para: 1 }, heading: '5.2 Elasticity and total revenue', headingZh: '5.2 弹性与总收益',
        text: 'Total revenue is the price of a good times the quantity sold. If demand is inelastic, a price increase raises total revenue, because the fall in quantity is proportionally smaller than the rise in price. If demand is elastic, a price increase lowers total revenue.',
        zh: '总收益等于商品价格乘以销售量。如果需求缺乏弹性，提价会使总收益增加，因为需求量下降的比例小于价格上涨的比例。如果需求富有弹性，提价会使总收益减少。',
        terms: ['total revenue'],
      },
      {
        id: 'p7', sourceId: 's-ch5', anchor: { page: 115, para: 2 },
        text: 'Cigarette taxes show why this matters for policy. Because smokers respond only weakly to price in the short run, a higher tax raises revenue at first; over several years, as fewer young people start smoking, quantity falls further and the revenue gain shrinks.',
        zh: '香烟税说明了这一点在政策上的意义。由于吸烟者在短期内对价格的反应很弱，提高税率起初会增加税收；但在数年之内，随着开始吸烟的年轻人减少，需求量会进一步下降，税收的增幅也随之缩小。',
        terms: ['short run', 'revenue gain'],
        lowConfidence: 'Term “revenue gain” is not in your glossary',
        lowConfidenceWhy: { key: 'caution.notInGlossary', p: { term: '“revenue gain”' } }, // the same, worded in the UI language (i18n.js)
      },
      // Lecture 6, slides
      {
        id: 'p-l4', sourceId: 's-l6', anchor: { page: 4, para: 1 }, heading: 'What elasticity measures', headingZh: '弹性衡量什么',
        text: 'Elasticity = % change in quantity ÷ % change in price. It has no units, so demand for coffee, sold by the cup, can be compared with demand for rice, sold by the kilogram.',
        zh: '弹性 = 数量变动的百分比 ÷ 价格变动的百分比。弹性没有单位，因此按杯出售的咖啡和按千克出售的大米，需求可以直接比较。',
        terms: ['elasticity'],
      },
      {
        id: 'p-l9', sourceId: 's-l6', anchor: { page: 9, para: 1 }, heading: 'The midpoint formula, worked', headingZh: '中点公式：算例',
        text: 'Price rises from $4 to $6 and quantity falls from 120 to 80. Average price: 5. Average quantity: 100. Change in price: 2 ÷ 5 = 40%. Change in quantity: −40 ÷ 100 = −40%. |E| = 1, and total revenue is $480 before and after.',
        zh: '价格从 4 美元涨到 6 美元，数量从 120 降到 80。平均价格：5。平均数量：100。价格变动：2 ÷ 5 = 40%。数量变动：−40 ÷ 100 = −40%。|E| = 1，变动前后的总收益都是 480 美元。',
        terms: ['average price', 'total revenue'],
        formula: true,
      },
      {
        id: 'p-l14', sourceId: 's-l6', anchor: { page: 14, para: 1 }, heading: 'Elasticity along a straight demand line', headingZh: '直线型需求曲线上的弹性',
        text: 'Elasticity varies along a linear demand curve. Upper half: |E| > 1 (elastic). Midpoint: |E| = 1. Lower half: |E| < 1 (inelastic).',
        zh: '弹性沿线性需求曲线变化。上半段：|E| > 1（富有弹性）。中点：|E| = 1。下半段：|E| < 1（缺乏弹性）。',
        terms: ['linear demand curve', 'midpoint'],
      },
      {
        id: 'p-l18', sourceId: 's-l6', anchor: { page: 18, para: 1 }, heading: 'Elasticity and total revenue', headingZh: '弹性与总收益',
        text: 'Price rises, demand inelastic: total revenue rises. Price rises, demand elastic: total revenue falls. Price rises, demand unit elastic: no change. On a linear demand curve, total revenue is largest at the midpoint.',
        zh: '需求缺乏弹性时提价：总收益增加。需求富有弹性时提价：总收益减少。单位弹性时提价：总收益不变。在线性需求曲线上，总收益在中点处最大。',
        terms: ['total revenue', 'unit elastic'],
      },
      {
        id: 'p-l21', sourceId: 's-l6', anchor: { page: 21, para: 1 }, heading: 'Short run and long run', headingZh: '短期与长期',
        text: 'Short-run vs long-run: gasoline demand elasticity about 0.1 to 0.3 in the first year, about 0.6 to 0.8 after five years.',
        zh: '短期与长期：汽油需求弹性在第一年约为 0.1 至 0.3，五年后约为 0.6 至 0.8。',
        terms: ['short-run', 'long-run', 'gasoline'],
      },
      {
        id: 'p-l24', sourceId: 's-l6', anchor: { page: 24, para: 1 }, heading: 'Cross elasticity of demand', headingZh: '需求交叉弹性',
        text: 'Cross elasticity = % change in quantity of good A ÷ % change in price of good B. Positive: substitutes, such as butter and margarine. Negative: complements, such as printers and ink. Near zero: unrelated goods.',
        zh: '需求交叉弹性 = 商品 A 数量变动的百分比 ÷ 商品 B 价格变动的百分比。为正：替代品，如黄油和人造黄油。为负：互补品，如打印机和墨水。接近零：不相关的商品。',
        terms: ['cross elasticity', 'substitutes', 'complements'],
      },
      // Problem set 3, read from two photos
      {
        id: 'p-ps1', sourceId: 's-ps3', anchor: { page: 1, para: 1 }, heading: 'Problem 1', headingZh: '第 1 题',
        text: 'A cinema raises its ticket price from $9 to $11, and weekly sales fall from 1,050 to 950 tickets. Use the midpoint method to find the price elasticity of demand.',
        zh: '一家电影院把票价从 9 美元提高到 11 美元，每周售票量从 1,050 张降到 950 张。用中点法求需求价格弹性。',
        terms: ['midpoint method', 'weekly sales'],
      },
      {
        id: 'p-ps2', sourceId: 's-ps3', anchor: { page: 1, para: 2 }, heading: 'Problem 2', headingZh: '第 2 题',
        text: 'The price of tea rises by 10%. The quantity of coffee demanded increases by 4%, and the quantity of lemons demanded falls by 2%. Calculate both cross elasticities, and state which good is a substitute for tea and which is a complement.',
        zh: '茶的价格上涨 10%。咖啡的需求量增加 4%，柠檬的需求量减少 2%。计算这两个交叉弹性，并说明哪种商品是茶的替代品，哪种是互补品。',
        terms: ['cross elasticities', 'substitute', 'complement'],
      },
      {
        id: 'p-ps3', sourceId: 's-ps3', anchor: { page: 2, para: 1 }, heading: 'Problem 3', headingZh: '第 3 题',
        text: 'A city plans to raise its tax on cigarettes. Explain why tax revenue may rise in the first year, and why the gain may be smaller after five years. Refer to short-run and long-run elasticity in your answer.',
        zh: '某城市计划提高香烟税。解释为什么税收在第一年可能增加，而五年后增幅可能变小。作答时请用到短期弹性和长期弹性。',
        terms: ['tax revenue', 'short-run', 'long-run'],
      },
      // The student's own note, written in Chinese
      {
        id: 'p-n1', sourceId: 's-n1', anchor: { page: 1, para: 1 }, lang: 'zh', heading: '百分比，不是单位', headingEn: 'Percentages, not units',
        text: '弹性看的是百分比，不是单位。同样降价 1 美元，对 2 美元的东西是 50%，对 100 美元的东西只有 1%，所以只看斜率不够。',
        en: 'Elasticity is about percentages, not units. The same $1 price cut is 50% on a $2 item but only 1% on a $100 item, so looking at the slope is not enough.',
        terms: ['弹性', '斜率'],
      },
      {
        id: 'p-n2', sourceId: 's-n1', anchor: { page: 1, para: 2 }, lang: 'zh', heading: '短期和长期', headingEn: 'Short run and long run',
        text: '油价刚涨的时候，大家来不及换车，也不会马上搬家，所以短期内汽油需求缺乏弹性。时间一长，可以换省油的车，弹性就变大。还没想明白：香烟是不是也一样？',
        en: 'Right after fuel prices rise, people have no time to change their cars and will not move house at once, so demand for gasoline is inelastic in the short run. Given more time they can buy a car that uses less fuel, and elasticity increases. Still not sure: do cigarettes work the same way?',
        terms: ['缺乏弹性', '短期'],
      },
      // Chapter 7
      {
        id: 'p-st1', sourceId: 's-st7', anchor: { page: 203, para: 1 }, heading: '7.2 The sampling distribution of the mean', headingZh: '7.2 均值的抽样分布',
        text: 'A statistic such as the sample mean changes from sample to sample. If we drew every possible random sample of size n from the same population and recorded each mean, those means would form the sampling distribution of the mean. Its average equals the population mean, so the sample mean is an unbiased estimator.',
        zh: '样本均值这样的统计量会随样本而变化。如果从同一总体中抽取所有可能的、容量为 n 的随机样本，并记录每个样本的均值，这些均值就构成了均值的抽样分布。抽样分布的平均数等于总体均值，因此样本均值是总体均值的无偏估计量。',
        terms: ['sampling distribution', 'sample mean', 'unbiased estimator'],
      },
      {
        id: 'p-st2', sourceId: 's-st7', anchor: { page: 203, para: 2 },
        text: 'Larger samples give a narrower sampling distribution. In a large sample, unusually high and unusually low values tend to cancel out, so the sample mean rarely lies far from the population mean. The spread shrinks with the square root of n, not with n itself: to halve it, you need four times as many observations.',
        zh: '样本越大，抽样分布越窄。在大样本中，异常高和异常低的数值往往相互抵消，因此样本均值很少远离总体均值。离散程度随 n 的平方根缩小，而不是随 n 本身缩小：要使它减半，观测数必须增加到四倍。',
        terms: ['sampling distribution', 'square root', 'observations'],
      },
      {
        id: 'p-st3', sourceId: 's-st7', anchor: { page: 203, para: 3 },
        text: 'A percentage change depends on the base you divide by; reporting changes relative to a midpoint or average makes them symmetric.',
        zh: '百分比变化取决于所除的基数；以中点或平均值为基准报告变化，可以使其对称。',
        terms: ['percentage change', 'base', 'symmetric'],
      },
      {
        id: 'p-st4', sourceId: 's-st7', anchor: { page: 204, para: 1 }, heading: '7.3 Standard error', headingZh: '7.3 标准误',
        text: 'The standard deviation describes how far individual values lie from the mean within one sample. The standard error describes how far the sample mean is likely to lie from the population mean. It is estimated as s / √n, where s is the sample standard deviation and n is the sample size.',
        zh: '标准差描述的是同一个样本中各个数值偏离均值的程度。标准误描述的是样本均值可能偏离总体均值的程度。标准误用 s / √n 来估计，其中 s 是样本标准差，n 是样本容量。',
        terms: ['standard error', 'standard deviation', 'sample size'],
      },
      {
        id: 'p-st5', sourceId: 's-st7', anchor: { page: 204, para: 2 },
        text: 'Suppose 64 students report a mean study time of 15 hours a week, with a standard deviation of 8 hours. The standard error is 8 / √64 = 1 hour. With 256 students and the same standard deviation, it would be 0.5 hours, while the standard deviation itself would stay near 8.',
        zh: '假设 64 名学生报告的每周学习时间均值为 15 小时，标准差为 8 小时，则标准误为 8 / √64 = 1 小时。如果学生增加到 256 名而标准差相同，标准误会降到 0.5 小时，而标准差本身仍然在 8 小时左右。',
        terms: ['study time', 'standard error'],
      },
      {
        id: 'p-st6', sourceId: 's-st7', anchor: { page: 204, para: 3 }, heading: 'The central limit theorem', headingZh: '中心极限定理',
        text: 'The central limit theorem describes the shape. Whatever the population looks like, provided its variance is finite, the sampling distribution of the mean approaches a normal distribution as n increases. If the population is not strongly skewed, a sample of about 30 is often large enough.',
        zh: '中心极限定理描述的是分布的形状。无论总体是什么形状，只要方差有限，随着 n 增大，均值的抽样分布都会趋近于正态分布。如果总体的偏态不严重，容量约为 30 的样本往往就足够大。',
        terms: ['central limit theorem', 'normal distribution', 'variance'],
      },
      // Lecture 9, slides
      {
        id: 'p-ci5', sourceId: 's-st9', anchor: { page: 5, para: 1 }, heading: 'Point estimate and interval estimate', headingZh: '点估计与区间估计',
        text: 'A point estimate gives one number. A confidence interval gives a range: point estimate ± margin of error. Margin of error = critical value × standard error.',
        zh: '点估计给出一个数值。置信区间给出一个范围：点估计 ± 误差幅度。误差幅度 = 临界值 × 标准误。',
        terms: ['confidence interval', 'point estimate', 'margin of error'],
      },
      {
        id: 'p-ci8', sourceId: 's-st9', anchor: { page: 8, para: 1 }, heading: 'What 95% confidence means', headingZh: '95% 置信水平的含义',
        text: 'The confidence level describes the method. If we repeated the sampling many times, about 95% of the intervals built this way would contain the population mean. One finished interval either contains it or does not.',
        zh: '置信水平描述的是方法。如果重复抽样很多次，用这种方法构造的区间中约有 95% 会包含总体均值。已经算出的某一个区间，要么包含它，要么不包含。',
        terms: ['confidence level', 'population mean'],
      },
      {
        id: 'p-ci12', sourceId: 's-st9', anchor: { page: 12, para: 1 }, heading: 'Worked example: weekly study time', headingZh: '算例：每周学习时间',
        text: 'Large sample, mean 15 hours, standard error 1 hour. 95% interval: 15 ± 1.96 × 1, or 13.0 to 17.0 hours. 99% interval: 15 ± 2.58 × 1, or 12.4 to 17.6 hours.',
        zh: '大样本，均值 15 小时，标准误 1 小时。95% 区间：15 ± 1.96 × 1，即 13.0 至 17.0 小时。99% 区间：15 ± 2.58 × 1，即 12.4 至 17.6 小时。',
        terms: ['standard error', 'interval'],
      },
      {
        id: 'p-ci17', sourceId: 's-st9', anchor: { page: 17, para: 1 }, heading: 'What changes the width', headingZh: '哪些因素影响区间宽度',
        text: 'Higher confidence level: wider. More variable data: wider. Larger sample: narrower, in proportion to 1 / √n. Choose the confidence level before you see the data.',
        zh: '置信水平越高：越宽。数据波动越大：越宽。样本越大：越窄，与 1 / √n 成比例。在看到数据之前就要选定置信水平。',
        terms: ['confidence level', 'in proportion to'],
      },
      // Paraphrasing and citation guide
      {
        id: 'p-w1', sourceId: 's-w2', anchor: { page: 2, para: 1 }, heading: 'What a paraphrase is', headingZh: '什么是转述',
        text: 'A paraphrase restates one specific idea from a source in your own words and your own sentence structure. Changing a few words while keeping the original sentence is called patchwriting, and many instructors treat it as plagiarism even when the source is cited.',
        zh: '转述是用自己的话和自己的句子结构，重新表达文献中的某一个具体观点。只换几个词而保留原句，叫作拼凑式改写；即使注明了出处，许多教师仍会把它视为抄袭。',
        terms: ['paraphrase', 'patchwriting', 'plagiarism'],
      },
      {
        id: 'p-w2', sourceId: 's-w2', anchor: { page: 3, para: 1 }, heading: 'Read, look away, write', headingZh: '先读，合上，再写',
        text: 'Read the passage until you can explain it without looking. Put it aside, write the idea from memory, and only then compare the two versions. Check that the meaning is unchanged, that no distinctive phrase is copied, and that you have noted the page number.',
        zh: '反复阅读这段文字，直到不看原文也能讲清楚。把原文放到一边，凭记忆写下观点，然后再对照两个版本。检查意思是否不变，有没有照抄原文的独特说法，以及是否记下了页码。',
        terms: ['from memory', 'distinctive phrase', 'page number'],
      },
      {
        id: 'p-w3', sourceId: 's-w2', anchor: { page: 7, para: 1 }, heading: 'When to cite', headingZh: '什么时候需要引用',
        text: 'Cite every idea, figure or argument that you took from someone else, whether you quote it, paraphrase it or give a summary of it. Facts that any educated reader would know, such as the number of days in a year, need no citation. When you are unsure, cite.',
        zh: '凡是取自他人的观点、数据或论点，无论是直接引用、转述还是概括，都要注明出处。受过教育的读者都知道的事实，例如一年有多少天，不需要引用。拿不准时，就注明出处。',
        terms: ['cite', 'argument', 'citation'],
      },
      {
        id: 'p-w4', sourceId: 's-w2', anchor: { page: 8, para: 1 }, heading: 'Signal phrases and in-text citations', headingZh: '引述短语与文中引用',
        text: 'A signal phrase tells the reader whose idea follows, as in “Tan (2021) argues that”. Put the citation beside the claim it supports, not at the end of a long paragraph, so that the reader can see which sentences rest on the source and which are your own.',
        zh: '引述短语告诉读者接下来是谁的观点，例如“Tan（2021）认为”。引用标注要放在它所支持的论点旁边，而不是放在一大段的末尾，这样读者才能看出哪些句子以文献为依据，哪些是你自己的观点。',
        terms: ['signal phrase', 'citation', 'claim'],
      },
    ],

    glossary: [
      { id: 'g1', courseId: 'econ', term: 'price elasticity of demand', translation: '需求价格弹性', definition: 'Percentage change in quantity demanded divided by percentage change in price.', field: 'Economics', anchors: ['p1'], locked: true },
      { id: 'g2', courseId: 'econ', term: 'elastic', translation: '富有弹性', definition: 'Absolute elasticity greater than 1.', field: 'Economics', anchors: ['p2'], locked: true },
      { id: 'g3', courseId: 'econ', term: 'inelastic', translation: '缺乏弹性', definition: 'Absolute elasticity less than 1.', field: 'Economics', anchors: ['p2'], locked: true },
      { id: 'g4', courseId: 'econ', term: 'midpoint method', translation: '中点法', definition: 'Divides each change by the average of the start and end values.', field: 'Economics', anchors: ['p3'], locked: true },
      { id: 'g5', courseId: 'econ', term: 'total revenue', translation: '总收益', definition: 'Price times quantity sold.', field: 'Economics', anchors: ['p6'], locked: false },
      { id: 'g6', courseId: 'econ', term: 'substitutes', translation: '替代品', definition: 'Goods that can be used in place of each other.', field: 'Economics', anchors: ['p5'], locked: false },
      { id: 'g7', courseId: 'stat', term: 'sampling distribution', translation: '抽样分布', definition: 'The distribution of a statistic over all possible samples of the same size.', field: 'Statistics', anchors: ['p-st1'], locked: true },
      { id: 'g8', courseId: 'stat', term: 'standard error', translation: '标准误', definition: 'How far a sample mean is likely to lie from the population mean.', field: 'Statistics', anchors: ['p-st4'], locked: true },
      { id: 'g9', courseId: 'stat', term: 'standard deviation', translation: '标准差', definition: 'How far individual values typically lie from their mean.', field: 'Statistics', anchors: ['p-st4'], locked: false },
      { id: 'g10', courseId: 'stat', term: 'confidence interval', translation: '置信区间', definition: 'A range calculated from a sample: the point estimate plus or minus a margin of error.', field: 'Statistics', anchors: ['p-ci5'], locked: false },
      { id: 'g11', courseId: 'writ', term: 'paraphrase', translation: '转述', definition: 'One idea from a source, restated in your own words and sentence structure.', field: 'Academic writing', anchors: ['p-w1'], locked: false },
      { id: 'g12', courseId: 'writ', term: 'signal phrase', translation: '引述短语', definition: 'Words that tell the reader whose idea comes next.', field: 'Academic writing', anchors: ['p-w4'], locked: false },
    ],

    // What each course is about, English and Chinese, for choosing the daily reading (recommend.js): the
    // words an article would use, which are seldom the terms of the glossary. Only words that mean little
    // outside the course.
    topics: {
      econ: [['price elasticity', '价格弹性'], ['elasticity', '弹性'], ['demand', '需求'], ['supply', '供给'], ['price', '价格'], ['pricing', '定价'], ['tax', '税收'], ['consumer', '消费者'], ['market', '市场'], ['market share', '市场份额'], ['income', '收入'], ['incentive', '激励'], ['subsidy', '补贴'], ['welfare', '福利'], ['consumer surplus', '消费者剩余'], ['equilibrium', '均衡'], ['inflation', '通胀'], ['trade', '贸易'], ['export', '出口'], ['opportunity cost', '机会成本'], ['competition', '竞争'], ['antitrust', '反垄断'], ['profit', '利润']],
      stat: [['p-value', 'p 值'], ['statistical significance', '统计显著性'], ['statistically significant', '统计显著'], ['hypothesis testing', '假设检验'], ['null hypothesis', '零假设'], ['sample size', '样本量'], ['sample', '样本'], ['survey', '调查'], ['respondent', '受访者'], ['poll', '民调'], ['statistics', '统计'], ['median', '中位数'], ['chart', '图表'], ['data visualisation', '数据可视化'], ['regression', '回归'], ['probability', '概率'], ['variance', '方差'], ['effect size', '效应量']],
      writ: [['academic writing', '学术写作'], ['writing', '写作'], ['plagiarism', '抄袭'], ['citation', '引用'], ['academic integrity', '学术诚信'], ['authorship', '署名'], ['literature review', '文献综述'], ['peer review', '同行评议'], ['research paper', '论文'], ['journal', '期刊'], ['thesis', '学位论文'], ['note-taking', '做笔记'], ['argument', '论点']],
    },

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
    // Last position per source, for "Continue reading"; updated while the student reads.
    reading: { 's-ch5': { page: 113, date: '2026-12-16' } },
    // The same position in the older shape, kept for code that still reads it.
    deviceState: { tablet: { sourceId: 's-ch5', page: 113, date: '2026-12-16' } },
    // moved: places of the points the student moved on the graph page, by key. set: how it looks and what moves it, 1 is as designed.
    graph: { moved: {}, set: { center: 1, repel: 1, link: 1, distance: 1, size: 1, line: 1, names: 1, arrows: false, alone: true } },
    // Notes: the student's own texts, with links (links.js). passageId: the passage it was written on, or null.
    notes: [
      { id: 'n-slope', courseId: 'econ', passageId: 'p4', title: 'Slope and elasticity are not the same', date: '2026-12-15', text: 'Slope counts units, elasticity compares percentages. I still mix them up in [[c:c1]].\nThe [[g:g4]] helps: it gives the same answer in both directions.' },
      { id: 'n-tax', courseId: 'econ', passageId: null, title: 'Cigarette tax: what to check for the report', date: '2026-12-16', text: 'Short-run demand for cigarettes is [[g:g3]], so total revenue from a higher tax rises at first.\n[[c:c9]] is why this may not last. The figures for gasoline over one and five years are in [[s:s-l6]].' },
      { id: 'n-spread', courseId: 'stat', passageId: null, title: 'Two kinds of spread', date: '2026-12-12', text: 'The [[g:g9]] describes single values, the [[g:g8]] describes the sample mean.\n[[c:c6]] asks exactly this. The formula is in [[s:s-st7]]. A confidence interval uses the second one.' },
    ],
    // Forms that are not saved yet: only the fields that were changed. Names of deleted notes
    // and cards, by key, so that texts that link to them stay readable.
    drafts: {}, gone: {},

    // Mastery states: new, confused, practicing, explained, retained.
    // history is the mastery-event log: every change has a visible reason. reason is the English
    // sentence (logs, exports); why names it for the UI (i18n.js, why.*) in the student's language.
    // ladderKey names the idea: its help ladder, and its key points when the card has none of its own.
    cards: [
      { id: 'c1', courseId: 'econ', type: 'question', title: 'Elasticity along a straight line', text: 'Why does elasticity change along a straight demand line when the slope stays the same?', note: 'I don’t see why a constant slope does not mean constant responsiveness.', anchors: ['p-l14'], state: 'confused', origin: 'student', edited: false, due: '2026-12-17', ladderKey: 'line',
        history: [{ date: '2026-12-15', from: 'new', to: 'confused', event: 'mark-confused', reason: 'Marked as confusing by you on 15\u00A0Dec, on Lecture 6, slide 14.', why: { key: 'markConfusedAt', p: { date: '2026-12-15', anchor: 'p-l14' } } }] },
      { id: 'c2', courseId: 'econ', type: 'concept', title: 'Reading the size of an elasticity', text: 'Price elasticity of demand: what it measures and how to read its size', anchors: ['p1', 'p2'], state: 'explained', origin: 'ai', edited: true, due: '2026-12-17', checksPassed: 0, step: 0, ladderKey: 'measure',
        // A check asks something different from what was practised (report 04, T6 guard).
        check: {
          prompt: 'A café raises the price of a flat white by 10% and sells 4% fewer cups. Is demand elastic or inelastic over this range, and how do you know?',
          keyPoints: [
            { text: 'Elasticity is 4% ÷ 10% = 0.4', anchor: 'p1', match: [['0.4', '0,4', '4/10', '4 / 10', '4 ÷ 10', '4% ÷ 10%', '4%/10%', 'four tenths', '40%']], matchZh: [['0.4', '4/10', '4÷10', '4 ÷ 10', '4% ÷ 10%', '4%÷10%', '4%/10%', '40%']] },
            { text: 'Below 1, so demand is inelastic', anchor: 'p2', match: [['inelastic', 'less than 1', 'below 1', 'less than one', 'smaller than 1']], matchZh: [['缺乏弹性', '小于 1', '小于1', '小于一']] },
          ],
        },
        followUp: FOLLOW_UPS.measure,
        keyPoints: KEY_POINTS.measure,
        history: [
          { date: '2026-12-11', from: 'new', to: 'practicing', event: 'attempt', reason: 'Practising since 11\u00A0Dec: you made a first attempt.', why: { key: 'attempt', p: { date: '2026-12-11' } } },
          { date: '2026-12-15', from: 'practicing', to: 'explained', event: 'teachback', reason: 'Explained: all key points, no contradictions, follow-up answered. First check without help on 17\u00A0Dec.', why: { key: 'tbPass', p: { date: '2026-12-17' } } },
        ] },
      { id: 'c3', courseId: 'econ', type: 'concept', title: 'Percentage changes between two points', text: 'Midpoint method for percentage changes', note: 'Same trap as in [[n:n-slope]]: percentages, not units.', anchors: ['p3', 'p-st3'], state: 'practicing', origin: 'ai', edited: false, due: '2026-12-17', ladderKey: 'midpoint',
        followUp: FOLLOW_UPS.midpoint,
        history: [{ date: '2026-12-13', from: 'confused', to: 'practicing', event: 'attempt', reason: 'Practising since 13\u00A0Dec: you made a first attempt.', why: { key: 'attempt', p: { date: '2026-12-13' } } }] },
      { id: 'c4', courseId: 'econ', type: 'question', title: 'Price rise and total revenue', text: 'If demand is inelastic and the price rises, which way does total revenue move, and why?', note: 'I need this one for [[n:n-tax]].', anchors: ['p6'], state: 'new', origin: 'ai', edited: false, due: '2026-12-18', ladderKey: 'revenue',
        keyPoints: KEY_POINTS.revenue, followUp: FOLLOW_UPS.revenue },
      { id: 'c5', courseId: 'econ', type: 'term', title: 'What substitutes do to demand', text: 'Substitutes and elasticity', anchors: ['p5'], state: 'retained', origin: 'student', edited: false, due: '2027-01-09', checksPassed: 3, step: 3, ladderKey: 'factors',
        check: {
          prompt: 'A supermarket raises the price of one brand of rice by 5%. Is demand for that brand likely to be elastic? Would your answer change for rice as a whole?',
          keyPoints: [
            { text: 'Demand for one brand is elastic, because other brands are close substitutes', anchor: 'p5', match: [['brand', 'substitut', 'switch', 'alternative', 'other rice'], ['elastic', 'yes', 'a lot', 'sensitive', 'large']], matchZh: [['品牌', '牌子', '替代', '换'], ['富有弹性', '有弹性', '弹性大', '弹性较大', '是', '会']] },
            { text: 'Demand for rice as a whole is less elastic, because it has fewer substitutes', anchor: 'p5', match: [['less elastic', 'inelastic', 'not as elastic', 'not elastic', 'fewer', 'few ', 'no substitut', 'no close', 'less sensitive', 'necessit', 'staple', 'smaller']], matchZh: [['缺乏弹性', '弹性小', '弹性较小', '弹性更小', '弹性低', '弹性较低', '弹性更低', '没那么', '替代品更少', '替代品少', '替代品较少', '替代品很少', '没有替代', '很少替代', '必需']] },
          ],
        },
        keyPoints: KEY_POINTS.factors, followUp: FOLLOW_UPS.factors,
        history: [
          { date: '2026-11-24', from: 'explained', to: 'retained', event: 'check', reason: 'Retained: 2 checks passed on different days. Next check on 8\u00A0Dec.', why: { key: 'retained', p: { n: 2, next: '2026-12-08' } } },
          { date: '2026-12-10', from: 'retained', to: 'retained', event: 'check', reason: 'Retained. Checked on 10\u00A0Dec. Next check on 9\u00A0Jan.', why: { key: 'retainedAgain', p: { date: '2026-12-10', next: '2027-01-09' } } },
        ] },
      { id: 'c6', courseId: 'stat', type: 'concept', title: 'Standard error or deviation?', text: 'Standard error vs standard deviation', anchors: ['p-st4', 'p-st5'], state: 'practicing', origin: 'student', edited: false, due: '2026-12-17', ladderKey: 'stderr',
        keyPoints: KEY_POINTS.stderr, followUp: FOLLOW_UPS.stderr,
        history: [{ date: '2026-12-12', from: 'new', to: 'practicing', event: 'attempt', reason: 'Practising since 12\u00A0Dec: you made a first attempt.', why: { key: 'attempt', p: { date: '2026-12-12' } } }] },
      { id: 'c7', courseId: 'stat', type: 'question', title: 'Sample size and the sampling distribution', text: 'Why does the sampling distribution narrow as n grows?', anchors: ['p-st2', 'p-st4'], state: 'explained', origin: 'ai', edited: false, due: '2026-12-19', checksPassed: 1, step: 1, ladderKey: 'sampling',
        check: {
          prompt: 'A survey of 100 students has a standard error of 2 minutes. The standard deviation stays the same. How many students would bring the standard error down to 1 minute, and why?',
          keyPoints: [
            { text: 'It takes 400 students, four times as many', anchor: 'p-st2', match: [['400', 'four times', '4 times', 'quadrupl', '4x']], matchZh: [['400', '四倍', '4 倍', '4倍']] },
            { text: 'The standard error shrinks with the square root of n', anchor: 'p-st2', match: [['root', 'sqrt', '√', 'squared', 'not with n', 'not proportional']], matchZh: [['平方', '根号', '√', '开方']] },
          ],
        },
        keyPoints: KEY_POINTS.sampling, followUp: FOLLOW_UPS.sampling,
        history: [
          { date: '2026-12-11', from: 'practicing', to: 'explained', event: 'teachback', reason: 'Explained: all key points, no contradictions, follow-up answered. First check without help on 13\u00A0Dec.', why: { key: 'tbPass', p: { date: '2026-12-13' } } },
          { date: '2026-12-13', from: 'explained', to: 'explained', event: 'check', reason: '1 of 2 checks passed. Next check on 19\u00A0Dec.', why: { key: 'checkPassed', p: { n: 1, total: 2, next: '2026-12-19' } } },
        ] },
      { id: 'c8', courseId: 'econ', type: 'concept', title: 'Cross elasticity', text: 'Cross elasticity of demand', anchors: ['p-l24'], state: 'new', origin: 'ai', edited: false, due: null, ladderKey: 'cross',
        keyPoints: KEY_POINTS.cross, followUp: FOLLOW_UPS.cross },
      { id: 'c9', courseId: 'econ', type: 'concept', title: 'Demand in the long run', text: 'Why long-run demand is more elastic than short-run demand', anchors: ['p5', 'p-l21'], state: 'practicing', origin: 'student', edited: false, due: '2026-12-18', ladderKey: 'time',
        keyPoints: KEY_POINTS.time, followUp: FOLLOW_UPS.time,
        history: [{ date: '2026-12-14', from: 'new', to: 'practicing', event: 'attempt', reason: 'Practising since 14\u00A0Dec: you made a first attempt.', why: { key: 'attempt', p: { date: '2026-12-14' } } }] },
      { id: 'c10', courseId: 'stat', type: 'term', title: 'Level or interval of confidence?', text: 'Confidence level vs confidence interval', anchors: ['p-ci8', 'p-ci5'], state: 'new', origin: 'ai', edited: false, due: null, ladderKey: 'confidence',
        keyPoints: KEY_POINTS.confidence, followUp: FOLLOW_UPS.confidence },
    ],

    // Practice items (F2.5), each anchored. Answering moves new/confused cards to practicing.
    practice: [
      { id: 'q-line', cardId: 'c1', anchors: ['p4', 'p-l14'], type: 'mc',
        q: 'On a straight demand line, the price can rise by $1 near the bottom, from $2 to $3, or near the top, from $8 to $9. Where is the percentage change in price larger?',
        options: ['Near the bottom', 'Near the top', 'It is the same in both places', 'It cannot be known without the slope'], answer: 0,
        why: 'The same $1 is a large part of a low price and a small part of a high price. Elasticity divides by this percentage, which is one reason why demand is less elastic near the bottom.' },
      { id: 'q-size', cardId: 'c2', anchors: ['p1', 'p2'], type: 'mc',
        q: 'A price rises by 5% and quantity demanded falls by 15%. What is the absolute value of the elasticity, and what kind of demand is this?',
        options: ['0.33, inelastic', '3, inelastic', '3, elastic', '10, elastic'], answer: 2,
        why: '15% ÷ 5% = 3. The value is greater than 1, so quantity responds more than proportionally to price and demand is elastic.' },
      { id: 'q-mid', cardId: 'c3', anchors: ['p3'], type: 'mc',
        q: 'A price rises from $8 to $12 and quantity falls from 110 to 90. Using the midpoint method, what is the percentage change in price?',
        options: ['33%', '40%', '50%', '20%'], answer: 1,
        why: 'ΔP = 4 and the average price is 10, so 4 ÷ 10 = 40%. Dividing by the starting price would give 50%.' },
      { id: 'q-tr', cardId: 'c4', anchors: ['p6'], type: 'mc',
        q: 'Demand for a good is inelastic. The seller raises the price. What happens to total revenue?',
        options: ['It rises', 'It falls', 'It stays the same', 'It depends only on the slope'], answer: 0,
        why: 'With inelastic demand the fall in quantity is proportionally smaller than the rise in price, so price × quantity goes up.' },
      { id: 'q-se', cardId: 'c6', anchors: ['p-st4', 'p-st5'], type: 'mc',
        q: 'A sample of 100 values has a standard deviation of 20. What is the standard error of the mean?',
        options: ['20', '0.2', '2', '200'], answer: 2,
        why: '20 / √100 = 20 / 10 = 2. The standard deviation of 20 describes single values; the standard error of 2 describes the sample mean.' },
      { id: 'q-n', cardId: 'c7', anchors: ['p-st2', 'p-st4'], type: 'mc',
        q: 'The sample size goes from 50 to 200 and the standard deviation stays the same. What happens to the standard error?',
        options: ['It stays the same', 'It doubles', 'It falls to a quarter', 'It falls to a half'], answer: 3,
        why: 'The sample is 4 times as large and √4 = 2, so the standard error is divided by 2, not by 4.' },
      { id: 'q-cross', cardId: 'c8', anchors: ['p-l24'], type: 'mc',
        q: 'Printers become cheaper and sales of ink rise. What does this suggest about printers and ink?',
        options: ['They are substitutes', 'They are complements', 'They are unrelated', 'Demand for ink is elastic'], answer: 1,
        why: 'The price of printers and the quantity of ink move in opposite directions, so the cross elasticity is negative and the goods are complements.' },
      { id: 'q-long', cardId: 'c9', anchors: ['p-l21', 'p5'], type: 'mc',
        q: 'The price of gasoline rises by 10% and stays there. Using the numbers in your lecture slides, about how much does quantity fall after five years?',
        options: ['1% to 3%', '6% to 8%', '10%', '60% to 80%'], answer: 1,
        why: 'After five years elasticity is about 0.6 to 0.8, and 10% × 0.6 to 0.8 gives 6% to 8%. In the first year the fall is only about 1% to 3%.' },
      { id: 'q-ci', cardId: 'c10', anchors: ['p-ci8', 'p-ci12'], type: 'mc',
        q: 'A 95% confidence interval for mean study time is 13 to 17 hours. What does the 95% describe?',
        options: ['The share of students who study 13 to 17 hours', 'The share of sample values inside the interval', 'The chance that the next sample mean is exactly 15', 'How often intervals built this way contain the population mean'], answer: 3,
        why: 'The confidence level describes the method over many samples. It says nothing about single students, and one finished interval either contains the population mean or does not.' },
    ],

    // Prepared model output, keyed by task. Nothing here calls a model.
    ai: {
      model: 'Small model, sample output',
      // Which help ladder, key points and follow-up a passage uses when it becomes a card.
      ladderByPassage: {
        p1: 'measure', p2: 'measure', p3: 'midpoint', p4: 'line', p5: 'factors', p6: 'revenue', p7: 'tax',
        'p-l4': 'measure', 'p-l9': 'midpoint', 'p-l14': 'line', 'p-l18': 'revenue', 'p-l21': 'time', 'p-l24': 'cross',
        'p-ps1': 'midpoint', 'p-ps2': 'cross', 'p-ps3': 'tax', 'p-n1': 'line', 'p-n2': 'time',
        'p-st1': 'sampdist', 'p-st2': 'sampling', 'p-st3': 'midpoint', 'p-st4': 'stderr', 'p-st5': 'stderr', 'p-st6': 'clt',
        'p-ci5': 'interval', 'p-ci8': 'confidence', 'p-ci12': 'interval', 'p-ci17': 'interval',
        'p-w1': 'paraphrase', 'p-w2': 'paraphrase', 'p-w3': 'citing', 'p-w4': 'citing',
      },
      followUps: FOLLOW_UPS,
      keyPoints: KEY_POINTS,
      // Four levels per idea. Level 1 gives no answer, level 2 only points to the student's own
      // passages, level 3 gives one step, level 4 is complete and cites its sources.
      ladder: {
        measure: [
          { level: 'Hint', text: 'Elasticity is a ratio. Ask which two percentages it compares, and which one goes on top.' },
          { level: 'Pointer', text: 'Two passages in your chapter answer this.', anchors: ['p1', 'p2'] },
          { level: 'One step', text: 'Divide the percentage change in quantity demanded by the percentage change in price, ignore the minus sign, and compare the result with 1.' },
          { level: 'Full explanation', text: 'Suppose the price rises by 10%. If quantity falls by 20%, the elasticity is 2 and demand is elastic. If quantity falls by 5%, it is 0.5 and demand is inelastic. If quantity also falls by 10%, it is exactly 1, which is unit elastic.', anchors: ['p1', 'p2'] },
        ],
        midpoint: [
          { level: 'Hint', text: 'A percentage needs a value to divide by. Ask which value you divide by when the price goes up, and which one when it comes back down.' },
          { level: 'Pointer', text: 'Your chapter and your statistics notes both cover this.', anchors: ['p3', 'p-st3'] },
          { level: 'One step', text: 'Going from 40 to 60 is +50% of 40, but going from 60 to 40 is −33% of 60. The midpoint method divides both by 50.' },
          { level: 'Full explanation', text: 'A simple percentage depends on the base, so a rise and a fall between the same two values give different answers. The midpoint method divides each change by the average of the two values, which makes the result the same in both directions.', anchors: ['p3', 'p-st3'] },
        ],
        line: [
          { level: 'Hint', text: 'Elasticity compares percentage changes, not unit changes. Ask what happens to a percentage when the number you divide by is small.' },
          { level: 'Pointer', text: 'Two of your own passages answer this directly.', anchors: ['p4', 'p-st3'] },
          { level: 'One step', text: 'Near the top of the line, Q is small. A drop of one unit in Q is therefore a large percentage change in Q, while the same price step is a small percentage of a high P.' },
          { level: 'Full explanation', text: 'Slope is ΔP/ΔQ in units, which is the same everywhere on a straight line. Elasticity is (ΔQ/Q)/(ΔP/P), which also depends on where you are: the ratio P/Q falls as you move down the line. High P and low Q give |E| > 1; low P and high Q give |E| < 1; the midpoint gives exactly 1.', anchors: ['p4', 'p-l14'] },
        ],
        revenue: [
          { level: 'Hint', text: 'Total revenue is P × Q. Ask which of the two changes by the larger percentage.' },
          { level: 'Pointer', text: 'One passage in your chapter answers this.', anchors: ['p6'] },
          { level: 'One step', text: 'Inelastic means quantity falls by a smaller percentage than price rises.' },
          { level: 'Full explanation', text: 'If price rises 10% and quantity falls only 4%, P × Q rises by about 5.6%. So with inelastic demand a price rise increases total revenue.', anchors: ['p6'] },
        ],
        factors: [
          { level: 'Hint', text: 'Imagine that the price of one brand goes up. What can a buyer do other than pay more?' },
          { level: 'Pointer', text: 'One passage in your chapter answers this.', anchors: ['p5'] },
          { level: 'One step', text: 'The easier it is to switch to something similar, the more quantity falls when the price rises.' },
          { level: 'Full explanation', text: 'Close substitutes make demand elastic, because buyers can leave when the price rises. Necessities such as insulin have few substitutes, so demand is inelastic. Time matters too: buyers who have longer to adjust find more alternatives, and demand becomes more elastic.', anchors: ['p5'] },
        ],
        time: [
          { level: 'Hint', text: 'Think about what a driver can change this week, and what the same driver can change within five years.' },
          { level: 'Pointer', text: 'Your chapter and your lecture slides both cover this.', anchors: ['p5', 'p-l21'] },
          { level: 'One step', text: 'List the ways to use less fuel. Most of them, such as a smaller car or a home closer to work, take time.' },
          { level: 'Full explanation', text: 'Right after a price rise buyers still own the same car and live in the same place, so quantity falls only a little. Over the years they replace cars, change habits and find substitutes, so quantity falls further. For gasoline, elasticity is about 0.1 to 0.3 in the first year and about 0.6 to 0.8 after five years.', anchors: ['p5', 'p-l21'] },
        ],
        tax: [
          { level: 'Hint', text: 'Tax revenue is the tax per pack times the number of packs sold. Ask how each of the two changes in the first year, and how each changes later.' },
          { level: 'Pointer', text: 'Your chapter and your lecture slides both cover this.', anchors: ['p7', 'p-l21'] },
          { level: 'One step', text: 'In the first year the number of packs falls only a little, so the higher tax per pack decides the result.' },
          { level: 'Full explanation', text: 'At first demand is inelastic, so the higher tax per pack outweighs the small fall in sales and revenue rises. Over several years fewer young people start smoking and sales fall further. Revenue can still be higher than before the tax rise, but the gain is smaller than in the first year.', anchors: ['p7', 'p-l21'] },
        ],
        cross: [
          { level: 'Hint', text: 'Here the price of one good changes and you watch the quantity of another. Ask what buyers do with the second good.' },
          { level: 'Pointer', text: 'One of your lecture slides answers this.', anchors: ['p-l24'] },
          { level: 'One step', text: 'Divide the percentage change in quantity of the first good by the percentage change in price of the second, and keep the sign.' },
          { level: 'Full explanation', text: 'If butter becomes 10% more expensive and sales of margarine rise by 5%, the cross elasticity is 0.5. It is positive, so the goods are substitutes. If printers become 10% more expensive and sales of ink fall by 8%, it is −0.8, and the goods are complements. A value near zero means the goods are unrelated.', anchors: ['p-l24'] },
        ],
        sampdist: [
          { level: 'Hint', text: 'Ask what one point in the picture stands for: one person, or the mean of one whole sample?' },
          { level: 'Pointer', text: 'One passage in your statistics chapter answers this.', anchors: ['p-st1'] },
          { level: 'One step', text: 'Draw a sample and write down its mean. Do the same with a second sample, then a third. The list of means is what the distribution shows.' },
          { level: 'Full explanation', text: 'A sampling distribution is the distribution of a statistic over all possible samples of the same size. For the mean, it shows how much sample means vary, and its average is the population mean. In practice you have one sample, and the standard error estimates how much its mean could have differed.', anchors: ['p-st1', 'p-st4'] },
        ],
        sampling: [
          { level: 'Hint', text: 'Compare the mean of 5 values with the mean of 500 values. Which one changes more when a single value is extreme?' },
          { level: 'Pointer', text: 'Two passages in your statistics chapter answer this.', anchors: ['p-st2', 'p-st4'] },
          { level: 'One step', text: 'In a larger sample, high and low values cancel out more completely, so each sample mean stays closer to the population mean.' },
          { level: 'Full explanation', text: 'In a large sample each extreme value has little weight, and high and low values tend to cancel out. Sample means therefore vary less from one sample to the next. The standard error, s / √n, measures this spread, so a sample four times as large gives half the spread.', anchors: ['p-st2', 'p-st4'] },
        ],
        clt: [
          { level: 'Hint', text: 'The theorem is about the means of many samples, not about the shape of the data itself.' },
          { level: 'Pointer', text: 'One passage in your statistics chapter answers this.', anchors: ['p-st6'] },
          { level: 'One step', text: 'Keep the population fixed and let n increase. Ask what shape the sample means take, even when the population is skewed.' },
          { level: 'Full explanation', text: 'When random samples are large enough, their means follow a distribution close to normal, whatever the shape of the population, provided its variance is finite. The more skewed the population is, the larger n has to be. This is why intervals based on the normal distribution can be used for data that are not normal.', anchors: ['p-st6', 'p-ci5'] },
        ],
        stderr: [
          { level: 'Hint', text: 'Ask what varies in each case: the values inside one sample, or the mean from one sample to the next?' },
          { level: 'Pointer', text: 'Two passages in your statistics chapter answer this.', anchors: ['p-st4', 'p-st5'] },
          { level: 'One step', text: 'Take the standard deviation and divide it by √n. With 64 students, that means dividing by 8.' },
          { level: 'Full explanation', text: 'The standard deviation describes how much single values differ, and collecting more data does not make it shrink. The standard error describes how far the sample mean is likely to be from the population mean, and it is estimated as s / √n. With a standard deviation of 8 hours, the standard error is 1 hour for 64 students and 0.5 hours for 256.', anchors: ['p-st4', 'p-st5'] },
        ],
        confidence: [
          { level: 'Hint', text: 'Ask what each of them describes: the one sample you have, or the method when it is used on many samples?' },
          { level: 'Pointer', text: 'Two of your lecture slides answer this.', anchors: ['p-ci8', 'p-ci5'] },
          { level: 'One step', text: 'Imagine 100 samples and one interval from each. Count how many of the 100 intervals contain the population mean.' },
          { level: 'Full explanation', text: 'A confidence interval is the range you calculate from one sample, for example 13 to 17 hours. The confidence level, for example 95%, says how often intervals built this way contain the population mean over many samples. It is not the probability that the population mean lies inside the one interval you have.', anchors: ['p-ci8', 'p-ci12'] },
        ],
        interval: [
          { level: 'Hint', text: 'Start at the sample mean and ask how far the interval reaches on each side.' },
          { level: 'Pointer', text: 'Two of your lecture slides answer this.', anchors: ['p-ci5', 'p-ci17'] },
          { level: 'One step', text: 'Multiply the standard error by the critical value. For 95% confidence and a large sample, the critical value is 1.96.' },
          { level: 'Full explanation', text: 'The interval is the point estimate ± critical value × standard error. With a mean of 15 hours and a standard error of 1 hour, the 95% interval is about 13.0 to 17.0 hours. A higher confidence level raises the critical value and widens the interval; a larger sample lowers the standard error and narrows it.', anchors: ['p-ci5', 'p-ci12'] },
        ],
        paraphrase: [
          { level: 'Hint', text: 'Compare the order of the ideas and the shape of the sentence, not only the words.' },
          { level: 'Pointer', text: 'Two passages in your writing guide answer this.', anchors: ['p-w1', 'p-w2'] },
          { level: 'One step', text: 'Close the source, write the idea in one sentence from memory, and then check it against the original.' },
          { level: 'Full explanation', text: 'A paraphrase keeps the meaning and changes both the words and the sentence structure. If you only swap words, the sentence still belongs to the author, and that is patchwriting. Write from memory, check that the meaning is the same, and cite the source.', anchors: ['p-w1', 'p-w2'] },
        ],
        citing: [
          { level: 'Hint', text: 'Ask where the idea came from, not who chose the words.' },
          { level: 'Pointer', text: 'Two passages in your writing guide answer this.', anchors: ['p-w3', 'p-w4'] },
          { level: 'One step', text: 'Mark each sentence of your paragraph as “mine” or “from a source”. Every sentence marked “from a source” needs a citation.' },
          { level: 'Full explanation', text: 'Cite every idea, figure or argument that came from someone else, also when you put it in your own words. Common knowledge needs no citation. Place the citation beside the claim it supports, and use a signal phrase to show where the source begins.', anchors: ['p-w3', 'p-w4'] },
        ],
      },
      // Fills the teach-back field; it covers two of the three key points on purpose.
      teachback: {
        c2: {
          sample: 'It tells you how much people change how much they buy when the price changes. You divide the percent change in quantity by the percent change in price. If it is bigger than one, people react a lot, so demand is elastic, like bottled water brands.',
          anchors: ['p1', 'p2'],
        },
      },
      // Words and phrases of the sample passages, as they appear there, in lower case.
      translateWord: {
        // Elasticity and demand
        'price elasticity of demand': { translation: '需求价格弹性', pos: 'n.' },
        elasticity: { translation: '弹性', pos: 'n.' },
        demand: { translation: '需求', pos: 'n.' },
        'quantity demanded': { translation: '需求量', pos: 'n.' },
        quantity: { translation: '数量', pos: 'n.' },
        price: { translation: '价格', pos: 'n.' },
        good: { translation: '商品', pos: 'n.' },
        goods: { translation: '商品', pos: 'n.' },
        measures: { translation: '衡量', pos: 'v.' },
        strongly: { translation: '强烈地', pos: 'adv.' },
        responds: { translation: '作出反应', pos: 'v.' },
        calculated: { translation: '计算得出', pos: 'v.' },
        'percentage change': { translation: '变动的百分比', pos: 'n.' },
        percentage: { translation: '百分比', pos: 'n.' },
        'divided by': { translation: '除以', pos: 'v.' },
        'opposite directions': { translation: '相反方向', pos: 'n.' },
        negative: { translation: '负的', pos: 'adj.' },
        economists: { translation: '经济学家', pos: 'n.' },
        'absolute value': { translation: '绝对值', pos: 'n.' },
        elastic: { translation: '富有弹性', pos: 'adj.' },
        inelastic: { translation: '缺乏弹性', pos: 'adj.' },
        'unit elastic': { translation: '单位弹性', pos: 'adj.' },
        proportionally: { translation: '成比例地', pos: 'adv.' },
        'total spending': { translation: '总支出', pos: 'n.' },
        unchanged: { translation: '不变的', pos: 'adj.' },
        'midpoint method': { translation: '中点法', pos: 'n.' },
        midpoint: { translation: '中点', pos: 'n.' },
        average: { translation: '平均数', pos: 'n.' },
        direction: { translation: '方向', pos: 'n.' },
        range: { translation: '区间；范围', pos: 'n.' },
        'straight-line': { translation: '直线型的', pos: 'adj.' },
        linear: { translation: '线性的', pos: 'adj.' },
        'demand curve': { translation: '需求曲线', pos: 'n.' },
        slope: { translation: '斜率', pos: 'n.' },
        constant: { translation: '不变的', pos: 'adj.' },
        factors: { translation: '因素', pos: 'n.' },
        'close substitutes': { translation: '相近替代品', pos: 'n.' },
        substitutes: { translation: '替代品', pos: 'n.' },
        substitute: { translation: '替代品', pos: 'n.' },
        complements: { translation: '互补品', pos: 'n.' },
        complement: { translation: '互补品', pos: 'n.' },
        brand: { translation: '品牌', pos: 'n.' },
        necessities: { translation: '必需品', pos: 'n.' },
        insulin: { translation: '胰岛素', pos: 'n.' },
        'tend to': { translation: '往往', pos: 'v.' },
        'time horizon': { translation: '时间跨度', pos: 'n.' },
        lengthens: { translation: '延长', pos: 'v.' },
        adjust: { translation: '调整', pos: 'v.' },
        'total revenue': { translation: '总收益', pos: 'n.' },
        'tax revenue': { translation: '税收', pos: 'n.' },
        revenue: { translation: '收益；收入', pos: 'n.' },
        'revenue gain': { translation: '税收的增幅', pos: 'n.' },
        'price increase': { translation: '提价', pos: 'n.' },
        policy: { translation: '政策', pos: 'n.' },
        tax: { translation: '税', pos: 'n.' },
        smokers: { translation: '吸烟者', pos: 'n.' },
        weakly: { translation: '微弱地', pos: 'adv.' },
        'short run': { translation: '短期', pos: 'n.' },
        'short-run': { translation: '短期的', pos: 'adj.' },
        'long-run': { translation: '长期的', pos: 'adj.' },
        shrinks: { translation: '缩小', pos: 'v.' },
        gasoline: { translation: '汽油', pos: 'n.' },
        'cross elasticity': { translation: '需求交叉弹性', pos: 'n.' },
        'cross elasticities': { translation: '需求交叉弹性', pos: 'n.' },
        unrelated: { translation: '不相关的', pos: 'adj.' },
        margarine: { translation: '人造黄油', pos: 'n.' },
        // Statistics
        statistic: { translation: '统计量', pos: 'n.' },
        'sample mean': { translation: '样本均值', pos: 'n.' },
        'random sample': { translation: '随机样本', pos: 'n.' },
        'sampling distribution': { translation: '抽样分布', pos: 'n.' },
        'population mean': { translation: '总体均值', pos: 'n.' },
        population: { translation: '总体', pos: 'n.' },
        sample: { translation: '样本', pos: 'n.' },
        'sample size': { translation: '样本容量', pos: 'n.' },
        'unbiased estimator': { translation: '无偏估计量', pos: 'n.' },
        narrower: { translation: '更窄的', pos: 'adj.' },
        'cancel out': { translation: '相互抵消', pos: 'v.' },
        spread: { translation: '离散程度', pos: 'n.' },
        'square root': { translation: '平方根', pos: 'n.' },
        halve: { translation: '减半', pos: 'v.' },
        observations: { translation: '观测值', pos: 'n.' },
        base: { translation: '基数', pos: 'n.' },
        symmetric: { translation: '对称的', pos: 'adj.' },
        'standard deviation': { translation: '标准差', pos: 'n.' },
        'standard error': { translation: '标准误', pos: 'n.' },
        estimated: { translation: '估计', pos: 'v.' },
        'central limit theorem': { translation: '中心极限定理', pos: 'n.' },
        provided: { translation: '只要', pos: 'conj.' },
        variance: { translation: '方差', pos: 'n.' },
        finite: { translation: '有限的', pos: 'adj.' },
        approaches: { translation: '趋近于', pos: 'v.' },
        'normal distribution': { translation: '正态分布', pos: 'n.' },
        skewed: { translation: '偏态的', pos: 'adj.' },
        'point estimate': { translation: '点估计', pos: 'n.' },
        'confidence interval': { translation: '置信区间', pos: 'n.' },
        'confidence level': { translation: '置信水平', pos: 'n.' },
        'margin of error': { translation: '误差幅度', pos: 'n.' },
        'critical value': { translation: '临界值', pos: 'n.' },
        interval: { translation: '区间', pos: 'n.' },
        'in proportion to': { translation: '与……成比例', pos: 'prep.' },
        // Academic writing
        paraphrase: { translation: '转述', pos: 'n.; v.' },
        restates: { translation: '重新表述', pos: 'v.' },
        'sentence structure': { translation: '句子结构', pos: 'n.' },
        patchwriting: { translation: '拼凑式改写', pos: 'n.' },
        plagiarism: { translation: '抄袭', pos: 'n.' },
        instructors: { translation: '任课教师', pos: 'n.' },
        'from memory': { translation: '凭记忆', pos: 'adv.' },
        distinctive: { translation: '独特的', pos: 'adj.' },
        cite: { translation: '引用；注明出处', pos: 'v.' },
        cited: { translation: '已注明出处', pos: 'v.' },
        citation: { translation: '引用标注', pos: 'n.' },
        quote: { translation: '直接引用', pos: 'v.' },
        summary: { translation: '概括', pos: 'n.' },
        argument: { translation: '论点', pos: 'n.' },
        figure: { translation: '数据', pos: 'n.' },
        'signal phrase': { translation: '引述短语', pos: 'n.' },
        claim: { translation: '论点', pos: 'n.' },
        supports: { translation: '支持', pos: 'v.' },
        'rest on': { translation: '以……为依据', pos: 'v.' },
      },
      explain: {
        p1: 'Elasticity compares two percentages, so it shows how strong the reaction is whatever the price or the unit of the good. The sign is negative because people buy less when the price rises, so usually only the size of the number is reported.',
        p2: 'The number 1 is the dividing line because it means that quantity and price change by the same percentage. Above 1 the change in quantity is stronger, so a price rise reduces spending; below 1 the change in price is stronger, so a price rise increases spending.',
        p3: 'From $40 to $60 is a rise of 50%, but from $60 to $40 is a fall of 33%, although the gap is the same $20. Dividing both by the average, $50, gives 40% in each direction, and quantity is treated in the same way.',
        p4: 'The passage contrasts two measures. Slope counts units: how many dollars per ticket. Elasticity counts percentages, so the same unit step means more where the starting quantity is small.',
        p5: 'Demand is elastic when buyers have something else to choose, and inelastic when they do not. More time has a similar effect to more substitutes, because buyers can use it to find alternatives.',
        p6: 'A price rise does two things at once: each unit earns more, but fewer units are sold. Elasticity tells you which effect is larger, and therefore which way total revenue moves.',
        p7: 'The tax makes each pack more expensive, and because smokers cut back only a little at first, the government collects more. After some years fewer people take up smoking, so the tax is paid on fewer packs and the extra revenue becomes smaller.',
        'p-l4': 'A percentage has no unit, so the result is the same whether you count cups, kilograms or tons. This is why elasticity can compare very different goods, while the slope of a demand curve cannot.',
        'p-l9': 'Both changes are divided by an average, so price and quantity each move by 40%. Equal percentages mean unit elastic demand, which is why 4 × 120 and 6 × 80 give the same revenue.',
        'p-l14': 'The slide splits the line at its midpoint, where the percentage changes in price and quantity are equal. Above it the price is high and the quantity is low, so one step in quantity is a large percentage; below it the opposite is true.',
        'p-l18': 'Each line compares two percentages, the rise in price and the fall in quantity, and the larger one decides the result. At the midpoint they are equal, so moving the price in either direction makes total revenue smaller.',
        'p-l21': 'An elasticity of 0.2 means that a 10% price rise cuts gasoline use by about 2% in the first year. After five years people have had time to change cars, routes or homes, so the same price rise cuts use by about 6% to 8%.',
        'p-l24': 'The formula puts the quantity of one good over the price of another, so its sign shows how the two goods are connected. If margarine sells better when butter becomes more expensive, people are replacing one with the other, and the result is positive.',
        'p-ps1': 'The problem gives two prices and two quantities, so each change has to be divided by its own average. One division is then left: the percentage change in quantity over the percentage change in price.',
        'p-ps2': 'Only the price of tea changes, so its 10% is the bottom number in both answers. The sign of each result, not its size, tells you whether the good is a substitute or a complement.',
        'p-ps3': 'The question asks about two points in time, so your answer needs an elasticity for each of them. What connects them is adjustment: the longer people have, the more of them quit or never start, and the further quantity falls.',
        'p-n1': 'Your note compares the same $1 cut at two price levels and finds two very different percentages. The slope counts only dollars and units, so it cannot show this difference.',
        'p-n2': 'Your note gives the reason for the difference: in the short run people keep the car and the home they already have. Your chapter answers the open question on p. 115: cigarettes follow the same pattern, because over several years fewer young people start smoking.',
        'p-st1': 'Imagine a chart in which each point is the mean of one whole sample, not one person. These means scatter around the population mean, so the sample mean is neither too high nor too low on average.',
        'p-st2': 'One extreme value moves the mean of 5 numbers a lot but barely moves the mean of 500. Because of the square root, precision is expensive: half the spread needs four times the data.',
        'p-st3': 'The same change looks larger when you divide it by a small number and smaller when you divide it by a large one. Using the average as the base removes this difference between a rise and a fall.',
        'p-st4': 'The two terms answer different questions: how much do the people in the sample differ, and how far could their average be from the true one? Dividing the first by √n gives the second.',
        'p-st5': 'Asking more students does not make them more alike, so the standard deviation stays near 8 hours. It does make their average more reliable, so the standard error falls from 1 hour to 0.5 hours.',
        'p-st6': 'The theorem is about averages, not about the data itself: incomes can be strongly skewed while the means of many samples still form a bell shape. This is why methods based on the normal distribution work for so many kinds of data.',
        'p-ci5': 'A single number does not show how uncertain it is, so the interval adds a margin on both sides. The margin grows when the standard error is larger or when you ask for more confidence.',
        'p-ci8': 'The 95% tells you how often the method works, like a net that catches the fish in 95 of 100 throws. After one throw the fish is either in the net or not, and in the same way one finished interval either contains the mean or does not.',
        'p-ci12': 'Both intervals have 15 hours in the middle because the data are the same; only the critical value changes, from 1.96 to 2.58. The price of more confidence is a wider, less precise range.',
        'p-ci17': 'Each line changes one part of the margin of error: the critical value, the standard deviation or the sample size. The level is chosen in advance so that the result cannot influence the choice.',
        'p-w1': 'The test is the structure as well as the words: if your sentence follows the original step by step, it is still the author’s sentence. A citation shows where the idea came from, but it does not make copied wording your own.',
        'p-w2': 'When you cannot see the original, you have to write from understanding, so your sentence takes its own shape. Comparing the two versions afterwards finds two different mistakes: a changed meaning and a copied phrase.',
        'p-w3': 'The rule depends on where the idea came from, not on how you present it, so using your own words does not remove the need to cite. Common knowledge is the exception, because no single author is its source.',
        'p-w4': 'For every sentence the reader should be able to tell who is speaking. The signal phrase marks where the source begins, and the citation beside the claim shows how far it reaches.',
      },
      // Where an explanation also rests on other passages: all of them, its own first.
      explainFrom: { 'p-n2': ['p-n2', 'p7'] },
      // [part of the passage as printed, what that part does]
      breakdown: {
        p1: [
          ['Price elasticity of demand measures', 'names the term to be defined'],
          ['how strongly the quantity demanded of a good responds', 'what is measured: the size of the reaction'],
          ['to a change in its price.', 'what causes the reaction'],
        ],
        p2: [
          ['When the absolute value is greater than 1,', 'condition: the size of the number, without its sign'],
          ['demand is elastic:', 'the name for this case'],
          ['quantity responds more than proportionally to price.', 'what the name means'],
        ],
        p3: [
          ['To avoid getting a different answer depending on the direction of the change,', 'purpose: the problem to be solved'],
          ['the midpoint method divides each change', 'main statement: what the method does'],
          ['by the average of the starting and ending values.', 'the number to divide by'],
        ],
        p4: [
          ['Along a straight-line demand curve', 'where: a linear demand curve'],
          ['the slope is constant,', 'claim 1: ΔP/ΔQ never changes'],
          ['but elasticity is not.', 'claim 2: the contrast the sentence is about'],
        ],
        p5: [
          ['Demand also becomes more elastic', 'main statement: the reaction becomes stronger'],
          ['as the time horizon lengthens,', 'when: as buyers have more time'],
          ['because buyers find more ways to adjust.', 'reason'],
        ],
        p6: [
          ['If demand is inelastic,', 'condition: buyers react weakly'],
          ['a price increase raises total revenue,', 'result: price × quantity goes up'],
          ['because the fall in quantity is proportionally smaller than the rise in price.', 'reason: compares two percentages'],
        ],
        p7: [
          ['Because smokers respond only weakly to price in the short run,', 'reason: demand is inelastic at first'],
          ['a higher tax raises revenue at first;', 'first result: more tax revenue'],
          ['over several years, as fewer young people start smoking,', 'what changes with time'],
          ['quantity falls further and the revenue gain shrinks.', 'second result: the increase becomes smaller'],
        ],
        'p-st1': [
          ['If we drew every possible random sample of size n from the same population and recorded each mean,', 'condition: a procedure to imagine, not one to carry out'],
          ['those means would form', 'the result of that procedure'],
          ['the sampling distribution of the mean.', 'the term being defined'],
        ],
        'p-st2': [
          ['The spread shrinks with the square root of n,', 'main statement: how fast the spread falls'],
          ['not with n itself:', 'rules out a common mistake'],
          ['to halve it, you need four times as many observations.', 'example: four times the data, half the spread'],
        ],
        'p-st4': [
          ['The standard error describes', 'names the term to be defined'],
          ['how far the sample mean is likely to lie', 'what is measured: a possible distance'],
          ['from the population mean.', 'the point it is measured from'],
        ],
        'p-ci8': [
          ['If we repeated the sampling many times,', 'condition: a repetition to imagine'],
          ['about 95% of the intervals built this way', 'what is counted: intervals, not students or means'],
          ['would contain the population mean.', 'what those intervals have in common'],
        ],
        'p-w1': [
          ['Changing a few words while keeping the original sentence', 'the action being described'],
          ['is called patchwriting,', 'the name for this action'],
          ['and many instructors treat it as plagiarism', 'the consequence'],
          ['even when the source is cited.', 'a citation does not change the consequence'],
        ],
        'p-w4': [
          ['Put the citation beside the claim it supports,', 'the instruction'],
          ['not at the end of a long paragraph,', 'what to avoid'],
          ['so that the reader can see which sentences rest on the source and which are your own.', 'purpose: keeps the source and your own ideas apart'],
        ],
      },
      asks: ASKS,
      ask: ASKS[0],
      calc: {
        p3: {
          expression: 'E = (ΔQ / Q̄) ÷ (ΔP / P̄)',
          vars: [['P₁', 40], ['P₂', 60], ['Q₁', 1200], ['Q₂', 900]],
        },
        'p-l9': {
          expression: 'E = (ΔQ / Q̄) ÷ (ΔP / P̄)',
          vars: [['P₁', 4], ['P₂', 6], ['Q₁', 120], ['Q₂', 80]],
        },
      },
      // Other sources first, because the student already sees the rest of this one.
      related: {
        p1: ['p-l4', 'p-n1'],
        p2: ['p-l18', 'p-l14'],
        p3: ['p-st3', 'p-l9', 'p-ps1'],
        p4: ['p-l14', 'p-st3', 'p-n1'],
        p5: ['p-l21', 'p-l24', 'p-n2'],
        p6: ['p-l18', 'p7'],
        p7: ['p-l21', 'p-ps3', 'p-n2'],
        'p-l4': ['p1', 'p-n1'],
        'p-l9': ['p3', 'p-ps1', 'p-st3'],
        'p-l14': ['p4', 'p-n1'],
        'p-l18': ['p6', 'p2'],
        'p-l21': ['p5', 'p-n2', 'p7'],
        'p-l24': ['p5', 'p-ps2'],
        'p-ps1': ['p3', 'p-l9'],
        'p-ps2': ['p-l24', 'p5'],
        'p-ps3': ['p7', 'p-l21'],
        'p-n1': ['p4', 'p-l4', 'p-l14'],
        'p-n2': ['p-l21', 'p7', 'p5'],
        'p-st1': ['p-ci8', 'p-st6'],
        'p-st2': ['p-ci17', 'p-st4'],
        'p-st3': ['p3', 'p-l9'],
        'p-st4': ['p-ci5', 'p-st5'],
        'p-st5': ['p-ci12', 'p-st2'],
        'p-st6': ['p-ci5', 'p-st1'],
        'p-ci5': ['p-st4', 'p-ci12'],
        'p-ci8': ['p-st1'],
        'p-ci12': ['p-st5', 'p-ci5'],
        'p-ci17': ['p-st2', 'p-st4'],
        'p-w1': ['p-w3', 'p-w2'],
        'p-w2': ['p-w1'],
        'p-w3': ['p-w4', 'p-w1'],
        'p-w4': ['p-w3'],
      },
    },

    projects: [
      {
        id: 'pr1', courseId: 'econ', name: REGIONS.sg.project.name,
        due: REGIONS.sg.project.due,
        members: [
          { id: 'me', name: 'You' },
          { id: 'm2', name: 'Lin Xiao' },
          { id: 'm3', name: 'Zhou Zihan' },
          { id: 'm4', name: 'Chen Yu' },
        ],
        // Draft sentences and section names are the group's own writing and stay in English.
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
          { id: 'q1', text: 'Find a local estimate of cigarette demand elasticity', owner: 'm3', status: 'open' },
          { id: 'q2', text: 'Check whether slide 21 numbers are for gasoline only', owner: 'me', status: 'checking' },
          { id: 'q3', text: 'Agree on the revenue time frame (1 year or 5 years)', owner: 'm2', status: 'resolved', evidence: ['p7'] },
        ],
        tasks: TASKS, activity: ACTIVITY,
      },
    ],

    adding: { text: '' }, // pasted text that is not in the library yet
    // The daily reading: the articles the student likes or saved, by article id, with the day.
    feed: { likes: {}, saves: {} },
    sessions: [],
    // Focus: the sessions that were finished, the rhythm, and what was asked in the conversation.
    focus: [
      { id: 'f1', date: '2026-12-14', at: '20:10', minutes: 50, mode: 'work', courseId: 'econ', picks: 0, whole: true },
      { id: 'f2', date: '2026-12-15', at: '09:30', minutes: 25, mode: 'work', courseId: 'econ', picks: 0, whole: true },
      { id: 'f3', date: '2026-12-15', at: '21:05', minutes: 40, mode: 'away', courseId: '', picks: 1, whole: true },
      { id: 'f4', date: '2026-12-16', at: '16:20', minutes: 25, mode: 'work', courseId: 'stat', picks: 0, whole: true },
      { id: 'f5', date: '2026-12-17', at: '08:15', minutes: 25, mode: 'work', courseId: 'stat', picks: 0, whole: true },
      { id: 'f6', date: '2026-12-17', at: '08:45', minutes: 15, mode: 'work', courseId: 'econ', picks: 0, whole: false },
    ],
    focusSet: { work: 25, rest: 5, long: 15, rounds: 4, sound: true },
    chat: [],
    // Today's help and answers for each card.
    help: {}, review: {},
    taskNotes: {}, // a comment on a task that is not sent yet, by task and member
    reviewedOn: {}, // card id: the last day its review was completed (tasks.js, output)
  };
})();
