/*
 * An article in the student's library: a source of the type "article" with its link. The app does not
 * copy the article. What the source holds as passages is
 *   kind 'summary'   one, the app's own summary, written in English (text) and Chinese (zh)
 *   kind 'pasted'    the paragraphs the student copied from the original, numbered in anchor.para. Its
 *                    translation (zh or en) is always the student's own, or there is none
 * A pasted paragraph is a passage like any other: it can be marked, noted, asked about and made a card.
 *
 * The source's pasteDraft is what stands in the paste box and is not added yet.
 *
 * Plain functions on the saved data, with no DOM access.
 */
(function () {
  const find = (data, articleId) => data.sources.find((s) => s.articleId === articleId);
  const pasted = (data, sourceId) => data.passages.filter((p) => p.sourceId === sourceId && p.kind === 'pasted');

  // Adds an article to a course. One that is in the library already stays as it is.
  function add(data, a, courseId, captured) {
    const there = find(data, a.id);
    if (there) return there;
    const id = Store.newId('s'), day = Store.today(data);
    const source = { id, courseId, type: 'article', title: a.title, language: a.lang, articleId: a.id, url: a.url, publisher: a.source, publisherZh: a.sourceZh, authors: a.authors, published: a.date, captured, pasteDraft: null, pages: 1, progress: 0, imported: day, lastOpened: day };
    data.sources.push(source);
    data.passages.push({ id: Store.newId('p'), sourceId: id, kind: 'summary', anchor: { page: 1, para: 0 }, text: a.summary.en, zh: a.summary.zh });
    return source;
  }

  // An empty line ends a paragraph. A single line end inside one is where the page was narrow: in Chinese
  // nothing stands there, in other text a space.
  const CJK = '[\\u3000-\\u9fff\\uff00-\\uffef]', JOIN = new RegExp(`(?<=${CJK})[^\\S\\n]*\\n\\s*(?=${CJK})`, 'g');
  const paragraphs = (text) => String(text).replace(/\r\n?/g, '\n').split(/\n\s*\n/).map((p) => p.trim().replace(JOIN, '').replace(/\s+/g, ' ')).filter(Boolean);
  const passage = (sourceId, text) => ({ id: Store.newId('p'), sourceId, kind: 'pasted', lang: Grade.isZh(text) ? 'zh' : 'en', anchor: { page: 1, para: 0 }, text });
  const number = (data, sourceId) => pasted(data, sourceId).forEach((p, i) => { p.anchor.para = i + 1; });

  function paste(data, sourceId, text) {
    const list = paragraphs(text).map((x) => passage(sourceId, x));
    data.passages.push(...list);
    number(data, sourceId);
    return list;
  }
  // The paragraph keeps its id, so what was made from it still leads here. More text after an empty line
  // becomes new paragraphs behind it. An empty text changes nothing. A translation is never touched, also
  // when the language changes: the reader then shows it as one from before (ReadingList.noTranslation).
  function change(data, id, text) {
    const i = data.passages.findIndex((p) => p.id === id), p = data.passages[i], [first, ...rest] = paragraphs(text);
    if (!first) return false;
    Object.assign(p, { text: first, lang: Grade.isZh(first) ? 'zh' : 'en' });
    data.passages.splice(i + 1, 0, ...rest.map((x) => passage(p.sourceId, x)));
    number(data, p.sourceId);
    return true;
  }
  // The paragraph goes, and with it the student's translation, so the question before says that. Cards,
  // notes, highlights and terms made from it stay.
  function remove(data, id) {
    const { sourceId } = data.passages.find((p) => p.id === id);
    data.passages = data.passages.filter((p) => p.id !== id);
    number(data, sourceId);
  }
  // The student's own translation, in the other language than the paragraph. An empty one takes it away.
  function translate(data, id, text) {
    const p = data.passages.find((x) => x.id === id);
    p[p.lang === 'zh' ? 'en' : 'zh'] = String(text).trim() || null;
  }

  window.ArticleSource = { find, number, pasted, add, paragraphs, paste, change, remove, translate };
})();
