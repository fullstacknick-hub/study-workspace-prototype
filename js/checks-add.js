/*
 * The checks of js/import.js and of data that begins with the student's own material. They use the tools of
 * checks.js and run with its checks. The files are made here from bytes, so no file of anybody is needed.
 */
(function () {
  const { add, same, ok, none } = Checks;
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const bytes = (s) => new TextEncoder().encode(s);
  const file = (name, body) => { const blob = new Blob([typeof body === 'string' ? bytes(body) : body]); return Object.assign(blob, { name }); };
  const texts = (r) => r.passages.map((p) => p.text);
  const refused = async (input, code) => { let got = 'nothing'; try { await Import.read(input); } catch (e) { got = e.code || String(e); } same(got, code, input.name || 'pasted text'); };

  // A zip whose parts are stored as they are, or squeezed; more changes the fields of its headers.
  async function squeeze(b) { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); }
  async function zip(parts, { small = false, flags = 0, says } = {}) {
    const out = [], dir = [];
    let at = 0;
    const put = (list, b) => { list.push(b); return b.length; };
    const head = (n, fill) => { const b = new Uint8Array(n); fill(new DataView(b.buffer)); return b; };
    for (const [name, body] of Object.entries(parts)) {
      const raw = typeof body === 'string' ? bytes(body) : body, b = small ? await squeeze(raw) : raw, n = bytes(name), how = small ? 8 : 0;
      put(dir, head(46, (d) => { d.setUint32(0, 0x02014b50, true); d.setUint16(8, flags, true); d.setUint16(10, how, true); d.setUint32(20, b.length, true); d.setUint32(24, says ?? raw.length, true); d.setUint16(28, n.length, true); d.setUint32(42, at, true); })); put(dir, n);
      at += put(out, head(30, (d) => { d.setUint32(0, 0x04034b50, true); d.setUint16(8, how, true); d.setUint16(26, n.length, true); })); at += put(out, n); at += put(out, b);
    }
    const size = dir.reduce((s, b) => s + b.length, 0), count = Object.keys(parts).length;
    const end = head(22, (d) => { d.setUint32(0, 0x06054b50, true); d.setUint16(8, count, true); d.setUint16(10, count, true); d.setUint32(12, size, true); d.setUint32(16, at, true); });
    return new Uint8Array(await new Blob([...out, ...dir, end]).arrayBuffer());
  }
  const W = (body) => `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="w" xmlns:mc="mc"><w:body>${body}<w:sectPr/></w:body></w:document>`;
  const P = (text, more = '') => `<w:p>${more && `<w:pPr>${more}</w:pPr>`}<w:r><w:t xml:space="preserve">${text}</w:t></w:r></w:p>`;
  const STYLES = '<w:styles xmlns:w="w"><w:style w:styleId="berschrift1"><w:name w:val="heading 1"/></w:style></w:styles>';
  const docx = (body, more) => zip({ 'word/document.xml': W(body), 'word/styles.xml': STYLES, 'docProps/core.xml': '<c xmlns:dc="dc"><dc:title>Notes &amp; terms</dc:title></c>' }, more);
  const shape = (role, ...lines) => `<p:sp><p:nvSpPr><p:nvPr>${role ? `<p:ph type="${role}"/>` : ''}</p:nvPr></p:nvSpPr><p:txBody>${lines.map((l) => `<a:p><a:r><a:t>${l}</a:t></a:r></a:p>`).join('')}</p:txBody></p:sp>`;
  const slide = (...shapes) => `<p:sld xmlns:p="p" xmlns:a="a"><p:cSld><p:spTree>${shapes.join('')}</p:spTree></p:cSld></p:sld>`;

  // ---------- text ----------
  add('own material', 'Pasted text: an empty line ends a paragraph, a narrow page does not, and a text with one paragraph on each line keeps them', async () => {
    const wrapped = await Import.read({ text: 'The demand curve slopes down because buyers want\r\nless of a good when its price rises, all else be-\r\ning equal.\r\n\r\nA second paragraph.' });
    same([wrapped.kind, wrapped.type, wrapped.pages, wrapped.language, wrapped.cut], ['paste', 'text', 1, 'en', false], 'what it is');
    same(texts(wrapped), ['The demand curve slopes down because buyers want less of a good when its price rises, all else being equal.', 'A second paragraph.'], 'joined lines');
    const zh = await Import.read({ text: '需求是消费者愿意购买的数量。\n供给是生产者愿意出售的数量，它随价格上升而增加。\n均衡价格由两者共同决定。' });
    same([zh.language, zh.passages.length], ['zh', 3], 'a line for each paragraph');
    same(texts(await Import.read({ text: 'Buy milk.\nCall Anna.' })).length, 2, 'two short lines');
  });
  add('own material', 'Markdown: headings label the passage under them and give the contents, marks go, code and lists stay', async () => {
    const r = await Import.read(file('week_2.md', '---\ntags: x\n---\n# Week 2\n\n## Supply\nThe **supply** curve, see [the book](https://example.org).\n\n- one\n- two\n\n## Demand\n```\na ** b\n```\n'));
    same([r.title, r.kind, r.outline.map((o) => o.title)], ['Week 2', 'md', ['Week 2', 'Supply', 'Demand']], 'title and contents');
    same(r.passages.map((p) => [p.heading || '', p.text]), [['Supply', 'The supply curve, see the book.'], ['', '• one'], ['', '• two'], ['Demand', 'a ** b']], 'passages');
    same((await Import.read(file('a.md', '---\n# Week 1\n\nAll about supply.\n\n---\n# Week 2\n\nAll about demand.\n'))).passages.map((p) => p.text), ['All about supply.', 'All about demand.'], 'dashes that part a text take nothing away');
    same(texts(await Import.read({ text: 'x**2 + y**2 = 1' })), ['x**2 + y**2 = 1'], 'plain text is left as it is');
  });
  add('own material', 'A text file: UTF-8 first, then GB 18030, UTF-16 and Western files; one with other bytes is refused', async () => {
    const gbk = new Uint8Array([0xb9, 0xa9, 0xb8, 0xf8, 0xba, 0xcd, 0xd0, 0xe8, 0xc7, 0xf3]); // 供给和需求
    same([texts(await Import.read(file('a.txt', gbk))), (await Import.read(file('第三讲.txt', gbk))).title], [['供给和需求'], '第三讲'], 'GB 18030');
    same(texts(await Import.read(file('a.txt', new Uint8Array([0xff, 0xfe, 0x9b, 0x4f, 0xd9, 0x7e])))), ['供给'], 'UTF-16');
    same(texts(await Import.read(file('a.txt', new Uint8Array([0x43, 0x61, 0x66, 0xe9, 0x20, 0x63, 0x6c, 0x6f, 0x73, 0x65, 0x64])))), ['Café closed'], 'Western');
    const en = [...new TextEncoder().encode('The quantity that sellers offer at each price, all else being equal: ')], zh = [...new TextEncoder().encode('供给和需求决定价格，价格也影响需求。这是第一段。')];
    same(texts(await Import.read(file('a.txt', new Uint8Array([...en, ...gbk])))), ['The quantity that sellers offer at each price, all else being equal: 供给和需求'], 'GB 18030 with little Chinese');
    same(texts(await Import.read(file('a.txt', new Uint8Array([...zh, 0xff, ...zh])))).join('').startsWith('供给和需求决定价格'), true, 'one broken byte in UTF-8');
    await refused(file('a.txt', new Uint8Array([65, 0, 66, 0, 67])), 'broken');
  });
  add('own material', 'What cannot be read is refused with its reason: empty, another kind, a picture, an old format, too large', async () => {
    await refused({ text: '  \n\n ' }, 'empty'); await refused(file('a.txt', ''), 'empty'); await refused(file('a.md', '---\n\n'), 'empty');
    await refused(file('a.xyz', 'x'), 'type'); await refused(file('a.JPG', 'x'), 'image'); await refused(file('a.doc', 'x'), 'old'); await refused(file('a.ppt', 'x'), 'old');
    await refused({ name: 'a.pdf', size: Import.MAX.file + 1 }, 'big');
    await refused({ text: 'word '.repeat(Import.MAX.text / 5 + 1) }, 'long');
  });
  add('own material', 'A long text gets pages, loses no word, and no passage is too long; odd text is read at once', async () => {
    const words = Array.from({ length: 9000 }, (_, i) => 'w' + i), paras = Array.from({ length: 60 }, (_, i) => words.slice(i * 150, (i + 1) * 150).join(' ') + '.');
    const r = await Import.read({ text: paras.join('\n\n') });
    ok(r.cut && r.pages > 10 && Math.max(...r.passages.map((p) => p.text.length)) <= 1300, `${r.pages} pages`);
    same(texts(r).join(' ').replace(/\./g, ''), words.join(' '), 'the words');
    ok(r.passages.every((p, i, all) => !i || p.page - all[i - 1].page <= 1), 'a page is left out');
    const t0 = Date.now();
    for (const odd of ['[', '*', '-', '|', '# ', '**a __b ', '—', '1 ', ' \n', '“']) await Import.read(file('a.md', 'x' + odd.repeat(1e5 / odd.length) + 'y'));
    ok(Date.now() - t0 < 4000, `it took ${Date.now() - t0} ms`);
  });
  add('own material', 'The code in the name of a file finds its course, and only the whole code', () => {
    const list = [{ id: 'a', code: 'EC1101' }, { id: 'b', code: 'EC1101E' }, { id: 'c', code: '' }, { id: 'd', code: null }], of = (name) => (Import.courseIn(name, list) || {}).id;
    same(['ec1101e_lecture6.pdf', 'EC 1101 notes.docx', 'EC11012.pdf', 'SEC1101.pdf', 'notes.txt'].map(of), ['b', 'a', undefined, undefined, undefined], 'courses');
  });

  // ---------- Word and PowerPoint ----------
  add('own material', 'Word: title, headings, lists, tables, text boxes and page breaks; deleted words and codes stay out', async () => {
    const body = P('Supply', '<w:pStyle w:val="berschrift1"/>') + P('A &lt;b&gt; &#x4F9B;') + P('one', '<w:numPr/>')
      + '<w:p><w:r><w:t>Kept</w:t></w:r><w:del><w:r><w:t> gone</w:t></w:r></w:del><w:r><w:instrText>PAGE</w:instrText></w:r><w:r><w:br w:type="page"/><w:t> after</w:t></w:r></w:p>'
      + `<w:tbl><w:tr><w:tc>${P('a')}</w:tc><w:tc>${P('b')}</w:tc></w:tr></w:tbl>`
      + `<w:p><w:r><mc:AlternateContent><mc:Choice><w:txbxContent>${P('In a box')}</w:txbxContent></mc:Choice><mc:Fallback>${P('In a box')}</mc:Fallback></mc:AlternateContent></w:r></w:p>`;
    for (const small of [false, true]) {
      const r = await Import.read(file('x.docx', await docx(body, { small })));
      same([r.kind, r.title, r.pages, r.cut, r.outline], ['docx', 'Notes & terms', 2, false, [{ title: 'Supply', page: 1 }]], 'the document');
      same(r.passages.map((p) => [p.page, p.heading || '', p.text]), [[1, 'Supply', 'A <b> 供'], [1, '', '• one'], [1, '', 'Kept after'], [2, '', 'a | b'], [2, '', 'In a box']], 'passages');
    }
  });
  add('own material', 'PowerPoint: the slides in the order they are shown, their titles as contents, no footers', async () => {
    const parts = {
      'ppt/presentation.xml': '<p:presentation xmlns:p="p" xmlns:r="r"><p:sldIdLst><p:sldId id="256" r:id="rId3"/><p:sldId id="257" r:id="rId2"/></p:sldIdLst></p:presentation>',
      'ppt/_rels/presentation.xml.rels': '<Relationships><Relationship Id="rId2" Target="slides/slide1.xml"/><Relationship Id="rId3" Target="/ppt/slides/slide2.xml"/></Relationships>',
      'ppt/slides/slide1.xml': slide(shape('body', 'Point one', 'Point two'), shape('sldNum', '2'), shape('ftr', 'EC1101E')),
      'ppt/slides/slide2.xml': slide(shape('body', 'It comes first'), shape('title', 'What demand is')),
    };
    const r = await Import.read(file('lecture-6-demand.pptx', await zip(parts, { small: true })));
    same([r.title, r.type, r.pages, r.outline], ['lecture 6 demand', 'slides', 2, [{ title: 'What demand is', page: 1 }]], 'the slides');
    same(r.passages.map((p) => [p.page, p.heading || '', p.text]), [[1, 'What demand is', 'It comes first'], [2, '', 'Point one'], [2, '', 'Point two']], 'passages');
  });
  add('own material', 'A broken, locked or swollen file is refused, whatever its headers say', async () => {
    const good = await docx(P('Text')), x = (parts, more) => zip({ 'word/document.xml': W(P('Text')), ...parts }, more).then((b) => file('x.docx', b));
    await refused(file('x.docx', 'not a zip'), 'broken'); await refused(file('x.docx', good.slice(0, good.length - 30)), 'broken');
    await refused(file('x.docx', new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 1, 2, 3, 4])), 'locked'); await refused(await x({}, { flags: 1 }), 'locked');
    await refused(await zip({ 'other.xml': '<a/>' }).then((b) => file('x.docx', b)), 'broken');
    for (const bad of ['<a><b></a>', '<a', '<!DOCTYPE a [<!ENTITY x "y">]><a>&x;</a>', '<a>'.repeat(5000), '<!--', '']) await refused(await x({ 'word/document.xml': bad }), 'broken');
    await refused(await x({ 'word/document.xml': W('') }), 'empty');
    const damaged = await docx(P('Text'), { small: true }); damaged.fill(0xff, 47, 90);
    await refused(file('x.docx', damaged), 'broken');
    // 40 MB of blanks in a few kilobytes, with a header that says it is ten bytes
    const bomb = await x({ 'word/document.xml': new Uint8Array(40 * 1024 * 1024).fill(32) }, { small: true, says: 10 });
    ok(bomb.size < 1e5, 'the file is not small'); await refused(bomb, 'big');
    await refused(await zip(Object.fromEntries(Array.from({ length: Import.MAX.parts + 1 }, (_, i) => ['p' + i, '']))).then((b) => file('x.docx', b)), 'big');
  });

  // ---------- the lines of a PDF ----------
  add('own material', 'PDF: lines become paragraphs, large ones headings; page numbers and what every page repeats are left out', () => {
    const line = (text, y, h = 10, x = 50, x2 = 500) => ({ text, x, x2, y, h, edge: y < 80 || y > 730, key: y < 80 || y > 730 ? text.replace(/\d+/g, '#').toLowerCase() : '' });
    const page = (n) => [line('Chapter 5 · Elasticity', 40), line('Heading ' + 'abcdef'[n], 120, 16, 50, 160), line('First line of a paragraph that', 150), line('goes on here.', 162, 10, 50, 120), line('Another one starts after a gap.', 190), line(String(n + 1), 760, 10, 290, 300)];
    const b = Import.pageBlocks([0, 1, 2, 3, 4].map(page));
    same(b.filter((x) => x.page === 2).map((x) => [x.heading, x.text]), [[true, 'Heading b'], [false, 'First line of a paragraph that goes on here.'], [false, 'Another one starts after a gap.']], 'page 2');
    same(Import.pageBlocks([[], page(0)]).filter((x) => x.page === 1), [], 'a page without text');
  });

  // ---------- data of the student's own ----------
  const IDS = (d) => new Set(Object.entries(d).filter(([, v]) => Array.isArray(v)).flatMap(([, v]) => v.map((x) => x.id)).filter(Boolean));
  const on = (day, fn) => { const real = Store.calendar.today; Store.calendar.today = () => day; try { return fn(); } finally { Store.calendar.today = real; } };
  add('own material', 'To begin with own material: nothing of the sample course, today as the first day, and worth taking along', () => {
    const d = on('2031-03-05', () => Store.empty(APP_DATA)), app = ['ai', 'practice', 'topics', 'regions'];
    none(Object.entries(d).filter(([k, v]) => !app.includes(k) && Array.isArray(v) && v.length).map(([k]) => k), 'lists that are not empty');
    const rest = JSON.stringify(Object.fromEntries(Object.entries(d).filter(([k]) => !app.includes(k))));
    none([...IDS(APP_DATA)].filter((id) => rest.includes(`"${id}"`) && id !== 'me'), 'ids of the sample');
    same([d.start, d.since, on('2031-03-05', () => Store.today(d)), on('2031-03-08', () => Store.today(d)), Store.touched(d, APP_DATA)], ['2031-03-05', '2031-03-05', '2031-03-05', '2031-03-08', true], 'the day');
    ok(APP_DATA.courses.length, 'the sample itself was changed');
  });
  add('own material', 'Loading own data never brings the sample back, keeps what is there, and still fills what is new', () => {
    const d = Store.empty(APP_DATA), next = clone(APP_DATA);
    d.courses.push({ id: 'k-1', name: 'Labour economics', written: ['name'] }); d.sources.push({ id: 's-1', courseId: 'k-1', title: 'x' }); d.reading['s-1'] = { page: 2 };
    delete d.feed; delete d.adding; d.version = 0;
    next.tags = { colour: 'x' }; next.boards = [{ id: 'b1' }]; next.cards.push({ ...next.cards[0], id: 'c-new' });
    const m = Store.migrate(clone(d), next);
    same([m.courses.map(({ hue, ...c }) => c), m.sources, m.reading, m.cards, m.projects, m.boards, m.tags, m.feed, m.adding], [d.courses, d.sources, d.reading, [], [], [], { colour: 'x' }, { likes: {}, saves: {} }, { text: '' }], 'after a new version');
    same(Store.migrate(clone(m), next), m, 'a second load');
    const disk = Store.disk(((x) => () => x)(Store.memory())), key = 'guest';
    Store.save(disk, key, { data: d }); ok(Store.open(disk, key, APP_DATA).data.own, 'after it was saved');
    ok(Store.move(disk, key, 'u-1') && Store.open(disk, 'u-1', APP_DATA).data.courses.length === 1, 'taken along to an account');
    same([Store.open(disk, key, APP_DATA).data.courses.length], [APP_DATA.courses.length], 'the next guest has the sample');
  });
  add('own material', 'The exam date of a course the student made gives its cards their reason and comes first', () => {
    const d = Store.empty(APP_DATA), day = Store.today(d), card = (id, courseId) => ({ id, courseId, anchors: ['p-' + id], state: 'confused', due: day, history: [{ date: day, from: 'new', to: 'confused' }] });
    d.courses = [{ id: 'k-1', name: 'A', exam: null }, { id: 'k-2', name: 'B', exam: Domain.addDays(day, 9) }];
    d.cards = [card('a', 'k-1'), card('b', 'k-2')];
    same(Plan.today(d, day).map((r) => [r.card.id, r.exam && r.exam.p.n]), [['b', 9], ['a', null]], 'the order');
    d.courses[1].exam = null; same(Plan.today(d, day).some((r) => r.exam), false, 'after the date is cleared');
  });
  add('own material', 'The articles, the links and the graph work without a course, a source or a term', () => {
    const d = Store.empty(APP_DATA);
    same(Recommend.rank(ARTICLES.items, d, Store.today(d)).filter((r) => r.courseId || r.words.length).length, 0, 'reasons without a course');
    same([Links.edges(d), Plan.today(d, Store.today(d)), Plan.coming(d, Store.today(d))], [[], [], []], 'nothing to show');
  });
})();
