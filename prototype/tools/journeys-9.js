/*
 * Journeys of finding things in the student's own material (js/finder.js, js/ask.js, js/problem.js): the
 * Library's search, a question, a problem that becomes a card. Called by walk.js after the graph's journeys,
 * with the same helpers (J).
 */
module.exports = async function journeys9(J) {
  const { check, equal, ensure, setUp, E } = J, page = J.page;
  const click = (name, more = '') => page.click(`[data-act="${name}"]${more}`);
  const fresh = (route) => E((r) => { S.history = [{ name: 'library' }]; S.route = r; S.ui = {}; App.render({ harness: true }); }, route);
  const type = async (sel, text) => { await page.click(sel); await page.type(text); };
  const found = () => page.until('document.querySelectorAll("#lib-under .finds li").length > 0');
  const title = () => E(() => document.querySelector('#appbody .title').textContent);

  for (const [dev, lang, motion, word, term] of [['phone', 'zh', 'full', '香烟税', '弹性'], ['tablet', 'en', 'reduced', 'cigarette tax', 'elasticity']]) {
    const at = `${dev}, ${lang}`;
    await check('journey', `${at}: Library finds while the student types, opens the place, and is as it was after Back`, async () => {
      await setUp(dev, lang, 'light', motion); await fresh({ name: 'library' });
      await type('#lib-q', word); await found();
      equal(await E(() => { const q = document.getElementById('lib-q'); return [document.activeElement === q, q.value, q.selectionStart, S.route.name]; }), [true, word, word.length, 'library'], 'the field while results show');
      ensure(await E(() => [...document.querySelectorAll('#f-passages li')].every((li) => li.querySelector('b') && li.querySelector('.note').textContent.trim())), 'a passage without its words or its source');
      const id = await E(() => document.querySelector('#f-passages .row').dataset.p);
      await click('open-anchor', `[data-p="${id}"]`); await page.until('S.route.name === "reader" && !!document.querySelector("#appbody .flash")');
      equal(await E(() => document.querySelector('#appbody .flash').dataset.pid), id, 'the passage that opened');
      await click('back'); await page.until('S.route.name === "library"');
      equal(await E(() => [document.getElementById('lib-q').value, document.querySelectorAll('#f-passages li').length > 0]), [word, true], 'after Back');
      // More of a list, and Back from further down.
      await page.fill('#lib-q', term); await page.until('document.querySelectorAll("#lib-under [data-act=find-all]").length > 0');
      await click('find-all', '[data-kind="passages"]'); await page.until('document.querySelectorAll("#f-passages li").length > 4');
      await page.wait(400);
      const down = await E(() => { const s = document.querySelector('#appbody .scroll'); s.scrollTop = 500; return s.scrollTop; });
      await E(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      await E(() => { const top = document.querySelector('#appbody .scroll').getBoundingClientRect().top; [...document.querySelectorAll('#f-passages .row')].find((r) => r.getBoundingClientRect().top > top + 20).click(); });
      await page.until('S.route.name === "reader"'); await page.wait(400); await click('back'); await page.until('S.route.name === "library"'); await page.wait(400);
      ensure(down > 0 && Math.abs(await E(() => document.querySelector('#appbody .scroll').scrollTop) - down) < 3, 'the place in the results was lost');
      // Clear brings the list back.
      await click('lib-clear'); equal(await E(() => [document.getElementById('lib-q').value, !!document.querySelector('#lib-under [role="tabpanel"]'), document.activeElement.id]), ['', true, 'lib-q'], 'after Clear');
    });
  }

  await check('journey', 'phone, zh: nothing is searched while an input method puts a word together', async () => {
    await setUp('phone', 'zh', 'light', 'reduced'); await fresh({ name: 'library' });
    const put = (kind, value) => E(([k, v]) => { const q = document.getElementById('lib-q'); q.focus(); q.value = v; q.dispatchEvent(k === 'end' ? new CompositionEvent('compositionend', { bubbles: true }) : new InputEvent('input', { bubbles: true, isComposing: true })); }, [kind, value]);
    await put('input', "tan'xing"); await page.wait(350);
    equal(await E(() => [S.route.q || '', !!document.querySelector('#lib-under .finds')]), ['', false], 'while the word is put together');
    await put('end', '弹性'); await found();
    equal(await E(() => [S.route.q, document.getElementById('lib-q').value]), ['弹性', '弹性'], 'the word');
  });

  await check('journey', 'phone, zh: a question without a prepared answer gets passages, no AI answer, and a card on the passage the student chose', async () => {
    await setUp('phone', 'zh', 'light', 'full'); await fresh({ name: 'library' });
    await type('#lib-q', '提高香烟税以后收入会怎么变？'); await page.key('Enter'); await page.until('S.route.name === "ask"');
    equal(await title(), '提高香烟税以后收入会怎么变？', 'the question');
    equal(await E(() => [document.querySelectorAll('#appbody .aibox').length, document.querySelectorAll('#appbody .rvpass').length > 0]), [0, true], 'AI answers, passages');
    const n = await E(() => S.data.cards.length), last = await E(() => [...document.querySelectorAll('#appbody .finds [data-act="open-anchor"].row')].pop().dataset.p);
    await click('ask-card');
    if (await E(() => document.querySelectorAll('#appbody .rvpass').length > 1)) await click('card-passage', `[data-p="${last}"]`);
    await page.until(`S.data.cards.length === ${n + 1}`);
    equal(await E(() => { const c = S.data.cards.slice(-1)[0]; return [c.text, c.anchors, c.state, c.ladderKey]; }), ['提高香烟税以后收入会怎么变？', [last], 'new', null], 'the card');
    // The question changes in its place, to one that nothing answers.
    await click('close-snack'); await click('ask-edit'); await page.fill('#ask-q', '光合作用是什么？'); await click('ask-go');
    await page.until('!!document.querySelector("#appbody .fnone")');
    equal(await E(() => [document.querySelectorAll('#appbody .rvpass').length, document.querySelectorAll('#appbody .aibox').length, !!document.querySelector('#appbody [data-act="ask-card"]')]), [0, 0, false], 'nothing found');
  });

  await check('journey', 'tablet, en: nonsense finds nothing; the prepared question has its answer with sources that open; hostile text is only text', async () => {
    await setUp('tablet', 'en', 'dark', 'reduced'); await fresh({ name: 'ask' });
    await type('#ask-q', 'xqzv blorp wug'); await page.key('Enter'); await page.until('!!document.querySelector("#appbody .fnone")');
    equal(await E(() => document.querySelectorAll('#appbody .rvpass').length), 0, 'passages');
    await fresh({ name: 'ask' }); await click('ask-sample'); await page.until('!!document.querySelector("#appbody .aibox")');
    equal(await E(() => [...document.querySelectorAll('#appbody .aibox .src')].every((b) => S.data.passages.some((p) => p.id === b.dataset.p))), true, 'sources of the answer');
    await click('open-anchor', '.src'); await page.until('S.route.name === "reader"');
    const bad = '<img src=x onerror="window.HIT=1"><b>walrus</b>';
    await E((x) => { S.data.passages.push({ id: 'p-bad', sourceId: 's-ch5', anchor: { page: 1, para: 1 }, heading: x, text: x, zh: x }); S.data.notes.push({ id: 'n-bad', title: x, text: x, date: '2026-12-17' }); S.data.cards.push({ id: 'c-bad', courseId: 'econ', type: 'question', text: x, written: ['text'], note: x, anchors: ['p-bad'], state: 'new', origin: 'student', due: null, ladderKey: null, history: [] }); }, bad);
    for (const route of [{ name: 'library', q: bad }, { name: 'ask', q: bad }, { name: 'ask', q: bad, typed: bad }, { name: 'problem', made: 'c-bad' }, { name: 'library', q: '<img src=x onerror="window.HIT=1">zzz' }]) {
      await fresh(route); await page.wait(60);
      equal(await E(() => [document.querySelectorAll('#appbody img[src="x"]').length, window.HIT || 0]), [0, 0], `${route.name}: the markup of a student’s text`);
    }
  });

  for (const [dev, lang, motion, text] of [['phone', 'zh', 'full', '某咖啡店把价格从 20 元提高到 25 元，销量从 300 杯降到 240 杯。用中点法求需求价格弹性。'], ['tablet', 'en', 'reduced', 'A theatre raises its ticket price from $20 to $25 and sales fall from 500 to 400. Use the midpoint method. Is demand elastic?']]) {
    await check('journey', `${dev}, ${lang}: a problem is kept when the student leaves, becomes a card, and is on Today`, async () => {
      await setUp(dev, lang, 'light', motion); await fresh({ name: 'library' });
      await E(() => App.go('problem')); await type('#problem', text); await page.until('document.querySelectorAll("#f-passages li").length > 0');
      await click('back'); await page.wait(600); await page.reload();
      await E(() => App.go('problem')); equal(await E(() => document.getElementById('problem').value), text, 'the text after leaving and a reload');
      equal(await E(() => document.querySelectorAll('#appbody .aibox').length), 0, 'solutions');
      const pid = await E(() => document.querySelector('#f-passages .row').dataset.p), n = await E(() => S.data.cards.length);
      await click('problem-card'); await click('card-passage', `[data-p="${pid}"]`); await page.until(`S.data.cards.length === ${n + 1}`);
      const id = await E(() => S.data.cards.slice(-1)[0].id);
      equal(await E(() => { const c = S.data.cards.slice(-1)[0]; return [c.text, c.anchors, c.state, c.due === Store.today(S.data), S.data.drafts.problem || null]; }), [text, [pid], 'confused', true, null], 'the card');
      // The same problem again offers the card, not a second one.
      equal(await E(() => [!!document.querySelector('#appbody [data-act="problem-card"]'), document.querySelector('#appbody .fact [data-act="open-card"]').dataset.card]), [false, id], 'after it was made');
      await click('close-snack'); await click('back');
      await click('nav', '[data-to="today"]'); await page.until('S.route.name === "today"');
      ensure(await E((t) => document.getElementById('appbody').textContent.includes(t.slice(0, 20)), text), 'the problem is not on Today');
    });
  }
};
