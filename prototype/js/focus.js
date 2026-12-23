/*
 * The clock of Focus: a session that runs, pauses and ends, what is kept of it, and the sums of a day and a week.
 * Plain functions with no DOM access. A run is told by times and never by counting ticks, so it goes on while the
 * page is closed.
 *
 * run: { mode: 'work' | 'rest' | 'away', len: minutes, courseId, spent: ms before the last pause,
 *        since: ms when it was last started or null while it pauses, at: 'HH:MM', round, picks, from: sessions before it,
 *        marks: the minutes in which the phone was picked up, counted from 0 }
 */
(function () {
  const MIN = 60000, SET = { work: 25, rest: 5, long: 15, rounds: 4, sound: true };
  const begin = (now, at, { mode = 'work', len = SET.work, courseId = '', round = 1, from = 0 } = {}) => ({ mode, len, courseId, spent: 0, since: now, at, round, picks: 0, marks: [], from });
  const passed = (r, now) => Math.min(r.len * MIN, r.spent + (r.since === null ? 0 : Math.max(0, now - r.since)));
  const left = (r, now) => r.len * MIN - passed(r, now);
  const pause = (r, now) => { r.spent = passed(r, now); r.since = null; return r; };
  const go = (r, now) => { if (r.since === null) r.since = now; return r; };
  // Picked up: how often, and in which minute.
  const pick = (r, now) => { r.picks += 1; const m = minute(r, now); if (!(r.marks = r.marks || []).includes(m)) r.marks.push(m); return r; };
  const minute = (r, now) => Math.min(r.len - 1, Math.floor(passed(r, now) / MIN));
  // What is left as a part of the whole, 1 to 0, and the minutes that are written beside it: few and round ones.
  const level = (r, now) => left(r, now) / (r.len * MIN);
  const scale = (len) => { const step = [1, 5, 10, 15, 30].find((x) => len / x <= 6) || 30; return Array.from({ length: Math.ceil(len / step) - 1 }, (_, i) => (i + 1) * step); };
  const skip = (r, minutes) => { r.spent += minutes * MIN; return r; };
  // 24:59 is shown until a whole second has gone, and 0:00 only at the end.
  const clock = (ms) => { const s = Math.ceil(ms / 1000); return [String(Math.floor(s / 60)).padStart(2, '0'), String(s % 60).padStart(2, '0')]; };
  // After work a rest, a long one when all rounds are done; after a rest the next round.
  const next = (r, set) => (r.mode === 'work' ? { mode: 'rest', len: r.round >= set.rounds ? set.long : set.rest, round: r.round } : { mode: 'work', len: set.work, round: r.round >= set.rounds ? 1 : r.round + 1 });
  // What is kept. A rest is not, nor anything under a minute.
  function record(r, now, date) {
    const minutes = Math.floor(passed(r, now) / MIN);
    return r.mode === 'rest' || !minutes ? null : { date, at: r.at, minutes, mode: r.mode, courseId: r.courseId, picks: r.picks, whole: minutes >= r.len };
  }
  const sum = (list) => list.reduce((n, x) => n + x.minutes, 0), of = (list, day) => list.filter((x) => x.date === day);
  const week = (list, day) => Array.from({ length: 7 }, (_, i) => { const date = Domain.addDays(day, i - 6); return { date, n: sum(of(list, date)) }; });
  window.Focus = { SET, begin, passed, left, pause, go, skip, pick, minute, level, scale, clock, next, record, sum, of, week };
})();
