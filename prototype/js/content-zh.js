/*
 * Chinese versions of the study content the app makes or the student writes: card questions,
 * hints, practice items, key points, definitions, project sentences and course names.
 *
 * Keyed by the English text itself, so a record saved by an older version, or one made while
 * the interface was in English, still finds its Chinese version, and the data in data.js
 * keeps one language. screens.js asks for it through Content.local(text).
 *
 * What is never translated here: source passages, quotes from them and source titles. They
 * are the student's own material and stay as imported; their translation is a separate,
 * labelled layer in the reader. English technical terms stay in brackets after the Chinese
 * the first time a card uses them, because lectures and exams in Singapore and the US are
 * in English and the student has to recognise both.
 */
(function () {
  const ZH = {
    // Courses
    'Principles of Microeconomics': '微观经济学原理',
    'Introduction to Microeconomics': '微观经济学导论',
    'Statistics for Social Science': '社会科学统计',
    'Academic Writing in English': '英语学术写作',
    'Introduction to Economic Analysis': '经济分析导论',
    'Introduction to Statistics and Statistical Computing': '统计学与统计计算导论',
    'Writing Academically: Arts and Social Sciences': '学术写作：人文与社会科学',
    'Economics': '经济学',
    'Statistics': '统计学',
    'Academic writing': '学术写作',

    // Cards: questions, concepts, terms and the student's own note
    'Why does elasticity change along a straight demand line when the slope stays the same?': '需求线是直线、斜率处处相同，为什么弹性（elasticity）却一直在变？',
    'I don’t see why a constant slope does not mean constant responsiveness.': '我不明白，为什么斜率不变不等于反应程度不变。',
    'Price elasticity of demand: what it measures and how to read its size': '需求价格弹性（price elasticity of demand）：它衡量什么，数值大小怎么看',
    'Midpoint method for percentage changes': '用中点法（midpoint method）计算百分比变化',
    'If demand is inelastic and the price rises, which way does total revenue move, and why?': '需求缺乏弹性（inelastic）时提价，总收益（total revenue）会怎么变？为什么？',
    'Substitutes and elasticity': '替代品（substitutes）与弹性的关系',
    'Standard error vs standard deviation': '标准误（standard error）与标准差（standard deviation）的区别',
    'Why does the sampling distribution narrow as n grows?': '样本量 n 变大时，抽样分布（sampling distribution）为什么会变窄？',
    'Cross elasticity of demand': '需求交叉弹性（cross elasticity of demand）',
    'Why long-run demand is more elastic than short-run demand': '为什么长期需求比短期需求更有弹性',
    'Confidence level vs confidence interval': '置信水平（confidence level）与置信区间（confidence interval）的区别',

    // Checks without help and follow-up questions
    'A café raises the price of a flat white by 10% and sells 4% fewer cups. Is demand elastic or inelastic over this range, and how do you know?': '一家咖啡馆把馥芮白提价 10%，销量减少了 4%。在这一区间内，需求富有弹性还是缺乏弹性？你是怎么判断的？',
    'What would an elasticity of 0.3 tell you about demand for insulin?': '如果胰岛素的需求弹性是 0.3，说明了什么？',
    'Prices go from $8 to $12. Which number do you divide the $4 change by, and why?': '价格从 8 美元涨到 12 美元。4 美元的变动应该除以哪个数？为什么？',
    'A bus company faces elastic demand. Should it raise fares to earn more? Why or why not?': '一家公交公司面对的需求富有弹性。它应该靠涨价来增加收入吗？为什么？',
    'Where on a straight demand line is demand unit elastic, and why there?': '在直线型需求线上，哪一点是单位弹性？为什么是那里？',

    // Key points
    'Elasticity is 4% ÷ 10% = 0.4': '弹性是 4% ÷ 10% = 0.4',
    'Below 1, so demand is inelastic': '小于 1，所以需求缺乏弹性',
    'It is the percentage change in quantity demanded divided by the percentage change in price': '它等于需求量变动的百分比除以价格变动的百分比',
    'An absolute value above 1 means elastic demand': '绝对值大于 1，表示需求富有弹性',
    'Below 1 means inelastic; exactly 1 means unit elastic': '小于 1 是缺乏弹性，恰好等于 1 是单位弹性',
    'Total revenue is price times quantity': '总收益等于价格乘以数量',
    'With inelastic demand quantity falls proportionally less than price rises': '需求缺乏弹性时，数量下降的比例小于价格上涨的比例',
    'So total revenue rises': '所以总收益增加',
    'Slope compares unit changes; elasticity compares percentage changes': '斜率比较的是单位变动，弹性比较的是百分比变动',
    'The same unit change is a different percentage at different points (P/Q changes along the line)': '同样的单位变动，在不同位置对应不同的百分比（P/Q 沿线变化）',
    'Upper part elastic, lower part inelastic, unit elastic at the midpoint': '上半段富有弹性，下半段缺乏弹性，中点是单位弹性',
    'Each change is divided by the average of the start and end values': '每个变动量都除以起点值与终点值的平均数',
    'So the answer is the same whether the value rises or falls': '所以无论数值上升还是下降，结果都相同',

    // Practice questions
    'A price rises from $8 to $12 and quantity falls from 110 to 90. Using the midpoint method, what is the percentage change in price?': '价格从 8 美元涨到 12 美元，数量从 110 降到 90。用中点法计算，价格变动的百分比是多少？',
    'ΔP = 4 and the average price is 10, so 4 ÷ 10 = 40%. Dividing by the starting price would give 50%.': 'ΔP = 4，平均价格是 10，所以 4 ÷ 10 = 40%。如果除以起始价格，会得到 50%。',
    'Demand for a good is inelastic. The seller raises the price. What happens to total revenue?': '某种商品的需求缺乏弹性，卖家提价后，总收益会怎样？',
    'It rises': '增加',
    'It falls': '减少',
    'It stays the same': '不变',
    'It depends only on the slope': '只取决于斜率',
    'With inelastic demand the fall in quantity is proportionally smaller than the rise in price, so price × quantity goes up.': '需求缺乏弹性时，数量下降的比例小于价格上涨的比例，所以价格 × 数量会增加。',

    // Help ladder
    'Compare dividing by the starting value with dividing by the average. Which one gives the same size of change in both directions?': '比较一下：除以起点值和除以平均数，哪一种在两个方向上算出的变化一样大？',
    'Your chapter and your statistics notes both cover this.': '你的教材章节和统计资料里都讲到了这一点。',
    'Going from 40 to 60 is +50% of 40, but going from 60 to 40 is −33% of 60. The midpoint method divides both by 50.': '从 40 到 60，是 40 的 +50%；从 60 到 40，却是 60 的 −33%。中点法把两者都除以 50。',
    'A simple percentage depends on the base, so a rise and a fall between the same two values give different answers. The midpoint method divides each change by the average of the two values, which makes the result the same in both directions.': '普通百分比取决于基数，所以在同样两个数值之间，上升和下降会得到不同的结果。中点法把变动量除以两个数值的平均数，因此两个方向的结果相同。',
    'Total revenue is P × Q. Ask which of the two changes by the larger percentage.': '总收益是 P × Q。想一想：两者之中，哪一个变动的百分比更大？',
    'One passage in your chapter answers this.': '你的教材章节里有一段回答了这个问题。',
    'Inelastic means quantity falls by a smaller percentage than price rises.': '缺乏弹性，就是数量下降的百分比小于价格上涨的百分比。',
    'If price rises 10% and quantity falls only 4%, P × Q rises by about 5.6%. So with inelastic demand a price rise increases total revenue.': '如果价格上涨 10%，数量只下降 4%，P × Q 大约增加 5.6%。所以需求缺乏弹性时，提价会增加总收益。',
    'Elasticity compares percentage changes, not unit changes. Ask what happens to a percentage when the number you divide by is small.': '弹性比较的是百分比变动，不是单位变动。想一想：除数很小的时候，百分比会怎样？',
    'Two of your own passages answer this directly.': '你的资料里有两段直接回答了这个问题。',
    'Near the top of the line, Q is small. A drop of one unit in Q is therefore a large percentage change in Q, while the same price step is a small percentage of a high P.': '在需求线的上端，Q 很小，所以 Q 减少一个单位就是很大的百分比变动；而同样的价格变动，相对于很高的 P 只是很小的百分比。',
    'Slope is ΔP/ΔQ in units, which is the same everywhere on a straight line. Elasticity is (ΔQ/Q)/(ΔP/P), which also depends on where you are: the ratio P/Q falls as you move down the line. High P and low Q give |E| > 1; low P and high Q give |E| < 1; the midpoint gives exactly 1.': '斜率是以单位计的 ΔP/ΔQ，在直线上处处相同。弹性是 (ΔQ/Q)/(ΔP/P)，还取决于所在的位置：沿着线往下走，P/Q 越来越小。P 高、Q 低时 |E| > 1；P 低、Q 高时 |E| < 1；中点处恰好等于 1。',

    // Explanations, sentence breakdown, answers
    'The passage contrasts two measures. Slope counts units: how many dollars per ticket. Elasticity counts percentages, so the same unit step means more where the starting quantity is small.': '这一段在对比两个量。斜率数的是单位：每张票多少钱。弹性数的是百分比，所以起始数量越小，同样一个单位的变动就越重要。',
    'where: a linear demand curve': '交代范围：直线型需求曲线',
    'claim 1: ΔP/ΔQ never changes': '论点一：ΔP/ΔQ 始终不变',
    'claim 2: the contrast the sentence is about': '论点二：这句话真正要说的对比',
    'Why is the midpoint method used instead of a simple percentage?': '为什么用中点法，而不是直接算百分比？',
    'A simple percentage change gives a different answer for a rise than for a fall between the same two prices, because the base you divide by changes.': '在同样两个价格之间，涨价和降价算出的普通百分比并不相同，因为除数变了。',
    'The midpoint method divides by the average of the two values, so the result is the same in both directions.': '中点法除以两个数值的平均数，所以两个方向的结果相同。',

    // Glossary definitions
    'Percentage change in quantity demanded divided by percentage change in price.': '需求量变动的百分比除以价格变动的百分比。',
    'Absolute elasticity greater than 1.': '弹性的绝对值大于 1。',
    'Absolute elasticity less than 1.': '弹性的绝对值小于 1。',
    'Absolute elasticity exactly equal to 1.': '弹性的绝对值恰好等于 1。',
    'Divides each change by the average of the start and end values.': '把每个变动量除以起点值与终点值的平均数。',
    'Price times quantity sold.': '价格乘以销售量。',
    'Goods that can be used in place of each other.': '可以互相代替使用的商品。',

    // The group project
    'Group report: should the city raise its cigarette tax?': '小组报告：该不该提高香烟税？',
    'Find a local estimate of cigarette demand elasticity': '找一份本地的香烟需求弹性估计',
    'Check whether slide 21 numbers are for gasoline only': '核对第 21 张幻灯片的数字是否只针对汽油',
    'Agree on the revenue time frame (1 year or 5 years)': '商定税收的时间范围（1 年还是 5 年）',
  };
  // Highlighter meanings: the sample student's own names for the four colours
  Object.assign(ZH, { 'Exam': '考试重点', 'Definition': '定义', 'Example': '例子', 'Ask in class': '课上要问' });

  // Every text the sample cards can show (review.js): checks, key points, follow-ups, help, practice
  Object.assign(ZH, {
    'A supermarket raises the price of one brand of rice by 5%. Is demand for that brand likely to be elastic? Would your answer change for rice as a whole?': '一家超市把某个品牌的大米提价 5%。对这个品牌的需求可能富有弹性吗？如果换成所有大米，你的答案会变吗？',
    'A survey of 100 students has a standard error of 2 minutes. The standard deviation stays the same. How many students would bring the standard error down to 1 minute, and why?': '一项对 100 名学生的调查，标准误是 2 分钟。标准差不变，要调查多少名学生才能把标准误降到 1 分钟？为什么？',
    'A new bus line opens beside an old one. What happens to the elasticity of demand for the old line, and why?': '一条旧公交线旁边开了新线。对旧线的需求弹性会怎么变？为什么？',
    'You survey four times as many students. What happens to the standard deviation, and what happens to the standard error?': '调查的学生人数变成原来的四倍。标准差会怎样？标准误会怎样？',
    'A classmate says that doubling the sample halves the standard error. What is wrong with that?': '有同学说，样本量翻倍，标准误就减半。这句话错在哪里？',
    'Bus fares rise by 10% and bicycle sales rise by 3%. What is the cross elasticity, and what does its sign tell you?': '公交票价上涨 10%，自行车销量增加 3%。交叉弹性是多少？它的正负号说明什么？',
    'The price of gasoline jumps this month. To predict sales next month, would you use the first-year or the five-year elasticity, and why?': '这个月汽油价格猛涨。要预测下个月的销量，该用第一年的弹性还是五年后的弹性？为什么？',
    'You move from 95% to 99% confidence with the same data. What happens to the interval, and why?': '数据不变，把置信水平从 95% 提高到 99%。区间会怎么变？为什么？',

    'Demand for one brand is elastic, because other brands are close substitutes': '对单个品牌的需求富有弹性，因为其他品牌是相近的替代品',
    'Demand for rice as a whole is less elastic, because it has fewer substitutes': '对所有大米的需求弹性较小，因为替代品更少',
    'A good with close substitutes has more elastic demand': '有相近替代品的商品，需求弹性更大',
    'Buyers switch to another good when the price rises': '价格上涨时，买家会改买别的商品',
    'A good with few substitutes, such as a necessity, has inelastic demand': '替代品少的商品（例如必需品），需求缺乏弹性',
    'The standard deviation describes the spread of individual values': '标准差描述单个数值的离散程度',
    'The standard error describes how far the sample mean may be from the population mean': '标准误描述样本均值可能偏离总体均值多远',
    'The standard error is estimated as s / √n, so it falls as n grows': '标准误用 s / √n 估计，所以 n 越大，它越小',
    'It takes 400 students, four times as many': '需要 400 名学生，是原来的四倍',
    'The standard error shrinks with the square root of n': '标准误随 n 的平方根缩小',
    'In a larger sample, high and low values cancel out': '样本越大，偏高和偏低的数值越能相互抵消',
    'So sample means stay closer to the population mean': '所以样本均值更接近总体均值',
    'The standard error, s / √n, gets smaller as n grows': 'n 越大，标准误 s / √n 越小',
    'It is the percentage change in quantity of one good divided by the percentage change in price of another': '它等于一种商品数量变动的百分比除以另一种商品价格变动的百分比',
    'Positive means the goods are substitutes': '正值表示两种商品是替代品',
    'Negative means the goods are complements': '负值表示两种商品是互补品',
    'In the short run buyers have few ways to adjust': '短期内，买家能做的调整很少',
    'With more time they find other ways to adjust, such as a smaller car or public transport': '时间更长时，他们能找到别的办法，例如换小排量的车或改乘公共交通',
    'So the same price rise reduces quantity more in the long run': '所以同样的涨价，长期会让数量减少得更多',
    'The confidence interval is a range calculated from one sample': '置信区间是用一个样本算出的范围',
    'The confidence level is the share of such intervals that would contain the population mean': '置信水平是这类区间中包含总体均值的比例',

    'Elasticity is a ratio. Ask which two percentages it compares, and which one goes on top.': '弹性是一个比值。想一想：它比较的是哪两个百分比？哪一个做分子？',
    'Two passages in your chapter answer this.': '你的教材章节里有两段回答了这个问题。',
    'Divide the percentage change in quantity demanded by the percentage change in price, ignore the minus sign, and compare the result with 1.': '用需求量变动的百分比除以价格变动的百分比，忽略负号，再把结果和 1 比较。',
    'Suppose the price rises by 10%. If quantity falls by 20%, the elasticity is 2 and demand is elastic. If quantity falls by 5%, it is 0.5 and demand is inelastic. If quantity also falls by 10%, it is exactly 1, which is unit elastic.': '假设价格上涨 10%。如果数量下降 20%，弹性是 2，需求富有弹性；如果下降 5%，弹性是 0.5，需求缺乏弹性；如果也下降 10%，弹性恰好是 1，即单位弹性。',
    'Imagine that the price of one brand goes up. What can a buyer do other than pay more?': '想象某个品牌涨价了。买家除了多付钱，还能怎么做？',
    'The easier it is to switch to something similar, the more quantity falls when the price rises.': '越容易换成类似的商品，涨价时数量下降得越多。',
    'Close substitutes make demand elastic, because buyers can leave when the price rises. Necessities such as insulin have few substitutes, so demand is inelastic. Time matters too: buyers who have longer to adjust find more alternatives, and demand becomes more elastic.': '有相近的替代品时，需求富有弹性，因为涨价后买家可以离开。胰岛素这类必需品的替代品很少，所以需求缺乏弹性。时间也有影响：调整的时间越长，买家能找到的替代办法越多，需求就越有弹性。',
    'Ask what varies in each case: the values inside one sample, or the mean from one sample to the next?': '想一想两者各自描述什么在变：是一个样本内部的数值，还是不同样本之间的均值？',
    'Two passages in your statistics chapter answer this.': '你的统计教材里有两段回答了这个问题。',
    'Take the standard deviation and divide it by √n. With 64 students, that means dividing by 8.': '用标准差除以 √n。有 64 名学生时，就是除以 8。',
    'The standard deviation describes how much single values differ, and collecting more data does not make it shrink. The standard error describes how far the sample mean is likely to be from the population mean, and it is estimated as s / √n. With a standard deviation of 8 hours, the standard error is 1 hour for 64 students and 0.5 hours for 256.': '标准差描述单个数值之间的差异，收集更多数据不会让它变小。标准误描述样本均值可能偏离总体均值多远，用 s / √n 估计。标准差为 8 小时时，64 名学生的标准误是 1 小时，256 名学生的标准误是 0.5 小时。',
    'Compare the mean of 5 values with the mean of 500 values. Which one changes more when a single value is extreme?': '比较 5 个数值的均值和 500 个数值的均值。出现一个极端值时，哪一个变化更大？',
    'In a larger sample, high and low values cancel out more completely, so each sample mean stays closer to the population mean.': '样本越大，偏高和偏低的数值抵消得越充分，所以每个样本均值都更接近总体均值。',
    'In a large sample each extreme value has little weight, and high and low values tend to cancel out. Sample means therefore vary less from one sample to the next. The standard error, s / √n, measures this spread, so a sample four times as large gives half the spread.': '在大样本中，每个极端值的影响都很小，偏高和偏低的数值往往会相互抵消。因此，不同样本的均值差别更小。标准误 s / √n 衡量的就是这种离散程度，所以样本量变成四倍，离散程度减半。',
    'Here the price of one good changes and you watch the quantity of another. Ask what buyers do with the second good.': '这里是一种商品的价格变了，而你观察另一种商品的数量。想一想：买家会怎么对待第二种商品？',
    'One of your lecture slides answers this.': '你的一张课件回答了这个问题。',
    'Divide the percentage change in quantity of the first good by the percentage change in price of the second, and keep the sign.': '用第一种商品数量变动的百分比除以第二种商品价格变动的百分比，并保留正负号。',
    'If butter becomes 10% more expensive and sales of margarine rise by 5%, the cross elasticity is 0.5. It is positive, so the goods are substitutes. If printers become 10% more expensive and sales of ink fall by 8%, it is −0.8, and the goods are complements. A value near zero means the goods are unrelated.': '如果黄油涨价 10%，人造黄油的销量增加 5%，交叉弹性就是 0.5。它是正值，所以两者是替代品。如果打印机涨价 10%，墨水的销量减少 8%，交叉弹性就是 −0.8，两者是互补品。接近零则表示两种商品没有关系。',
    'Think about what a driver can change this week, and what the same driver can change within five years.': '想一想：一位司机这周能改变什么？五年之内又能改变什么？',
    'Your chapter and your lecture slides both cover this.': '你的教材章节和课件里都讲到了这一点。',
    'List the ways to use less fuel. Most of them, such as a smaller car or a home closer to work, take time.': '列出少用汽油的办法。大多数办法都需要时间，例如换小排量的车，或搬到离工作地点更近的地方。',
    'Right after a price rise buyers still own the same car and live in the same place, so quantity falls only a little. Over the years they replace cars, change habits and find substitutes, so quantity falls further. For gasoline, elasticity is about 0.1 to 0.3 in the first year and about 0.6 to 0.8 after five years.': '刚涨价时，买家开的还是同一辆车，住的还是同一个地方，所以数量只下降一点。几年下来，他们会换车、改变习惯、找到替代品，数量就会进一步下降。以汽油为例，第一年的弹性约为 0.1 至 0.3，五年后约为 0.6 至 0.8。',
    'One of the two is a range of numbers and the other is a percentage. Ask which one describes the method.': '两者之中，一个是数值范围，另一个是百分比。想一想：哪一个描述的是方法？',
    'Two of your lecture slides answer this.': '你的两张课件回答了这个问题。',
    'Imagine 100 samples and one interval from each. Count how many of the 100 intervals contain the population mean.': '想象抽取 100 个样本，每个样本算出一个区间。数一数，这 100 个区间里有多少个包含总体均值。',
    'A confidence interval is the range you calculate from one sample, for example 13 to 17 hours. The confidence level, for example 95%, says how often intervals built this way contain the population mean over many samples. It is not the probability that the population mean lies inside the one interval you have.': '置信区间是用一个样本算出的范围，例如 13 至 17 小时。置信水平（例如 95%）说的是：反复抽样时，用这种方法构造的区间有多大比例包含总体均值。它不是总体均值落在你手上这个区间里的概率。',

    'On a straight demand line, the price can rise by $1 near the bottom, from $2 to $3, or near the top, from $8 to $9. Where is the percentage change in price larger?': '在直线型需求线上，价格可以在下端从 2 美元涨到 3 美元，也可以在上端从 8 美元涨到 9 美元。哪里的价格变动百分比更大？',
    'Near the bottom': '靠近下端',
    'Near the top': '靠近上端',
    'It is the same in both places': '两处一样大',
    'It cannot be known without the slope': '不知道斜率就无法判断',
    'The same $1 is a large part of a low price and a small part of a high price. Elasticity divides by this percentage, which is one reason why demand is less elastic near the bottom.': '同样是 1 美元，占低价的比例大，占高价的比例小。弹性要除以这个百分比，这也是需求在下端弹性较小的原因之一。',
    'A price rises by 5% and quantity demanded falls by 15%. What is the absolute value of the elasticity, and what kind of demand is this?': '价格上涨 5%，需求量下降 15%。弹性的绝对值是多少？这是哪一种需求？',
    '0.33, inelastic': '0.33，缺乏弹性',
    '3, inelastic': '3，缺乏弹性',
    '3, elastic': '3，富有弹性',
    '10, elastic': '10，富有弹性',
    '15% ÷ 5% = 3. The value is greater than 1, so quantity responds more than proportionally to price and demand is elastic.': '15% ÷ 5% = 3。这个数大于 1，说明数量变动的比例超过价格变动的比例，需求富有弹性。',
    'A sample of 100 values has a standard deviation of 20. What is the standard error of the mean?': '一个样本有 100 个数值，标准差是 20。均值的标准误是多少？',
    '20 / √100 = 20 / 10 = 2. The standard deviation of 20 describes single values; the standard error of 2 describes the sample mean.': '20 / √100 = 20 / 10 = 2。标准差 20 描述的是单个数值，标准误 2 描述的是样本均值。',
    'The sample size goes from 50 to 200 and the standard deviation stays the same. What happens to the standard error?': '样本量从 50 增加到 200，标准差不变。标准误会怎样？',
    'It doubles': '变成两倍',
    'It falls to a quarter': '降到四分之一',
    'It falls to a half': '降到一半',
    'The sample is 4 times as large and √4 = 2, so the standard error is divided by 2, not by 4.': '样本量是原来的 4 倍，而 √4 = 2，所以标准误是除以 2，而不是除以 4。',
    'Printers become cheaper and sales of ink rise. What does this suggest about printers and ink?': '打印机降价后，墨水的销量上升。这说明打印机和墨水是什么关系？',
    'They are substitutes': '两者是替代品',
    'They are complements': '两者是互补品',
    'They are unrelated': '两者没有关系',
    'Demand for ink is elastic': '墨水的需求富有弹性',
    'The price of printers and the quantity of ink move in opposite directions, so the cross elasticity is negative and the goods are complements.': '打印机的价格和墨水的数量朝相反方向变动，所以交叉弹性为负，两者是互补品。',
    'The price of gasoline rises by 10% and stays there. Using the numbers in your lecture slides, about how much does quantity fall after five years?': '汽油价格上涨 10% 并保持不变。根据课件里的数字，五年后数量大约下降多少？',
    'After five years elasticity is about 0.6 to 0.8, and 10% × 0.6 to 0.8 gives 6% to 8%. In the first year the fall is only about 1% to 3%.': '五年后的弹性约为 0.6 至 0.8，10% × 0.6 至 0.8 就是 6% 至 8%。第一年只下降约 1% 至 3%。',
    'A 95% confidence interval for mean study time is 13 to 17 hours. What does the 95% describe?': '平均学习时间的 95% 置信区间是 13 至 17 小时。这个 95% 描述的是什么？',
    'The share of students who study 13 to 17 hours': '学习 13 至 17 小时的学生所占的比例',
    'The share of sample values inside the interval': '落在区间内的样本数值所占的比例',
    'The chance that the next sample mean is exactly 15': '下一个样本均值恰好是 15 的可能性',
    'How often intervals built this way contain the population mean': '用这种方法构造的区间有多大比例包含总体均值',
    'The confidence level describes the method over many samples. It says nothing about single students, and one finished interval either contains the population mean or does not.': '置信水平描述的是多次抽样时这种方法的表现。它不涉及单个学生；已经算出的某一个区间，要么包含总体均值，要么不包含。',
  });

  window.Content = {
    ZH,
    // The Chinese version when the interface is Chinese and there is one; otherwise the text. A number
    // stays on one line with the word after it, as t() does for the interface strings.
    local: (text) => {
      const zh = window.I18n && I18n.lang === 'zh' && typeof text === 'string' && ZH[text];
      return zh ? zh.replace(/(\d) (?=[\u4e00-\u9fff])/g, '$1\u00a0') : text;
    },
    has: (text) => typeof text === 'string' && text in ZH,
  };
})();
