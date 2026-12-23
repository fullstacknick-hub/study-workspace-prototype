/* Progress, the form of a course, settings, accounts and the model provider. */
(function () {
  const { D, S, W, w, esc, C } = M, K = V.kit, { icon, pill, round, glyph, roll, grille, badge, top2, page, foot, field, row, strips, en, seg } = K, ACT = App.act;
  Object.assign(W, {
    me: ['Settings', '设置'], emptyStart: ['Nothing here yet', '这里还是空的'], emptyAdd: ['Add your first source', '添加第一份资料'], allFree: ['Nothing to review today', '今天没有要复习的'], all17: ['All {n}', '全部 {n} 篇'],
    full: ['This browser has no room left, so the change was not kept.', '浏览器没有空间了，这次改动没有存下来。'], dayIs: ['It is now {d}', '现在是{d}'], queued: [['{n} question you asked offline is ready under Ask', '{n} questions you asked offline are ready under Ask'], '断网时问的 {n} 个问题有结果了，在“提问”里'],
    progress: ['Progress', '学习进度'], cardsN: [['{n} card', '{n} cards'], '{n} 张卡片'], ahead: ['The next four weeks', '接下来四周'], dayN: [['{n} card comes back', '{n} cards come back'], '{n} 张要复习'], day0: ['Nothing comes back', '没有要复习的'], dayPick: ['Choose a day', '选一天'],
    week: ['Moved this week', '这一周的变化'], weekNone: ['No card has moved in the last seven days.', '最近七天没有卡片变化。'], byState: ['Where each course stands', '每门课学到哪了'], stuck: ['Missed again and again', '老是答不上'], stuckN: ['Missed on {n} days', '{n} 天没答上'], showCards: ['Show these cards', '看这些卡片'], 
    editCourse: ['Edit course', '修改课程'], newCourse: ['New course', '新建课程'], cName: ['Name', '名称'], cShort: ['Letter or short name', '简称'], cCode: ['Course code', '课程代码'], cExam: ['Exam', '考试'], cNoExam: ['No date', '没有日期'], cDays: ['Days until the exam', '离考试的天数'], cDate: ['Exam date', '考试日期'],
    cNever: ['Never send this course to a model', '这门课的内容不发给模型'], cSend: ['Passages can be sent when you ask', '提问时可以发送原文'], cDelete: ['Delete course', '删除课程'], cFull: ['It still has {s} sources, {c} cards and {n} notes, so it cannot be deleted.', '里面还有 {s} 份资料、{c} 张卡片、{n} 条笔记，不能删除。'], cDeleted: ['{c} deleted', '已删除{c}'], cNeed: ['Enter a name first.', '先填写名称。'], cSaved: ['Course saved', '课程已保存'],
    guest: ['Guest', '访客'], guestSub: ['Kept on this device, without an account', '内容存在这台设备上，没有账号'], signedIn: ['Signed in on this device', '已在这台设备登录'], look: ['Look', '外观'], bright: ['Brightness', '明暗'], language: ['Language', '语言'], light: ['Light', '浅色'], dark: ['Dark', '深色'], motion: ['Motion', '动效'], motionFull: ['Full', '完整'], motionLess: ['Reduced', '减少'], colours: ['Course colours', '课程颜色'], pTiles: ['Tiles', '拼格'], pSignal: ['Signal', '信号'], pGarden: ['Garden', '花圃'], pMineral: ['Mineral', '矿石'], auto: ['Device', '系统'],
    goOn: ['Go on from the tablet', '接着平板上的读'], goOnSub: ['{s}, page {n}', '{s}，第 {n} 页'], ai: ['AI and privacy', 'AI 与隐私'], provider: ['Model provider', '模型服务'], providerNone: ['Not set up. This demo shows prepared answers.', '还没设置。演示显示的是准备好的回答。'], sends: ['What is sent', '会发送什么'], sendsText: ['Only the passages a request needs. Files stay on this device.', '只发送这次需要的段落。文件留在这台设备上。'],
    data: ['Your data', '你的数据'], exportLog: ['Export learning records', '导出学习记录'], exportSub: ['Answers, help and state changes as a file', '回答、提示和状态变化，存成一个文件'], reset: ['Start the sample again', '重新开始示例'], resetSub: ['Everything you added or changed is cleared', '你添加和改动的内容都会清除'], own: ['Start with my own material', '用我自己的资料开始'], ownSub: ['The sample courses are removed', '示例课程会移走'], sure: ['This cannot be undone.', '这一步不能撤销。'], doIt: ['Clear and start', '清除并开始'], cancel: ['Cancel', '取消'],
    demo: ['For the demonstration', '演示用'], tomorrow: ['Go to the next day', '跳到明天'], skip5: ['Move the clock on by 5 minutes', '计时快进 5 分钟'], skip5Sub: ['So that a session ends without waiting', '不用真的等到一段结束'], tomorrowSub: ['Checks come due as they would in real use', '自测会像真实使用那样到期'],
    account: ['Account', '账号'], signUp: ['Create account', '注册'], signIn: ['Sign in', '登录'], signOut: ['Sign out', '退出登录'], name: ['Name', '名字'], email: ['Email', '邮箱'], password: ['Password', '密码'], pwNote: ['At least 8 characters. Do not use one you use elsewhere.', '至少 8 个字符。不要用你在别处用的密码。'], accNote: ['A demonstration account: it exists on this device only and does not sync.', '演示账号：只在这台设备上，不会同步。'], take: ['Take along what I did as a guest', '把访客期间的内容带过去'], wait: ['One moment…', '请稍等……'], noKeep: ['Nothing is kept in this window, so there are no accounts here.', '这个窗口不保存内容，所以没有账号。'],
    pName: ['Name of the service', '服务名称'], pUrl: ['Base URL', '接口地址'], pKey: ['API key', 'API 密钥'], pKeyNote: ['Used only while this page is open. It is never saved or exported.', '只在这一页打开时有效，不保存，也不会导出。'], pFast: ['Fast model', '快速模型'], pStrong: ['Strong model, optional', '高质量模型（选填）'], pTest: ['Test connection', '测试连接'], pTested: ['The sample connects to nothing. In the app this lists the models of the service.', '演示不连接任何服务。在应用里，这里会列出该服务的模型。'], pUrlBad: ['Enter an address that begins with https://', '请填写以 https:// 开头的地址。'], pSaved: ['Provider saved, without the key', '已保存，不含密钥'],
  });
  const download = (name, text, type = 'text/plain') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  App.download = download;

  const PALETTES = [['tiles', 'pTiles'], ['signal', 'pSignal'], ['garden', 'pGarden'], ['mineral', 'pMineral']];
  // The student's own courses show what a set of colours does.
  const looks = () => `<section class="tile block pad looks"><h2>${w('look')}</h2>${D.courses.length ? `<div class="show1" aria-hidden="true">${D.courses.slice(0, 3).map((x) => `<span class="${M.course(x.id).k}">${en(M.course(x.id).name)}</span>`).join('')}</div>` : ''}
    <div class="opt" role="group" aria-label="${w('colours')}"><span class="b">${w('colours')}</span><div class="palettes">${PALETTES.map(([v, l]) => `<button data-act="set" data-key="palette" data-v="${v}" aria-pressed="${S.palette === v}"><span class="swatch p-${v}"><i></i><i></i><i></i><i></i>${S.palette === v ? icon('check') : ''}</span><span>${w(l)}</span></button>`).join('')}</div></div>
    ${[['bright', 'theme', [['light', w('light'), 'sun'], ['dark', w('dark'), 'moon'], ['system', w('auto'), 'device']]], ['language', 'lang', [['zh', '中文'], ['en', 'English']]], ['motion', 'motion', [['full', w('motionFull')], ['reduced', w('motionLess')], ['system', w('auto')]]]].map(([l, key, list]) => `<div class="opt"><span class="b">${w(l)}</span>${seg(w(l), 'set', list, S[key], { key })}</div>`).join('')}</section>`;

  // ---------- progress ----------
  const DAYS = 28;
  function due() { const n = Array(DAYS).fill(0); Plan.coming(D, M.TODAY, 99).forEach((x) => { const i = Domain.daysBetween(M.TODAY, x.date); if (i > 0 && i < DAYS) n[i] += x.n; }); n[0] = S.order.filter((id) => !S.done.includes(id)).length; return n; }
  const dayText = (n, i) => `<strong>${esc(I18n.date(Domain.addDays(M.TODAY, i)))}</strong><span>${n[i] ? w('dayN', { n: n[i] }) : w('day0')}</span>`;
  V.progress = (r) => {
    const n = due(), at = +((r.v || {}).day ?? 0), from = Domain.addDays(M.TODAY, -6);
    const moved = D.cards.flatMap((c) => (c.history || []).filter((h) => h.date >= from && h.from !== h.to).map((h) => ({ c, h }))).sort((a, b) => b.h.date.localeCompare(a.h.date)).slice(0, 8);
    const stuck = D.cards.map((c) => ({ c, s: Plan.stuck(D, c) })).filter((x) => x.s);
    const tiles = D.courses.map((x) => { const c = M.course(x.id), cards = D.cards.filter((k) => k.courseId === x.id), count = Domain.stateCounts(cards); return `<section class="tile stand"><div class="sh">${badge(c)}<h3>${en(c.name)}</h3><span class="g">${K.cardDots(cards)}</span></div><div class="five">${Domain.STATES.map((s) => `<button data-act="see-state" data-id="${c.id}" data-v="${s}" aria-label="${t('state.' + s)}, ${count[s]}. ${w('showCards')}" ${count[s] ? '' : 'class="off"'}>${glyph(s)}<strong class="n">${count[s]}</strong><span>${t('state.' + s)}</span></button>`).join('')}</div></section>`; }).join('');
    return page('progress', `${top2(w('progress'), w('cardsN', { n: D.cards.length }))}
      <section class="tile code"><h2>${w('ahead')}</h2><div class="bars" aria-hidden="true">${n.map((x, i) => `<span data-i="${i}" class="${i === at ? 'at' : ''}">${'<i></i>'.repeat(Math.min(9, x)) || '<b></b>'}</span>`).join('')}</div><input type="range" min="0" max="${DAYS - 1}" value="${at}" data-f="day" aria-label="${w('dayPick')}"><p class="two" aria-live="polite">${dayText(n, at)}</p></section>
      <div class="weekrow">${V.week()}</div>
      ${stuck.length ? strips(stuck.map(({ c, s }) => row({ no: glyph(c.state), text: en(M.text(c)), sub: w('stuckN', { n: s.days }), o: { act: 'source', pid: s.passage } })), w('stuck')) : ''}
      <h2 class="parth">${w('byState')}</h2><div class="stands">${tiles}</div>
      ${moved.length ? strips(moved.map(({ c, h }) => row({ no: glyph(h.to), text: en(M.text(c)), sub: `${esc(I18n.date(h.date))}. ${h.why ? esc(M.why(h.why)) : ''}`, o: { act: 'open-card', id: c.id, tile: 'mv-' + c.id } })), w('week')) : `<p>${w('weekNone')}</p>`}`);
  };
  App.typed.progress = (el, r) => { const n = due(), i = +el.value, p = App.top().in; p.querySelector('.two').innerHTML = dayText(n, i); p.querySelectorAll('.bars span').forEach((x) => x.classList.toggle('at', +x.dataset.i === i)); };
  ACT['see-state'] = (el) => { App.home(); S.view = 'library'; S.tab = 'cards'; S.state = el.dataset.v; S.folded = {}; App.draw(); const c = document.querySelector(`[data-course="${el.dataset.id}"]`); if (c) c.scrollIntoView({ block: 'start' }); };
  ACT['state-off'] = () => { S.state = null; App.drawBase(true); };

  // ---------- a course ----------
  const MAX = 240, examText = (d) => (d > 0 ? `<strong>${d}</strong><span>${w('days', { n: d })}</span><span class="date">${esc(I18n.dateYear(Domain.addDays(M.TODAY, d)))}</span>` : `<strong>–</strong><span>${w('cNoExam')}</span>`);
  function vals(r) { const c = D.courses.find((x) => x.id === r.id); return (r.v = r.v && 'name' in r.v ? r.v : { name: c ? M.course(c.id).name : '', short: c ? M.course(c.id).badge : '', code: (c && c.code) || '', days: c && M.course(c.id).exam !== null ? M.course(c.id).exam : 0, never: !!(c && c.neverSend) }); }
  V.course = (r) => {
    const v = vals(r), c = D.courses.find((x) => x.id === r.id), k = 'k' + (c ? c.hue : Domain.nextHue(D.courses)), days = Math.max(0, Math.min(MAX, +v.days));
    return page('course', `<div class="formhead ${k}"><span class="badge ${k}" data-badge>${esc(v.short || '+')}</span>${top2(w(c ? 'editCourse' : 'newCourse'), esc(v.name))}</div>
      <div class="two-col"><div>${field(w('cName'), 'name', v.name)}<div class="pair">${field(w('cShort'), 'short', v.short, { extra: 'maxlength="6"' })}${field(w('cCode'), 'code', v.code)}</div>
      <div class="opt"><button class="pill wide ${v.never ? 'on' : ''}" data-act="course-never" aria-pressed="${!!v.never}">${w('cNever')}</button></div>
      ${c ? `<div class="acts">${pill(w('cDelete'), { act: 'course-delete', id: c.id })}</div>` : ''}</div>
      <section class="tile dialbox ${k}"><h2>${w('cExam')}</h2><p class="huge" data-exam>${examText(days)}</p><div class="arc" style="--turn:${days}"><svg viewBox="-150 -150 300 150" aria-hidden="true"><g>${Array.from({ length: 121 }, (_, i) => `<line x1="0" x2="0" y1="${i % 5 ? -132 : -140}" y2="${-116}" transform="rotate(${i * 3})" class="${i % 5 ? '' : 'm'}"/>`).join('')}</g><path d="M0-148V-100"/></svg><input type="range" min="0" max="${MAX}" value="${days}" data-f="days" aria-label="${w('cDays')}"></div>
      <div class="acts">${round('minus', w('cDays') + ' −1', { act: 'exam-step', by: -1 }, 'tilec')}<label class="datein"><span class="vh">${w('cDate')}</span><input type="date" data-f="date" min="${M.TODAY}" value="${days ? Domain.addDays(M.TODAY, days) : ''}"></label>${round('plus', w('cDays') + ' +1', { act: 'exam-step', by: 1 }, 'tilec')}</div></section></div>`, { foot: foot(esc(v.name) || w('cName'), w('save'), { act: 'course-save', id: r.id || '' }, !!v.name.trim()) });
  };
  function turn(days) { const p = App.top().in; App.top().route.v.days = days; p.querySelector('[data-exam]').innerHTML = examText(days); p.querySelector('.arc').style.setProperty('--turn', days); const f = p.querySelector('[data-f=days]'), d = p.querySelector('[data-f=date]'); if (+f.value !== days) f.value = days; d.value = days ? Domain.addDays(M.TODAY, days) : ''; }
  App.typed.course = (el, r) => {
    const p = App.top().in; if (el.dataset.f === 'days') turn(+el.value); else if (el.dataset.f === 'date') { if (el.value) turn(App.clamp(Domain.daysBetween(M.TODAY, el.value), 0, MAX)); }
    else { p.querySelector('.formfoot .b').textContent = r.v.name || w('cName'); p.querySelector('.formfoot [data-act=course-save]').classList.toggle('wait', !r.v.name.trim()); p.querySelector('[data-badge]').textContent = r.v.short || [...r.v.name.trim()][0] || '+'; const h = p.querySelector('.big span'); if (h) h.textContent = r.v.name; }
  };
  Object.assign(ACT, {
    'exam-step'(el) { turn(App.clamp(+App.top().route.v.days + +el.dataset.by, 0, MAX)); }, 'course-never'() { const v = App.top().route.v; v.never = !v.never; App.redraw(); },
    'course-save'(el) {
      const v = App.top().route.v, name = v.name.trim(); if (!name) return App.say(w('cNeed')); let c = D.courses.find((x) => x.id === el.dataset.id);
      if (!c) { c = { id: Store.newId('k'), name, renamed: true, hue: Domain.nextHue(D.courses), language: S.lang, term: '', aiRule: null }; D.courses.push(c); } const now = M.course(c.id);
      if (now.name !== name || now.badge !== v.short) Object.assign(c, { name, short: v.short.trim() || [...name][0], renamed: true }); Object.assign(c, { code: v.code.trim(), exam: +v.days ? Domain.addDays(M.TODAY, +v.days) : null, neverSend: v.never });
      const back = App.top().route.done; App.close(); App.say(w('cSaved')); if (back) back(c.id);
    },
    'course-delete'(el) {
      const id = el.dataset.id, k = { s: D.sources.filter((x) => x.courseId === id).length, c: D.cards.filter((x) => x.courseId === id).length, n: D.notes.filter((x) => x.courseId === id).length }; if (k.s + k.c + k.n) return App.say(w('cFull', k));
      const c = M.course(id).name; App.close(); App.undoable(w('cDeleted', { c }), () => { D.courses = D.courses.filter((x) => x.id !== id); });
    },
  });

  // ---------- settings ----------
  V.me = () => {
    const u = S.user, dev = D.deviceState && D.deviceState.tablet, src = dev && M.Src(dev.sourceId), p = D.provider;
    return page('me', `${top2(w('me'), u.guest ? w('guest') : esc(u.name))}<div class="two-col">
      <div>${strips([row({ no: icon('me'), text: u.guest ? w('guest') : esc(u.name), sub: w(u.guest ? 'guestSub' : 'signedIn'), o: { act: 'go', to: 'account', tile: 'account' } }), ...(src ? [row({ no: icon('e'), text: w('goOn'), sub: esc(w('goOnSub', { s: M.srcTitle(src), n: dev.page })), o: { act: 'go-on', tile: 'goon' } })] : [])])}
      ${looks()}</div>
      <div>${strips([row({ no: 'AI', text: w('provider'), sub: p ? esc(p.name || p.url) : w('providerNone'), o: { act: 'go', to: 'provider', tile: 'provider' } }), row({ text: w('sends'), sub: w('sendsText'), end: '' }), ...D.courses.map((x) => { const c = M.course(x.id); return row({ no: c.badge, text: en(c.name), sub: w(c.never ? 'cNever' : 'cSend'), end: icon(c.never ? 'close' : 'check'), o: { act: 'never', id: x.id }, key: 'nv-' + x.id, cls: c.k + ' dotc' }); })], w('ai'))}
      ${strips([row({ no: icon('s'), text: w('exportLog'), sub: w('exportSub'), o: { act: 'export-log' } }), row({ no: icon('undo'), text: w('reset'), sub: w('resetSub'), o: { act: 'sheet', sheet: 'reset', v: 'sample' } }), row({ no: icon('plus'), text: w('own'), sub: w('ownSub'), o: { act: 'sheet', sheet: 'reset', v: 'own' } })], w('data'))}
      ${strips([row({ no: icon('ne'), text: w('tomorrow'), sub: w('tomorrowSub'), o: { act: 'tomorrow' } }), row({ no: icon('clock'), text: w('skip5'), sub: w('skip5Sub'), o: { act: 'skip5' } })], w('demo'))}</div></div>`);
  };
  V.sheets.reset = (x, head) => `${head(w(x.v === 'own' ? 'own' : 'reset'))}<p>${w(x.v === 'own' ? 'ownSub' : 'resetSub')}${S.lang === 'zh' ? '。' : '. '}${w('sure')}</p><div class="acts">${pill(w('cancel'), { act: 'sheet-close' })}${pill(w('doIt'), { act: 'reset', v: x.v }, 'on')}</div>`;
  const reload = () => { M.gone = true; const u = new URL(location); u.searchParams.delete('open'); location.replace(u); };
  Object.assign(ACT, {
    set(el) { const { key, v } = el.dataset, change = () => { S[key] = v; App.dress(); App.draw(); }; if (S[key] === v) return; if (key === 'theme' || key === 'palette') App.reveal(change); else change(); if (parent !== window) parent.postMessage({ type: 'app-set', key: el.dataset.key, v: el.dataset.v }, location.origin); },
    never(el) { const c = D.courses.find((x) => x.id === el.dataset.id); c.neverSend = !c.neverSend; App.redraw(); }, 'go-on'(el) { const d = D.deviceState.tablet; App.open({ kind: 'reader', sid: d.sourceId, pid: (D.passages.find((p) => p.sourceId === d.sourceId && p.anchor.page === d.page) || {}).id }, el); }, tomorrow: () => App.nextDay(), skip5: () => App.skip(5),
    'export-log'() { download(`study-records-${M.TODAY}.json`, JSON.stringify({ day: M.TODAY, sessions: D.sessions, focus: D.focus, changes: D.cards.flatMap((c) => (c.history || []).map((h) => ({ card: c.id, ...h }))) }, null, 2), 'application/json'); },
    reset(el) { const own = el.dataset.v === 'own'; if (!M.KEEP) return App.say(w('noKeep')); const data = own ? Store.empty(APP_DATA) : Store.fresh(APP_DATA); M.disk.write(M.KEY + '.' + S.user.id, { data, state: {} }); reload(); },
  });

  // ---------- account ----------
  const under = { getItem: (k) => localStorage.getItem('fswiss.' + k), setItem: (k, v) => localStorage.setItem('fswiss.' + k, v), removeItem: (k) => localStorage.removeItem('fswiss.' + k) }, mem = Store.memory(), repo = Auth.local({ storage: () => (M.KEEP ? under : mem), crypto: window.crypto });
  V.account = (r) => {
    const v = (r.v = r.v || { up: false, take: true }), bad = r.bad || {};
    if (!S.user.guest) return page('account', `${top2(w('account'), esc(S.user.name))}<p class="said">${esc(S.user.email)}</p><p class="note">${w('accNote')}</p><div class="acts">${pill(w('signOut'), { act: 'sign-out' }, 'on')}</div>`);
    return page('account', `${top2(w('account'), w(v.up ? 'signUp' : 'signIn'))}<div class="narrow"><div class="pills" role="group">${pill(w('signIn'), { act: 'acc-mode', v: '' }, v.up ? '' : 'on', `aria-pressed="${!v.up}"`)}${pill(w('signUp'), { act: 'acc-mode', v: 1 }, v.up ? 'on' : '', `aria-pressed="${!!v.up}"`)}</div>
      ${v.up ? field(w('name'), 'name', v.name, { bad: bad.name && t(bad.name) }) : ''}${field(w('email'), 'email', v.email, { bad: bad.email && t(bad.email), extra: 'inputmode="email" autocapitalize="off" spellcheck="false"' })}${field(w('password'), 'password', '', { type: 'password', bad: bad.password && t(bad.password), note: v.up ? w('pwNote') : '', extra: 'data-secret' })}
      ${v.up ? `<div class="opt">${pill(w('take'), { act: 'acc-take' }, v.take ? 'on wide' : 'wide', `aria-pressed="${!!v.take}"`)}</div>` : ''}<p class="note">${r.busy ? w('wait') : w('accNote')}</p></div>`, { foot: foot(w(v.up ? 'signUp' : 'signIn'), w(v.up ? 'signUp' : 'signIn'), { act: 'acc-go' }, !r.busy) });
  };
  function enter(user, take) {
    if (!M.save()) return App.say(w('full'));
    if (take) { const mine = M.disk.read(M.KEY + '.guest'); M.disk.write(M.KEY + '.' + user.id, mine); M.disk.remove(M.KEY + '.guest'); }
    M.disk.write(M.KEY, { lang: S.lang, theme: S.theme, motion: S.motion, palette: S.palette, user: user.guest ? undefined : user }); reload();
  }
  Object.assign(ACT, {
    'acc-mode'(el) { const r = App.top().route; delete r.v.password; r.v.up = !!el.dataset.v; r.bad = null; App.redraw(); }, 'acc-take'() { const v = App.top().route.v; v.take = !v.take; App.redraw(); },
    async 'acc-go'() {
      const l = App.top(), r = l.route, v = r.v; if (r.busy) return; if (!M.KEEP) return App.say(w('noKeep')); const f = { name: v.name || '', email: v.email || '', password: v.password || '' }, bad = repo.faults(f, v.up); if (Object.keys(bad).length) { r.bad = bad; return App.redraw(); }
      r.busy = true; r.bad = null; App.redraw(); const x = await repo[v.up ? 'register' : 'login'](f); r.busy = false; delete v.password; if (!x.ok) { r.bad = { [x.error && x.field ? x.field : 'email']: x.error }; if (App.top() === l) App.redraw(); return; } enter(x.user, v.up && v.take);
    },
    async 'sign-out'() { await repo.logout(); enter({ id: 'guest', guest: true }); },
  });

  // ---------- the model provider ----------
  V.provider = (r) => {
    const v = (r.v = r.v || { name: '', url: 'https://', fast: '', strong: '', ...D.provider });
    return page('provider', `${top2(w('provider'), esc(v.name))}<div class="narrow">${field(w('pName'), 'name', v.name)}${field(w('pUrl'), 'url', v.url, { bad: r.bad && w('pUrlBad') })}${field(w('pKey'), 'key', '', { type: 'password', note: w('pKeyNote'), extra: 'data-secret' })}<div class="pair">${field(w('pFast'), 'fast', v.fast)}${field(w('pStrong'), 'strong', v.strong)}</div><div class="acts">${pill(w('pTest'), { act: 'pr-test' })}</div>${r.tested ? `<p class="note" role="status">${w('pTested')}</p>` : ''}</div>`, { foot: foot(w('provider'), w('save'), { act: 'pr-save' }) });
  };
  const urlOk = (r) => { r.bad = !/^https:\/\/[^\s/.]+\.\S+/.test(r.v.url || ''); return !r.bad; };
  Object.assign(ACT, { 'pr-test'() { const r = App.top().route; r.tested = urlOk(r); App.redraw(); }, 'pr-save'() { const r = App.top().route; if (!urlOk(r)) return App.redraw(); const { name, url, fast, strong } = r.v; D.provider = { name, url, fast, strong }; App.close(); App.say(w('pSaved')); } });
})();
