/*
 * The whole loop on the student's own material, with real clicks only: an empty browser, a course, pasted
 * text, a passage that is not understood, the card on Today, an answer compared with the source, the end of
 * the day, and the next day a check without help. walk.js calls it.
 */
module.exports = async function journeys10(J) {
  const { check, ensure, equal, setUp, scan, E } = J, page = J.page;
  const click = (name, more = '') => page.click(`[data-act="${name}"]${more}`);
  const look = async (where) => { await page.until('document.getAnimations().every((a) => a.playState !== "running") && !document.querySelector("#ghosts > *")'); const f = await scan(); ensure(!f.length, `${where}:\n${f.join('\n')}`); };
  const says = async (where, ...words) => { const text = await E(() => document.querySelector('#appbody').innerText.replace(/\u00a0/g, ' ')); words.forEach((w) => ensure(text.includes(w), `${where} does not say “${w}”:\n${text.slice(0, 900)}`)); };
  const card = () => E(() => { const c = S.data.cards[0]; return [c.state, c.due && Domain.daysBetween(Store.today(S.data), c.due), c.checksPassed || 0]; });
  const nextDay = async () => { if (await E(() => document.getElementById('tpanel').hidden)) await page.click('#test-toggle'); await page.click('#p-demo'); await page.click('#d-next'); await page.click('#test-toggle'); };
  // The first line of a paragraph, marked with the mouse.
  const mark = async (n) => {
    const { x, y, w } = await E((i) => { const p = document.querySelectorAll('#rs .para.tap')[i], r = document.createRange(); w = document.createTreeWalker(p.querySelector('.zt'), 4); r.selectNodeContents(w.nextNode()); const b = r.getClientRects()[0]; return { x: b.left + 2, y: b.top + b.height / 2, w: b.width - 4 }; }, n);
    await page.mouse('mouseMoved', x, y); await page.mouse('mousePressed', x, y, { buttons: 1 }); await page.mouse('mouseMoved', x + w / 2, y, { buttons: 1 }); await page.mouse('mouseMoved', x + w, y, { buttons: 1 }); await page.mouse('mouseReleased', x + w, y);
    await page.until('document.querySelector("#overlay .seltb")');
  };
  const TEXT = {
    en: ['Week 2: supply', 'The supply curve shows how much sellers offer at each price.', 'It slopes upwards when a higher price covers the cost of a further unit.', 'Labour economics', 'At each price it tells us the amount that sellers want to sell.'],
    zh: ['第二周：供给', '供给曲线表示在每个价格下，卖方愿意卖多少。', '价格上升，能补上多生产一件的成本，曲线就向上倾斜。', '劳动经济学', '它告诉我们，价格是多少的时候，卖的人愿意拿出多少来卖。'],
  };
  for (const [dev, lang, motion] of [['phone', 'zh', 'full'], ['tablet', 'en', 'full'], ['tabletp', 'zh', 'reduced']]) {
    await check('journey', `the whole loop, ${dev}, ${lang}: from an empty browser to a passed check on the next day, with clicks only`, async () => {
      const [title, first, second, course, answer] = TEXT[lang];
      await E(() => { App.holdSaves(true); localStorage.clear(); }); await page.reload(); await setUp(dev, lang, 'light', motion);
      equal(await E(() => S.route.name), 'welcome', 'the first page'); await click('own-start');
      await page.fill('#add-text', [title, first, second].join('\n\n')); await click('add-next'); await page.until('S.route.name === "add-check"');
      await click('course-new'); await page.fill('#co-name', course); await click('course-save'); await click('do-add'); await page.until('S.route.name === "reader"'); await look('the reader');
      await click('close-snack'); await mark(0); await click('sel-confused'); await look('the passage marked'); if (dev !== 'tablet') await click('close'); await click('back');
      await click('nav', '[data-to="today"]'); await look('Today'); equal(await card(), ['confused', 0, 0], 'the card on the first day');
      await page.click('#start-review'); await page.fill('#rv-text', answer); await click('rv-submit'); await look('the answer beside the source'); await says('the comparison', answer);
      await click('rv-self', '[data-v="clear"]'); await look('clear'); equal(await card(), ['explained', 1, 0], 'after the first answer');
      await page.click('.rvfoot .r button'); await look('the end of the day'); await says('the end of the day', ...(lang === 'zh' ? ['今天', '明天'] : ['tomorrow']));
      await nextDay(); await look('the next day'); await page.click('#start-review'); await look('the check');
      equal(await E(() => [document.querySelectorAll('.rvw').length, document.querySelectorAll('#appbody .tag.role').length]), [1, 0], 'the check'); ensure(!(await E((w) => document.querySelector('#appbody').innerText.includes(w), second)), 'the check shows the source');
      await page.fill('#rv-text', answer); await click('rv-submit'); await click('rv-self', '[data-v="clear"]'); await look('the check passed'); equal(await card(), ['explained', 6, 1], 'after the check');
      await page.click('.rvfoot .r button'); await look('the end of the next day'); equal(await E(() => [!!document.querySelector('#start-review'), document.querySelectorAll('.done .row').length, S.route.name]), [false, 1, 'today'], 'the end of the next day');
    });
  }
  await E(() => { App.holdSaves(true); localStorage.clear(); }); await page.reload();
};
