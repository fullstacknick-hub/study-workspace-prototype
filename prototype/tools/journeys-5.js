/*
 * The journeys of stage 5 without the graph: links, notes, renaming, editing and deleting, with real
 * clicks and typing. walk.js calls this file with its helpers (J), like journeys.js.
 */
module.exports = async function journeys(J) {
  const { check, ensure, equal, setUp, open, scan, E } = J, page = J.page;
  const act = (name, more = '') => `[data-act="${name}"]${more}`;
  const click = (...args) => page.click(act(...args));
  const rested = () => page.until('document.getAnimations().every((a) => a.playState !== "running") && !document.querySelector("#ghosts > *")');
  const look = async (where) => { await rested(); const f = await scan(); ensure(!f.length, `${where}:\n${f.join('\n')}`); };
  const at = (route, data) => open(['', route, data ? { data } : {}]);
  const note = (id) => E((x) => S.data.notes.find((n) => n.id === x) || null, id);
  const last = () => E(() => S.data.notes[S.data.notes.length - 1]);
  const text = (sel) => E((s) => { const el = document.querySelector(s); return el && el.innerText.replace(/\s+/g, ' ').trim(); }, sel);
  const links = () => E(() => [...document.querySelectorAll('#appbody .own .lk')].map((a) => a.firstChild.textContent));
  const rows = (id) => E((x) => [...document.querySelectorAll(`#${x} .row`)].map((r) => r.dataset.ref || r.dataset.p), id);
  // What the open list offers, the marked name, and whether all of it lies on the screen and under nothing.
  const list = () => E(() => {
    const el = document.getElementById('lk-list'), f = document.activeElement; if (!el) return null;
    const r = el.getBoundingClientRect(), s = document.getElementById('screen').getBoundingClientRect(), one = el.querySelector('[aria-selected="true"]');
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + 20);
    return { names: [...el.querySelectorAll('[role="option"] .hd')].map((x) => x.textContent), marked: one && one.querySelector('.hd').textContent,
      seen: el.contains(top) && r.top >= s.top && r.bottom <= s.bottom && r.left >= s.left && r.right <= s.right,
      tied: f.getAttribute('role') === 'combobox' && f.getAttribute('aria-controls') === el.id && f.getAttribute('aria-activedescendant') === (one ? one.id : null) };
  });

  for (const [dev, lang, theme] of [['phone', 'zh', 'light'], ['tabletp', 'en', 'dark'], ['tablet', 'zh', 'light']]) {
    await check('journey', `${dev}, ${lang}: write a note with a link, follow it, rename what it leads to, turn a mention into a link`, async () => {
      await setUp(dev, lang, theme, 'full');
      const zh = lang === 'zh', term = zh ? '替代品' : 'substitutes';
      await click('nav', '[data-to="library"]'); await page.click('#appbody .tb[data-tab="notes"]'); await look('the notes');
      await click('note-new');
      await page.fill('#ed-title', zh ? '公交和地铁' : 'Bus and train');
      await page.click('#ed-text'); await page.type(zh ? '公交和地铁互为[[替' : 'Bus and train are [[subst');
      let l = await list();
      ensure(l && l.seen && l.tied, 'the list is missing, covered or not tied to the field: ' + JSON.stringify(l));
      equal(l.marked, term, 'the marked name'); await look('the list while typing');
      await page.key('ArrowDown'); const second = (await list()).marked; await page.key('ArrowUp');
      ensure(second !== term || l.names.length === 1, 'the arrow key marks nothing else'); equal((await list()).marked, term, 'back on the first name');
      await page.key('Enter');
      equal(await E(() => [!!document.getElementById('lk-list'), document.querySelector('#ed-text').value, document.activeElement.id, document.activeElement.getAttribute('role')]), [false, zh ? '公交和地铁互为[[替代品]]' : 'Bus and train are [[substitutes]]', 'ed-text', null], 'the field after Enter');
      await page.type(zh ? '。总收益呢？' : '. What about total revenue?');
      await click('edit-save'); await rested();
      const made = await last();
      equal([made.text, made.title, made.date], [zh ? '公交和地铁互为[[g:g6]]。总收益呢？' : 'Bus and train are [[g:g6]]. What about total revenue?', zh ? '公交和地铁' : 'Bus and train', '2026-12-17'], 'what is stored');
      equal(await links(), [term], 'the link on the page'); await look('the page of the note');
      // The term knows who links to it. Its new name shows in the note.
      await click('open-link', '[data-ref="g:g6"]'); await rested();
      equal(await rows('lk-back'), ['n:' + made.id], 'what links to the term'); await look('the page of the term');
      await click('rename');
      ensure(/1/.test(await text('#appbody .rename > p')), 'the number of places is missing');
      await page.fill('#rn-' + (zh ? 'translation' : 'term'), zh ? '可替代的商品' : 'substitute goods'); await page.key('Enter');
      await click('back'); await rested();
      equal(await links(), [zh ? '可替代的商品' : 'substitute goods'], 'the link after the term got a new name');
      equal((await last()).text, made.text, 'the stored text after that');
      // Total revenue is only mentioned in it.
      await E(() => { S.route = { name: 'term', termId: 'g5' }; App.render(); });
      ensure((await rows('lk-mentions')).includes('n:' + made.id), 'the new note is not among the mentions');
      const count = () => E(() => Number(document.querySelector('#lk-mentions .sect span').textContent)), before = await count();
      await E(() => App.closeSnack());
      await click('mention-link', `[data-from="n:${made.id}"]`);
      equal([await count(), await rows('lk-back')], [before - 1, ['n:' + made.id]], 'mentions and links after the change');
      ensure((await last()).text.includes('[[g:g5]]'), 'the mention is no link in the text');
      await page.wait(500); await page.reload(); equal((await last()).title, zh ? '公交和地铁' : 'Bus and train', 'the note after a reload');
    });
  }
  await check('journey', 'the list at [[: a Chinese keyboard, Escape, a tap, and a field in a sheet', async () => {
    await setUp('phone', 'zh'); await at({ name: 'edit', ref: 'n:n-tax' });
    await page.fill('#ed-text', '看【【');
    ensure((await list()).names.length > 3, 'nothing to choose after 【【');
    // Letters that are not a word yet: the list waits, and Enter belongs to the keyboard.
    await page.cmd('Input.imeSetComposition', { text: 'tanxing', selectionStart: 7, selectionEnd: 7 });
    const names = (await list()).names; await page.key('Enter');
    ensure(await list(), 'Enter closed the list while the keyboard was composing');
    equal([(await list()).names, await E(() => document.querySelector('#ed-text').value.includes(']]'))], [names, false], 'the list and the text while composing');
    await page.cmd('Input.imeSetComposition', { text: '弹性', selectionStart: 2, selectionEnd: 2 }); await page.cmd('Input.insertText', { text: '弹性' });
    ensure((await list()).names.every((x) => x.includes('弹性')), 'the list did not follow the finished word');
    await page.key('Escape');
    equal([await list(), await E(() => [S.route.name, document.activeElement.id])], [null, ['edit', 'ed-text']], 'after Escape');
    await page.type('的'); equal(await list(), null, 'the list the student closed');
    await page.fill('#ed-text', '看[[中点'); await page.click('#lk-list [role="option"]');
    equal(await E(() => document.querySelector('#ed-text').value), '看[[中点法]]', 'after a tap');
    await page.type('和[[没有这个名字'); equal((await list()).names, [], 'names for something that is not there'); await look('the list without a match');
    // A note in a sheet over the text.
    await at({ name: 'reader', sourceId: 's-ch5' }); await E(() => Screens.kit.openResult({ kind: 'note', pid: 'p2' }));
    await page.click('#nt'); await page.type('见[[富有');
    const l = await list(); ensure(l && l.seen, 'the list is cut off or covered in a sheet'); await look('the list over a sheet');
    await page.key('Tab'); await click('save-note');
    equal((({ text: own, passageId }) => [own, passageId])(await last()), ['见[[g:g2]]', 'p2'], 'the note on the passage');
  });
  await check('journey', 'two things with one name, a name nobody has, and a note that is deleted', async () => {
    await setUp('phone', 'en', 'light', 'full');
    await at({ name: 'edit', courseId: 'econ' }, (S) => { S.data.notes.push({ id: 'n-two', title: 'Elastic', text: 'Rubber.', courseId: 'econ', passageId: null, date: '2026-12-17' }); });
    await page.click('#ed-text'); await page.type('[[elas');
    equal((await list()).names.slice(0, 2).map((x) => x.toLowerCase()), ['elastic', 'elastic'], 'both are offered');
    await page.key('Enter'); await page.type(', [[elastic]], [[Income effect]].');
    await click('edit-save'); await rested(); const id = (await last()).id;
    ensure(/^\[\[g:g2\]\], \[\[elastic\]\], \[\[Income effect\]\]\.$/.test((await last()).text), 'stored: ' + (await last()).text);
    await look('a note with names that lead nowhere');
    // Several have the name: choose.
    await click('link-miss', '[data-why="many"]'); await look('which one'); await click('link-fix', '[data-ref="n:n-two"]');
    ensure((await last()).text.includes('[[n:n-two]]'), 'the choice is not stored');
    // Nobody has it: write it now.
    await click('close-snack'); await click('link-miss', '[data-why="none"]'); await look('nothing has this name'); await click('link-write');
    equal(await E(() => document.querySelector('#ed-title').value), 'Income effect', 'the title of the new note');
    await page.fill('#ed-text', 'A higher price makes the student poorer.'); await click('edit-save'); await rested();
    const fresh = await last();
    equal([await E(() => S.route.noteId), (await note(id)).text.includes(`[[n:${fresh.id}]]`)], [id, true], 'back on the first note, and its link');
    // Deleted: the name stays and says that it is gone.
    await click('open-link', `[data-ref="n:${fresh.id}"]`); await rested(); await click('edit'); await rested(); const whole = () => E(() => JSON.stringify({ notes: S.data.notes, gone: S.data.gone, drafts: S.data.drafts, cards: S.data.cards })), was = await whole();
    await click('delete'); await rested(); await look('the notice after deleting');
    ensure(/1/.test(await text('.snack')), 'the notice does not count what links to it');
    await click('undo'); await rested(); equal(await whole(), was, 'after Undo');
    await click('open-link', `[data-ref="n:${fresh.id}"]`); await rested(); await click('edit'); await rested(); await click('delete'); await rested();
    equal([await E(() => [S.route.name, S.route.noteId]), await E(() => document.querySelector('#appbody .lk.miss').firstChild.textContent)], [['note', id], 'Income effect'], 'the page that linked to it');
    await look('a link to something deleted');
    await page.reload(); equal(await E(() => document.querySelector('#appbody .lk.miss').firstChild.textContent), 'Income effect', 'after a reload');
  });
  await check('journey', 'edit a card in Chinese: what was changed stays as written, the rest keeps both languages, a draft is not lost', async () => {
    await setUp('phone', 'zh'); await at({ name: 'library', tab: 'cards' });
    await click('item', '[data-ref="c:c3"]'); await click('edit');
    await page.fill('#ed-title', '我的中点法'); await page.wait(500); await page.reload();
    equal(await E(() => document.querySelector('#ed-title').value), '我的中点法', 'the draft after a reload');
    const question = await E(() => document.querySelector('#ed-question').value);
    await page.fill('#ed-points', '除以平均值\n两个方向结果一样'); await click('edit-save'); await rested();
    equal(await E(() => [S.route.name, S.data.cards[2].text, S.data.cards[2].written, S.data.cards[2].ownPoints.length, Object.keys(S.data.drafts)]), ['cardinfo', 'Midpoint method for percentage changes', ['title'], 2, []], 'the saved card');
    ensure((await text('#appbody .question')).replace(/\s/g, '') === question.replace(/\s/g, ''), 'the question changed'); await look('the card with its own points');
    await page.click('#lang-en'); equal([await text('#appbody .title'), await text('#appbody .question')], ['我的中点法', 'Midpoint method for percentage changes'], 'in English');
    // With own points the student compares, so nothing is graded.
    await click('open-card', '[data-card="c3"]'); await page.fill('#appbody .rvw', 'I divide by the average.'); await click('rv-submit'); await rested();
    ensure((await text('#appbody .rv')).includes('两个方向结果一样'), 'the own points are not beside the answer'); await look('the answer beside the own points');
  });
  await check('journey', 'a form that is not saved: it keeps only what was changed, loses nothing, and asks before it writes over newer words', async () => {
    const data = (get) => E(`(${get})()`), back = async () => { await click('back'); await rested(); }, drafts = () => E(() => Object.keys(S.data.drafts));
    // Begun in Chinese and saved in English: only the title is the student's.
    await setUp('phone', 'zh'); await at({ name: 'library', tab: 'cards' }); await click('item', '[data-ref="c:c3"]'); await click('edit'); await page.fill('#ed-title', '中点'); await back();
    equal(await text('#appbody [data-act="edit"]'), '继续编辑（还没保存）', 'the word that says it is not saved');
    await page.click('#lang-en'); await click('edit'); await click('edit-save'); await rested();
    equal(await E(() => { const c = S.data.cards[2]; return [c.title, c.written, c.text, !!c.edited, Object.keys(S.data.drafts)]; }), ['中点', ['title'], 'Midpoint method for percentage changes', false, []], 'the card');
    ensure(await E(() => (App.go('library', { tab: 'cards' }), [...document.querySelectorAll('.row.crd .head')].some((x) => x.textContent === '中点'))), 'the title is not in the list of cards');
    // The title and the note of one card: the form holds an old title, the reader wrote a newer note.
    await at({ name: 'cardinfo', cardId: 'c1' }); await click('edit'); await page.fill('#ed-title', 'Form title'); await back();
    await E(() => { const c = S.data.cards[0]; Links.rename(S.data, { type: 'card', id: 'c1' }, { title: 'Newer title' }); Links.write(c, { note: 'A newer thought' }); App.render(); });
    await click('edit'); await click('edit-save'); await look('the question about two titles');
    ensure((await text('#overlay .result')).includes('Newer title'), 'the newer title is not shown');
    equal(await data(() => S.data.cards[0].title), 'Newer title', 'the title before the answer');
    await click('edit-replace'); await rested();
    equal(await data(() => [S.data.cards[0].title, S.data.cards[0].note, Object.keys(S.data.drafts)]), ['Form title', 'A newer thought', []], 'after the answer');
    // A link that was made, and a new name, while the form of the note was open.
    await at({ name: 'note', noteId: 'n-tax' }); await click('edit'); await page.fill('#ed-title', 'Tax'); await page.fill('#ed-text', 'It is [[inelastic]].'); await back();
    await E(() => { Links.rename(S.data, { type: 'term', id: 'g3' }, { term: 'rigid' }); App.render(); });
    await click('edit'); equal(await E(() => document.querySelector('#ed-text').value), 'It is [[rigid]].', 'the name in the form'); await click('edit-save'); await rested();
    equal((await note('n-tax')).text, 'It is [[g:g3]].', 'the link after saving');
    // Two new notes at once; Cancel asks.
    await at({ name: 'library', tab: 'notes' }); await click('note-new'); await page.fill('#ed-text', 'Twenty minutes of writing about [[Income effect]].'); await back();
    ensure(await E(() => document.querySelector('[data-act="note-resume"]')), 'the half-written note is not in the list');
    await E(() => { S.data.notes[0].text = 'See [[Income effect]].'; App.go('note', { noteId: 'n-slope' }); });
    await click('link-miss'); await click('link-write'); await page.fill('#ed-text', 'What a price does to income.'); await back();
    equal(await drafts(), ['new', 'new:Income effect'], 'the two notes that are not saved');
    await E(() => { App.go('library', { tab: 'notes' }); }); await look('two notes that are not saved');
    await click('note-resume', '[data-key="new:Income effect"]'); await click('edit-save'); await rested();
    ensure(/\[\[n:/.test(await data(() => S.data.notes[0].text)) && /\[\[n:/.test(await data(() => S.data.drafts.new.now.text)), 'the new name is no link in the note or in the form');
    await E(() => { App.go('library', { tab: 'notes' }); }); await click('note-new');
    ensure((await E(() => document.querySelector('#ed-text').value)).startsWith('Twenty minutes'), 'the first note is gone');
    await click('edit-drop'); await look('before the changes are discarded'); equal(await drafts(), ['new'], 'before the answer');
    await click('do-drop'); await rested(); equal(await drafts(), [], 'after it');
  });
  await check('journey', 'the caret in a finished link opens no list, and a new choice takes the place of the whole link', async () => {
    await setUp('tabletp', 'zh'); await at({ name: 'edit', ref: 'n:n-tax' });
    await page.fill('#ed-text', '看[[替代品]]的说明');
    const caret = (n) => E((x) => document.querySelector('#ed-text').setSelectionRange(x, x), n);
    await caret(6); await page.key('ArrowLeft'); equal(await list(), null, 'the list after an arrow key');
    await page.type('弹性'); ensure(!(await list()).names.length, 'a name that nobody has'); await page.key('Backspace'); await page.key('Backspace');
    equal((await list()).marked, '替代品', 'the name while it is written'); await page.key('Enter');
    equal(await E(() => document.querySelector('#ed-text').value), '看[[替代品]]的说明', 'the text');
  });
  await check('journey', 'another question or own key points: nothing marks the answer against the old ones', async () => {
    await setUp('phone', 'en'); await at({ name: 'edit', ref: 'c:c4' }); await page.fill('#ed-question', 'What is a normal good?'); await click('edit-save'); await rested();
    await click('open-card'); await page.fill('#appbody .rvw', 'Demand for it rises with income.'); await click('rv-submit'); await rested();
    equal(await E(() => [S.data.cards[3].text, S.data.cards[3].edited, S.data.review.c4.result, S.data.cards[3].history.slice(-1)[0].why.key]), ['What is a normal good?', true, null, 'attempt'], 'the answer to the new question');
    await click('rv-self', '[data-v="notYet"]'); await click('rv-again'); await click('rv-hint'); equal(await E(() => !!document.querySelector('#rv-hint')), false, 'a hint for the old question');
    await at({ name: 'card', cardId: 'c2', from: 'library' }, (S) => { S.data.cards[1].ownPoints = ['Mine one']; });
    ensure((await text('#rv-h')).includes('Price elasticity'), 'the check still asks the question its own points were made for');
    await page.fill('#appbody .rvw', 'It compares two percentages.'); await click('rv-submit'); await rested();
    equal(await E(() => S.data.review.c2.result), null, 'the check with own points'); ensure((await text('#appbody .rv')).includes('Mine one'), 'the own points are missing');
    const c2 = () => E(() => { const c = S.data.cards[1]; return [c.state, c.due > Store.today(S.data), c.checksPassed || 0, c.history.slice(-1)[0].self || false]; });
    await click('rv-self', '[data-v="clear"]'); equal(await c2(), ['explained', true, 1, true], 'the student’s own verdict passes the check and moves the date'); await look('judged with own points');
  });
  await check('journey', 'the page of a source lists the notes on its passages, and a new name survives the turn of the tablet', async () => {
    await setUp('phone', 'zh'); await at({ name: 'source', sourceId: 's-ch5' });
    ensure(await E(() => document.querySelector('#appbody .listing [data-ref="n:n-slope"]')), 'the note on p4 is missing');
    await at({ name: 'note', noteId: 'n-tax' }); await click('rename'); await page.fill('#rn-title', '写到一半'); await page.click('[data-dev="tablet"]'); await rested();
    equal(await E(() => (document.querySelector('#rn-title') || {}).value), '写到一半', 'the name in the form');
  });
  await check('journey', 'a check without help: the card page and “About this card” give no source and no link away', async () => {
    await setUp('tablet', 'en'); await at({ name: 'library', tab: 'cards' }, (S) => { S.data.cards[1].note = 'See [[g:g1]].'; S.data.notes[0].text += ' [[c:c2]]'; });
    await click('item', '[data-ref="c:c2"]');
    const given = () => E(() => [...document.querySelectorAll('.detailpane :is(.lk, .lks, [data-act="open-anchor"], [data-act="graph"])')].length);
    equal(await given(), 0, 'links and sources before the check');
    await click('open-card', '[data-card="c2"]'); await click('rv-about');
    equal(await E(() => document.querySelectorAll('#overlay .lk').length), 0, 'links in “About this card”'); await page.key('Escape');
    await page.fill('#appbody .rvw', await E(() => SAMPLES.c2.en.check[1])); await click('rv-submit'); await rested();
    await click('rv-about'); ensure(await E(() => document.querySelector('#overlay .lk[data-ref="g:g1"]')), 'the link in the note is still hidden after the answer');
    await page.key('Escape'); await click('back'); await rested(); ensure(await given() > 3, 'sources and links are still hidden after the answer');
    // Opened in the middle of an ordinary answer, a link counts as help.
    await at({ name: 'card', cardId: 'c3', from: 'library' }); await click('rv-about'); await click('open-link'); await rested();
    equal(await E(() => [S.route.name, S.data.review.c3.helped]), ['note', true], 'the answer is practice now');
  });
};
