/*
 * The journeys of the graph page, with real clicks, drags, fingers and keys. walk.js calls this file
 * with its helpers, like journeys.js.
 */
module.exports = async function graph(J) {
  const { check, ensure, equal, setUp, open, scan, E } = J, page = J.page;
  const click = (name, more = '') => page.click(`#appbody [data-act="${name}"]${more}`);
  const look = async (where) => { await page.until('document.getAnimations().every((a) => a.playState !== "running") && !document.querySelector("#ghosts > *")'); const f = await scan(); ensure(!f.length, `${where}:\n${f.join('\n')}`); };
  const frame = () => E(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(1)))));
  // Where the points stand on the screen, in px of the window: { key: [x, y] }.
  const points = () => E(() => Object.fromEntries([...document.querySelectorAll('#appbody #gr-map .pt')].map((p) => { const b = p.querySelector('.f').getBoundingClientRect(); return [p.dataset.key, [Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2)]]; })));
  const state = () => E(() => { const { pick, course, direct, list, cam } = S.route; return { pick, course, direct: !!direct, list: !!list, k: cam && Math.round(cam.k * 100) }; });
  const near = (a, b, what, most = 4) => ensure(Math.hypot(a[0] - b[0], a[1] - b[1]) <= most, `${what}: expected about ${b}, got ${a}`);
  async function drag(from, to) {
    await page.mouse('mouseMoved', ...from); await page.mouse('mousePressed', ...from, { buttons: 1 });
    for (let i = 1; i <= 8; i++) await page.mouse('mouseMoved', from[0] + ((to[0] - from[0]) * i) / 8, from[1] + ((to[1] - from[1]) * i) / 8, { buttons: 1 });
    await page.mouse('mouseReleased', ...to); await frame();
  }
  // A place in the picture with nothing in it.
  const blank = () => E(() => { const r = document.querySelector('#gr-map').getBoundingClientRect(); for (let y = r.bottom - 12; y > r.top; y -= 12) for (let x = r.left + 12; x < r.right; x += 12) if (document.elementFromPoint(x, y).id === 'gr-map') return [x, y]; return null; });
  const pt = (key) => `#appbody #gr-map .pt[data-key="${key}"]`;
  const LINKED = (S) => { S.data.cards.find((c) => c.id === 'c1').note = '[[g:g2]] [[c:c4]]'; };

  for (const [dev, lang, motion] of [['phone', 'en', 'full'], ['tabletp', 'zh', 'reduced'], ['tablet', 'zh', 'full']]) {
    await check('graph', `${dev}, ${lang}: filter, drag, zoom, open an item, and Back finds it as it was`, async () => {
      await setUp(dev, lang, 'light', motion);
      await open(['', { name: 'library' }, { data: LINKED }]);
      await click('graph');
      await page.until('document.querySelector("#gr-map text")?.textContent !== undefined && !document.querySelector("#ghosts > *")');
      const all = await points();
      equal(Object.keys(all).length, await E(() => S.data.sources.length + S.data.cards.length + S.data.glossary.length + S.data.notes.length), 'points at first');
      await look('the graph');
      await click('graph-course', '[data-v="econ"]');
      ensure(await E(() => [...document.querySelectorAll('#gr-map .pt')].every((p) => Links.courseOf(S.data, Links.refOf(p.dataset.key)) === 'econ')), 'an item of another course is shown');
      await click('graph-type', '[data-v="source"]');
      ensure(!Object.keys(await points()).some((k) => k.startsWith('s:')), 'a source is shown while sources are off');
      await click('graph-type', '[data-v="source"]');
      // A point goes where it is dropped, and the rest stay.
      const was = await points(), to = [was['g:g5'][0] + 30, was['g:g5'][1] + 40];
      await drag(was['g:g5'], to);
      const now = await points(), k0 = (await state()).k;
      near(now['g:g5'], to, 'the moved point');
      equal((await state()).pick, undefined, 'a drag chooses nothing');
      near(now['c:c5'], was['c:c5'], 'a point beside it', 1);
      // The page under the points.
      const from = await blank(); await drag(from, [from[0] - 25, from[1] - 35]);
      near((await points())['g:g5'], [to[0] - 25, to[1] - 35], 'the point after the picture was moved');
      // Choose one. On phones the picture gets the room of the choices.
      await page.click(pt('c:c1'));
      equal((await state()).pick, 'c:c1', 'the chosen item');
      ensure(await E(() => { const i = document.querySelector('.gr-item').innerText; return i.includes(Links.titleOf(S.data, { type: 'term', id: 'g2' })) && i.includes('Lecture 6'); }), 'the connections of the item are not listed');
      await page.until('!document.querySelector("#ghosts > *")'); await look('a chosen item');
      await click('graph-zoom', '[data-by="1.43"]'); await page.wait(50);
      if (dev === 'phone') await J.picture('graph', dev, lang, 'an item');
      const left = await state(), places = await points();
      ensure(left.k > 0, 'no zoom is kept');
      if (dev === 'tablet') await click('graph-go', '[data-key="s:s-l6"]');
      if (dev === 'tablet') { equal((await state()).pick, 's:s-l6', 'a connection opens beside the graph'); await page.click(`#appbody .gr-item [data-act="open-source"]`); } else await click('graph-open');
      await page.until('S.route.name !== "graph"');
      ensure(await E((d) => S.route.name === (d === 'tablet' ? 'reader' : 'cardinfo'), dev), 'the page of the item is not open');
      await click('back');
      await page.until('!!document.querySelector("#gr-map") && !document.querySelector("#ghosts > *")');
      if (dev !== 'tablet') { equal(await state(), left, 'the graph after Back'); equal(await points(), places, 'the points after Back'); }
      equal(await E(() => Object.keys(S.data.graph.moved)), ['g:g5'], 'the moved points');
      await click('graph-direct');
      equal(Object.keys(await points()).length, await E(() => { const k = S.route.pick; return new Set(Links.edges(S.data).map((e) => [Links.keyOf(e.from), Links.keyOf(e.to)]).filter((e) => e.includes(k)).flat()).size; }), 'the item and its connections');
      await click('graph-close');
      equal([(await state()).pick, (await state()).direct], [undefined, false], 'after Close');
      await click('graph-tidy');
      equal(await E(() => S.data.graph.moved), {}, 'after Undo moves');
      const back = await points(), grown = (await state()).k / k0;
      near([0, 1].map((i) => back['g:g5'][i] - back['c:c5'][i]), [0, 1].map((i) => (was['g:g5'][i] - was['c:c5'][i]) * grown), 'the point that had been moved, from its neighbour', 8);
      await click('graph-list');
      await look('the list');
      equal(await E(() => document.querySelectorAll('.gr-main .gr-row').length), Object.keys(was).length, 'rows of the list');
      await click('graph-pick', '[data-key="g:g2"]');
      await look('the list with an item'); equal((await state()).pick, 'g:g2', 'chosen in the list');
    });
  }

  await check('graph', 'keys: one stop for Tab, arrows between the points, Enter chooses, Escape closes', async () => {
    await setUp('tablet', 'en');
    await open(['', { name: 'graph' }]);
    equal(await E(() => document.querySelectorAll('#gr-map .pt[tabindex="0"]').length), 1, 'stops for Tab');
    await E(() => document.querySelector('#gr-map .pt[tabindex="0"]').focus());
    const at = () => E(() => document.activeElement.dataset.key), start = await at();
    await page.key('ArrowRight');
    const second = await at(); ensure(second && second !== start, 'the arrow key goes nowhere');
    equal(await E(() => document.querySelector('#gr-hot').textContent.replace('…', '')).then((s) => s.length > 2), true, 'the point with focus shows its name');
    await page.key('Enter');
    equal((await state()).pick, second, 'Enter');
    equal(await at(), second, 'focus after Enter');
    await page.key('Escape');
    equal([(await state()).pick, await at()], [undefined, second], 'Escape, and focus');
  });

  await check('graph', 'search finds an item by its Chinese or its English name, also when a filter hides it', async () => {
    await setUp('phone', 'zh');
    await open(['', { name: 'graph', course: 'writ' }]);
    await page.click('#gr-q'); await page.type('标准误');
    ensure(await E(() => !!document.querySelector('#gr-found [data-key="g:g8"]')), 'not found in Chinese');
    await look('what the search found');
    await page.key('Enter');
    equal([(await state()).pick, (await state()).course], ['g:g8', undefined], 'the first one found');
    await click('graph-close');
    await page.click('#gr-q'); await page.type('midpoint');
    await click('graph-go', '[data-key="g:g4"]');
    equal((await state()).pick, 'g:g4', 'found in English');
  });

  await check('graph', 'two fingers zoom around the place between them; the wheel zooms at the mouse', async () => {
    await setUp('phone', 'en');
    await open(['', { name: 'graph' }]);
    const was = await points(), [x, y] = was['c:c3'], touch = (type, ...at) => page.cmd('Input.dispatchTouchEvent', { type, touchPoints: at.map(([a, b], id) => ({ x: a, y: b, id })) });
    await touch('touchStart', [x - 40, y]); await touch('touchStart', [x - 40, y], [x + 40, y]);
    for (let i = 1; i <= 6; i++) await touch('touchMove', [x - 40 - i * 5, y], [x + 40 + i * 5, y]);
    await touch('touchEnd'); await frame();
    const now = await points(), wide = (p) => Math.hypot(p['c:c3'][0] - p['c:c8'][0], p['c:c3'][1] - p['c:c8'][1]);
    near(now['c:c3'], [x, y], 'the point between the fingers');
    ensure(Math.abs(wide(now) / wide(was) - 70 / 40) < 0.15, `the points went ${wide(now) / wide(was)} times as far apart, the fingers 1.75 times`);
    equal((await state()).pick, undefined, 'two fingers choose nothing');
    await page.cmd('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: 240 }); await page.wait(60);
    ensure(wide(await points()) < wide(now), 'the wheel does not zoom out'); near((await points())['c:c3'], [x, y], 'the point at the mouse');
  });

  await check('graph', 'what is in the middle stays there when the tablet is turned', async () => {
    await setUp('tablet', 'zh'); await open(['', { name: 'graph' }]);
    await click('graph-zoom', '[data-by="1.43"]'); await click('graph-zoom', '[data-by="1.43"]');
    const middle = () => E(() => { const { k, x, y } = S.route.cam, m = document.getElementById('gr-map'); return [(m.clientWidth / 2 - x) / k, (m.clientHeight / 2 - y) / k]; }), was = await middle();
    for (const dev of ['tabletp', 'phone', 'tablet']) { await page.click(`[data-dev="${dev}"]`); await frame(); near(await middle(), was, 'the middle on ' + dev, 3); }
  });

  await check('graph', 'a point follows the mouse also where the device is drawn smaller', async () => {
    await setUp('tabletp', 'en'); await page.size(900, 800);
    await open(['', { name: 'graph' }]);
    ensure(await E(() => { const s = document.getElementById('screen'); return s.getBoundingClientRect().width < s.offsetWidth * 0.8; }), 'the device is not drawn smaller, so nothing was tested');
    const [x, y] = (await points())['c:c6'];
    await drag([x, y], [x + 60, y - 30]);
    near((await points())['c:c6'], [x + 60, y - 30], 'the point');
  });

  await check('graph', '300 items: choosing, dragging and zooming keep up', async () => {
    await setUp('tablet', 'en');
    await open(['', { name: 'graph' }, { data: (S) => {
      const { sources: [s], cards: [c], passages: [p] } = S.data;
      for (let i = 0; i < 271; i++) {
        const star = i - (i % 15), courseId = S.data.courses[(star / 15) % 3].id;
        if (i === star) { S.data.sources.push({ ...s, id: 'm' + i, title: 'Made-up source ' + i, courseId }); S.data.passages.push({ ...p, id: 'mp' + i, sourceId: 'm' + i }); } else S.data.cards.push({ ...c, id: 'm' + i, title: 'Made-up card ' + i, courseId, anchors: ['mp' + star], note: i % 4 ? '' : `[[c:m${Math.max(1, i - 18)}]]` });
      }
    } }]);
    ensure(Object.keys(await points()).length >= 300, 'fewer than 300 points');
    const [drawing, zooming] = await E(() => {
      const time = (n, fn) => { const t = performance.now(); for (let i = 0; i < n; i++) { fn(i); document.body.offsetHeight; } return Math.round((performance.now() - t) / n); };
      const z = (by) => document.querySelector(`[data-act="graph-zoom"][data-by="${by}"]`).click();
      return [time(3, () => App.render()), time(12, (i) => z(i % 2 ? '0.7' : '1.43'))];
    });
    ensure(drawing < 400 && zooming < 60, `drawing takes ${drawing} ms, one step of a zoom ${zooming} ms`);
    return `drawing ${drawing} ms, a step ${zooming} ms`;
  });
};
