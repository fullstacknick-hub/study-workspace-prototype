/*
 * Six real articles for the "daily reading" area of the direction samples. Each page was opened on
 * 2026-12-19 (HTTP 200) and its title and date read from the page itself. No summaries, text or
 * pictures are copied here. minutes: words or characters on the page ÷ 220 words or 400 characters a
 * minute. courseId is set by hand for the samples only; the app matches by code (js/recommend.js).
 */
window.ARTICLES = {
  checked: '2026-12-19',
  items: [
    { id: 'r1', section: 'press', courseId: 'econ', lang: 'en', source: 'ProPublica', date: '2026-12-17', minutes: 2,
      title: 'Millions of Renters Could Benefit From $360M in Settlements Over Alleged Price-Fixing Scheme',
      url: 'https://www.propublica.org/article/realpage-yieldstar-rent-landlord-price-fixing-settlement' },
    { id: 'r2', section: 'press', courseId: 'econ', lang: 'zh', source: '联合国新闻', date: '2026-12-04', minutes: 3,
      title: '全球贸易总额2026年预计再创历史新高 但增长集中在特定经济体和行业',
      url: 'https://news.un.org/zh/story/2026/12/1143306' },
    { id: 'r3', section: 'paper', courseId: 'econ', lang: 'en', source: 'PLOS One', date: '2026-03-30', minutes: 19,
      title: 'Price elasticity of demand for cigarettes in Nepal: Evidence from a lower middle-income country in South Asia using Deaton’s demand model',
      url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0345594' },
    { id: 'r4', section: 'paper', courseId: 'stat', lang: 'en', source: 'PLOS One', date: '2026-11-11', minutes: 38,
      title: 'Inferences of p-values, statistically significant results, and confidence intervals – A systematic review of empirical studies',
      url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0362071' },
    { id: 'r5', section: 'news', courseId: 'stat', lang: 'en', source: 'LSE Impact', date: '2026-12-08', minutes: 5,
      title: 'Data visualisation is not neutral – How charts and maps shape research policy',
      url: 'https://blogs.lse.ac.uk/impactofsocialsciences/2026/12/08/data-visualisation-is-not-neutral-how-charts-and-maps-shape-research-policy/' },
    { id: 'r6', section: 'news', courseId: 'writ', lang: 'zh', source: '中国社会科学网', date: '2026-01-28', minutes: 5,
      title: '人工智能导致平庸论文涌现',
      url: 'https://www.cssn.cn/skgz/bwyc/202601/t20260128_5971017.shtml' },
  ],
};
