/* Focus: a clock for study, and one for the time away from the phone. The rules of both are in focus.js. */
(function () {
  const { D, S, W, w, esc, C } = M, K = V.kit, { icon, pill, round, glyph, row, strips, en, seg, roll } = K, ACT = App.act, $ = (s) => document.querySelectorAll(s);
  Object.assign(W, {
    fWork: ['Pomodoro', '番茄钟'], fAway: ['Phone down', '放下手机'], fToday: ['{n} min today', '今天 {n} 分钟'], fNone: ['Not started today', '今天还没开始'], fFree: ['Any course', '不限课程'], fWhich: ['What is it for?', '学哪门课？'], fLen: ['Minutes', '分钟数'], fRound: ['Round {n} of {m}', '第 {n} 轮，共 {m} 轮'],
    fStart: ['Start', '开始'], fPause: ['Pause', '暂停'], fGo: ['Go on', '继续'], fEnd: ['End', '结束'], fOpen: ['Open the clock', '打开时钟'], fPaused: ['Paused', '已暂停'], fLess: ['Shorter', '短一点'], fMore: ['Longer', '长一点'],
    fPlan: ['For today’s cards', '复习完今天'], fPlanSet: ['Clock set to {n} minutes', '时钟定为 {n} 分钟'], fWeek: ['Seven days', '这七天'], fDay: ['Today', '今天'], fDayText: ['{n} sessions today, {m} minutes', '今天 {n} 段，共 {m} 分钟'],
    fList: ['Today’s sessions', '今天的记录'], fWhole: ['Finished', '完成'], fPart: ['Ended early', '提前结束'], fPicks: [['Picked up {n} time', 'Picked up {n} times'], '拿起 {n} 次'], fDel: ['Delete this session', '删除这段记录'], fDeleted: ['Session deleted', '记录已删除'],
    fRest: ['Rest', '休息'], fRestText: ['Get up and look at something far away.', '起来走走，看看远处。'], fAwayText: ['Put the phone face down. Each touch counts as picking it up.', '把手机扣在桌上。碰一下屏幕，就算拿起一次。'], fShort: ['Under a minute, so nothing was recorded', '不到一分钟，没有记下来'],
    fDone: ['{n} min', '{n} 分钟'], fRestDone: ['Rest is over', '休息结束'], fNextRest: ['Rest {n} minutes', '休息 {n} 分钟'], fNextWork: ['Start round {n}', '开始第 {n} 轮'], fCards: ['Cards waiting', '等着复习的卡片'], fSaved: ['Kept in today’s sessions', '已记进今天的记录'], fNoRun: ['No clock is running', '现在没有计时'],
    fRhythm: ['Rhythm', '节奏'], fRestLen: ['Rest', '休息'], fLong: ['Long rest', '长休息'], fRounds: ['Rounds before it', '几轮后长休息'], fSound: ['Sound at the end', '结束时响一声'], fOn: ['On', '开'], fOff: ['Off', '关'], fShorter: ['Less: {k}', '减少：{k}'], fLonger: ['More: {k}', '增加：{k}'], fOver: ['Time is up', '时间到了'],
  });
  const now = () => Date.now(), hm = () => new Date().toTimeString().slice(0, 5), max = () => (S.clock === 'away' ? 120 : 60), set = () => D.focusSet, LINES = 60;
  const F = { course: null, len: { work: set().work, away: 40 }, round: 1, last: null }; // what the clock is set to
  const len = () => F.len[S.clock], k = (id) => (id && D.courses.some((c) => c.id === id) ? M.course(id).k : 'k0');
  const mmss = () => Focus.clock(Focus.left(S.run, now()));
  V.clock = () => mmss().join(':');
  V.chip = () => (S.run ? `<button class="pill chip" data-act="go" data-to="running" data-tile="chip">${icon('clock')}<span class="vh">${w('fOpen')}</span><span data-clock>${V.clock()}</span></button>` : '');
  // The time in two weights: minutes are read first, seconds only watched.
  const digits = ([m, s]) => `<span class="time" role="timer"><b data-mm>${m}</b><i>:</i><i data-ss>${s}</i></span>`;
  // One line for each part of the hour. What is chosen or gone stands thick, the line of now is the longest.
  const lines = (at, n = LINES) => `<span class="mins" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < at ? 'on' : ''}${i === at - 1 ? ' at' : ''}"></i>`).join('')}</span>`;
  const beat = (n, of) => `<span class="beat" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const gone = (r) => Math.min(LINES, Math.floor((Focus.passed(r, now()) / (r.len * 60000)) * LINES) + 1);
  const what = (id) => (id && D.courses.some((c) => c.id === id) ? en(M.course(id).name) : w('fFree'));

  function clockTile() {
    const r = S.run, away = r ? r.mode === 'away' : S.clock === 'away', id = r ? r.courseId : away ? '' : F.course, c = away ? 'away' : k(id);
    if (r) return `<section class="tile clock ${c}" data-tile="clock"><span class="top"><span class="b">${r.mode === 'rest' ? w('fRest') : away ? w('fAway') : what(id)}</span>${r.mode === 'work' ? beat(r.round, set().rounds) : ''}</span>${digits(mmss())}${lines(gone(r))}
      <span class="foot"><span class="acts">${round(r.since === null ? 'play' : 'pause', w(r.since === null ? 'fGo' : 'fPause'), { act: 'f-hold' }, 'soft')}${pill(w('fEnd'), { act: 'f-end' })}</span>${round('ne', w('fOpen'), { act: 'go', to: 'running', tile: 'clock' }, 'big')}</span></section>`;
    return `<section class="tile clock ${c}" data-tile="clock"><span class="top">${away ? `<span class="b">${w('fAway')}</span>` : `<button class="pill what" data-act="sheet" data-sheet="fcourse">${what(id)}${icon('s')}</button>${beat(F.round, set().rounds)}<span class="vh">${w('fRound', { n: F.round, m: set().rounds })}</span>`}</span>${digits([M.two(len()), '00'])}
      <label class="setmin">${lines(Math.round((len() / max()) * LINES))}<span class="vh">${w('fLen')}</span><input type="range" min="5" max="${max()}" step="5" value="${len()}" data-input="fmin"></label>
      <span class="foot"><span class="acts">${round('minus', w('fLess'), { act: 'f-len', by: -5 }, 'soft')}${round('plus', w('fMore'), { act: 'f-len', by: 5 }, 'soft')}</span>${round('play', w('fStart'), { act: 'f-start', tile: 'clock' }, 'big')}</span></section>`;
  }
  // The day as 96 quarters of an hour: a session is a block in the colour of its course.
  function dayTile() {
    const s = Focus.spans(D.focus, M.TODAY), q = (i) => s.find((x) => x.from < (i + 1) * 15 && x.to > i * 15), at = Math.floor(Focus.minuteOf(hm()) / 15);
    return `<section class="tile dayt"><h2 class="b">${w('fDay')}</h2><span class="quarters" aria-hidden="true">${Array.from({ length: 96 }, (_, i) => { const x = q(i); return `<i class="${x ? 'on ' + k(x.courseId) : ''}${i === at ? ' at' : ''}"></i>`; }).join('')}</span><span class="hours" aria-hidden="true">${[0, 6, 12, 18, 24].map((h) => `<span>${h}</span>`).join('')}</span><span class="vh">${w('fDayText', { n: s.length, m: Focus.sum(Focus.of(D.focus, M.TODAY)) })}</span></section>`;
  }
  V.week = () => {
    const l = Focus.week(D.focus, M.TODAY), top = Math.max(60, ...l.map((x) => x.n)), name = (d) => new Intl.DateTimeFormat(S.lang === 'zh' ? 'zh-CN' : 'en', { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
    return `<section class="tile weekt"><h2 class="b">${w('fWeek')}</h2><ol>${l.map((x) => `<li class="${x.date === M.TODAY ? 'at' : ''}"><span class="col" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i class="${x.n > ((7 - i) * top) / 8 ? 'on' : ''}"></i>`).join('')}</span><span class="wd" aria-hidden="true">${name(x.date)}</span><span class="vh">${esc(I18n.date(x.date))}, ${w('fDone', { n: x.n })}</span></li>`).join('')}</ol></section>`;
  };
  V.focus = () => {
    if (F.course === null) { const c = C(S.order.find((id) => !S.done.includes(id))); F.course = c ? c.courseId : ''; } // the course that is asked first today
    const today = Focus.of(D.focus, M.TODAY), n = Focus.sum(today), need = M.minutes(F.course);
    return `<header class="head"><h1 data-big>${t('nav.focus')}<br><span>${n ? w('fToday', { n }) : w('fNone')}</span></h1><div class="tools">${round('dots', w('fRhythm'), { act: 'sheet', sheet: 'rhythm' }, 'tilec')}</div></header>
      ${S.run ? '' : seg(t('nav.focus'), 'f-mode', [['work', w('fWork'), 'clock'], ['away', w('fAway'), 'device']], S.clock)}
      <div class="fboard">${clockTile()}<div class="fside">${!S.run && S.clock === 'work' && need ? `<button class="tile num plan" data-act="f-plan" data-v="${need}"><span class="b">${w('fPlan')}</span><span class="n">${roll('fplan', need)}<span class="unit">${w('min')}</span></span></button>` : ''}${dayTile()}${V.week()}</div></div>
      ${strips(today.slice().reverse().map((x) => row({ no: x.mode === 'away' ? icon('device') : x.courseId ? M.course(x.courseId).badge : icon('clock'), text: `${esc(x.at)}<span class="gap"></span>${w('fDone', { n: x.minutes })}`, sub: `${w(x.whole ? 'fWhole' : 'fPart')}${x.mode === 'away' ? `, ${w('fPicks', { n: x.picks })}` : ''}`, end: `<span class="vh">${w('fDel')}</span>${icon('close')}`, o: { act: 'f-del', id: x.id }, cls: x.courseId ? k(x.courseId) + ' dotc' : '' })), w('fList'))}`;
  };

  // ---------- the clock as a page ----------
  V.cls.running = () => { const r = S.run || F.last || {}; return 'run ' + (r.mode === 'away' ? 'away' : r.mode === 'rest' ? 'k0' : k(r.courseId)); };
  V.running = () => {
    const r = S.run, bar = (title) => `<header class="bar fade">${round('s', w('close'), { act: 'close' }, 'soft')}<h1 class="b nm" tabindex="-1">${title}</h1>`;
    if (r) return `${bar(r.mode === 'rest' ? w('fRest') : r.mode === 'away' ? w('fAway') : what(r.courseId))}${r.mode === 'work' ? `${beat(r.round, set().rounds)}<span class="vh">${w('fRound', { n: r.round, m: set().rounds })}</span>` : ''}</header>
      <div class="scroll" data-scroll="running"><div class="leaf face1" data-face>${digits(mmss())}${r.mode === 'work' ? '' : `<p class="say1">${w(r.mode === 'rest' ? 'fRestText' : 'fAwayText')}</p>`}${lines(gone(r))}</div></div>
      <div class="runfoot fade">${round(r.since === null ? 'play' : 'pause', w(r.since === null ? 'fGo' : 'fPause'), { act: 'f-hold' }, 'big')}<span class="b" aria-live="polite" data-mark>${r.since === null ? w('fPaused') : r.mode === 'away' ? w('fPicks', { n: r.picks }) : ''}</span>${pill(w('fEnd'), { act: 'f-end' })}</div>`;
    const l = F.last; if (!l) return `${bar(w('fNoRun'))}</header><div class="scroll" data-scroll="running"><div class="leaf"><div class="acts">${pill(w('fStart'), { act: 'f-start' }, 'on')}</div></div></div>`;
    const wait = S.order.filter((id) => !S.done.includes(id) && C(id) && (!l.courseId || C(id).courseId === l.courseId)).slice(0, 3), n = l.next;
    return `${bar(l.mode === 'rest' ? w('fRest') : l.mode === 'away' ? w('fAway') : what(l.courseId))}</header><div class="scroll" data-scroll="running"><div class="leaf after">
      <div><p class="time"><b>${l.mode === 'rest' ? '00' : M.two(l.minutes)}</b><i>:</i><i>00</i></p><p class="say1">${l.mode === 'rest' ? w('fRestDone') : l.minutes ? `${w('fSaved')}${l.mode === 'away' ? `<br>${w('fPicks', { n: l.picks })}` : ''}` : w('fShort')}</p>
      <div class="acts">${l.mode === 'away' ? '' : pill(n.mode === 'rest' ? w('fNextRest', { n: n.len }) : w('fNextWork', { n: n.round }), { act: 'f-next' }, 'on')}${pill(w('close'), { act: 'close' })}</div></div>
      ${wait.length ? `<div>${strips(wait.map((id) => row({ no: glyph(C(id).state), text: en(M.prompt(id)), sub: t('state.' + C(id).state), o: { act: 'open-card', id, tile: 'fw-' + id } })), w('fCards'))}</div>` : ''}</div></div>`;
  };

  // ---------- running ----------
  function start(o) { S.run = Focus.begin(now(), hm(), { courseId: '', round: 1, ...o }); App.drawNav(); App.keep(); }
  function show() { if (S.view === 'focus') App.drawBase(); App.drawNav(); const l = App.top(); if (l && l.route.kind === 'running') App.redraw(); }
  // The end, by itself or by hand. The clock may have run out while the page was closed; it counts all the same.
  function finish(by) {
    const r = S.run, rec = Focus.record(r, now(), M.TODAY); if (rec) D.focus.push({ id: Store.newId('f'), ...rec });
    F.last = { mode: r.mode, courseId: r.courseId, minutes: rec ? rec.minutes : 0, picks: r.picks, next: { ...Focus.next(r, set()), courseId: r.courseId } }; F.round = F.last.next.round; S.run = null;
    if (!by && set().sound) ring(); App.keep();
    const l = App.top(); if (l && l.route.kind === 'running') App.flip(l, () => {}); else { show(); if (l) App.redraw(); App.say(by ? (rec || r.mode === 'rest' ? w('fSaved') : w('fShort')) : w('fOver')); } if (l && S.view === 'focus') App.drawBase(); App.drawNav();
  }
  function ring() { try { const a = new AudioContext(), g = a.createGain(); g.connect(a.destination); g.gain.setValueAtTime(0.12, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 1.6); [523, 784].forEach((f, i) => { const o = a.createOscillator(); o.frequency.value = f; o.connect(g); o.start(a.currentTime + i * 0.22); o.stop(a.currentTime + 1.7); }); } catch { /* a browser without sound */ } }
  const put = (sel, x) => $(sel).forEach((e) => { if (e.textContent !== x) e.textContent = x; });
  function tick() {
    const r = S.run; if (!r) return; if (!Focus.left(r, now())) return finish(false);
    const [m, s] = mmss(); put('[data-clock]', `${m}:${s}`); put('[data-mm]', m); put('[data-ss]', s); const n = gone(r);
    $('.clock > .mins, .face1 > .mins').forEach((e) => { if (e.dataset.n !== String(n)) { e.dataset.n = n; [...e.children].forEach((x, i) => { x.className = `${i < n ? 'on' : ''}${i === n - 1 ? ' at' : ''}`; }); } });
  }
  setInterval(tick, 250);
  App.skip = (n) => { if (!S.run) return App.say(w('fNoRun')); Focus.skip(S.run, n); tick(); };
  // Picked up: the screen was touched, or the page was looked at again.
  const picked = () => { const r = S.run; if (!r || r.mode !== 'away' || r.since === null || now() - r.since < 1500) return; r.picks += 1; App.keep(); put('[data-mark]', w('fPicks', { n: r.picks })); if (navigator.vibrate) navigator.vibrate(8); };
  App.root.addEventListener('pointerdown', (ev) => { if (ev.target.closest('[data-face]')) picked(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) picked(); });

  const length = (n) => { F.len[S.clock] = App.clamp(n, 5, max()); const p = App.root.querySelector('.clock'); if (!p) return; put('.clock [data-mm]', M.two(len())); const at = Math.round((len() / max()) * LINES); [...p.querySelector('.mins').children].forEach((x, i) => { x.className = `${i < at ? 'on' : ''}${i === at - 1 ? ' at' : ''}`; }); const f = p.querySelector('input'); if (+f.value !== len()) f.value = len(); };
  App.typed.fmin = (el) => { length(+el.value); if (navigator.vibrate) navigator.vibrate(3); };
  App.runFor = (o, el) => { if (S.run) return App.open({ kind: 'running' }, el); start(o); App.open({ kind: 'running' }, el); };
  Object.assign(ACT, {
    'f-mode'(el) { S.clock = el.dataset.v; App.drawBase(); }, 'f-len'(el) { length(len() + +el.dataset.by); },
    'f-start'(el) { const l = App.top(); start({ mode: S.clock, len: len(), courseId: S.clock === 'away' ? '' : F.course || '', round: F.round }); if (l && l.route.kind === 'running') return show(); App.open({ kind: 'running' }, el.closest('.clock') || el); if (S.view === 'focus') setTimeout(() => { if (App.top()) App.drawBase(); }, 700); },
    'f-hold'() { const r = S.run; if (!r) return; Focus[r.since === null ? 'go' : 'pause'](r, now()); show(); }, 'f-end'() { if (S.run) finish(true); }, 'f-next'() { const n = F.last.next; App.flip(App.top(), () => start(n)); },
    'f-plan'(el) { length(Math.ceil(+el.dataset.v / 5) * 5); App.say(w('fPlanSet', { n: len() })); }, 'f-course'(el) { F.course = el.dataset.v; App.shutSheet(); App.drawBase(); },
    'f-del'(el) { App.undoable(w('fDeleted'), () => { D.focus = D.focus.filter((x) => x.id !== el.dataset.id); }); },
    'f-set'(el) { const { key, by, v } = el.dataset, s = set(), lim = { work: [5, 60], rest: [1, 30], long: [5, 60], rounds: [2, 8] }[key]; if (key === 'sound') s.sound = v === 'on'; else s[key] = App.clamp(s[key] + +by, ...lim); if (key === 'work') F.len.work = s.work; F.round = Math.min(F.round, s.rounds); if (S.view === 'focus') App.drawBase(); App.sheet({ sheet: 'rhythm' }); },
  });
  V.sheets.fcourse = (x, head) => `${head(w('fWhich'))}<div class="strips"><ol>${D.courses.map((c) => { const y = M.course(c.id); return row({ no: y.badge, text: en(y.name), end: F.course === c.id ? icon('check') : '', cls: y.k, o: { act: 'f-course', v: c.id } }); }).join('')}${row({ no: icon('clock'), text: w('fFree'), end: F.course ? '' : icon('check'), o: { act: 'f-course', v: '' } })}</ol></div>`;
  V.sheets.rhythm = (x, head) => { const s = set(), step = (key, l, by) => `<div class="steprow"><span class="b">${w(l)}</span>${round('minus', w('fShorter', { k: w(l) }), { act: 'f-set', key, by: -by }, 'tilec')}<span class="n">${roll('fs-' + key, s[key])}</span>${round('plus', w('fLonger', { k: w(l) }), { act: 'f-set', key, by }, 'tilec')}</div>`; return `${head(w('fRhythm'))}${step('work', 'fWork', 5)}${step('rest', 'fRestLen', 1)}${step('long', 'fLong', 5)}${step('rounds', 'fRounds', 1)}<div class="opt"><span class="b">${w('fSound')}</span>${seg(w('fSound'), 'f-set', [['on', w('fOn')], ['off', w('fOff')]], s.sound ? 'on' : 'off', { key: 'sound' })}</div>`; };
})();
