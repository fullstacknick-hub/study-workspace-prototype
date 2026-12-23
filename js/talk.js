/*
 * What the conversation can do without a model: tell what a sentence asks of the app, and count what is worth saying
 * first. Plain functions with no DOM access. Questions about the material are answered from passages (page-find.js).
 */
(function () {
  const RULES = [
    ['focus', /番茄|专注|计时|放下手机|学\s*\d+\s*分钟|\bfocus\b|pomodoro|\btimer\b/i],
    ['exam', /(还有|离|距).{0,8}考试|考试.{0,6}(几天|多久|什么时候|哪天)|(when|how (long|many days)).{0,24}\bexams?\b/i],
    ['today', /今天.{0,8}(复习|学|做|安排|卡片)|(复习|学|做)(什么|哪些)|what.{0,14}(review|study|do)\b.{0,12}(today|now|next)?|due today/i],
    ['stuck', /(哪|什么).{0,8}(不会|没懂|没看懂|答不上|薄弱)|没复习|weak|don.t i (get|know)|not reviewed/i],
    ['graph', /图谱|怎么连|关系图|\bgraph\b|connected/i],
  ];
  // A question that belongs to the material is never taken for one about the app: 弹性 has nothing to do with a timer.
  const intent = (q) => { const hit = RULES.find(([, re]) => re.test(q)); return hit ? { kind: hit[0], minutes: hit[0] === 'focus' ? minutes(q) : 0 } : null; };
  const minutes = (q) => { const m = q.match(/(\d{1,3})\s*(分钟|分|min)/i); return m ? Math.max(1, Math.min(60, +m[1])) : 0; };

  // The things worth saying first, each counted from the data and each with something to open: { key, p, … }.
  function notices(data, day) {
    const out = [], today = Plan.today(data, day), stuck = data.cards.map((c) => ({ c, s: Plan.stuck(data, c) })).find((x) => x.s);
    if (today.length) out.push({ key: 'due', p: { n: today.length }, card: today[0].card.id });
    if (stuck) out.push({ key: 'stuck', p: { n: stuck.s.days }, passage: stuck.s.passage, card: stuck.c.id });
    const unread = data.courses.map((c) => ({ c, n: data.cards.filter((k) => k.courseId === c.id && !Plan.reviewed(data, k)).length, exam: c.exam ? Domain.daysBetween(day, c.exam) : Infinity })).filter((x) => x.n && x.exam >= 0).sort((a, b) => a.exam - b.exam)[0];
    if (unread) out.push({ key: 'unread', p: { n: unread.n }, course: unread.c.id });
    const lost = data.cards.find((c) => c.state === 'confused' && c.anchors.some((a) => data.passages.some((p) => p.id === a)));
    if (lost) out.push({ key: 'lost', p: {}, card: lost.id, passage: lost.anchors.find((a) => data.passages.some((p) => p.id === a)) });
    return out;
  }
  window.Talk = { intent, notices };
})();
