/*
 * What today asks for, in which order and why; when each card comes back; what a day has changed; and a
 * passage that keeps going wrong. Plain functions with no DOM access: all of it is arithmetic on dates.
 *
 * domain.js decides the state and the date of a card, and is not touched here. This file only reads them:
 *   rank 1  a check is due
 *   rank 2  marked "I don't get this", then practising
 *   rank 3  new cards, at most NEW_A_DAY of them on one day
 * Within a rank the course whose exam comes first is first, then what has waited longest. An exam changes
 * only the order and the reason, never a date. A card that is practised but has no date comes back the day
 * after it was last worked on. A card that was answered today is done for today, however it went.
 *
 * A reason is { key, p }, worded by i18n.js: the reader of Today can always see why a card is there.
 */
(function () {
  const NEW_A_DAY = 5, EXAM_NEAR = 30, STUCK_DAYS = 3;
  const { addDays, daysBetween } = Domain;
  const RANK = { explained: 0, retained: 0, confused: 1, practicing: 2, new: 3 };
  const TIER = [1, 2, 2, 3]; // the size on Today

  const courseOf = (data, card) => data.courses.find((c) => c.id === card.courseId) || {};
  // Days to the exam of the card's course; null without an exam, or after it.
  function examIn(data, card, today) {
    const { exam } = courseOf(data, card), n = exam ? daysBetween(today, exam) : -1;
    return n < 0 ? null : n;
  }
  const last = (list) => list[list.length - 1];
  const lastDay = (data, card) => last([...(card.history || []), ...data.sessions.filter((s) => s.card === card.id && s.event !== 'help')].map((x) => x.date).filter(Boolean).sort()) || '';
  // Answered on this day, and nothing more is open on its page.
  function answered(data, id, today) {
    const r = data.review[id];
    if (!r || r.date !== today || r.page === 'follow') return false;
    return r.page === 'done' || (r.page === 'result' ? !r.more && !!(r.result || r.self) : r.tries > 0);
  }
  // Whether the student ever worked on a card: an answer, or a change that came from one. Setting a state by hand or
  // marking it as not understood is no review. This is the large or the small dot of a course and of the graph.
  const WORK = ['attempt', 'teachback', 'check'];
  const reviewed = (data, card) => (card.history || []).some((h) => WORK.includes(h.event)) || (card.reviews || []).length > 0 || data.sessions.some((s) => s.card === card.id && s.event !== 'help');
  const startedToday = (data, today) => data.cards.filter((c) => { const h = (c.history || []).find((x) => x.from === 'new' && x.to !== 'new'); return h && h.date === today; }).length;

  function reasonOf(data, card, today) {
    const h = last(card.history || []) || {}, late = card.due ? daysBetween(card.due, today) : 0;
    if (RANK[card.state] === 0) return late > 0 ? { key: 'checkLate', p: { n: late } } : { key: 'check', p: {} };
    if (card.state === 'confused') return h.to === 'confused' && h.date ? { key: h.date === today ? 'markedToday' : 'marked', p: { date: h.date } } : { key: 'confused', p: {} };
    if (card.state === 'practicing') return h.event === 'check' ? { key: 'failed', p: {} } : { key: 'practice', p: {} };
    return { key: 'new', p: {} };
  }
  const examReason = (n) => (n === null || n > EXAM_NEAR ? null : n === 0 ? { key: 'examToday', p: {} } : { key: 'exam', p: { n } });

  // The cards of the day: { card, tier, reason, exam }. The first is the one to begin with.
  function today(data, day) {
    const isDue = (c) => (c.state === 'new' ? !c.due || c.due <= day : c.due ? c.due <= day : c.state !== 'explained' && c.state !== 'retained' && lastDay(data, c) < day);
    const rows = data.cards.filter((c) => isDue(c) && !answered(data, c.id, day)).map((card, i) => ({ card, i, rank: RANK[card.state], days: examIn(data, card, day) }));
    rows.sort((a, b) => a.rank - b.rank || (a.days ?? Infinity) - (b.days ?? Infinity) || String(a.card.due || day).localeCompare(String(b.card.due || day)) || a.i - b.i);
    let room = Math.max(0, NEW_A_DAY - startedToday(data, day));
    return rows.filter((r) => r.rank < 3 || room-- > 0).map(({ card, rank, days }) => ({ card, tier: TIER[rank], reason: reasonOf(data, card, day), exam: examReason(days) }));
  }

  // The day a card made now is first asked. After the last card of a day it is the next one: a day that is done
  // stays done.
  const firstDay = (data, day) => (changes(data, day).length && !today(data, day).length ? addDays(day, 1) : day);

  // The next day a card is asked, after today. A card that the student put on "I can explain this" by hand, before
  // it ever had a date, has none: nothing is promised for it.
  const nextDay = (card, day) => (card.due && card.due > day ? card.due : !card.due && RANK[card.state] === 0 ? null : addDays(day, 1));
  // The coming days with their number of cards, the nearest first. New cards count up to the limit.
  function coming(data, day, n = 3) {
    const now = new Set(today(data, day).map((r) => r.card.id)), days = new Map(), add = (d) => days.set(d, (days.get(d) || 0) + 1);
    data.cards.filter((c) => c.state !== 'new' && !now.has(c.id) && nextDay(c, day)).forEach((c) => add(nextDay(c, day)));
    const waiting = data.cards.filter((c) => c.state === 'new' && !now.has(c.id));
    waiting.slice(0, NEW_A_DAY).forEach((c) => add(nextDay(c, day)));
    return [...days].sort((a, b) => a[0].localeCompare(b[0])).slice(0, n).map(([date, count]) => ({ date, n: count }));
  }

  // What this day has changed: each card that was answered, its state in the morning and now, and when it
  // is asked again.
  function changes(data, day) {
    return data.cards.map((card) => {
      const moves = (card.history || []).filter((h) => h.date === day), done = answered(data, card.id, day) || moves.some((h) => !['override', 'mark-confused', 'save'].includes(h.event));
      return done ? { card, from: moves.length ? moves[0].from : card.state, to: card.state, next: nextDay(card, day) } : null;
    }).filter(Boolean);
  }

  // Misses of a passage on different days since one of its cards was last explained. At STUCK_DAYS the app
  // says so and offers to read the passage again or to ask another question.
  const isMiss = (s) => (s.event === 'check' || s.event === 'self-assess' ? s.pass === false
    : s.event === 'follow-up' ? s.correct === false : s.event === 'teach-back' ? new Set(String(s.keyPoints).split('/')).size > 1 : false);
  function stuck(data, card) {
    const pid = card.anchors.find((a) => data.passages.some((p) => p.id === a));
    if (!pid) return null;
    const cards = data.cards.filter((c) => c.anchors.includes(pid)), ids = new Set(cards.map((c) => c.id));
    const since = cards.flatMap((c) => c.history || []).filter((h) => h.to === 'explained' && h.from !== 'explained').map((h) => h.date).sort().pop() || '';
    const days = new Set(data.sessions.filter((s) => ids.has(s.card) && isMiss(s) && s.date > since).map((s) => s.date));
    return days.size >= STUCK_DAYS ? { passage: pid, days: days.size } : null;
  }

  window.Plan = { NEW_A_DAY, STUCK_DAYS, today, reasonOf, examIn, firstDay, nextDay, coming, changes, stuck, answered, reviewed, lastDay };
})();
