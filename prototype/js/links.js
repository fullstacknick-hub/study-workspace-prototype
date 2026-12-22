/*
 * Links between what the student has: sources, cards, terms and notes. Plain functions with no DOM
 * access, like domain.js: parsing, the index of names, backlinks, unlinked mentions, rename, suggestions.
 *
 * A ref is { type, id }, type one of source | card | term | note. A link is stored by id, [[c:c2]], so a
 * new name needs no change in any text. A field shows it by name, [[Elasticity]]: toEdit and toStored
 * go between the two. A name nobody has stays in the text as [[…]] and starts to work when something
 * gets that name. Links stand in the student's own texts: a note, and the note on a card.
 *
 *   Links.edges(data)        [{ from, to, kind: 'link' | 'anchor' }], refs on both ends (graph.js)
 *   Links.titleOf(data, ref) the name to show for it
 *   Links.routeOf(ref)       { name, params } of its page, for App.go
 *   Links.courseOf(data, ref) the id of its course, or null (a note can be without one)
 */
(function () {
  const CODE = { source: 's', card: 'c', term: 'g', note: 'n' };
  const TYPE = Object.fromEntries(Object.entries(CODE).map(([t, c]) => [c, t]));
  const LIST = { source: 'sources', card: 'cards', term: 'glossary', note: 'notes' };
  const keyOf = (ref) => `${CODE[ref.type]}:${ref.id}`;
  const refOf = (key) => ({ type: TYPE[String(key)[0]], id: String(key).slice(2) });
  const tokenOf = (ref) => `[[${keyOf(ref)}]]`;
  const TOKEN = /\[\[([scgn]):([\w-]+)\]\]/y;
  const hasHan = (s) => /[\u3400-\u9fff]/.test(s);
  const uiLang = () => (window.I18n && I18n.lang === 'zh' ? 'zh' : 'en');
  const same = (a, b) => a.type === b.type && a.id === b.id;
  const recordOf = (data, ref) => data[LIST[ref.type]].find((x) => x.id === ref.id);
  const norm = (s) => String(s).trim().replace(/\s+/g, ' ').toLowerCase();

  // ---------- names ----------
  // A card or note without a title goes by its first words.
  function short(text) {
    const s = String(text || '').replace(/\[\[|\]\]/g, '').trim().split('\n')[0];
    let n = 0, room = 44; // Latin letters; a Chinese character takes the place of two
    while (n < s.length && (room -= hasHan(s[n]) ? 2 : 1) >= 0) n += 1;
    const inWord = n < s.length && /\w/.test(s[n]) && /\w/.test(s[n - 1]), cut = s.slice(0, n).replace(inWord ? /\w+$/ : /$/, '');
    return n < s.length ? cut.replace(/[\s,;:，；：、]+$/, '') + '…' : s.replace(/[.。]$/, '');
  }
  const zhOf = (rec, field) => (!(rec.written || []).includes(field) && Content.ZH[rec[field]]) || rec[field] || '';
  // Both names of a record. Only a term has two of its own; the sample's cards and notes have a Chinese
  // version. inner: the name stands in another one, which ends what could go round in a circle.
  function names(data, type, rec, inner) {
    if (type === 'source') return { en: rec.title, zh: rec.title };
    if (type === 'term') return { en: rec.term || rec.translation, zh: rec.translation || rec.term };
    if (rec.title) return { en: rec.title, zh: zhOf(rec, 'title') };
    // The first words of a note can hold a link, which shows as the name it leads to.
    const nameAt = (token, lang) => {
      const ref = refOf(token.slice(2, -2)), to = !inner && recordOf(data, ref), own = to ? names(data, ref.type, to, true) : (data.gone || {})[keyOf(ref)];
      return own ? own[lang] : '…';
    };
    const plain = (s, lang) => s.replace(/\[\[[scgn]:[\w-]+\]\]/g, (token) => nameAt(token, lang));
    return { en: short(plain(rec.text || '', 'en')), zh: short(plain(zhOf(rec, 'text'), 'zh')) };
  }
  // The language a text is written in decides which name a link in it shows; the interface decides for a
  // text that has no words of its own yet.
  const langOf = (text) => { const s = String(text || '').replace(/\[\[.*?\]\]/g, ''), han = (s.match(/[\u3400-\u9fff]/g) || []).length, latin = (s.match(/[A-Za-z]+/g) || []).length; return han > latin ? 'zh' : latin ? 'en' : uiLang(); };

  // Everything that can be linked, by key and by name. Made anew for each task: names change at any time.
  function index(data) {
    const items = new Map(), byName = new Map();
    const put = (name, ref) => { const k = norm(name); if (!k) return; const list = byName.get(k) || []; if (!list.some((r) => same(r, ref))) byName.set(k, [...list, ref]); };
    Object.entries(LIST).forEach(([type, list]) => data[list].forEach((rec) => {
      const ref = { type, id: rec.id }, n = names(data, type, rec);
      items.set(keyOf(ref), { ref, rec, names: n });
      put(n.en, ref); put(n.zh, ref);
    }));
    const ix = { data, items, byName, gone: data.gone || {}, labels: new Map() };
    // Names that several things share get the kind behind them, and a number where that is not enough.
    byName.forEach((refs) => {
      if (refs.length < 2) return;
      refs.forEach((ref) => {
        const kin = refs.filter((r) => r.type === ref.type), n = kin.length > 1 ? ` ${kin.indexOf(ref) + 1}` : '';
        Object.values(KINDS[ref.type]).forEach((kind) => { const { names: own } = items.get(keyOf(ref)); [own.en, own.zh].forEach((name) => ix.labels.set(norm(`${name} · ${kind}${n}`), ref)); });
      });
    });
    return ix;
  }
  const KINDS = { source: { en: 'source', zh: '资料' }, card: { en: 'card', zh: '卡片' }, term: { en: 'term', zh: '术语' }, note: { en: 'note', zh: '笔记' } };
  const find = (ix, name) => { const k = norm(name), one = ix.labels.get(k); return one ? [one] : ix.byName.get(k) || []; };
  const nameIn = (ix, ref, lang = uiLang()) => { const it = ix.items.get(keyOf(ref)) || { names: ix.gone[keyOf(ref)] }; return it.names ? it.names[lang] : ''; };
  // The name as it is written between the brackets: exact, also when several things share it.
  function label(ix, ref, lang = uiLang()) {
    const name = nameIn(ix, ref, lang), refs = ix.byName.get(norm(name)) || [];
    if (refs.length < 2) return name;
    const kin = refs.filter((r) => r.type === ref.type);
    return `${name} · ${KINDS[ref.type][lang]}${kin.length > 1 ? ` ${kin.findIndex((r) => same(r, ref)) + 1}` : ''}`;
  }
  const titleOf = (data, ref, lang) => { const rec = recordOf(data, ref); return rec ? names(data, ref.type, rec)[lang || uiLang()] : ((data.gone || {})[keyOf(ref)] || {})[lang || uiLang()] || ''; };

  // A note on a passage belongs to the course of its source until the student says otherwise.
  function courseOf(data, ref) {
    const rec = recordOf(data, ref) || {}, there = (id) => (data.courses.some((c) => c.id === id) ? id : null); // it may be deleted
    if (rec.courseId !== undefined || !rec.passageId) return there(rec.courseId);
    const from = data.passages.find((p) => p.id === rec.passageId), src = from && data.sources.find((s) => s.id === from.sourceId);
    return src ? there(src.courseId) : null;
  }

  // ---------- reading a text ----------
  // Parts of a text, stored or typed, in order, each with its place (at) and the characters it stands for (raw):
  //   { text }              plain words
  //   { ref }               a link
  //   { miss, many, gone }  [[…]] that leads nowhere: nobody has the name, several have it, or it was deleted
  function parse(ix, text) {
    const s = String(text || ''), out = [];
    let done = 0, from = 0;
    const put = (at, raw, part) => {
      if (at > done) out.push({ at: done, raw: s.slice(done, at), text: s.slice(done, at) });
      out.push(Object.assign({ at, raw }, part)); done = from = at + raw.length;
    };
    for (let i = s.indexOf('[['); i >= 0; i = s.indexOf('[[', from)) {
      TOKEN.lastIndex = i;
      const tok = TOKEN.exec(s), ref = tok && { type: TYPE[tok[1]], id: tok[2] };
      if (ref && ix.items.has(keyOf(ref))) { put(i, tok[0], { ref }); continue; }
      if (ref && ix.gone[keyOf(ref)]) { put(i, tok[0], { miss: nameIn(ix, ref, langOf(s)), gone: ref, many: [] }); continue; }
      // A name can hold brackets itself, so the longest one that is known counts, then the shortest of any kind.
      const stop = s.indexOf('\n', i), ends = [];
      for (let e = s.indexOf(']]', i + 2); e >= 0 && (stop < 0 || e < stop); e = s.indexOf(']]', e + 1)) ends.push(e);
      const known = ends.slice().reverse().find((e) => find(ix, s.slice(i + 2, e)).length), e = known ?? ends[0];
      const name = e === undefined ? '' : s.slice(i + 2, e);
      if (!name.trim() || (known === undefined && name.includes('[['))) { from = i + 2; continue; }
      const refs = find(ix, name);
      put(i, s.slice(i, e + 2), refs.length === 1 ? { ref: refs[0] } : { miss: name.trim(), many: refs });
    }
    if (done < s.length) out.push({ at: done, raw: s.slice(done), text: s.slice(done) });
    return out;
  }
  const goneRef = (ix, name) => { const k = Object.keys(ix.gone).find((g) => Object.values(ix.gone[g]).some((n) => norm(n) === norm(name))); return k && { type: TYPE[k[0]], id: k.slice(2) }; };
  // From the field to the record, and back. A Chinese keyboard writes the brackets as 【【 and 】】.
  function toStored(data, text) {
    const ix = index(data);
    return parse(ix, text.replace(/【【([^【】\n]+)】】/g, '[[$1]]')).map((p) => {
      const ref = p.ref || p.gone || (p.miss && !p.many.length && goneRef(ix, p.miss));
      return ref ? tokenOf(ref) : p.raw;
    }).join('');
  }
  function toEdit(data, text) {
    const ix = index(data), lang = langOf(text);
    return parse(ix, text).map((p) => (p.ref ? `[[${label(ix, p.ref, lang)}]]` : p.gone ? `[[${p.miss}]]` : p.raw)).join('');
  }
  // Without brackets, for rows, titles and the search.
  const wordsOf = (ix, parts, lang) => parts.map((p) => (p.ref ? nameIn(ix, p.ref, lang) : p.miss || p.text)).join('');
  const plain = (data, text) => { const ix = index(data); return wordsOf(ix, parse(ix, text), langOf(text)); };

  // ---------- who links, who only mentions ----------
  const FIELD = { note: 'text', card: 'note' }; // the one text of a record that can hold links
  const shown = (rec, field) => Content.of(rec, field) || '';
  const ownTexts = (data) => Object.entries(FIELD).flatMap(([type, field]) => data[LIST[type]].filter((r) => r[field]).map((rec) => ({ ref: { type, id: rec.id }, field, text: shown(rec, field), rec })));

  function edges(data) {
    const ix = index(data), out = [], seen = new Set();
    const put = (from, to, kind) => {
      const k = `${keyOf(from)}>${keyOf(to)}:${kind}`;
      if (seen.has(k) || same(from, to) || !ix.items.has(keyOf(to))) return;
      seen.add(k); out.push({ from, to, kind });
    };
    ownTexts(data).forEach((o) => parse(ix, o.text).forEach((p) => { if (p.ref) put(o.ref, p.ref, 'link'); }));
    const from = new Map(data.passages.map((p) => [p.id, p.sourceId]));
    const anchor = (ref, ids) => ids.forEach((id) => { if (from.has(id)) put(ref, { type: 'source', id: from.get(id) }, 'anchor'); });
    data.cards.forEach((c) => anchor({ type: 'card', id: c.id }, c.anchors));
    data.glossary.forEach((g) => anchor({ type: 'term', id: g.id }, g.anchors));
    data.notes.forEach((n) => anchor({ type: 'note', id: n.id }, n.passageId ? [n.passageId] : []));
    return out;
  }

  // A text in one line. Chinese takes no space where a line ended.
  const line = (s) => s.replace(/([\u3400-\u9fff\u3000-\u303f\uff00-\uffef])\s*\n\s*/g, '$1').replace(/\s+/g, ' ');
  // The words around a hit, cut at a space or at any Chinese character: { before, hit, after }.
  function excerpt(before, hit, after, room = 36) {
    const b = line(before), a = line(after), zh = hasHan(b + a), n = zh ? room / 2 : room;
    const cutB = b.length <= n ? b : '…' + (zh ? b.slice(-n) : b.slice(-n).replace(/^\S*\s/, ''));
    const cutA = a.length <= n ? a : (zh ? a.slice(0, n) : a.slice(0, n).replace(/\s\S*$/, '')) + '…';
    return { before: cutB, hit, after: cutA };
  }
  // Every text that links to ref, once each, with the words around its first link.
  function backlinks(data, ref) {
    const ix = index(data);
    return ownTexts(data).filter((o) => !same(o.ref, ref)).map((o) => {
      const parts = parse(ix, o.text), lang = langOf(o.text), i = parts.findIndex((p) => p.ref && same(p.ref, ref));
      return i < 0 ? null : { ref: o.ref, ...excerpt(wordsOf(ix, parts.slice(0, i), lang), nameIn(ix, ref, lang), wordsOf(ix, parts.slice(i + 1), lang)) };
    }).filter(Boolean);
  }

  // A name is looked for as a whole word where it is Latin, anywhere where it is Chinese. Two characters
  // or three letters are the least, or every page would be full of chance hits.
  const countable = (name) => !name.endsWith('…') && ((name.match(/[\u3400-\u9fff]/g) || []).length >= 2 || (name.match(/\p{Script=Latin}/gu) || []).length >= 3);
  const LATIN = /[\p{Script=Latin}\p{N}]/u;
  const pattern = (name) => (LATIN.test(name[0]) ? '(?<![\\p{Script=Latin}\\p{N}])' : '') + name.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&').replace(/ /g, '\\s+') + (LATIN.test(name[name.length - 1]) ? '(?![\\p{Script=Latin}\\p{N}])' : '');
  // Places where a text names ref without a link. All names are looked for at once, the longest first, so
  // "需求价格弹性" is never taken for "弹性", nor "price elasticity of demand" for "elasticity".
  function mentions(data, ref) {
    const ix = index(data), it = ix.items.get(keyOf(ref));
    if (!it) return [];
    const mine = [...new Set([it.names.en, it.names.zh].map(norm))].filter(countable);
    if (!mine.length) return [];
    const every = [...ix.byName.keys()].filter(countable).sort((a, b) => b.length - a.length);
    const any = new RegExp(every.map(pattern).join('|'), 'giu');
    const look = (where, text) => {
      const low = norm(text);
      if (!mine.some((m) => low.includes(m))) return [];
      const parts = where.field ? parse(ix, text) : [{ at: 0, text, raw: text }], lang = langOf(text);
      return parts.flatMap((p, i) => (p.text === undefined ? [] : [...p.text.matchAll(any)].filter((m) => mine.includes(norm(m[0]))).map((m) => ({
        ...where, at: p.at + m.index, len: m[0].length,
        ...excerpt(wordsOf(ix, parts.slice(0, i), lang) + p.text.slice(0, m.index), m[0], p.text.slice(m.index + m[0].length) + wordsOf(ix, parts.slice(i + 1), lang)),
      }))));
    };
    return [
      ...ownTexts(data).filter((o) => !same(o.ref, ref)).flatMap((o) => look({ ref: o.ref, field: o.field }, o.text)),
      ...data.cards.filter((c) => !same({ type: 'card', id: c.id }, ref)).flatMap((c) => look({ ref: { type: 'card', id: c.id } }, shown(c, 'text')).slice(0, 1)),
      ...data.passages.filter((p) => !(ref.type === 'source' && p.sourceId === ref.id)).flatMap((p) => look({ passage: p.id }, p.kind === 'summary' && uiLang() === 'zh' ? p.zh : p.text).slice(0, 1)),
    ];
  }

  // ---------- changes ----------
  // What the student wrote shows as written in both languages from then on (Content.of).
  function write(rec, values, local = true) {
    Object.entries(values).forEach(([field, value]) => {
      if (value === (rec[field] || '') || (local && value === shown(rec, field))) return;
      rec[field] = value;
      rec.written = [...new Set([...(rec.written || []), field])];
    });
  }
  const writeText = (data, ref, text) => write(recordOf(data, ref), { [FIELD[ref.type]]: text });
  // Links typed by name get their ids, so a new name or a namesake does not break them. The forms that
  // are not saved yet count too (link-pages.js).
  function settle(data) {
    const all = [...ownTexts(data).map(({ rec, field }) => [rec, field]), ...Object.values(data.drafts || {}).flatMap((d) => [d.now, d.was].flatMap((own) => Object.values(FIELD).filter((f) => own[f]).map((f) => [own, f])))];
    all.forEach(([own, field]) => { const now = toStored(data, own[field]); if (now !== own[field]) own[field] = now; });
  }
  // values: { title } or, for a term, { term, translation }.
  function rename(data, ref, values) { settle(data); write(recordOf(data, ref), values, ref.type in FIELD); settle(data); }
  // A note or card goes; the texts that link to it keep its name.
  function remove(data, ref) {
    settle(data);
    const list = data[LIST[ref.type]], i = list.findIndex((x) => x.id === ref.id);
    if (i < 0) return;
    data.gone = Object.assign({}, data.gone, { [keyOf(ref)]: names(data, ref.type, list[i]) });
    list.splice(i, 1);
  }
  // Turns a mention into a link. False when the text is not what it was when the list was drawn.
  function linkMention(data, ref, { ref: from, at, hit }) {
    const text = shown(recordOf(data, from), FIELD[from.type]);
    if (text.substr(at, hit.length) !== hit) return false;
    writeText(data, from, text.slice(0, at) + tokenOf(ref) + text.slice(at + hit.length));
    return true;
  }
  // Gives a [[…]] that leads nowhere a place to go.
  function repair(data, from, raw, ref) { if (recordOf(data, from)) writeText(data, from, shown(recordOf(data, from), FIELD[from.type]).split(raw).join(tokenOf(ref))); }

  // ---------- suggestions while typing ----------
  // The [[ that is open before the caret: { at, q, end, closed }. The Chinese keyboard writes 【【. Where the
  // link has its ]] already, end is behind it: what is chosen then takes the place of all of it.
  function open(text, caret) {
    const m = /(?:\[\[|【【)([^\n]{0,60})$/.exec(text.slice(0, caret));
    if (!m) return null;
    const at = Math.max(text.lastIndexOf('[[', caret - 2), text.lastIndexOf('【【', caret - 2)), q = text.slice(at + 2, caret);
    if (/\]\]|】】/.test(q)) return null;
    const rest = /^(?:(?!\[\[|【【)[^\n])*?(?:\]\]|】】)/.exec(text.slice(caret));
    return { at, q, end: caret + (rest ? rest[0].length : 0), closed: !!rest };
  }
  // Names that start with the words come first, then words inside a name, then any part of it; in each the
  // student's course first, then the shorter name.
  function suggest(data, q, { courseId, not, limit = 8 } = {}) {
    const ix = index(data), want = norm(q), zh = uiLang() === 'zh';
    const rank = (name) => { const n = norm(name), i = n.indexOf(want); return i < 0 ? 9 : i === 0 ? 0 : hasHan(want) || /[^\p{L}\p{N}]/u.test(n[i - 1]) ? 1 : 2; };
    return [...ix.items.values()].filter((x) => !(not && same(x.ref, not)) && (x.names.en || x.names.zh)).map((x, i) => {
      const a = rank(x.names[zh ? 'zh' : 'en']), b = rank(x.names[zh ? 'en' : 'zh']);
      return { ref: x.ref, name: x.names[zh ? 'zh' : 'en'], other: x.names.en === x.names.zh ? '' : x.names[zh ? 'en' : 'zh'], label: label(ix, x.ref), score: [Math.min(a, b), x.rec.courseId === courseId ? 0 : 1, want ? x.names[zh ? 'zh' : 'en'].length : i] };
    }).filter((x) => x.score[0] < 9).sort((a, b) => a.score[0] - b.score[0] || a.score[1] - b.score[1] || a.score[2] - b.score[2]).slice(0, limit);
  }

  const PAGE = { source: ['source', 'sourceId'], card: ['cardinfo', 'cardId'], term: ['term', 'termId'], note: ['note', 'noteId'] };
  const routeOf = (ref) => ({ name: PAGE[ref.type][0], params: { [PAGE[ref.type][1]]: ref.id } });

  window.Links = { keyOf, refOf, same, recordOf, index, label, short, titleOf, courseOf, langOf, parse, toStored, toEdit, plain, line, edges, backlinks, mentions, write, settle, rename, remove, linkMention, repair, open, suggest, routeOf, FIELD };
})();
