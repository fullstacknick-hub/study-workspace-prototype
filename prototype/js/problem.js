/*
 * A problem the student cannot solve: they paste or type it, and the page finds what in their material
 * belongs to it: the passages, the cards they have, the terms it names. It never solves the problem. The
 * problem can become a card on one of the passages, marked “confused”, so it comes back on Today.
 *
 * The text is a draft like the words of a form (S.data.drafts.problem), so leaving the page loses nothing.
 * When it has become a card, the draft ends and the page shows the card's text (route.made).
 */
(function () {
  const K = Screens.kit, st = () => window.S, D = () => window.S.data;
  const { esc } = UI;
  const draft = () => ((D().drafts.problem || {}).now || {}).problem;
  const text = () => draft() ?? ((K.CARD(st().route.made) || {}).text || '');

  // The passages, then the cards that match the problem or stand on one of these passages.
  function found() {
    const q = text(), all = Finder.find(D(), q, { lang: I18n.lang }), passages = Finder.closest(D(), q, { lang: I18n.lang, limit: 3 }), ids = passages.map((h) => h.id);
    const near = D().cards.filter((c) => ids.includes(c.anchors[0]) && !all.cards.some((h) => h.id === c.id)).map((c) => ({ id: c.id, rec: c, field: 'text' }));
    return { all, passages, cards: [...all.cards, ...near].slice(0, 4), terms: Finder.named(D(), q).map((g) => ({ id: g.id, rec: g, field: 'term' })) };
  }
  function results() {
    if (!text().trim()) return '';
    const { all, passages, cards, terms } = found(), same = Ask.cardOf(text()), others = cards.filter((h) => !same || h.id !== same.id);
    const none = !passages.length && !others.length && !terms.length;
    const make = `<div class="noted fact"><div class="note"></div><div><div class="exits"><button class="btn filled" data-act="problem-card"${passages.length ? '' : ' aria-disabled="true"'}>${t('prob.make')}</button></div><p>${t(passages.length ? 'prob.then' : 'prob.needs')}</p></div></div>`;
    if (none && !same) return `<div class="noted fnone"><div class="note">${Ask.searched(all.searched)}</div><div><p>${t('prob.none')}</p><div class="exits">${Ask.add()}</div></div></div>`;
    return `${same ? Ask.openCard(same) : ''}${Ask.part('passages', passages, all.marks)}${same ? '' : make}${Ask.part('cards', others, all.marks)}${Ask.part('terms', terms, all.marks)}`;
  }
  const view = () => Ask.screen('problem', st().route.made ? `<button class="word" data-act="problem-next">${t('prob.next')}</button>` : '', `${Ask.head('', t('prob.title'), `<p class="t-bl">${t('prob.what')}</p>`)}
    <div class="noted"><div class="note"></div><div class="form"><div class="tf"><label for="problem">${t('prob.label')}</label><textarea id="problem" rows="4" style="--rows:4" data-input="problem"${Ask.lang(text())}>${esc(text())}</textarea></div></div></div>
    <div id="prob-found">${results()}</div>`);

  let finding = 0;
  const redraw = () => { clearTimeout(finding); const el = document.getElementById('prob-found'); if (el) el.innerHTML = results(); };
  const later = () => { clearTimeout(finding); finding = setTimeout(redraw, 250); };
  function write(value) {
    const { route } = st();
    if (value === text()) return;
    if (value) D().drafts.problem = { now: { problem: value }, was: {} }; else delete D().drafts.problem;
    delete route.made;
    App.persistSoon(); later();
  }
  const input = { problem(el, S, ev) { if (ev.isComposing) App.persistSoon(); else write(el.value); } };
  document.getElementById('screen').addEventListener('compositionend', (ev) => { if (ev.target.id === 'problem') write(ev.target.value); });
  const act = {
    'problem-card'(el) { if (el.getAttribute('aria-disabled')) { App.snack('prob.needs'); return; } Ask.choose(found().passages, 'problem'); },
    'problem-next'() { delete st().route.made; delete D().drafts.problem; App.focusAfter('#problem'); App.render(); },
  };
  window.Problem = { text, made(card) { delete D().drafts.problem; st().route.made = card.id; } };
  Screens.add({ routes: { problem: { view, dest: 'library', up: () => ({ name: 'library' }), bare: 'phone' } }, act, input });
})();
