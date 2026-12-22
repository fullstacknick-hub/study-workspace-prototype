/*
 * Today: the cards of the day, the first one with the button that begins, then the rest; what was reviewed
 * and what it changed; what comes next; the daily reading.
 *
 * plan.js decides which cards, in which order and why. Each row says why in the margin, and its size is its
 * rank in the schedule and nothing else. When the last card is done, the same page is the end of the review:
 * the cards have travelled down to "Reviewed today", each with its new state and its next day, and there is
 * one thing to do next.
 *
 * On wide windows a card opens beside the page, which folds to an index. Loaded after review.js and
 * reading-list.js.
 */
(function () {
  const K = window.Screens.kit;
  const { esc, words, mastery } = UI;
  const { en, CARD, SRC, TODAY, checkOf } = K;
  const st = () => window.S;
  const dayName = (iso) => (iso === Domain.addDays(TODAY(), 1) ? t('today.tomorrow') : I18n.date(iso));
  const reasonText = ({ key, p }) => t('due.' + key, { ...p, ...(p.date && { date: I18n.date(p.date) }) });

  const prompt = (c) => (checkOf(c) && Domain.isCheckDue(c, TODAY()) ? Content.local(checkOf(c).prompt) : Content.of(c, 'text'));
  // key: the row keeps it when it moves from the one list to the other, so it travels there.
  const row = (c, open, cls, note, text) => `<li class="${cls}" data-mk="today:${c.id}" data-m="item"><button class="row noted" data-act="open-card" data-card="${c.id}"${open && open.id === c.id ? ' aria-current="true"' : ''}><span class="note">${note}</span><span class="head">${words(en(text))}</span></button>`;
  const dueRow = (r, open, cls = '') => row(r.card, open, `t${r.tier}${cls}`, `<b>${reasonText(r.reason)}</b>${r.exam ? `<span>${reasonText(r.exam)}</span>` : ''}${mastery(r.card.state, 'todayst:' + r.card.id)}<span>${esc(K.courseShort(r.card.courseId))}</span>`, prompt(r.card)) + (cls ? '' : '</li>');
  // The name of a reviewed card is what it was asked, so a row does not change its words when it is answered.
  const askedText = (c) => { const r = st().data.review[c.id], k = r && r.date === TODAY() && ((r.asked && r.asked.mode) || r.mode) === 'check' && checkOf(c); return k ? Content.local(k.prompt) : Content.of(c, 'text'); };
  // A reviewed card: what the day made of it, and when it is asked again.
  const doneRow = (x, open, same) => `${row(x.card, open, 't3', `${mastery(x.to, 'todayst:' + x.card.id)}${same || !x.next ? '' : `<span>${t('today.again', { date: dayName(x.next) })}</span>`}`, askedText(x.card))}</li>`;

  // The one next step when nothing is left: work that waits in a project, else the book that is open.
  function onward() {
    const S = st(), n = ProjectWork.waitingAll(), ds = S.data.deviceState.tablet, last = [...S.data.sources].sort((a, b) => String(b.lastOpened || '').localeCompare(String(a.lastOpened || '')))[0];
    const src = (ds && SRC(ds.sourceId)) || last;
    if (!S.data.sources.length) return `<button class="btn filled" data-act="capture">${t('today.addFirst')}</button>`;
    if (n && S.data.cards.length) return `<button class="btn filled" data-act="nav" data-to="projects">${t('today.toWork', { n })}</button>`;
    return `<button class="btn filled" data-act="open-source" data-src="${src.id}"${ds && src.id === ds.sourceId ? ` data-page="${ds.page}"` : ''}>${t('today.continue')}</button>`;
  }
  function clear(done) {
    const S = st(), head = !S.data.cards.length ? '' : done.length ? t('today.doneCount', { n: done.length }) : t('today.upToDate');
    return `<div class="clear noted"><span class="note"></span><div><h2 class="head">${words(head || t(S.data.sources.length ? 'today.noCards' : 'today.empty'))}</h2>
      ${head ? '' : `<p>${t(S.data.sources.length ? 'today.emptyCards' : 'today.emptyText')}</p>`}</div></div><div class="start">${onward()}</div>`;
  }
  // The days ahead, with their number of cards, and the way to Progress.
  function ahead() {
    const S = st(), next = Plan.coming(S.data, TODAY());
    if (!S.data.cards.length) return '';
    return `<section class="part ahead"><h2 class="sect">${t('today.next')}</h2><div><p>${next.length ? next.map((x) => t('today.on', { date: dayName(x.date), cards: t('lib.countCards', { n: x.n }) })).join(I18n.lang === 'zh' ? '，' : ', ') : t('today.nothingNext')}</p>
      <div class="exits"><button class="btn text" data-act="go" data-to="progress">${t('nav.progress')}</button></div></div></section>`;
  }

  function list(open) {
    const S = st(), plan = Plan.today(S.data, TODAY()), rows = new Map(plan.map((r) => [r.card.id, r]));
    // The order of this visit stays while it lasts, so nothing moves under the finger.
    // A card that is answered beside the list keeps its row until it is left.
    const over = Plan.changes(S.data, TODAY()).filter((x) => !rows.has(x.card.id)), held = open && K.todayIds().includes(open.id) && over.find((x) => x.card.id === open.id);
    const due = K.todayIds().filter((id) => rows.has(id) || (held && id === open.id)).map((id) => rows.get(id) || held);
    const done = over.filter((x) => x !== held);
    const [lead, ...rest] = due, index = !!open;
    const same = done.length > 1 && done[0].next && done.every((x) => x.next === done[0].next); // one day for all is said once
    const start = `<div class="start"><button class="btn filled" data-act="open-card" data-card="${lead && lead.card.id}" id="start-review">${t(done.length ? 'today.goOn' : 'today.startReview', { n: due.length })}</button></div>`;
    return `<div class="today${index ? ' index' : ''}"><div class="cards">${lead
      ? `<h2 class="vh">${t('today.due')}</h2><ul class="due">${(lead === held ? doneRow(held, open).slice(0, -5) : dueRow(lead, open, ' lead'))}${index ? '' : start}</li>${rest.map((r) => (r === held ? doneRow(r, open) : dueRow(r, open))).join('')}</ul>` : clear(done)}
      ${done.length ? `<section class="part done"><h2 class="sect">${t('today.reviewedToday')}<span>${t('lib.countCards', { n: done.length })}</span>${same ? `<span>${t('today.again', { date: dayName(done[0].next) })}</span>` : ''}</h2><ul>${done.map((x) => doneRow(x, open, same)).join('')}</ul></section>` : ''}
      ${index ? '' : ahead()}</div>${ReadingList.daily(index)}</div>`;
  }

  function view() {
    const S = st(), head = K.masthead(t('nav.today'), I18n.dateLong(TODAY()));
    const card = K.wide() && S.route.cardId && CARD(S.route.cardId), article = K.wide() && ReadingList.item(S.route.articleId);
    if (article) return K.beside(head, 'today', list(article), `[data-article="${article.id}"]`, ReadingList.view(article));
    if (!card) return K.shell(K.page('today', head, list()));
    return K.beside(head, 'today', list(card), `[data-card="${card.id}"]`, Review.view(card, { pane: true }));
  }

  window.Today = { reasonText, dayName };
  Screens.add({ routes: { today: { view, dest: 'today' } } });
})();
