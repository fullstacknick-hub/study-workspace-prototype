/*
 * The card, one thing per page, set like a page of a book:
 *   ask     the question and an empty page to write on
 *   result  the student's own words, with what is right highlighted, then what is missing
 *   follow  one apply-or-why question, once every key point is there
 *   done    the verdict
 * One row of controls at the bottom: a quiet action, the place in the review, one main button.
 * Everything else about a card (state, sources, note, practice question, history) waits behind
 * the "more" button.
 *
 * The learning rules are unchanged and stay in domain.js. Which of them applies follows from the
 * card's state, so the student never picks a mode:
 *   check  a check is due: closed book, no hints (T6-T8)
 *   teach  new, confused or practising: a teach-back (T4, T5); with a hint or a source open it
 *          counts as practice (T3)
 *   free   explained or retained and not due: feedback only, the state stays
 *
 * Loaded after screens.js, which hands over its helpers as Screens.kit. Shows as a screen of
 * its own (route "card") and in Today's detail pane on wide windows.
 */
(function () {
  const K = window.Screens.kit;
  const { esc, ic, aiTag, fmtDate, quote, stateLabel } = UI;
  const { CARD, P, TODAY } = K;
  const st = () => window.S;
  const L = (text) => Content.local(text);
  // Content text, marked lang="en" while it has no Chinese version in the Chinese interface.
  const loc = (text) => K.en(L(text));

  // ---------- the answer ----------
  // Kept in the data for the day, so leaving the card, opening a source or reloading never
  // loses what was written. page: ask | result | follow | done.
  const fresh = () => ({ date: TODAY, page: 'ask', text: '', helped: false, tries: 0 });
  const rec = (id) => {
    const all = (st().data.review = st().data.review || {});
    return all[id] && all[id].date === TODAY ? all[id] : (all[id] = fresh());
  };
  const modeOf = (card) => (Domain.isCheckDue(card, TODAY) ? 'check' : card.state === 'explained' || card.state === 'retained' ? 'free' : 'teach');
  const promptOf = (card, mode) => (mode === 'check' ? (card.check ? L(card.check.prompt) : t('check.prompt', { text: L(card.text) })) : L(card.text));
  // Opening a card again starts a new page. After a miss the student's words stay, to build on.
  function again(id) {
    const r = rec(id);
    st().data.review[id] = Object.assign(fresh(), { text: r.passed ? '' : r.text, tries: r.tries });
  }
  const enter = (id) => { const p = rec(id).page; if (p === 'result' || p === 'done') again(id); };

  // ---------- grading ----------
  // Stand-in for the "grade teach-back" task. The app asks the model about one key point at a
  // time and checks in code that every quoted sentence is really in the student's text.
  // Latin sentences end at . ! ? followed by a space (so "0.4" stays whole); Chinese at 。！？
  // Even entries are sentences, odd entries what stands between them.
  const pieces = (text) => text.split(/((?<=[.!?])\s+|(?<=[。！？])\s*|\n+)/);
  // The answer's language is read from the answer itself: more characters than Latin words.
  const isZh = (s) => (s.match(/[\u3400-\u9fff]/g) || []).length > (s.match(/[A-Za-z]+/g) || []).length;
  const CONTRA = [
    { en: /inelastic[^.]*(greater|more|bigger|above) than (1|one)/i, zh: /缺乏弹性[^。]*大于\s*1/, source: 'When it is less than 1, demand is inelastic.', anchor: 'p2' },
    { en: /slope[^.]*(is|equals|=) (the )?elasticity/i, zh: /斜率[^。]*(就是|等于)弹性/, source: 'Along a straight-line demand curve the slope is constant, but elasticity is not.', anchor: 'p4' },
  ];
  function grade(text, kps) {
    const zh = isZh(text), parts = pieces(text);
    const sents = parts.map((s, i) => [s.toLowerCase(), i]).filter(([s, i]) => i % 2 === 0 && s.trim());
    const has = (s, words) => words.some((w) => s.includes(w));
    const covered = [], missing = [], contradictions = [];
    kps.forEach((k) => {
      const groups = (zh ? k.matchZh || k.match : k.match) || [];
      const one = sents.find(([s]) => groups.every((g) => has(s, g)));
      // A point made over several sentences counts too: each sentence that carries a part of it.
      const at = one ? [one[1]] : groups.map((g) => (sents.find(([s]) => has(s, g)) || [])[1]);
      if (groups.length && at.every((i) => i !== undefined)) covered.push({ text: k.text, at: [...new Set(at)] });
      else missing.push({ text: k.text, anchor: k.anchor, essential: k.essential });
    });
    sents.forEach(([, i]) => CONTRA.forEach((c) => { if (c.en.test(parts[i]) || c.zh.test(parts[i])) contradictions.push({ at: i, source: c.source, anchor: c.anchor }); }));
    return { covered, missing, contradictions };
  }

  // ---------- where this card is in the review ----------
  // A phone review goes through the queue it started with; Today's list on wide windows goes on
  // to the next card still due; a card opened from Library is not part of a review.
  function place(card) {
    const S = st();
    if (S.route.name === 'today') {
      const ids = K.todayIds(), i = ids.indexOf(card.id);
      const due = new Set(Domain.queue(S.data.cards, TODAY).map((c) => c.id));
      const seen = (id) => ['result', 'done'].includes(rec(id).page);
      return { i, total: ids.length, next: [...ids.slice(i + 1), ...ids.slice(0, Math.max(0, i))].find((x) => x !== card.id && due.has(x) && !seen(x)) };
    }
    const ids = S.route.queue || [], i = ids.indexOf(card.id);
    return { i, total: ids.length, next: i >= 0 ? ids[i + 1] : undefined };
  }

  // ---------- parts ----------
  const main = (act, label, attrs = '') => `<button class="btn filled sl primary-action" data-act="${act}" ${attrs}>${label}</button>`;
  const quiet = (act, label, attrs = '') => `<button class="btn text sl" data-act="${act}" ${attrs}>${label}</button>`;
  const onward = (card, pos) => {
    if (pos.next) return main('open-card', t('common.next'), `data-card="${pos.next}" data-replace="1"`);
    if (st().route.name === 'today') return main('rv-end', t('rv.finish'));
    return pos.i >= 0 ? main('nav', t('rv.finish'), 'data-to="today"') : main('back', t('rv.finish'));
  };
  // Source numbers open the passage in a sheet over the page, so the answer stays where it is.
  const chip = (n, pid) => `<button class="src" data-act="rv-passage" data-p="${esc(pid)}" aria-label="${esc(t('anchor.sourceAt', { n, anchor: K.anchorLabel(pid) }))}">${n}</button>`;
  const passageRows = (ids) => `<ul class="list srcrows">${ids.filter(P).map((id, i) => `<li><button class="li src-row sl" data-act="rv-passage" data-p="${esc(id)}">
      <span class="src" aria-hidden="true">${i + 1}</span><span class="body"><span class="sp">${esc(K.anchorLabel(id))}</span></span></button></li>`).join('')}</ul>`;
  const head = (text, cls = '') => `<h1 class="rvh ${cls}" id="rv-h" tabindex="-1">${text}</h1>`;
  const field = (card, key, value) => `<textarea class="rvw" id="rv-${key}" data-input="rv-${key}" data-card="${card.id}" aria-labelledby="rv-h" placeholder="${esc(t('rv.write'))}" spellcheck="false">${esc(value || '')}</textarea>`;
  const enough = (s) => String(s || '').trim().length >= 4;

  // The student's own words, marked the way a reader marks a book. Colour is never the only
  // signal: each mark names its key point to screen readers, and a contradiction is underlined.
  function marked(text, r) {
    return `<p class="rvtext" lang="${isZh(text) ? 'zh' : 'en'}">${pieces(text).map((s, i) => {
      if (i % 2 || !s) return esc(s);
      if (r.contradictions.some((c) => c.at === i)) return `<span class="contra" aria-description="${esc(t('rv.differs'))}">${esc(s)}</span>`;
      const k = r.covered.filter((c) => c.at.includes(i)).map((c) => L(c.text)).join(' ');
      return k ? `<mark class="y" aria-description="${esc(t('rv.covers', { k }))}">${esc(s)}</mark>` : esc(s);
    }).join('')}</p>`;
  }

  // ---------- the pages ----------
  // Each returns the page's body, its quiet action and its main button.
  const PAGES = {
    ask(card, r, mode) {
      const left = mode === 'check' ? quiet('rv-forgot', t('rv.forgot'), `data-card="${card.id}"`) : quiet('rv-hint', t('help.hint'), `data-card="${card.id}"`);
      return { body: head(K.en(promptOf(card, mode))) + field(card, 'text', r.text), left, right: main('rv-submit', t('rv.submit'), `data-card="${card.id}" id="rv-go" ${enough(r.text) ? '' : 'disabled'}`) };
    },
    result(card, r, mode, pos) {
      const g = r.result;
      const retry = quiet('rv-again', t('rv.again'), `data-card="${card.id}"`);
      // No key points to compare with: the student reads the two side by side.
      if (!g) return { body: `${head(t('rv.compare'))}<p class="rvtext">${esc(r.text)}</p>${card.anchors.map(P).filter(Boolean).map((p) => `<blockquote class="rvq" lang="en">${esc(p.text)}</blockquote>`).join('')}`, left: retry, right: onward(card, pos) };
      const nums = [...new Set([...g.contradictions, ...g.missing].map((x) => x.anchor))];
      const c = (x) => chip(nums.indexOf(x.anchor) + 1, x.anchor);
      const total = g.covered.length + g.missing.length;
      const title = !r.text ? t('rv.points') : g.missing.length ? t('rv.score', { n: g.covered.length, total }) : g.contradictions.length ? t('rv.score', { n: total, total }) : t('rv.all');
      const note = r.helped ? t('rv.helped') : r.passed && mode === 'check' && card.due ? t('rv.nextCheck', { date: fmtDate(card.due) }) : mode === 'free' && card.due ? t('rv.free', { date: fmtDate(card.due) }) : '';
      const body = `${head(title)}${r.text ? marked(r.text, g) : ''}
        ${g.contradictions.length ? `<h2 class="rvs">${t('rv.differs')}</h2><ul class="rvl">${g.contradictions.map((x) => `<li><span lang="en">${esc(quote(x.source))}</span> ${c(x)}</li>`).join('')}</ul>` : ''}
        ${g.missing.length ? `${r.text ? `<h2 class="rvs">${t('rv.missing')}</h2>` : ''}<ul class="rvl">${g.missing.map((x) => `<li>${loc(x.text)} ${c(x)}</li>`).join('')}</ul>` : ''}
        ${note ? `<p class="rvn">${note}</p>` : ''}<div class="rvai">${aiTag('role.check', false, card.anchors)}</div>`;
      return { body, left: r.passed || r.more ? '' : retry, right: r.more ? main('rv-follow', t('rv.follow'), `data-card="${card.id}"`) : onward(card, pos) };
    },
    follow(card, r) {
      return { body: head(loc(K.followUpFor(card).q)) + field(card, 'fu', r.fu), left: '', right: main('rv-answer', t('rv.submit'), `data-card="${card.id}" id="rv-go" ${enough(r.fu) ? '' : 'disabled'}`) };
    },
    done(card, r, mode, pos) {
      return r.passed
        ? { body: `${head(t('rv.passed'))}<p class="rvn">${t('rv.nextCheck', { date: fmtDate(card.due) })}</p>`, left: '', right: onward(card, pos) }
        : { body: `${head(t('rv.almost'))}<p class="rvtext">${esc(r.fu)}</p><p class="rvn">${t('tb.fuMiss')}</p><div class="rvai">${aiTag('role.check', false, card.anchors)}</div>`, left: quiet('rv-again', t('rv.again'), `data-card="${card.id}"`), right: onward(card, pos) };
    },
  };

  // The whole page. pane: inside Today's detail pane, which has nothing to close.
  function view(card, { pane = false } = {}) {
    const r = rec(card.id), mode = r.page === 'ask' ? modeOf(card) : r.mode;
    const pos = place(card);
    const p = PAGES[r.page](card, r, mode, pos);
    const a = K.rsAttrs();
    // A check asks something other than the card's title, so the title stays in view above it.
    const name = mode === 'check' && card.check && r.page === 'ask' ? loc(card.text) : '';
    return `<div class="rv ${a.cls}" style="${a.style}">
      <header class="rvtop">${pane ? '<span class="ib" aria-hidden="true"></span>' : `<button class="ib sl" data-act="back" aria-label="${t('common.close')}">${ic('close')}</button>`}<span class="rvname">${name}</span><button class="ib sl" data-act="rv-about" data-card="${card.id}" aria-label="${t('rv.about')}" aria-haspopup="dialog">${ic('more_horiz')}</button></header>
      <div class="scroll" data-keep-scroll="rv:${card.id}:${r.page}"><div class="rvcol" data-mk="rv:${card.id}:${r.page}:${r.tries}" data-m="through">${p.body}</div></div>
      <footer class="rvfoot docked"><span class="l">${p.left}</span><span class="c">${pos.i >= 0 ? `<span aria-label="${t('card.review', { i: pos.i + 1, total: pos.total })}">${pos.i + 1}/${pos.total}</span>` : ''}</span><span class="r">${p.right}</span></footer>
    </div>`;
  }
  function screen() {
    const card = CARD(st().route.cardId);
    return K.shell(card ? view(card) : K.topbar({ title: t('card.title'), back: true }), { nav: false });
  }

  // ---------- sheets ----------
  // A closed-book page offers no way to the sources.
  const closed = (card) => { const r = rec(card.id); return r.page === 'follow' || (r.page === 'ask' && modeOf(card) === 'check'); };
  const SHEETS = {
    // One hint at a time, the smallest first. The last two open after an attempt (domain.js).
    hint(res) {
      const card = CARD(res.cardId), steps = K.ladderFor(card), help = K.helpOf(card.id);
      if (!steps) return `<div class="result"><h3>${t('help.hint')}</h3><p class="t-bl">${t('help.noCanned')}</p>${passageRows(card.anchors)}</div>`;
      const lv = Math.min(res.lv ?? help.opened - 1, help.opened - 1), step = steps[lv];
      const next = Domain.LADDER[lv + 1] && (lv + 1 < help.opened ? 'open' : Domain.levelState(help.opened, lv + 1, !!help.attempt));
      return `<div class="result"><h3>${t('help.' + Domain.LADDER[lv].id)}</h3>
        <div data-mk="rvhint:${card.id}:${lv}" data-m="through"><p class="rvhint" id="rv-hint" tabindex="-1">${loc(step.text)}</p>${step.anchors ? passageRows(step.anchors) : ''}</div>
        ${next === 'needs-attempt' ? `<p class="rvn">${t('rv.writeFirst')}</p>` : ''}
        <div class="exits rvhx">${aiTag('role.' + Domain.LADDER[lv].id, false, step.anchors || card.anchors)}<span class="grow"></span>
          ${lv > 0 ? quiet('rv-hint-at', t('rv.prevHint'), `data-card="${card.id}" data-lv="${lv - 1}"`) : ''}${next && next !== 'needs-attempt' ? `<button class="btn tonal sl" data-act="rv-hint-at" data-card="${card.id}" data-lv="${lv + 1}">${t('rv.moreHelp')}</button>` : ''}</div></div>`;
    },
    passage(res) {
      const p = P(res.anchor);
      return `<div class="result"><h3>${esc(K.anchorLabel(p.id))}</h3><p class="rvpass" lang="en">${esc(p.text)}</p>
        <div class="exits"><button class="btn text sl" data-act="open-anchor" data-p="${p.id}">${t('rv.openBook')}</button></div></div>`;
    },
    quiz(res) {
      const card = CARD(res.cardId), item = quizFor(card);
      const ans = (st().ui.answer || {})[item.id];
      return `<div class="result"><h3>${loc(item.q)}</h3><div class="mc">${item.options.map((o, i) => {
        const right = ans != null && i === item.answer, wrong = ans === i && !right;
        return `<button class="opt sl ${right ? 'right' : wrong ? 'wrong' : ''}" data-act="answer" data-item="${item.id}" data-i="${i}" ${ans != null ? 'disabled' : ''}>${ic(right ? 'check_circle' : wrong ? 'cancel' : 'radio_button_unchecked')}<span>${loc(o)}</span></button>`;
      }).join('')}</div>${ans != null ? `<p class="t-bl" data-mk="why:${item.id}" data-m="reveal">${loc(item.why)}</p>` : ''}
        <div class="exits">${aiTag('role.question', false, item.anchors)}</div></div>`;
    },
    // Everything about the card that is not the question.
    about(res) {
      const card = CARD(res.cardId), last = (card.history || []).slice(-1)[0], hide = closed(card);
      const row = (act, icon, text, attrs = '', sub = '') => `<li><button class="li cq sl" data-act="${act}" data-card="${card.id}" ${attrs}><span class="lead">${ic(icon)}</span><span class="body"><span class="hd">${text}</span>${sub ? `<span class="sp">${sub}</span>` : ''}</span></button></li>`;
      return `<div class="result"><h3>${t('rv.about')}</h3>
        ${card.note ? `<p class="t-bl">${t('common.yourNote', { note: loc(card.note) })}</p>` : ''}
        <ul class="list">${row('override', UI.MASTERY[card.state].icon, stateLabel(card.state), '', last ? esc(K.whyText(last)) : '')}
          ${!hide ? card.anchors.filter(P).map((a) => row('rv-passage', 'menu_book', esc(K.anchorLabel(a)), `data-p="${a}"`)).join('') : ''}
          ${!hide && quizFor(card) ? row('rv-quiz', 'quiz', t('practice.title')) : ''}
          ${last ? row('history', 'history', t('card.history', { n: card.history.length }), `aria-expanded="${st().ui.showHistory === card.id}"`) : ''}</ul>
        ${st().ui.showHistory === card.id ? `<ul class="tb-list hist" data-mk="hist:${card.id}" data-m="reveal">${card.history.map((h) => `<li>${ic(UI.MASTERY[h.to].icon)}<span>${fmtDate(h.date)} ${stateLabel(h.to)}</span></li>`).join('')}</ul>` : ''}
        ${card.origin === 'ai' ? `<div class="exits">${aiTag('role.card', card.edited, card.anchors)}</div>` : ''}</div>`;
    },
  };
  const quizFor = (card) => st().data.practice.find((x) => x.cardId === card.id);
  const open = (kind, extra) => { const S = st(); S.ui.result = Object.assign({ kind }, extra); S.ui.sheetFull = false; App.renderOverlay(); };

  // ---------- actions ----------
  // A state change from domain.js, kept on the card with its reason.
  function apply(card, ev) {
    const { card: c2, reason } = Domain.transition(card, ev, TODAY);
    if (reason) K.updateCard(c2);
  }
  const record = (card, event, more) => st().data.sessions.push(Object.assign({ card: card.id, event, date: TODAY }, more));
  // A hint or a source on the page makes this answer practice, not proof.
  const helped = (card) => { const r = rec(card.id); if (r.page === 'ask') r.helped = true; };
  const turn = () => { App.focusAfter('#rv-h'); App.render(); };

  function judge(card, text) {
    const r = rec(card.id), mode = modeOf(card);
    const kps = (mode === 'check' && card.check && card.check.keyPoints) || K.keyPointsFor(card);
    Object.assign(r, { text, mode, page: 'result', result: null, more: false, passed: false, tries: r.tries + 1 });
    if (text) K.helpOf(card.id).attempt = text;
    if (!kps.length) { if (text) apply(card, { type: 'attempt' }); return; }
    const g = r.result = grade(text, kps), pass = Domain.teachbackPasses(g);
    if (mode === 'check') {
      r.passed = pass && !r.helped;
      apply(card, { type: 'check', pass, assisted: r.helped, missed: g.missing[0] && g.missing[0].text });
      record(card, 'check', { pass });
      App.log('check', { card: card.id, pass });
    } else if (mode === 'teach') {
      // Every key point is there: one more question decides, so nothing changes yet.
      r.more = pass && !r.helped && !!K.followUpFor(card);
      r.passed = pass && !r.helped && !r.more;
      if (!r.more) apply(card, { type: 'teachback', pass, assisted: r.helped });
      record(card, 'teach-back', { keyPoints: g.covered.length + '/' + kps.length, assisted: r.helped });
      App.log('teachback', { card: card.id, keyPass: pass });
    } else { r.passed = pass; record(card, 'practice', { correct: pass }); }
  }

  const act = {
    'rv-submit'(el) { const card = CARD(el.dataset.card); judge(card, rec(card.id).text.trim()); turn(); },
    'rv-forgot'(el) { judge(CARD(el.dataset.card), ''); turn(); },
    'rv-again'(el) { again(el.dataset.card); turn(); },
    'rv-follow'(el) { rec(el.dataset.card).page = 'follow'; turn(); },
    'rv-answer'(el) {
      const card = CARD(el.dataset.card), r = rec(card.id), fu = K.followUpFor(card), a = r.fu.trim().toLowerCase();
      r.passed = ((isZh(a) && fu.matchZh) || fu.match).every((g) => g.some((w) => a.includes(w)));
      r.page = 'done';
      apply(card, { type: 'teachback', pass: r.passed });
      turn();
    },
    'rv-end'() { const S = st(); S.route = { name: 'today', done: true }; S.ui = {}; App.render(); },
    'rv-hint'(el) {
      const card = CARD(el.dataset.card);
      if (K.ladderFor(card) && !K.helpOf(card.id).opened) { act['rv-hint-at'](el); return; }
      helped(card); App.persist(); open('hint', { cardId: card.id });
    },
    'rv-hint-at'(el) {
      const card = CARD(el.dataset.card), lv = Number(el.dataset.lv || 0), help = K.helpOf(card.id);
      if (lv >= help.opened) {
        if (Domain.levelState(help.opened, lv, !!help.attempt) !== 'next') return;
        help.opened += 1;
        record(card, 'help', { level: Domain.LADDER[lv].name, t: Date.now() });
        App.log('ladder-open', { card: card.id, level: lv, passage: card.anchors[0] });
      }
      helped(card); App.persist();
      App.focusAfter('#rv-hint'); open('hint', { cardId: card.id, lv });
    },
    'rv-passage'(el) {
      const S = st(), id = S.route.cardId;
      if (id && CARD(id)) { helped(CARD(id)); App.persist(); }
      App.log('open-anchor', { passage: el.dataset.p });
      open('passage', { anchor: el.dataset.p });
    },
    'rv-about'(el) { open('about', { cardId: el.dataset.card }); },
    'rv-quiz'(el) { helped(CARD(el.dataset.card)); App.persist(); open('quiz', { cardId: el.dataset.card }); },
  };
  // Typing only updates the record and the button, with no re-render under the cursor.
  const typed = (key) => (el) => {
    rec(el.dataset.card)[key] = el.value;
    const b = document.getElementById('rv-go'); if (b) b.disabled = !enough(el.value);
    clearTimeout(typed.t); typed.t = setTimeout(App.persist, 400);
  };
  const input = { 'rv-text': typed('text'), 'rv-fu': typed('fu') };

  // ---------- example answers for a demonstration (harness bar, not the app) ----------
  // First an answer that misses a point, so the marking shows; then a complete one.
  const onPage = () => { const S = st(); return ['card', 'today'].includes(S.route.name) && document.querySelector('#appbody .rv') ? CARD(S.route.cardId) : null; };
  function example() {
    const card = onPage(); if (!card) return null;
    const r = rec(card.id), s = ((window.SAMPLES || {})[card.id] || {})[I18n.lang];
    if (!s) return null;
    if (r.page === 'follow') return { key: 'fu', text: s.follow };
    if (r.page !== 'ask') return null;
    const pair = modeOf(card) === 'check' ? s.check : s.teach;
    return pair ? { key: 'text', text: pair[r.tries || r.text === pair[0] ? 1 : 0] } : null;
  }
  function fill() { const e = example(), card = onPage(); if (e) { rec(card.id)[e.key] = e.text; App.render({ harness: true }); } }

  Object.assign(window.Screens.act, act);
  Object.assign(window.Screens.input, input);
  window.Review = { view, screen, enter, sheets: SHEETS, example, fill, grade };
})();
