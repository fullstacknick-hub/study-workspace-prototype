/*
 * The card, one thing per page:
 *   ask     the question and an empty page to write on
 *   result  the student's own words, with what is right highlighted. After a miss: how much is missing and
 *           the way back to the source (return-source.js); the points themselves only on request
 *   follow  one apply-or-why question, once every key point is there
 *   done    the verdict
 * Under each headline stand the card's state and its course. One row of controls at the bottom: a
 * quiet action, the place in the review, one main button. Everything else about a card (sources,
 * note, practice question, history) waits behind "About this card".
 *
 * The learning rules are in domain.js. Which of them applies follows from the
 * card's state, so the student never picks a mode:
 *   check  a check is due: closed book, no hints (T6-T8)
 *   teach  new, confused or practising: a teach-back (T4, T5); with a hint or a source open it
 *          counts as practice (T3)
 *   free   explained or retained and not due: feedback only, the state stays
 * After a miss the question stays the same until it is answered in full (asked), whatever the card's state is now.
 * On another day the card's state decides again. After a failed check, or after the source or the points were
 * looked at, every further answer of that day is practice (held).
 *
 * Loaded after screens.js: it draws with Screens.kit and registers with Screens.add. Shows as a page
 * of its own (route "card") and beside Today's column on wide windows. The answer is graded in grade.js.
 */
