/*
 * Journeys of the review after a change (js/review.js, js/link-pages.js): a card reworded while its
 * follow-up or its last answer is open. Called by walk.js after journeys-4, with the same helpers (J).
 */
module.exports = async function journeys7(J) {
  const { check, equal, setUp, E } = J, page = J.page;
  const click = (name, more = '') => page.click(`[data-act="${name}"]${more}`);
  const write = async (text, button = 'rv-submit') => { await page.fill('#appbody .rvw', text); await click(button); await page.until('!document.querySelector("#appbody .rvw")'); };
  const sample = (id) => E((x) => SAMPLES[x][I18n.lang], id);
  const open = (cardId) => E((id) => { S.history = [{ name: 'library' }]; S.route = { name: 'card', cardId: id, from: 'library' }; S.ui = {}; Review.enter(id); App.render({ harness: true }); }, cardId);

  for (const [dev, lang] of [['phone', 'zh'], ['tablet', 'en']]) {
    await check('journey', `${dev}, ${lang}: a card reworded after a miss at its follow-up opens again, on its question`, async () => {
      await setUp(dev, lang, 'light', 'reduced');
      const c3 = await sample('c3');
      await open('c3'); await write(c3.teach[1]); await click('rv-follow'); await write('No idea at all', 'rv-answer');
      equal(await E(() => S.data.review.c3.page), 'done', 'a miss at the follow-up');
      await E(() => App.go('edit', { ref: 'c:c3' }));
      await page.until('!!document.getElementById("ed-question")');
      await page.fill('#ed-question', 'Reworded question about the midpoint?');
      await click('edit-save');
      await page.until('S.route.name !== "edit"');
      equal(await E(() => [S.data.review.c3.page, !!S.data.review.c3.asked]), ['ask', false], 'the record follows the new question');
      await open('c3');
      equal(await E(() => !!document.querySelector('#rv-h')), true, 'the card opens');
    });
  }
};
