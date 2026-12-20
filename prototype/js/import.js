/*
 * File import: PDF, photos, Word, PowerPoint, text and typed notes.
 *
 * Importer has no UI and no wording of its own. It opens the picker, makes a cover, reads
 * the text into passages, and reports through events; screens.js draws the sheets and turns
 * error codes into sentences. Titles and text come from the student's files, so whoever
 * puts them into HTML has to escape them.
 *
 * Files, covers and text are kept in IndexedDB, never in S.data: persist() in app.js writes
 * S.data to localStorage, which holds about 5 MB. Nothing is uploaded. The only network
 * requests are for the pdf.js library, on the first PDF.
 *
 * Third party: pdf.js (pdfjs-dist 6.5.438, Apache-2.0), loaded from jsDelivr. The legacy
 * build, because the modern one needs a newer Chrome than the one this app supports.
 */
(function () {
  const PDF = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/';
  const MAX_BYTES = 50 * 1024 * 1024;
  const COVER_EDGE = 1200;   // longest edge of a stored cover, px
  const LONG = 1200;         // a paragraph over this many characters is split at a sentence end
  const SPAN = 8;            // pages looked at on either side to find running headers and footers
  const STORES = ['meta', 'passages', 'covers', 'files'];
  const EMPTY = Object.freeze([]);

  const noop = () => {};
  const fail = (code) => Object.assign(new Error('import: ' + code), { code });
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const round3 = (v) => Math.round(v * 1000) / 1000;
  const nextTurn = () => (window.scheduler && scheduler.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function later() { let go; const p = new Promise((r) => { go = r; }); return { p, go }; }

  // Lets n jobs run at once; the others wait their turn.
  function gate(n) {
    let free = n;
    const queue = [];
    return {
      enter() { if (free > 0) { free -= 1; return Promise.resolve(); } return new Promise((r) => queue.push(r)); },
      leave() { const r = queue.shift(); if (r) r(); else free += 1; },
    };
  }
  const openGate = gate(2), readGate = gate(2), drawGate = gate(2);

  // ---------- state ----------
  const items = new Map();   // source id -> item (drafts are items that are not committed yet)
  const drafts = [];
  const subs = new Set();
  let courses = [];
  let flat = null;           // cached result of passages()
  let persistent = true;
  let db = null;
  let epoch = 0;             // clear() raises it, so a load that is still running is dropped

  let lastStamp = 0;
  function newId() {
    lastStamp = Math.max(Date.now(), lastStamp + 1);
    return lastStamp.toString(36) + Math.floor(Math.random() * 1296).toString(36).padStart(2, '0');
  }

  function makeItem(kind, files, id = 'u-' + newId()) {
    const opened = later(), covered = later();
    return {
      id, kind, files, name: '', key: '', title: '', type: 'doc', detailKey: 'src.doc',
      pages: 1, pageAspect: 0.75, language: 'en',
      draft: null, committed: false, saving: null, record: null, alive: true, done: false,
      isOpen: false, opened, covered,          // promises the commit waits for
      passages: EMPTY, headings: [], outline: null,
      raw: new Map(), read: 0, bare: 0,        // page lines not yet turned into passages; pages read; pages without text
      flushed: 0, textless: 0,
      cover: null, auto: null, coverMode: 'auto', coverSeq: 0, url: null,
      locked: false, password: null, ask: null, // the password stays in memory, never in storage
      hasFile: false, saveT: 0, lastTick: 0, lastUpdate: 0,
    };
  }
  const find = (id) => items.get(id) || [...items.values()].find((i) => i.draft && i.draft.id === id) || null;
  const mustLive = (item) => { if (!item.alive) throw fail('gone'); };

  function noTextOf(item) {
    if (item.kind === 'image') return true;       // photos are not recognised as text
    if (item.kind === 'pptx') return item.done && !item.passages.length;
    if (item.kind !== 'pdf') return false;
    if (item.done) return item.textless >= item.pages * 0.8;
    return item.read >= Math.min(3, item.pages) && item.bare >= item.read * 0.8;
  }

  // The public draft object mirrors the item; the UI reads it, it does not write it.
  function syncDraft(item) {
    if (!item.draft) return;
    Object.assign(item.draft, {
      title: item.title, type: item.type, language: item.language, pages: item.pages,
      aspect: item.cover ? item.cover.aspect : item.pageAspect, coverUrl: item.url,
      status: item.done ? 'ready' : item.isOpen ? 'reading' : 'opening',
      readPages: item.done ? item.pages : item.read, noText: noTextOf(item),
    });
  }
  function emit(type, item, extra) {
    if (item) syncDraft(item);
    const ev = Object.assign({ type }, item && (item.committed ? { sourceId: item.id } : { draft: item.draft }), extra);
    [...subs].forEach((fn) => { try { fn(ev); } catch (e) { console.error('Importer listener failed', e); } });
  }
  function dropDraft(item) {
    const i = drafts.indexOf(item.draft);
    if (i >= 0) drafts.splice(i, 1);
  }

  // ---------- storage ----------
  function tx(stores, mode, fn) {
    return new Promise((ok, no) => {
      const t = db.transaction(stores, mode);
      const out = fn((name) => t.objectStore(name));
      t.oncomplete = () => ok(out);
      t.onerror = t.onabort = () => no(t.error || new Error('idb'));
    });
  }
  function openDb() {
    return new Promise((ok, no) => {
      let late = false;
      // A blocked open never answers; the app must not wait for it.
      const t = setTimeout(() => { late = true; no(new Error('idb timeout')); }, 4000);
      const r = indexedDB.open('studyproto.import', 1);
      r.onupgradeneeded = () => STORES.forEach((s) => { if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); });
      r.onerror = () => { clearTimeout(t); no(r.error); };
      r.onsuccess = () => {
        clearTimeout(t);
        if (late) { r.result.close(); return; }
        r.result.onversionchange = () => { r.result.close(); db = null; persistent = false; };
        r.result.onclose = () => { db = null; persistent = false; };
        ok(r.result);
      };
    });
  }

  const ready = (async () => {
    const at = epoch;
    try { db = await openDb(); } catch { persistent = false; return; }
    try {
      const q = await tx(STORES, 'readonly', (s) => ({
        ids: s('meta').getAllKeys(), metas: s('meta').getAll(),
        pids: s('passages').getAllKeys(), texts: s('passages').getAll(),
        cids: s('covers').getAllKeys(), covers: s('covers').getAll(),
        fids: s('files').getAllKeys(), // the files themselves stay on disk until a page is drawn
      }));
      if (at !== epoch) return;
      const texts = new Map(q.pids.result.map((k, i) => [k, q.texts.result[i]]));
      const covers = new Map(q.cids.result.map((k, i) => [k, q.covers.result[i]]));
      const withFile = new Set(q.fids.result);
      q.ids.result.forEach((id, i) => {
        const item = Object.assign(makeItem(q.metas.result[i].kind, null, id), q.metas.result[i]);
        item.passages = texts.get(id) || EMPTY;
        item.hasFile = withFile.has(id);
        item.committed = item.isOpen = true;
        item.read = item.flushed;
        const c = covers.get(id);
        if (c) {
          item.auto = c.auto; item.cover = c.same ? c.auto : c.now;
          if (item.cover) item.url = URL.createObjectURL(item.cover.blob);
        }
        items.set(id, item);
      });
      flat = null;
      setTimeout(resume, 1500); // after the first screens are up
    } catch { db = null; persistent = false; }
  })();

  // Everything but the original file. The snapshot is always the latest state, so a later
  // write never puts older text back.
  async function save(item) {
    clearTimeout(item.saveT); item.saveT = 0;
    await ready;
    if (!db || !item.alive) return;
    const meta = {};
    ['kind', 'name', 'key', 'title', 'type', 'detailKey', 'pages', 'pageAspect', 'language', 'done', 'flushed', 'textless', 'headings', 'outline', 'locked', 'coverMode']
      .forEach((k) => { meta[k] = item[k]; });
    try {
      await tx(['meta', 'passages', 'covers'], 'readwrite', (s) => {
        s('meta').put(meta, item.id);
        s('passages').put(item.passages.slice(), item.id);
        const same = item.cover === item.auto;
        s('covers').put({ same, auto: item.auto, now: same ? null : item.cover }, item.id);
      });
    } catch { persistent = false; } // full disk: the source stays usable until the page closes
  }
  const saveSoon = (item) => { if (!item.saveT && (item.committed || item.saving)) item.saveT = setTimeout(() => save(item), 2000); };

  let askedPersist = false;
  async function saveFiles(item) {
    if (item.kind !== 'pdf' && item.kind !== 'image') return; // only these are drawn again later
    await ready;
    if (!db || !item.alive || !item.files) return;
    try {
      await tx(['files'], 'readwrite', (s) => s('files').put(item.files.slice(), item.id));
      // From here on the stored copy is used: the one on disk can be moved or deleted.
      if (item.alive) { item.hasFile = true; item.files = null; }
    } catch { /* no room for the original: the cover and text are kept, pages work until the page closes */ }
    if (!askedPersist) { askedPersist = true; try { await navigator.storage.persist(); } catch { /* optional */ } }
  }
  async function filesOf(item) {
    if (item.files) return item.files;
    if (!db || !item.hasFile) throw fail('broken');
    const q = await tx(['files'], 'readonly', (s) => s('files').get(item.id));
    if (!q.result) throw fail('broken');
    return q.result;
  }
  const bytes = (file) => file.arrayBuffer().catch(() => { throw fail('broken'); });

  // ---------- names, titles, courses ----------
  const KINDS = { pdf: 'pdf', txt: 'text', md: 'text', markdown: 'text', docx: 'docx', pptx: 'pptx', png: 'image', jpg: 'image', jpeg: 'image', jfif: 'image', webp: 'image', gif: 'image', bmp: 'image', avif: 'image', heic: 'image', heif: 'image' };
  const extOf = (name) => (/\.([a-z0-9]{1,8})$/i.exec(name || '') || ['', ''])[1].toLowerCase();
  function kindOf(file) {
    const ext = extOf(file.name), type = file.type || '';
    if (KINDS[ext]) return KINDS[ext];
    if (type === 'application/pdf') return 'pdf';
    if (type === 'text/plain' || type === 'text/markdown') return 'text';
    if (type.endsWith('wordprocessingml.document')) return 'docx';
    if (type.endsWith('presentationml.presentation')) return 'pptx';
    if (type.startsWith('image/') && !type.startsWith('image/svg')) return 'image';
    return null;
  }
  // Files saved without an extension still say what they are in their first bytes.
  async function headOf(file) {
    try { return new TextDecoder('latin1').decode(await file.slice(0, 16).arrayBuffer()); } catch { return ''; }
  }
  const isHeic = (head) => /^.{4}ftyp(heic|heix|heim|heis|hevc|hevx|mif1|msf1)/s.test(head);

  function cleanName(name) {
    let s = (name || '').replace(/\.[a-z0-9]{1,8}$/i, '');
    try { s = decodeURIComponent(s); } catch { /* a plain % sign */ }
    s = s.replace(/[_+]+/g, ' ').replace(/-{2,}/g, ' ').replace(/\s*\(\d{1,2}\)$/, '');
    if (!/\s/.test(s.trim()) && (s.match(/-/g) || []).length > 1) s = s.replace(/-/g, ' '); // lecture-6-elasticity
    return s.replace(/\s+/g, ' ').trim().slice(0, 160);
  }
  const JUNK_TITLE = /^(untitled|microsoft (word|powerpoint)|powerpoint (presentation|演示文稿)|presentation\d*$|document\d*$|slide \d+|layout \d+|幻灯片|演示文稿\s*\d*$|文档\s*\d*$|无标题|未命名)|\.[a-z]{2,5}$|[\ufffd\ue000-\uf8ff]/i;
  const CAMERA_NAME = /^(img|dsc[nf]?|dcim|pxl|photo|image|mmexport|wx camera|screenshot|微信图片|截屏|屏幕截图|picture)?[\s\-_.\d]*(hdr|portrait|jpe?g)?$/i;
  function goodTitle(raw) {
    const s = String(Array.isArray(raw) ? raw[0] || '' : raw || '').replace(/[\u0000-\u001f\s]+/g, ' ').trim();
    return s.length < 3 || JUNK_TITLE.test(s) || !/[\p{L}]/u.test(s) ? '' : s.slice(0, 200);
  }
  // 'ec1101e_lecture6.pdf' and 'EC 1101E' are the same code. The longest match wins.
  function guessCourse(name) {
    let best = null;
    courses.forEach((c) => {
      const runs = String(c.code || '').toUpperCase().match(/[A-Z]+|\d+/g);
      if (!runs || runs.length < 2) return;
      const last = runs[runs.length - 1];
      const re = new RegExp('(?<![A-Za-z])' + runs.join('[\\s_.\\-]*') + (/\d/.test(last) ? '(?!\\d)' : '(?![A-Za-z])'), 'i');
      if (re.test(name) && (!best || c.code.length > best.code.length)) best = c;
    });
    return best ? best.id : null;
  }

  // ---------- text helpers ----------
  const CJK = /[\u2e80-\u2fdf\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/;
  const count = (text, re) => (text.match(re) || []).length;
  // Share of Chinese characters among letters; digits and punctuation say nothing. null: no letters.
  function langOf(text) {
    const han = count(text, /\p{Script=Han}/gu), all = count(text, /\p{L}/gu);
    return all ? (han / all > 0.3 ? 'zh' : 'en') : null;
  }
  function tidy(text) {
    let s = text
      .replace(/[\uf0b7\uf0a7\uf0d8\uf0fc\uf076]/g, '• ') // bullets from Word's symbol fonts
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b\ufeff]/g, '')
      .replace(/[\u2e80-\u2fdf\uf900-\ufaff\ufb00-\ufb06]/g, (c) => c.normalize('NFKC')) // look-alike code points that search would miss
      .replace(/\s+/g, ' ').trim();
    // Some PDFs put a space between all Chinese characters.
    const han = count(s, /\p{Script=Han}/gu);
    if (han > 4 && count(s, /\p{Script=Han} (?=\p{Script=Han})/gu) > han * 0.3) s = s.replace(/(?<=[\u3000-\u9fff\uff00-\uffef]) (?=[\u3000-\u9fff\uff00-\uffef])/g, '');
    return s;
  }
  // Joins two lines of one paragraph: no space inside Chinese, and a word split by a hyphen is whole again.
  function joinLines(a, b) {
    if (!a) return b;
    if (/\u00ad$/.test(a) || (/[A-Za-z]-$/.test(a) && /^[a-z]/.test(b))) return a.slice(0, -1) + b;
    return a + (CJK.test(a.slice(-1)) && CJK.test(b[0] || '') ? '' : ' ') + b;
  }
  // Cuts near equal parts, so no short leftover ends up as its own passage.
  function splitLong(text) {
    const out = [];
    let rest = text;
    while (rest.length > LONG) {
      const ideal = rest.length / Math.ceil(rest.length / LONG);
      let cut = 0, gap = Infinity;
      for (const m of rest.slice(0, LONG).matchAll(/[.!?]["'”’)\]]*\s+(?=[\p{Lu}\d"“‘([])|[。！？；][”’）]*/gu)) {
        const at = m.index + m[0].length, d = Math.abs(at - ideal);
        if (at >= 200 && d < gap) { gap = d; cut = at; }
      }
      if (!cut) {
        cut = rest.lastIndexOf(' ', LONG) + 1;
        if (cut < 200) cut = /[\ud800-\udbff]/.test(rest[LONG - 1]) ? LONG - 1 : LONG;
      }
      out.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
    return out;
  }

  // blocks: [{ text, heading, level?, h? }] of one page. A heading labels the passage after it.
  function toPassages(item, page, blocks) {
    const out = [];
    let n = 0, wait = null, waitRow = null;
    const add = (text, heading) => splitLong(text).forEach((t, i) => {
      n += 1;
      const p = { id: `${item.id}-${page}-${n}`, sourceId: item.id, anchor: { page, para: n }, text: t, terms: [], lang: langOf(t) || item.language };
      if (heading && !i) p.heading = heading;
      out.push(p);
    });
    const flushWait = () => { if (wait && wait.text !== item.title) add(wait.text); wait = null; };
    blocks.forEach((b) => {
      const text = (b.text || '').trim();
      if (!text) return;
      if (!b.heading) { add(text, wait && wait.text); wait = null; return; }
      // '5' above 'Elasticity', or one heading set on two lines
      if (wait && !b.level && wait.text.length + text.length < 140 && (wait.text.length <= 12 || Math.abs(wait.h - b.h) < b.h * 0.15)) {
        wait.text = joinLines(wait.text, text);
        if (waitRow) waitRow.title = wait.text;
        return;
      }
      flushWait();
      wait = { text, h: b.h || 0 };
      waitRow = null;
      if (item.headings.length < 400) { waitRow = { title: text, page, h: b.h || 10 - (b.level || 9) }; item.headings.push(waitRow); }
    });
    // A heading with nothing under it (a section slide) is still text on the page.
    if (wait) add(wait.text);
    return out;
  }

  // The contents list when the file has none of its own: the 12 largest headings, in page order.
  function outlineOf(item) {
    if (item.outline && item.outline.length) return item.outline;
    const seen = new Set();
    const rows = item.headings.map((r, i) => ({ title: r.title, page: r.page, h: r.h, i })).filter((r) => {
      const k = r.title.toLowerCase();
      if (seen.has(k) || r.title.length < 2 || !/\p{L}/u.test(r.title)) return false;
      seen.add(k);
      return true;
    });
    return (rows.length > 12 ? rows.sort((a, b) => b.h - a.h || a.i - b.i).slice(0, 12).sort((a, b) => a.i - b.i) : rows)
      .map(({ title, page }) => ({ title, page }));
  }

  // ---------- pictures ----------
  // Blank means: almost everything is the background colour. Works for white, grey scans and black slides.
  function isBlank(canvas) {
    const w = 96, h = Math.max(1, Math.round(w * canvas.height / canvas.width));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(canvas, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, lum = new Uint8Array(w * h), hist = new Uint32Array(256);
    for (let i = 0; i < lum.length; i++) { lum[i] = Math.round(0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]); hist[lum[i]] += 1; }
    let bg = 0;
    for (let sum = 0; bg < 255; bg++) { sum += hist[bg]; if (sum > lum.length / 2) break; }
    let ink = 0;
    for (const v of lum) if (Math.abs(v - bg) > 14) ink += 1;
    return ink < lum.length * 0.002;
  }
  async function snap(canvas) {
    // JPEG: canvas cannot write WebP everywhere, and PNG scans are ten times the size.
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
    if (!blob) throw fail('broken');
    const shot = { blob, w: canvas.width, h: canvas.height, aspect: round3(canvas.width / canvas.height) };
    canvas.width = canvas.height = 0; // frees the pixels now, not at the next garbage collection
    return shot;
  }
  async function decode(file) {
    try { return await createImageBitmap(file); } // turns the photo the way it was taken (EXIF)
    catch { throw fail(isHeic(await headOf(file)) || /^hei[cf]$/.test(extOf(file.name)) ? 'heic' : 'broken'); }
  }
  async function shootFile(file, { edge, width }) {
    const bmp = await decode(file);
    const k = Math.min(1, edge ? edge / Math.max(bmp.width, bmp.height) : width / bmp.width);
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); // transparent PNGs would turn black in JPEG
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    return snap(c);
  }

  // Object URLs may still be in a page that is fading out, so they go a little later.
  const revokeLater = (url) => { if (url) setTimeout(() => URL.revokeObjectURL(url), 15000); };
  function applyCover(item, shot, mode) {
    item.coverMode = mode;
    item.cover = shot;
    revokeLater(item.url);
    item.url = shot ? URL.createObjectURL(shot.blob) : null;
    const patch = { hasCover: !!shot, aspect: shot ? shot.aspect : item.pageAspect };
    if (item.record) Object.assign(item.record, patch);
    if (item.committed || item.saving) save(item);
    emit('cover', item, { patch });
  }
  // The automatic cover can arrive after the student has already chosen another one.
  function setAuto(item, shot) {
    item.auto = shot;
    if (item.coverMode === 'auto') applyCover(item, shot, 'auto');
  }

  // ---------- PDF ----------
  let libP = null, libFails = 0;
  function loadPdfjs() {
    if (!libP) {
      // A browser may remember a failed module load, so a retry asks for a new address.
      const q = libFails ? '?retry=' + libFails : '';
      const p = libP = Promise.race([import(PDF + 'legacy/build/pdf.min.mjs' + q), sleep(30000).then(() => { throw fail('network'); })])
        .then((lib) => { lib.GlobalWorkerOptions.workerSrc = PDF + 'legacy/build/pdf.worker.min.mjs' + q; return lib; })
        .catch(() => { if (libP === p) { libP = null; libFails += 1; } throw fail('network'); });
    }
    return libP;
  }

  // Open documents are shared by the reading job, the covers and the page view, and closed
  // 45 seconds after the last use. Closing rejects every call still waiting on the document.
  const docs = new Map();
  function closeDoc(id) {
    const d = docs.get(id);
    if (!d) return;
    docs.delete(id);
    clearTimeout(d.timer);
    d.dead = true;
    d.kill(fail('gone'));
    if (d.task) d.task.destroy().catch(noop);
  }
  async function withDoc(item, fn) {
    let d = docs.get(item.id);
    if (!d) {
      d = { users: 0, timer: 0, task: null, dead: false };
      d.killed = new Promise((ok, no) => { d.kill = no; });
      d.killed.catch(noop);
      docs.set(item.id, d);
      d.p = openPdf(item, d);
      d.p.catch(() => { if (docs.get(item.id) === d) docs.delete(item.id); });
    }
    clearTimeout(d.timer);
    d.users += 1;
    try { return await fn(await d.p); }
    finally {
      d.users -= 1;
      if (!d.users && !d.dead) {
        clearTimeout(d.timer);
        d.timer = setTimeout(() => { if (docs.get(item.id) === d) closeDoc(item.id); }, 45000);
      }
    }
  }
  async function openPdf(item, d) {
    const live = (p) => Promise.race([p, d.killed]);
    const lib = await live(loadPdfjs());
    const data = new Uint8Array(await bytes((await filesOf(item))[0]));
    if (d.dead || !item.alive) throw fail('gone');
    const task = d.task = lib.getDocument({
      data,                                        // pdf.js takes this buffer over; the file itself is kept
      password: item.password || undefined,
      cMapUrl: PDF + 'cmaps/', cMapPacked: true,   // Chinese PDFs whose fonts are not embedded
      standardFontDataUrl: PDF + 'standard_fonts/',
      wasmUrl: PDF + 'wasm/',                      // JPEG 2000 and JBIG2, common in scans
      iccUrl: PDF + 'iccs/',
    });
    let refused = false;
    task.onPassword = async (update, reason) => {
      // Only a draft can ask: later on there is no sheet to type the password into.
      if (item.isOpen) { refused = true; update(new Error('locked')); return; }
      openGate.leave(); // other files go on while this one waits for the student
      const pw = await new Promise((r) => {
        item.ask = r;
        emit('password', item, { wrong: reason === lib.PasswordResponses.INCORRECT_PASSWORD });
      });
      await openGate.enter();
      if (pw == null) { refused = true; update(new Error('cancelled')); return; }
      item.locked = true; item.password = pw;
      update(pw);
    };
    try { return { lib, live, pdf: await live(task.promise) }; }
    catch (e) {
      task.destroy().catch(noop);
      if (typeof e.code === 'string') throw e;
      if (refused || e.name === 'PasswordException') throw fail('password');
      // The library arrived but its worker file did not.
      if (e.name !== 'InvalidPDFException' && /worker/i.test(e.message || '')) { libP = null; libFails += 1; throw fail('network'); }
      throw fail('broken');
    }
  }

  async function shootPage(h, n, { edge, width, notes }) {
    const page = await h.live(h.pdf.getPage(n));
    const base = page.getViewport({ scale: 1 });
    const longest = Math.max(base.width, base.height);
    const scale = Math.min(edge ? edge / longest : width / base.width, 4096 / longest);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width)); canvas.height = Math.max(1, Math.round(viewport.height));
    const M = h.lib.AnnotationMode;
    // 'print' because the display intent waits for animation frames, which stop in a hidden tab.
    await h.live(page.render({ canvas, viewport, intent: 'print', annotationMode: notes ? M.ENABLE : M.DISABLE }).promise);
    const blank = edge ? isBlank(canvas) : false;
    const shot = await snap(canvas);
    page.cleanup();
    return Object.assign(shot, { blank });
  }
  // Many course readers open with an empty page. Then the first page of 2 to 5 that has
  // something on it is the cover, and when none has, the app draws a title cover.
  async function firstCover(item, h) {
    for (let n = 1; n <= Math.min(5, item.pages); n++) {
      try {
        const { blank, ...shot } = await shootPage(h, n, { edge: COVER_EDGE });
        if (!blank) return shot;
      } catch (e) { mustLive(item); console.warn('Importer: page ' + n + ' could not be drawn', e); }
    }
    return null;
  }

  // One entry per text line, in reading order, with y measured from the top of the page.
  function toLines(items, m, H) {
    const scale = Math.hypot(m[0], m[1]) || 1;
    const turned = (t) => Math.abs(m[1] * t[0] + m[3] * t[1]) > Math.abs(m[0] * t[0] + m[2] * t[1]);
    let flatChars = 0, turnedChars = 0;
    items.forEach((it) => { if (it.str && it.transform) { if (turned(it.transform)) turnedChars += it.str.length; else flatChars += it.str.length; } });
    const skipTurned = flatChars > turnedChars * 4; // margin stamps and axis labels, not a page set sideways
    const out = [];
    let cur = null;
    const end = () => {
      if (cur) { cur.text = tidy(cur.text); if (cur.text) out.push(cur); }
      cur = null;
    };
    items.forEach((it) => {
      if (typeof it.str !== 'string') return;
      const t = it.transform;
      if (it.str && !(skipTurned && turned(t))) {
        if (!it.str.trim()) { if (cur) cur.text += ' '; }
        else {
          const h = (Math.hypot(t[2], t[3]) || it.height || 1) * scale;
          const x = m[0] * t[4] + m[2] * t[5] + m[4], y = m[1] * t[4] + m[3] * t[5] + m[5];
          if (cur && Math.abs(y - cur.y) > Math.max(h, cur.h) * 0.6) end();
          if (!cur) cur = { text: '', x, y, h, x2: x, run: 0 };
          cur.text += it.str;
          cur.x2 = Math.max(cur.x2, x + (it.width || 0) * scale);
          if (it.str.length > cur.run) { cur.run = it.str.length; cur.h = h; } // the longest run sets the size, not a footnote mark
        }
      }
      if (it.hasEOL) end();
    });
    end();
    out.forEach((l) => { l.edge = l.y < H * 0.1 || l.y > H * 0.92; l.key = l.edge ? l.text.replace(/\d+/g, '#').toLowerCase() : ''; });
    return out;
  }
  async function readLines(item, h, n) {
    if (item.raw.has(n)) return;
    let lines = [];
    try {
      const page = await h.live(h.pdf.getPage(n));
      const vp = page.getViewport({ scale: 1 });
      const tc = await h.live(page.getTextContent());
      lines = toLines(tc.items, vp.transform, vp.height);
      page.cleanup();
    } catch (e) { if (e.code === 'gone' || !item.alive) throw fail('gone'); /* one bad page does not stop the book */ }
    item.raw.set(n, { lines, keys: new Set(lines.filter((l) => l.edge).map((l) => l.key)) });
    if (n > item.read) { item.read = n; if (!lines.length) item.bare += 1; }
  }

  const BULLET = /^([•▪‣◦●○■□◆➢➤✓–—-]\s|\d{1,2}[.)]\s+\S|[a-z][.)]\s+\S|[（(]\d{1,2}[）)]|[①-⑳])/;
  const SECTION = /^(\d{1,2}(\.\d{1,2})+\.?\s+[\p{Lu}\p{Script=Han}]|Chapter\s+\d+\b|第\s*[一二三四五六七八九十百\d]+\s*[章节篇部讲])/u;
  const DONE = /[.!?:;。！？：；…]["'”’)）\]]*$/;
  function toParagraphs(lines, body) {
    const gaps = lines.slice(1).map((l, i) => l.y - lines[i].y).filter((g, i) => g > lines[i].h * 0.5 && g < lines[i].h * 3).sort((a, b) => a - b);
    const pitch = gaps.length ? gaps[gaps.length >> 1] : 1e9;
    const right = (l) => Math.max(...lines.filter((o) => Math.abs(o.x - l.x) < l.h * 4).map((o) => o.x2));
    const paras = [];
    let q = null;
    lines.forEach((l, i) => {
      const p = lines[i - 1];
      const push = () => { q = { text: l.text, h: l.h, x: l.x, lines: 1, bullet: BULLET.test(l.text) }; paras.push(q); };
      if (!p) { push(); return; }
      const dy = l.y - p.y, sameSize = Math.abs(l.h - p.h) <= p.h * 0.15;
      // Another cell of the same table row
      if (Math.abs(dy) < p.h * 0.35 && l.x >= p.x2 - p.h) { q.text += ' ' + l.text; return; }
      // A sentence that goes on at the top of the next column
      if (dy <= 0 && sameSize && !DONE.test(q.text) && /^[a-z]/.test(l.text)) { q.text = joinLines(q.text, l.text); q.lines += 1; return; }
      const fresh = dy <= 0 || dy > pitch * 1.4 || dy > l.h * 3 || !sameSize || BULLET.test(l.text)
        || (l.x - p.x > l.h && !(q.bullet && q.lines === 1))          // first-line indent, but not a hanging one
        || (DONE.test(q.text) && p.x2 < right(p) - p.h * 4);          // the line before stopped short
      if (fresh) { push(); return; }
      q.text = joinLines(q.text, l.text);
      q.lines += 1;
    });
    paras.forEach((r) => {
      r.heading = !r.bullet && r.text.length < 120 && /\p{L}/u.test(r.text)
        && (r.h > body * 1.15 || (r.lines === 1 && r.text.length < 90 && SECTION.test(r.text) && !/[.,;。，；]$/.test(r.text)));
      if (SECTION.test(r.text) && r.h > body * 1.15 && r.text.length < 120) r.heading = true;
    });
    return paras;
  }

  // Page n becomes passages once the pages around it are read, and is never changed again,
  // so highlights and cards that point at a passage id stay valid while the rest is read.
  function buildPage(item, n) {
    const near = [];
    for (let i = n - SPAN; i <= n + SPAN; i++) if (item.raw.has(i)) near.push(item.raw.get(i));
    const own = item.raw.get(n);
    if (!own) return [];
    const weight = new Map();
    near.forEach((r) => r.lines.forEach((l) => { const k = Math.round(l.h * 2) / 2; weight.set(k, (weight.get(k) || 0) + l.text.length); }));
    let body = 0, most = -1;
    weight.forEach((w, k) => { if (w > most) { most = w; body = k; } });
    const running = (l) => {
      if (!l.edge) return false;
      const num = /^[-–—\s]*(?:page|p\.?|slide|第)?\s*(\d{1,4})\s*(?:页|(?:of|\/)\s*\d{1,4})?[-–—\s]*$/i.exec(l.text);
      if ((num && Number(num[1]) === n) || /^[ivxl]{1,6}$/.test(l.text)) return true;
      if (l.h > body * 1.15) return false; // the same title on several slides is content
      const hits = near.filter((r) => r.keys.has(l.key)).length;
      return hits >= 3 && hits >= near.length * 0.5;
    };
    const paras = toParagraphs(own.lines.filter((l) => !running(l)), body);
    // Fonts without a character table give private-use codes: no text is better than nonsense.
    const all = paras.map((p) => p.text).join('');
    if (count(all, /[\ufffd\ue000-\uf8ff]/g) > all.length * 0.2) return [];
    return toPassages(item, n, paras);
  }
  function flush(item, upto) {
    const add = [];
    for (let n = item.flushed + 1; n <= upto; n++) {
      const ps = buildPage(item, n);
      if (!ps.length) item.textless += 1;
      add.push(...ps);
      item.flushed = n;
      item.raw.delete(n - SPAN);
    }
    if (!add.length) return;
    item.passages = item.passages.concat(add);
    if (item.committed) flat = null;
    saveSoon(item);
  }

  async function readPages(item) {
    await readGate.enter();
    try {
      mustLive(item);
      await withDoc(item, async (h) => {
        for (let n = Math.max(1, item.flushed + 1 - SPAN); n <= item.pages; n++) {
          await readLines(item, h, n);
          mustLive(item);
          const now = performance.now();
          if (now - item.lastTick > 120 || n === item.pages) { item.lastTick = now; emit('progress', item, { page: n, pages: item.pages }); }
          if (n % 5 === 0 && n - SPAN > item.flushed) {
            const had = item.passages;
            flush(item, n - SPAN);
            if (item.committed && item.passages !== had && now - item.lastUpdate > 600) { item.lastUpdate = now; emit('update', item); }
          }
          await nextTurn();
          mustLive(item);
        }
        flush(item, item.pages);
      });
    } finally { readGate.leave(); }
  }

  async function pdfOutline(h) {
    const tree = await h.live(h.pdf.getOutline());
    if (!tree || !tree.length) return null;
    const top = tree.slice(0, 40);
    const all = [];
    tree.forEach((a) => { all.push(a); (a.items || []).forEach((b) => all.push(b)); });
    // Sub-sections help in a chapter (one or two top rows) and drown a whole book.
    const rows = all.length <= 40 && tree.length < 12 ? all : top;
    const out = [];
    for (const r of rows) {
      const title = tidy(String(r.title || '')).slice(0, 200);
      if (!title || !r.dest) continue;
      try {
        const dest = typeof r.dest === 'string' ? await h.live(h.pdf.getDestination(r.dest)) : r.dest;
        if (!Array.isArray(dest)) continue;
        const page = typeof dest[0] === 'number' ? dest[0] + 1 : await h.live(h.pdf.getPageIndex(dest[0])) + 1;
        if (page >= 1 && page <= h.pdf.numPages) out.push({ title, page });
      } catch (e) { if (e.code === 'gone') throw e; /* a dead link in the file's contents */ }
    }
    return out.length ? out : null;
  }

  async function runPdf(item) {
    await openGate.enter();
    try {
      mustLive(item);
      await withDoc(item, async (h) => {
        item.pages = h.pdf.numPages;
        if (!item.pages) throw fail('broken');
        const meta = await h.live(h.pdf.getMetadata()).catch(() => null);
        mustLive(item);
        if (meta) item.title = goodTitle(meta.metadata && meta.metadata.get('dc:title')) || goodTitle(meta.info && meta.info.Title) || item.title;
        const vp = (await h.live(h.pdf.getPage(1))).getViewport({ scale: 1 });
        item.pageAspect = round3(vp.width / vp.height);
        if (item.pageAspect > 1.2) { item.type = 'slides'; item.detailKey = 'src.slides'; }
        // The first pages settle the language before the sheet shows it; they are not read twice.
        for (let n = 1; n <= Math.min(3, item.pages); n++) await readLines(item, h, n);
        const sample = [...item.raw.values()].flatMap((r) => r.lines.map((l) => l.text)).join(' ');
        item.language = langOf(sample) || langOf(item.title) || 'en';
        item.outline = await pdfOutline(h).catch(() => null);
        mustLive(item);
        markOpen(item);
        setAuto(item, await firstCover(item, h));
        item.covered.go();
      });
    } finally { openGate.leave(); }
    await readPages(item);
  }

  // ---------- photos ----------
  async function runImages(item) {
    const good = [], bad = [];
    let shot = null;
    for (const file of item.files) {
      try {
        if (!shot) shot = await shootFile(file, { edge: COVER_EDGE });
        else (await decode(file)).close();
        good.push(file);
      } catch (e) { bad.push({ code: e.code || 'broken', fileName: file.name }); }
      mustLive(item);
      await nextTurn();
      mustLive(item);
    }
    if (!good.length) throw fail(bad[0].code);
    item.files = good;
    item.pages = good.length;
    item.pageAspect = shot.aspect;
    markOpen(item);
    setAuto(item, shot);
    bad.forEach((b) => emit('error', null, b)); // the other photos are kept
  }

  // ---------- text and notes ----------
  async function readText(file) {
    const b = new Uint8Array(await bytes(file));
    const as = (enc, fatal) => new TextDecoder(enc, { fatal }).decode(b);
    let s;
    if (b[0] === 0xff && b[1] === 0xfe) s = as('utf-16le');
    else if (b[0] === 0xfe && b[1] === 0xff) s = as('utf-16be');
    else {
      try { s = as('utf-8', true); } catch {
        // Older Chinese Windows files are GB 18030; a stray accent in a Western file is not.
        try { s = as('gb18030', true); if (count(s, /\p{Script=Han}/gu) < s.length * 0.1) s = null; } catch { s = null; }
        if (s == null) s = as('windows-1252');
      }
    }
    if (s.includes('\u0000')) throw fail('broken');
    return s;
  }
  const inlineMd = (s) => s
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, '$2').replace(/(^|[\s(“"])\*(?=\S)([^*]+?)(?<=\S)\*/g, '$1$2').replace(/`([^`]+)`/g, '$1');
  // Blank lines, # headings and list items separate blocks. keep: the line breaks of a typed note stay.
  function textBlocks(src, { md = false, keep = false } = {}) {
    const lines = src.replace(/\r\n?/g, '\n').replace(/^\ufeff?---\n[\s\S]*?\n---\n/, '').split('\n');
    const blocks = [];
    let buf = [], fence = false;
    const words = (s) => tidy(md && !fence ? inlineMd(s) : s);
    const end = () => {
      const text = keep ? buf.join('\n') : buf.reduce(joinLines, '');
      if (text.trim()) blocks.push({ text });
      buf = [];
    };
    const head = (text, level) => blocks.push({ text, heading: true, level });
    lines.forEach((rawLine) => {
      const line = rawLine.trim();
      if (/^(```|~~~)/.test(line)) { end(); fence = !fence; return; }
      if (!line) { end(); return; }
      if (fence) { buf.push(words(line)); return; }
      const h = /^(#{1,6})\s+(.*?)\s*#*$/.exec(line);
      if (h) { end(); if (words(h[2])) head(words(h[2]), h[1].length); return; }
      if (/^(={3,}|-{3,})$/.test(line) && buf.length === 1) { const t = buf[0]; buf = []; head(t, line[0] === '=' ? 1 : 2); return; }
      if (/^([-*_=]\s*){3,}$/.test(line) || /^\|?[\s:|-]*-[\s:|-]*\|[\s:|-]*$/.test(line)) { end(); return; }
      if (md && line.startsWith('|')) { end(); buf.push(words(line.replace(/^\||\|$/g, '').replace(/\s*\|\s*/g, ' | '))); end(); return; }
      const li = /^[-*+•]\s+(.+)/.exec(line);
      if (li) { if (!keep) end(); buf.push('• ' + words(li[1])); return; }
      if (/^\d{1,2}[.)]\s+\S/.test(line) && !keep) end();
      buf.push(words(line.replace(/^(>\s?)+/, '')));
    });
    end();
    return blocks;
  }
  // Documents without page images: every block is already known, so there is nothing to read later.
  function takeBlocks(item, blocks) {
    const byPage = new Map();
    blocks.forEach((b) => { const p = b.page || 1; if (!byPage.has(p)) byPage.set(p, []); byPage.get(p).push(b); });
    item.language = langOf(blocks.slice(0, 200).map((b) => b.text).join(' ')) || langOf(item.title) || 'en';
    const out = [];
    byPage.forEach((list, page) => { toPassages(item, page, list).forEach((p) => out.push(p)); });
    item.passages = out;
  }
  async function runText(item) {
    const blocks = textBlocks(await readText(item.files[0]), { md: extOf(item.name) !== 'txt' });
    mustLive(item);
    if (!blocks.length) throw fail('empty');
    const first = blocks.find((b) => b.heading);
    if (first) item.title = first.text.slice(0, 200);
    takeBlocks(item, blocks);
    markOpen(item);
  }

  // ---------- Word and PowerPoint: a small zip reader ----------
  async function unzip(file) {
    const head = await headOf(file);
    // Office files with a password are not zip files but an older container.
    if (head.startsWith('\u00d0\u00cf\u0011\u00e0')) throw fail('password');
    const tail = new DataView(await bytes(file.slice(Math.max(0, file.size - 65557))));
    let e = tail.byteLength - 22;
    while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e -= 1;
    if (e < 0) throw fail('broken');
    const total = tail.getUint16(e + 10, true), size = tail.getUint32(e + 12, true), off = tail.getUint32(e + 16, true);
    if (off === 0xffffffff || off + size > file.size) throw fail('broken');
    const b = await bytes(file.slice(off, off + size)), d = new DataView(b), td = new TextDecoder(), map = new Map();
    for (let p = 0, i = 0; i < total && p + 46 <= b.byteLength && d.getUint32(p, true) === 0x02014b50; i++) {
      const nl = d.getUint16(p + 28, true);
      map.set(td.decode(new Uint8Array(b, p + 46, nl)), { m: d.getUint16(p + 10, true), c: d.getUint32(p + 20, true), u: d.getUint32(p + 24, true), o: d.getUint32(p + 42, true) });
      p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
    }
    const blob = async (name, type) => {
      const z = map.get(name);
      if (!z) return null;
      if (z.u > MAX_BYTES * 2) throw fail('toolarge'); // a tiny file can unpack to gigabytes
      const h = new DataView(await bytes(file.slice(z.o, z.o + 30)));
      const s = z.o + 30 + h.getUint16(26, true) + h.getUint16(28, true), raw = file.slice(s, s + z.c);
      if (z.m === 0) return new Blob([raw], { type });
      return new Blob([await new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob()], { type });
    };
    const xml = async (name) => {
      const x = await blob(name, 'application/xml');
      if (!x) return null;
      const doc = new DOMParser().parseFromString(await x.text(), 'application/xml');
      if (doc.getElementsByTagName('parsererror').length) throw fail('broken');
      return doc;
    };
    return { names: [...map.keys()], blob, xml };
  }
  const all = (el, name) => (el ? [...el.getElementsByTagNameNS('*', name)] : []);
  const kid = (el, name) => (el ? [...el.children].find((c) => c.localName === name) : null);
  const attr = (el, name) => { const a = el && [...el.attributes].find((x) => x.localName === name); return a ? a.value : ''; };
  async function coreTitle(z) {
    const core = await z.xml('docProps/core.xml').catch(() => null);
    const el = all(core, 'title')[0];
    return goodTitle(el && el.textContent);
  }
  // Text of one Word or PowerPoint paragraph. onPage is called where Word last broke the page.
  function paraText(el, onPage) {
    let s = '';
    const walk = (node) => [...node.children].forEach((c) => {
      const n = c.localName;
      if (n === 't') s += c.textContent;
      else if (n === 'lastRenderedPageBreak' || (n === 'br' && attr(c, 'type') === 'page')) { if (onPage) onPage(n === 'br', s); }
      else if (n === 'br' || n === 'tab' || n === 'cr') s += ' ';
      else if (n === 'noBreakHyphen') s += '-';
      else if (!['p', 'pPr', 'rPr', 'del', 'moveFrom', 'Fallback', 'instrText'].includes(n)) walk(c);
    });
    walk(el);
    return tidy(s);
  }

  async function runDocx(item) {
    const z = await unzip(item.files[0]);
    const doc = await z.xml('word/document.xml');
    const body = all(doc, 'body')[0];
    if (!body) throw fail('broken');
    const styles = await z.xml('word/styles.xml').catch(() => null);
    const title = await coreTitle(z);
    mustLive(item);
    const levels = new Map(); // style id -> heading level; ids are localised, names are not
    all(styles, 'style').forEach((st) => {
      const name = attr(kid(st, 'name'), 'val').toLowerCase(), m = /^heading (\d)/.exec(name);
      if (m) levels.set(attr(st, 'styleId'), Number(m[1]));
      else if (name === 'title') levels.set(attr(st, 'styleId'), 1);
    });
    // Word stores where it last broke the pages. Without that, only the breaks set by hand count.
    const rendered = all(body, 'lastRenderedPageBreak').length > 0;
    const blocks = [];
    let page = 1;
    const take = (el) => {
      let turns = 0;
      const text = paraText(el, (byHand, before) => { if (byHand === rendered) return; if (before.trim()) turns += 1; else page += 1; });
      const at = page;
      page += turns;
      return { text, page: at };
    };
    const walk = (node) => [...node.children].forEach((c) => {
      if (c.localName === 'p') {
        const pPr = kid(c, 'pPr'), level = levels.get(attr(kid(pPr, 'pStyle'), 'val')), b = take(c);
        if (!b.text) return;
        if (level && b.text.length < 200) Object.assign(b, { heading: true, level });
        else if (kid(pPr, 'numPr')) b.text = '• ' + b.text;
        blocks.push(b);
      } else if (c.localName === 'tbl') {
        all(c, 'tr').forEach((tr) => {
          const at = page, cells = [...tr.children].filter((x) => x.localName === 'tc')
            .map((tc) => all(tc, 'p').map((p) => take(p).text).filter(Boolean).join(' ')).filter(Boolean);
          if (cells.length) blocks.push({ text: cells.join(' | '), page: at });
        });
      } else if (!['sectPr', 'Fallback', 'del'].includes(c.localName)) walk(c);
    });
    walk(body);
    if (!blocks.length) throw fail('empty');
    item.pages = page;
    item.title = title || item.title;
    takeBlocks(item, blocks);
    markOpen(item);
    const thumb = z.names.find((n) => /^docProps\/thumbnail\.(jpe?g|png)$/i.test(n));
    if (thumb) await thumbCover(item, z, thumb);
  }
  async function thumbCover(item, z, name) {
    try {
      const shot = await shootFile(await z.blob(name, /png$/i.test(name) ? 'image/png' : 'image/jpeg'), { edge: COVER_EDGE });
      mustLive(item);
      setAuto(item, shot);
    } catch { mustLive(item); /* no usable preview: the app draws a title cover */ }
  }

  async function runPptx(item) {
    const z = await unzip(item.files[0]);
    const pres = await z.xml('ppt/presentation.xml');
    if (!pres) throw fail('broken');
    const size = all(pres, 'sldSz')[0], cx = Number(attr(size, 'cx')), cy = Number(attr(size, 'cy'));
    item.pageAspect = cx && cy ? round3(cx / cy) : 1.778;
    item.title = (await coreTitle(z)) || item.title;
    // File numbers follow the order slides were made; the relations give the order they are shown.
    const rels = await z.xml('ppt/_rels/presentation.xml.rels').catch(() => null);
    const target = new Map(all(rels, 'Relationship').map((r) => [r.getAttribute('Id'), r.getAttribute('Target') || '']));
    let files = all(pres, 'sldId').map((el) => target.get(el.getAttribute('r:id'))).filter(Boolean)
      .map((t) => (t.startsWith('/') ? t.slice(1) : 'ppt/' + t)).filter((n) => z.names.includes(n));
    if (!files.length) {
      const num = (n) => Number(/(\d+)\.xml$/.exec(n)[1]);
      files = z.names.filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => num(a) - num(b));
    }
    if (!files.length) throw fail('empty');
    item.pages = files.length;
    const blocks = [], outline = [];
    for (let i = 0; i < files.length; i++) {
      const slide = await z.xml(files[i]).catch(() => null);
      mustLive(item);
      const heads = [], rest = [];
      all(slide, 'sp').concat(all(slide, 'graphicFrame')).forEach((el) => {
        if (el.closest('Fallback')) return;
        if (el.localName === 'graphicFrame') {
          all(el, 'tr').forEach((tr) => {
            const text = all(tr, 'tc').map((tc) => all(tc, 'p').map((p) => paraText(p)).filter(Boolean).join(' ')).filter(Boolean).join(' | ');
            if (text) rest.push({ text, page: i + 1 });
          });
          return;
        }
        const kind = attr(all(el, 'ph')[0], 'type');
        if (['sldNum', 'ftr', 'dt', 'hdr'].includes(kind)) return;
        const texts = all(el, 'p').map((p) => paraText(p)).filter(Boolean);
        if (kind === 'title' || kind === 'ctrTitle') { if (texts.length) heads.push({ text: texts.join(' '), page: i + 1, heading: true, level: 1 }); }
        else texts.forEach((text) => rest.push({ text, page: i + 1 }));
      });
      if (heads.length && outline.length < 40) outline.push({ title: heads[0].text.slice(0, 200), page: i + 1 });
      blocks.push(...heads, ...rest);
      if (i % 10 === 9) await nextTurn();
      mustLive(item);
    }
    item.outline = outline;
    takeBlocks(item, blocks);
    markOpen(item);
    const thumb = z.names.find((n) => /^docProps\/thumbnail\.(jpe?g|png)$/i.test(n));
    if (thumb) await thumbCover(item, z, thumb);
  }

  // ---------- life of an item ----------
  const RUN = { pdf: runPdf, image: runImages, text: runText, docx: runDocx, pptx: runPptx };
  const LOOK = { pdf: ['pdf', 'src.pdf'], image: ['image', 'src.photos'], text: ['doc', 'src.text'], docx: ['doc', 'src.doc'], pptx: ['slides', 'src.pptx'], note: ['note', 'src.note'] };

  function markOpen(item) {
    item.isOpen = true;
    item.opened.go();
    emit('draft', item);
  }
  function finish(item) {
    item.done = true;
    item.raw.clear();
    const sample = item.passages.slice(0, 80).map((p) => p.text).join(' ');
    item.language = langOf(sample) || item.language;
    item.covered.go();
    const patch = { language: item.language, noText: noTextOf(item), outline: outlineOf(item), pages: item.pages };
    if (item.record) Object.assign(item.record, patch);
    if (item.committed || item.saving) save(item);
    if (item.committed) { flat = null; emit('update', item, { done: true, patch }); } else emit('draft', item);
  }
  async function run(item) {
    try {
      await RUN[item.kind](item);
      mustLive(item);
      finish(item);
    } catch (e) {
      if (!item.alive) return; // discarded or removed while it was being read
      if (item.isOpen) { // the file opened, so keep what was read
        console.warn('Importer: reading stopped early', e);
        if (item.kind === 'pdf') flush(item, item.read);
        finish(item);
        return;
      }
      if (!e.code || typeof e.code !== 'string') console.error('Importer', e);
      kill(item);
      emit('error', item, { code: typeof e.code === 'string' ? e.code : 'broken', fileName: item.name });
    }
  }
  // Stops all work on an item and lets everything that waits for it go on.
  function kill(item) {
    item.alive = false;
    clearTimeout(item.saveT);
    items.delete(item.id);
    dropDraft(item);
    closeDoc(item.id);
    if (item.ask) { const r = item.ask; item.ask = null; r(null); }
    item.opened.go(); item.covered.go();
    item.password = null;
    item.raw.clear();
    revokeLater(item.url); item.url = null;
    [...shots].forEach(([k, s]) => { if (s.id === item.id) dropShot(k); });
    flat = null;
  }
  // Text that was still being read when the page closed.
  function resume() {
    [...items.values()].filter((i) => i.committed && !i.done && i.kind === 'pdf').forEach((item) => {
      if (!canDraw(item)) return; // a file with a password: the password was never stored
      item.bare = item.textless;
      readPages(item).then(() => { mustLive(item); finish(item); }, noop).catch(noop); // offline: tried again next time
    });
  }

  function start(kind, files) {
    const key = files.map((f) => [f.name, f.size, f.lastModified].join('/')).join('|');
    const twin = [...items.values()].find((i) => i.key === key && !i.committed && !i.saving && i.draft);
    if (twin) { emit('draft', twin); return twin.draft; } // picked twice: show the draft that is already there
    const item = makeItem(kind, files);
    [item.type, item.detailKey] = LOOK[kind];
    item.name = files[0].name || '';
    item.key = key;
    item.pages = kind === 'image' ? files.length : 1;
    const name = cleanName(item.name);
    // 'IMG_2041' is no title. The UI shows its own placeholder for an empty one.
    item.title = kind === 'image' && CAMERA_NAME.test(name) ? '' : name;
    const before = [...items.values()].find((i) => i.key === key && i.committed);
    item.draft = {
      id: 'd-' + item.id.slice(2), fileName: item.name, fileCount: files.length, title: '', type: item.type, language: 'en', pages: item.pages,
      aspect: 0.75, coverUrl: null, status: 'opening', readPages: 0, noText: false,
      courseGuess: guessCourse(item.name), alreadyIn: before ? before.id : null,
    };
    items.set(item.id, item);
    drafts.push(item.draft);
    emit('draft', item);
    run(item);
    return item.draft;
  }

  async function handleFiles(files) {
    const photos = [], made = [];
    for (const file of Array.from(files || [])) {
      let kind = kindOf(file);
      if (!kind && !extOf(file.name)) {
        const head = await headOf(file);
        kind = head.startsWith('%PDF') ? 'pdf' : /^(\u00ff\u00d8\u00ff|\u0089PNG|GIF8|RIFF.{4}WEBP)/s.test(head) || isHeic(head) ? 'image' : null;
      }
      const code = !kind ? 'unsupported' : !file.size ? 'empty' : file.size > MAX_BYTES ? 'toolarge' : null;
      if (code) emit('error', null, { code, fileName: file.name });
      else if (kind === 'image') photos.push(file);
      else made.push(start(kind, [file]));
    }
    if (photos.length) {
      // Pickers return photos in no reliable order; camera names count up.
      photos.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'en', { numeric: true }));
      made.push(start('image', photos));
    }
    return [...new Set(made)];
  }

  // ---------- the picker ----------
  // One input on <body>: inside #screen a render would remove it while the picker is open.
  let input = null, inputKind = 'file';
  function pick(kind = 'file') {
    if (!input) {
      input = document.createElement('input');
      input.type = 'file';
      input.hidden = true;
      input.tabIndex = -1;
      input.setAttribute('aria-hidden', 'true');
      input.addEventListener('change', () => {
        const files = Array.from(input.files || []); // a copy: the list empties with the value
        input.value = '';                            // so the same file can be picked again
        if (!files.length) return;
        if (!inputKind.startsWith('cover:')) { handleFiles(files); return; }
        const id = inputKind.slice(6);
        setCover(id, { file: files[0] }).catch((e) => emit('error', find(id), { code: e.code || 'broken', fileName: files[0].name }));
      });
      document.body.appendChild(input);
    }
    inputKind = kind;
    const cover = kind.startsWith('cover:');
    input.accept = cover || kind === 'photo' ? 'image/*'
      : '.pdf,.docx,.pptx,.txt,.md,.markdown,application/pdf,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,image/*';
    input.multiple = !cover;
    if (kind === 'photo') input.setAttribute('capture', 'environment'); else input.removeAttribute('capture');
    input.click();
  }

  // ---------- drafts to sources ----------
  function recordOf(item, courseId, today) {
    return {
      id: item.id, courseId: courseId || null, type: item.type, title: item.title,
      detailKey: item.detailKey, detailP: { n: item.pages }, pages: item.pages, firstPage: 1, lastPage: null,
      aspect: item.cover ? item.cover.aspect : item.pageAspect, language: item.language,
      imported: today || new Date().toLocaleDateString('en-CA'), lastOpened: null, progress: 0,
      userAdded: true, hasCover: !!item.cover, noText: noTextOf(item), outline: outlineOf(item),
    };
  }
  // Waits until the file is open (so pages and language are known) and a moment for the cover.
  // The text may still be read after this; 'update' and 'cover' events carry what changes.
  function commit(draftId, opts = {}, today) {
    const item = [...items.values()].find((i) => i.draft && i.draft.id === draftId && !i.committed);
    if (!item) return Promise.reject(fail('gone'));
    if (!item.saving) item.saving = (async () => { // a second tap gets the same promise
      await item.opened.p;
      await Promise.race([item.covered.p, sleep(2500)]);
      mustLive(item);
      item.title = (opts.title || '').trim() || item.title || cleanName(item.name);
      await save(item);
      mustLive(item);
      item.committed = true;
      dropDraft(item);
      flat = null;
      item.record = recordOf(item, opts.courseId, today);
      saveFiles(item);
      return item.record;
    })();
    return item.saving;
  }
  async function createNote({ title = '', body = '', courseId } = {}, today) {
    const blocks = textBlocks(body, { keep: true });
    if (!blocks.length && !title.trim()) throw fail('empty');
    const item = makeItem('note', null);
    [item.type, item.detailKey] = LOOK.note;
    item.title = title.trim() || blocks[0].text.split('\n')[0].slice(0, 60).trim();
    item.isOpen = item.done = item.committed = true;
    takeBlocks(item, blocks);
    items.set(item.id, item);
    flat = null;
    item.record = recordOf(item, courseId, today);
    await save(item);
    mustLive(item);
    return item.record;
  }
  function discard(draftId) {
    const item = [...items.values()].find((i) => i.draft && i.draft.id === draftId && !i.committed);
    if (!item) return;
    const wasSaving = !!item.saving;
    kill(item);
    if (wasSaving) erase(item.id);
    emit('draft', item, { removed: true });
  }
  function answerPassword(draftId, password) {
    if (password == null) { discard(draftId); return; }
    const item = find(draftId);
    if (!item || !item.ask) return;
    const r = item.ask;
    item.ask = null;
    r(String(password));
  }
  async function erase(id) {
    await ready;
    if (!db) return;
    try { await tx(STORES, 'readwrite', (s) => { STORES.forEach((n) => s(n).delete(id)); }); } catch { /* prune() gets it next time */ }
  }
  async function remove(sourceId) {
    const item = items.get(sourceId);
    if (item) { kill(item); if (item.committed) emit('update', item, { removed: true }); else emit('draft', item, { removed: true }); }
    await erase(sourceId);
  }
  async function clear() {
    epoch += 1;
    [...items.values()].forEach(kill);
    drafts.length = 0;
    flat = null;
    emit('update', null, { cleared: true });
    await ready;
    if (!db) return;
    try { await tx(STORES, 'readwrite', (s) => { STORES.forEach((n) => s(n).clear()); }); } catch { /* blocked storage */ }
  }
  // Sources can disappear from S.data without remove() (cleared site data, an old save).
  async function prune(liveIds) {
    await ready;
    const live = new Set(liveIds);
    await Promise.all([...items.values()].filter((i) => i.committed && !live.has(i.id)).map((i) => remove(i.id)));
  }

  // ---------- covers and page images ----------
  async function setCover(id, what) {
    const item = find(id);
    if (!item) throw fail('gone');
    const seq = item.coverSeq += 1;
    let shot = null, mode = 'auto';
    if (what && what.file) {
      if (what.file.size > MAX_BYTES) throw fail('toolarge');
      shot = await shootFile(what.file, { edge: COVER_EDGE }); mode = 'file';
    } else if (what && what.page) {
      if (!canDraw(item)) throw fail(item.locked ? 'password' : 'unsupported');
      shot = await drawPage(item, clamp(Math.round(what.page), 1, item.pages), { edge: COVER_EDGE }); mode = 'page';
    } else if (what && what.plain) mode = 'plain';
    mustLive(item);
    if (seq !== item.coverSeq) return item.url; // a later choice won
    applyCover(item, mode === 'auto' ? item.auto : shot, mode);
    return item.url;
  }
  // A file with a password can be drawn only while this page still knows the password.
  const canDraw = (item) => !!item && (item.kind === 'pdf' || item.kind === 'image') && item.isOpen && item.pages > 0
    && !!(item.files || item.hasFile) && (!item.locked || item.password != null);
  async function drawPage(item, n, size) {
    await drawGate.enter();
    try {
      mustLive(item);
      let shot;
      if (item.kind === 'image') shot = await shootFile((await filesOf(item))[n - 1], size);
      else {
        const { blank, ...rest } = await withDoc(item, (h) => shootPage(h, n, Object.assign({ notes: !size.edge }, size)));
        shot = rest;
      }
      mustLive(item);
      return shot;
    } finally { drawGate.leave(); }
  }

  // Last used images, oldest first. Small ones (the choose-a-page strip) have their own, longer
  // list, so scrolling the strip does not push out the pages being read.
  const shots = new Map();
  function dropShot(key) {
    const s = shots.get(key);
    shots.delete(key);
    if (s) s.p.then(revokeLater, noop);
  }
  function pageImage(sourceId, pageNo, cssWidth = 360) {
    const item = find(sourceId);
    if (!canDraw(item)) return Promise.reject(fail(item && item.locked ? 'password' : 'unsupported'));
    const n = clamp(Math.round(pageNo) || 1, 1, item.pages);
    const dpr = clamp(window.devicePixelRatio || 1, 1.5, 3);
    const width = Math.ceil(clamp(cssWidth * dpr, 120, 2400) / 60) * 60; // steps, so a small resize reuses the image
    const key = `${item.id}:${n}:${width}`, small = width <= 480;
    let s = shots.get(key);
    if (s) shots.delete(key);
    else {
      s = { id: item.id, small, p: drawPage(item, n, { width }).then((shot) => URL.createObjectURL(shot.blob)) };
      const made = s;
      s.p.catch(() => { if (shots.get(key) === made) shots.delete(key); });
    }
    shots.set(key, s);
    const same = [...shots].filter(([, x]) => x.small === small);
    if (same.length > (small ? 48 : 12)) dropShot(same[0][0]);
    return s.p;
  }

  // ---------- public ----------
  window.Importer = {
    ready,
    get persistent() { return persistent; },
    drafts,
    pick, handleFiles, commit, discard, createNote, answerPassword, remove, clear, prune,
    setCourses(list) {
      courses = (list || []).filter((c) => c && c.code);
      items.forEach((i) => { if (i.draft && !i.committed) i.draft.courseGuess = guessCourse(i.name); });
    },
    on(fn) { subs.add(fn); return () => { subs.delete(fn); }; },
    passages() {
      if (!flat) flat = [...items.values()].filter((i) => i.committed).flatMap((i) => i.passages);
      return flat;
    },
    passagesOf: (sourceId) => { const i = items.get(sourceId); return i ? i.passages : EMPTY; },
    coverUrl: (sourceId) => { const i = find(sourceId); return i ? i.url : null; },
    setCover,
    pageCount: (sourceId) => { const i = find(sourceId); return i ? i.pages : 0; },
    pageImage,
    hasPages: (sourceId) => canDraw(find(sourceId)),
    isReading: (sourceId) => { const i = find(sourceId); return !!i && !i.done; },
  };
})();
