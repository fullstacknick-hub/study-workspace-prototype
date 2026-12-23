/* Focus: a clock for study, and one for the time away from the phone. The rules of both are in focus.js. */
(function () {
  const { D, S, W, w, esc, C } = M, K = V.kit, { icon, pill, round, glyph, row, strips, en, seg, roll } = K, ACT = App.act, $ = (s) => document.querySelectorAll(s);
  Object.assign(W, {
    fWork: ['Pomodoro', '番茄钟'], fAway: ['Phone down', '放下手机'], fToday: ['{n} min today', '今天 {n} 分钟'], fNone: ['Not started today', '今天还没开始'], fFree: ['Any course', '不限课程'], fWhich: ['What is it for?', '学哪门课？'], fRound: ['Round {n} of {m}', '第 {n} 轮，共 {m} 轮'],
    fStart: ['Start', '开始'], fPause: ['Pause', '暂停'], fGo: ['Go on', '继续'], fEnd: ['End', '结束'], fOpen: ['Open the clock', '打开时钟'], fPaused: ['Paused', '已暂停'], wWork: ['Minutes of study', '学几分钟'], wRest: ['Minutes of rest', '休息几分钟'], wAway: ['Minutes without the phone', '放下几分钟'], fSayWork: ['Study {n} min, rest {m} min', '学 {n} 分钟，歇 {m} 分钟'], fSayAway: ['Phone down for {n} min', '放下 {n} 分钟'], fMinute: ['Minute {n} of {m}', '第 {n} 分钟，共 {m} 分钟'],
    fDo: ['Study with the clock on', '边计时，边学'], fDoCards: [['Review {n} card', 'Review {n} cards'], '复习 {n} 张卡片'], fDoRead: ['Read on', '接着读'], fTimed: ['{n} min on the clock', '计时 {n} 分钟'], fPick: ['Choose something to read', '去资料库选一份资料'], fTake: ['Take one question with you', '放下手机前，带走一个问题'], fTakeText: ['Think it through without the screen. Afterwards, write it down here.', '不看屏幕，想想怎么讲。时间到了，再回来写。'], fOther: ['Another one', '换一个'], fWeek: ['Seven days', '这七天'], 
    fList: ['Today’s sessions', '今天的记录'], fWhole: ['Finished', '完成'], fPart: ['Ended early', '提前结束'], fPicks: [['Picked up {n} time', 'Picked up {n} times'], '拿起 {n} 次'], fDel: ['Delete this session', '删除这段记录'], fDeleted: ['Session deleted', '记录已删除'],
    fRest: ['Rest', '休息'], fRestText: ['Get up and look at something far away.', '起来走走，看看远处。'], fAwayText: ['Put the phone face down. The level falls as time passes; each time you pick it up leaves a line.', '把手机扣在桌上。时间过去，水位就降；每拿起一次，就留下一道线。'], fShort: ['Under a minute, so nothing was recorded', '不到一分钟，没有记下来'],
    fDone: ['{n} min', '{n} 分钟'], fRestDone: ['Rest is over', '休息结束'], fNextRest: [['Rest {n} minute', 'Rest {n} minutes'], '休息 {n} 分钟'], fNextWork: ['Start round {n}', '开始第 {n} 轮'], fCards: ['Cards waiting', '等着复习的卡片'], fSaved: ['Kept in today’s sessions', '已记进今天的记录'], fNoRun: ['No clock is running', '现在没有计时'],
    fRhythm: ['Rhythm', '节奏'], fRestLen: ['Rest', '休息'], fLong: ['Long rest', '长休息'], fRounds: ['Rounds before it', '几轮后长休息'], fSound: ['Sound at the end', '结束时响一声'], fOn: ['On', '开'], fOff: ['Off', '关'], fShorter: ['Less: {k}', '减少：{k}'], fLonger: ['More: {k}', '增加：{k}'], fOver: ['Time is up', '时间到了'],
  });
  const now = () => Date.now(), hm = () => new Date().toTimeString().slice(0, 5), set = () => D.focusSet;
  const F = { course: null, len: { work: set().work, away: 40 }, round: 1, last: null, take: 0 }; // what the clock is set to
  const len = () => F.len[S.clock], k = (id) => (id && D.courses.some((c) => c.id === id) ? M.course(id).k : 'k0');
  const mmss = () => Focus.clock(Focus.left(S.run, now()));
  V.clock = () => mmss().join(':');
  V.chip = () => (S.run ? `<button class="pill chip" data-act="go" data-to="running" data-tile="chip">${icon('clock')}<span class="vh">${w('fOpen')}</span><span data-clock>${V.clock()}</span></button>` : '');
  // The time in two weights: minutes are read first, seconds only watched.
  const digits = ([m, s]) => `<span class="time${S.run && S.run.len > 99 ? ' long' : ''}" role="timer"><b data-mm>${m}</b><i>:</i><i data-ss>${s}</i></span>`;
  const beat = (n, of) => `<span class="beat" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  // A dial with a tick for each minute. What is gone lies round it as an arc.
  const TURN = 2 * Math.PI * 93, arc = (r) => TURN * (1 - Focus.passed(r, now()) / (r.len * 60000));
  const dial = (r) => { const at = Focus.minute(r, now()); return `<div class="ringd"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle class="track" r="93"/><circle class="gone" r="93" transform="rotate(-90)" stroke-dasharray="${TURN}" stroke-dashoffset="${arc(r)}"/>${Array.from({ length: r.len }, (_, i) => `<line y1="${i % 5 ? -80 : -76}" y2="-84" transform="rotate(${(i * 360) / r.len})" class="${i <= at ? 'on' : ''}"/>`).join('')}</svg>${digits(mmss())}</div>`; };
  // Time as water: it stands as high as there are minutes left. A scale says how many, and each time the phone was
  // picked up leaves a line at its height. The surface is flat; it is only moved by what the student does.
  const surface = (h, a = 0) => { const y = 100 - h * 100; return `M0 ${y + a}C30 ${y + a} 30 ${y - a} 50 ${y - a}S70 ${y + a} 100 ${y + a}V101H0Z`; };
  const lines = (r) => (r.marks || []).map((m) => `<i class="line" style="--h:${1 - (m + 0.5) / r.len}"></i>`).join('');
  const cut = (a, h) => Math.abs(a - h) < 0.045; // a number that the surface would cut through is left out
  const water = (h, len, inside = '', marks = '') => `<div class="water" data-h="${h}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${surface(h)}"/></svg><div class="over"><div class="scale" aria-hidden="true">${Focus.scale(len).map((n) => `<i class="${cut(n / len, h) ? 'cut' : ''}" style="--h:${n / len}">${n}</i>`).join('')}</div><div data-lines aria-hidden="true">${marks}</div>${inside}</div></div>`;
  const pool = (r, inside) => water(Focus.level(r, now()), r.len, inside, lines(r));
  function rise(el, h) { el.dataset.h = h; el.querySelector('path').setAttribute('d', surface(h, el.wave ? el.wave.x : 0)); el.querySelectorAll('.scale i').forEach((e) => e.classList.toggle('cut', cut(+e.style.getPropertyValue('--h'), h))); }
  // It moves once and comes to rest. The one spring that is let swing, because water does.
  function stir(el, by) { if (App.calm() || !el) return; if (!el.wave) el.wave = new App.Spring(0, () => { if (el.isConnected) rise(el, +el.dataset.h); }, { k: 110, z: 0.17, eps: 0.02 }); el.wave.to(0, App.clamp(el.wave.v + by, -60, 60)); }


  // ---------- the wheels ----------
  // Numbers on the rim of a wheel. It is turned with a finger, runs on with its speed and stops on a number; a touch on a
  // number brings it to the middle. The place on the rim is worked out by CSS from --x (focus.css).
  const WHEEL = {
    work: { min: 5, max: 60, step: 5, says: 'wWork', get: () => F.len.work, set: (v) => { F.len.work = set().work = v; } },
    rest: { min: 1, max: 30, step: 1, says: 'wRest', get: () => set().rest, set: (v) => { set().rest = v; } },
    away: { min: 5, max: 120, step: 5, says: 'wAway', get: () => F.len.away, set: (v) => { F.len.away = v; } },
  };
  const STEP = 15, SEEN = 4, indexOf = (o, v) => (v - o.min) / o.step, last = (o) => indexOf(o, o.max);
  const wheel = (name, side) => { const o = WHEEL[name], x = indexOf(o, o.get()); return `<div class="wheel ${side}" data-wheel="${name}" role="slider" tabindex="0" aria-orientation="vertical" aria-label="${w(o.says)}" aria-valuemin="${o.min}" aria-valuemax="${o.max}" aria-valuenow="${o.get()}" aria-valuetext="${w('fDone', { n: o.get() })}" style="--x:${x}"><div class="rim">${Array.from({ length: last(o) + 1 }, (_, i) => `<span style="--i:${i}" ${Math.abs(i - x) > SEEN ? 'hidden' : ''} aria-hidden="true">${M.two(o.min + i * o.step)}</span>`).join('')}</div></div>`; };
  const saysLen = () => (S.clock === 'away' ? w('fSayAway', { n: F.len.away }) : w('fSayWork', { n: F.len.work, m: set().rest }));
  function turn(el, x) {
    const o = WHEEL[el.dataset.wheel], i = App.clamp(Math.round(x), 0, last(o)), v = o.min + i * o.step; el.style.setProperty('--x', x); [...el.firstElementChild.children].forEach((e, j) => { e.hidden = Math.abs(j - x) > SEEN; });
    if (v === o.get()) return; o.set(v); el.setAttribute('aria-valuenow', v); el.setAttribute('aria-valuetext', w('fDone', { n: v })); put('.clock [data-len]', saysLen()); if (el.dataset.wheel === 'work') put('[data-worklen]', w('fTimed', { n: v })); if (navigator.vibrate) navigator.vibrate(3);
    const f = el.parentElement.querySelector('.water'); if (f) { if (App.calm()) rise(f, v / o.max); else { if (!f.fill) f.fill = new App.Spring(+f.dataset.h, (h) => rise(f, h)); f.fill.to(v / o.max); stir(f, 14); } }
  }
  function spin(el, to, v = 0) {
    const o = WHEEL[el.dataset.wheel], goal = App.clamp(Math.round(to), 0, last(o)); if (el.run) el.run.stop(); App.keep(); if (App.calm()) return turn(el, goal);
    el.run = new App.Spring(+el.style.getPropertyValue('--x'), (x) => { if (el.isConnected) turn(el, x); }, { k: 300, z: 0.88, eps: 0.002 }); el.run.to(goal, v);
  }
  App.root.addEventListener('pointerdown', (ev) => {
    const el = ev.target.closest('[data-wheel]'); if (!el || ev.button) return; if (el.run) el.run.stop(); el.setPointerCapture(ev.pointerId);
    // px between two numbers in the middle of the rim
    const o = WHEEL[el.dataset.wheel], R = parseFloat(getComputedStyle(el, '::before').height) / 2, one = (R * STEP * Math.PI) / 180, x0 = +el.style.getPropertyValue('--x'), y0 = ev.clientY; let y = y0, at = ev.timeStamp, v = 0;
    const move = (e) => { v = ((e.clientY - y) / one / Math.max(1, e.timeStamp - at)) * 1000; y = e.clientY; at = e.timeStamp; let x = x0 + (y - y0) / one; const over = x < 0 ? x : Math.max(0, x - last(o)); x -= over * 0.7; turn(el, x); };
    const up = (e) => {
      ['pointermove', 'pointerup', 'pointercancel'].forEach((k) => el.removeEventListener(k, k === 'pointermove' ? move : up));
      if (Math.abs(y - y0) < 6) { const b = el.getBoundingClientRect(), a = Math.asin(App.clamp((b.top + b.height / 2 - e.clientY) / R, -1, 1)); return spin(el, x0 + (e.type === 'pointerup' ? (a * 180) / Math.PI / STEP : 0)); }
      if (e.timeStamp - at > 80) v = 0; v = App.clamp(v, -24, 24); spin(el, +el.style.getPropertyValue('--x') + v * 0.14, v);
    };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  App.root.addEventListener('keydown', (ev) => {
    const el = ev.target.closest && ev.target.closest('[data-wheel]'); if (!el) return; const o = WHEEL[el.dataset.wheel], by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 3, PageDown: -3, Home: -1e3, End: 1e3 }[ev.key]; if (!by) return; ev.preventDefault(); spin(el, (el.run && el.run.raf ? el.run.goal : indexOf(o, o.get())) + by); // a second key counts from where the first one leads
  });
  const what = (id) => (id && D.courses.some((c) => c.id === id) ? en(M.course(id).name) : w('fFree'));

  function clockTile() {
    const r = S.run, away = r ? r.mode === 'away' : S.clock === 'away', id = r ? r.courseId : away ? '' : F.course, c = away ? 'away' : k(id);
    if (r) return `<section class="tile clock ${c}" data-tile="clock"><span class="top"><span class="b">${r.mode === 'rest' ? w('fRest') : away ? w('fAway') : what(id)}</span>${r.mode === 'work' ? beat(r.round, set().rounds) : ''}</span>${away ? pool(r, digits(mmss())) : dial(r)}
      <span class="foot"><span class="acts">${round(r.since === null ? 'play' : 'pause', w(r.since === null ? 'fGo' : 'fPause'), { act: 'f-hold' }, 'soft')}${pill(w('fEnd'), { act: 'f-end' })}</span>${round('ne', w('fOpen'), { act: 'go', to: 'running', tile: 'clock' }, 'big')}</span></section>`;
    return `<section class="tile clock ${c}" data-tile="clock"><span class="top">${away ? `<span class="b">${w('fAway')}</span>` : `<button class="pill what" data-act="sheet" data-sheet="fcourse">${what(id)}${icon('s')}</button>${beat(F.round, set().rounds)}<span class="vh">${w('fRound', { n: F.round, m: set().rounds })}</span>`}</span><div class="wheels">${away ? `${wheel('away', 'l')}<div class="ground">${water(len() / WHEEL.away.max, WHEEL.away.max)}</div>` : wheel('work', 'l') + wheel('rest', 'r')}</div>
      <span class="foot"><span class="b" data-len>${saysLen()}</span>${round('play', w('fStart'), { act: 'f-start', tile: 'clock' }, 'big')}</span></section>`;
  }
  // Beside the clock stands what the time is for: the cards and the text of the course, or, when the phone is put
  // away, one question to take along.
  const waiting = (cid) => S.order.filter((id) => !S.done.includes(id) && C(id) && (!cid || C(id).courseId === cid)), five = (n) => App.clamp(Math.ceil(n / 5) * 5, 5, 60);
  function doing() {
    const r = S.run, cid = r ? r.courseId : F.course, away = r ? r.mode === 'away' : S.clock === 'away'; if (r && r.mode === 'rest') return '';
    if (away) {
      const l = waiting(''), id = l[F.take % (l.length || 1)]; if (!id) return ''; const c = M.course(C(id).courseId);
      return `<section class="tile take ${c.k}"><h2 class="b">${w('fTake')}</h2><p class="q">${en(M.prompt(id))}</p><p class="b">${w('fTakeText')}</p><span class="foot"><span class="b">${en(c.name)}</span>${l.length > 1 ? pill(w('fOther'), { act: 'f-take' }) : ''}</span></section>`;
    }
    const l = waiting(cid), src = D.sources.filter((s) => !cid || s.courseId === cid).sort((a, b) => String(b.lastOpened).localeCompare(String(a.lastOpened)))[0], at = src && src.type !== 'article' && (D.reading[src.id] || {}).page, timed = (n, len) => (r ? '' : `<span ${len ? '' : 'data-worklen'}>${w('fTimed', { n })}</span>`), need = five(M.minutes(cid));
    return strips([
      l.length && row({ no: icon('day'), text: w('fDoCards', { n: l.length }), sub: timed(need, need), o: { act: 'f-do', kind: 'card', id: l[0], len: need, tile: 'fd-card' } }),
      src && row({ no: icon('books'), text: w('fDoRead'), sub: `${en(M.srcTitle(src))}${at ? `, ${w('pageOf', { i: at })}` : ''}<br>${timed(F.len.work)}`, o: { act: 'f-do', kind: 'source', id: src.id, tile: 'fd-read' } }),
      !l.length && !src && row({ no: icon('books'), text: w('fPick'), o: { act: 'nav', to: 'library' } }),
    ].filter(Boolean), w('fDo')).replace('strips', 'strips plain then');
  }
  V.week = () => {
    const l = Focus.week(D.focus, M.TODAY), top = Math.max(60, ...l.map((x) => x.n)), name = (d) => new Intl.DateTimeFormat(S.lang === 'zh' ? 'zh-CN' : 'en', { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
    return `<section class="tile weekt"><h2 class="b">${w('fWeek')}</h2><ol>${l.map((x) => `<li class="${x.date === M.TODAY ? 'at' : ''}"><span class="col" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i class="${x.n > ((7 - i) * top) / 8 ? 'on' : ''}"></i>`).join('')}</span><span class="wd" aria-hidden="true">${name(x.date)}</span><span class="vh">${esc(I18n.date(x.date))}, ${w('fDone', { n: x.n })}</span></li>`).join('')}</ol></section>`;
  };
  V.focus = () => {
    if (F.course === null) { const c = C(S.order.find((id) => !S.done.includes(id))); F.course = c ? c.courseId : ''; } // the course that is asked first today
    const today = Focus.of(D.focus, M.TODAY), n = Focus.sum(today);
    return `<header class="head"><h1 data-big>${t('nav.focus')}<br><span>${n ? w('fToday', { n }) : w('fNone')}</span></h1><div class="tools">${round('dots', w('fRhythm'), { act: 'sheet', sheet: 'rhythm' }, 'tilec')}</div></header>
      ${S.run ? '' : seg(t('nav.focus'), 'f-mode', [['work', w('fWork'), 'clock'], ['away', w('fAway'), 'device']], S.clock)}
      <div class="fboard">${clockTile()}<div class="fside">${doing()}${strips(today.slice().reverse().map((x) => row({ no: x.mode === 'away' ? icon('device') : x.courseId ? M.course(x.courseId).badge : icon('clock'), text: `${esc(x.at)}<span class="gap"></span>${w('fDone', { n: x.minutes })}`, sub: `${w(x.whole ? 'fWhole' : 'fPart')}${x.mode === 'away' ? `, ${w('fPicks', { n: x.picks })}` : ''}`, end: `<span class="vh">${w('fDel')}</span>${icon('close')}`, o: { act: 'f-del', id: x.id }, cls: x.courseId ? k(x.courseId) + ' dotc' : '' })), w('fList'))}</div></div>`;
  };

  // ---------- the clock as a page ----------
  V.cls.running = () => { const r = S.run || F.last || {}; return 'run ' + (r.mode === 'away' ? 'away' : r.mode === 'rest' ? 'k0' : k(r.courseId)); };
  const minuteText = (r) => w('fMinute', { n: Focus.minute(r, now()) + 1, m: r.len });
  V.running = () => {
    const r = S.run, bar = (title) => `<header class="bar fade">${round('s', w('close'), { act: 'close' }, 'soft')}<h1 class="b nm" tabindex="-1">${title}</h1>`;
    if (r) return `${bar(r.mode === 'rest' ? w('fRest') : r.mode === 'away' ? w('fAway') : what(r.courseId))}${r.mode === 'work' ? `${beat(r.round, set().rounds)}<span class="vh">${w('fRound', { n: r.round, m: set().rounds })}</span>` : ''}</header>
      <div class="scroll" data-scroll="running"><div class="leaf face1 ${r.mode}" data-face>${r.mode === 'away' ? `<p class="say1">${w('fAwayText')}</p>${pool(r, digits(mmss()))}` : `${dial(r)}${r.mode === 'rest' ? `<p class="say1">${w('fRestText')}</p>` : ''}`}<span class="vh" data-min>${minuteText(r)}</span></div></div>
      <div class="runfoot fade">${round(r.since === null ? 'play' : 'pause', w(r.since === null ? 'fGo' : 'fPause'), { act: 'f-hold' }, 'big')}<span class="b" aria-live="polite" data-mark>${r.since === null ? w('fPaused') : r.mode === 'away' ? w('fPicks', { n: r.picks }) : ''}</span>${pill(w('fEnd'), { act: 'f-end' })}</div>`;
    const l = F.last; if (!l) return `${bar(w('fNoRun'))}</header><div class="scroll" data-scroll="running"><div class="leaf"><div class="acts">${pill(w('fStart'), { act: 'f-start' }, 'on')}</div></div></div>`;
    const all = waiting(l.courseId), from = l.mode === 'away' && all.length ? F.take % all.length : 0, wait = [...all.slice(from), ...all.slice(0, from)].slice(0, 3), n = l.next; // the question that was taken along comes first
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
    const [m, s] = mmss(); put('[data-clock]', `${m}:${s}`); put('[data-mm]', m); put('[data-ss]', s); const at = Focus.minute(r, now());
    $('.ringd .gone').forEach((e) => e.setAttribute('stroke-dashoffset', arc(r)));
    $('.ringd').forEach((e) => { if (e.dataset.n === String(at)) return; e.dataset.n = at; e.querySelectorAll('line').forEach((x, i) => x.classList.toggle('on', i <= at)); });
    $('.water').forEach((e) => { rise(e, Focus.level(r, now())); const n = String((r.marks || []).length); if (e.dataset.n !== n) { e.dataset.n = n; e.querySelector('[data-lines]').innerHTML = lines(r); } }); put('[data-min]', minuteText(r));
  }
  setInterval(tick, 250);
  App.skip = (n) => { if (!S.run) return App.say(w('fNoRun')); Focus.skip(S.run, n); tick(); };
  // Picked up: the screen was touched, or the page was looked at again.
  const picked = () => { const r = S.run; if (!r || r.mode !== 'away' || r.since === null || now() - r.since < 1500) return; Focus.pick(r, now()); App.keep(); put('[data-mark]', w('fPicks', { n: r.picks })); tick(); stir(App.root.querySelector('.face1 .water'), 46); if (navigator.vibrate) navigator.vibrate(8); };
  App.root.addEventListener('pointerdown', (ev) => { if (ev.target.closest('[data-face]')) picked(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) picked(); });

  App.runFor = (o, el) => { if (S.run) return App.open({ kind: 'running' }, el); start(o); App.open({ kind: 'running' }, el); };
  Object.assign(ACT, {
    'f-mode'(el) { S.clock = el.dataset.v; App.drawBase(); },
    'f-start'(el) { const l = App.top(); start({ mode: S.clock, len: len(), courseId: S.clock === 'away' ? '' : F.course || '', round: F.round }); if (l && l.route.kind === 'running') return show(); App.open({ kind: 'running' }, el.closest('.clock') || el); if (S.view === 'focus') setTimeout(() => { if (App.top()) App.drawBase(); }, 700); },
    'f-hold'() { const r = S.run; if (!r) return; Focus[r.since === null ? 'go' : 'pause'](r, now()); show(); }, 'f-end'() { if (S.run) finish(true); }, 'f-next'() { const n = F.last.next; App.flip(App.top(), () => start(n)); },
    // The clock starts and the thing opens: the time is spent on it and not on looking at the clock.
    'f-do'(el) { const { kind, id } = el.dataset; if (!S.run) start({ mode: 'work', len: +el.dataset.len || F.len.work, courseId: (kind === 'card' ? C(id) : M.Src(id)).courseId, round: F.round }); ACT['open-' + kind](el); if (S.view === 'focus') setTimeout(() => { if (App.top()) App.drawBase(); }, 700); },
    'f-take'() { F.take += 1; App.drawBase(); }, 'f-course'(el) { F.course = el.dataset.v; App.shutSheet(); App.drawBase(); },
    'f-del'(el) { App.undoable(w('fDeleted'), () => { D.focus = D.focus.filter((x) => x.id !== el.dataset.id); }); },
    'f-set'(el) { const { key, by, v } = el.dataset, s = set(), lim = { work: [5, 60], rest: [1, 30], long: [5, 60], rounds: [2, 8] }[key]; if (key === 'sound') s.sound = v === 'on'; else s[key] = App.clamp(s[key] + +by, ...lim); if (key === 'work') F.len.work = s.work; F.round = Math.min(F.round, s.rounds); if (S.view === 'focus') App.drawBase(); App.sheet({ sheet: 'rhythm' }); },
  });
  V.sheets.fcourse = (x, head) => `${head(w('fWhich'))}<div class="strips"><ol>${D.courses.map((c) => { const y = M.course(c.id); return row({ no: y.badge, text: en(y.name), end: F.course === c.id ? icon('check') : '', cls: y.k, o: { act: 'f-course', v: c.id } }); }).join('')}${row({ no: icon('clock'), text: w('fFree'), end: F.course ? '' : icon('check'), o: { act: 'f-course', v: '' } })}</ol></div>`;
  V.sheets.rhythm = (x, head) => { const s = set(), step = (key, l, by) => `<div class="steprow"><span class="b">${w(l)}</span>${round('minus', w('fShorter', { k: w(l) }), { act: 'f-set', key, by: -by }, 'tilec')}<span class="n">${roll('fs-' + key, s[key])}</span>${round('plus', w('fLonger', { k: w(l) }), { act: 'f-set', key, by }, 'tilec')}</div>`; return `${head(w('fRhythm'))}${step('work', 'fWork', 5)}${step('rest', 'fRestLen', 1)}${step('long', 'fLong', 5)}${step('rounds', 'fRounds', 1)}<div class="opt"><span class="b">${w('fSound')}</span>${seg(w('fSound'), 'f-set', [['on', w('fOn')], ['off', w('fOff')]], s.sound ? 'on' : 'off', { key: 'sound' })}</div>`; };
})();
