/*
 * What the student looks for in their own material (the search itself is finder.js):
 *   Library's search   finds while they type; each result opens its exact place
 *   Ask                the question, and the passages that have its words. No answer is made up: the one AI
 *                      answer of the sample stands under its own question only (Finder.prepared)
 *   a draft sentence   other passages for it; the student attaches one or none, and it says who did
 * A found passage is its text in the column, with the words in bold, and in the margin its number, title and
 * page. The colours of the highlighter are the student's, so nothing here is marked with one.
 * problem.js draws with the same parts (window.Ask). Loaded after screens.js, link-pages.js and review.js.
 */
(function () {
  const K = Screens.kit;
  const { esc, src, words, mastery, aiTag, fmtDate } = UI;
  const { P, SRC, CARD, en, anchorLabel } = K;
  const st = () => window.S, D = () => window.S.data;
  const lang = (text) => (text ? K.enAttr(text) : ''); // of what stands in a field
  const where = () => ({ course: st().route.course || '', lang: I18n.lang });
  const claimOf = (el) => D().projects[0].draft.find((x) => x.id === el.dataset.d).claims[Number(el.dataset.i)];

  // ---------- one result ----------
  // A part of a text with the words that were looked for in bold. Three dots stand only where a sentence is cut.
  function bold(text, marks, from = 0, to = text.length) {
    let at = from, h = '';
    marks.filter(([a, b]) => a >= from && b <= to).forEach(([a, b]) => { h += esc(text.slice(at, a)) + `<b>${esc(text.slice(a, b))}</b>`; at = b; });
    const whole = (end) => end === 0 || /[.!?。！？][”’"')）]?\s*$/.test(text.slice(0, end));
    return `<span${K.enAttr(text)}>${whole(from) ? '' : '…'}${h}${esc(text.slice(at, to))}${to === text.length || whole(to) ? '' : '…'}</span>`;
  }
  const quoted = (h) => `${h.heading ? `<span class="fh">${bold(h.heading.text, h.heading.marks)}</span>` : ''}<span class="rvpass"${K.enAttr(h.text)}>${bold(h.text, h.marks, h.from, h.to)}</span>`;
  // Whose words they are, where it is the translation that has them.
  const translator = (h) => (!h.translated ? '' : h.rec.kind === 'pasted' ? `<span class="tag edited">${t('reader.ownTr')}</span>` : aiTag('ai.translation', !!h.rec.zhEdited, [h.id]));
  // more: buttons under the text.
  const passage = (h, n, more = '') => `<li class="noted"><div class="note">${n ? src(n, h.id) : ''}<span>${en(anchorLabel(h.id))}</span>${translator(h)}</div><div><button class="row" data-act="open-anchor" data-p="${esc(h.id)}">${quoted(h)}</button>${more}</div></li>`;
  const item = (note, act, body) => `<li class="noted"><div class="note">${note}</div><button class="row" ${act}>${body}</button></li>`;
  const link = (key) => `data-act="open-link" data-ref="${key}"`;
  const course = (id) => (id ? `<span>${esc(K.courseShort(id))}</span>` : '');
  const def = (h) => `<span class="def">${bold(h.text, h.marks, h.from, h.to)}</span>`;
  const ROW = {
    passages: (h) => passage(h),
    // A card whose check is open gives nothing away: only its question shows (review.js).
    cards(h, marks) {
      const c = h.rec, text = Content.of(c, 'text') || '', head = h.field === 'title' ? h.text : text;
      const below = h.field === 'title' ? `<span class="def">${bold(text, marks(text))}</span>` : h.field === 'text' || Review.closed(c) ? '' : def(h);
      return item(mastery(c.state) + course(c.courseId), link('c:' + c.id), `<span class="head">${bold(head, marks(head))}</span>${below}`);
    },
    terms(h, marks) {
      const g = h.rec;
      return item(course(g.courseId), link('g:' + g.id), `<span class="twin"><span class="head">${bold(g.term, marks(g.term))}</span><span class="head">${bold(g.translation, marks(g.translation))}</span></span>${h.field === 'definition' ? def(h) : `<span class="def">${en(Content.local(g.definition))}</span>`}`);
    },
    notes(h, marks) {
      const name = Links.titleOf(D(), { type: 'note', id: h.id });
      return item((h.rec.date ? `<span>${fmtDate(h.rec.date)}</span>` : '') + course(Links.courseOf(D(), { type: 'note', id: h.id })), link('n:' + h.id), `<span class="head">${bold(name, marks(name))}</span>${h.field === 'text' ? def(h) : ''}`);
    },
    sources: (h) => item(`<span>${K.srcDetail(h.rec)}</span>${course(h.rec.courseId)}`, `data-act="open-source" data-src="${h.id}"`, `<span class="head">${bold(h.text, h.marks)}</span>`),
  };
  const HEAD = { passages: ['find.passages', 'find.countPassages'], cards: ['lib.cards', 'lib.countCards'], terms: ['lib.glossary', 'lib.countTerms'], notes: ['graph.notes', 'lib.countNotes'], sources: ['lib.sources', 'lib.countSources'] };
  // A list under its name with its number. The first few show, the rest on request.
  function part(kind, list, marks, { few = list.length, act = 'find-all' } = {}) {
    if (!list.length) return '';
    const [name, count] = HEAD[kind], some = list.slice(0, few);
    return `<section class="fpart" id="f-${kind}" tabindex="-1"><h2 class="sect">${t(name)}<span>${t(count, { n: list.length })}</span></h2><ul>${some.map((h) => ROW[kind](h, marks)).join('')}</ul>
      ${some.length < list.length ? `<button class="btn text" data-act="${act}" data-kind="${kind}">${t('find.all', { n: list.length })}</button>` : ''}</section>`;
  }
  const page = (body) => `<div class="finds">${body}</div>`;
  const searched = (n) => `<span>${t('find.searched', { n })}</span>`;
  const add = () => `<button class="btn outlined" data-act="capture">${t('find.add')}</button>`;

  // ---------- Library ----------
  const FEW = 4;
  function results() {
    const { route } = st(), q = route.q.trim(), found = Finder.find(D(), q, { ...where(), typing: true }), all = route.all || [];
    if (!found.total) {
      return page(`<div class="noted fnone"><div class="note">${searched(found.searched)}</div><div><p>${t('find.none', { q: UI.quote(en(q)) })}</p>
        <div class="exits">${route.course ? `<button class="btn outlined" data-act="lib-course" data-v="">${t('find.everywhere')}</button>` : add()}</div></div></div>`);
    }
    return page(Object.keys(HEAD).map((k) => part(k, found[k], found.marks, { few: all.includes(k) ? Infinity : FEW })).join(''));
  }
  // Only what is under the field is drawn again, so the field keeps its focus, its caret and an open
  // keyboard. Nothing happens while an input method puts a word together.
  let finding = 0;
  function redraw() {
    clearTimeout(finding);
    const under = document.getElementById('lib-under'), field = document.getElementById('lib-q');
    if (!under) return;
    field.form.querySelector('[data-act="lib-clear"]').hidden = !field.value;
    under.innerHTML = K.libraryUnder();
    const n = under.querySelectorAll('.finds li').length;
    if (field.value.trim()) K.announce(n ? t('find.said', { n }) : t('find.none', { q: UI.quote(field.value.trim()) }));
  }
  function typed(value) {
    const { route } = st();
    if ((route.q || '') === value) return;
    route.q = value; delete route.all;
    App.persistSoon();
    clearTimeout(finding); finding = setTimeout(redraw, 140);
  }

  // ---------- Ask ----------
  // A card of the student's own question. What the app has prepared for the passage was made for other
  // questions, so nothing of it is used: they compare their answer with the passage. confused: it comes
  // today, and each day until they can explain it.
  function makeCard(pid, text, confused) {
    const day = K.TODAY(), base = { id: Store.newId('c'), courseId: SRC(P(pid).sourceId).courseId, type: 'question', text, written: ['text'], note: '', anchors: [pid], state: 'new', origin: 'student', edited: false, due: Plan.firstDay(D(), day), ladderKey: null, history: [] };
    const card = confused ? Domain.transition(base, { type: 'mark-confused' }, day).card
      : { ...base, history: [{ date: day, from: 'new', to: 'new', event: 'save', reason: 'Saved by you from a result, with its source anchors.', why: { key: 'saved', p: {} } }] };
    D().cards.push(card);
    App.log('card-created', { card: card.id, passage: pid, from: st().route.name });
    if (confused) App.log('mark-confused', { passage: pid, card: card.id });
    return card;
  }
  // The card that asks the same already, so it is not made twice.
  const cardOf = (text) => { const own = Finder.bare(text); return own && D().cards.find((c) => [c.text, !(c.written || []).includes('text') && Content.ZH[c.text]].some((x) => x && Finder.bare(x) === own)); };
  const openCard = (c) => `<div class="noted fact"><div class="note">${mastery(c.state)}</div><div><p>${t('find.hasCard')}</p>
    <div class="exits"><button class="btn filled" data-act="open-card" data-card="${c.id}" data-from="library">${t('find.openCard')}</button></div></div></div>`;

  const cite = (id, found) => { const p = P(id), text = K.textOf(p), marks = found.marks(text), head = p.heading && found.marks(p.heading); return { id, rec: p, text, marks, ...Finder.excerpt(text, marks), heading: head && head.length ? { text: p.heading, marks: head } : null }; };
  // The passages of a question, in the order of their numbers.
  function asked() {
    const { route } = st(), q = route.q.trim(), found = Finder.find(D(), q, where()), ready = Finder.prepared(D(), q, where()), ids = ready && !ready.held ? ready.ids : [];
    return { q, found, ready, cited: ids.length, list: [...ids.map((id) => cite(id, found)), ...Finder.closest(D(), q, { ...where(), not: ids, limit: Math.max(0, 5 - ids.length) })] };
  }
  const courses = () => K.choice(t('ask.scope'), 'ask-course', [['', t('ask.allCourses')], ...D().courses.map((c) => [c.id, esc(K.courseShort(c.id))])], st().route.course || '');
  const head = (note, title, more = '') => `<div class="noted fhead"><div class="note">${note}</div><div><h1 class="title" tabindex="-1">${title}</h1>${more}</div></div>`;
  // The action stands beside the title; on a phone, which has no words of its own on the first line, up there.
  const screen = (key, action, body) => K.shell(`<header class="phead">${K.bar(K.backBtn() + (K.compact() ? action : ''))}</header><div class="scroll" data-keep-scroll="${key}">${page(action && !K.compact() ? body.replace(/<h1[\s\S]*?<\/h1>/, (h) => `<div class="ttl withact">${h}${action}</div>`) : body)}</div>`);

  // What the app cannot do yet keeps its place and says why.
  const general = () => `<section class="fpart noted"><div class="note"></div><button class="setrow" data-act="general"><span class="body"><span class="t-bl">${t('ask.general')}</span></span><span class="tag na">${t('acc.na')}</span></button></section>`;

  // Nothing asked yet, or the question is being changed.
  function askForm() {
    const { route } = st(), sample = D().ai.ask && Content.local(D().ai.ask.q), ready = !route.q && sample && Finder.prepared(D(), sample, where());
    return screen('ask', '', `${head('', t('ask.title'), courses())}
      <div class="noted"><div class="note"></div><form class="form" data-submit="ask-go"><div class="${K.tfCls('ask-q')}"><label for="ask-q">${t('ask.yours')}</label><textarea id="ask-q" class="grow1" rows="1" enterkeyhint="send" data-input="ask-q"${lang(route.typed ?? route.q)} ${K.tfAria('ask-q')}>${esc(route.typed ?? route.q ?? '')}</textarea>${K.tfSup('ask-q')}</div>
        <div class="exits"><button class="btn filled" data-act="ask-go" type="button">${t('lib.ask')}</button>${route.q ? `<button class="btn text" data-act="ask-cancel" type="button">${t('common.cancel')}</button>` : ''}</div></form></div>
      ${ready && !ready.held ? `<section class="fpart"><h2 class="sect">${t('ask.hasAnswer')}</h2><ul>${item('', 'data-act="ask-sample"', `<span class="head">${words(en(sample))}</span>`)}</ul></section>` : ''}${general()}`);
  }
  function askPage() {
    const { route } = st();
    if (!(route.q || '').trim() || route.typed !== undefined) return askForm();
    const { q, found, ready, cited, list } = asked(), card = cardOf(q), a = cited && ready.answer;
    const top = head(searched(found.searched), words(en(q)), courses()), rows = (some, from) => `<ul>${some.map((h, i) => passage(h, from + i)).join('')}</ul>`;
    const held = ready && ready.held ? `<p>${t('ask.held')}</p>` : '';
    let body;
    if (!list.length) {
      body = `<div class="noted fnone"><div class="note"></div><div><p>${t('ask.none')}</p><div class="exits">${route.course ? `<button class="btn outlined" data-act="ask-course" data-v="">${t('find.everywhere')}</button>` : add()}</div></div></div>`;
    } else {
      const say = a ? `<div class="noted fans aibox"><div class="note">${aiTag('role.answer', false, ready.ids)}</div><div>${a.map((x) => `<p class="t-bl">${K.cited(Content.local(x.text), x.anchors.map((id) => src(ready.ids.indexOf(id) + 1, id)).join(''))}</p>`).join('')}</div></div>`
        : `<div class="noted fsay"><div class="note"></div><div>${held || `<p>${t('ask.noAnswer')}</p>`}</div></div>`;
      const own = card ? openCard(card) : `<div class="noted fact"><div class="note"></div><div class="exits"><button class="btn filled" data-act="ask-card">${t('exit.save')}</button><button class="btn outlined" data-act="ask-still">${t('action.stillDontGet')}</button></div></div>`;
      body = `${say}${a ? `<section class="fpart"><h2 class="sect">${t('ask.sources')}</h2>${rows(list.slice(0, cited), 1)}</section>` : rows(list, 1)}${own}
        ${a && list.length > cited ? `<section class="fpart"><h2 class="sect">${t('ask.more')}</h2>${rows(list.slice(cited), cited + 1)}</section>` : ''}`;
    }
    return screen('ask', `<button class="word" data-act="ask-edit">${t('ask.edit')}</button>`, top + body);
  }

  // Which passage goes on the card. With one there is nothing to choose.
  function choose(list, use) {
    if (list.length === 1) { finish(list[0].id, use); return; }
    K.openResult({ kind: 'card-passage', ids: list.map((h) => h.id), use });
  }
  const chooser = (r) => `<div class="result"><h3>${t('find.which')}</h3><ul class="list srcrows">${r.ids.filter(P).map((id) => `<li><button class="li" data-act="card-passage" data-p="${esc(id)}"><span class="src" aria-hidden="true">${r.ids.indexOf(id) + 1}</span><span class="body"><span class="sp">${en(anchorLabel(id))}</span><span class="sp">${en(K.snippet(id))}</span></span></button></li>`).join('')}</ul></div>`;
  function finish(pid, use) {
    K.closeResult();
    const confused = use !== 'save', text = use === 'problem' ? Problem.text().trim() : st().route.q.trim(), card = makeCard(pid, text, confused);
    if (use === 'problem') Problem.made(card);
    App.focusAfter(`[data-act="open-card"][data-card="${card.id}"]`);
    App.render();
    App.snack(confused ? 'find.onToday' : K.savedCard());
  }

  // ---------- a sentence of the draft ----------
  // The passages that share its words. Whether one of them supports it is for the student to say.
  function claimSheet(r) {
    const cl = D().projects[0].draft.find((x) => x.id === r.d).claims[r.i], list = Finder.closest(D(), cl.text, { lang: I18n.lang, not: cl.evidence });
    const attach = (h) => `<div class="exits"><button class="btn outlined" data-act="claim-attach" data-d="${r.d}" data-i="${r.i}" data-p="${esc(h.id)}">${t('claim.attach')}</button></div>`;
    return `<div class="result"><h3>${t('claim.others')}</h3><p class="t-tl">${en(cl.text)}</p>
      <p>${t(list.length ? 'claim.judge' : 'claim.noOthers')}</p>${list.length ? page(`<ul>${list.map((h) => passage(h, 0, attach(h))).join('')}</ul>`) : ''}</div>`;
  }
  // The same for an open question of the board: the group settles it with a passage that the student chooses.
  const questionOf = (id) => D().projects[0].questions.find((q) => q.id === id);
  function questionSheet(r) {
    // A page or slide that the question names comes first: “slide 21”, “第 21 页”.
    const q = questionOf(r.q), text = q.claim || Content.local(q.text), at = q.text && text.match(/\b(?:slide|page|p\.)\s*(\d+)|第\s*(\d+)\s*[页张]/i), named = at ? D().passages.filter((p) => p.anchor && p.anchor.page === Number(at[1] || at[2])) : [];
    const found = Finder.find(D(), text, { lang: I18n.lang }), ids = named.map((p) => p.id), list = [...ids.map((id) => cite(id, found)), ...Finder.closest(D(), text, { lang: I18n.lang, not: ids })];
    return `<div class="result"><h3>${t('claim.forQuestion')}</h3><p class="t-tl">${en(text)}</p>
      <p>${t(list.length ? 'claim.judgeQuestion' : 'claim.noneQuestion')}</p>${list.length ? page(`<ul>${list.map((h) => passage(h, 0, `<div class="exits"><button class="btn outlined" data-act="resolve-with" data-q="${q.id}" data-p="${esc(h.id)}">${t('claim.attach')}</button></div>`)).join('')}</ul>`) : `<div class="exits">${add()}</div>`}</div>`;
  }
  // Which of the numbers under a sentence the student put there.
  const byStudent = (cl) => { const n = (cl.mine || []).map((id) => cl.evidence.indexOf(id) + 1).filter(Boolean); return cl.status === 'attached' || !n.length ? '' : `<span>${t('claim.byYou', { n: n.join(I18n.lang === 'zh' ? '、' : ', ') })}</span>`; };

  // ---------- actions ----------
  const go = () => App.focusAfter('#appbody .title');
  const act = {
    'find-all'(el) { const { route } = st(); route.all = [...(route.all || []), el.dataset.kind]; App.focusAfter('#f-' + el.dataset.kind); App.render(); },
    'lib-clear'() { const f = document.getElementById('lib-q'); f.value = ''; typed(''); redraw(); f.focus(); },
    // From the search with its words, from a reader with its course.
    ask(el) {
      const { route } = st(), s = route.name === 'reader' && SRC(route.sourceId || 's-ch5'), q = route.name === 'library' ? (route.q || '').trim() : '';
      // Enter after a word leaves what was found where it is; only a question is asked.
      if (el.tagName === 'FORM' && q && !/[?？]\s*$/.test(q)) { document.activeElement.blur(); return; }
      App.focusAfter(q ? '#appbody .title' : '#ask-q');
      App.go('ask', { q: q || undefined, course: (s ? s.courseId : route.course) || undefined });
    },
    'ask-go'() {
      const { route } = st(), q = document.getElementById('ask-q').value.trim();
      if (!q) { K.fieldFail('ask-q', 'err.askEmpty'); return; }
      route.q = q; delete route.typed; go(); App.render();
    },
    'ask-sample'() { const { route } = st(); route.q = Content.local(D().ai.ask.q); delete route.typed; go(); App.render(); },
    'ask-edit'() { const { route } = st(); route.typed = route.q; App.focusAfter('#ask-q'); App.render(); },
    'ask-cancel'() { delete st().route.typed; go(); App.render(); },
    'ask-course'(el) { st().route.course = el.dataset.v || undefined; App.render(); },
    'ask-card'() { choose(asked().list, 'save'); },
    'ask-still'() { choose(asked().list, 'still'); },
    'card-passage'(el) { finish(el.dataset.p, st().ui.result.use); },

    'claim-search'(el) { K.openResult({ kind: 'claim-sources', d: el.dataset.d, i: Number(el.dataset.i) }); },
    'claim-attach'(el) {
      const cl = claimOf(el), id = el.dataset.p;
      cl.evidence = [...cl.evidence, id]; cl.mine = [...(cl.mine || []), id];
      if (cl.status === 'none') cl.status = 'attached';
      K.closeResult(); App.render(); App.snack('claim.done', { anchor: anchorLabel(id) });
    },
    resolve(el) { K.openResult({ kind: 'question-sources', q: el.dataset.q }); },
    'resolve-with'(el) {
      const q = questionOf(el.dataset.q), id = el.dataset.p;
      q.status = 'resolved'; q.evidence = [id];
      K.closeResult(); App.render(); App.snack('snack.resolved', { anchor: anchorLabel(id) });
    },
    general() { App.snack('ask.generalNa'); },
    'claim-detach'(el) {
      const cl = claimOf(el);
      cl.evidence = cl.evidence.filter((id) => !cl.mine.includes(id)); cl.mine = [];
      if (cl.status === 'attached') cl.status = 'none';
      App.focusAfter('#needs-evidence'); App.render();
    },
  };
  const input = {
    'lib-q'(el, S, ev) { if (!ev.isComposing) typed(el.value); },
    'ask-q'(el) { K.clearErr(el); st().route.typed = el.value; App.persistSoon(); },
  };
  const root = document.getElementById('screen');
  root.addEventListener('compositionend', (ev) => { if (ev.target.id === 'lib-q') typed(ev.target.value); });
  // Enter asks, as in every field of one line. Shift and Enter starts a new one.
  root.addEventListener('keydown', (ev) => { if (ev.target.id === 'ask-q' && ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && ev.keyCode !== 229) { ev.preventDefault(); act['ask-go'](); } });

  Screens.add({
    routes: { ask: { view: askPage, dest: 'library', bare: 'phone' } },
    sheets: { 'card-passage': { view: chooser, label: 'find.which', modal: true, tall: true }, 'claim-sources': { view: claimSheet, label: 'claim.others', modal: true, tall: true },
      'question-sources': { view: questionSheet, label: 'claim.forQuestion', modal: true, tall: true } },
    act, input,
  });
  window.Ask = { lang, results, part, screen, head, cardOf, openCard, choose, byStudent, searched, add };
})();
