/*
 * The work of a project group: its tasks, who may do what with them, and the record of what each member
 * produced on which day. Plain functions with no DOM access, like domain.js. All rules are here, so a
 * button that is missing or left over never decides anything.
 *
 *   open       claim, assign -> doing
 *   doing      submit, resubmit -> submitted; release -> open; assign hands it over
 *   submitted  startReview -> reviewing
 *   reviewing  approve -> approved (final); return, with a comment -> returned
 *   returned   resubmit -> submitted; resume -> doing; release -> open; assign hands it over
 *
 * Only members act. Only the assignee submits, releases or hands over, and submits at least one item.
 * Whoever submitted work for the task at any time, or is the assignee, can never review it. Each step is added to the timeline:
 * { at, actor, event, from, to, note }, with items (what was handed in) or member (who was assigned).
 * Members are named by id. Errors are keys of i18n.js.
 */
(function () {
  const STATES = ['open', 'doing', 'submitted', 'reviewing', 'returned', 'approved'];
  const RULES = {
    claim: { from: ['open'], to: 'doing' },
    assign: { from: ['open', 'doing', 'returned'], to: (s) => (s === 'open' ? 'doing' : s) },
    release: { from: ['doing', 'returned'], to: 'open', own: true },
    submit: { from: ['doing'], to: 'submitted', own: true },
    resubmit: { from: ['doing', 'returned'], to: 'submitted', own: true },
    resume: { from: ['returned'], to: 'doing', own: true },
    startReview: { from: ['submitted'], to: 'reviewing', review: true },
    approve: { from: ['reviewing'], to: 'approved', review: true },
    return: { from: ['reviewing'], to: 'returned', review: true },
    comment: { from: STATES, to: (s) => s },
  };
  const sends = (type) => type === 'submit' || type === 'resubmit';

  // ---------- people ----------
  // Who acts in Projects: the student, or for a demonstration a simulated member or somebody outside the
  // group (Demo controls). It has nothing to do with the account.
  const OUTSIDER = 'outsider';
  const current = (data) => data.actingAs || 'me';
  const isMember = (project, id) => project.members.some((m) => m.id === id);

  // ---------- one task ----------
  // Why this member cannot do this now, or null. What the step brings along (items, words) is looked at in step().
  function refusal(project, task, type, actor) {
    const rule = RULES[type];
    if (!isMember(project, actor)) return 'work.err.member';
    if (!rule || !rule.from.includes(task.state)) return task.state === 'approved' ? 'work.err.final' : 'work.err.now';
    // Also who submitted before it was handed over: the work can still be theirs.
    if (rule.review && (actor === task.assignee || task.timeline.some((e) => sends(e.event) && e.actor === actor))) return 'work.err.self';
    if ((rule.own || (type === 'assign' && task.state !== 'open')) && actor !== task.assignee) return 'work.err.notYours';
    if (sends(type) && (type === 'resubmit') !== !!task.submitter) return 'work.err.now';
    return null;
  }
  // ev: { type, actor, at, note, items, member }. Returns { task } with a new task, or { error }.
  function step(project, task, ev) {
    const { type, actor, at } = ev, note = String(ev.note || '').trim(), items = ev.items || [];
    const error = refusal(project, task, type, actor)
      || (type === 'assign' && (!isMember(project, ev.member) || ev.member === task.assignee) && 'work.err.assignee')
      || (sends(type) && !items.length && 'work.err.items')
      || (type === 'return' && !note && 'work.err.note') || (type === 'comment' && !note && 'work.err.comment');
    if (error) return { error };
    const rule = RULES[type], from = task.state, to = typeof rule.to === 'function' ? rule.to(from) : rule.to;
    const entry = { at, actor, event: type, from, to, note }, next = Object.assign({}, task, { state: to });
    if (type === 'claim') next.assignee = actor;
    if (type === 'assign') { next.assignee = ev.member; entry.member = ev.member; }
    if (type === 'release') next.assignee = null;
    if (sends(type)) { next.submitter = actor; next.reviewer = null; next.items = items.slice(); entry.items = items.slice(); }
    if (rule.review) next.reviewer = actor;
    next.timeline = task.timeline.concat([entry]);
    return { task: next };
  }
  function create(project, { id, title, text, due, assignee }, { actor, at }) {
    const name = String(title || '').trim();
    if (!isMember(project, actor)) return { error: 'work.err.member' };
    if (!name) return { error: 'work.err.title' };
    if (due && !(due >= at.slice(0, 10))) return { error: 'work.err.due' };
    const task = { id, title: name, text: String(text || '').trim(), due: due || null, state: 'open', assignee: null, submitter: null, reviewer: null, items: [],
      timeline: [{ at, actor, event: 'create', from: null, to: 'open', note: '' }] };
    return assignee ? step(project, task, { type: 'assign', actor, at, member: assignee }) : { task };
  }

  // Where a task stands for this member: 'mine' is waiting for them (their own work, or work they can review),
  // 'open' can be claimed, 'others' is with somebody else, 'done' is approved.
  function turn(project, task, member) {
    const { state, assignee, reviewer } = task;
    if (state === 'open' || state === 'approved') return state === 'open' ? 'open' : 'done';
    if (state === 'doing' || state === 'returned') return assignee === member ? 'mine' : 'others';
    return !refusal(project, task, state === 'submitted' ? 'startReview' : 'approve', member) && (state === 'submitted' || !reviewer || reviewer === member) ? 'mine' : 'others';
  }

  // ---------- in the data ----------
  // The day is the data's, the time of day the computer's.
  const now = (data) => `${Store.today(data)} ${new Date().toTimeString().slice(0, 5)}`;
  const log = (project, member, at, kind, ref) => project.activity.push({ id: Store.newId('act'), at, member, kind, ref });
  const OUTPUT = { submit: 'submit', resubmit: 'submit', approve: 'review', return: 'review' };
  function run(data, project, id, ev) {
    const i = project.tasks.findIndex((x) => x.id === id), actor = current(data), at = now(data);
    if (i < 0) return { error: 'work.err.now' };
    const r = step(project, project.tasks[i], Object.assign({}, ev, { actor, at }));
    if (r.error) return r;
    const own = choices(data, project, actor);
    if (sends(ev.type) && !ev.items.every((x) => own.some((y) => same(x, y)))) return { error: 'work.err.items' };
    project.tasks[i] = r.task;
    if (OUTPUT[ev.type]) log(project, actor, at, OUTPUT[ev.type], id);
    return r;
  }
  function add(data, project, values) {
    const r = create(project, Object.assign({ id: Store.newId('task') }, values), { actor: current(data), at: now(data) });
    if (r.task) project.tasks.unshift(r.task);
    return r;
  }

  // ---------- what is handed in ----------
  // References to real items: { type: 'draft' | 'card' | 'source', id }. Nothing is copied.
  const same = (a, b) => a.type === b.type && a.id === b.id;
  const find = (data, project, { type, id }) => ({ draft: project.draft, card: data.cards, source: data.sources }[type] || []).find((x) => x.id === id) || null;
  // The projects whose approved work contains this card. The card goes on in its review as before.
  const usedIn = (data, cardId) => data.projects.filter((p) => isMember(p, 'me') && p.tasks.some((x) => x.state === 'approved' && x.items.some((y) => same(y, { type: 'card', id: cardId }))));
  const shared = (project) => project.tasks.flatMap((x) => x.timeline.flatMap((e) => e.items || [])).filter((x, i, all) => all.findIndex((y) => same(x, y)) === i);
  // The student hands in from the library of the course. It is private, so the others have the draft and
  // what the group already shares.
  function choices(data, project, member) {
    const refs = (type, list) => list.map((x) => ({ type, id: x.id })), course = (list) => list.filter((x) => x.courseId === project.courseId);
    const draft = refs('draft', project.draft);
    if (member === 'me') return [...draft, ...refs('card', course(data.cards)), ...refs('source', course(data.sources))];
    return [...draft, ...shared(project).filter((x) => x.type !== 'draft' && find(data, project, x))];
  }

  // ---------- activity ----------
  // project.activity: { id, at, member, kind, ref }. submit and review name the task, card names the new
  // card. reviewDone, a completed review of a card, names nothing: the group sees how many, never which
  // card or how it went.
  // What the student does in the app itself counts in each project of the card's course: a card once, its
  // review once a day.
  function output(data, kind, cardId) {
    const card = data.cards.find((c) => c.id === cardId), today = Store.today(data);
    if (!card || (kind === 'reviewDone' && data.reviewedOn[cardId] === today)) return;
    if (kind === 'reviewDone') data.reviewedOn[cardId] = today;
    data.projects.filter((p) => p.courseId === card.courseId && isMember(p, 'me')).forEach((p) => log(p, 'me', now(data), kind, kind === 'card' ? cardId : null));
  }
  // What one member did on one day, as the viewer may see it. The card reviews of a day are one entry with
  // their number; a card that was not handed in is named only to its owner. Nothing for people outside.
  function day(project, viewer, member, date) {
    if (!isMember(project, viewer)) return [];
    const all = project.activity.filter((e) => e.member === member && e.at.slice(0, 10) === date), n = all.filter((e) => e.kind === 'reviewDone').length;
    const open = (e) => viewer === member || shared(project).some((x) => same(x, { type: 'card', id: e.ref }));
    return [...all.filter((e) => e.kind !== 'reviewDone').sort((a, b) => a.at.localeCompare(b.at)).map(({ kind, at, ref }) => ({ kind, at, ref: kind === 'card' && !open({ ref }) ? null : ref })),
      ...(n ? [{ kind: 'reviewDone', n }] : [])];
  }
  // The last n things done in the group up to that day, the newest first, as day() shows them.
  function latest(project, viewer, until, n) {
    const days = [...new Set(project.activity.map((e) => e.at.slice(0, 10)))].filter((d) => d <= until).sort().reverse(), out = [];
    for (const date of days) {
      if (out.length >= n) break;
      out.push(...project.members.flatMap((m) => day(project, viewer, m.id, date).map((e) => ({ ...e, member: m.id, date }))).sort((a, b) => (b.at || date).localeCompare(a.at || date)));
    }
    return out.slice(0, n);
  }
  // How many events each member has on each day: counts['m2 2026-12-14'].
  function counts(project, viewer) {
    const n = {};
    if (isMember(project, viewer)) project.activity.forEach((e) => { const k = `${e.member} ${e.at.slice(0, 10)}`; n[k] = (n[k] || 0) + 1; });
    return n;
  }
  const level = (n) => (n > 4 ? 4 : n > 2 ? 3 : n);
  // n weeks, Monday to Sunday; the last one has today in it, or lies back weeks before that one.
  function weeks(today, n, back = 0) {
    const weekday = (new Date(today + 'T12:00:00Z').getUTCDay() + 6) % 7, first = Domain.addDays(today, -weekday - 7 * (n + back - 1));
    return Array.from({ length: n }, (_, w) => Array.from({ length: 7 }, (__, d) => Domain.addDays(first, w * 7 + d)));
  }

  // The questions in a pasted discussion: every sentence with a question mark, without who said it and when.
  // Those that are on the board already are left out. A colon in a time, a ratio or an address ends no name, and
  // the question mark of an address ends no sentence.
  function questionsIn(text, have = []) {
    const key = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''), seen = new Set(have.map(key)), out = [];
    String(text).split(/\n+/).forEach((line) => {
      const said = line.trim().replace(/^[[(（【]?(?:\d{4}[-/.]\d{1,2}[-/.]\d{1,2}[ ,T]*)?(?:\d{1,2}:\d{2}(?::\d{2})?(?: ?[AP]M)?)?[\])）】]?\s*/i, '').replace(/^[-*•>]\s+/, '').replace(/^[^:：?？.。!！]{1,30}(?:(?<!\d)[:：](?!\/\/)|[:：](?![\d/]))\s*/, '');
      (said.match(/[^.。!！?？]*(?:(?:[.。](?=\S)|\?(?=[\w%&=]))[^.。!！?？]*)*[.。!！?？]*/g) || []).map((s) => s.trim()).filter((s) => /[?？]$/.test(s) && s.length > 3 && s.length <= 300).forEach((s) => {
        const k = key(s);
        if (k && !seen.has(k)) { seen.add(k); out.push(s); }
      });
    });
    return out;
  }
  // The draft as Markdown, each sentence with the numbers of its sources and the sources in a list at the end.
  // label: the name of a passage. words: { sources, none, mine } in the language of the app.
  function markdown(p, label, words) {
    const plain = (s) => String(s).replace(/([\\`*_[\]<>#])/g, '\\$1').replace(/\s+/g, ' ').trim(), ids = [];
    const refs = (c) => c.evidence.map((id) => { if (!ids.includes(id)) ids.push(id); return `[${ids.indexOf(id) + 1}]`; }).join('');
    const body = p.draft.map((d) => `## ${plain(d.section)}\n\n${d.claims.map((c) => plain(c.text) + (c.evidence.length ? ' ' + refs(c) : ` (${c.status === 'own' ? words.mine : words.none})`)).join('\n')}`);
    return [`# ${plain(p.name)}`, ...body, ...(ids.length ? [`## ${words.sources}\n\n${ids.map((id, i) => `${i + 1}. ${plain(label(id))}`).join('\n')}`] : [])].join('\n\n') + '\n';
  }

  window.Tasks = { questionsIn, markdown, STATES, RULES, OUTSIDER, current, isMember, refusal, step, create, run, add, now, find, choices, shared, usedIn, turn, output, day, latest, counts, level, weeks };
})();
