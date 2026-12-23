/*
 * Example answers for a demonstration, filled in from the harness bar ("Fill example answer").
 * They are not part of the app. Per card and interface language:
 *   check   answers to the due check: [one that misses a key point, a complete one]
 *   teach   explanations of the card: [one that misses a key point, a complete one]
 *   follow  an answer to the follow-up question
 * Cards: the four that are due in the sample data (data.js).
 */
window.SAMPLES = {
  c1: {
    en: {
      teach: [
        'Near the top the price is high and the quantity is small, so demand is elastic there. In the lower part demand is inelastic.',
        'Slope compares changes in units, but elasticity compares changes in percent. Near the top the price is high and the quantity is small, so one more unit is a large percentage of quantity. That makes the upper part elastic and the lower part inelastic, with unit elasticity at the midpoint.',
      ],
      follow: 'At the midpoint, because there the percentage change in quantity equals the percentage change in price.',
    },
    zh: {
      teach: [
        '在线的上端，价格高、数量小，所以需求富有弹性。到了下半段，价格低、数量大，需求就缺乏弹性。',
        '斜率比较的是单位变化量，弹性比较的是百分比变化。在线的上端，价格高、数量小，同样变动一个单位，占数量的百分比就很大。所以上半段富有弹性，下半段缺乏弹性，中点处是单位弹性。',
      ],
      follow: '在中点，因为那里数量和价格变动的百分比正好相等。',
    },
  },
  c2: {
    en: {
      check: [
        'Demand is inelastic here. Sales fell by less than the price rose, so customers hardly reacted.',
        'Elasticity is 4% ÷ 10% = 0.4. That is less than 1, so demand is inelastic over this range.',
      ],
      teach: [
        'It is the percentage change in quantity demanded divided by the percentage change in price.',
        'It is the percentage change in quantity demanded divided by the percentage change in price. If the result is greater than 1, demand is elastic. If it is less than 1, demand is inelastic, and exactly 1 is unit elastic.',
      ],
      follow: 'Demand for insulin is inelastic: when the price rises, patients still buy almost the same amount.',
    },
    zh: {
      check: [
        '这一段需求缺乏弹性。销量下降的幅度比涨价的幅度小，说明顾客反应不大。',
        '弹性是 4% ÷ 10% = 0.4。这个数小于 1，所以在这一区间内需求缺乏弹性。',
      ],
      teach: [
        '需求价格弹性等于需求量变动的百分比除以价格变动的百分比。',
        '需求价格弹性等于需求量变动的百分比除以价格变动的百分比。结果大于 1，说明需求富有弹性。小于 1 就是缺乏弹性，恰好等于 1 是单位弹性。',
      ],
      follow: '说明胰岛素的需求缺乏弹性，涨价后病人的购买量几乎不变。',
    },
  },
  c3: {
    en: {
      teach: [
        'Divide each change by the average of the starting and ending values, not by the starting value alone.',
        'Divide each change by the average of the starting and ending values. That way a rise and a fall between the same two values give the same percentage.',
      ],
      follow: 'By 10, the average of 8 and 12, so a rise and a fall give the same answer.',
    },
    zh: {
      teach: [
        '每个变化量都除以起点值和终点值的平均数，而不是只除以起点值。',
        '每个变化量都除以起点值和终点值的平均数。这样无论是涨还是跌，算出来的百分比都一样。',
      ],
      follow: '除以 10，也就是 8 和 12 的平均数，这样涨价和降价算出的结果一致。',
    },
  },
  c6: {
    en: {
      teach: [
        'The standard deviation shows how much single values spread out. The standard error shows how far the sample mean may be from the population mean.',
        'The standard deviation shows how much individual values spread out. The standard error shows how far the sample mean may be from the population mean. It equals s divided by the square root of n, so it shrinks as the sample grows.',
      ],
      follow: 'The standard deviation stays about the same, and the standard error is halved.',
    },
    zh: {
      teach: [
        '标准差描述的是单个数值之间有多分散。标准误描述的是样本均值离总体均值可能有多远。',
        '标准差描述的是单个数值之间有多分散。标准误描述的是样本均值离总体均值可能有多远。它等于 s 除以 n 的平方根，所以样本越大，标准误越小。',
      ],
      follow: '标准差基本不变，标准误减少到原来的一半。',
    },
  },
};