(function () {
  const K = window.Screens.kit;
  const { esc, ic, words, mastery, aiTag, fmtDate, quote } = UI;
  const { CARD, P, TODAY } = K;
  const { pieces, isZh, grade, answersFollowUp } = Grade;
  const st = () => window.S;
  const L = (text) => Content.local(text);
  // Content text, marked lang="en" while it has no Chinese version in the Chinese interface.
  const loc = (text) => K.en(L(text));

  // ---------- the answer ----------
  // Kept in the data, so leaving the card, opening a source or reloading never loses what was written.
  // page: ask | result | follow | done. The page belongs to one day. On another day it starts again at
  // the question with the words that were not submitted, and words written with help open stay practice, until
  // the student starts on an empty page (old). What was submitted stands in the records (judge()), so a page
  // that holds nothing else (sent) starts empty.
  const fresh = () => ({ date: TODAY(), page: 'ask', text: '', helped: false, tries: 0 });
  const nextCheck = (due) => (due === Domain.addDays(TODAY(), 1) ? t('rv.nextTomorrow') : t('rv.nextCheck', { date: fmtDate(due) }));
  const isToday = (r) => !!r && r.date === TODAY();
  const said = (r) => [r.text, r.fu].filter(Boolean).join('\n');
  const rec = (id) => {
    const all = st().data.review, r = all[id];
    if (isToday(r)) return r;
    const open = r && (r.page === 'ask' || r.page === 'follow') && said(r) && said(r) !== r.sent;
    return (all[id] = Object.assign(fresh(), open ? { text: r.text, fu: r.fu, helped: r.helped, old: r.helped } : {}));
  };
  const modeOf = (card) => (Domain.isCheckDue(card, TODAY()) ? 'check' : card.state === 'explained' || card.state === 'retained' ? 'free' : 'teach');
  // What is asked, whole: a failed check changes the card's state, and with it the question and its key points.
  // own: the check has a prompt of its own, different from the card's title. said: the student wrote it, so it
  // stands as written in both languages.
  function question(card, mode = modeOf(card)) {
    const c = mode === 'check' && K.checkOf(card);
    return { mode, own: !!c, said: !c && (card.written || []).includes('text'), text: c ? c.prompt : card.text, points: (c && c.keyPoints) || K.keyPointsFor(card) };
  }
  const askedOf = (card, r) => r.asked || question(card, r.page === 'ask' ? undefined : r.mode);
  const promptOf = (q) => { const text = q.said ? q.text : L(q.text); return K.en(text); };
  // What was missed on the page that is open, or null when nothing was. from: the kind of question, as the
  // records name it. Reads the record as it is, also when the day has moved since.
  const hasText = (id) => { const p = P(id); return !!p && !!K.textOf(p).trim(); };
  function missOf(card) {
    const r = st().data.review[card.id] || {}, g = (r.page === 'result' && r.result) || {};
    const follow = r.page === 'done' && !r.passed && !r.answered;
    if (!follow && !(r.page === 'result' && (r.self === 'notYet' || (r.result && !Domain.teachbackPasses(r.result))))) return null;
    return { from: follow ? 'follow' : r.mode, missing: g.missing || [], contradictions: g.contradictions || [], sources: Domain.sourceOrder(g, card.anchors, hasText) };
  }
  // Opening a card again starts a new page. After a miss it asks the same question and the student's words stay,
  // to build on. What was looked at since then was help, so the next answer is practice.
  function again(id) {
    const r = rec(id), card = CARD(id), kept = missOf(card) ? { text: r.text, asked: askedOf(card, r), helped: r.helped || !!r.seen } : { text: r.page === 'result' && !r.result ? r.text : '' };
    st().data.review[id] = Object.assign(fresh(), kept, { tries: r.tries, held: r.held, sent: kept.text });
  }
  // Back from the source, to the question that was missed: what was written is still there.
  function reopen(card) {
    const r = st().data.review[card.id] || {}, follow = r.page === 'done';
    const next = st().data.review[card.id] = Object.assign(fresh(), { text: r.text || '', asked: askedOf(card, r), helped: true, held: true, tries: r.tries || 0 }, follow && { page: 'follow', mode: r.mode, fu: r.fu });
    next.sent = said(next);
  }
  // A page that was passed today is shown as it was, with the way to answer once more.
  // A comparison without a verdict stays open: its source was shown, so a new page would let an answer
  // read off the source pass as one without help.
  // A verdict that no longer holds, because the card was marked or set by hand since, is not shown.
  const enter = (id) => { const { page, result, self, passed } = rec(id), c = CARD(id), holds = ['explained', 'retained'].includes(c.state) && (!c.due || c.due > TODAY()); if (passed && holds && page !== 'follow') rec(id).back = true; else if (page === 'done' || (page === 'result' && (result || self))) again(id); };

  // ---------- where this card is in the review ----------
  // A phone review goes through the queue it started with; Today's list on wide windows goes on
  // to the next card still due; a card opened from Library is not part of a review.
  function place(card) {
    const S = st();
    if (S.route.name === 'today') {
      const ids = K.todayIds(), i = ids.indexOf(card.id);
      const due = new Set(Plan.today(S.data, TODAY()).map((r) => r.card.id));
      return { i, total: ids.length, next: [...ids.slice(i + 1), ...ids.slice(0, Math.max(0, i))].find((x) => x !== card.id && due.has(x)) };
    }
    const ids = (S.route.queue || []).filter(CARD), i = ids.indexOf(card.id);
    return { i, total: ids.length, next: i >= 0 ? ids[i + 1] : undefined };
  }

  // ---------- parts ----------
  const main = (act, label, attrs = '') => `<button class="btn filled" data-act="${act}" ${attrs}>${label}</button>`;
  const quiet = (act, label, attrs = '') => `<button class="btn text" data-act="${act}" ${attrs}>${label}</button>`;
  // After a miss the main button of the page is the way back to the source.
  const onward = (card, pos) => {
    const miss = missOf(card), go = miss && miss.sources.length ? (act, label, attrs = '') => `<button class="btn outlined" data-act="${act}" ${attrs}>${label}</button>` : main;
    if (pos.next) return go('open-card', t('common.next'), `data-card="${pos.next}" data-replace="1"`);
    if (st().route.name === 'today') return go('rv-end', t('rv.finish'));
    return pos.i >= 0 ? go('nav', t('rv.finish'), 'data-to="today"') : go('back', t('rv.finish'));
  };
  // Source numbers open the passage in a sheet over the page, so the answer stays where it is.
  const chip = (n, pid) => `<button class="src" data-act="rv-passage" data-p="${esc(pid)}" aria-label="${esc(t('anchor.sourceAt', { n, anchor: K.anchorLabel(pid) }))}">${n}</button>`;
  const passageRows = (ids) => `<ul class="list srcrows">${ids.filter(P).map((id, i) => `<li><button class="li" data-act="rv-passage" data-p="${esc(id)}">
      <span class="src" aria-hidden="true">${i + 1}</span><span class="body"><span class="sp">${esc(K.anchorLabel(id))}</span><span class="sp">${K.en(K.snippet(id))}</span></span></button></li>`).join('')}</ul>`;
  const field = (card, key, value) => `<label class="rvlab" for="rv-${key}">${t('rv.write')}</label><textarea class="rvw" id="rv-${key}" data-input="rv-${key}" data-card="${card.id}" aria-describedby="rv-h" spellcheck="false">${esc(value || '')}</textarea>`;
  // Over the student's own words where they stand beside a verdict. Without a margin one line says what the
  // highlighter means; with one, a note beside each sentence does.
  const yours = (g) => `<h2 class="rvs yours">${t('src.yours')}</h2>${g && g.covered.length ? `<p class="rvlegend">${t('rv.legend')}</p>` : ''}`;
  const enough = (s) => String(s || '').trim().length >= 4;

  // The student's own words, marked the way a reader marks a book. Colour is never the only
  // signal: each mark names its key point to screen readers, and a contradiction is underlined.
  const noted = (head, text = '') => `<span class="rvm" aria-hidden="true" lang="${I18n.lang === 'zh' ? 'zh-CN' : 'en'}"><b>${head}</b>${K.en(text)}</span>`;
  function marked(text, r) {
    return `<p class="rvtext" lang="${isZh(text) ? 'zh' : 'en'}">${pieces(text).map((s, i) => {
      if (i % 2 || !s) return esc(s);
      if (r.contradictions.some((c) => c.at === i)) return `${noted(t('rv.differs'))}<span class="contra" aria-description="${esc(t('rv.differs'))}">${esc(s)}</span>`;
      const k = r.covered.filter((c) => c.at.includes(i)).map((c) => L(c.text)).join(I18n.lang === 'zh' ? '；' : '; ');
      return k ? `${noted(t('rv.said'), k)}<mark class="y" aria-description="${esc(t('rv.covers', { k }))}">${esc(s)}</mark>` : esc(s);
    }).join('')}</p>`;
  }

  // The missed points and what the source says instead. Only on request: to see them is help (rv-points).
  // chip draws the number of a passage; named: a heading above says already what the list is.
  function points(card, r, miss, chip, named) {
    if (!miss.missing.length && !miss.contradictions.length) return '';
    if (!r.points) return `<p class="rvp"><button class="linkbtn" data-act="rv-points" data-card="${card.id}">${t('src.points')}</button></p>`;
    const list = (head, rows) => (rows.length ? `${head && `<h2 class="rvs">${head}</h2>`}<ul class="rvl">${rows.join('')}</ul>` : '');
    return `<div id="rv-points" tabindex="-1">${list(named && !miss.missing.length ? '' : t('rv.differs'), miss.contradictions.map((x) => `<li>${K.cited(quote(x.source), chip(x.anchor))}</li>`))}${list(named ? '' : t(r.forgot ? 'rv.points' : 'rv.missing'), miss.missing.map((x) => `<li>${K.cited(L(x.text), chip(x.anchor))}</li>`))}</div>`;
  }
  // Why an answer proves nothing, and when the card can be proved.
  const practiceNote = (card, r) => {
    const waits = card.due > TODAY(), date = fmtDate(waits ? card.due : Domain.addDays(TODAY(), 1));
    if (waits && modeOf(card) !== 'teach') return t('rv.free', { date });
    if (!r.helped) return t('src.again', { date });
    if (waits || r.held) return t('src.practiceOn', { date });
    return modeOf(card) === 'teach' ? t('src.practice', { n: Domain.STEPS[0] }) : t('why.checkAssisted');
  };
  // What an answer changed, or why it changed nothing.
  // The same passage was missed on several days (plan.js): another way in, besides reading it again.
  const stuckNote = (card) => { const s = missOf(card) && Plan.stuck(st().data, card); return s ? `<p class="rvn" id="rv-stuck">${t('rv.stuck', { n: s.days })} <button class="linkbtn" data-act="edit" data-ref="c:${card.id}">${t('rv.rewrite')}</button></p>` : ''; };
  const noteOf = (card, r) => (r.helped ? practiceNote(card, r) : r.twice ? t('why.checkSameDay')
    : r.passed && r.as !== 'free' && card.due ? nextCheck(card.due)
    : r.as === 'free' && (r.passed || modeOf(card) !== 'teach') ? practiceNote(card, r) : '');
  // No key points to mark against: the student reads their words and the sources side by side, and says
  // whether the explanation was clear. What they say follows the normal rules (assess()). Not clear, or "I don't
  // know", is a miss: the way back to the source takes the place of the sources. Where the student deleted
  // the passage, the page says so and asks for the verdict alone. Key points of the student's own stand first.
  function compare(card, r, pos, retry) {
    const sources = card.anchors.filter(hasText).map(P), miss = missOf(card), own = r.text && !r.forgot, mine = (!miss && card.ownPoints) || [];
    const title = r.forgot ? t('rv.unknown') : r.self === 'clear' ? (checked(r) ? t('rv.checkPassed') : t('rv.selfClear')) : r.self ? t('rv.selfNotYet') : t(sources.length ? 'rv.compare' : 'rv.judge');
    const note = r.self && noteOf(card, r);
    const body = `${miss ? ReturnSource.offer(card, miss.sources) : ''}${own ? `${yours()}<p class="rvtext"${K.enAttr(r.text)}>${esc(r.text)}</p>` : ''}${note ? `<p class="rvn">${note}</p>` : ''}
      ${mine.length ? `<h2 class="rvs">${t('item.points')}</h2><ul class="rvl">${mine.map((x) => `<li>${K.en(x)}</li>`).join('')}</ul>` : ''}${!sources.length ? (mine.length ? '' : `<p class="rvn">${t('rv.noSource')}</p>`) : miss ? '' : sources.map((p) => `<figure class="rvsrc"><figcaption>${esc(K.anchorLabel(p.id))}</figcaption><blockquote class="rvq" lang="${K.langOf(p)}">${esc(K.textOf(p))}</blockquote></figure>`).join('')}`;
    const say = (v, label) => `<button class="btn outlined" data-act="rv-self" data-card="${card.id}" data-v="${v}">${label}</button>`;
    return r.self ? { title, body, left: (r.passed && !r.back) || r.twice ? '' : retry, right: onward(card, pos) } : { title, body, left: say('notYet', t('rv.notYet')), right: say('clear', t('rv.clear')) };
  }

  // A check passed without help: what the whole review is for, so the page says it in its headline.
  const checked = (r) => r.passed && r.mode === 'check' && r.as !== 'free';

  // ---------- the pages ----------
  // Each returns the page's headline, its body, its quiet action and its main button; ai: the model judged,
  // so its label stands under the headline.
  const PAGES = {
    ask(card, r, mode) {
      const left = (mode === 'check' ? '' : quiet('rv-hint', t('help.hint'), `data-card="${card.id}"`)) + forgot(card);
      return { title: promptOf(askedOf(card, r)), body: `${r.old ? `<p class="rvn">${t('src.old')} <button class="linkbtn" data-act="rv-blank" data-card="${card.id}">${t('src.blank')}</button></p>` : r.helped ? `<p class="rvn">${t('rv.helped')}</p>` : ''}${field(card, 'text', r.text)}`, left, right: main('rv-submit', t('rv.submit'), `data-card="${card.id}" data-day="${TODAY()}" id="rv-go" ${enough(r.text) ? '' : 'disabled'}`) };
    },
    result(card, r, mode, pos) {
      const g = r.result, miss = missOf(card);
      const retry = quiet('rv-again', t('rv.again'), `data-card="${card.id}"`);
      if (!g) return compare(card, r, pos, retry);
      const own = r.text && !r.forgot, note = noteOf(card, r);
      const total = g.covered.length + g.missing.length, optional = { ...r, points: true };
      const title = miss ? missed(miss) : g.missing.length ? t('rv.score', { n: g.covered.length, total }) : checked(r) ? t('rv.checkPassed') : t('rv.all');
      const back = miss ? ReturnSource.offer(card, miss.sources) : '', wrong = !!g.contradictions.length;
      const said = `${own ? yours(g) + marked(r.text, g) : ''}${own && wrong ? `<p class="rvn">${t('src.wavy')}</p>${g.missing.length ? `<p class="rvn">${t('src.missedToo', { n: g.missing.length })}</p>` : ''}` : ''}`;
      // A sentence that is wrong is looked at first, then the way to the source.
      const body = `${wrong ? said + back : back + said}
        ${miss ? points(card, r, miss, (pid) => ReturnSource.chip(card, miss.sources, pid)) : points(card, optional, { missing: g.missing, contradictions: [] }, (pid) => chip(Domain.sourceOrder(g).indexOf(pid) + 1, pid))}
        ${note ? `<p class="rvn">${note}</p>` : ''}`;
      return { title, body, ai: true, left: (r.passed && !r.back) || r.more || r.twice ? '' : retry, right: r.more ? main('rv-follow', t('rv.follow'), `data-card="${card.id}"`) : onward(card, pos) };
    },
    follow(card, r) {
      const fu = K.followUpFor(card);
      return { title: fu ? loc(fu.q) : promptOf(askedOf(card, r)), body: `${r.helped ? `<p class="rvn">${t('rv.helped')}</p>` : ''}${field(card, 'fu', r.fu)}`, left: forgot(card), right: main('rv-answer', t('rv.submit'), `data-card="${card.id}" id="rv-go" ${enough(r.fu) ? '' : 'disabled'}`) };
    },
    done(card, r, mode, pos) {
      const miss = missOf(card), own = r.fu ? `<p class="rvtext"${K.enAttr(r.fu)}>${esc(r.fu)}</p>` : '';
      return r.passed
        ? { title: t('rv.passed'), ai: true, body: `<p class="rvn">${nextCheck(card.due)}</p>${r.text ? yours(r.result) + (r.result ? marked(r.text, r.result) : `<p class="rvtext"${K.enAttr(r.text)}>${esc(r.text)}</p>`) : ''}${own}`, left: r.back ? quiet('rv-again', t('rv.again'), `data-card="${card.id}"`) : '', right: onward(card, pos) }
        : { title: miss ? t('rv.almost') : t('src.answered'), body: `${miss ? ReturnSource.offer(card, miss.sources) : ''}${own}<p class="rvn">${miss ? t('tb.fuMiss') : practiceNote(card, r)}</p>`, ai: true, left: quiet('rv-again', t('rv.again'), `data-card="${card.id}"`), right: onward(card, pos) };
    },
  };

  const forgot = (card) => quiet('rv-forgot', t('rv.forgot'), `data-card="${card.id}"${rec(card.id).page === 'ask' ? ` data-day="${TODAY()}"` : ''}`);
  // What the source says otherwise weighs more than what is left out, so it is the headline.
  const missed = (miss) => (miss.contradictions.length ? t('rv.differs') : t('src.missed', { n: miss.missing.length }));

  // The whole page. pane: beside Today's column, where it closes instead of going back.
  function view(card, { pane = false } = {}) {
    const r = rec(card.id), q = askedOf(card, r), mode = r.page === 'ask' ? q.mode : r.mode;
    const pos = place(card);
    const p = PAGES[r.page](card, r, mode, pos);
    if (r.page !== 'ask') p.body += stuckNote(card);
    const a = K.rsAttrs();
    // A check asks something other than the card's title, so the title stays in view above it.
    const asked = r.page !== 'ask' && r.page !== 'follow' ? promptOf(askedOf(card, r)) : ''; // the question stays in sight over the answer
    const name = asked ? `<p class="rvname">${words(asked)}</p>` : q.own && r.page === 'ask' ? `<p class="rvname">${words(K.en(Content.of(card, 'text')))}</p>` : '';
    // What the student wrote when they marked the passage: the question they want to be able to answer.
    const wondered = card.asks && card.note ? `<p class="rvask">${t('rv.wondered', { note: LinkPages.inline(Content.of(card, 'note'), { type: 'card', id: card.id }, false) })}</p>` : '';
    const leave = pane ? K.closeBtn() : K.backBtn();
    // Why the card is asked today stands in the margin until it is answered. Beside Today the list says it.
    const row = !pane && r.page === 'ask' && Plan.today(st().data, TODAY()).find((x) => x.card.id === card.id), why = row ? Today.reasonText(row.reason) : '';
    return `<div class="rv ${a.cls}" style="${a.style}">
      <header class="bar-top">${leave}<button class="word" data-act="rv-about" data-card="${card.id}" aria-haspopup="dialog">${t('rv.about')}</button></header>
      <div class="scroll" data-keep-scroll="rv:${card.id}:${r.page}"><div class="rvcol"><div class="note">${why ? `<b>${why}</b>` : ''}${mastery(card.state, 'rvst:' + card.id)}<span>${esc(K.courseShort(card.courseId))}</span>${pos.i >= 0 && pos.total > 1 ? `<span aria-label="${t('card.review', { i: pos.i + 1, total: pos.total })}">${t('rv.place', { i: pos.i + 1, total: pos.total })}</span>` : ''}${p.ai ? aiTag('role.check', false, card.anchors) : ''}</div>
        <div class="rvmain">${name}${r.page === 'ask' ? '' : wondered}<h1 class="rvh" id="rv-h" tabindex="-1">${words(p.title)}</h1>${r.page === 'ask' ? wondered : ''}${p.body}</div></div></div>
      <footer class="rvfoot"><span class="l">${p.left}</span><span class="r">${p.right}</span></footer>
    </div>`;
  }
  function screen() {
    const card = CARD(st().route.cardId);
    return K.shell(card ? view(card) : K.topbar({ title: t('card.title') }));
  }

  // ---------- sheets ----------
  // A closed-book page offers no way to the sources.
  const closed = (card) => { const r = rec(card.id); return r.page === 'follow' || (r.page === 'ask' && askedOf(card, r).mode === 'check'); };
  const SHEETS = {
    // One hint at a time, the smallest first. The last two open after an attempt (domain.js).
    hint(res) {
      const card = CARD(res.cardId), steps = K.ladderFor(card), help = K.helpOf(card.id);
      if (!steps) return `<div class="result"><h3>${t('help.hint')}</h3><p class="t-bl">${t('help.noCanned')}</p>${passageRows(card.anchors)}</div>`;
      const lv = Math.min(res.lv ?? help.opened - 1, help.opened - 1), step = steps[lv];
      const next = Domain.LADDER[lv + 1] && (lv + 1 < help.opened ? 'open' : Domain.levelState(help.opened, lv + 1, !!help.attempt));
      return `<div class="result"><h3>${t('help.' + Domain.LADDER[lv].id)}</h3>
        <div><p class="rvhint" id="rv-hint" tabindex="-1">${loc(step.text)}</p>${step.anchors ? passageRows(step.anchors) : ''}</div>
        ${next === 'needs-attempt' ? `<p class="rvn">${t('rv.writeFirst')}</p>` : ''}
        <div class="exits rvhx">${aiTag('role.' + Domain.LADDER[lv].id, false, step.anchors || card.anchors)}<span class="grow"></span>
          ${lv > 0 ? quiet('rv-hint-at', t('rv.prevHint'), `data-card="${card.id}" data-lv="${lv - 1}"`) : ''}${next && next !== 'needs-attempt' ? `<button class="btn outlined" data-act="rv-hint-at" data-card="${card.id}" data-lv="${lv + 1}">${t('rv.moreHelp')}</button>` : ''}</div></div>`;
    },
    passage(res) {
      const p = P(res.anchor);
      return `<div class="result"><h3>${esc(K.anchorLabel(p.id))}</h3><p class="rvpass" lang="${K.langOf(p)}">${esc(K.textOf(p))}</p>
        <div class="exits"><button class="btn text" data-act="open-anchor" data-p="${p.id}">${t('rv.openBook')}</button></div></div>`;
    },
    quiz(res) {
      const card = CARD(res.cardId), item = K.quizFor(card);
      const ans = (st().ui.answer || {})[item.id], miss = ans != null && ans !== item.answer && !res.shown;
      return `<div class="result"><h3>${loc(item.q)}</h3><div class="mc">${item.options.map((o, i) => {
        const right = ans != null && i === item.answer && !miss, wrong = ans === i && !right;
        return `<button class="opt ${right ? 'right' : wrong ? 'wrong' : ''}" data-act="answer" data-item="${item.id}" data-i="${i}" ${ans != null ? 'disabled' : ''}>${right || wrong ? ic(right ? 'check' : 'close') : K.optMark(i)}<span>${loc(o)}</span></button>`;
      }).join('')}</div>${ans != null ? `<p class="t-bl" id="quiz-why" tabindex="-1">${miss ? t('src.quizMiss') : loc(item.why)}</p>` : ''}
        ${miss ? ReturnSource.offer(card, Domain.sourceOrder({}, item.anchors, hasText), item.id) : ''}
        <div class="exits">${miss ? quiet('rv-why', t('src.why')) : ''}${aiTag('role.question', false, item.anchors)}</div></div>`;
    },
    // Everything about the card that is not the question.
    about(res) {
      const card = CARD(res.cardId), last = (card.history || []).slice(-1)[0], hide = closed(card);
      // The reason of a failed check names a missed point: only where the student has asked for the points.
      const why = last && (last.why && last.why.key === 'checkFailed' && !rec(card.id).points ? { why: { key: 'checkFailedAny' } } : last);
      const row = (act, text, attrs = '', sub = '') => `<li><button class="li" data-act="${act}" data-card="${card.id}" ${attrs}><span class="body"><span class="hd">${text}</span>${sub ? `<span class="sp">${sub}</span>` : ''}</span></button></li>`;
      return `<div class="result"><h3>${t('rv.about')}</h3>
        ${card.note ? `<p class="t-bl">${t('common.yourNote', { note: LinkPages.inline(Content.of(card, 'note'), { type: 'card', id: card.id }, !hide) })}</p>` : ''}
        <ul class="list">${row('override', mastery(card.state), '', why ? esc(K.whyText(why)) : '')}
          ${!hide ? card.anchors.filter(P).map((a) => row('rv-passage', esc(K.anchorLabel(a)), `data-p="${a}"`, P(a).kind === 'summary' ? '' : t('anchor.para', { n: P(a).anchor.para }))).join('') : ''}
          ${!hide && K.quizFor(card) ? row('rv-quiz', t('practice.title')) : ''}
          ${last ? row('history', t('card.history', { n: card.history.length }), `aria-expanded="${st().ui.showHistory === card.id}"`) : ''}
          ${row('delete', t('del.card'), `data-ref="c:${card.id}"`)}</ul>
        ${st().ui.showHistory === card.id ? `<ul class="ruled">${card.history.map((h) => `<li class="facts">${mastery(h.to)}<span>${fmtDate(h.date)}</span>${h.self ? `<span>${t('rv.self')}</span>` : ''}</li>`).join('')}</ul>` : ''}
        ${card.origin === 'ai' ? `<div class="exits">${aiTag('role.card', card.edited, card.anchors)}</div>` : ''}</div>`;
    },
  };
  const open = (kind, extra) => { const S = st(); S.ui.result = Object.assign({ kind }, extra); S.ui.sheetFull = false; App.renderOverlay(); };

  // ---------- actions ----------
  // A state change from domain.js, kept on the card with its reason. Returns the reason's key.
  function apply(card, ev) {
    const { card: c2, why } = Domain.transition(card, ev, TODAY());
    if (why) K.updateCard(c2);
    return why && why.key;
  }
  const record = (card, event, more) => st().data.sessions.push(Object.assign({ card: card.id, event, date: TODAY() }, more));
  // A hint or a source on the page makes this answer practice, not proof. After a miss it counts for the next
  // one, and nothing more can be proved on that day.
  function helped(card, hold = !!missOf(card)) {
    const r = rec(card.id);
    r[r.page === 'ask' || r.page === 'follow' ? 'helped' : 'seen'] = true;
    r.held = r.held || hold; r.old = false;
  }
  // A written answer was submitted: the activity of a project counts it, whatever the verdict (project-work.js).
  const completed = (card) => App.log('review-done', { card: card.id });
  const turn = () => { App.focusAfter('#rv-h'); App.render(); };

  // dontKnow: the student said so. What was already written is kept, unmarked.
  function judge(card, dontKnow = false) {
    const r = rec(card.id), q = askedOf(card, r), written = r.text.trim(), text = dontKnow ? '' : written;
    const as = Domain.countsAs(r.asked && r.asked.mode, modeOf(card), r.held && !r.helped), kps = q.points;
    const help = { ...(r.helped && { assisted: true }), ...(dontKnow && { dontKnow: true }) };
    Object.assign(r, { text: written, asked: q, mode: q.mode, as, page: 'result', result: null, more: false, passed: false, twice: false, points: false, seen: false, self: null, forgot: dontKnow, tries: r.tries + 1 });
    if (text) K.helpOf(card.id).attempt = text;
    if (!kps.length) {
      record(card, 'answer', { ...help, text: written });
      if (text) apply(card, { type: 'attempt' }); else assess(card, false, true); // "I don't know" says it already
      return;
    }
    const g = r.result = grade(text, kps), pass = Domain.teachbackPasses(g);
    if (as === 'check') {
      r.twice = apply(card, { type: 'check', pass, assisted: r.helped, missed: g.missing[0] && g.missing[0].text }) === 'checkSameDay';
      r.passed = pass && !r.helped && !r.twice;
      r.held = r.held || !pass;
      record(card, 'check', { pass, ...help, text: written });
      App.log('check', { card: card.id, pass });
    } else if (as === 'teach') {
      // Every key point is there: one more question decides, so nothing changes yet.
      r.more = pass && !r.helped && !!K.followUpFor(card);
      r.passed = pass && !r.helped && !r.more;
      // To say “I don’t know” is no attempt, so the state stays.
      if (!r.more && !dontKnow) apply(card, { type: 'teachback', pass, assisted: r.helped });
      record(card, 'teach-back', { keyPoints: g.covered.length + '/' + kps.length, assisted: r.helped, ...help, text: written });
      App.log('teachback', { card: card.id, keyPass: pass });
    } else { r.passed = pass && !r.helped; record(card, 'practice', { correct: pass, ...help, text: written }); }
  }
  function answerFollowUp(card, dontKnow = false) {
    const r = rec(card.id), text = (r.fu || '').trim(), right = !dontKnow && answersFollowUp(text, K.followUpFor(card));
    Object.assign(r, { page: 'done', passed: right && !r.helped, answered: right, seen: false });
    if (!dontKnow) apply(card, { type: 'teachback', pass: right, assisted: r.helped });
    record(card, 'follow-up', { correct: right, ...(r.helped && { assisted: true }), ...(dontKnow && { dontKnow: true }), text });
  }

  // The student's own verdict on a card without key points. It follows the rules of a teach-back or a
  // check, also the one that an answer with help proves nothing, and is kept as a self-assessment. The page
  // showed the source, so after "not clear yet" the next answer of the day is practice.
  function assess(card, pass, dontKnow = false) {
    const r = rec(card.id), event = { check: 'check', ...(!dontKnow && { teach: 'teachback' }) }[r.as];
    r.self = pass ? 'clear' : 'notYet';
    if (!pass && !dontKnow && (card.ownPoints || card.anchors.some(hasText))) helped(card);
    if (!pass && r.as === 'check') r.held = true;
    r.twice = !!event && apply(card, { type: event, pass, assisted: r.helped, self: true }) === 'checkSameDay';
    r.passed = pass && !r.helped && !r.twice;
    record(card, 'self-assess', { pass, assisted: r.helped, ...(dontKnow && { dontKnow: true }) });
    App.log('self-assess', { card: card.id, pass });
  }

  // Midnight passed while a page was open. The verdict and the follow-up question belong to the answer above
  // them, so that page goes on, with today's date. A question that was not answered is asked as today asks it: it
  // may be another one now, and nobody is judged by a question they did not see. The words stay.
  const goOn = (id) => { const r = st().data.review[id]; if (r && (r.page === 'result' || r.page === 'follow')) r.date = TODAY(); };
  const stale = (el) => { if (!el.dataset.day || el.dataset.day === TODAY()) return false; rec(el.dataset.card); turn(); return true; };

  const act = {
    'rv-self'(el) { goOn(el.dataset.card); assess(CARD(el.dataset.card), el.dataset.v === 'clear'); turn(); },
    'rv-submit'(el) { if (stale(el)) return; const card = CARD(el.dataset.card); judge(card); completed(card); turn(); },
    'rv-forgot'(el) { goOn(el.dataset.card); if (stale(el)) return; const card = CARD(el.dataset.card); (rec(card.id).page === 'follow' ? answerFollowUp : judge)(card, true); turn(); },
    'rv-points'(el) { const card = CARD(el.dataset.card); helped(card); rec(card.id).points = true; App.focusAfter('#rv-points'); App.render(); },
    'rv-again'(el) { again(el.dataset.card); turn(); },
    // The words of the day before go to the records, and the empty page can prove something again.
    'rv-blank'(el) {
      const card = CARD(el.dataset.card), r = rec(card.id);
      record(card, 'draft', { assisted: true, text: said(r) });
      Object.assign(r, { text: '', fu: '', helped: false, old: false });
      App.focusAfter('#rv-text'); App.render();
    },
    // What was looked at beside the result was help for the question that follows.
    'rv-follow'(el) { goOn(el.dataset.card); const r = rec(el.dataset.card); r.helped = r.helped || !!r.seen; r.page = 'follow'; turn(); },
    'rv-answer'(el) { goOn(el.dataset.card); answerFollowUp(CARD(el.dataset.card)); turn(); },
    // The free space under the answer: the words go on where they stopped.
    'rv-end'() { const S = st(); S.route = { name: 'today' }; S.ui = {}; App.render(); },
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
    'rv-why'() { st().ui.result.shown = true; App.focusAfter('#quiz-why'); App.renderOverlay(); },
  };
  // Typing only updates the record and the button, with no re-render under the cursor.
  const typed = (key) => (el) => {
    goOn(el.dataset.card);
    rec(el.dataset.card)[key] = el.value;
    const b = document.getElementById('rv-go'); if (b) b.disabled = !enough(el.value);
    App.persistSoon();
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
    const pair = askedOf(card, r).mode === 'check' ? s.check : s.teach;
    return pair ? { key: 'text', text: pair[r.tries || r.text === pair[0] ? 1 : 0] } : null;
  }
  function fill() { const e = example(), card = onPage(); if (e) { rec(card.id)[e.key] = e.text; App.render({ harness: true }); } }

  Screens.add({
    routes: { card: { view: screen, dest: (r) => r.from || 'today', bare: true } },
    sheets: {
      hint: { view: SHEETS.hint, label: 'help.hint', modal: true },
      passage: { view: SHEETS.passage, label: 'common.source', modal: true, tall: true, long: true },
      quiz: { view: SHEETS.quiz, label: 'practice.title', modal: true, tall: true, long: true },
      about: { view: SHEETS.about, label: 'rv.about', modal: true, tall: true },
    },
    act, input,
  });
  window.Review = { view, enter, example, fill, missOf, missed, points, reopen, helped, closed, marked, hasText,
    questionOf: (card, r) => (r.page === 'done' && K.followUpFor(card) ? loc(K.followUpFor(card).q) : promptOf(askedOf(card, r))) };
})();
