/*
 * The saved data: a fresh copy of the sample course, the day it is on, ids for new records, and the
 * migration of data saved by an older version. Plain functions with no DOM access, like domain.js.
 */
(function () {
  const START = '2026-12-17'; // the sample course's first day
  const clone = (x) => JSON.parse(JSON.stringify(x));

  // The day moves only with the demo control (App.setDay), never with the clock. It is kept in the data,
  // because every due date and record beside it was written on that day.
  const today = (data) => Domain.addDays(START, data.dayOffset);

  // An id is never used twice, also after its record is deleted: a link to the old one must not open a new one.
  let made = 0;
  const newId = (prefix) => `${prefix}-${Date.now().toString(36)}-${(made += 1).toString(36)}`;

  // A term belongs to the course of the source it was taken from.
  function placeOf(data, pid) {
    const find = (list, id) => list.find((x) => x.id === id) || {};
    const course = find(data.courses, find(data.sources, find(data.passages, pid).sourceId).courseId);
    return { courseId: course.id, field: course.short };
  }

  // One step for every change that filling in defaults cannot make, oldest first. A step never removes
  // what the student has. The defaults are already in place when it runs, so where it turns an old field
  // into a new one, the old one wins. Steps stay in this list for good: their number is the version.
  const STEPS = [
    // 1: terms the student added had no course, and "Economics" as their field whatever the source.
    (data) => data.glossary.filter((g) => !g.courseId).forEach((g) => Object.assign(g, placeOf(data, g.anchors[0]))),
    // 2: a submitted answer was kept only on the card's page, which starts again every day. Like new
    // ones, it now stands in the records.
    (data) => {
      const keep = (card, date, event, text) => { if (text) data.sessions.push({ card, event, text, date }); };
      Object.entries(data.review).filter(([, r]) => r.page !== 'ask').forEach(([id, r]) => { keep(id, r.date, 'answer', r.text); if (r.page === 'done') keep(id, r.date, 'follow-up', r.fu); });
      Object.entries(data.help).filter(([id, h]) => h.attempt !== (data.review[id] || {}).text).forEach(([id, h]) => keep(id, h.date, 'attempt', h.attempt));
    },
  ];

  // The app's own content, which a student never changes: always the current version.
  const SHIPPED = ['regions', 'practice', 'ai'];
  // Adds only what is absent, at any depth. A value that is there belongs to the student, also when it
  // is null or empty, so code that clears a field sets it to null instead of deleting it. The records
  // of a list are matched by id. A list without ids is left alone: new fields there need a step.
  const isRecord = (x) => !!x && typeof x === 'object';
  function fill(to, from) {
    if (Array.isArray(from)) from.filter((x) => isRecord(x) && x.id).forEach((x) => { const own = to.find((y) => y.id === x.id); if (own) fill(own, x); });
    else Object.keys(from).forEach((k) => { if (!(k in to)) to[k] = clone(from[k]); else if (isRecord(to[k]) && isRecord(from[k])) fill(to[k], from[k]); });
  }
  // The sample's own records in the collections a student can change (cards, sources, passages …).
  const lists = (shipped) => Object.keys(shipped).filter((k) => Array.isArray(shipped[k]) && !SHIPPED.includes(k));
  const idsOf = (shipped) => Object.fromEntries(lists(shipped).map((k) => [k, shipped[k].map((x) => x.id)]));
  // A sample record that is new since the data was saved is added after the one it follows in the sample.
  // data.given lists every record the data ever got, so one the student deleted does not come back. Data
  // without that list is older than any way to delete, so there a missing record is always a new one.
  function addNew(data, shipped) {
    const given = data.given || {};
    lists(shipped).forEach((k) => shipped[k].forEach((x, i) => {
      if ((given[k] || []).includes(x.id) || data[k].some((y) => y.id === x.id)) return;
      const before = i ? data[k].findIndex((y) => y.id === shipped[k][i - 1].id) : -1;
      data[k].splice(before < 0 ? data[k].length : before + 1, 0, clone(x));
    }));
    data.given = Object.fromEntries(Object.entries(idsOf(shipped)).map(([k, ids]) => [k, [...new Set([...(given[k] || []), ...ids])]]));
  }

  // Runs at every load: the app's own content, new collections and fields, new sample records, then the
  // steps the data has not had yet.
  function migrate(data, shipped) {
    SHIPPED.forEach((k) => { data[k] = clone(shipped[k]); });
    fill(data, shipped);
    addNew(data, shipped);
    STEPS.slice(data.version || 0).forEach((step) => step(data));
    data.version = STEPS.length;
    return data;
  }
  const fresh = (shipped) => Object.assign(clone(shipped), { version: STEPS.length, given: idsOf(shipped) });

  window.Store = { today, newId, placeOf, migrate, fresh };
})();
