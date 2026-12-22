/*
 * The group's work on screen: the tabs Tasks and Activity of a project, the page of one task with the sheets
 * that belong to it, and the line that says who acts. What is allowed is decided in tasks.js; a page
 * only leaves out what would be refused, and says why when that is the main step.
 *
 * The others of the group see what a project holds, not the student's library: a card or a source that
 * was handed in opens for them in a sheet with its text and its sources, without a state or an answer.
 */
(function () {
  const K = window.Screens.kit;
  const { esc, words, aiTag, fmtDate, quote } = UI;
  const { en, F, group, facts, compact, wide, shell, topbar, TODAY, openResult, closeResult, rerenderResult, fieldFail } = K;
  const me = () => Tasks.current(S.data);
  const project = () => S.data.projects.find((p) => p.id === S.route.projectId);
  const taskOf = (p) => p.tasks.find((x) => x.id === S.route.taskId);
  const own = (text) => en(Content.local(text)); // the group's words; the sample's have a Chinese version
  const btn = (kind, act, label, attrs = '') => `<button class="btn ${kind}" data-act="${act}" ${attrs}>${label}</button>`;

  // ---------- people ----------
  // The one who acts is "You". To the others the student goes by the name of the account.
  const memberName = (p, id) => (id === Tasks.OUTSIDER ? t('work.outsider') : id !== 'me' ? (p.members.find((m) => m.id === id) || {}).name || '' : S.user.guest ? t('work.student') : S.user.name);
  const name = (p, id) => (id === me() ? t('common.you') : memberName(p, id));
  const who = (p, id) => en(name(p, id));
  const acting = () => {
    const p = project() || S.data.projects[0];
    return me() === 'me' || !p ? '' : `<p class="acting">${t('work.actingAs', { who: en(memberName(p, me())) })}</p>`;
  };
  const closed = () => `<div class="empty"><p>${t('work.closed')}</p></div>`;

  // ---------- the list ----------
  // What waits for the one who looks comes first. A task keeps its key, so it travels to its new group.
  const TURNS = { mine: 'work.mine', open: 'work.state.open', others: 'work.others', done: 'work.state.approved' };
  const dueFact = (x) => x.due && t('proj.due', { date: fmtDate(x.due) });
  function taskList(p, openId) {
    const row = (x) => `<li data-mk="task:${x.id}" data-m="item"><button class="row" data-act="open-task" data-project="${p.id}" data-task="${x.id}"${openId === x.id ? ' aria-current="true"' : ''}>
        <span class="head">${words(own(x.title))}</span>${facts([x.assignee && who(p, x.assignee), dueFact(x)], ['open', 'approved'].includes(x.state) ? '' : `<b>${t('work.state.' + x.state)}</b>`)}</button></li>`;
    return Object.entries(TURNS).map(([turn, label]) => {
      const list = p.tasks.filter((x) => Tasks.turn(p, x, me()) === turn);
      return list.length ? group(t(label), String(list.length), `<ul>${list.map(row).join('')}</ul>`) : '';
    }).join('') || `<p>${t('work.none')}</p>`;
  }
  const waiting = (p) => { const n = p.tasks.filter((x) => Tasks.turn(p, x, me()) === 'mine').length; return n ? t('work.countMine', { n }) : ''; };
  const tasksTab = (p) => `<div class="exits worknew">${btn(p.tasks.length ? 'outlined' : 'filled', 'new-task', t('work.new'), `data-project="${p.id}"`)}</div>${taskList(p)}`;

  // ---------- one task ----------
  const itemName = (ref, x) => (ref.type === 'draft' ? en(x.section) : ref.type === 'card' ? en(Content.of(x, 'text')) : en(x.title));
  const refName = (p, ref) => { const x = Tasks.find(S.data, p, ref); return x ? words(itemName(ref, x)) : t('work.itemGone'); };
  function itemRow(p, ref) {
    const x = Tasks.find(S.data, p, ref), kind = facts([t('work.type.' + ref.type)]);
    if (!x) return `<li class="row"><span class="head">${t('work.itemGone')}</span>${kind}</li>`;
    const go = me() !== 'me' || ref.type === 'draft' ? `data-act="shared-item" data-type="${ref.type}" data-id="${esc(ref.id)}"`
      : ref.type === 'card' ? `data-act="open-card" data-card="${esc(ref.id)}" data-from="projects"` : `data-act="open-source" data-src="${esc(ref.id)}"`;
    return `<li><button class="row" ${go}><span class="head">${words(itemName(ref, x))}</span>${kind}</button></li>`;
  }
  const area = (id, label, attrs, value) => `<div class="${K.tfCls(id)}"><label for="${id}">${label}</label><textarea id="${id}" style="--rows:2" ${attrs} ${K.tfAria(id)}>${esc(value)}</textarea>${K.tfSup(id)}</div>`;
  // Words that are not sent yet are kept, each member's apart, so one can close the sheet or look at the work
  // while writing: a comment, the note of a submission, the fields of a new task.
  const noteKey = (id, part = '') => `${id} ${me()}${part ? ' ' + part : ''}`, noteOf = (id, part) => S.data.taskNotes[noteKey(id, part)] || '';
  const kept = (id, part) => `data-input="task-note" data-k="${esc(noteKey(id, part))}"`;
  const commentField = (x, label) => area('tk-note', label, kept(x.id), noteOf(x.id));
  const NEW = ['title', 'text', 'member', 'due'], newId = (p) => 'new ' + p.id;
  // The steps that are possible now, the main one first. Where that one is not for this member, the reason.
  function steps(p, x) {
    const no = (type) => Tasks.refusal(p, x, type, me());
    const step = (kind, type, label) => (no(type) ? '' : btn(kind, 'task-step', label, `data-type="${type}"`));
    const row = (...buttons) => (buttons.join('') ? `<div class="exits">${buttons.join('')}</div>` : '');
    const main = { open: 'claim', doing: x.submitter ? 'resubmit' : 'submit', returned: 'resubmit', submitted: 'startReview', reviewing: 'approve' }[x.state];
    if (!main) return '';
    if (no(main)) return `<p>${t(no(main))}</p>`;
    const assign = (kind) => btn(kind, 'assign-task', t('work.assign')), send = btn('filled', 'submit-task', t('work.' + main)), release = step('text', 'release', t('work.release'));
    return {
      open: () => row(step('filled', 'claim', t('work.claim')), assign('outlined')),
      doing: () => row(send, assign('text'), release),
      returned: () => row(send, step('outlined', 'resume', t('work.resume')), assign('text'), release),
      submitted: () => row(step('filled', 'startReview', t('work.startReview'))),
      reviewing: () => commentField(x, t('work.reviewNote')) + row(step('filled', 'approve', t('work.approve')), step('outlined', 'return', t('work.return'))),
    }[x.state]();
  }
  // Assigning a task to oneself is claiming it. items: what was handed in with this step.
  const entry = (p, e, items = e.items || []) => `<p><b>${t('work.ev.' + (e.event === 'assign' && e.member === e.actor ? 'claim' : e.event), { who: who(p, e.actor), to: e.member ? who(p, e.member) : '' })}</b></p>
      ${e.note ? `<p class="t-bl"${K.enAttr(Content.local(e.note))}>${esc(Content.local(e.note))}</p>` : ''}${items.length ? `<ul class="sent">${items.map((ref) => `<li>${refName(p, ref)}</li>`).join('')}</ul>` : ''}<p>${I18n.when(e.at)}</p>`;
  // What has to change stands over the buttons until the work is submitted again.
  const toChange = (x) => ['open', 'doing', 'returned'].includes(x.state) && x.timeline.filter((e) => e.event === 'return').pop();
  // An approved card goes on in the student's own review: the page says where it stands and when it comes back.
  function returned(x) {
    const cards = me() === 'me' && x.state === 'approved' ? x.items.filter((y) => y.type === 'card').map((y) => K.CARD(y.id)).filter(Boolean) : [];
    if (!cards.length) return '';
    return `<h3 class="sect">${t('work.goesOn')}</h3><ul>${cards.map((c) => { const next = Plan.nextDay(c, TODAY()); return K.cardRow(c, [next ? t(next <= TODAY() ? 'work.isToday' : 'work.nextOn', { date: fmtDate(next) }) : '']); }).join('')}</ul>`;
  }
  // titled: the title already stands over the page (phones).
  function detail(p, x, titled) {
    const judging = !Tasks.refusal(p, x, 'approve', me()); // the reviewer's comment has its own field
    return `${titled ? '' : `<h2 class="t-title" id="task-h" tabindex="-1">${words(own(x.title))}</h2>`}
      ${facts([x.assignee && who(p, x.assignee), dueFact(x)], `<b class="tstate" data-mk="tst:${x.id}" data-mv="${x.state}">${t('work.state.' + x.state)}</b>`)}
      ${x.text ? `<p class="t-bl ttext">${own(x.text)}</p>` : ''}
      ${toChange(x) ? `<div class="change">${entry(p, toChange(x))}</div>` : ''}<div class="now">${steps(p, x)}</div>
      ${x.items.length ? `<h3 class="sect">${t('work.items')}</h3><ul class="items">${x.items.map((r) => itemRow(p, r)).join('')}</ul>` : ''}
      ${returned(x)}<h3 class="sect">${t('work.timeline')}</h3><ol class="tline">${x.timeline.map((e) => `<li>${entry(p, e)}</li>`).join('')}</ol>
      ${judging ? '' : `${commentField(x, t('work.comment'))}<div class="exits">${btn('outlined', 'task-step', t('work.send'), 'data-type="comment"')}</div>`}`;
  }
  // Tablets show the list beside the task, held either way; a phone shows the task alone.
  function taskPage() {
    const p = project(), inside = p && Tasks.isMember(p, me()), x = inside && taskOf(p), title = p ? K.shortName(p) : t('nav.projects');
    if (!x) return shell(`${topbar({ title })}${acting()}${inside ? `<div class="empty"><p>${t('work.gone')}</p></div>` : closed()}`);
    const scroll = (cls, html, key) => `<div class="scroll" data-keep-scroll="${key}"><div class="listing ${cls}">${html}</div></div>`;
    if (compact()) return shell(`${topbar({ title: Content.local(x.title) })}${acting()}${scroll('task', detail(p, x, true), 'task:' + x.id)}`);
    return shell(`${topbar({ title, inline: true })}${acting()}<div class="split taskpage"><div class="tasklist">${scroll('', taskList(p, x.id), 'tasks:' + p.id)}</div><div>${scroll('task', detail(p, x), 'task:' + x.id)}</div></div>`);
  }

  // ---------- sheets ----------
  const foot = (act, label, attrs = '') => `<div class="exits stick">${btn('text', 'close', t('common.cancel'))}${btn('filled', act, label, attrs)}</div>`;
  // One member to choose. empty: the word for nobody.
  const people = (p, list, cur, empty) => `<div class="cg" role="group" aria-label="${t('work.assignee')}">${[...(empty ? [['', empty]] : []), ...list.map((m) => [m.id, who(p, m.id)])].map(([id, l]) => K.cbtn(cur === id, `data-act="pick-member" data-v="${id}"`, l)).join('')}</div>`;
  const itemKey = (ref) => `r:it:${ref.type}:${ref.id}`;
  // What was handed in last time is chosen already.
  const picked = (x, ref) => F(itemKey(ref), x.items.some((y) => y.type === ref.type && y.id === ref.id));
  // What the group wrote, back in the student's own review: a sentence that has a source becomes a question.
  const claimCard = (c) => S.data.cards.find((y) => y.claim === c.text);
  const sentences = (d) => `<ul>${d.claims.map((c, i) => {
    const from = c.evidence.find(K.P), have = claimCard(c);
    const add = !from || me() !== 'me' ? '' : have ? btn('text', 'open-card', t('res.openCard'), `data-card="${have.id}" data-from="projects"`) : btn('text', 'claim-card', t('work.addCard'), `data-d="${d.id}" data-i="${i}"`);
    return `<li class="row" data-mk="lc:${d.id}:${i}"><p class="t-bl">${en(c.text)}</p>${from ? facts([esc(K.anchorLabel(from))]) : ''}${add && `<div class="exits">${add}</div>`}</li>`;
  }).join('')}</ul>`;
  const SHEETS = {
    'new-task'(r) {
      const p = S.data.projects.find((x) => x.id === r.projectId), id = newId(p), due = noteOf(id, 'due');
      const field = (el, part, label, attrs) => `<div class="${K.tfCls(el)}"><label for="${el}">${label}</label><input id="${el}" ${attrs} ${kept(id, part)} ${K.tfAria(el)} value="${esc(noteOf(id, part))}">${K.tfSup(el)}</div>`;
      return `<div class="result"><h3>${t('work.new')}</h3>${field('nt-title', 'title', t('work.title'), 'maxlength="120"')}${area('nt-text', t('work.text'), kept(id, 'text'), noteOf(id, 'text'))}
        <div class="fieldgroup"><span class="fieldlabel">${t('work.assignee')}</span>${people(p, p.members, noteOf(id, 'member'), t('work.nobody'))}</div>
        ${field('nt-due', 'due', t('work.due'), `type="date" min="${TODAY()}"${due ? '' : ' class="blank"'}`)}<p id="nt-day">${I18n.dateLong(due)}</p>${foot('add-task', t('work.new'), `data-project="${p.id}"`)}</div>`;
    },
    // A pasted chat: its questions go to the board (Tasks.questionsIn).
    talk() {
      return `<div class="result"><h3>${t('proj.paste')}</h3>${area('tl-text', t('talk.text'), kept('talk ' + project().id), noteOf('talk ' + project().id))}<p>${t('talk.how')}</p>${foot('talk-find', t('talk.find'))}</div>`;
    },
    'assign-task'() {
      const p = project();
      return `<div class="result"><h3>${t('work.assignTo')}</h3>${people(p, p.members.filter((m) => m.id !== taskOf(p).assignee), F('r:member'))}${foot('do-assign', t('work.assignTo'), F('r:member') ? '' : 'disabled')}</div>`;
    },
    'submit-task'() {
      const p = project(), x = taskOf(p), all = Tasks.choices(S.data, p, me()), label = t(x.submitter ? 'work.resubmit' : 'work.submit'), bad = (S.ui.ferr || {})['tk-items'];
      const row = (ref) => `<label class="setrow"><span class="body"><span class="t-bl">${itemName(ref, Tasks.find(S.data, p, ref))}</span></span><input type="checkbox" class="sw" data-change="form" data-k="${esc(itemKey(ref))}" ${picked(x, ref) ? 'checked' : ''}></label>`;
      return `<div class="result"><h3>${label}</h3><p>${t('work.shares')}</p>${bad ? `<p class="failed" id="tk-items" role="alert" tabindex="-1">${t(bad)}</p>` : ''}
        ${['draft', 'card', 'source'].map((type) => [type, all.filter((ref) => ref.type === type)]).filter(([, list]) => list.length).map(([type, list]) => `<h4 class="sect">${t('work.type.' + type)}</h4><div class="choices">${list.map(row).join('')}</div>`).join('')}
        ${area('st-note', t('work.note'), kept(x.id, 'submit'), noteOf(x.id, 'submit'))}${foot('send-task', label)}</div>`;
    },
    // What the group sees of something that was handed in.
    'shared-item'(r) {
      const p = project(), x = Tasks.find(S.data, p, r);
      if (r.type === 'draft') return `<div class="result"><h3>${en(x.section)}</h3>${sentences(x)}<div class="exits">${btn('outlined', 'open-project', t('work.openDraft'), `data-project="${p.id}" data-tab="draft"`)}</div></div>`;
      if (r.type === 'source') {
        const slides = x.type === 'slides', outline = x.outline || [];
        return `<div class="result"><h3>${en(x.title)}</h3>${facts([K.srcDetail(x), t(slides ? 'lib.countSlides' : 'lib.countPages', { n: x.pages })])}
          ${outline.length ? `<h4 class="sect">${t('lib.contents')}</h4><ul>${outline.map((o) => `<li class="row toc"><span>${words(en(o.title))}</span><span>${t(slides ? 'reader.slide' : 'reader.page', { n: o.page })}</span></li>`).join('')}</ul>` : ''}</div>`;
      }
      return `<div class="result"><h3>${en(Content.of(x, 'text'))}</h3>${x.origin === 'ai' ? aiTag('role.card', false, x.anchors) : ''}${x.edited ? `<p>${t('work.edited')}</p>` : ''}<h4 class="sect">${t('ask.sources')}</h4>
        <ul>${x.anchors.map(K.P).filter(Boolean).map((y) => `<li class="row"><p class="t-bl" lang="${K.langOf(y)}">${esc(quote(y.text))}</p>${facts([esc(K.anchorLabel(y.id))])}</li>`).join('')}</ul></div>`;
    },
  };

  // ---------- activity ----------
  // One row of days for each member, in the order of the group: as many weeks as have 24 px for each day.
  const room = () => { const w = S.size.w - (S.dev === 'window' ? 12 : 0); return compact() ? w - 40 : wide() ? (w - 32) * 0.61 - 56 : w - 64; };
  const weekCount = () => Math.max(1, Math.min(8, Math.floor(room() / 168)));
  const weekday = (iso) => new Intl.DateTimeFormat(I18n.lang === 'zh' ? 'zh-CN' : 'en-GB', { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));
  const square = (level, text) => `<span class="sq h${level}">${text}</span>`;
  // The day and the weeks on the page are part of the route, so Back and a reload return to them.
  function activityTab(p) {
    const today = TODAY(), back = S.route.heatWeeks || 0, weeks = Tasks.weeks(today, weekCount(), back), days = weeks.flat(), end = days[days.length - 1];
    const counts = Tasks.counts(p, me()), n = (m, d) => counts[`${m} ${d}`] || 0, sel = S.route.heatDay, shown = sel && days.includes(sel.day) ? sel : null;
    const label = (m, d, write) => t('work.cell', { who: write(name(p, m)), date: fmtDate(d), n: n(m, d) });
    // One cell takes the Tab key; the arrow keys move between them.
    const start = shown || { member: p.members[0].id, day: end < today ? end : today };
    const cell = (m, d) => {
      if (d > today) return '<span role="gridcell"></span>';
      const at = (x) => !!x && x.member === m && x.day === d;
      return `<button class="cell" role="gridcell" data-act="heat-day" data-member="${m}" data-day="${d}" tabindex="${at(start) ? 0 : -1}" aria-selected="${at(shown)}" aria-label="${label(m, d, esc)}">${square(Tasks.level(n(m, d)), n(m, d) || '')}</button>`;
    };
    const page = (by, text, on) => btn('text', 'heat-page', text, `data-by="${by}"${on ? '' : ' disabled'}`);
    return `<div class="weeks">${page(1, t('work.earlier'), p.activity.some((e) => e.at < days[0]))}<span>${t('work.range', { from: fmtDate(days[0]), to: fmtDate(end) })}</span>${page(-1, t('work.later'), back > 0)}</div>
      <div class="heat" role="grid" aria-label="${t('work.activity')}" style="--days:${days.length}">
        <div class="hrow" aria-hidden="true">${weeks.map((w) => `<span class="wk">${fmtDate(w[0])}</span>`).join('')}</div>
        <div class="hrow" role="row">${days.map((d) => `<span class="wd" role="columnheader" aria-label="${fmtDate(d)}">${weekday(d)}</span>`).join('')}</div>
        ${p.members.map((m) => `<div class="hrow" role="row"><span class="mname hd" role="rowheader">${who(p, m.id)}</span>${days.map((d) => cell(m.id, d)).join('')}</div>`).join('')}</div>
      <p class="legend"><span>${t('work.legend')}</span>${['0', '1', '2', '3–4', '5+'].map((x, i) => square(i, x)).join('')}</p>
      <section class="heatday">${shown ? `<h3 class="sect"><span class="hd">${label(shown.member, shown.day, en)}</span></h3>${dayList(p, shown)}` : lately(p, end < today ? end : today)}</section>
      <p class="after">${t('work.counted')}</p>`;
  }
  // One thing that was done. In a list of several people and days, who and when stand with it.
  function event(p, e) {
    const by = e.member ? [who(p, e.member), fmtDate(e.date)] : [];
    if (e.kind === 'reviewDone') return `<li class="row"><span class="head">${t('work.reviews', { n: e.n })}</span>${by.length ? facts(by) : ''}</li>`;
    const did = t('work.did.' + e.kind), when = e.member ? by : [I18n.time(e.at.slice(11))], card = e.kind === 'card';
    const x = e.ref && (card ? Tasks.find(S.data, p, { type: 'card', id: e.ref }) : p.tasks.find((y) => y.id === e.ref));
    if (!x) return `<li class="row"><span class="head">${did}</span>${facts(when)}</li>`;
    const go = !card ? `data-act="open-task" data-project="${p.id}" data-task="${x.id}"` : me() === 'me' ? `data-act="open-card" data-card="${x.id}" data-from="projects"` : `data-act="shared-item" data-type="card" data-id="${x.id}"`;
    return `<li><button class="row" ${go}><span class="head">${words(own(card ? x.text : x.title))}</span>${facts([did, ...when])}</button></li>`;
  }
  // Until a day is chosen: the last things done, whoever did them.
  function lately(p, until) {
    const list = Tasks.latest(p, me(), until, 6);
    return list.length ? `<h3 class="sect">${t('work.latest')}</h3><ul>${list.map((e) => event(p, e)).join('')}</ul>` : '';
  }
  function dayList(p, { member, day }) {
    const list = Tasks.day(p, me(), member, day).map((e) => event(p, e));
    return list.length ? `<ul>${list.join('')}</ul>` : `<p>${t('work.nothing')}</p>`;
  }

  // ---------- actions ----------
  // Takes the step and shows it. A refusal stands under the field it is about, or in a notice.
  function take(ev, fieldId) {
    const r = Tasks.run(S.data, project(), S.route.taskId, ev);
    if (r.error) { if (fieldId) fieldFail(fieldId, r.error); else { closeResult(); App.render(); App.snack(r.error); } return; }
    closeResult();
    if (fieldId) delete S.data.taskNotes[noteKey(r.task.id, fieldId === 'tk-items' && 'submit')];
    App.log('task-step', { task: r.task.id, step: ev.type });
    App.focusAfter('#task-h', '#appbody .phead .title');
    App.render();
    K.announce(t('work.state.' + r.task.state));
  }
  const act = {
    'open-task'(el) {
      const route = { projectId: el.dataset.project, taskId: el.dataset.task };
      if (S.route.name !== 'task') { App.go('task', route); return; }
      S.route = { name: 'task', ...route }; S.ui = {}; App.render();
    },
    'new-task'(el) { openResult({ kind: 'new-task', projectId: el.dataset.project }); },
    'assign-task'() { openResult({ kind: 'assign-task' }); },
    'submit-task'() { openResult({ kind: 'submit-task' }); },
    'claim-card'(el) {
      const c = project().draft.find((d) => d.id === el.dataset.d).claims[Number(el.dataset.i)];
      K.addCard(c.evidence.filter(K.P), t('work.cardQ', { claim: quote(c.text) }), { claim: c.text });
      App.focusAfter(`#overlay [data-mk="lc:${el.dataset.d}:${el.dataset.i}"] button`);
      App.renderOverlay(); App.snack('snack.cardComing');
    },
    'shared-item'(el) { openResult({ kind: 'shared-item', type: el.dataset.type, id: el.dataset.id }); },
    'pick-member'(el) {
      const r = S.ui.result;
      if (r.kind === 'new-task') S.data.taskNotes[noteKey('new ' + r.projectId, 'member')] = el.dataset.v; else (S.ui.form = S.ui.form || {})['r:member'] = el.dataset.v;
      rerenderResult(); App.persistSoon();
    },
    'add-task'(el) {
      const p = S.data.projects.find((x) => x.id === el.dataset.project), [title, text, assignee, due] = NEW.map((part) => noteOf(newId(p), part));
      const r = Tasks.add(S.data, p, { title, text, due, assignee });
      if (r.error) { fieldFail(r.error === 'work.err.due' ? 'nt-due' : 'nt-title', r.error); return; }
      NEW.forEach((part) => { delete S.data.taskNotes[noteKey(newId(p), part)]; });
      App.log('task-created', { task: r.task.id });
      closeResult(); App.go('task', { projectId: p.id, taskId: r.task.id });
    },
    'do-assign'() { take({ type: 'assign', member: F('r:member') }); },
    talk() { K.openResult({ kind: 'talk' }); },
    'talk-find'() {
      const p = project(), id = 'talk ' + p.id, local = (q) => (q.claim ? '' : [q.text, Content.local(q.text)]), found = Tasks.questionsIn(noteOf(id), p.questions.flatMap(local));
      if (!noteOf(id).trim() || !found.length) { K.fieldFail('tl-text', noteOf(id).trim() ? 'talk.none' : 'err.paste'); return; }
      App.undoable('talk.added', { n: found.length }, () => {
        found.forEach((text) => p.questions.push({ id: Store.newId('q'), text, owner: me(), status: 'open' }));
        delete S.data.taskNotes[noteKey(id)];
        K.closeResult(); App.render();
      });
    },
    'export-draft'(el) {
      const p = S.data.projects.find((x) => x.id === el.dataset.project), a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([Tasks.markdown(p, K.anchorLabel, { sources: t('ask.sources'), none: t('export.none'), mine: t('export.mine') })], { type: 'text/markdown' }));
      a.download = `${p.name.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().slice(0, 60) || 'draft'}.md`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      App.snack('export.done');
    },
    'send-task'() {
      const p = project(), x = taskOf(p);
      take({ type: x.submitter ? 'resubmit' : 'submit', items: Tasks.choices(S.data, p, me()).filter((ref) => picked(x, ref)), note: noteOf(x.id, 'submit') }, 'tk-items');
    },
    'task-step'(el) {
      const { type } = el.dataset, withWords = ['approve', 'return', 'comment'].includes(type);
      take({ type, note: withWords ? noteOf(S.route.taskId) : '' }, withWords && 'tk-note');
    },
    'heat-day'(el) { S.route.heatDay = { member: el.dataset.member, day: el.dataset.day }; App.render(); K.announce(el.getAttribute('aria-label')); document.querySelector('.heatday :is(.row, p)').scrollIntoView({ block: 'nearest' }); },
    'heat-page'(el) { S.route.heatWeeks = Math.max(0, (S.route.heatWeeks || 0) + Number(el.dataset.by) * weekCount()); App.render(); },
  };
  document.addEventListener('keydown', (ev) => {
    const at = ev.target.closest && ev.target.closest('.heat .cell'), by = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[ev.key];
    if (!at || !by) return;
    ev.preventDefault();
    const rows = [...at.closest('.heat').querySelectorAll('.hrow:has(.cell)')].map((r) => [...r.querySelectorAll('.cell')]), y = rows.findIndex((r) => r.includes(at));
    const to = (rows[y + by[0]] || [])[rows[y].indexOf(at) + by[1]];
    if (to) { at.tabIndex = -1; to.tabIndex = 0; to.focus(); }
  });
  // What the student does elsewhere in the app counts in the project: a new card, a completed review.
  window.addEventListener('proto:event', ({ detail: e }) => {
    if (e.type === 'card-created') Tasks.output(S.data, 'card', e.card);
    if (e.type === 'review-done') Tasks.output(S.data, 'reviewDone', e.card);
  });

  let rowOf = null; // the task whose row the list was last scrolled to
  Screens.add({
    routes: { task: { view: taskPage, dest: 'projects', up: (r) => ({ name: 'project', projectId: r.projectId, tab: 'tasks' }) } },
    sheets: {
      'new-task': { view: SHEETS['new-task'], label: 'work.new', modal: true, own: true, tall: true },
      talk: { view: SHEETS.talk, label: 'proj.paste', modal: true, own: true, tall: true },
      'assign-task': { view: SHEETS['assign-task'], label: 'work.assignTo', modal: true, own: true },
      'submit-task': { view: SHEETS['submit-task'], label: 'work.submit', modal: true, own: true, tall: true },
      'shared-item': { view: SHEETS['shared-item'], label: 'work.items', modal: true, tall: true },
    },
    act,
    input: {
      'task-note'(el) {
        K.clearErr(el); S.data.taskNotes[el.dataset.k] = el.value; App.persistSoon();
        // The browser writes a date in numbers, in its own order. Under the field it stands in words.
        if (el.id === 'nt-due') { el.classList.toggle('blank', !el.value); document.getElementById('nt-day').textContent = I18n.dateLong(el.value); }
      },
    },
    after(route, root) {
      const row = route.name === 'task' && root.querySelector('#appbody .tasklist .row[aria-current]');
      if (row && rowOf !== route.taskId) row.scrollIntoView({ block: 'nearest' });
      rowOf = row ? route.taskId : null;
    },
  });
  const waitingAll = () => S.data.projects.reduce((n, p) => n + p.tasks.filter((x) => Tasks.turn(p, x, 'me') === 'mine').length, 0);
  window.ProjectWork = { waitingAll, name, acting, closed, waiting, tabs: { tasks: tasksTab, activity: activityTab } };
})();
