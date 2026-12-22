/*
 * Back to the source after a miss: the passages a card stands on, with the question beside them.
 *
 * A failed check, "I don't know", an explanation with points missing, a missed follow-up, a wrong practice
 * answer and an answer the student finds unclear (“Not clear yet”) all end in the same offer. It opens the
 * reader with a task on its route:
 *   task { cardId, from, anchors, at, record, back, quiz?, pick?, high? }
 *     from     the kind of question: check, teach, free, follow or practice
 *     anchors  the passages in the order of their numbers; at: the one that is open
 *     record   the id of the line in S.data.sessions; back: the route to return to after a reload
 *     quiz     the practice question and the option that was picked; high: the phone's sheet is expanded
 * The task is on the route, so a reload or a turned tablet keeps it. Another source of the same task takes
 * the place of the open one; the history stays as it is.
 *
 * Tablets show the source and the question in two columns (split.css), phones the question in a sheet
 * that is part of the page: a result for selected text opens over it, and it is still there afterwards.
 *
 * Reading the source is help of the second level (Pointer). It opens no further level, and the answer given
 * afterwards is practice. Loaded after review.js, which owns the question and its answer.
 */
(function () {
  const K = window.Screens.kit;
  const { esc, words, aiTag } = UI;
  const { CARD, P, TODAY, anchorLabel } = K;
  const st = () => window.S;
  const loc = (text) => K.en(Content.local(text));
  const quizOf = (id) => st().data.practice.find((x) => x.id === id);
  const place = (id) => (P(id) ? `<span>${esc(anchorLabel(id))}</span><span>${t('anchor.para', { n: P(id).anchor.para })}</span>` : '');

  // ---------- the numbered sources: the same numbers on the result page, in the list and beside the source ----------
  const opens = (card, id, quiz) => `data-act="src-open" data-card="${card.id}" data-p="${esc(id)}"${quiz ? ` data-quiz="${quiz}"` : ''}`;
  const chip = (card, sources, id, cur) => {
    const n = sources.indexOf(id) + 1;
    return n ? `<button class="src" ${opens(card, id)}${cur === id ? ' aria-current="true"' : ''} aria-label="${esc(t('anchor.sourceAt', { n, anchor: anchorLabel(id) }))}">${n}</button>` : UI.src(sources.length + 1, id);
  };
  const rows = (card, sources, { quiz, cur } = {}) => `<ul class="list srcrows">${sources.map((id, i) => `<li><button class="li" ${opens(card, id, quiz)}${cur === id ? ' aria-current="true"' : ''}>
      <span class="src" aria-hidden="true">${i + 1}</span><span class="facts">${place(id)}</span></button></li>`).join('')}</ul>`;
  // Nothing to go back to, nothing offered: the passages of the card were deleted or have no text.
  const offer = (card, sources, quiz) => (!sources.length ? '' : `<div class="srcoffer"><button class="btn filled" ${opens(card, sources[0], quiz)}>${t('src.back')}</button>
      ${sources.length > 1 ? rows(card, sources, { quiz }) : `<p class="facts">${place(sources[0])}</p>`}</div>`);

  // ---------- the open source ----------
  const now = () => { const { task } = st().route; return task && task.anchors[task.at]; };
  const here = (id) => now() === id;
  // Ink, not a highlighter: the colours belong to the student. The rule at the side says it without colour.
  const mark = (id, html) => `<div class="srcnow" role="group" tabindex="-1" aria-label="${esc(t('src.here', { anchor: anchorLabel(id) }))}">${html}</div>`;

  // The question, the student's answer, what was missed and the numbered sources.
  function parts(task) {
    const card = CARD(task.cardId), r = st().data.review[task.cardId] || {}, item = task.quiz && quizOf(task.quiz), miss = card && !item && Review.missOf(card);
    if (!card) return { title: t('card.title'), body: '' };
    const own = item ? `<p class="rvtext">${loc(item.options[task.pick])}</p>` : !miss || r.forgot ? '' : task.from === 'follow' ? (r.fu ? `<p class="rvtext"${K.enAttr(r.fu)}>${esc(r.fu)}</p>` : '')
      : r.result ? Review.marked(r.text, r.result) : `<p class="rvtext"${K.enAttr(r.text)}>${esc(r.text)}</p>`;
    const gap = item ? t('src.quizMiss') : !miss ? '' : task.from === 'follow' ? t('tb.fuMiss') : r.result ? Review.missed(miss) : '';
    return {
      title: item ? loc(item.q) : Review.questionOf(card, r),
      body: `${own ? `<h3 class="rvs">${t('src.yours')}</h3>${own}` : ''}
        ${gap ? `<h3 class="rvs">${gap}</h3>${miss ? Review.points(card, r, miss, (id) => chip(card, task.anchors, id, now()), true) : ''}` : ''}
        <h3 class="rvs">${t('ask.sources')}</h3>${rows(card, task.anchors, { cur: now() })}
        ${gap ? `<div class="rvai">${aiTag(item ? 'role.question' : 'role.check', false, item ? item.anchors : card.anchors)}</div>` : ''}`,
    };
  }
  // The reader's page while a task is open. col: the text.
  function page(col) {
    const { task } = st().route, { title, body } = parts(task), answer = `<button class="btn filled" data-act="src-answer">${t('src.answer')}</button>`;
    const label = `aria-label="${t('src.label')}"`, card = CARD(task.cardId);
    if (!K.compact()) return `<div class="split srcsplit"><div class="reader">${col}</div><section class="srcask" ${label}><div class="scroll" data-keep-scroll="task:${task.cardId}"><h2 class="srcq">${words(title)}</h2>${body}</div>
        <footer class="srcfoot">${answer}</footer></section></div>`;
    return `<div class="reader">${col}<section class="tasksheet${task.high ? ' high' : ''}" ${label}>
        <div class="srchead"><h2 class="srcq">${words(title)}</h2><button class="word" data-act="src-size" aria-expanded="${!!task.high}">${t(task.high ? 'sheet.shrink' : 'sheet.expand')}</button></div>
        ${task.high ? `<div class="srcmore" data-keep-scroll="task:${task.cardId}" data-mk="srcmore" data-m="level">${body}</div>` : ''}
        <div class="srcfoot"><span class="srcnums">${card && task.anchors.length > 1 ? task.anchors.map((id) => chip(card, task.anchors, id, now())).join('') : ''}</span>${answer}</div></section></div>`;
  }

  // ---------- how long it was open ----------
  // Every stretch with the task open and the app in view is added to its record: at each render, and when the
  // app is closed, reloaded or put in the background, which saves it at once.
  let timing = null;
  const lineOf = (id) => st().data.sessions.find((s) => s.id === id);
  function stop() {
    const line = timing && lineOf(timing.id);
    if (line) line.ms += Date.now() - timing.at;
    timing = null;
    return !!line;
  }
  function after({ task }) { stop(); if (task && !document.hidden) timing = { id: task.record, at: Date.now() }; }
  const leave = () => { if (stop()) App.persist(); };
  window.addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); else after(st().route); });

  // ---------- actions ----------
  function show(task, at) {
    const p = P(task.anchors[at]), line = lineOf(task.record);
    if (line && !line.passages.includes(p.id)) line.passages.push(p.id);
    K.announce(t('anchor.opened', { n: at + 1, anchor: anchorLabel(p.id) }));
    App.log('return-source', { card: task.cardId, passage: p.id, from: task.from });
    return { sourceId: p.sourceId, flash: p.id, task: Object.assign(task, { at }) };
  }
  const act = {
    // On a page of the card it opens the source, beside an open source it changes to another one.
    'src-open'(el) {
      const S = st(), { card: id, p, quiz } = el.dataset;
      if (S.route.task) { S.ui.result = null; S.route = { name: 'reader', ...show(S.route.task, S.route.task.anchors.indexOf(p)) }; App.render(); return; }
      const item = quiz && quizOf(quiz), miss = Review.missOf(CARD(id));
      if (!item && !miss) return;
      const anchors = item ? Domain.sourceOrder({}, item.anchors, Review.hasText) : miss.sources, from = item ? 'practice' : miss.from;
      const record = Store.newId('s');
      S.data.sessions.push({ id: record, card: id, event: 'help', level: Domain.LADDER[1].name, via: 'source', from, passages: [], ms: 0, t: Date.now(), date: TODAY(), by: S.user.id });
      const task = { cardId: id, from, anchors, record, back: { ...S.route }, ...(item && { quiz, pick: S.ui.answer[item.id] }) };
      Review.helped(CARD(id), true);
      App.focusAfter('.srcnow');
      App.go('reader', show(task, anchors.indexOf(p)));
    },
    // Back to the question that was missed, with what was written. The answer now is practice.
    'src-answer'() {
      const { cardId, quiz, from } = st().route.task, card = CARD(cardId);
      if (quiz || !card) { App.back(); if (card) K.openResult({ kind: 'quiz', cardId, helped: true }); return; }
      Review.reopen(card);
      App.focusAfter(from === 'follow' ? '#rv-fu' : '#rv-text');
      App.back();
      const field = document.activeElement;
      if (field.matches('.rvw')) field.setSelectionRange(field.value.length, field.value.length);
      K.announce(t('rv.helped'));
    },
    // The sheet's two heights. When it grows, the passage the student was looking at moves up with it.
    'src-size'() {
      const S = st(), { task } = S.route, root = S.root, box = (sel) => { const el = root.querySelector(sel); return el && UI.box(el, root); };
      const passage = box('.srcnow'), text = box('#rs'), sheet = box('.tasksheet');
      task.high = !task.high;
      if (task.high && passage && passage.b > text.y && passage.y < sheet.y) S.ui.scrollToPid = now();
      App.render();
    },
    // Escape: the sheet first, then the page, back to the result.
    'src-close'() { if (st().route.task.high && K.compact()) act['src-size'](); else App.back(); },
  };

  // ---------- Progress ----------
  // Which cards sent the student back to their source in the last seven days.
  function progress() {
    const S = st(), from = Domain.addDays(TODAY(), -6), count = new Map();
    S.data.sessions.filter((s) => s.via === 'source' && s.date >= from && s.date <= TODAY() && CARD(s.card)).forEach((s) => count.set(s.card, (count.get(s.card) || 0) + 1));
    return count.size ? K.group(t('src.progress'), t('lib.countCards', { n: count.size }), `<ul>${[...count].map(([id, n]) => K.cardRow(CARD(id), [t('src.times', { n })])).join('')}</ul>`) : '';
  }

  Screens.add({ act, after });
  window.ReturnSource = { offer, chip, here, mark, page, progress };
})();
