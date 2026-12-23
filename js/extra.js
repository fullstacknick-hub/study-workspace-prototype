/*
 * Content for the demonstration that js/data.js does not have: a file to add, a new version of a lecture, a comparison,
 * a derivation, a figure, a printed page, a discussion and a project file from another member. All of it was written for
 * this demo. Where the app would ask a model, what stands here takes the place of the answer, and the page says "AI".
 * Pairs are [English, Chinese].
 */
(function () {
  const L = (en, zh) => { Content.ZH[en] = zh; return en; };
  const point = (en, zh, anchor, match, matchZh) => ({ text: L(en, zh), anchor, match, matchZh });
  const { ai, practice } = M.D;

  // ---------- a lecture to add ----------
  const FILE = {
    name: 'Lecture 7 Who pays a tax.pdf', id: 's-l7', source: { type: 'slides', title: 'Lecture 7: Who pays a tax', pages: 14, firstPage: 1, lastPage: 1, language: 'en', progress: 0 },
    passages: [
      ['p-t3', 3, 'The tax wedge', '税收楔子', 'A tax on a good puts a wedge between the price buyers pay and the price sellers receive. The wedge is as large as the tax per unit, whoever hands the money to the government.', '对一种商品征税，会在买方支付的价格和卖方得到的价格之间打入一个楔子。楔子的大小等于每单位的税额，与由谁把税款交给政府无关。'],
      ['p-t7', 7, 'Who carries the tax', '谁承担税负', 'The side of the market that responds less to price carries more of the tax. If demand is inelastic and supply is elastic, buyers pay most of it.', '市场上对价格反应较小的一方承担更多的税。如果需求缺乏弹性而供给富有弹性，大部分税由买方承担。'],
      ['p-t11', 11, 'An example', '一个例子', 'A tax of $2 per pack raises the price buyers pay from $10.00 to $11.60, while sellers keep $9.60. Buyers carry $1.60 of the tax, or 80%, and sellers carry $0.40, or 20%.', '每包征税 2 美元后，买方支付的价格从 10.00 美元涨到 11.60 美元，卖方实得 9.60 美元。买方承担 1.60 美元，占 80%；卖方承担 0.40 美元，占 20%。'],
    ],
    terms: [['tax incidence', '税收归宿', 'How a tax is divided between buyers and sellers.', '税在买方和卖方之间的分担。', 'p-t7'], ['tax wedge', '税收楔子', 'The gap a tax puts between the price buyers pay and the price sellers receive.', '征税后买方支付的价格与卖方所得价格之间的差距。', 'p-t3']],
    cards: [[L('Who carries more of a tax, buyers or sellers, and what decides it?', '税更多由买方还是卖方承担？由什么决定？'), 'p-t7', 'incidence'], [L('A $2 tax raises the price from $10.00 to $11.60. What share do buyers carry, and how do you find it?', '每包征税 2 美元，价格从 10.00 美元涨到 11.60 美元。买方承担多大比例？怎么算？'), 'p-t11', 'share']],
  };
  FILE.terms.forEach((x) => L(x[2], x[3]));
  Object.assign(ai.ladderByPassage, { 'p-t3': 'incidence', 'p-t7': 'incidence', 'p-t11': 'share' });
  ai.keyPoints.incidence = [point('The side that responds less to price carries more of the tax', '对价格反应较小的一方承担更多的税', 'p-t7', [['less', 'inelastic', 'weak', 'not respond', 'little'], ['more', 'most', 'larger', 'bigger', 'carr', 'pay']], [['反应小', '反应较小', '缺乏弹性', '不敏感', '反应弱'], ['更多', '多', '大部分']]), point('It does not matter who hands the money to the government', '由谁把税款交给政府并不重要', 'p-t3', [['whoever', 'matter', 'regardless', 'no difference', 'who hands', 'who sends']], [['无关', '不重要', '没关系', '不影响', '不管', '不论']])];
  ai.keyPoints.share = [point('Buyers carry $1.60 of the $2, the rise in the price they pay', '2 美元里买方承担 1.60 美元，也就是他们多付的部分', 'p-t11', [['1.6']], [['1.6']]), point('That is 80% of the tax', '占税额的 80%', 'p-t11', [['80', 'four fifths', '0.8']], [['80', '0.8', '五分之四', '八成']])];
  ai.followUps.incidence = { q: L('Cigarette demand is inelastic in the short run. Who carries most of a new cigarette tax at first?', '短期内香烟需求缺乏弹性。新征的烟草税起初主要由谁承担？'), match: [['buyer', 'smoker', 'consumer']], matchZh: [['买', '吸烟', '消费者', '烟民']] };
  ai.followUps.share = { q: L('What would the shares be if the price rose to $11.00 instead?', '如果价格只涨到 11.00 美元，双方各承担多少？'), match: [['half', '50', 'equal', 'same', '1.00', '$1']], matchZh: [['一半', '50', '相同', '各 1', '各1', '平分', '一样']] };
  const ladder = (hint, step, full, at) => [{ level: 'Hint', text: L(...hint) }, { level: 'Pointer', text: L('Your new lecture covers this.', '你新加的讲义里讲到了。'), anchors: at }, { level: 'One step', text: L(...step) }, { level: 'Full explanation', text: L(...full), anchors: at }];
  ai.ladder.incidence = ladder(['Ask which side can walk away more easily when the price changes.', '想一想：价格变化时，哪一方更容易走开？'], ['Whoever cannot easily change what they do has to accept more of the price change.', '不容易改变行为的一方，只能接受更多的价格变动。'], ['The side that responds less to price carries more of the tax, because it keeps buying or selling although the price got worse. Who sends the money to the government does not matter.', '对价格反应较小的一方承担更多的税，因为价格变差了，它还是照样买或照样卖。由谁把钱交给政府并不重要。'], ['p-t7', 'p-t3']);
  ai.ladder.share = ladder(['Compare the price buyers pay now with the price before the tax.', '把买方现在付的价格和征税前的价格比一比。'], ['Buyers now pay $11.60 instead of $10.00. Work out that difference first.', '买方现在付 11.60 美元，以前付 10.00 美元。先算出这个差。'], ['Buyers pay $11.60 − $10.00 = $1.60 more. Out of a tax of $2.00 that is 1.60 ÷ 2.00 = 80%. Sellers carry the other 20%.', '买方多付 11.60 − 10.00 = 1.60 美元。税额是 2.00 美元，1.60 ÷ 2.00 = 80%。其余 20% 由卖方承担。'], ['p-t11']);
  Object.assign(ai.explain, { 'p-t3': L('A wedge is a gap. After the tax there are two prices for one pack: what the buyer pays and what the seller keeps. The tax is the difference between them.', '楔子就是一道缝。征税之后，同一包烟有两个价格：买方付的和卖方拿到的。两者之差就是税。'), 'p-t7': L('Both sides would like to avoid the tax. The side with fewer ways out ends up with more of it.', '双方都想躲开这笔税。退路更少的一方，最后承担得更多。'), 'p-t11': L('The price did not rise by the whole $2. Buyers pay $1.60 more and sellers receive $0.40 less, which together makes $2.', '价格没有涨满 2 美元。买方多付 1.60 美元，卖方少得 0.40 美元，加起来正好 2 美元。') });
  ai.related['p7'] = [...new Set([...(ai.related.p7 || []), 'p-t7'])]; ai.related['p-t7'] = ['p7', 'p5']; ai.related['p-t11'] = ['p-l9']; ai.related['p-t3'] = ['p7'];
  if (!practice.some((x) => x.id === 'q-inc')) practice.push({ id: 'q-inc', ladder: 'incidence', anchors: ['p-t7'], type: 'mc', q: L('Demand for a good is inelastic and supply is elastic. The government taxes sellers. Who carries most of the tax?', '某商品需求缺乏弹性、供给富有弹性。政府向卖方征税，大部分税由谁承担？'), options: [L('Sellers, because they send the money', '卖方，因为由他们交税'), L('Buyers, because they respond less to price', '买方，因为他们对价格反应较小'), L('Both the same', '双方一样多'), L('Nobody, the price does not change', '没有人，价格不变')], answer: 1, why: L('What counts is who responds less to price, not who sends the money.', '关键是谁对价格反应小，而不是由谁交钱。') });
  // Two more kinds of practice question: a short answer, and a new case.
  const more = (id, cardId, type, anchors, q, match, matchZh, why) => { if (!practice.some((x) => x.id === id)) practice.push({ id, cardId, type, anchors, q: L(...q), match, matchZh, why: L(...why) }); };
  more('q-mid-s', 'c3', 'short', ['p3'], ['Prices go from $20 to $30. Which number do you divide the change by?', '价格从 20 美元变到 30 美元。变动量要除以哪个数？'], [['25', 'average', 'midpoint']], [['25', '平均', '中点']], ['The average of 20 and 30 is 25, so the change is 10 ÷ 25 = 40%.', '20 和 30 的平均数是 25，所以变动是 10 ÷ 25 = 40%。']);
  more('q-line-n', 'c1', 'apply', ['p4'], ['A bakery sells bread at a very low price and in large numbers, on a straight demand line. Is demand there elastic or inelastic? Say why.', '一家面包店价格很低、销量很大，需求曲线是直线。此处需求富有弹性还是缺乏弹性？说明理由。'], [['inelastic'], ['percent', 'large', 'small', 'low', 'lower']], [['缺乏弹性'], ['百分比', '大', '小', '低', '下半']], ['At a low price and a large quantity, one more unit is a small percentage of quantity, so demand is inelastic.', '价格低、数量大时，多一个单位只占数量的很小百分比，所以需求缺乏弹性。']);

  // ---------- a new version of Lecture 6 ----------
  const VERSION = { source: 's-l6', file: 'Lecture 6 Elasticity v2.pdf', changes: [{ pid: 'p-l21', text: 'Short-run vs long-run: gasoline demand elasticity about 0.1 to 0.3 in the first year, about 0.6 to 0.8 after five years. These estimates are for gasoline only; other goods need their own.', zh: '短期与长期：汽油需求弹性在第一年约为 0.1 至 0.3，五年后约为 0.6 至 0.8。这些估计只适用于汽油，其他商品要用各自的估计。' }] };

  // ---------- a comparison ----------
  const COMPARE = { 's-ch5 s-l6': {
    same: [[['Both divide the percentage change in quantity by the percentage change in price.', '两份资料都用需求量变动的百分比除以价格变动的百分比。'], ['p1', 'p-l4']], [['Both say that with inelastic demand a price rise raises total revenue.', '两份资料都说：需求缺乏弹性时，涨价会使总收益上升。'], ['p6', 'p-l18']]],
    differ: [[['The same method, other numbers: the ticket example gives 0.71, the slide example gives exactly 1.', '方法相同，数字不同：门票的例子算出 0.71，幻灯片的例子正好是 1。'], ['p3', 'p-l9']], [['The chapter explains why time matters; the slides give numbers for gasoline.', '教材解释时间为什么重要，幻灯片给出汽油的数字。'], ['p5', 'p-l21']]],
    one: [[['Only the chapter: what cigarette taxes do to revenue over several years.', '只有教材讲到：烟草税几年里对税收的影响。'], ['p7']], [['Only the slides: cross elasticity, substitutes and complements.', '只有幻灯片讲到：交叉弹性、替代品和互补品。'], ['p-l24']]],
  } };

  // ---------- a derivation, for problem 1 of problem set 3 ----------
  const STEPS = { pid: 'p-ps1', lines: ['ΔP = 11 − 9 = 2', '(9 + 11) ÷ 2 = 10', '%ΔP = 2 ÷ 10 = 20%', 'ΔQ = 950 − 1050 = −100', '%ΔQ = −100 ÷ 1050 = −9.5%', '|E| = 9.5 ÷ 20 = 0.48'],
    notes: { 4: { kind: ['The number you divide by', '除以哪个数'], fix: ['The midpoint method divides by the average, (1050 + 950) ÷ 2 = 1000. So %ΔQ = −100 ÷ 1000 = −10%.', '中点法要除以平均数，(1050 + 950) ÷ 2 = 1000。所以 %ΔQ = −100 ÷ 1000 = −10%。'], at: 'p3' }, 5: { kind: ['It carries on an earlier mistake', '沿用了前面的错误'], fix: ['With −10% the result is |E| = 10 ÷ 20 = 0.5.', '用 −10% 来算，|E| = 10 ÷ 20 = 0.5。'], at: 'p3' } } };

  // ---------- a figure ----------
  const FIGURE = { pid: 'p-l14', points: [[9, 10], [7, 30], [5, 50], [3, 70], [1, 90]], says: ['The line falls evenly from the upper left to the lower right: each step of $2 changes the quantity by 20.', '这条线从左上到右下均匀下降：价格每变 2 美元，数量就变 20。'], main: ['Total revenue is largest in the middle, at $5 and 50 units. Above it demand is elastic, below it inelastic.', '总收益在中间最大，也就是 5 美元、50 件的地方。往上需求富有弹性，往下缺乏弹性。'] };

  // ---------- a page in front of the camera, a photographed problem ----------
  const PAGE = { text: 'A price ceiling set below the market price creates a shortage: buyers want more than sellers are willing to offer.', zh: '价格上限如果低于市场价格，就会造成短缺：买方想买的数量超过卖方愿意提供的数量。', title: ['A page from the library', '图书馆里的一页'] };
  const PHOTO = { text: 'A theatre raises its ticket price from $20 to $25 and sells 400 tickets instead of 500. Use the midpoint method to find the price elasticity of demand.', zh: '一家剧院把票价从 20 美元提高到 25 美元，售票量从 500 张降到 400 张。用中点法求需求价格弹性。', title: ['Problem from the board', '黑板上的题'], doubt: '500' };

  // ---------- a discussion of the group ----------
  const TALK = ['Lin Xiao: We agreed to write about revenue over five years, not one.\nZhou Zihan: Does any study give a number for Singapore?\nChen Yu: I will draw the chart for the presentation.\nLin Xiao: Should the health effect go into the report at all?', '林晓：我们说好了，税收写五年的，不写一年的。\n周子涵：有没有研究给出新加坡的数字？\n陈雨：我来画展示用的图。\n林晓：健康方面的影响要不要写进报告？'];

  // ---------- the project file of another member ----------
  const BUNDLE = { from: 'm2', at: '2026-12-17 09:20',
    add: { section: 'd2', claim: { id: 'cl-inc', text: 'While demand is inelastic, smokers carry most of the tax.', status: 'partly', evidence: ['p7'] } },
    edit: { section: 'd1', index: 0, text: 'In the first years smokers cut back only a little when cigarettes become more expensive.' },
    drop: { section: 'd2', index: 1 } };
  // Who said they can explain what. A member who has not agreed to share is not in it.
  const SHARE = { m2: { measure: 'explained', revenue: 'retained', tax: 'practicing', time: 'explained' }, m4: { measure: 'retained', revenue: 'practicing', tax: 'confused', time: 'new' } };
  const TOPICS = [['measure', ['What elasticity measures', '弹性衡量什么']], ['revenue', ['Price and total revenue', '价格和总收益']], ['tax', ['Tax revenue over time', '税收随时间的变化']], ['time', ['Short run and long run', '短期和长期']]];

  window.EXTRA = { FILE, VERSION, COMPARE, STEPS, FIGURE, PAGE, PHOTO, TALK, BUNDLE, SHARE, TOPICS };
})();
