/*
 * Journeys of the group's work: a task from its creation to its approval, seen by each side, and what
 * people outside the group do not see. walk.js calls this file with its helpers (J).
 */
module.exports = async function journeys(J) {
  const { check, ensure, equal, setUp, scan, E } = J, page = J.page;
  const act = (name, more = '') => `[data-act="${name}"]${more}`;
  const click = (...args) => page.click(act(...args));
  const step = (type) => click('task-step', `[data-type="${type}"]`);
  const look = async (where) => { await page.until('document.getAnimations().every((a) => a.playState !== "running") && !document.querySelector("#ghosts > *")'); const f = await scan(); ensure(!f.length, `${where}:\n${f.join('\n')}`); };
  const actAs = async (id) => { if (await E(() => document.getElementById('tpanel').hidden)) await page.click('#test-toggle'); await page.click('#p-demo'); await page.click('#as-' + id); equal(await E(() => S.data.actingAs), id, 'who acts'); await page.click('#test-toggle'); };
  const shown = (text) => E((x) => document.querySelector('#appbody').innerText.includes(x), text);
  const state = () => E(() => [document.querySelector('.tstate').dataset.mv, document.querySelector('.tstate').textContent]);
  const tab = (id) => page.click(`#appbody .tb[data-tab="${id}"]`);

  for (const [dev, lang, motion, title] of [['phone', 'zh', 'full', '核对参考资料'], ['tabletp', 'en', 'full', 'Check the references'], ['tablet', 'zh', 'reduced', '核对参考资料']]) {
    await check('journey', `${dev}, ${lang}: a task is created, claimed, submitted, returned, submitted again and approved; the activity shows it`, async () => {
      await setUp(dev, lang, 'light', motion);
      await click('nav', '[data-to="projects"]');
      if (dev !== 'tablet') await click('open-project');
      await tab('tasks');
      // Without a title it is not created, and what was typed stays.
      await click('new-task');
      await page.fill('#nt-text', 'Every number needs a page.'); await click('add-task');
      equal(await E(() => [document.activeElement.id, document.getElementById('nt-text').value, document.querySelectorAll('#overlay .support').length]), ['nt-title', 'Every number needs a page.', 1], 'a task without a title');
      // A day that has passed is refused too. The day stands in words under the field.
      await page.fill('#nt-title', title);
      const due = (day) => E((d) => { const el = document.getElementById('nt-due'); el.value = d; el.dispatchEvent(new Event('input', { bubbles: true })); return document.getElementById('nt-day').textContent; }, day);
      await due('2026-12-16'); await click('add-task'); equal(await E(() => document.activeElement.id), 'nt-due', 'due yesterday');
      ensure(/23/.test(await due('2026-12-23')), 'the day in words'); await look('the form'); await click('add-task');
      equal([await state(), await E(() => S.data.projects[0].tasks[0].title)], [['open', lang === 'zh' ? '待认领' : 'To claim'], title], 'the new task');
      equal(await E(() => !!document.querySelector('.tasklist .row[aria-current="true"]')), dev !== 'phone', 'the list stands beside the task');
      await step('claim'); equal((await state())[0], 'doing', 'after claiming it');
      await look('a claimed task');
      // Nothing chosen: refused. Then a card and a part of the draft.
      await click('submit-task'); await click('send-task');
      ensure(await E(() => document.activeElement.id === 'tk-items'), 'submitting nothing is not refused');
      await page.click('#overlay .setrow:has([data-k="r:it:card:c9"])'); await page.click('#overlay .setrow:has([data-k="r:it:draft:d2"])'); await click('send-task');
      equal([(await state())[0], await E(() => S.data.projects[0].tasks[0].items.map((x) => x.id))], ['submitted', ['d2', 'c9']], 'after submitting');
      ensure(!await E(() => document.querySelector('[data-type="startReview"]')), 'the submitter is offered the review');
      ensure(await shown(lang === 'zh' ? '提交者不能审核自己的成果' : 'somebody else has to review it'), 'the reason is missing');
      await look('a submitted task');
      // Another member opens the card without the student's state, and returns the work with a comment.
      await actAs('m3');
      ensure(await shown('Zhou Zihan'), 'the page does not say who acts');
      await click('shared-item', '[data-type="card"]');
      equal(await E(() => document.querySelectorAll('#overlay .ms').length), 0, 'states in a card the group sees');
      await look('a shared card'); await page.click('button' + act('close'));
      await step('startReview'); await step('return');
      equal([(await state())[0], await E(() => document.activeElement.id)], ['reviewing', 'tk-note'], 'returned without a comment');
      // What is written stays while the work is looked at.
      await page.fill('#tk-note', lang === 'zh' ? '请补上页码' : 'Add the pages'); await click('back'); await E(() => { document.querySelector('[data-act="open-task"]').scrollIntoView(); });
      await page.click(`#appbody .row[data-task="${await E(() => S.data.projects[0].tasks[0].id)}"]`); await step('return');
      equal((await state())[0], 'returned', 'after returning it');
      // The student submits again, and what was handed in is chosen already. Then it is approved.
      await actAs('me');
      ensure(await shown(lang === 'zh' ? '请补上页码' : 'Add the pages'), 'the comment is not on the page');
      await click('submit-task'); equal(await E(() => document.querySelectorAll('#overlay .sw:checked').length), 2, 'items chosen already'); await click('send-task');
      equal((await state())[0], 'submitted', 'after submitting again');
      await actAs('m4'); await step('startReview'); await step('approve');
      equal([(await state())[0], await E(() => S.data.projects[0].tasks[0].timeline.map((e) => e.event))], ['approved', ['create', 'claim', 'submit', 'startReview', 'return', 'resubmit', 'startReview', 'approve']], 'the end');
      await look('an approved task');
      // The activity, after a reload: two submissions of the student, and the way back to the task.
      await actAs('me'); await page.reload();
      await click('back'); if (dev !== 'tablet' && await E(() => S.route.name === 'projects')) await click('open-project');
      await tab('activity');
      equal(await E(() => [...document.querySelectorAll('.cell[data-day="2026-12-17"]')].map((c) => c.textContent)), ['2', '', '1', '1'], 'the first day');
      await page.click('.cell[data-member="me"][data-day="2026-12-17"]');
      equal(await E(() => document.querySelectorAll('.heatday li').length), 2, 'events of the day');
      await look('the activity');
      await page.key('ArrowLeft'); equal(await E(() => document.activeElement.dataset.day), '2026-12-16', 'one day back with the arrow key');
      await page.key('ArrowDown'); await page.key('Enter');
      equal(await E(() => [S.route.heatDay, document.activeElement.dataset.member]), [{ member: 'm2', day: '2026-12-16' }, 'm2'], 'another member with the keyboard');
      await page.click('.cell[data-member="m4"][data-day="2026-12-17"]'); await page.click('.heatday .row');
      equal(await E(() => [S.route.name, S.data.projects[0].tasks.find((x) => x.id === S.route.taskId).title]), ['task', title], 'from a day to its task');
      // Back, and a reload after it, return to the day that was chosen.
      await click('back'); const day = () => E(() => [document.querySelector('.cell[aria-selected="true"]').dataset.member, document.querySelectorAll('.heatday li').length]);
      equal(await day(), ['m4', 1], 'the day after Back'); await page.reload(); equal(await day(), ['m4', 1], 'the day after a reload');
    });
  }

  await check('journey', 'another member gets no page of the student’s library from Projects; who made the work cannot review it after handing it over', async () => {
    await setUp('phone', 'zh');
    await click('nav', '[data-to="projects"]'); await click('open-project'); await tab('tasks');
    const open = async () => { await click('open-task', '[data-task="k5"]'); await click('open-card', '[data-card="c2"]'); ensure(await E(() => document.querySelector('#appbody .rvw')), 'the card of the student'); };
    const here = () => E(() => [S.route.name, document.querySelectorAll('#appbody .rvw, #appbody .ms').length, document.querySelector('#appbody').innerText.includes('当前身份')]);
    await open(); await actAs('m2'); equal(await here(), ['task', 0, true], 'switched on the card');
    await actAs('me'); await click('open-card', '[data-card="c2"]'); await E(() => { App.switchTo('library'); }); await actAs('m2');
    await click('nav', '[data-to="projects"]'); equal(await here(), ['task', 0, true], 'switched in Library, then back to Projects');
    // What the members tab says to the one who acts is about that member.
    await click('back'); await tab('members'); equal(await E(() => [...document.querySelectorAll('.projbody .row')].map((r) => r.innerText.replace(/\s+/g, ' ')).slice(0, 2)), ['这台设备的学生 未分享', '你 未分享你能讲清的内容'], 'the members');
    await actAs('me'); await tab('tasks'); await click('open-task', '[data-task="k5"]'); await click('assign-task'); await click('pick-member', '[data-v="m3"]'); await click('do-assign');
    await actAs('m3'); await click('submit-task'); await click('send-task'); await actAs('me');
    ensure(!await E(() => document.querySelector('[data-type="startReview"]')) && await shown('提交者不能审核自己的成果'), 'the first submitter is offered the review');
  });

  await check('journey', 'two accounts: who acts is kept apart for each, the account gives the student only a name, a student test starts as the student', async () => {
    await setUp('tablet', 'en');
    const enter = (id, name) => E((user) => { App.persist(); App.enter(user); }, { id, name, email: id + '@example.org' }), saved = (id) => E((x) => JSON.parse(localStorage.getItem(Store.keyOf(x))).data, id);
    const members = async () => { await click('nav', '[data-to="projects"]'); await tab('members'); return E(() => [...document.querySelectorAll('.projbody .row .head')].map((x) => x.textContent).slice(0, 2)); };
    await enter('u-a', 'Robin'); equal(await members(), ['You', 'Lin Xiao'], 'Robin');
    await tab('tasks'); await click('open-task', '[data-task="k5"]'); await actAs('m2'); ensure(await shown('Acting as Lin Xiao') && await shown('Robin'), 'the name of the account');
    await page.fill('#tk-note', 'From Lin Xiao'); await step('comment'); await page.click('#appbody [data-act="back"]'); equal(await members(), ['Robin', 'You'], 'seen by another member');
    const before = await saved('u-a'); ensure(!JSON.stringify(before).includes('Robin'), 'the name of the account is in the data');
    await enter('u-b', 'Kim'); equal([await E(() => [S.data.actingAs, S.route.name, S.data.projects[0].tasks.find((x) => x.id === 'k5').timeline.some((e) => e.note === 'From Lin Xiao')]), await members()], [['me', 'today', false], ['You', 'Lin Xiao']], 'the other account');
    await actAs('m3'); equal([await saved('u-a'), (await saved('u-b')).actingAs], [before, 'm3'], 'what is stored for each');
    await enter('u-a', 'Robin'); equal(await E(() => S.data.actingAs), 'm2', 'the first account again');
    page.dialogs.length = 0; await page.click('#test-toggle'); await page.click('#p-student'); await page.click('#t-start'); equal(await E(() => [S.data.actingAs, S.user.guest]), ['me', true], 'a student test');
    await page.click('#t-stop'); equal(await E(() => [S.data.actingAs, S.user.name]), ['m2', 'Robin'], 'after the test');
  });

  await check('journey', 'two tabs: when another member acts in one, the other leaves the student’s own card', async () => {
    await setUp('phone', 'en'); const other = await J.tab();
    try {
      await other.goto(J.site); await other.eval(() => { S.route = { name: 'task', projectId: 'pr1', taskId: 'k5' }; App.render(); document.querySelector('[data-act="open-card"][data-card="c2"]').click(); });
      equal(await other.eval('S.route.name'), 'card', 'the card of the student'); await actAs('m2');
      await other.until('S.data.actingAs === "m2"'); equal(await other.eval(() => [S.route.name, document.querySelectorAll('#appbody .rvw').length]), ['task', 0], 'the other tab');
      equal(other.errors, [], 'errors in the other tab');
    } finally { await other.close(); }
  });

  await check('journey', 'a half-written task is kept, lines and long words show, and Back leads to the tasks after a reload', async () => {
    await setUp('phone', 'en');
    await click('nav', '[data-to="projects"]'); await click('open-project'); await tab('tasks');
    const long = 'W'.repeat(80), due = () => E(() => { const el = document.getElementById('nt-due'); el.value = '2026-12-23'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await click('new-task'); await page.fill('#nt-title', long); await page.fill('#nt-text', 'One\nTwo'); await click('pick-member', '[data-v="me"]'); await due(); await page.key('Escape');
    await click('new-task'); equal(await E(() => [...['nt-title', 'nt-text', 'nt-due'].map((id) => document.getElementById(id).value), document.querySelector('#overlay .cb.on').dataset.v]), [long, 'One\nTwo', '2026-12-23', 'me'], 'the form after Escape');
    await click('add-task'); equal(await E(() => [document.querySelector('.ttext').innerText, S.data.taskNotes]), ['One\nTwo', {}], 'the task'); await look('a long title');
    ensure(await shown('You claimed it'), 'a task assigned to oneself');
    await page.reload(); await click('back'); equal(await E(() => [S.route.name, S.route.tab]), ['project', 'tasks'], 'Back after a reload');
  });

  await check('journey', 'activity: a new card and a completed review of the student count, and a day can be followed to it', async () => {
    await setUp('phone', 'en');
    await click('nav', '[data-to="library"]'); await page.click('#appbody .tb[data-tab="cards"]'); await click('item', '[data-ref="c:c2"]'); await click('open-card', '[data-card="c2"]');
    const { check: [, whole] } = await E(() => SAMPLES.c2.en);
    // A complete explanation counts at once, also when one more question follows.
    const { teach: [, all] } = await E(() => SAMPLES.c3.en);
    await E(() => { App.go('card', { cardId: 'c3', from: 'library' }); }); await page.fill('#appbody .rvw', all); await click('rv-submit');
    equal(await E(() => [S.data.review.c3.more, Tasks.day(S.data.projects[0], 'me', 'me', Store.today(S.data)).map((e) => e.n)]), [true, [1]], 'an explanation with a question to follow'); await click('back');
    for (let i = 0; i < 2; i += 1) {
      if (i) { equal(await E(() => [!!document.querySelector('#appbody .rvw'), document.querySelector('#rv-h').textContent]), [false, 'You passed the check'], 'a card that was passed today, opened again'); await click('rv-again'); }
      await page.fill('#appbody .rvw', whole); await click('rv-submit'); await page.click('#appbody .rvfoot .r button'); await click('open-card', '[data-card="c2"]');
    }
    await click('back'); await click('back'); await page.click('#appbody .tb[data-tab="sources"]'); await click('open-source', '[data-src="s-ch5"]');
    await E(() => { Screens.kit.openResult({ kind: 'explain', pid: 'p5' }); }); await click('save-card'); await click('close-snack');
    await click('back'); await click('nav', '[data-to="projects"]'); await click('open-project'); await tab('activity');
    await page.click('.cell[data-member="me"][data-day="2026-12-17"]');
    equal(await E(() => [document.querySelector('.cell[aria-selected="true"]').textContent, document.querySelector('.heatday li:last-child').innerText]), ['3', 'Completed 2\u00a0card reviews'], 'a card reviewed twice on a day counts once');
    await page.click('.heatday .row'); equal(await E(() => [S.route.name, S.route.cardId === S.data.cards[S.data.cards.length - 1].id]), ['card', true], 'from the day to the new card');
  });

  await check('journey', 'an outsider sees the name of a project and nothing in it; the student’s own pages stay as they are', async () => {
    for (const dev of J.SIZES) {
      await setUp(dev, 'zh');
      await E(() => { App.resetData(); });
      await click('nav', '[data-to="projects"]'); if (dev !== 'tablet') await click('open-project');
      await tab('activity'); await actAs('outsider');
      const inside = () => E(() => ({ tabs: document.querySelectorAll('#appbody .tabs').length, cells: document.querySelectorAll('.cell, .tline, [data-task]').length, said: document.querySelector('#appbody').innerText.includes('只有项目成员能看到') }));
      equal(await inside(), { tabs: 0, cells: 0, said: true }, dev + ', the project');
      await E(() => { S.route = { name: 'task', projectId: 'pr1', taskId: 'k5' }; App.render(); });
      equal(await inside(), { tabs: 0, cells: 0, said: true }, dev + ', a task');
      await click('nav', '[data-to="today"]'); equal(await E(() => document.querySelectorAll('#appbody .due li').length), 6, dev + ', Today');
    }
  });
};
