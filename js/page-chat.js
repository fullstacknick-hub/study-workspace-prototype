/* The conversation in the middle of the bar. It answers from the student's passages, counts what is worth doing next, and opens it. */
(function () {
  const { D, S, W, w, esc, C, P } = M, K = V.kit, { icon, pill, round, ai, srcDots, row, strips, en, orb } = K, ACT = App.act;
  Object.assign(W, {
    chHello: ['What would you like to understand?', '想弄懂什么？'], chNow: ['Worth doing now', '现在值得做的'], chTry: ['Ask your sources', '问问资料'], chSay: ['What would you like to know?', '想问什么？'], chScope: [['{n} course', '{n} courses'], '{n} 门课'], chSend: ['Send', '发送'], chNew: ['Start over', '重新开始'], chNewDone: ['Conversation cleared', '对话已清空'],
    chReads: ['What it can read', '它能看什么'], chNever: ['It never reads your account, your keys or what your group wrote.', '账号、密钥和小组写的内容，它从不读取。'], chOpenC: ['Can be read', '可以看'], chShutC: ['Never read', '不看'],
    chDue: [['{n} card is due', '{n} cards are due'], '有 {n} 张卡片要复习'], chDue1: ['Start with the first', '从第一张开始'], chStuck: ['One passage was missed on {n} days', '有一段原文，{n} 天都没答上'], chStuck1: ['Read it again', '再读一遍'], chUnread: [['{n} card was never reviewed', '{n} cards were never reviewed'], '有 {n} 张卡片还没复习过'], chUnread1: ['See them in the graph', '在图谱里看'], chLost: ['You marked a card as not understood', '有一张卡片你标了没看懂'], chLost1: ['Back to its passage', '回到原文'],
    chHold: ['This is a card that is asked today. Try it first; its hints open one at a time.', '这是今天要问你的卡片。先自己试试，提示会一级一级打开。'], chOpenCard: ['Open the card', '打开卡片'],
    chFocus: ['Set to {n} minutes. The clock starts when you press.', '定好 {n} 分钟，按下就开始计时。'], chFocus1: ['Start the clock', '开始计时'], chRuns: ['A clock is already running.', '时钟已经在走了。'], chExam: ['{c}: {n} days until the exam.', '{c}：离考试 {n} 天。'], chOpenDates: ['Change the date', '修改日期'], chExam0: ['No course has an exam date yet.', '还没有课程填考试日期。'], chToday: [['{n} card for today, about {m} minutes.', '{n} cards for today, about {m} minutes.'], '今天 {n} 张卡片，大约 {m} 分钟。'], chToday0: ['Nothing is left for today.', '今天的都复习完了。'],
    chWeak: [['{n} card is not clear to you yet.', '{n} cards are not clear to you yet.'], '有 {n} 张卡片还没弄懂。'], chWeak0: ['No card is marked as not understood.', '没有标为没看懂的卡片。'], chGraph: ['The graph shows how your material is connected.', '图谱里能看到资料之间怎么连着。'], chGraph1: ['Open the graph', '打开图谱'], chMine: ['In your words', '你的说法'],
  });
  const lib = App.lib, find = (id) => D.chat.find((x) => x.id === id), due = (c) => c && S.order.includes(c.id) && !S.done.includes(c.id);
  const chatPage = () => { const l = App.top(); return l && l.route.kind === 'chat' ? l : null; };
  // Words come one after another, only the first time an answer is shown.
  const spell = (html, on) => { if (!on || App.calm()) return html; let i = 0; return html.replace(/<[^>]+>|&\w+;|[\u3400-\u9fff]{1,2}[，。；：！？、）”]*|[^\s<&\u3400-\u9fff]+/g, (x) => (x[0] === '<' ? x : `<span class="wd1" style="--i:${i++}">${x}</span>`)); };

  // What a turn answers: its words, the passages they come from, and what can be done next. Made from the data every time.
  function reply(x) {
    const go = (l, o, cls = 'on') => pill(w(l), o, cls), out = (text, acts = '', more = '') => ({ text: [{ t: text, at: [] }], acts, more });
    if (x.kind === 'focus') return S.run ? out(w('chRuns'), go('fOpen', { act: 'go', to: 'running', tile: 'c-run' })) : out(w('chFocus', { n: x.minutes }), go('chFocus1', { act: 'chat-focus', id: x.id, tile: 'c-run' }));
    if (x.kind === 'exam') { const l = D.courses.map((c) => M.course(c.id)).filter((c) => c.exam !== null).sort((a, b) => a.exam - b.exam); return l.length ? { text: l.map((c) => ({ t: w('chExam', { c: c.name, n: c.exam }), at: [] })), acts: go('chOpenDates', { act: 'go', to: 'course', id: l[0].id, tile: 'c-exam' }), more: '' } : out(w('chExam0')); }
    if (x.kind === 'today') { const l = S.order.filter((id) => !S.done.includes(id)); return l.length ? out(w('chToday', { n: l.length, m: M.minutes() }), go('chDue1', { act: 'open-card', id: l[0], tile: 'c-due' }) + go('chFocus1', { act: 'chat-focus', id: x.id, tile: 'c-run' }, ''), lib.cards(l.slice(0, 3).map(C))) : out(w('chToday0')); }
    if (x.kind === 'stuck') { const l = D.cards.filter((c) => c.state === 'confused' || c.state === 'practicing'); return l.length ? out(w('chWeak', { n: l.length }), '', lib.cards(l.slice(0, 4))) : out(w('chWeak0')); }
    if (x.kind === 'graph') return out(w('chGraph'), go('chGraph1', { act: 'go', to: 'graph', id: '', tile: 'c-graph' }));
    const same = lib.cardOf(x.q); if (due(same)) return out(w('chHold'), go('chOpenCard', { act: 'open-card', id: same.id, tile: 'c-card' }));
    if (S.queue.some((y) => y.q === x.q)) return out(w('offA'));
    const { a, ids, held, near, found } = lib.answer(x.q, ''), acts = `${same ? go('isCard', { act: 'open-card', id: same.id, tile: 'c-card' }, '') : a || near.length ? go('toCard', { act: 'chat-card', id: x.id }) : ''}${a ? go('toNote', { act: 'chat-note', id: x.id }, '') + go('edit', { act: 'chat-edit', id: x.id }, '') : ''}`;
    if (a) return { ids, ai: true, text: a.answer.map((y) => ({ t: M.local(y.text), at: y.anchors })), acts, more: lib.terms(Finder.named(D, x.q)) };
    return { text: [{ t: w(held ? 'neverA' : near.length ? 'noAns' : 'noHit'), at: [] }], acts, more: near.length ? strips(near.slice(0, 3).map(lib.passage), w('passagesH')) + lib.terms(Finder.named(D, x.q)) + lib.cards(found.cards.slice(0, 2).map((h) => h.rec).filter((c) => !due(c))) : '' };
  }
  function turn(x, r) {
    const wait = r.wait === x.id, y = wait ? null : reply(x), fresh = r.fresh === x.id;
    return `<section class="talkturn" data-turn="${x.id}"><p class="me1">${esc(x.q)}</p>${wait ? `<div class="think" role="status">${orb(2, 'busy')}<span class="b">${w('thinking')}</span></div>` : `<div class="it">${y.ai ? ai(w(x.mine ? 'edited' : 'answered'), srcDots(y.ids)) : ''}
      ${r.edit === x.id ? `<label class="well"><span class="b">${w('chMine')}</span><textarea data-f="mine" rows="4">${esc(r.v.mine)}</textarea></label><div class="acts">${pill(w('save'), { act: 'chat-save', id: x.id }, 'on')}</div>` : x.mine ? `<p class="voice">${esc(x.mine)}</p>` : y.text.map((p) => `<p class="voice">${spell(en(p.t), fresh)} ${p.at.map((i) => `<button class="cite" data-act="source" data-pid="${i}" aria-label="${esc(M.anchor(i))}">${y.ids.indexOf(i) + 1}</button>`).join('')}</p>`).join('')}
      ${r.edit === x.id ? '' : `${y.more}<div class="acts">${y.acts}</div>`}</div>`}</section>`;
  }
  const NOTE = { due: (n) => ({ act: 'open-card', id: n.card }), stuck: (n) => ({ act: 'source', pid: n.passage }), unread: (n) => ({ act: 'go', to: 'graph', id: n.course }), lost: (n) => ({ act: 'source', pid: n.passage }) };
  const NOTE_ICON = { due: 'day', stuck: 'undo', unread: 'graph', lost: 'problem' }, cap = (s) => s[0].toUpperCase() + s.slice(1);
  V.cls.chat = () => 'chat';
  V.chat = (r) => {
    r.v = r.v || { q: '' }; const list = D.chat, tries = D.ai.asks.filter((a) => a.answer.every((x) => x.anchors.every((i) => P(i))) && !due(lib.cardOf(a.q))).slice(0, 4);
    const start = `<div class="hello">${orb(4)}<h1 class="voice big" tabindex="-1">${w('chHello')}</h1></div><div class="two-col"><div>${strips(Talk.notices(D, M.TODAY).map((n) => row({ no: icon(NOTE_ICON[n.key]), text: w('ch' + cap(n.key), n.p), sub: w(`ch${cap(n.key)}1`), o: { ...NOTE[n.key](n), tile: 'cn-' + n.key } })), w('chNow'))}</div><div>${tries.length ? strips(tries.map((a) => row({ no: icon('ne'), text: en(M.local(a.q)), end: '', o: { act: 'chat-ask', v: M.local(a.q) } })), w('chTry')) : ''}</div></div>`;
    return `<header class="bar fade">${round('close', w('close'), { act: 'close' }, 'tilec')}<span class="b nm">${t('nav.chat')}</span>${list.length ? round('undo', w('chNew'), { act: 'chat-new' }, 'tilec') : ''}</header>
      <div class="scroll" data-scroll="chat"><div class="leaf talk">${list.length ? `<h1 class="vh" tabindex="-1">${t('nav.chat')}</h1>${list.map((x) => turn(x, r)).join('')}` : start}</div></div>
      <div class="dock fade"><div class="say2"><textarea data-f="q" data-enter="chat-go" rows="1" aria-label="${w('chSay')}" placeholder="${w('chSay')}">${esc(r.v.q)}</textarea>
        <div class="tools2">${round('plus', w('add'), { act: 'go', to: 'add', tile: 'c-add' }, 'bare')}<button class="pill bare" data-act="sheet" data-sheet="reads"><span class="vh">${w('chReads')}</span>${icon('books')}${w('chScope', { n: D.courses.filter((c) => !c.neverSend).length })}</button>${round('n', w('chSend'), { act: 'chat-go' }, 'send' + (r.v.q.trim() ? '' : ' wait'))}</div></div></div>`;
  };
  App.typed.chat = (el, r) => { const b = App.top().in.querySelector('[data-act=chat-go]'); if (b) b.classList.toggle('wait', !r.v.q.trim()); };
  const toEnd = (l) => { const s = l.in.querySelector('.scroll'), last = s.querySelector('.talkturn:last-child'); if (last) s.scrollTo({ top: last.offsetTop - 12, behavior: App.calm() ? 'auto' : 'smooth' }); };
  function send(q) {
    const l = chatPage(), r = l.route; q = q.trim(); if (!q) return App.say(w('write')); if (r.wait) return;
    const hit = lib.prepared(q) ? null : Talk.intent(q), x = { id: Store.newId('q'), q, at: M.TODAY, kind: hit ? hit.kind : 'ask', minutes: hit && hit.kind === 'focus' ? hit.minutes || D.focusSet.work : 0 };
    D.chat.push(x); r.v.q = ''; r.edit = null; if (!hit && !S.online && !due(lib.cardOf(q)) && !S.queue.some((y) => y.q === q)) S.queue.push({ q, kind: 'question' });
    const done = () => { r.wait = null; r.fresh = x.id; if (App.top() === l) { App.redraw(); toEnd(l); } r.fresh = null; }; if (hit || !S.online) { done(); return App.keep(); }
    r.wait = x.id; App.redraw(); toEnd(l); App.keep(); setTimeout(done, App.calm() ? 300 : 1200);
  }
  const passageOf = (x) => { const a = lib.answer(x.q, ''); return a.a ? a.ids[0] : (a.near[0] || {}).id; };
  Object.assign(ACT, {
    'chat-go'() { send(chatPage().route.v.q); const f = App.top().in.querySelector('textarea[data-f=q]'); if (f) f.focus({ preventScroll: true }); }, 'chat-ask'(el) { send(el.dataset.v); },
    'chat-new'() { App.undoable(w('chNewDone'), () => { D.chat = []; }); }, 'chat-card'(el) { const x = find(el.dataset.id), pid = passageOf(x); if (pid) lib.made(x.q, pid, 'confused'); },
    'chat-note'(el) { const x = find(el.dataset.id), a = lib.answer(x.q, ''); lib.note(x.q, a, x.mine); }, 'chat-edit'(el) { const r = App.top().route, x = find(el.dataset.id); r.edit = x.id; r.v.mine = x.mine || reply(x).text.map((p) => p.t).join('\n'); App.redraw(); const f = App.top().in.querySelector('[data-f=mine]'); if (f) f.focus(); },
    'chat-save'(el) { const r = App.top().route, x = find(el.dataset.id); x.mine = r.v.mine.trim() || null; r.edit = null; App.redraw(); }, 'chat-focus'(el) { const x = find(el.dataset.id); App.runFor({ len: x.minutes || Math.min(60, Math.max(5, M.minutes())) }, el); },
    'read-course'(el) { const c = D.courses.find((x) => x.id === el.dataset.id); c.neverSend = !c.neverSend; if (chatPage()) App.redraw(); App.sheet({ sheet: 'reads' }); },
  });
  V.sheets.reads = (x, head) => `${head(w('chReads'))}<div class="strips"><ol>${D.courses.map((x1) => { const c = M.course(x1.id); return row({ no: c.badge, text: en(c.name), sub: w(c.never ? 'chShutC' : 'chOpenC'), end: icon(c.never ? 'close' : 'check'), cls: c.k, o: { act: 'read-course', id: c.id } }); }).join('')}</ol></div><p class="note">${w('sendsText')} ${w('chNever')}</p>`;
})();
