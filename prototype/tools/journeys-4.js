/*
 * Journeys of stage 4: what happens after a miss on the card page (js/return-source.js). Called by
 * walk.js after journeys.js, with the same helpers (J).
 */
module.exports = async function journeys4(J) {
  const { check, ensure, equal, setUp, scan, E } = J, page = J.page;
  const act = (name, more = '') => `[data-act="${name}"]${more}`;
  const click = (...args) => page.click(act(...args));
  const card = (id) => E((x) => { const c = S.data.cards.find((y) => y.id === x); return { state: c.state, due: c.due, checks: c.checksPassed || 0 }; }, id);
  const sample = (id) => E((x) => SAMPLES[x][I18n.lang], id);
  const open = (cardId, from = 'library') => E((id, f) => { S.history = [{ name: f }]; S.route = { name: 'card', cardId: id, from: f }; S.ui = {}; Review.enter(id); App.render({ harness: true }); }, cardId, from);
  const write = async (text, button = 'rv-submit') => { await page.fill('#appbody .rvw', text); await click(button); await page.until('!document.querySelector("#appbody .rvw")'); };
  const headline = () => E(() => document.querySelector('#rv-h').textContent);
  const asked = () => E(() => document.querySelector('#appbody .srcq').textContent);
  const look = async (where) => {
    await page.until('document.getAnimations().every((a) => a.playState !== "running") && !document.querySelector("#ghosts > *")');
    const f = await scan(); ensure(!f.length, `${where}:\n${f.join('\n')}`);
  };
  const nextDay = async (n) => { if (await E(() => document.getElementById('tpanel').hidden)) await page.click('#test-toggle'); await page.click('#p-demo'); for (let i = 0; i < n; i++) await page.click('#d-next'); };
  const last = () => E(() => { const { t, id, date, by, ...s } = S.data.sessions.slice(-1)[0]; return s; });
  const task = () => E(() => { const k = S.route.task; return k && { open: k.anchors[k.at], anchors: k.anchors, marked: [...document.querySelectorAll('.srcnow .para:not([data-tr])')].map((p) => p.dataset.pid) }; });
  // The marked passage lies in the part of the text that nothing covers; a long one at least begins there.
  const inView = (what) => page.until(() => {
    const root = document.getElementById('screen'), box = (el) => UI.box(el, root), sheet = root.querySelector('.tasksheet'), rs = box(document.getElementById('rs'));
    const p = box(root.querySelector('.srcnow')), end = Math.min(root.offsetHeight, sheet ? box(sheet).y : rs.b);
    return p.y >= rs.y - 1 && (p.b <= end + 1 || (p.h > end - rs.y && p.y < rs.y + 40));
  }, 3000).catch(() => { throw new Error(what + ': the passage is not in view'); });

  for (const [dev, lang, theme, motion] of [['phone', 'zh', 'light', 'full'], ['tabletp', 'en', 'dark', 'reduced'], ['tablet', 'zh', 'light', 'reduced']]) {
    await check('journey', `${dev}, ${lang}: a failed check, back to the source, another source, the same question again, and retained only days later`, async () => {
      await setUp(dev, lang, theme, motion);
      const c2 = await sample('c2');
      await page.click('#start-review');
      const question = await headline();
      await write(c2.check[0]);
      equal(await card('c2'), { state: 'practicing', due: '2026-12-18', checks: 0 }, 'after the failed check');
      equal(await E(() => [!!document.querySelector('.srcoffer'), !!document.querySelector('#rv-points')]), [true, false], 'the way back is offered, the points are not shown');
      await click('src-open', '.btn');
      equal(await task(), { open: 'p1', anchors: ['p1', 'p2'], marked: ['p1'] }, 'the first source');
      equal([await asked(), await E(() => document.activeElement.className.split(' ')[0])], [question, 'srcnow'], 'the question beside it, and the focus');
      equal(await E(() => { const high = document.getElementById('screen').offsetHeight; return [!!document.querySelector('.srcsplit'), [...document.querySelectorAll('#rs, .srcask')].every((e) => e.offsetHeight < high)]; }), [dev !== 'phone', true], 'two columns that scroll on their own');
      await inView('opened'); await look('the source');
      // Another source takes its place: no page is added, and the question stays, also after a reload.
      const depth = await E(() => S.history.length);
      await click('src-open', '[data-p="p2"]'); await inView('the second source');
      equal([(await task()).marked, await E(() => S.history.length)], [['p2'], depth], 'the second source');
      await page.wait(400); await page.reload();
      equal([(await task()).marked, await asked()], [['p2'], question], 'after a reload'); await inView('after a reload');
      if (dev === 'phone') {
        await click('src-size'); await inView('with the sheet expanded'); await look('the sheet expanded');
        await page.key('Escape'); equal(await E(() => [!!document.querySelector('#appbody .tasksheet.high'), S.route.name]), [false, 'reader'], 'after Escape');
        await page.click('#dev-tabletp'); equal([(await task()).marked, await asked()], [['p2'], question], 'on a tablet'); await page.click('#dev-phone');
      }
      // Help on the selected text opens over the source; the question is still there afterwards.
      await E(() => { S.ui.sel = { pid: 'p2', text: 'elastic', x: 200, y: 300, y2: 320 }; App.renderOverlay(); });
      await click('sel-explain'); await look('an explanation over the source'); await page.key('Escape');
      equal([await E(() => !!document.querySelector('#overlay .sheet')), (await task()).marked, await asked()], [false, ['p2'], question], 'after the explanation');
      // Back: the same question with the same words. The state cannot rise now.
      await click('src-answer');
      equal(await E(() => [document.querySelector('#appbody .rvw').value, document.activeElement.id, S.data.help.c2 ? S.data.help.c2.opened : 0]), [c2.check[0], 'rv-text', 0], 'the words, the focus and the help that is open');
      equal(await headline(), question, 'the question');
      const line = await E(() => S.data.sessions.find((s) => s.via === 'source'));
      ensure(line.ms > 0 && line.ms < 60000, 'the time in the record: ' + line.ms);
      equal([line.card, line.event, line.level, line.from, line.passages, line.date, line.by], ['c2', 'help', 'Pointer', 'check', ['p1', 'p2'], '2026-12-17', 'guest'], 'the record of the source');
      await write(c2.check[1]);
      equal(await card('c2'), { state: 'practicing', due: '2026-12-18', checks: 0 }, 'a full answer right after the source');
      equal(await last(), { card: 'c2', event: 'practice', correct: true, assisted: true, text: c2.check[1] }, 'the record of the answer');
      ensure(await E(() => document.querySelector('#appbody .rvn').textContent.includes(I18n.date('2026-12-18'))), 'the page does not say when it can be proved');
      // The next day it is explained, and two checks on later days make it retained.
      await nextDay(1); await open('c2'); await write(c2.teach[1]); await click('rv-follow'); await write(c2.follow, 'rv-answer');
      equal(await card('c2'), { state: 'explained', due: '2026-12-19', checks: 0 }, 'explained without help');
      for (const [days, want] of [[1, { state: 'explained', due: '2026-12-25', checks: 1 }], [6, { state: 'retained', due: '2027-01-08', checks: 2 }]]) { await nextDay(days); await open('c2'); await write(c2.check[1]); equal(await card('c2'), want, 'after a check'); }
    });
  }
  await check('journey', 'other misses lead back too: “I don’t know”, the last question, a practice question, an unclear answer', async () => {
    await setUp('phone', 'en');
    // "I don't know" keeps what was written and the state. The points are help, also without the source.
    await open('c1'); await page.fill('#appbody .rvw', 'Half an answer'); await click('rv-forgot');
    equal([await card('c1'), await E(() => document.querySelectorAll('.srcoffer .li').length)], [{ state: 'confused', due: '2026-12-17', checks: 0 }, 2], 'after “I don’t know”');
    const numbers = (sel) => E((s) => [...document.querySelectorAll(s)].map((b) => `${(b.querySelector('.src') || b).textContent} ${b.dataset.p}`), sel);
    const list = await numbers('.srcoffer .li');
    await click('rv-points');
    ensure((await numbers('#rv-points .src')).every((x) => list.includes(x)), 'a point has another number than its source in the list');
    await click('src-open', '.li[data-p="p-l14"]'); equal([(await task()).marked, await E(() => S.route.sourceId)], [['p-l14'], 's-l6'], 'a passage of another source');
    equal(await numbers('.srcnums .src'), list, 'the numbers beside the source');
    await click('src-open', '[data-p="p4"]'); equal(await E(() => S.route.sourceId), 's-ch5', 'and back');
    // The day moves while the source is open: the words are still there.
    await nextDay(1); await click('src-answer');
    equal(await E(() => [document.querySelector('#appbody .rvw').value, S.data.review.c1.helped]), ['Half an answer', true], 'the next day');
    await write((await sample('c1')).teach[1]); equal((await card('c1')).state, 'practicing', 'a full explanation after the source');
    // The last question: the way back opens it again, and the answer is practice.
    await open('c3'); const c3 = await sample('c3'); await write(c3.teach[1]); await click('rv-follow'); const last1 = await headline();
    await write('No idea at all', 'rv-answer'); await click('src-open', '.btn'); equal(await asked(), last1, 'the last question beside the source');
    await click('src-answer'); equal([await headline(), await E(() => [document.querySelector('#appbody .rvw').value, document.activeElement.id])], [last1, ['No idea at all', 'rv-fu']], 'the last question again');
    await write(c3.follow, 'rv-answer'); equal([(await card('c3')).state, await last()], ['practicing', { card: 'c3', event: 'follow-up', correct: true, assisted: true, text: c3.follow }], 'after answering it with the source');
    // A practice question: the source, then the same question, open again.
    await open('c1'); await click('rv-about'); await click('rv-quiz'); await click('answer', '[data-i="1"]');
    equal(await E(() => document.querySelectorAll('#overlay .opt.right').length), 0, 'the right option after a wrong answer');
    await click('src-open', '.btn'); await E(() => App.closeSnack()); await click('src-answer');
    equal(await E(() => document.querySelectorAll('#overlay .opt:not([disabled])').length), 4, 'options that can be chosen again');
    await click('answer', '[data-i="0"]'); equal(await last(), { card: 'c1', event: 'practice', correct: true, assisted: true }, 'the second answer'); await page.key('Escape');
    // Back without answering: the result is still there. Progress and the records know of it.
    await open('c6'); await write((await sample('c6')).teach[0]); const miss = await headline(); await click('src-open', '.btn'); await page.key('Escape'); equal(await headline(), miss, 'after leaving the source');
    await E(() => { App.go('progress'); }); ensure(await E(() => document.getElementById('appbody').innerText.includes(t('src.progress'))), 'Progress does not list it');
    // An answer the student finds unclear, on a card without key points. And nothing to go back to.
    await E(() => { S.data.cards.find((c) => c.id === 'c6').keyPoints = [{ text: 'A', anchor: 'p-st4', match: [['zzz']] }]; const c = S.data.cards.find((x) => x.id === 'c4'); Object.assign(c, { keyPoints: null, ladderKey: null }); });
    await open('c4'); await write('My own words'); equal(await E(() => !!document.querySelector('.srcoffer')), false, 'before the student judges it');
    await E(() => { document.querySelector('[data-act="rv-self"][data-v="notYet"]').click(); }); equal(await E(() => !!document.querySelector('.srcoffer')), true, 'an unclear answer');
    await E(() => { S.data.passages = S.data.passages.filter((p) => p.id !== 'p6'); App.render(); }); equal(await E(() => !!document.querySelector('.srcoffer')), false, 'when the passage is gone');
  });
  await check('journey', 'the same check answered again without the source: the same question, and no higher state', async () => {
    await setUp('phone', 'en'); const c2 = await sample('c2');
    await page.click('#start-review'); const question = await headline(); await write(c2.check[0]); await click('rv-again');
    equal(await headline(), question, 'the question'); await write(c2.check[1]);
    equal([await card('c2'), await last()], [{ state: 'practicing', due: '2026-12-18', checks: 0 }, { card: 'c2', event: 'practice', correct: true, text: c2.check[1] }], 'after the second try');
    await look('the second try');
  });
  await check('journey', 'on the day of a miss nothing more can be proved; on the next day the card asks by its state again', async () => {
    const start = async () => { await setUp('phone', 'en'); await E(() => App.resetData()); };
    const missed = async () => { await start(); await page.click('#start-review'); await write((await sample('c2')).check[0]); };
    const proved = async () => { await write((await sample('c2')).teach[1]); await click('rv-follow'); await write((await sample('c2')).follow, 'rv-answer'); equal((await card('c2')).state, 'explained', 'explained on the next day'); };
    const page1 = () => E(() => [document.querySelector('#rv-h').textContent, document.querySelector('#appbody .rvw').value, !!document.querySelector('[data-act="rv-blank"]')]);
    const note = () => E(() => document.querySelector('#appbody .rvn').textContent), title = () => E(() => Content.local(S.data.cards.find((c) => c.id === 'c2').text));
    // Two tries after the points were shown: the second one, on an empty page, is practice as well.
    await missed(); const c2 = await sample('c2'); await click('rv-points'); await click('rv-again'); await write(c2.check[1]); await click('rv-again');
    equal(await page1(), [await title(), '', false], 'the page after a full answer'); await write(c2.teach[1]);
    equal([await card('c2'), await E(() => !!document.querySelector('[data-act="rv-follow"]')), await note()], [{ state: 'practicing', due: '2026-12-18', checks: 0 }, false, await E(() => t('src.again', { date: I18n.date('2026-12-18') }))], 'the second try');
    await nextDay(1); await open('c2'); await proved();
    // Opened again, with the source and without, and left as it was: the next day starts clean.
    for (const source of [false, true]) {
      await missed(); if (source) { await click('src-open', '.btn'); await click('src-answer'); } else await click('rv-again');
      await click('back'); await nextDay(1); await open('c2'); equal(await page1(), [await title(), '', false], 'the next day, source: ' + source); await proved();
    }
    // New words written after the source are kept, and marked. An empty page can prove it.
    await missed(); await click('src-open', '.btn'); await click('src-answer'); await page.fill('#appbody .rvw', 'New words'); await click('back'); await nextDay(1); await open('c2');
    equal(await page1(), [await title(), 'New words', true], 'new words on the next day'); await look('the words of the day before');
    await click('rv-blank'); equal([await page1(), await last(), await E(() => document.activeElement.id)], [[await title(), '', false], { card: 'c2', event: 'draft', assisted: true, text: 'New words' }, 'rv-text'], 'after starting on an empty page'); await proved();
    // A card that was not due is missed; when its check is due, the check is asked.
    await start(); await E(() => { S.data.cards.find((c) => c.id === 'c2').due = '2026-12-19'; }); await open('c2'); await write(c2.teach[0]); await click('rv-again'); await click('back'); await nextDay(2); await open('c2');
    equal(await E(() => [document.querySelector('#rv-h').textContent === Content.local(S.data.cards.find((c) => c.id === 'c2').check.prompt), !!document.querySelector('[data-act="rv-hint"]')]), [true, false], 'the check that is due'); await write(c2.check[1]); equal((await card('c2')).due > '2026-12-19', true, 'the check counts');
  });
  await check('journey', 'smaller things around a miss: About names no point, “I don’t know” to the last question, time when the app closes, a related passage', async () => {
    await setUp('phone', 'en'); const c2 = await sample('c2');
    const about = async () => { await click('rv-about'); const x = await E(() => document.querySelector('#overlay .sheet').textContent.includes(Screens.kit.whyText(S.data.cards.find((c) => c.id === 'c2').history.slice(-1)[0]))); await page.key('Escape'); return x; };
    await page.click('#start-review'); await write(c2.check[0]); const shown = [await about()]; await click('rv-points'); shown.push(await about()); await click('rv-again'); shown.push(await about());
    equal(shown, [false, true, false], 'the missed point in About: after the miss, with the points shown, while answering again');
    await open('c1'); await write((await sample('c1')).teach[1]); await click('rv-follow'); await page.fill('#appbody .rvw', 'Half a reply'); await click('rv-forgot');
    equal([(await card('c1')).state, await last()], ['confused', { card: 'c1', event: 'follow-up', correct: false, dontKnow: true, text: 'Half a reply' }], 'after “I don’t know”');
    await click('src-open', '.btn'); await page.wait(300); await page.reload();
    const ms = await E(() => S.data.sessions.find((s) => s.via === 'source').ms); ensure(ms >= 300 && ms < 60000, 'the time up to the reload: ' + ms);
    const at = await task(); await E(() => { const b = document.createElement('button'); b.dataset.act = 'open-anchor'; b.dataset.p = 'p-st3'; Screens.act['open-anchor'](b); });
    equal(await E(() => [S.route.sourceId, !!S.route.task]), ['s-st7', false], 'a related passage in another source'); await page.wait(450); await page.reload(); await click('back'); equal(await task(), at, 'back at the question after a reload'); await inView('after coming back');
  });
};
