/*
 * The journeys of the browser walk: whole tasks, done as a student does them, with real clicks and
 * typing. Each starts on fresh sample data. walk.js calls this file with its helpers (J).
 */
module.exports = async function journeys(J) {
  const { check, ensure, equal, setUp, open, scan, E } = J, page = J.page;
  const act = (name, more = '') => `[data-act="${name}"]${more}`;
  const click = (...args) => page.click(act(...args));
  const close = () => page.click('button' + act('close')); // the scrim closes too
  const card = (id) => E((x) => { const c = S.data.cards.find((y) => y.id === x); return c && { state: c.state, due: c.due, checks: c.checksPassed || 0 }; }, id);
  const sample = (id) => E((x) => SAMPLES[x][I18n.lang], id);
  const here = () => E(() => ({ route: S.route.name, card: S.route.cardId, page: (document.querySelector('#appbody .rvtext') && 'result') || (document.querySelector('#appbody .rvw') && 'write') || 'verdict' }));
  const headline = () => E(() => document.querySelector('#rv-h').textContent);
  const rested = () => page.until('document.getAnimations().every((a) => a.playState !== "running") && !document.querySelector("#ghosts > *")');
  const look = async (where) => { await rested(); const f = await scan(); ensure(!f.length, `${where}:\n${f.join('\n')}`); };
  const write = async (text, button = 'rv-submit') => { await page.fill('#appbody .rvw', text); await click(button); await page.until('!document.querySelector("#appbody .rvw")'); };

  // Opens a part of the test panel.
  const part = async (id) => { if (await E(() => document.getElementById('tpanel').hidden)) await page.click('#test-toggle'); await page.click('#p-' + id); };

  // ---------- one complete review ----------
  async function review(dev, lang) {
    await page.click('#start-review');
    // c2, a due check: closed book. A complete answer passes the first of two checks.
    equal((await here()).card, 'c2', 'the first card');
    equal(await E(() => [!!document.querySelector('[data-act="rv-hint"]'), !!document.querySelector('[data-act="rv-forgot"]')]), [false, true], 'a check offers no hint (hint, “I don’t remember”)');
    await click('rv-about');
    equal(await E(() => document.querySelectorAll('#overlay [data-act="rv-passage"]').length), 0, 'sources listed during a check');
    await page.key('Escape');
    await write((await sample('c2')).check[1]);
    await look('the result of the check');
    equal(await card('c2'), { state: 'explained', due: '2026-12-23', checks: 1 }, 'c2 after a passed check');
    await click('open-card', '[data-replace]');
    // c1, confused: one hint, then a complete answer. It counts as practice.
    equal((await here()).card, 'c1', 'the second card');
    await click('rv-hint');
    const hint = await E(() => ({ shown: document.querySelector('#overlay .sbody, #overlay .dialog').innerText, steps: S.data.ai.ladder.line.map((s) => Content.local(s.text)) }));
    equal(hint.steps.map((s) => hint.shown.replace(/\s/g, '').includes(s.replace(/\s/g, ''))), [true, false, false, false], 'the levels shown after asking for a hint');
    await look('the hint');
    await click('rv-hint-at', '[data-lv="1"]');
    equal(await E(() => !!document.querySelector('#overlay [data-lv="2"]')), false, 'level 3 is offered before an attempt');
    await close();
    await write((await sample('c1')).teach[1]);
    equal((await card('c1')).state, 'practicing', 'c1 explained with a hint');
    await click('open-card', '[data-replace]');
    // c3: a point is missing, try again with the same words, then the follow-up question.
    equal((await here()).card, 'c3', 'the third card');
    const c3 = await sample('c3');
    await write(c3.teach[0]);
    ensure(await E(() => document.querySelectorAll('#appbody .rvl .src').length) > 0, 'a missing point has no link to its source');
    await look('the missing points');
    await click('rv-again');
    equal(await E(() => document.querySelector('#appbody .rvw').value), c3.teach[0], 'the words kept for another try');
    await write(c3.teach[1]);
    equal((await card('c3')).state, 'practicing', 'c3 before the follow-up question');
    await click('rv-follow');
    await look('the follow-up question');
    await write(c3.follow, 'rv-answer');
    equal(await card('c3'), { state: 'explained', due: '2026-12-19', checks: 0 }, 'c3 after its teach-back');
    await look('the verdict');
    await click('open-card', '[data-replace]');
    // c6: every point, but no answer to the follow-up. It stays in practice.
    equal((await here()).card, 'c6', 'the last card');
    await write((await sample('c6')).teach[1]);
    await click('rv-follow');
    await write(lang === 'zh' ? '我不知道' : 'I do not know', 'rv-answer');
    equal((await card('c6')).state, 'practicing', 'c6 after a wrong follow-up answer');
    await page.click('#appbody .rvfoot .r button');
    equal((await here()).route, 'today', 'the page after the last card');
    await page.until('!document.querySelector("#appbody .rv")');
    equal(await E(() => [...document.querySelectorAll('.due .row, .done .row')].map((r) => `${r.closest('.due') ? 'due' : 'done'} ${r.dataset.card}`)), ['due c1', 'due c6', 'done c2', 'done c3'], 'Today after the review');
    await look('Today after the review');
    if (dev === 'phone') await J.picture('journey', dev, lang, 'after the review');
  }
  // Every animation the app starts, with its frames, and every CSS one.
  const record = () => E(() => {
    window.MOVES = [];
    const play = Element.prototype.animate;
    Element.prototype.animate = function (frames, o) { MOVES.push({ what: [...new Set(frames.flatMap(Object.keys))].join(), ms: o.duration }); return play.call(this, frames, o); };
    ['animationstart', 'transitionrun'].forEach((type) => document.getElementById('screen').addEventListener(type, (ev) => MOVES.push({ what: type + ' ' + (ev.animationName || ev.propertyName), ms: ev.elapsedTime })));
  });
  const moves = () => E(() => [...new Set(MOVES.map((m) => m.what))].sort());
  for (const [dev, lang, theme] of [['phone', 'en', 'light'], ['tabletp', 'zh', 'light'], ['tablet', 'en', 'dark']]) {
    await check('journey', `a complete review, ${dev}, ${lang}, full motion: only the three motions play`, async () => {
      await setUp(dev, lang, theme, 'full'); await record();
      await review(dev, lang);
      const played = await moves();
      ensure(played.includes('clipPath'), 'no page or sheet unfolded, so nothing was tested');
      equal(played.filter((m) => !['clipPath', 'transform', 'animationstart state', 'transitionrun background-color'].includes(m)), [], 'other motions');
    });
  }
  for (const [dev, lang, theme] of [['phone', 'zh', 'dark'], ['tablet', 'zh', 'light']]) {
    await check('journey', `a complete review, ${dev}, ${lang}, reduced motion: nothing moves, levels fade briefly`, async () => {
      await setUp(dev, lang, theme, 'reduced'); await record();
      await review(dev, lang);
      equal(await moves(), ['opacity'], 'motions');
      ensure(await E(() => MOVES.every((m) => m.ms <= 150)), 'a fade is longer than 150 ms');
    });
  }

  // ---------- the reading page ----------
  const styleOf = (sel) => E((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.checkVisibility()); if (!el) return null; const c = getComputedStyle(el); return { size: c.fontSize, font: c.fontFamily.replace(/["']/g, '').split(',')[0], align: c.textAlign, height: Math.round(parseFloat(c.lineHeight) / parseFloat(c.fontSize) * 100) / 100 }; }, sel);
  for (const dev of J.SIZES) {
    await check('reading page', `${dev}: text has the size and the fonts the student chose`, async () => {
      await setUp(dev, 'en');
      await open(['', { name: 'reader', sourceId: 's-ch5' }, { data: (S) => { S.reading.view = 'original'; S.ui.revealed = { p1: true }; } }]);
      const text = '#rs .para[data-pid="p1"]:not([data-tr])', zh = '#rs .para[data-pid="p1"][data-tr]';
      equal(await styleOf(text), { size: '17px', font: 'Literata', align: 'left', height: 1.5 }, 'the paragraph at first');
      await click('reading-settings');
      await click('rs-font', '[data-v="Merriweather"]');
      await click('rs-font', '[data-v="Noto Serif SC"]');
      await E(() => document.querySelector('[data-change="rs-size"]').focus());
      for (let i = 0; i < 4; i++) await page.key('ArrowRight');
      const want = { size: '21px', font: 'Merriweather', align: 'left', height: 1.5 }, wantZh = { size: '21px', font: 'Noto Serif SC', align: 'justify', height: 1.7 };
      equal([await styleOf(text), await styleOf(zh)], [want, wantZh], 'the paragraph and its translation after the choice');
      equal(await E(() => getComputedStyle(document.querySelector('#rs .zt')).textIndent), '42px', 'the first-line indent of the Chinese');
      await click('rs-measure', '[data-v="narrow"]');
      equal(await E(() => getComputedStyle(document.querySelector('#rs .col')).maxWidth), 27 * 21 + 'px', 'the width of the text');
      await page.reload();
      equal(await styleOf(text), want, 'the paragraph after a reload');
      // The card page and the passage in its sheet take the same choice.
      await open(['', { name: 'card', cardId: 'c1', from: 'library' }], { size: 21, fontLatin: 'Merriweather', fontCjk: 'Noto Serif SC' });
      const { size, font } = await styleOf('#appbody .rvw');
      equal([size, font], ['21px', 'Merriweather'], 'the answer on the card page');
      for (const size of [12, 28]) for (const fontLatin of await E(() => [...new Set([...document.fonts].map((f) => f.family.replace(/"/g, '')))].filter((f) => ['Literata', 'Merriweather', 'Noto Serif', 'Noto Sans', 'Atkinson Hyperlegible'].includes(f)))) {
        await open(['', { name: 'reader', sourceId: 's-ch5' }], { size, fontLatin });
        const s = await styleOf(text);
        equal([s.size, s.font], [size + 'px', fontLatin], 'the paragraph');
      }
    });
  }
  // Where a passage lies in the part of the reading page that nothing covers, in pixels of the app.
  const placeOf = (pid) => E((id) => {
    const root = document.getElementById('screen'), box = (el) => UI.box(el, root), rs = document.getElementById('rs'), p = document.querySelector(`#rs [data-pid="${id}"]:not([data-tr])`);
    const bar = root.querySelector('.readerbar:not(.away)'), sheet = root.querySelector('#overlay .sheet');
    const a = box(p), b = box(rs), bottom = Math.min(b.b, ...[bar, sheet].filter(Boolean).map((e) => box(e).y));
    return { top: Math.round(a.y - b.y), over: Math.round(a.b - bottom), room: Math.round(bottom - b.y), high: Math.round(a.h), scale: root.getBoundingClientRect().width / root.offsetWidth };
  }, pid);
  const visible = (at) => at.top >= -1 && (at.over <= 1 || (at.high > at.room && at.top < at.room / 2));
  await check('reading page', 'a source opens with its passage in view, also when the device frame is scaled down', async () => {
    const bad = [];
    let n = 0;
    for (const dev of J.SIZES) {
      await page.size(1100, 640);
      await setUp(dev, 'zh');
      // With real clicks: from a card, by its source, into the book.
      await open(['', { name: 'card', cardId: 'c1', from: 'library' }]);
      await click('rv-about'); await click('rv-passage', '[data-p="p-l14"]'); await click('open-anchor', '[data-p="p-l14"]');
      await page.until('document.querySelector("#rs .flash")'); await page.wait(60);
      const at = await placeOf('p-l14');
      ensure(at.scale < 0.95, `the frame is not scaled down on ${dev} (${at.scale})`);
      if (!visible(at)) bad.push(`${dev}, by clicks, p-l14: ${JSON.stringify(at)}`);
      for (const size of [17, 28]) for (const pid of await E(() => S.data.passages.map((p) => p.id))) {
        await E(async (id, px) => { S.reading.size = px; App.resetData(); App.go('reader', { sourceId: S.data.passages.find((p) => p.id === id).sourceId, flash: id }); for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); }, pid, size);
        const p = await placeOf(pid);
        n += 1;
        if (!visible(p)) bad.push(`${dev}, text ${size}, ${pid}: ${JSON.stringify(p)}`);
      }
    }
    ensure(!bad.length, `${bad.length} of ${n} out of view:\n${bad.slice(0, 12).join('\n')}`);
    return `${n} passages`;
  });
  await check('reading page', 'the passage a sheet is about stays in view above the sheet', async () => {
    const bad = [];
    for (const dev of ['phone', 'tabletp']) {
      await page.size(1100, 640); await setUp(dev, 'en');
      for (const pid of ['p1', 'p4', 'p7']) {
        await open(['', { name: 'reader', sourceId: 's-ch5' }, { then: `(S) => Screens.kit.openResult({ kind: 'explain', pid: '${pid}' })` }]);
        const at = await placeOf(pid);
        if (!visible(at)) bad.push(`${dev} ${pid}: ${JSON.stringify(at)}`);
      }
    }
    ensure(!bad.length, bad.join('\n'));
  });

  // ---------- marking a passage: real selection of text ----------
  const select = async (pid) => {
    const { x, y, w } = await E(async (id) => {
      const p = document.querySelector(`#rs [data-pid="${id}"]:not([data-tr])`); p.scrollIntoView({ block: 'center' });
      await new Promise((r) => setTimeout(r, 200));
      const texts = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), range = document.createRange();
      let n = texts.nextNode(); while (n.parentElement.closest('.pmark')) n = texts.nextNode(); // not the icon in front
      range.selectNodeContents(n);
      const r = range.getClientRects()[0];
      return { x: r.left + 2, y: r.top + r.height / 2, w: r.width - 4 };
    }, pid);
    await page.mouse('mouseMoved', x, y); await page.mouse('mousePressed', x, y, { buttons: 1 });
    await page.mouse('mouseMoved', x + w / 2, y, { buttons: 1 }); await page.mouse('mouseMoved', x + w, y, { buttons: 1 });
    await page.mouse('mouseReleased', x + w, y);
    await page.until('document.querySelector("#overlay .seltb")');
  };
  await check('journey', 'mark a passage, note it, highlight it, add a term: kept after a reload, in the right course', async () => {
    await setUp('phone', 'en', 'light', 'full');
    await click('nav', '[data-to="library"]');
    await click('open-source', '[data-src="s-st7"]');
    await page.until('document.querySelector("#rs")');
    const before = await E(() => [S.data.cards.length, S.data.notes.length, S.data.annotations.length, S.data.glossary.length]);
    await select('p-st1'); await look('the toolbar of a selection');
    await click('sel-confused');
    await page.fill('#cnote', 'Why all samples?'); await close();
    await select('p-st2'); await click('sel-more'); await look('the menu of a selection'); await click('mi', '[data-k="note"]');
    await page.fill('#nt', 'My note'); await click('save-note');
    await select('p-st2'); await click('sel-more'); await click('mi', '[data-k="hl-y"]');
    await select('p-st2'); await click('sel-more'); await click('mi', '[data-k="addterm"]');
    await page.fill('#gt', 'larger sample'); await page.fill('#gz', '更大的样本'); await click('save-term');
    await page.wait(500); await page.reload();
    const now = await E(() => ({ n: [S.data.cards.length, S.data.notes.length, S.data.annotations.length, S.data.glossary.length], card: S.data.cards.slice(-1)[0], term: S.data.glossary.slice(-1)[0] }));
    equal(now.n, before.map((x) => x + 1), 'cards, notes, highlights, terms');
    equal([now.card.state, now.card.courseId, now.card.note, now.card.anchors], ['confused', 'stat', 'Why all samples?', ['p-st1']], 'the new card');
    equal([now.term.courseId, now.term.field, now.term.locked], ['stat', 'Statistics', true], 'the new term');
  });
  // From any page to a card in the library, as a student goes there.
  const libraryCard = async (id) => { await E(() => { while (S.route.name !== 'library' && document.querySelector('#appbody [data-act="back"]')) document.querySelector('#appbody [data-act="back"]').click(); }); await click('nav', '[data-to="library"]'); await page.click('#appbody .tb[data-tab="cards"]'); await click('open-card', `[data-card="${id}"]`); };
  const nextDay = async (n = 1) => { await part('demo'); for (let i = 0; i < n; i++) await page.click('#d-next'); };
  for (const dev of ['phone', 'tablet']) {
    await check('journey', `${dev}: what the student wrote is still there when the day moves`, async () => {
      await setUp(dev, 'en');
      const field = () => E(() => document.querySelector('#appbody .rvw').value);
      const today = async (id) => { if (dev === 'phone' && (await here()).route === 'card') await click('back'); await click('open-card', `[data-card="${id}"]`); };
      const c1 = await sample('c1'), c3 = await sample('c3'), c6 = await sample('c6');
      await page.click('#start-review'); await page.fill('#appbody .rvw', 'Half an answer about revenue');
      await today('c1'); await write(c1.teach[0]);
      await today('c3'); await write(c3.teach[1]); await click('rv-follow'); await page.fill('#appbody .rvw', 'Half a reply');
      await today('c6'); await click('rv-hint'); await close(); await page.fill('#appbody .rvw', c6.teach[1]);
      await nextDay();
      equal(await E(() => S.data.sessions.filter((s) => s.text).map((s) => `${s.card}: ${s.text}`)), ['c1: ' + c1.teach[0], 'c3: ' + c3.teach[1]], 'the submitted answers in the records');
      await page.click('#start-review'); equal(await field(), 'Half an answer about revenue', 'c2 on the next day');
      await page.reload(); equal(await field(), 'Half an answer about revenue', 'c2 after a reload');
      await today('c3'); equal(await field(), c3.teach[1], 'c3 on the next day');
      await click('rv-submit'); await click('rv-follow'); equal(await field(), 'Half a reply', 'the reply to the question');
      // Written with a hint open, so it is practice on the next day too.
      await today('c6'); equal(await field(), c6.teach[1], 'c6 on the next day');
      await click('rv-submit'); equal(await E(() => !!document.querySelector('[data-act="rv-follow"]')), false, 'the last question after an answer with help');
      await part('demo'); await page.click('#d-first');
      await page.click('#start-review'); equal(await field(), 'Half an answer about revenue', 'c2 after the day was taken back');
    });
  }
  await check('journey', 'the day is taken back and a card goes through its review again: every check counts, every date is right', async () => {
    await setUp('phone', 'en');
    const c3 = await sample('c3'), check2 = (c3.check || c3.teach)[1];
    const round = async () => {
      await write(c3.teach[1]); await click('rv-follow'); await write(c3.follow, 'rv-answer');
      equal(await card('c3'), { state: 'explained', due: '2026-12-19', checks: 0 }, 'after the teach-back');
      await nextDay(2); await libraryCard('c3'); await write(check2);
      equal(await card('c3'), { state: 'explained', due: '2026-12-25', checks: 1 }, 'after the first check');
      equal(await E(() => document.querySelector('#appbody .rvn').textContent.includes(I18n.date('2026-12-25'))), true, 'the next date on the page');
    };
    await libraryCard('c3'); await round();
    await nextDay(3); await page.click('#d-first');
    await libraryCard('c3'); await click('rv-about'); await click('override'); await click('pick-state', '[data-to="confused"]'); await click('do-override');
    equal((await card('c3')).state, 'confused', 'the state the student set');
    await click('back'); await click('go', '[data-to="progress"]');
    const progress = await E(() => document.getElementById('appbody').innerText);
    ensure(!/-\d/.test(progress) && !progress.includes('19\u00a0Dec'), 'Progress counts back or lists a later day:\n' + progress);
    await libraryCard('c3'); await round();
  });
  await check('journey', 'the smaller actions do what their buttons say', async () => {
    await setUp('phone', 'en');
    const count = () => E(() => ({ cards: S.data.cards.length, sessions: S.data.sessions.length }));
    // A card: its practice question.
    await libraryCard('c1'); await click('rv-about'); await click('rv-quiz'); await click('answer', '[data-i="0"]');
    equal(await E(() => [!!document.getElementById('quiz-why'), S.data.sessions.slice(-1)[0].event]), [true, 'practice'], 'the practice question');
    await close();
    // The reader: an explanation saved as a card, then the note and the attempt on a passage not understood.
    await click('back'); await page.click('#appbody .tb[data-tab="sources"]'); await click('open-source', '[data-src="s-ch5"]');
    const before = await count();
    await select('p5'); await click('sel-explain'); await click('save-card');
    equal((await count()).cards, before.cards + 1, 'cards after saving an explanation');
    await select('p5'); await click('sel-confused');
    await click('ladder', '[data-level="0"]'); await click('ladder', '[data-level="1"]');
    await page.fill('#overlay [data-input="attempt-text"]', 'Because there are other goods'); await click('save-attempt');
    equal(await E(() => S.data.sessions.slice(-1)[0].text), 'Because there are other goods', 'the attempt in the records');
    await E(() => new Promise((r) => setTimeout(r, 500)));
    await page.fill('#cnote', 'Which other goods?'); await page.wait(600); await page.reload();
    equal(await E(() => S.data.cards.slice(-1)[0].note), 'Which other goods?', 'the note of the card after a reload');
    // The library's search field asks what is in it.
    await E(() => { S.history = [{ name: 'library' }]; }); await click('back');
    await page.fill('#lib-q', 'What is a tax?'); await page.key('Enter');
    equal(await E(() => [S.route.name, document.querySelector('#appbody .title').textContent]), ['ask', 'What is a tax?'], 'the question that was asked');
    // A project: the claim check and the board.
    await click('back'); await click('nav', '[data-to="projects"]'); await click('open-project'); await page.click('#appbody .tb[data-tab="draft"]');
    await click('claim-check');
    const rows = () => E(() => document.querySelectorAll('#needs-evidence + ul > [data-m="item"]').length), n = await rows();
    await click('claim-question'); await click('close-snack'); await click('claim-search'); await click('close-snack'); await click('claim-own');
    equal(await rows(), n - 1, 'sentences that need evidence after one was marked as my own');
    await page.click('#appbody .tb[data-tab="board"]');
    const open = () => E(() => S.data.projects[0].questions.filter((q) => q.status === 'open').length), o = await open();
    equal(await E(() => S.data.projects[0].questions[0].fromClaim), true, 'the question from the claim check');
    await click('resolve'); await click('close-snack'); equal(await open(), o - 1, 'open questions after one was resolved');
    // Settings.
    await click('back'); await click('go', '[data-to="settings"]'); await page.click('#appbody .setrow:has([data-course="stat"])');
    await E(() => { window.FILES = []; URL.createObjectURL = (blob) => { blob.text().then((x) => FILES.push(x)); return 'about:blank#'; }; HTMLAnchorElement.prototype.click = () => {}; });
    await click('export-sessions'); await page.until('FILES.length');
    ensure(await E(() => JSON.parse(FILES[0]).sessions.some((s) => s.text === 'Because there are other goods')), 'the attempt is not in the exported records');
    await page.reload(); equal(await E(() => S.data.courses[1].neverSend), true, 'a course that is never sent, after a reload');
    await click('reset'); await click('do-reset');
    equal(await E(() => [S.route.name, S.data.sessions.length]), ['today', 0], 'after the reset');
  });
  await check('journey', 'library, phone: choosing a course or a state moves none of the words', async () => {
    for (const lang of ['en', 'zh']) {
      await setUp('phone', lang); await open(['', { name: 'library', tab: 'cards' }]);
      const places = () => E(() => [...document.querySelectorAll('.picks .chip')].map((e) => [e.offsetLeft, e.offsetTop])), first = await places();
      for (let i = 0; i < first.length; i++) { await E((k) => document.querySelectorAll('.picks .chip')[k].click(), i); equal(await places(), first, `${lang}, after choice ${i + 1}`); }
      equal(await E(() => new Set([...document.querySelectorAll('.picks .optrow')[0].children].map((e) => e.offsetTop)).size), 1, `${lang}: lines of courses`);
    }
  });
  await check('reading page', 'the place in the text survives turning the device, also where the page ends too soon', async () => {
    await setUp('phone', 'en'); await open(['', { name: 'reader', sourceId: 's-ch5' }]);
    const top = () => E(() => { const rs = document.getElementById('rs'), y = rs.getBoundingClientRect().top; return [...rs.querySelectorAll('.para:not([data-tr])')].find((p) => p.getBoundingClientRect().bottom > y + 2).dataset.pid; });
    await E(() => { const rs = document.getElementById('rs'), p = rs.querySelector('[data-pid="p4"]'); rs.scrollTop += p.getBoundingClientRect().top - rs.getBoundingClientRect().top; });
    await page.wait(400); equal(await top(), 'p4', 'the paragraph at the top');
    await page.click('#dev-tabletp'); await page.wait(400);
    ensure(await top() !== 'p4', 'the page is long enough here, so nothing was tested');
    await page.click('#dev-phone'); await page.wait(400); equal(await top(), 'p4', 'after turning it back');
  });
  await check('journey', 'saved text that cannot be read is kept beside the new data', async () => {
    const broken = '{"data":{"cards":[{"id":"c1","note":"MINE"';
    await E((text) => { App.holdSaves(true); localStorage.setItem('studyproto.v6', text); }, broken);
    await page.reload();
    equal(await E(() => [S.route.name, Object.keys(localStorage).filter((k) => k.startsWith('studyproto.v6.broken-')).map((k) => localStorage.getItem(k))]), ['today', [broken]], 'the first page and the text that was set aside');
    equal(J.errors().filter((e) => !e.includes('could not be read')), [], 'errors');
  });
  await check('journey', 'data saved by an older version loads with everything the student added', async () => {
    await E(() => {
      const d = JSON.parse(JSON.stringify(APP_DATA));
      ['dayOffset', 'help', 'sessions'].forEach((k) => delete d[k]);
      d.review = { c2: { date: '2026-12-17', page: 'ask', text: 'Half an answer', helped: false, tries: 0 } };
      d.notes.push({ id: 'n1', passageId: 'p1', text: 'My own note', date: '2026-12-17' });
      d.cards.push({ id: 'c11', courseId: 'econ', type: 'question', text: 'My own question', note: '', anchors: ['p4'], state: 'confused', origin: 'student', due: '2026-12-17', ladderKey: 'line', history: [] });
      d.glossary.push({ id: 'g13', term: 'skewed', translation: '偏态', definition: '', field: 'Economics', anchors: ['p-st6'], locked: true });
      localStorage.setItem('studyproto.v6', JSON.stringify({ dev: 'phone', theme: 'light', lang: 'en', reading: { size: 21 }, data: d, route: { name: 'library', tab: 'glossary' } }));
    });
    await page.reload();
    equal(await E(() => [document.getElementById('appbody').innerText.includes('skewed'), S.reading.size, S.data.dayOffset]), [true, 21, 0], 'term on screen, text size, day');
    await page.click('#appbody .tb[data-tab="cards"]');
    ensure(await E(() => document.getElementById('appbody').innerText.includes('My own question')), 'the student’s card is not in the library');
    await click('open-card', '[data-card="c2"]'); equal(await E(() => document.querySelector('#appbody .rvw').value), 'Half an answer', 'the answer that was not finished');
    equal(await E(() => [S.data.notes[0].text, S.data.sessions]), ['My own note', []], 'the note, and a collection that is new');
  });

  // ---------- the test panel ----------
  await check('test panel', 'the Checks part runs the logic checks on the open page', async () => {
    await setUp('phone', 'zh'); await part('checks'); await page.click('#c-run');
    await page.until('document.getElementById("c-sum")', 15000);
    const r = await E(() => ({ sum: document.getElementById('c-sum').textContent, text: document.getElementById('part').innerText, lang: I18n.lang }));
    // The docs are not served with the prototype, so that one check runs only on the command line.
    ensure(/^0 failed, 1 not run, \d\d+ passed$/.test(r.sum), r.sum + '\n' + r.text.slice(0, 600));
    equal(r.lang, 'zh', 'the language after the checks');
    equal(J.errors().filter((e) => !e.endsWith('/docs/MICROCOPY.md')), [], 'errors');
  });
  await check('test panel', 'every part fits its panel and reads well, light and dark', async () => {
    for (const theme of ['light', 'dark']) {
      await setUp('phone', 'en', theme);
      for (const id of ['checks', 'student', 'demo']) { await part(id); await look(`${id}, ${theme}`); }
    }
  });
  const today = () => E(() => ({ day: Store.today(S.data), line: document.querySelector('.mast .line').textContent.replace(/\u00a0/g, ' '), due: [...document.querySelectorAll('.due .row')].map((r) => r.dataset.card) }));
  await check('test panel', 'demo controls: the day moves the reviews, survives a reload, goes back; reset starts again', async () => {
    await setUp('phone', 'en'); await part('demo');
    equal(await today(), { day: '2026-12-17', line: 'Thu, 17 Dec', due: ['c2', 'c1', 'c3', 'c6'] }, 'the first day');
    await page.click('#start-review'); await write((await sample('c2')).check[1]);
    await page.click('#d-next'); await page.click('#d-next');
    equal(await today(), { day: '2026-12-19', line: 'Sat, 19 Dec', due: ['c7', 'c1', 'c3', 'c6', 'c9'] }, 'two days later');
    await page.reload(); await part('demo');
    equal((await today()).day, '2026-12-19', 'after a reload');
    for (let i = 0; i < 4; i++) await page.click('#d-next');
    ensure((await today()).due.includes('c2'), 'c2 is not due again on 23 December');
    await page.click('[data-card="c2"]'); await write((await sample('c2')).check[1]);
    equal(await card('c2'), { state: 'retained', due: '2027-01-06', checks: 2 }, 'c2 after its second check on another day');
    await page.click('#d-first');
    equal((await today()).day, '2026-12-17', 'back on the first day');
    equal((await card('c2')).state, 'retained', 'c2 after going back');
    await page.click('#d-reset');
    await page.until('S.data.cards[1].state === "explained"');
    equal(page.dialogs.length, 1, 'questions before the reset');
    equal([(await card('c2')).state, (await today()).due], ['explained', ['c2', 'c1', 'c3', 'c6']], 'after the reset');
  });
  await check('test panel', 'a student test from start to saved result; the owner’s own data comes back', async () => {
    await setUp('phone', 'en', 'light', 'full');
    await E(() => { S.data.cards[0].note = 'The owner’s note'; S.data.dayOffset = 3; App.render(); });
    await part('student'); await page.click('#t-start');
    // Nothing that is typed or chosen is lost while the moderator looks at another part of the panel.
    const away = async () => { await part('demo'); await part('checks'); await part('student'); };
    const value = (id) => E((x) => document.getElementById(x).value, id);
    await page.fill('#t-issue', 'Half an issue'); await E(() => { document.getElementById('t-sev').value = '3'; }); await away();
    equal([await value('t-issue'), await value('t-sev')], ['Half an issue', '3'], 'an issue that is being typed');
    equal(await E(() => [S.data.cards[0].note === 'The owner’s note', S.data.dayOffset]), [false, 0], 'the session’s data (owner’s note, day)');
    const task = () => E(() => document.querySelector('#part h3').textContent);
    const hintOf = async (pid) => { await select(pid); await click('sel-confused'); await click('ladder', '[data-level="0"]'); };
    await click('nav', '[data-to="library"]'); await click('open-source', '[data-src="s-ch5"]');
    await page.until('document.querySelector("#rs")');
    await page.click('#rs [data-pid="p3"]');
    equal(await task(), 'Participant 1: task 2 of 4', 'after task 1');
    equal(await E(() => JSON.parse(localStorage.getItem('studyproto.v6')).data.cards[0].note), 'The owner’s note', 'what is stored during the session');
    await hintOf('p4');
    equal(await task(), 'Participant 1: task 3 of 4', 'after task 2');
    await close(); await page.click('#rs [data-pid="p7"]');
    await hintOf('p6');
    equal(await task(), 'Participant 1: questionnaire', 'after task 4');
    await look('the questionnaire');
    await page.click('#t-submit');
    ensure(await E(() => !document.getElementById('t-err').hidden), 'a gap in the questionnaire is not reported');
    for (const n of ['v1', 'v2', 'v3', 'v4', 'diff']) await page.click(`.likert label:has([name="${n}"][value="6"])`);
    await page.fill('#t-change', 'Nothing'); await away();
    equal([await value('t-change'), await E(() => document.querySelectorAll('#part input:checked').length)], ['Nothing', 5], 'the questionnaire after looking at another part');
    await page.click('#t-add-issue'); equal([await value('t-issue'), await value('t-change')], ['', 'Nothing'], 'the fields after an issue was added');
    await page.click('#t-submit');
    const saved = await E(() => JSON.parse(localStorage.getItem('studyproto.tests.v2')));
    equal([saved.length, saved[0].tasks.map((x) => x.success), saved[0].visawiMean, saved[0].change, saved[0].issues.map((x) => [x.severity, x.text])], [1, ['yes', 'yes', 'yes', 'yes'], 6, 'Nothing', [[3, 'Half an issue']]], 'the saved result');
    equal(await E(() => [S.data.cards[0].note, S.data.dayOffset, MotionPref.pref]), ['The owner’s note', 3, 'full'], 'the owner’s note, day and motion');
    await page.reload();
    equal(await E(() => [S.data.cards[0].note, S.data.dayOffset]), ['The owner’s note', 3], 'the owner’s data after a reload');
  });
};
