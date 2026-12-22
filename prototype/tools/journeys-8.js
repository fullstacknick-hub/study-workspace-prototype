/*
 * Journeys of the student's own material: beginning without the sample, a course with an exam, pasted text,
 * a passage that becomes a card, files through the real input, and a storage without room. walk.js calls it.
 */
module.exports = async function journeys8(J) {
  const { check, ensure, equal, setUp, scan, E } = J, page = J.page;
  const act = (name, more = '') => `[data-act="${name}"]${more}`;
  const click = (...args) => page.click(act(...args));
  const look = async (where) => { await page.until('document.getAnimations().every((a) => a.playState !== "running") && !document.querySelector("#ghosts > *")'); const f = await scan(); ensure(!f.length, `${where}:\n${f.join('\n')}`); };
  const route = () => E(() => S.route.name);
  const FIRST = 'The supply curve shows how much sellers offer at each price.', TEXT = `Week 2: supply\n\n${FIRST}\n\nIt slopes upwards when a higher price covers the cost of a further unit.`;
  // Chooses a file as the picker would hand it over: the input holds it and says that it changed.
  const give = (name, body) => E((n, b) => { const box = document.getElementById('add-file'), d = new DataTransfer(); d.items.add(new File([typeof b === 'string' ? b : new Uint8Array(b)], n)); box.files = d.files; box.dispatchEvent(new Event('change', { bubbles: true })); }, name, body);
  // The calendar of the browser is not part of the page: what it does to the field is a value and its event.
  const pick = (date) => E((d) => { const box = document.getElementById('co-exam'); box.value = d; box.dispatchEvent(new Event('input', { bubbles: true })); }, date);
  // A real selection of a whole paragraph.
  const select = async (n) => {
    const { x, y, w } = await E((i) => { const p = document.querySelectorAll('#rs .para.tap')[i]; p.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(p); const b = r.getClientRects()[0]; return { x: b.left + 2, y: b.top + b.height / 2, w: b.width - 4 }; }, n);
    await page.wait(200);
    await page.mouse('mouseMoved', x, y); await page.mouse('mousePressed', x, y, { buttons: 1 }); await page.mouse('mouseMoved', x + w / 2, y, { buttons: 1 }); await page.mouse('mouseMoved', x + w, y, { buttons: 1 }); await page.mouse('mouseReleased', x + w, y);
    await page.until('document.querySelector("#overlay .seltb")');
  };
  // The first page, then the student's own material. Another browser would start there by itself.
  const begin = async () => { await E(() => App.go('welcome')); await click('own-start'); if (await E(() => !!document.querySelector('[data-act="do-own-start"]'))) await click('do-own-start'); await page.until('S.route.name === "add"'); };

  for (const [dev, lang, motion] of [['phone', 'zh', 'full'], ['tablet', 'en', 'full'], ['tabletp', 'zh', 'reduced'], ['phone', 'en', 'reduced']]) {
    await check('journey', `own material, ${dev}, ${lang}, ${motion} motion: a course with an exam, pasted text, a passage marked, its card on Today`, async () => {
      await setUp(dev, lang, 'light', motion);
      await begin(); await look('the page Add');
      equal(await E(() => [S.data.own, S.data.sources.length, S.data.cards.length, S.data.projects.length, S.data.courses.length]), [true, 0, 0, 0, 0], 'what there is at the start');
      await click('add-next'); ensure(await E(() => !!document.querySelector('.tf.error #add-text')), 'an empty field says nothing');
      await page.fill('#add-text', TEXT); await click('add-next'); await page.until('S.route.name === "add-check"'); await look('what was read');
      equal(await E(() => document.getElementById('add-title').value), 'Week 2: supply', 'the title');
      await click('do-add'); ensure(await E(() => !!document.querySelector('.tf.error #add-course')), 'a source without a course');
      await page.fill('#add-title', 'Supply <i>& cost</i>');
      await click('course-new'); await click('course-save'); await look('a course without a name');
      const exam = await E(() => Domain.addDays(Store.today(S.data), 12));
      await page.fill('#co-name', 'Labour <b>economics</b>'); await page.fill('#co-short', 'Labour'); await pick(exam); await click('course-save');
      equal([await route(), await E(() => document.getElementById('add-title').value)], ['add-check', 'Supply <i>& cost</i>'], 'back at the source with its title'); await look('the course is chosen');
      await click('do-add'); await page.until('S.route.name === "reader"');
      equal(await E(() => [document.querySelectorAll('#rs .para').length, document.querySelectorAll('#appbody i, #appbody b > b').length, S.data.adding.text]), [2, 0, ''], 'the reader'); await look('the reader');
      await click('close-snack'); await select(0); const words = await E(() => String(getSelection()).trim()); await click('sel-confused'); await look('the passage marked');
      equal(await E((f) => { const c = S.data.cards[0]; return [S.data.cards.length, f.whole.includes(f.words) && c.text.includes(f.words), S.data.courses[0].id === c.courseId, document.querySelectorAll('#overlay .tag.role, #appbody .tag.role').length]; }, { whole: FIRST, words }), [1, true, true, 0], 'the card with the words that were marked, and no AI label where there is no AI output');
      await page.wait(400); await page.reload();
      equal(await E(() => [S.data.own, S.data.sources.length, S.data.passages.length, S.data.cards.length, S.data.courses[0].exam]), [true, 1, 2, 1, exam], 'after a reload');
      await E(() => { S.history = []; App.go('today'); }); await look('Today');
      const today = await E(() => document.querySelector('#appbody').textContent);
      ensure(today.includes(words) && today.includes('Labour'), 'the card is not on Today'); ensure(/12/.test(today), 'Today does not say when the exam is');
      await E(() => App.go('library')); await look('Library'); ensure(await E(() => document.querySelector('#appbody').textContent.includes('Labour <b>economics</b>')), 'the course is not shown as typed');
    });
  }

  await check('journey', 'own material: files through the real input; one that cannot be read keeps everything and says why', async () => {
    await setUp('phone', 'zh', 'light', 'full');
    await begin(); await page.fill('#add-text', 'Words that wait.');
    await give('讲义.key', 'x'); await page.until('document.querySelector("#add-failed")'); await look('a file of another kind');
    equal(await E(() => [document.activeElement.id, document.getElementById('add-text').value, S.data.sources.length]), ['add-failed', 'Words that wait.', 0], 'what stays');
    await give('broken.docx', 'not a zip'); await page.until('document.querySelector("#add-failed") && document.querySelector("#add-failed").textContent.includes("broken.docx")');
    await give('第三讲.txt', [0xb9, 0xa9, 0xb8, 0xf8, 0xba, 0xcd, 0xd0, 0xe8, 0xc7, 0xf3]); await page.until('S.route.name === "add-check"'); await look('a file in GB 18030');
    equal(await E(() => [document.getElementById('add-title').value, document.querySelector('#appbody .own').textContent]), ['第三讲', '供给和需求'], 'what was read');
    // Back leads to the page before, and what was pasted is still there.
    await click('add-again'); equal([await route(), await E(() => document.getElementById('add-text').value)], ['add', 'Words that wait.'], 'choosing again');
    await give('第三讲.txt', '供给和需求。'); await page.until('S.route.name === "add-check"'); await click('course-new'); await page.fill('#co-name', '经济学'); await click('course-save');
    // More than the storage takes: nothing is added, the page says so, and other things can still be saved.
    await E(() => { const set = Storage.prototype.setItem; window.realSet = set; Storage.prototype.setItem = function (k, v) { if (v.includes('供给和需求')) throw new Error('full'); set.call(this, k, v); }; });
    await click('do-add'); equal(await E(() => [S.route.name, S.data.sources.length, S.data.passages.length, document.activeElement.id, App.persist()]), ['add-check', 0, 0, 'add-full', true], 'without room'); await look('without room');
    await E(() => { Storage.prototype.setItem = window.realSet; }); await click('do-add'); await page.until('S.route.name === "reader"');
    equal(await E(() => [S.data.sources[0].file, S.data.adding.text]), ['text', 'Words that wait.'], 'with room again');
    // The course has something in it, so it stays. Without the source it can go.
    const course = await E(() => S.data.courses[0].id), openCourse = () => E((id) => App.go('course', { courseId: id }), course);
    await openCourse(); await click('course-delete'); await look('a course that is not empty'); equal(await E(() => S.data.courses.length), 1, 'a course with something in it');
    await page.key('Escape'); await E(() => App.go('source', { sourceId: S.data.sources[0].id })); const whole = await E(() => JSON.stringify([S.data.sources, S.data.passages, S.data.cards])); await click('source-delete'); await look('a source is gone');
    equal(await E(() => [S.data.sources.length, S.data.passages.length]), [0, 0], 'after the source was deleted');
    await click('undo'); equal(await E(() => JSON.stringify([S.data.sources, S.data.passages, S.data.cards])), whole, 'after Undo');
    await E(() => App.go('source', { sourceId: S.data.sources[0].id })); await click('source-delete');
    await openCourse(); await click('course-delete'); equal(await E(() => S.data.courses.length), 0, 'after the first try'); await click('undo'); equal(await E(() => S.data.courses.length), 1, 'after Undo');
    await openCourse(); await click('course-delete'); equal(await E(() => S.data.courses.length), 0, 'after the course was deleted');
    // On a wide window the reason is a dialog, which has to have its own way out.
    await E(() => App.resetData()); await setUp('tablet', 'en'); await E(() => App.go('course', { courseId: 'econ' })); await click('course-delete'); await look('the reason in a dialog');
    await page.click('#overlay button[data-act="close"]'); equal(await E(() => [!!document.querySelector('#overlay .dialog'), S.route.name]), [false, 'course'], 'after the reason was closed');
  });

  await check('journey', 'own material: the sample that was used is only replaced after a question, and an account takes own data along', async () => {
    await setUp('phone', 'en', 'light', 'full');
    await E(() => { S.data.cards[0].note = 'Mine.'; App.persist(); App.go('welcome'); });
    await click('own-start'); await look('the question'); equal(await E(() => S.data.cards.length > 0), true, 'before the answer');
    await page.key('Escape'); equal(await E(() => [S.data.cards[0].note, !!S.data.own]), ['Mine.', false], 'after Escape');
    await begin(); await page.fill('#add-text', TEXT); await click('add-next'); await page.until('S.route.name === "add-check"'); await click('course-new'); await page.fill('#co-name', 'Labour'); await click('course-save'); await click('do-add'); await page.until('S.route.name === "reader"');
    await page.wait(400);
    await E(() => App.go('signup')); await page.fill('#up-name', 'Test'); await page.fill('#up-email', 'own@example.org'); await page.fill('#up-password', 'made only for this check'); await click('sign-up');
    await page.until('!S.user.guest', 20000);
    equal(await E(() => [S.data.own, S.data.sources.length, S.data.courses[0].name]), [true, 1, 'Labour'], 'the account');
    await page.reload(); equal(await E(() => [!!S.user.guest, S.data.own, S.data.sources.length]), [false, true, 1], 'the account after a reload');
  });
};
