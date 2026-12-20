/*
 * Six real articles for the "daily reading" area of the direction samples. Each page was opened on
 * 2026-12-19 (HTTP 200) and its title and date read from the page itself. No summaries, text or
 * pictures are copied here. minutes: words or characters on the page ÷ 230 words or 400 characters a
 * minute; null where the length could not be read. courseId is set by hand for the samples only;
 * matching by code comes with the real feature.
 */
window.ARTICLES = {
  checked: '2026-12-19',
  items: [
    { id: 'r1', section: 'press', courseId: 'econ', lang: 'en', source: 'The Conversation', date: '2026-12-16', minutes: 5,
      title: 'Free returns let online shoppers delay their final purchase decisions, changing how people make choices',
      url: 'https://theconversation.com/free-returns-let-online-shoppers-delay-their-final-purchase-decisions-changing-how-people-make-choices-297366' },
    { id: 'r2', section: 'press', courseId: 'econ', lang: 'zh', source: 'BBC News 中文', date: '2026-11-27', minutes: 9,
      title: '失去伊朗石油供应，中国小型炼油厂如何应对？',
      url: 'https://www.bbc.com/zhongwen/articles/c3qj5y7lwrn9o/simp' },
    { id: 'r3', section: 'paper', courseId: 'econ', lang: 'en', source: 'PLOS One', date: '2026-03-30', minutes: 28,
      title: 'Price elasticity of demand for cigarettes in Nepal: Evidence from a lower middle-income country in South Asia using Deaton’s demand model',
      url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0345594' },
    { id: 'r4', section: 'paper', courseId: 'stat', lang: 'en', source: 'PLOS One', date: '2026-11-11', minutes: 54,
      title: 'Inferences of p-values, statistically significant results, and confidence intervals – A systematic review of empirical studies',
      url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0362071' },
    { id: 'r5', section: 'news', courseId: 'stat', lang: 'en', source: 'Nature', date: '2026-12-17', minutes: 6,
      title: 'AI flags hundreds of papers with data seemingly created by random number generators',
      url: 'https://www.nature.com/articles/d41586-026-04116-6' },
    { id: 'r6', section: 'news', courseId: 'writ', lang: 'zh', source: '科学网', date: '2026-12-14', minutes: null,
      title: '中国科学院发布第八次科研诚信提醒',
      url: 'https://news.sciencenet.cn/htmlnews/2026/12/576297.shtm' },
  ],
};
