/*
 * The saved data: a fresh copy of the sample course, the day it is on, ids for new records, the
 * migration of data saved by an older version, and where the data of each person is kept. Plain
 * functions with no DOM access, like domain.js; the storage is passed in.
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
    // 3: the owner of an open question was a name, and "You" for the student. Members have ids.
    function ownersById(data) {
      data.projects.forEach((p) => p.questions.forEach((q) => { const m = p.members.find((x) => x.name === q.owner || (x.id === 'me' && q.owner === 'You')); if (m) q.owner = m.id; }));
    },
  ];

  // The app's own content, which a student never changes: always the current version.
  const SHIPPED = ['regions', 'practice', 'ai', 'topics'];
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

  // Whether the student has done anything on it: what nobody touched is not worth taking along.
  const touched = (data, shipped) => JSON.stringify(data) !== JSON.stringify(fresh(shipped));

  // ---------- where it is kept ----------
  // JSON in a storage that can be blocked, full or damaged: a read then gives null, and a write says
  // whether it was kept. storage is a function, because where storage is blocked even naming
  // localStorage throws. Text that cannot be read, or is not what the caller expects (fits), is moved to a
  // key of its own, so nothing writes over it. Without room for that its own key is not written any more.
  const disk = (storage) => {
    const locked = new Set();
    const attempt = (fn) => { try { return fn(storage()); } catch { return false; } };
    const write = (key, text) => !locked.has(key) && attempt((s) => { s.setItem(key, text); return true; });
    return {
      open: () => attempt((s) => !!s),
      has: (key) => attempt((s) => s.getItem(key) !== null),
      read(key, fits = () => true) {
        const text = attempt((s) => s.getItem(key)) || null;
        try { const value = JSON.parse(text); if (value === null || fits(value)) return value; } catch { /* damaged */ }
        const aside = `${key}.broken-${Date.now()}`;
        if (write(aside, text)) { this.remove(key); console.warn('The saved data could not be read. It is kept in localStorage as ' + aside); } else locked.add(key);
        return null;
      },
      write: (key, value) => write(key, JSON.stringify(value)),
      remove: (key) => attempt((s) => { s.removeItem(key); return true; }),
    };
  };
  // A storage that ends with the page: for a student test, whose data is not kept, and for the checks.
  function memory() {
    const rows = new Map();
    return { getItem: (k) => (rows.has(k) ? rows.get(k) : null), setItem: (k, v) => { rows.set(k, String(v)); }, removeItem: (k) => { rows.delete(k); } };
  }

  // KEY holds what belongs to the device (language, theme, reading settings). The learning data of each
  // person, with the page that was open, is under KEY.<user id>. Before there were accounts it stood in
  // KEY itself: that is the guest's, until it is saved under the guest's own key.
  const KEY = 'studyproto.v6', GUEST = 'guest';
  const keyOf = (id) => `${KEY}.${id}`;
  function open(from, id, shipped) {
    // Data that this version cannot open is set aside like damaged text: the app starts, and nothing is lost.
    let bad = false;
    const opens = ({ data }) => { try { if (data) migrate(clone(data), shipped); return true; } catch { bad = true; return false; } };
    const { data, route } = from.read(keyOf(id), opens) || (id === GUEST && from.read(KEY, opens)) || {};
    return { data: data ? migrate(data, shipped) : fresh(shipped), route, bad };
  }
  const save = (to, id, { data, route }) => to.write(keyOf(id), { data, route });
  // Until the guest has a key of their own, KEY can hold the only copy of their data: it stays there.
  function saveSettings(to, settings) {
    const { data, route } = (!to.has(keyOf(GUEST)) && to.read(KEY)) || {};
    return to.write(KEY, data ? { ...settings, data, route } : settings);
  }
  // Whether a record of the one is not in the other: only a reset removes any.
  const lost = (before, after) => lists(before).some((k) => before[k].some((x) => x.id && !after[k].some((y) => y.id === x.id)));
  // Nothing is removed before it stands in its new place.
  function move(on, from, to) {
    const all = on.read(keyOf(from));
    return !!all && on.write(keyOf(to), all) && on.remove(keyOf(from));
  }

  window.Store = { today, newId, placeOf, migrate, fresh, touched, disk, memory, KEY, GUEST, keyOf, open, save, saveSettings, lost, move };
})();
