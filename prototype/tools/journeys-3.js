/*
 * Journeys of the daily reading: an article from Today into the library, its pasted text in the reader,
 * and a card without key points that the student judges. walk.js calls this file like journeys.js.
 */
module.exports = async function journeys3(J) {
  const { check, ensure, equal, setUp, scan, E } = J, page = J.page;
  const act = (name, more = '') => `[data-act="${name}"]${more}`;
  const click = (...args) => page.click(act(...args));
  const look = async (where) => { await page.until('document.getAnimations().every((a) => a.playState !== "running") && !document.querySelector("#ghosts > *")'); const f = await scan(); ensure(!f.length, `${where}:\n${f.join('\n')}`); };
  const scroll = () => E(() => Math.round(document.querySelector('#appbody .scroll').scrollTop));
  const NEPAL = 'cigarette-price-elasticity-nepal', at = `[data-article="${NEPAL}"]`;
  const EN = 'A student pasted this first paragraph. It is about prices.', ZH = '这是学生粘贴的第二段。写的是价格。';
  // Real clicks from Today to the reader of an article that was just added.
  async function intoLibrary() {
    await click('open-article', at); await click('add-article'); await click('article-course', '[data-course="stat"]'); await click('do-add-article');
    await click('close-snack'); await click('open-source'); await page.until('document.querySelector("#paste")');
  }
  const pasted = () => E(() => S.data.passages.filter((p) => p.kind === 'pasted').map((p) => [p.text, p.lang, p.anchor.para]));
  // A real selection of a whole paragraph.
  const select = async (n) => {
    const { x, y, w } = await E((i) => { const p = document.querySelectorAll('#rs .para.tap')[i]; p.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(p); const b = r.getClientRects()[0]; return { x: b.left + 2, y: b.top + b.height / 2, w: b.width - 4 }; }, n);
    await page.wait(200);
    await page.mouse('mouseMoved', x, y); await page.mouse('mousePressed', x, y, { buttons: 1 }); await page.mouse('mouseMoved', x + w / 2, y, { buttons: 1 }); await page.mouse('mouseMoved', x + w, y, { buttons: 1 }); await page.mouse('mouseReleased', x + w, y);
    await page.until('document.querySelector("#overlay .seltb")');
  };

  for (const [dev, lang] of [['phone', 'zh'], ['tablet', 'en']]) {
    await check('journey', `daily reading, ${dev}, ${lang}: open, like, save, back to the same place; saved articles have a list`, async () => {
      await setUp(dev, lang, 'light', 'full');
      await E((s) => document.querySelector(`#appbody .story${s}`).scrollIntoView({ block: 'center' }), at);
      const before = await scroll();
      // Only a phone scrolls Today to the articles: on a tablet the whole page fits.
      if (dev === 'phone') ensure(before > 100, 'Today did not scroll, so nothing was tested');
      await click('open-article', at); await look('the article');
      const link = await E(() => { const a = document.querySelector('#appbody .opened a.btn'); return [a.target, a.rel, a.href === ReadingList.item(S.route.articleId).url]; });
      equal(link, ['_blank', 'noopener noreferrer', true], 'the link to the original');
      await click('feed', '[data-kind="likes"]'); await click('feed', '[data-kind="saves"]'); await click('close-snack');
      equal(await E(() => [...document.querySelectorAll('[data-act="feed"]')].map((b) => b.getAttribute('aria-pressed'))), ['true', 'true'], 'like and save are on');
      await click('feed', '[data-kind="likes"]');
      await click(dev === 'phone' ? 'back' : 'close-pane');
      await page.until('!document.querySelector("#appbody .opened")');
      ensure(Math.abs(await scroll() - before) < 40, `Today came back at ${await scroll()}, it was left at ${before}`);
      await page.wait(100); await page.reload();
      equal(await E(() => S.data.feed), { likes: {}, saves: { [NEPAL]: '2026-12-17' } }, 'what is kept after a reload');
      await click('all-articles', '[data-v="saved"]'); await look('the saved articles');
      equal(await E(() => [...document.querySelectorAll('#appbody .story')].map((x) => x.dataset.article)), [NEPAL], 'the saved articles');
      await click('show-articles', '[data-v=""]');
      equal(await E(() => document.querySelectorAll('#appbody .story').length === ARTICLES.items.length), true, 'all articles');
    });
  }

  await check('journey', 'daily reading: a tablet that is turned keeps the open article and its list', async () => {
    await setUp('tablet', 'zh');
    await click('all-articles', '[data-v=""]'); await click('open-article', at);
    const turn = async (dev) => { await page.click(`#hbar [data-dev="${dev}"]`); return E(() => [S.route.name, S.route.articleId, !!document.querySelector('#appbody .opened')]); };
    equal(await turn('tabletp'), ['article', NEPAL, true], 'upright'); equal(await turn('tablet'), ['articles', NEPAL, true], 'on its side again');
    await turn('tabletp'); await click('back'); equal(await E(() => S.route.name), 'articles', 'the page behind it');
    await click('back'); equal(await E(() => S.route.name), 'today', 'and behind that');
  });

  await check('journey', 'an article goes into the library; its text is pasted, translated, marked, changed and deleted', async () => {
    await setUp('phone', 'zh', 'light', 'full');
    await intoLibrary(); await look('the reader with nothing pasted');
    equal(await E(() => { const s = S.data.sources.slice(-1)[0]; return [s.type, s.courseId, document.querySelectorAll('#rs .para').length, document.querySelector('#rs .para').textContent === ReadingList.item(s.articleId).summary.zh]; }), ['article', 'stat', 1, true], 'the new source shows its summary and nothing else');
    await click('paste'); ensure(await E(() => !!document.querySelector('.tf.error #paste')), 'an empty paste says nothing');
    await page.fill('#paste', `${EN}\n\n${ZH}`); await click('paste');
    equal(await pasted(), [[EN, 'en', 1], [ZH, 'zh', 2]], 'the pasted paragraphs'); await click('close-snack');
    // What stands in the box and is not added yet is kept, like the words on a card.
    const box = () => E(() => document.querySelector('#paste').value);
    const draft = async (text) => { await E(() => document.querySelector('#paste').scrollIntoView({ block: 'center' })); await page.wait(100); await page.fill('#paste', text); };
    equal(await box(), '', 'the box after adding'); await draft('A draft.'); await click('back'); await click('open-source'); equal(await box(), 'A draft.', 'the draft after leaving');
    await draft('A longer draft.'); await page.wait(500); await page.reload(); equal(await box(), 'A longer draft.', 'the draft after a reload');
    // More than the storage takes: the page says so, nothing is added, and other things can still be saved.
    await E(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (v.includes('much too long')) throw new Error('full'); set.call(this, k, v); }; });
    await draft('This is much too long.'); await page.wait(500); await click('paste');
    equal([(await pasted()).length, await box(), await E(() => [!!document.querySelector('.tf.error #paste'), App.persist()])], [2, 'This is much too long.', [true, true]], 'a paste without room');
    await draft(''); await page.wait(500); await look('the pasted paragraphs');
    // There is no translation, and nothing says that there is one. The student writes it.
    await page.click('#rs .para.tap'); await look('a paragraph without a translation');
    equal(await E(() => [document.querySelectorAll('#rs .notr').length, document.querySelectorAll('#rs .tag.role').length]), [1, 0], 'the place of the translation, AI labels');
    await click('own-translation'); await page.fill('#ot', '我的译文。'); await page.key('Escape'); await click('own-translation');
    equal(await E(() => document.querySelector('#ot').value), '我的译文。', 'the typed translation after Escape'); await click('save-translation');
    equal(await E(() => [document.querySelector('#rs [data-own] .zt').textContent, document.querySelectorAll('#rs .tag.role').length]), ['我的译文。', 0], 'the student’s translation');
    await look('the student’s translation');
    // A change to the other language takes nothing away, and nothing of it is ever called AI translation.
    const rewrite = async (text) => { await click('change-pasted'); await page.fill('#cp', text); await click('save-pasted'); };
    const state = () => E(() => [(document.querySelector('#rs [data-own] .zt') || {}).textContent || '', (document.querySelector('#rs .notr p span') || {}).textContent || '', document.querySelectorAll('#rs .tag.role').length]);
    await rewrite('现在是中文。'); equal(await state(), ['', '我的译文。', 0], 'the old translation beside a changed paragraph'); await look('a paragraph in another language than before');
    await click('own-translation'); await page.fill('#ot', 'In English.'); await click('save-translation'); await click('own-translation'); await page.fill('#ot', ''); await click('save-translation');
    await rewrite(EN); equal(await state(), ['我的译文。', '', 0], 'the translation after the change is taken back');
    // Mark it, like any passage.
    await select(1); await click('sel-confused');
    equal(await E(() => { const c = S.data.cards.slice(-1)[0], p = S.data.passages.find((x) => x.id === c.anchors[0]); return [c.courseId, p.kind, c.text.includes('这是学生粘贴的第二段。'), c.text.includes('写的是')]; }), ['stat', 'pasted', true, false], 'the card: its course, its passage, only the first sentence');
    await page.click('button' + act('close'));
    await page.wait(400); await page.reload(); equal((await pasted()).length, 2, 'paragraphs after a reload');
    // Change the first, delete the second: its card stays.
    await page.click('#rs .para.tap'); await click('change-pasted'); await page.fill('#cp', 'Changed.\n\nNew behind it.'); await click('save-pasted');
    await click('change-pasted'); const full = await pasted(); await click('delete-pasted'); ensure(await E(() => document.querySelector('.snack').textContent.includes('译文')), 'the notice does not say that the translation went too'); equal((await pasted()).length, full.length - 1, 'one paragraph went');
    await click('undo'); equal(await pasted(), full, 'after Undo');
    equal((await pasted()).map((p) => p[0]), ['Changed.', 'New behind it.', ZH], 'after a change');
    await E(() => document.querySelectorAll('#rs .para.tap')[2].setAttribute('id', 'last')); await page.click('#last'); await page.click('#rs .para.tap:last-of-type ~ .notr [data-act="change-pasted"], #rs .inter:last-of-type [data-act="change-pasted"]');
    const cards = await E(() => S.data.cards.length);
    await click('delete-pasted'); await look('the notice after a deletion'); ensure(await E(() => !document.querySelector('.snack').textContent.includes('译文')), 'the notice speaks of a translation that did not exist');
    equal([(await pasted()).length, await E(() => S.data.cards.length)], [2, cards], 'paragraphs and cards after the deletion');
    await click('close-snack'); await click('back'); await click('open-source'); await click('back'); await click('nav', '[data-to="library"]'); await page.click('#appbody .tb[data-tab="cards"]');
    await click('item', `[data-ref="c:${await E(() => S.data.cards.slice(-1)[0].id)}"]`); await look('the page of a card whose paragraph is gone'); await click('open-card'); await click('rv-about'); await look('a card whose paragraph is gone');
    await page.click('button' + act('close')); await page.fill('#appbody .rvw', '我自己的话。'); await click('rv-submit'); await look('a comparison without its source');
    equal(await E(() => [document.querySelector('#rv-h').textContent, document.querySelectorAll('#appbody .rvsrc').length, !!document.querySelector('#appbody .rvn')]), ['你讲清了吗？', 0, true], 'the page says that the source is gone');
  });

  for (const lang of ['zh', 'en']) {
    await check('journey', `a card without key points, ${lang}: the student compares, decides, and the normal rules follow`, async () => {
      await setUp('phone', lang, 'light', 'full');
      await intoLibrary(); await page.fill('#paste', EN); await click('paste'); await click('close-snack');
      await select(0); await click('sel-confused'); await click('open-card');
      const card = () => E(() => { const c = S.data.cards.slice(-1)[0]; return [c.state, c.due, c.checksPassed || 0, (c.history.slice(-1)[0] || {}).self || false]; });
      const write = async (text) => { await page.fill('#appbody .rvw', text); await click('rv-submit'); await page.until('document.querySelector("[data-act=rv-self]")'); };
      const nextDay = async (n) => { await E((k) => App.setDay(S.data.dayOffset + k), n); };
      const open = async () => { await E(() => App.go('cardinfo', { cardId: S.data.cards.slice(-1)[0].id })); await click('open-card'); };
      await write('My own words about it.'); await look('the comparison');
      ensure(await E((t) => document.querySelector('.rvsrc .rvq').textContent === t, EN), 'the source does not stand beside the answer');
      await click('rv-self', '[data-v="notYet"]'); equal(await card(), ['practicing', '2026-12-17', 0, true], 'not clear yet'); await look('not clear yet');
      await click('rv-again'); equal(await E(() => document.querySelector('#appbody .rvw').value), 'My own words about it.', 'the words kept for another try');
      // The comparison showed the source, so for the rest of the day every answer is practice, however often.
      await click('rv-submit'); await click('rv-self', '[data-v="clear"]'); equal((await card())[0], 'practicing', 'clear, right after the source');
      await click('rv-again'); await write('Once more.'); await click('rv-self', '[data-v="clear"]'); equal((await card())[0], 'practicing', 'and once more');
      await click('back'); await nextDay(1); await open(); await write('The next day.'); await click('rv-self', '[data-v="clear"]'); await look('clear');
      equal(await card(), ['explained', '2026-12-19', 0, true], 'clear, without help');
      await nextDay(1);
      // The source was shown: leaving and opening the card again leads back to the two buttons, not to an empty page.
      await open(); await write('Again, in my words.'); await click('back'); await click('open-card');
      equal(await E(() => [document.querySelectorAll('[data-act="rv-self"]').length, document.querySelectorAll('#appbody .rvw').length, document.querySelector('#appbody .rvtext').textContent]), [2, 0, 'Again, in my words.'], 'the comparison after Back'); await click('rv-self', '[data-v="clear"]'); equal(await card(), ['explained', '2026-12-25', 1, true], 'the first check');
      await click('back'); await nextDay(6); await open(); await click('rv-forgot'); equal(await card(), ['practicing', '2026-12-26', 0, true], 'not remembered at the second'); await look('not remembered');
      equal(await E(() => S.data.sessions.filter((s) => s.event === 'self-assess').map((s) => [s.pass, s.assisted])), [[false, false], [true, true], [true, false], [true, false], [true, false], [false, false]], 'the records');
    });
  }
};
