/*
 * Search and Ask over the student's own material, all on this device.
 *
 * Finder.search(q)        sources, passages, cards and terms that contain the words
 * Finder.rank(q, opts)    passages ordered by shared words (Ask, Related, claim search)
 * Finder.ask(q, scope)    a prepared answer when the question matches one, otherwise the
 *                         closest passages as quotes, otherwise nothing. It never invents text.
 * Finder.excerpt(text, q) the words around the first match, split for <mark>
 *
 * Chinese has no spaces between words, so Chinese text is compared by two-character pairs.
 */
(function () {
  const norm = (s) => String(s || '').normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'");
  const STOP = new Set(('a an and are as at be because been but by can do does for from has have how i if in into is it its more most my not of on or so than that the their then there these they this to was we what when where which who why will with would you your about between during over under also just only very ' +
    'should could may might must one two use used using mean means').split(' '));
  const HAN = /[\u3400-\u9fff]/;
  const ZSTOP = new Set('的了是在和与或也就都而及着把被让使对于为什什么么为怎么如何哪一个这个那个可以因为所以如果'.match(/../g));
  // "prices", "pricing" and "priced" should meet: a light suffix cut, enough for a few hundred passages.
  const stem = (w) => (w.length > 5 ? w.replace(/(ically|ation|ations|ities|ity|ness|ing|ed|es|ly|al|ic|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w);

  function terms(text) {
    const s = norm(text), out = [];
    (s.match(/[a-z][a-z'-]+|\d+(?:\.\d+)?/g) || []).forEach((w) => { if (!STOP.has(w)) out.push(stem(w)); });
    (s.match(/[\u3400-\u9fff]+/g) || []).forEach((run) => {
      for (let i = 0; i < run.length - 1; i++) { const g = run.slice(i, i + 2); if (!ZSTOP.has(g)) out.push(g); }
    });
    return out;
  }

  const passages = () => (window.Importer ? S.data.passages.concat(Importer.passages()) : S.data.passages);
  const source = (id) => S.data.sources.find((s) => s.id === id);
  const live = () => passages().filter((p) => source(p.sourceId)); // a deleted source takes its passages with it
  const both = (p) => [p.heading, p.text, p.zh, p.en].filter(Boolean).join('\n');

  // Every word of a spaced query must be there; a query with Chinese is matched as typed.
  function contains(text, q) {
    const s = norm(text), n = norm(q).trim();
    if (!n) return false;
    if (s.includes(n)) return true;
    const words = n.split(/\s+/);
    return words.length > 1 && words.every((w) => s.includes(w));
  }
  function search(q) {
    const g = S.data.glossary;
    // A glossary term also finds its other language: 弹性 finds elasticity, and the reverse.
    const n = norm(q).trim();
    const alias = !n ? [] : g.filter((x) => norm(x.term) === n || norm(x.translation) === n).flatMap((x) => [x.term, x.translation]);
    const hit = (text) => contains(text, q) || alias.some((a) => contains(text, a));
    const courseText = (id) => { const c = S.data.courses.find((x) => x.id === id); return c ? `${c.name} ${Content.ZH[c.name] || ''} ${c.code} ${c.code.replace(/\s/g, '')}` : ''; };
    return {
      sources: S.data.sources.filter((s) => hit(s.title) || hit(Content.ZH[s.title]) || contains(courseText(s.courseId), q)),
      passages: live().filter((p) => hit(both(p))),
      cards: S.data.cards.filter((c) => hit(c.text) || hit(Content.ZH[c.text]) || hit(c.note)),
      terms: g.filter((x) => hit(x.term) || hit(x.translation) || hit(x.definition) || hit(Content.ZH[x.definition])),
    };
  }

  // Shared words weighted by rarity, so "elasticity" counts for less than "insulin" here.
  function rank(q, { courseId = null, exclude = [], limit = 3, min = 0.2 } = {}) {
    const want = [...new Set(terms(q))];
    if (!want.length) return [];
    const docs = live().map((p) => ({ p, set: new Set(terms(both(p))) }));
    const idf = (w) => Math.log(1 + docs.length / (1 + docs.filter((d) => d.set.has(w)).length));
    const weight = new Map(want.map((w) => [w, idf(w)]));
    const total = [...weight.values()].reduce((a, b) => a + b, 0);
    return docs
      .filter((d) => !exclude.includes(d.p.id) && (!courseId || (source(d.p.sourceId) || {}).courseId === courseId))
      .map((d) => ({ p: d.p, score: want.reduce((a, w) => a + (d.set.has(w) ? weight.get(w) : 0), 0) / total }))
      .filter((r) => r.score >= min)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  const courseOf = (pid) => { const p = passages().find((x) => x.id === pid); const s = p && source(p.sourceId); return s ? s.courseId : null; };
  const inScope = (a, courseId) => !courseId || a.answer.every((x) => x.anchors.every((id) => courseOf(id) === courseId));
  function ask(q, courseId = null) {
    const s = norm(q);
    const hitIn = (g) => g.some((w) => s.includes(norm(w)));
    const ready = (S.data.ai.asks || []).find((a) => a.answer.every((x) => x.anchors.every((id) => passages().some((p) => p.id === id)))
      && inScope(a, courseId) && (norm(a.q) === s || norm(Content.ZH[a.q]) === s || (a.keywords.length && a.keywords.every(hitIn))));
    if (ready) return { kind: 'answer', q, parts: ready.answer, anchors: [...new Set(ready.answer.flatMap((x) => x.anchors))] };
    const r = rank(q, { courseId, limit: 2, min: 0.34 });
    if (r.length) return { kind: 'quotes', q, anchors: r.map((x) => x.p.id) };
    return { kind: 'none', q, elsewhere: !!courseId && rank(q, { limit: 1, min: 0.34 }).length > 0 };
  }
  const suggestions = (courseId, sourceId) => (S.data.ai.asks || []).filter((a) => inScope(a, courseId))
    .sort((a, b) => (sourceId ? Number(near(b, sourceId)) - Number(near(a, sourceId)) : 0)).slice(0, 3).map((a) => a.q);
  const near = (a, sourceId) => a.answer.some((x) => x.anchors.some((id) => (passages().find((p) => p.id === id) || {}).sourceId === sourceId));

  function excerpt(text, q, around = 46) {
    const s = norm(text), n = norm(q).trim();
    // norm() can change lengths only for rare full-width input; then show the opening words.
    let i = s.length === text.length ? s.indexOf(n) : -1, len = n.length;
    if (i < 0 && s.length === text.length) { const w = n.split(/\s+/).find((x) => s.includes(x)); if (w) { i = s.indexOf(w); len = w.length; } }
    if (i < 0) return { before: text.slice(0, around * 2), match: '', after: text.length > around * 2 ? '…' : '' };
    let a = Math.max(0, i - (HAN.test(text) ? around / 2 : around)), b = Math.min(text.length, i + len + around);
    if (!HAN.test(text)) { while (a > 0 && /\S/.test(text[a - 1])) a -= 1; while (b < text.length && /\S/.test(text[b])) b += 1; }
    return { before: (a ? '…' : '') + text.slice(a, i), match: text.slice(i, i + len), after: text.slice(i + len, b) + (b < text.length ? '…' : '') };
  }

  window.Finder = { search, rank, ask, suggestions, excerpt, contains, norm, passages, live };
})();
