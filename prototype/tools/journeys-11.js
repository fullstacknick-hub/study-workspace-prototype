/*
 * What a review of the code found: a text too large to keep, midnight while a card is open, help between an
 * answer and its follow-up question, and pages that showed a verdict that no longer held. walk.js calls it.
 */
module.exports = async function journeys11(J) {
  const { check, ensure, equal, setUp, E } = J, page = J.page;
  const click = (name, more = '') => page.click(`[data-act="${name}"]${more}`);
  const text = () => E(() => document.querySelector('#appbody').innerText.replace(/\u00a0/g, ' '));
  const card = (id) => E((x) => { const c = S.data.cards.find((y) => y.id === x), r = S.data.review[x]; return [c.state, c.checksPassed || 0, r && r.page]; }, id);
  const open = (cardId) => E((id) => { S.history = [{ name: 'library' }]; S.route = { name: 'card', cardId: id, from: 'library' }; S.ui = {}; Review.enter(id); App.render({ harness: true }); }, cardId);
  const midnight = () => E(() => { S.data.dayOffset += 1; }); // the clock moves on, the page does not know
  // A card of the student's own passage, which the student compares with the source.
  const own = (more) => E((m) => { const p = S.data.passages[0]; S.data.cards.push({ id: 'own', courseId: 'econ', type: 'question', text: 'What does it measure?', note: '', anchors: [p.id], state: 'explained', origin: 'student', edited: false, due: Store.today(S.data), checksPassed: 0, step: 0, ladderKey: null, history: [], ownPoints: null, ...m }); }, more || {});

  await check('journey', 'a pasted text that does not fit stays in the field, and what is done after it is saved', async () => {
    await setUp('phone', 'en');
    await E(() => { window.realSet = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (String(v).length > 400000) throw new DOMException('full', 'QuotaExceededError'); return window.realSet.call(this, k, v); }; App.go('add'); });
    try {
      const saved = await E(() => App.persist()); if (!saved) throw new Error('the sample alone does not fit');
      await E(() => { const el = document.getElementById('add-text'); el.value = 'word '.repeat(100000); el.dispatchEvent(new Event('input', { bubbles: true })); });
      await page.until('document.querySelector("#snackhost").textContent.length > 0');
      equal(await E(() => [document.getElementById('add-text').value.length, S.data.adding.text, App.persist()]), [500000, '', true], 'the field, the data, saving');
      await E(() => { App.go('library'); App.go('add'); }); equal(await E(() => document.getElementById('add-text').value.length), 500000, 'the field after leaving the page');
    } finally { await E(() => { Storage.prototype.setItem = window.realSet; App.resetData(); }); }
  });
  await check('journey', 'midnight passes while a card is open: the verdict counts, and no question is judged that was not shown', async () => {
    await setUp('phone', 'en'); await own(); await open('own');
    await page.fill('#rv-text', 'It measures how strongly buyers respond.'); await click('rv-submit'); await midnight(); await click('rv-self', '[data-v="clear"]');
    equal(await card('own'), ['explained', 1, 'result'], 'the check that was judged after midnight');
    await E(() => App.resetData()); await setUp('phone', 'en');
    await E(() => { const c = S.data.cards.find((x) => x.id === 'c2'); c.due = Domain.addDays(Store.today(S.data), 1); }); await open('c2');
    const words = 'My words from before midnight.'; await page.fill('#rv-text', words); await midnight(); await click('rv-submit');
    equal([await card('c2'), await E(() => document.getElementById('rv-text').value)], [['explained', 0, 'ask'], words], 'the check of the new day is asked, the words stay');
    ensure((await text()).includes('flat white'), 'the page still shows the question of the day before');
  });
  await check('journey', 'a source opened between an answer and its follow-up question is help', async () => {
    await setUp('phone', 'en'); await open('c3');
    await page.fill('#rv-text', await E(() => SAMPLES.c3[I18n.lang].teach[1])); await click('rv-submit');
    await click('rv-about'); await click('rv-passage'); await E(() => { while (S.ui.result) Screens.kit.closeResult(); App.render(); }); await click('rv-follow');
    ensure(await E(() => S.data.review.c3.helped), 'the follow-up question counts as unaided');
  });
  await check('journey', 'a verdict of today is not shown once the card was marked again or asks something else', async () => {
    await setUp('phone', 'en'); await own(); await open('own'); const say = 'It measures how strongly buyers respond.';
    await page.fill('#rv-text', say); await click('rv-submit'); await click('rv-self', '[data-v="clear"]');
    await open('own'); equal((await card('own'))[2], 'result', 'a page that was passed is shown again');
    await click('back'); await E(() => App.go('edit', { ref: 'c:own' })); await page.fill('#ed-question', 'Another question?'); await click('edit-save');
    await open('own'); equal([(await card('own'))[2], (await text()).includes('Another question?')], ['ask', true], 'after the question was rewritten');
    await E(() => { const c = S.data.cards.find((x) => x.id === 'c3'); c.state = 'confused'; S.data.review.c3 = { date: Store.today(S.data), page: 'result', text: 'x', tries: 1, passed: true, self: 'clear' }; });
    await open('c3'); equal((await card('c3'))[2], 'ask', 'after the card was marked again');
  });
  await check('journey', 'the notice of a deletion shows the name and no markup; the search stays when its last source goes', async () => {
    await setUp('phone', 'en'); await E(() => App.startOwn()); await page.fill('#add-text', 'Week 2 & more\n\nThe supply curve shows how much sellers offer.'); await click('add-next'); await page.until('S.route.name === "add-check"');
    await click('course-new'); await page.fill('#co-name', 'Labour'); await click('course-save'); await click('do-add'); await page.until('S.route.name === "reader"');
    await E(() => { App.switchTo('library'); }); await page.fill('#lib-q', 'supply'); await page.until('document.querySelector("#lib-under [data-act=open-anchor]")');
    await E(() => { const id = S.data.sources[0].id; App.go('source', { sourceId: id }); }); await click('source-delete');
    const said = await E(() => document.querySelector('#snackhost').textContent); ensure(said.includes('Week 2 & more') && !said.includes('<'), `the notice says: ${said}`);
    ensure(await E(() => S.route.name === 'library' && !!document.getElementById('lib-q')), 'no search field to leave the results with');
    await E(() => App.resetData());
  });
};
