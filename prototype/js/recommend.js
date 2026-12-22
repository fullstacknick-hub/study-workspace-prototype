/*
 * The order of the daily reading, computed here and by nothing else: no model, no account, no request.
 *
 * An article belongs to the course whose words it shares most: the terms in the student's glossary and
 * the topic words of the course (data.js, topics). Each is a pair, English and Chinese, and a hit in
 * either language counts once. A hit in the title weighs more than one in the summary, and that more
 * than one in the words counted in the article (its topics). A word that few articles have weighs more
 * than one that most have. The articles a student liked or saved before today raise the others of the
 * same course a little; not those of today, so nothing moves while the student is looking.
 *
 * Plain functions with no DOM access.
 */
(function () {
  const HAN = /[\u3400-\u9fff]/;
  const LIMIT = 5; // the words a reason names

  // ---------- words ----------
  // Latin text is compared as whole words in the singular, so "elastic" is not in "inelastic" and "tax"
  // is in "taxes". A hyphen joins two words, except after "non"; any other mark ends a phrase.
  const singular = (w) => (w.length < 4 || /(ss|us|is)$/.test(w) ? w : w.replace(/ies$|(?<=ss|sh|ch|x)es$|s$/, (end) => (end === 'ies' ? 'y' : '')));
  const latin = (s) => ` ${(s.toLowerCase().replace(/[’']s\b/g, '').replace(/\bnon-/g, 'non').replace(/[-\u2010]/g, ' ').match(/[\p{Script=Latin}\p{N}]+|[^\s\p{Script=Latin}\p{N}]/gu) || [])
    .map((x) => (/[\p{Script=Latin}\p{N}]/u.test(x) ? singular(x) : '|')).join(' ')} `;
  const han = (s) => s.toLowerCase().replace(/\s+/g, '');
  const read = (s) => ({ latin: latin(s), han: han(s) });
  // Chinese has no spaces between words, so a Chinese term is looked for anywhere. One character says too little.
  const has = (text, term) => (HAN.test(term) ? han(term).length > 1 && text.han.includes(han(term)) : /[a-z0-9]/i.test(term) && text.latin.includes(latin(term)));

  // ---------- one article ----------
  const TITLE = 3, SUMMARY = 2, TOPIC = 1, RARE_TOPIC = 0.5; // a word that stands once or twice in an article says little
  const fields = (a) => [[TITLE, a.title], [SUMMARY, a.summary.en], [SUMMARY, a.summary.zh], ...a.topics.map((x) => [x.n < 3 ? RARE_TOPIC : TOPIC, x.w])].map(([weight, s]) => ({ weight, text: read(s) }));
  const weigh = (parts, pair) => Math.max(0, ...parts.filter((f) => pair.some((term) => has(f.text, term))).map((f) => f.weight));

  // What the reason names: the hits that weigh most, without a word that is a part of another one.
  function named(hits) {
    const inside = ([en, zh], [en2, zh2]) => latin(en2).includes(latin(en)) || han(zh2).includes(han(zh));
    const list = hits.sort((a, b) => b.score - a.score).map((h) => h.pair);
    return list.filter((p, i) => !list.some((q, k) => k !== i && inside(p, q) && (!inside(q, p) || k < i))).slice(0, LIMIT);
  }

  // data: the student's courses, glossary and feed, and the app's topics. Gives the articles in order:
  // { item, courseId, words, score }. Without a word in common there is no course, no reason and no
  // score, and the article comes after the others. Equal articles: the newest first.
  function rank(items, data, today) {
    const courses = data.courses.map((c) => {
      const pairs = [...data.glossary.filter((g) => g.courseId === c.id).map((g) => [g.term, g.translation]), ...(data.topics[c.id] || [])];
      return { id: c.id, pairs: pairs.filter((p, i) => pairs.findIndex((q) => latin(q[0]) === latin(p[0])) === i) };
    });
    const parts = items.map(fields);
    const rarity = (pair) => Math.log(1 + items.length / parts.filter((f) => weigh(f, pair)).length);
    const weights = new Map(courses.flatMap((c) => c.pairs).map((pair) => [pair, rarity(pair)]));
    const rows = items.map((item, i) => courses.reduce((best, c) => {
      const hits = c.pairs.map((pair) => ({ pair, score: weigh(parts[i], pair) })).filter((h) => h.score).map((h) => ({ pair: h.pair, score: h.score * weights.get(h.pair) }));
      const score = hits.reduce((sum, h) => sum + h.score, 0);
      return score > best.score ? { item, courseId: c.id, words: named(hits), score } : best;
    }, { item, courseId: null, words: [], score: 0 }));
    const before = (day) => !!day && day < today;
    const chosen = rows.filter((r) => r.courseId && (before(data.feed.likes[r.item.id]) || before(data.feed.saves[r.item.id])));
    rows.forEach((r) => { r.score *= 1 + 0.1 * Math.min(3, chosen.filter((x) => x !== r && x.courseId === r.courseId).length); });
    return rows.sort((a, b) => b.score - a.score || b.item.date.localeCompare(a.item.date) || a.item.id.localeCompare(b.item.id));
  }

  window.Recommend = { rank, has: (text, term) => has(read(text), term) };
})();
