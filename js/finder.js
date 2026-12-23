/*
 * Finding things in the student's own material, on this device: passages, cards, terms, notes and sources
 * that have the words of a query. Plain functions on the data they are given, with no DOM access, like
 * links.js. Nothing is guessed: what does not have the words is not in the result, however near it is.
 *
 *   Finder.find(data, q, { course, lang, typing })
 *     { passages, cards, terms, notes, sources }  lists of hits, the best first
 *     total, searched                             number of hits, and of passages that were looked through
 *     marks(text)                                 [[from, to], …] where the words of q stand in any text
 *   a hit: { type, id, rec, score, words, field, text, from, to, marks, translated, heading }
 *     words       the words of q it has, as the student typed them
 *     text        the text that has most of them, whole; from and to cut the part to show; marks are places in text
 *     translated  text is the passage's translation, not the original
 *     heading     { text, marks } when the heading of the passage has some of them
 *   Finder.closest(data, q, { course, lang, not, limit })   the passages worth showing for a question
 *   Finder.excerpt(text, marks, room)                       { from, to } around the most marks
 *   Finder.named(data, text)                                the glossary terms that a longer text names
 *   Finder.prepared(data, q, { course })                    the sample's answer, only to its own question
 *
 * How it decides:
 * - Latin words match whole, with their plain endings (tax, taxes, taxed, taxing). “elastic” is not in
 *   “inelastic”. While the student types, the last word may be the beginning of one, if it is no word itself.
 * - Chinese has no spaces, so its words are cut out of the query and looked for anywhere in the text.
 * - The glossary, and the topic words of each course, name a thing in both languages: 弹性 finds elasticity.
 * - A word weighs more the rarer it is in the material: 1 + log(1 + texts / texts with the word) / 2.
 * - share = weight of the words that are there / weight of all. A hit has half of it, or of three words or
 *   more at least two and LEAST; two rare words together (in one text of twelve, or less) need only a third.
 * - Texts with every word come first, then the higher share; a word in a heading, title or term counts a little more.
 */
