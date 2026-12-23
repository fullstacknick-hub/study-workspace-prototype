/*
 * Reading what the student brings: pasted text, .txt, .md, .docx, .pptx and .pdf. Everything happens on
 * this device, and nothing here draws or saves: js/page-make.js shows the result and puts it into the library.
 *
 *   Import.read(input, { step, live })   input: { text } from the paste field, or a File
 *     step(n, pages)   told after every page of a PDF, which can take a while
 *     live()           false when nobody waits any more; reading then stops
 *   gives { title, kind, type, pages, cut, language, outline, passages: [{ page, text, heading?, lang }] }
 *     kind   pdf, docx, pptx, md, text or paste       type   pdf, slides or text (a source's type)
 *     cut    true when the file has no pages of its own and the app divided a long text
 *   or throws an error with a code: type, image, old, locked, broken, big, long, empty, scan, offline,
 *   browser, gone. i18n.js has a sentence for each.
 *
 * A file can be anything, so every size is counted while it is read, and no pattern here may take longer
 * than in proportion to the text.
 */
(function () {
  const PDF = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/';
  const MB = 1024 * 1024;
  const MAX = { file: 50 * MB, parts: 5000, part: 32 * MB, all: 80 * MB, text: 3e6, pages: 3000, depth: 250 };
  const LONG = 1200;           // a paragraph over this many characters is split at a sentence end
  const LEAF = 3000;           // characters on a page of a text without pages
  const SPAN = 8;              // pages looked at on either side to find running headers and footers
  const fail = (code) => Object.assign(new Error('import: ' + code), { code });
  const nextTurn = () => new Promise((r) => { setTimeout(r); });

  // ---------- names and titles ----------
  const KINDS = { pdf: 'pdf', txt: 'text', text: 'text', md: 'md', markdown: 'md', docx: 'docx', pptx: 'pptx', doc: 'old', ppt: 'old', png: 'image', jpg: 'image', jpeg: 'image', webp: 'image', gif: 'image', heic: 'image', heif: 'image' };
  const TYPES = [['application/pdf', 'pdf'], ['text/markdown', 'md'], ['text/plain', 'text'], ['wordprocessingml.document', 'docx'], ['presentationml.presentation', 'pptx'], ['image/', 'image']];
  const extOf = (name) => (/\.([a-z0-9]{1,8})$/i.exec(name || '') || ['', ''])[1].toLowerCase();
  const kindOf = (file) => KINDS[extOf(file.name)] || (TYPES.find(([type]) => (file.type || '').includes(type)) || [])[1];
  function cleanName(name) {
    let s = String(name || '').replace(/\.[a-z0-9]{1,8}$/i, '').replace(/[_+]+/g, ' ').replace(/\s*\(\d{1,2}\)$/, '');
    if (!/\s/.test(s.trim()) && s.split('-').length > 2) s = s.replace(/-+/g, ' '); // lecture-6-elasticity
    return s.replace(/\s+/g, ' ').trim().slice(0, 160);
  }
  // Titles that Word, PowerPoint and scanners write by themselves
  const JUNK = /^(untitled|microsoft (word|powerpoint)|powerpoint (presentation|演示文稿)|presentation\d*$|document\d*$|slide \d+|幻灯片|演示文稿\s*\d*$|文档\s*\d*$|无标题|未命名)|\.[a-z]{2,5}$|[\ufffd\ue000-\uf8ff]/i;
  function goodTitle(raw) {
    const s = String(raw || '').slice(0, 1000).replace(/[\u0000-\u001f\s]+/g, ' ').trim();
    return s.length < 3 || JUNK.test(s) || !/\p{L}/u.test(s) ? '' : s.slice(0, 160);
  }
  // 'ec1101e_lecture6.pdf' names the course with the code EC1101E. The longest code wins.
  function courseIn(name, courses) {
    const hits = courses.filter((c) => {
      const runs = String(c.code || '').match(/[A-Za-z]+|\d+/g) || [];
      return runs.length > 1 && new RegExp(`(?<![A-Za-z])${runs.join('[\\s_.\\-]*')}(?![A-Za-z\\d])`, 'i').test(name);
    });
    return hits.sort((a, b) => b.code.length - a.code.length)[0] || null;
  }

  // ---------- text ----------
  const CJK = /[\u2e80-\u2fdf\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/;
  const count = (text, re) => (text.match(re) || []).length;
  // By the share of Chinese characters among the letters. null: no letters at all.
  function langOf(text) {
    const han = count(text, /\p{Script=Han}/gu), all = count(text, /\p{L}/gu);
    return all ? (han / all > 0.3 ? 'zh' : 'en') : null;
  }
  function tidy(text) {
    const s = text
      .replace(/[\uf0b7\uf0a7\uf0d8\uf0fc\uf076]/g, '• ') // bullets from Word's symbol fonts
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b\ufeff]/g, '')
      .replace(/[\u2e80-\u2fdf\uf900-\ufaff\ufb00-\ufb06]/g, (c) => c.normalize('NFKC')) // look-alikes that a search would miss
      .replace(/\s+/g, ' ').trim();
    // Some PDFs put a space between all Chinese characters.
    const han = count(s, /\p{Script=Han}/gu);
    return han > 4 && count(s, /\p{Script=Han} (?=\p{Script=Han})/gu) > han * 0.3 ? s.replace(/(?<=[\u3000-\u9fff\uff00-\uffef]) (?=[\u3000-\u9fff\uff00-\uffef])/g, '') : s;
  }
  // Two lines of one paragraph: no space inside Chinese, and a word split by a hyphen is whole again.
  function join(a, b) {
    if (!a) return b;
    if (a.endsWith('\u00ad') || (/[A-Za-z]-$/.test(a.slice(-2)) && /^[a-z]/.test(b))) return a.slice(0, -1) + b;
    return a + (CJK.test(a.slice(-1)) && CJK.test(b[0] || '') ? '' : ' ') + b;
  }
  // Near equal parts, so no short rest ends up as a passage of its own.
  function split(text) {
    const out = [];
    let rest = text;
    while (rest.length > LONG) {
      const ideal = rest.length / Math.ceil(rest.length / LONG);
      let cut = 0, gap = Infinity;
      for (const m of rest.slice(0, LONG).matchAll(/[.!?]["'”’)\]]{0,3}\s(?=[\p{Lu}\d"“‘([])|[。！？；][”’）]{0,3}/gu)) {
        const at = m.index + m[0].length, d = Math.abs(at - ideal);
        if (at >= 200 && d < gap) { gap = d; cut = at; }
      }
      if (!cut) cut = rest.lastIndexOf(' ', LONG) + 1;
      if (cut < 200) cut = /[\ud800-\udbff]/.test(rest[LONG - 1]) ? LONG - 1 : LONG; // never inside one character
      out.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    return rest ? [...out, rest] : out;
  }

  // blocks: [{ text, page, heading?, level?, h? }] in reading order. A heading labels the passage after it.
  function build(blocks, title) {
    const passages = [], heads = [], language = langOf(blocks.slice(0, 200).map((b) => b.text.slice(0, 2000)).join(' ')) || langOf(title) || 'en';
    let wait = null, size = 0;
    const add = (page, text, heading) => split(text).forEach((x, i) => passages.push(Object.assign({ page, text: x, lang: langOf(x) || language }, heading && !i ? { heading } : {})));
    const alone = () => { if (wait) add(wait.page, wait.text); wait = null; }; // nothing under it: a section slide
    blocks.forEach((b) => {
      const text = b.text.trim();
      size += text.length;
      if (size > MAX.text) throw fail('long');
      if (!text) return;
      if (wait && wait.page !== b.page) alone();
      if (!b.heading) { add(b.page, text, wait && wait.text); wait = null; return; }
      // '5' above 'Elasticity', or one heading set on two lines
      if (wait && !b.level && wait.text.length + text.length < 140 && (wait.text.length <= 12 || Math.abs(wait.h - b.h) < b.h * 0.15)) { wait.text = wait.row.title = join(wait.text, text); return; }
      if (wait && wait.text === title) wait = null;
      alone();
      wait = { text, page: b.page, h: b.h || 0, row: { title: text.slice(0, 160), page: b.page, h: b.h || 10 - (b.level || 9) } };
      heads.push(wait.row);
    });
    alone();
    return { language, passages, outline: outlineOf(heads) };
  }
  // The contents, when the file names none: the 12 largest headings, in the order of the pages.
  function outlineOf(heads) {
    const seen = new Set(), rows = heads.filter(({ title }) => { const k = title.toLowerCase(), fresh = !seen.has(k) && title.length > 1 && /\p{L}/u.test(title); seen.add(k); return fresh; });
    const kept = new Set(rows.length > 12 ? [...rows].sort((a, b) => b.h - a.h).slice(0, 12) : rows);
    return rows.filter((r) => kept.has(r)).map(({ title, page }) => ({ title, page }));
  }
  // A long text without pages gets some, so the reader can say where the student is. A heading starts one
  // where that leaves no page too short.
  function leaves(blocks) {
    if (blocks.reduce((n, b) => n + b.text.length, 0) < 2 * LEAF) return false;
    let page = 1, n = 0;
    blocks.forEach((b) => { if (n && (n + b.text.length > LEAF * 1.4 || (b.heading && n > LEAF / 2))) { page += 1; n = 0; } b.page = page; n += b.text.length; });
    return page > 1;
  }

  // ---------- plain text and Markdown ----------
  function decode(b) {
    const as = (name, fatal) => new TextDecoder(name, { fatal }).decode(b);
    let s = '';
    if (b[0] === 0xff && b[1] === 0xfe) s = as('utf-16le');
    else if (b[0] === 0xfe && b[1] === 0xff) s = as('utf-16be');
    else {
      try { s = as('utf-8', true); } catch {
        // A few broken bytes do not make it another encoding. Older Chinese files are GB 18030: both bytes of a
        // character are high there, while an accent in a Western file has a plain letter after it.
        s = as('utf-8');
        if (count(s, /\ufffd/g) >= count(s, /[^\x00-\x7f]/g) * 0.05) {
          let two = 0, high = 0;
          for (let i = 0; i < b.length; i += 1) if (b[i] > 0x80) { two += 1; if (b[i] > 0xa0 && b[i + 1] > 0xa0) high += 1; i += 1; }
          s = as(high < two * 0.6 ? 'windows-1252' : 'gb18030');
        }
      }
    }
    if (s.includes('\u0000')) throw fail('broken');
    return s;
  }
  const inline = (s) => (s.length > 4000 ? s : s
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, '$2').replace(/(^|[\s(“"])\*(?=\S)([^*]+?)(?<=\S)\*/g, '$1$2').replace(/`([^`]+)`/g, '$1'));
  const DONE = /[.!?:;。！？：；…]["'”’)）\]]{0,3}$/;
  // Whether the line goes on in the next one: the page it was copied from was narrow. In many texts every
  // line is a paragraph, and those must stay apart.
  function wraps(line, next, width) {
    const zh = CJK.test(line), full = line.length / width;
    if (width > (zh ? 60 : 120)) return false;
    if (DONE.test(line)) return /^[a-z]/.test(next) || (width >= (zh ? 30 : 60) && full > 0.9);
    return /^[a-z]/.test(next) || full > (zh ? 0.9 : 0.6);
  }
  // The settings at the head of a Markdown file. A line of dashes over anything else only parts the text.
  const FRONT = /^\ufeff?---\n(?=[\w-]+:(?:[ \t]|\n))(?:(?!---\n|#{1,6} |\n).*\n)*?---\n/;
  // An empty line, a # heading and an item of a list start a new block.
  function textBlocks(src, md) {
    const blocks = [], words = (s) => tidy(md && !fence ? inline(s) : s);
    let buf = [], fence = false;
    const end = () => {
      const width = buf.reduce((n, l) => Math.max(n, l.length), 0);
      let text = '';
      buf.forEach((l, i) => { text = join(text, l); if (i === buf.length - 1 || !wraps(l, buf[i + 1], width)) { blocks.push({ text, page: 1 }); text = ''; } });
      buf = [];
    };
    const head = (text, level) => { end(); if (words(text)) blocks.push({ text: words(text), page: 1, heading: true, level }); };
    (md ? src.replace(FRONT, '') : src).split('\n').forEach((raw) => {
      const line = raw.trim(), short = line.length < 300;
      if (md && /^(```|~~~)/.test(line)) { end(); fence = !fence; return; }
      if (!line) { end(); return; }
      if (fence) { buf.push(words(line)); end(); return; }
      const h = short && /^(#{1,6})\s+(\S.*)$/.exec(line);
      if (h) { head(h[2].replace(/\s#+$/, ''), h[1].length); return; }
      if (short && /^(={3,}|-{3,})$/.test(line) && buf.length === 1) { const [text] = buf; buf = []; head(text, line[0] === '=' ? 1 : 2); return; }
      if (/^[-*_=\s]{3,}$/.test(line) || (/^[\s:|-]+$/.test(line) && line.includes('-'))) { end(); return; } // a line, or the rule of a table
      if (md && line.startsWith('|')) { end(); buf.push(words(line.split('|').map((x) => x.trim()).filter(Boolean).join(' | '))); end(); return; }
      if (/^[-*+•]\s+\S/.test(line)) { end(); buf.push('• ' + words(line.slice(1))); return; }
      if (/^\d{1,2}[.)]\s+\S/.test(line)) end();
      buf.push(words(md ? line.replace(/^[>\s]+/, '') : line));
    });
    end();
    return blocks.filter((b) => b.text);
  }
  function fromText(raw, kind, name) {
    if (raw.length > MAX.text) throw fail('long');
    const blocks = textBlocks(raw.replace(/\r\n?/g, '\n'), kind === 'md'), first = blocks.find((b) => b.heading);
    if (!blocks.length) throw fail('empty');
    // A short first line without an end mark is the heading of what follows.
    if (!first && blocks.length > 1 && blocks[0].text.length <= 60 && !/[.。!！?？,，;；:：…]$/.test(blocks[0].text)) Object.assign(blocks[0], { heading: true, level: 1 });
    // Without a heading or a file name the text is known by its first words.
    const start = blocks[0].text, words = start.length <= 60 ? start : (CJK.test(start) ? start.slice(0, 24) : start.slice(0, 60).replace(/\s\S*$/, '')) + '…';
    const title = (first && goodTitle(first.text)) || cleanName(name) || words, cut = leaves(blocks);
    return { title, type: 'text', pages: blocks[blocks.length - 1].page, cut, ...build(blocks, title) };
  }

  // ---------- Word and PowerPoint: a zip of XML ----------
  const OLD = [0xd0, 0xcf, 0x11, 0xe0]; // the container of .doc and .ppt, and of a file with a password
  async function inflate(raw, room) {
    if (typeof DecompressionStream === 'undefined') throw fail('browser');
    const from = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = [];
    let n = 0;
    for (;;) {
      const { done, value } = await from.read().catch(() => { throw fail('broken'); });
      if (done) break;
      n += value.length;
      if (n > room) { from.cancel().catch(() => {}); throw fail('big'); } // a small file can unpack to gigabytes
      parts.push(value);
    }
    const out = new Uint8Array(n);
    parts.reduce((at, p) => { out.set(p, at); return at + p.length; }, 0);
    return out;
  }
  function unzip(b) {
    const d = new DataView(b.buffer, b.byteOffset, b.byteLength), map = new Map(), text = new TextDecoder();
    let e = b.length - 22, used = 0;
    for (const stop = Math.max(0, b.length - 65557); e >= stop && d.getUint32(e, true) !== 0x06054b50;) e -= 1;
    if (e < 0 || d.getUint32(e, true) !== 0x06054b50) throw fail('broken');
    const total = d.getUint16(e + 10, true);
    if (total > MAX.parts) throw fail('big');
    for (let p = d.getUint32(e + 16, true), i = 0; i < total; i++) {
      if (p + 46 > b.length || d.getUint32(p, true) !== 0x02014b50) throw fail('broken');
      const n = d.getUint16(p + 28, true);
      map.set(text.decode(b.subarray(p + 46, p + 46 + n)), { flags: d.getUint16(p + 8, true), how: d.getUint16(p + 10, true), size: d.getUint32(p + 20, true), at: d.getUint32(p + 42, true) });
      p += 46 + n + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
    }
    // The part as a tree, or null where the file has none of this name.
    async function xml(name) {
      const z = map.get(name);
      if (!z) return null;
      if (z.flags & 1) throw fail('locked');
      if (z.at + 30 > b.length || ![0, 8].includes(z.how)) throw fail('broken');
      const from = z.at + 30 + d.getUint16(z.at + 26, true) + d.getUint16(z.at + 28, true), raw = b.subarray(from, from + z.size);
      const out = z.how ? await inflate(raw, Math.min(MAX.part, MAX.all - used)) : raw;
      used += out.length;
      await nextTurn();
      return parse(text.decode(out));
    }
    return { names: [...map.keys()], xml };
  }

  // Office XML as a tree of { n: name without its prefix, a: attributes as written, c: elements, t: text }.
  // No DOMParser, so the checks can run it without a page. Left out: a second version of a drawing for old
  // programs, deleted text and field codes, which nobody sees in the file either.
  const HIDDEN = new Set(['Fallback', 'del', 'moveFrom', 'instrText']);
  const CHAR = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  const plain = (s) => s.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|(\w{2,4}));/gi, (all, dec, hex, name) => { const n = dec ? Number(dec) : parseInt(hex, 16); return name ? CHAR[name] || all : n < 0x110000 ? String.fromCodePoint(n) : ''; });
  function parse(s) {
    const root = { n: '', a: '', c: [], t: '' }, open = [root];
    const past = (what, from) => { const i = s.indexOf(what, from); if (i < 0) throw fail('broken'); return i + what.length; };
    for (let i = 0; i < s.length;) {
      const top = open[open.length - 1];
      if (s[i] !== '<') { const e = s.indexOf('<', i), end = e < 0 ? s.length : e; top.t += plain(s.slice(i, end)); i = end; continue; }
      if (s.startsWith('<![CDATA[', i)) { const e = past(']]>', i); top.t += s.slice(i + 9, e - 3); i = e; continue; }
      if (s.startsWith('<!--', i)) { i = past('-->', i); continue; }
      if (s[i + 1] === '?') { i = past('?>', i); continue; }
      if (s[i + 1] === '!') throw fail('broken'); // Office writes no DOCTYPE, and one could define endless text
      let e = i + 1;
      for (let q = ''; e < s.length && (q || s[e] !== '>'); e++) if (q ? s[e] === q : s[e] === '"' || s[e] === "'") q = q ? '' : s[e];
      if (e >= s.length) throw fail('broken');
      const close = s[i + 1] === '/', empty = s[e - 1] === '/', tag = s.slice(i + (close ? 2 : 1), empty ? e - 1 : e), name = /^[^\s]+/.exec(tag);
      if (!name) throw fail('broken');
      const n = name[0].slice(name[0].indexOf(':') + 1);
      if (close) { if (open.length < 2 || open.pop().n !== n) throw fail('broken'); }
      else {
        const el = { n, a: tag.slice(name[0].length), c: [], t: '' };
        if (!HIDDEN.has(n)) top.c.push(el);
        if (!empty) open.push(el);
        if (open.length > MAX.depth) throw fail('broken');
      }
      i = e + 1;
    }
    if (open.length > 1) throw fail('broken');
    return root;
  }
  const all = (el, name, out = []) => { if (el) el.c.forEach((c) => { if (c.n === name) out.push(c); all(c, name, out); }); return out; };
  const kid = (el, name) => (el && el.c.find((c) => c.n === name)) || null;
  const attr = (el, name) => { const m = el && new RegExp(`\\s(?:\\w+:)?${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(el.a); return m ? plain(m[1] ?? m[2]) : ''; };
  // The words of one paragraph. turn(byHand, before) is called where the file has a page break.
  function wordsOf(p, turn = () => {}) {
    let s = '';
    const walk = (el) => el.c.forEach((c) => {
      if (c.n === 't') s += c.t;
      else if (c.n === 'lastRenderedPageBreak' || (c.n === 'br' && attr(c, 'type') === 'page')) turn(c.n === 'br', s);
      else if (['br', 'tab', 'cr'].includes(c.n)) s += ' ';
      else if (c.n === 'noBreakHyphen') s += '-';
      else if (!['p', 'pPr', 'rPr'].includes(c.n)) walk(c);
    });
    walk(p);
    return tidy(s);
  }
  const titleIn = async (z) => goodTitle((all(await z.xml('docProps/core.xml').catch(() => null), 'title')[0] || {}).t);
  const row = (tr, words) => tr.c.filter((x) => x.n === 'tc').map((tc) => all(tc, 'p').map(words).filter(Boolean).join(' ')).filter(Boolean).join(' | ');

  async function fromDocx(b, name) {
    const z = unzip(b), body = all(await z.xml('word/document.xml'), 'body')[0], levels = new Map(), blocks = [];
    if (!body) throw fail('broken');
    // The ids of the styles are translated, their names are not.
    all(await z.xml('word/styles.xml'), 'style').forEach((st) => { const m = /^(?:heading (\d)|title)$/i.exec(attr(kid(st, 'name'), 'val')); if (m) levels.set(attr(st, 'styleId'), Number(m[1] || 1)); });
    // Word stores where the pages ended when it last drew them. Without that only the breaks set by hand count.
    const drawn = all(body, 'lastRenderedPageBreak').length > 0;
    let page = 1;
    const take = (p) => {
      let at = page;
      const text = wordsOf(p, (byHand, before) => { if (byHand !== drawn) { page += 1; if (!before.trim()) at = page; } });
      return { text, page: at };
    };
    const put = (p) => {
      const pPr = kid(p, 'pPr'), level = levels.get(attr(kid(pPr, 'pStyle'), 'val')), x = take(p);
      if (level && x.text.length < 200) Object.assign(x, { heading: true, level }); else if (x.text && kid(pPr, 'numPr')) x.text = '• ' + x.text;
      if (x.text) blocks.push(x);
      const boxes = (el) => el.c.forEach((c) => (c.n === 'p' ? put(c) : boxes(c))); // a text box hangs in a paragraph
      boxes(p);
    };
    const walk = (el) => el.c.forEach((c) => {
      if (c.n === 'p') put(c);
      else if (c.n === 'tbl') c.c.filter((x) => x.n === 'tr').forEach((tr) => { const at = page, text = row(tr, (p) => take(p).text); if (text) blocks.push({ text, page: at }); });
      else walk(c);
    });
    walk(body);
    if (!blocks.length) throw fail('empty');
    const title = (await titleIn(z)) || cleanName(name), cut = page === 1 && leaves(blocks);
    return { title, type: 'text', pages: Math.max(page, blocks[blocks.length - 1].page), cut, ...build(blocks, title) };
  }

  async function fromPptx(b, name) {
    const z = unzip(b), pres = await z.xml('ppt/presentation.xml'), blocks = [], heads = [];
    if (!pres) throw fail('broken');
    // The files are numbered as the slides were made; the relations give the order they are shown in.
    const to = new Map(all(await z.xml('ppt/_rels/presentation.xml.rels'), 'Relationship').map((r) => [attr(r, 'Id'), attr(r, 'Target')]));
    const shown = all(pres, 'sldId').map((el) => to.get((/\s\w+:id\s*=\s*["']([^"']*)/.exec(el.a) || [])[1])).filter(Boolean).map((x) => (x[0] === '/' ? x.slice(1) : 'ppt/' + x)).filter((n) => z.names.includes(n));
    const no = (n) => Number(/\d+/.exec(n)[0]), slides = shown.length ? shown : z.names.filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, c) => no(a) - no(c));
    for (const [i, file] of slides.entries()) {
      const slide = await z.xml(file), page = i + 1, rest = [], top = [];
      const walk = (el) => el.c.forEach((c) => {
        if (c.n === 'graphicFrame') { all(c, 'tr').forEach((tr) => { const text = row(tr, (p) => wordsOf(p)); if (text) rest.push({ text, page }); }); return; }
        if (c.n !== 'sp') { walk(c); return; }
        const role = attr(all(c, 'ph')[0], 'type'), texts = all(c, 'p').map((p) => wordsOf(p)).filter(Boolean);
        if (['sldNum', 'ftr', 'dt', 'hdr'].includes(role) || !texts.length) return;
        if (role === 'title' || role === 'ctrTitle') top.push({ text: texts.join(' '), page, heading: true, level: 1 }); else rest.push(...texts.map((text) => ({ text, page })));
      });
      walk(slide);
      if (top.length) heads.push({ title: top[0].text.slice(0, 160), page });
      blocks.push(...top, ...rest);
    }
    if (!blocks.length) throw fail('empty');
    const title = (await titleIn(z)) || cleanName(name);
    return { title, type: 'slides', pages: slides.length, cut: false, ...build(blocks, title), outline: heads.slice(0, 40) };
  }

  // ---------- PDF ----------
  // pdf.js is loaded when the first PDF is opened; the browser keeps it for the next one.
  let lib = null, misses = 0;
  function pdfjs() {
    if (lib) return lib;
    const again = misses ? '?retry=' + misses : ''; // a browser may remember that a module could not be loaded
    const late = new Promise((ok, no) => { setTimeout(() => no(fail('offline')), 30000); });
    lib = Promise.race([import(PDF + 'legacy/build/pdf.min.mjs' + again), late])
      .then((x) => { x.GlobalWorkerOptions.workerSrc = PDF + 'legacy/build/pdf.worker.min.mjs' + again; return x; })
      .catch(() => { lib = null; misses += 1; throw fail('offline'); });
    return lib;
  }
  // The lines of a page in reading order: { text, x, x2, y from the top, h, edge: at the top or bottom, key }.
  function toLines(items, m, H) {
    const scale = Math.hypot(m[0], m[1]) || 1, turned = (f) => Math.abs(m[1] * f[0] + m[3] * f[1]) > Math.abs(m[0] * f[0] + m[2] * f[1]);
    const chars = (list) => list.reduce((n, it) => n + it.str.length, 0), parts = items.filter((it) => typeof it.str === 'string' && it.transform);
    const side = parts.filter((it) => turned(it.transform)), skip = chars(parts) > chars(side) * 5; // a stamp in the margin, not a page set sideways
    const out = [];
    let cur = null;
    const end = () => { if (cur) { cur.text = tidy(cur.text); if (cur.text) out.push(cur); } cur = null; };
    parts.forEach((it) => {
      const f = it.transform;
      if (it.str.trim() && !(skip && turned(f))) {
        const h = (Math.hypot(f[2], f[3]) || it.height || 1) * scale, x = m[0] * f[4] + m[2] * f[5] + m[4], y = m[1] * f[4] + m[3] * f[5] + m[5];
        if (cur && Math.abs(y - cur.y) > Math.max(h, cur.h) * 0.6) end();
        if (!cur) cur = { text: '', x, y, h, x2: x, run: 0 };
        cur.text += it.str;
        cur.x2 = Math.max(cur.x2, x + (it.width || 0) * scale);
        if (it.str.length > cur.run) { cur.run = it.str.length; cur.h = h; } // the longest run sets the size, not a footnote mark
      } else if (it.str && cur && !it.str.trim()) cur.text += ' ';
      if (it.hasEOL) end();
    });
    end();
    out.forEach((l) => { l.edge = l.y < H * 0.1 || l.y > H * 0.92; l.key = l.edge ? l.text.replace(/\d+/g, '#').toLowerCase() : ''; });
    return out;
  }
  const BULLET = /^([•▪‣◦●○■□◆➢➤✓–—-]\s|\d{1,2}[.)]\s+\S|[a-z][.)]\s+\S|[（(]\d{1,2}[）)]|[①-⑳])/;
  const SECTION = /^(\d{1,2}(\.\d{1,2})+\.?\s+[\p{Lu}\p{Script=Han}]|Chapter\s+\d+\b|第\s*[一二三四五六七八九十百\d]+\s*[章节篇部讲])/u;
  function toBlocks(lines, body, page) {
    const gaps = lines.slice(1).map((l, i) => l.y - lines[i].y).filter((g, i) => g > lines[i].h * 0.5 && g < lines[i].h * 3).sort((a, b) => a - b), pitch = gaps.length ? gaps[gaps.length >> 1] : Infinity;
    const right = (l) => lines.reduce((r, o) => (Math.abs(o.x - l.x) < l.h * 4 ? Math.max(r, o.x2) : r), 0);
    const out = [];
    lines.forEach((l, i) => {
      const p = lines[i - 1], q = out[out.length - 1], bullet = BULLET.test(l.text);
      if (p) {
        const dy = l.y - p.y, same = Math.abs(l.h - p.h) <= p.h * 0.15, done = DONE.test(q.text);
        if (Math.abs(dy) < p.h * 0.35 && l.x >= p.x2 - p.h) { q.text += ' ' + l.text; return; } // another cell of a table row
        const goesOn = dy <= 0 ? same && !done && /^[a-z]/.test(l.text) // at the top of the next column
          : same && !bullet && dy <= pitch * 1.4 && dy <= l.h * 3
            && !(l.x - p.x > l.h && !(q.bullet && q.lines === 1)) // an indent starts a paragraph, a hanging one does not
            && !(done && p.x2 < right(p) - p.h * 4);              // the line before stopped short
        if (goesOn) { q.text = join(q.text, l.text); q.lines += 1; return; }
      }
      out.push({ text: l.text, page, h: l.h, lines: 1, bullet });
    });
    out.forEach((r) => {
      const large = r.h > body * 1.15, named = SECTION.test(r.text) && (large || (r.lines === 1 && r.text.length < 90 && !/[.,;。，；]$/.test(r.text)));
      r.heading = r.text.length < 120 && /\p{L}/u.test(r.text) && (named || (large && !r.bullet));
    });
    return out;
  }
  // raw: the lines of every page. The number of the page and what the pages around it repeat are left out.
  function pageBlocks(raw) {
    const keys = raw.map((lines) => new Set(lines.filter((l) => l.edge).map((l) => l.key)));
    return raw.map((lines, i) => {
      const from = Math.max(0, i - SPAN), near = raw.slice(from, i + SPAN + 1), kin = keys.slice(from, i + SPAN + 1), weight = new Map();
      near.flat().forEach((l) => { const k = Math.round(l.h * 2) / 2; weight.set(k, (weight.get(k) || 0) + l.text.length); });
      const body = [...weight].reduce((a, b) => (b[1] > a[1] ? b : a), [0, -1])[0];
      const running = (l) => {
        if (!l.edge) return false;
        const n = /^[-–—\s]{0,9}(?:page|p\.?|slide|第)?\s{0,9}(\d{1,4})\s{0,9}(?:页|(?:of|\/)\s{0,9}\d{1,4})?[-–—\s]{0,9}$/i.exec(l.text);
        if ((n && Number(n[1]) === i + 1) || /^[ivxl]{1,6}$/.test(l.text)) return true;
        const hits = kin.filter((set) => set.has(l.key)).length;
        return l.h <= body * 1.15 && hits >= 3 && hits >= near.length * 0.5; // one title on several slides is content
      };
      const blocks = toBlocks(lines.filter((l) => !running(l)), body, i + 1), text = blocks.map((b) => b.text).join('');
      // Fonts without a table of characters give codes that stand for nothing: no text is better than that.
      return count(text, /[\ufffd\ue000-\uf8ff]/g) > text.length * 0.2 ? [] : blocks;
    }).flat();
  }
  async function pdfOutline(pdf) {
    const tree = (await pdf.getOutline()) || [], inner = tree.flatMap((a) => [a, ...(a.items || [])]), out = [];
    // Sections help in one chapter and drown a whole book.
    for (const r of inner.length <= 40 && tree.length < 12 ? inner : tree.slice(0, 40)) {
      try {
        const dest = typeof r.dest === 'string' ? await pdf.getDestination(r.dest) : r.dest, title = tidy(String(r.title || '')).slice(0, 160);
        const page = typeof dest[0] === 'number' ? dest[0] + 1 : await pdf.getPageIndex(dest[0]) + 1;
        if (title && page >= 1 && page <= pdf.numPages) out.push({ title, page });
      } catch { /* a dead link in the contents of the file */ }
    }
    return out;
  }
  async function fromPdf(b, name, step, live) {
    const js = await pdfjs();
    const task = js.getDocument({
      data: b,
      cMapUrl: PDF + 'cmaps/', cMapPacked: true, // Chinese PDFs whose fonts are not in the file
      standardFontDataUrl: PDF + 'standard_fonts/', wasmUrl: PDF + 'wasm/', iccUrl: PDF + 'iccs/',
    });
    try {
      const pdf = await task.promise.catch((e) => {
        if (e.name === 'PasswordException') throw fail('locked');
        if (e.name !== 'InvalidPDFException' && /worker/i.test(e.message || '')) { lib = null; misses += 1; throw fail('offline'); } // the library came, its second file did not
        throw fail('broken');
      });
      if (pdf.numPages > MAX.pages) throw fail('long');
      const raw = [];
      let wide = false, size = 0;
      for (let n = 1; n <= pdf.numPages; n++) {
        if (!live()) throw fail('gone');
        try {
          const page = await pdf.getPage(n), vp = page.getViewport({ scale: 1 });
          if (n === 1) wide = vp.width > vp.height * 1.2;
          raw.push(toLines((await page.getTextContent()).items, vp.transform, vp.height));
          page.cleanup();
        } catch { raw.push([]); } // one bad page does not stop the book
        size += raw[n - 1].reduce((sum, l) => sum + l.text.length, 0);
        if (size > MAX.text) throw fail('long');
        step(n, pdf.numPages);
      }
      const blocks = pageBlocks(raw);
      if (!blocks.length) throw fail('scan');
      const meta = await pdf.getMetadata().catch(() => null), title = goodTitle(meta && meta.info && meta.info.Title) || cleanName(name);
      const made = build(blocks, title), outline = await pdfOutline(pdf).catch(() => []);
      return { title, type: wide ? 'slides' : 'pdf', pages: pdf.numPages, cut: false, ...made, outline: outline.length ? outline : made.outline };
    } finally { task.destroy().catch(() => {}); }
  }

  async function read(input, { step = () => {}, live = () => true } = {}) {
    if (typeof input.text === 'string') return { kind: 'paste', ...fromText(input.text, 'paste', '') };
    const kind = kindOf(input), { name } = input;
    if (!kind) throw fail('type');
    if (kind === 'image' || kind === 'old') throw fail(kind);
    if (input.size > MAX.file) throw fail('big');
    const b = new Uint8Array(await input.arrayBuffer().catch(() => { throw fail('broken'); }));
    if (!b.length) throw fail('empty');
    if (OLD.every((x, i) => b[i] === x)) throw fail('locked');
    const got = kind === 'pdf' ? await fromPdf(b, name, step, live) : kind === 'docx' ? await fromDocx(b, name) : kind === 'pptx' ? await fromPptx(b, name) : fromText(decode(b), kind, name);
    if (!live()) throw fail('gone');
    return { kind, ...got };
  }

  // pageBlocks and MAX are here for the checks.
  window.Import = { read, courseIn, pageBlocks, MAX };
})();