(function () {
  const HAN = /\p{Script=Han}/u;
  const TOKEN = /\p{Script=Han}+|\p{Nd}+(?:[.,]\p{Nd}+)+|(?:(?!\p{Script=Han})[\p{L}\p{M}\p{N}])+/gu;
  const norm = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();

  // Words that say how something is asked, not what about.
  const STOP = new Set(('a an and check find whether agree are as at be because been being but by can cannot could did do does doing done for from get gets give gives given had has have having he her his how i if in into is it its just ' +
    'like may me might more most much must my no not of on one only or our please shall she should show so some such than that the their them then there these they this those to too two very was we were what whats ' +
    'when where which while who whose why will with would you your about after again before still yet now since until also any ask become becomes became go goes went make makes made between difference during each even ever every explain describe calculate compute find happen happens help keep keeps know let ' +
    'meant need question problem answer tell understand use used uses using vs work works s t re ll ve don doesn isn').split(' '));
  // “mean” is the average in a statistics course, unless the question ends with it: What does it mean?
  const ASKS_MEANING = /\b(what|do|does|did)\b[^.!?]*\bmeans?\W*$/i;
  const ZSTOP = new Set(('为什么 什么 怎么 怎样 怎么样 如何 哪 哪个 哪些 哪里 哪种 谁 几 多少 吗 呢 吧 啊 呀 的 地 得 了 着 过 是 不是 是不是 在 和 与 跟 同 或 或者 还是 也 就 都 而 而且 但 但是 及 以及 把 被 让 使 使得 对 对于 关于 于 由 由于 从 到 向 给 比 ' +
    '我 你 他 她 它 我们 你们 他们 它们 自己 这 那 这个 那个 这些 那些 这样 那样 这种 那种 这里 那里 一个 一种 一些 一 个 种 些 可以 可能 能 能够 会 要 应该 需要 必须 想 请 因为 所以 因此 如果 那么 时 时候 之 其 其中 等 等等 ' +
    '而不是 不能 越 越来越 直接 算 变 变得 回事 一首 有 没 没有 不 很 更 最 太 还 再 又 只 只是 才 便 即 则 并 并且 解释 说明 说说 描述 回答 计算 求 问 问题 题 意思 区别 不同 知道 明白 理解 帮 帮我 用 使用 做 来 去 说 看 看看 叫 叫做 指 指的 里 上 下 中 后 前').split(' '));

  // Cuts Chinese into words. Without the browser's own cutter, pairs of characters stand in for words.
  const cutter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
  const pairsOf = (run) => (run.length < 3 ? [run] : Array.from({ length: run.length - 1 }, (_, i) => run.slice(i, i + 2)));
  function cut(run) {
    const parts = cutter ? [...cutter.segment(run)].map((x) => x.segment) : pairsOf(run), out = [];
    let single = ''; // characters that are left over one by one stand together: 变 小
    const flush = () => { if (single) out.push(single); single = ''; };
    parts.forEach((w) => { if (ZSTOP.has(w)) flush(); else if (w.length === 1) single += w; else { flush(); out.push(w); } });
    flush();
    return out;
  }

  // What a word can be the plural, the past or the -ing form of, and the word itself. Two words are the same
  // when they have one of these in common.
  const PLAIN = new Set(['news', 'series', 'always', 'perhaps', 'species']);
  const known = new Map();
  function bases(w) {
    let out = known.get(w);
    if (out) return out;
    out = [w];
    const verb = (stem) => { if (stem.length < 3 || !/[aeiouy]/.test(stem)) return; out.push(stem, stem + 'e'); if (/([^aeiou])\1$/.test(stem)) out.push(stem.slice(0, -1)); };
    if (w.length > 3 && !PLAIN.has(w) && /^[a-z]+$/.test(w)) {
      if (/ies$/.test(w)) out.push(w.slice(0, -3) + 'y');
      else if (/s$/.test(w) && !/(ss|us|is)$/.test(w)) { out.push(w.slice(0, -1)); if (/(s|x|z|ch|sh|o)es$/.test(w)) out.push(w.slice(0, -2)); }
      if (/ied$/.test(w)) out.push(w.slice(0, -3) + 'y'); else if (/[^e]ed$/.test(w)) verb(w.slice(0, -2));
      if (/ing$/.test(w)) verb(w.slice(0, -3));
    }
    known.set(w, out);
    return out;
  }

  // ---------- a text, taken apart once ----------
  const texts = new Map();
  function take(s) {
    let x = texts.get(s);
    if (x) return x;
    const list = [], at = new Map();
    for (const m of s.matchAll(TOKEN)) {
      if (HAN.test(m[0])) continue;
      const w = norm(m[0]), i = list.length;
      list.push({ w, from: m.index, to: m.index + m[0].length });
      bases(w).forEach((b) => { const l = at.get(b); if (l) l.push(i); else at.set(b, [i]); });
    }
    x = { s, list, at };
    if (texts.size > 20000) texts.clear();
    texts.set(s, x);
    return x;
  }
  const same = (a, b) => { const l = bases(b); return bases(a).some((x) => l.includes(x)); };
  // Where one way to say a word stands in a text: { han } anywhere, { words } one after the other, { start }
  // the beginning of a word.
  function places(x, way) {
    const out = [];
    if (way.han) { for (let i = x.s.indexOf(way.han); i >= 0; i = x.s.indexOf(way.han, i + way.han.length)) out.push([i, i + way.han.length]); return out; }
    if (way.start) { x.list.forEach((k) => { if (k.w.startsWith(way.start)) out.push([k.from, k.to]); }); return out; }
    const [first, ...rest] = way.words, seen = new Set();
    bases(first).forEach((b) => (x.at.get(b) || []).forEach((i) => {
      if (seen.has(i) || !rest.every((w, k) => x.list[i + 1 + k] && same(x.list[i + 1 + k].w, w))) return;
      seen.add(i); out.push([x.list[i].from, x.list[i + rest.length].to]);
    }));
    return out;
  }

  // Whether it stands there at all: asked of every text, so it builds nothing.
  function stands(x, way) {
    if (way.han) return x.s.includes(way.han);
    if (way.start) return x.list.some((k) => k.w.startsWith(way.start));
    if (way.words.length > 1) return bases(way.words[0]).some((b) => x.at.has(b)) && places(x, way).length > 0;
    for (const b of bases(way.words[0])) if (x.at.has(b)) return true;
    return false;
  }

  // ---------- the query ----------
  const latin = (s) => [...String(s).matchAll(TOKEN)].filter((m) => !HAN.test(m[0])).map((m) => norm(m[0]));
  // Things with a name in both languages. whole: only the whole name counts (the topic words of a course).
  function names(data) {
    const put = (en, zh, whole) => ({ words: latin(en), key: latin(en).filter((w) => !STOP.has(w)), zh: String(zh || '').trim(), whole });
    return [...data.glossary.map((g) => put(g.term, g.translation, false)), ...Object.values(data.topics || {}).flat().map(([en, zh]) => put(en, zh, true))]
      .filter((n) => n.key.length && HAN.test(n.zh));
  }
  // What the student asks for: [{ word, small, ways: [{ …, worth }] }]. small: a number, or a Chinese character
  // left alone. It can add to a hit but never makes one, and one that is nowhere takes nothing away. A name in the other language is worth a little less
  // than the word itself, and a name that only contains the word less again.
  function read(data, q, typing) {
    const both = names(data), out = [], runs = [...String(q || '').slice(0, 4000).matchAll(TOKEN)].map((m) => m[0]);
    const asked = runs.filter((r) => !HAN.test(r)).map(norm);
    const put = (word, small, ways) => { if (!out.some((c) => c.word === word || (!HAN.test(word) && !HAN.test(c.word) && same(c.word, word)))) out.push({ word, small, ways }); };
    const cuts = [...new Set(both.map((n) => n.zh))].filter((z) => z.length > 1 && /^\p{Script=Han}+$/u.test(z)).sort((a, b) => b.length - a.length);
    // A name made of whole words is as good as its words (需求 价格 弹性); one that falls apart stays whole (标准误).
    const cutName = (x) => { const parts = cut(x); return cuts.includes(x) && (parts.join('') !== x || parts.some((w) => w.length < 2)) ? [x] : parts; };
    const named = cuts.length ? new RegExp(`(${cuts.join('|')})`) : null;
    runs.forEach((r, i) => {
      if (HAN.test(r)) {
        (named ? r.split(named) : [r]).filter(Boolean).flatMap(cutName).forEach((h) => put(h, h.length < 2, [{ han: h, worth: 1 }, ...both.flatMap((n) => (n.zh === h || (n.zh.includes(h) && h.length > 1 && r.includes(n.zh)) ? [{ words: n.words, worth: 0.9 }] : !n.whole && h.length > 1 && n.zh.includes(h) ? [{ words: n.words, worth: 0.6 }] : []))]));
        return;
      }
      const w = norm(r);
      if (STOP.has(w) || (/^means?$/.test(w) && ASKS_MEANING.test(q)) || (w.length < 2 && runs.length > 1)) return;
      const other = both.filter((n) => n.key.some((k) => same(k, w))).flatMap((n) => { const all = n.key.every((k) => asked.some((a) => same(a, k))); return all || !n.whole ? [{ han: n.zh, worth: all ? 0.9 : 0.6 }] : []; });
      put(w, /^[\d.,]+$/.test(w), [{ words: [w], worth: 1 }, ...other, ...(typing && i === runs.length - 1 && w.length > 1 ? [{ start: w, worth: 0.9, last: true }] : [])]);
    });
    if (out.every((c) => c.small)) out.forEach((c) => { c.small = false; });
    // The best way first, each once.
    out.forEach((c) => { const seen = new Set(); c.ways = c.ways.sort((a, b) => b.worth - a.worth).filter((w) => { const k = w.han || (w.start ? w.start + '…' : w.words.join(' ')); return !seen.has(k) && seen.add(k); }); });
    return out;
  }

  // ---------- what is searched ----------
  const spelled = (data, text) => (text.includes('[[') ? text.replace(/\[\[([scgn]:[\w-]+)\]\]/g, (_, key) => Links.titleOf(data, Links.refOf(key), Links.langOf(text))) : text);
  // The texts of a record, the one to show first. What the student wrote has one version, the sample two.
  function own(data, rec, field, lang, head) {
    const text = rec[field]; if (!text) return [];
    const zh = !(rec.written || []).includes(field) && Content.ZH[text], list = !zh ? [text] : lang === 'zh' ? [zh, text] : [text, zh];
    return list.map((s) => ({ field, head, text: spelled(data, s) }));
  }
  function collect(data, course, lang) {
    const src = new Map(data.sources.map((s) => [s.id, s])), inside = (id) => !course || id === course, out = [];
    const add = (type, rec, fields) => out.push({ type, id: rec.id, rec, fields: fields.filter((f) => f.text) });
    data.passages.forEach((p) => {
      const s = src.get(p.sourceId); if (!s || !inside(s.courseId)) return;
      const article = p.kind === 'summary', body = [{ field: 'text', text: p.text }, { field: 'zh', text: p.zh, translated: !article }, { field: 'en', text: p.en, translated: true }];
      add('passage', p, [...(article && lang === 'zh' ? [body[1], body[0]] : body), { field: 'heading', head: true, text: p.heading }, { field: 'heading', head: true, text: p.headingZh || p.headingEn }]);
    });
    data.cards.forEach((c) => { if (inside(c.courseId)) add('card', c, [...own(data, c, 'text', lang, true), ...own(data, c, 'title', lang, true), ...own(data, c, 'note', lang), ...(c.ownPoints || []).map((text) => ({ field: 'ownPoints', text }))]); });
    data.glossary.forEach((g) => { if (inside(g.courseId)) add('term', g, [{ field: 'term', head: true, text: g.term }, { field: 'translation', head: true, text: g.translation }, ...own(data, g, 'definition', lang)]); });
    data.notes.forEach((n) => { if (!course || Links.courseOf(data, { type: 'note', id: n.id }) === course) add('note', n, [...own(data, n, 'text', lang), ...own(data, n, 'title', lang, true)]); });
    data.sources.forEach((s) => { if (inside(s.courseId)) add('source', s, [{ field: 'title', head: true, text: s.title }]); });
    return out;
  }

  // ---------- the search ----------
  const LEAST = 0.42;
  const join = (list) => list.sort((a, b) => a[0] - b[0] || b[1] - a[1]).reduce((out, [a, b]) => { const l = out[out.length - 1]; if (l && a <= l[1]) l[1] = Math.max(l[1], b); else out.push([a, b]); return out; }, []);
  const LISTS = { passage: 'passages', card: 'cards', term: 'terms', note: 'notes', source: 'sources' };

  function find(data, q, { course = '', lang = 'en', typing = false } = {}) {
    const docs = collect(data, course, lang), words = read(data, q, typing), out = { passages: [], cards: [], terms: [], notes: [], sources: [] };
    const best = (x, c) => { for (const w of c.ways) if ((!w.last || c.open) && stands(x, w)) return w.worth; return 0; };
    const table = () => docs.map((d) => d.fields.map((f) => { const x = take(f.text); return words.map((c) => best(x, c)); }));
    let has = words.length ? table() : [];
    const count = (i) => has.reduce((n, fields) => n + (fields.some((f) => f[i]) ? 1 : 0), 0);
    words.forEach((c, i) => { if (!count(i) && c.ways.some((w) => w.last)) c.open = true; });
    if (words.some((c) => c.open)) has = table();
    words.forEach((c, i) => {
      const n = count(i);
      c.weight = (1 + Math.log(1 + docs.length / Math.max(1, n)) / 2) * (!c.small ? 1 : n ? 0.5 : 0);
      c.rare = !c.small && n <= Math.max(3, docs.length / 12); c.number = /^[\d.,]+$/.test(c.word);
    });
    const all = words.reduce((s, c) => s + c.weight, 0), main = words.filter((c) => !c.small).length;
    const marks = (text) => { const x = take(String(text || '')); return join(words.flatMap((c) => c.ways.filter((w) => !w.last || c.open).flatMap((w) => places(x, w)))); };

    if (words.length) docs.forEach((d, n) => {
      const worth = words.map((_, i) => Math.max(0, ...has[n].map((f) => f[i]))), got = words.filter((_, i) => worth[i]), share = words.reduce((s, c, i) => s + c.weight * worth[i], 0) / all;
      const enough = main < 3 ? share >= 0.5 : got.filter((c) => !c.number).length > 1 && (share >= LEAST || (share >= 1 / 3 && got.filter((c) => c.rare).length > 1));
      if (!enough || !got.some((c) => !c.small)) return;
      const heads = d.fields.reduce((s, f, k) => s + (f.head ? words.reduce((x, c, i) => x + (has[n][k][i] ? c.weight : 0), 0) : 0), 0) / all;
      const value = (k) => words.reduce((s, c, i) => s + c.weight * (has[n][k][i] >= 0.9 ? 1 : has[n][k][i]), 0);
      // A passage is shown by its text, also when only its heading has the words.
      const body = d.fields.map((f, k) => k).filter((k) => d.type !== 'passage' || !d.fields[k].head), k = body.reduce((a, b) => (value(b) > value(a) + 1e-9 ? b : a), body[0]), f = d.fields[k];
      if (!f) return;
      const at = marks(f.text), tops = d.type === 'passage' ? d.fields.filter((x) => x.head && marks(x.text).length) : [], top = tops.find((x) => HAN.test(x.text) === HAN.test(f.text)) || tops[0];
      out[LISTS[d.type]].push({ type: d.type, id: d.id, rec: d.rec, words: got.map((c) => c.word), every: words.every((c, i) => c.small || worth[i]), score: share + 0.15 * Math.min(1, heads), field: f.field, text: f.text, translated: !!f.translated, marks: at, ...excerpt(f.text, at), heading: top ? { text: top.text, marks: marks(top.text) } : null });
    });
    // Equal ones stay in the order of the material.
    Object.values(out).forEach((l) => l.sort((a, b) => b.every - a.every || b.score - a.score));
    return { ...out, total: Object.values(out).reduce((n, l) => n + l.length, 0), searched: docs.filter((d) => d.type === 'passage').length, words: words.map((c) => c.word), marks };
  }

  // The terms whose name, in either language, stands in a text: a problem names them among many other words.
  const named = (data, text) => data.glossary.filter((g) => { const x = take(String(text)); return [g.term, g.translation].some((n) => n && n.trim() && (HAN.test(n) ? x.s.includes(n.trim()) : latin(n).length && places(x, { words: latin(n) }).length)); });

  // There is no model in the app that could answer any question. The sample has one answer, prepared for one
  // question: it stands under that question only, and only while every passage it cites is there and in the
  // course that is searched. held: a passage is from a course that is never sent, so no model may answer.
  const bare = (s) => String(s || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}%]+/gu, '');
  function prepared(data, q, { course = '' } = {}) {
    const a = data.ai.ask, own = bare(q);
    if (!a || !own || ![a.q, Content.ZH[a.q]].some((x) => bare(x) === own)) return null;
    const ids = [...new Set(a.answer.flatMap((x) => x.anchors))], from = ids.map((id) => { const p = data.passages.find((x) => x.id === id); return p && data.sources.find((s) => s.id === p.sourceId); });
    if (!ids.length || from.some((s) => !s || (course && s.courseId !== course))) return null;
    return { ids, answer: a.answer, held: from.some((s) => (data.courses.find((c) => c.id === s.courseId) || {}).neverSend) };
  }

  // The passages for a question: the best ones, and none that is much weaker than the first.
  function closest(data, q, { not = [], limit = 5, ...where } = {}) {
    const list = find(data, q, where).passages.filter((h) => !not.includes(h.id));
    return list.filter((h) => h.score >= 0.55 * list[0].score).slice(0, limit);
  }

  // The part of a text to show: the sentence with the most marks, and its neighbours as far as there is room.
  function excerpt(text, marks, room = 260) {
    if (text.length <= room * 1.25) return { from: 0, to: text.length };
    const ends = [...text.matchAll(/[.!?]+(?=\s)|[。！？]+/g)].map((m) => m.index + m[0].length), parts = [];
    [...ends, text.length].reduce((from, to) => { if (to > from) parts.push([from + (/^\s*/.exec(text.slice(from, to))[0].length), to]); return to; }, 0);
    const n = ([a, b]) => marks.filter((m) => m[0] >= a && m[1] <= b).length;
    let i = parts.reduce((x, p, k) => (n(p) > n(parts[x]) ? k : x), 0), j = i;
    let [from, to] = parts[i];
    if (to - from > room * 1.25) {
      // One very long sentence: from a little before its first mark, cut between words.
      const m = marks.find((x) => x[0] >= from && x[1] <= to) || [from, from];
      const a = Math.max(from, Math.min(m[0] - Math.round(room / 4), to - room)), b = Math.min(to, Math.max(a + room, m[1])), cutAt = (x) => x > 0 && x < text.length && /[\p{L}\p{N}]/u.test(text[x]) && /[\p{L}\p{N}]/u.test(text[x - 1]) && !HAN.test(text[x]) && !HAN.test(text[x - 1]);
      let x = a, y = b;
      while (cutAt(x) && x > from) x -= 1;
      while (cutAt(y) && y < to) y += 1;
      return { from: x, to: y };
    }
    for (;;) {
      const next = parts[j + 1], prev = parts[i - 1];
      if (next && next[1] - from <= room) { j += 1; to = next[1]; } else if (prev && to - prev[0] <= room) { i -= 1; from = prev[0]; } else return { from, to };
    }
  }

  window.Finder = { find, closest, excerpt, named, prepared, bare };
})();
