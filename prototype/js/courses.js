/*
 * Courses: the form of a new or changed course with its exam date, deleting an empty one, and what stands
 * beside a course's name in Library. The exam date gives the order and the reason of the cards on Today
 * (plan.js). A name the student wrote shows as written in both languages (written, Content.of).
 */
(function () {
  const K = Screens.kit;
  const { esc, quote } = UI;
  const { COURSE, F, en, openResult } = K;
  const D = () => window.S.data;

  // "exam on 24 Apr". The year stands with it only when it is not the next such day.
  const exam = (c) => (c.exam ? t('course.exam', { date: c.exam >= K.TODAY() && c.exam < Domain.addDays(K.TODAY(), 300) ? I18n.date(c.exam) : I18n.dateYear(c.exam) }) : '');
  const note = (c, edit) => K.facts([esc(c.code), exam(c), edit && `<button class="word" data-act="course-edit" data-course="${esc(c.id)}">${t('course.edit')}</button>`]);
  const newBtn = (cls = 'word') => `<button class="${cls}" data-act="course-new">${t('course.new')}</button>`;
  // What is in a course, as counts. A note on a passage is in the course of its source.
  const inIt = (id) => [
    ['lib.countSources', D().sources], ['lib.countCards', D().cards], ['lib.countTerms', D().glossary], ['proj.count', D().projects],
    ['lib.countNotes', D().notes.map((n) => ({ courseId: Links.courseOf(D(), { type: 'note', id: n.id }) }))],
  ].map(([key, list]) => [key, list.filter((x) => x.courseId === id).length]).filter(([, n]) => n);

  // ---------- the form ----------
  const open = () => COURSE(S.route.courseId);
  const was = (k) => { const c = open(); return !c ? '' : k === 'name' || k === 'short' ? (c[k] ? Content.of(c, k) : '') : c[k] || ''; };
  const value = (k) => F('co:' + k, was(k));
  const longDate = () => (value('exam') ? I18n.dateYear(value('exam')) : '');
  function form() {
    const c = open();
    if (S.route.courseId && !c) return K.shell(K.topbar({ title: t('item.gone') }));
    const field = (k, label, { attrs = 'type="text" autocomplete="off"', hint = '', end = '' } = {}) => {
      const id = 'co-' + k;
      return `<div class="${K.tfCls(id)}"><label for="${id}">${t(label)}</label><div class="inrow"><input id="${id}" ${attrs} data-input="course" data-k="co:${k}" ${K.tfAria(id) || (hint ? `aria-describedby="${id}-hint"` : '')} value="${esc(value(k))}">${end}</div>${K.tfSup(id)}${hint ? `<div class="support hint" id="${id}-hint">${hint}</div>` : ''}</div>`;
    };
    const date = value('exam');
    return K.shell(`${K.topbar({ title: t(c ? 'course.edit' : 'course.new') })}<div class="scroll" data-keep-scroll="course"><div class="listing"><div class="form">
      ${field('name', 'course.name', { attrs: 'type="text" autocomplete="off" maxlength="120"' })}
      ${field('short', 'course.short', { attrs: 'type="text" autocomplete="off" maxlength="30"', hint: t('course.shortHint') })}
      ${field('code', 'course.code', { attrs: 'type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20"' })}
      ${field('exam', 'course.examDate', { attrs: `type="date" min="2000-01-01" max="2099-12-31"${date ? '' : ' class="blank"'}`, hint: `<span id="co-day">${longDate()}</span>${t('course.examHint')}`, end: `<button type="button" class="word" id="co-clear" data-act="course-no-exam"${date ? '' : ' hidden'}>${t('course.noExam')}</button>` })}
      ${S.ui.failed ? `<p class="failed" id="co-failed" role="alert" tabindex="-1">${t(S.ui.failed)}</p>` : ''}
      <div class="exits"><button class="btn filled" data-act="course-save">${t('common.save')}</button><button class="btn text" data-act="back">${t('common.cancel')}</button>${c ? `<button class="btn text away" data-act="course-delete">${t('course.delete')}</button>` : ''}</div></div></div></div>`);
  }
  const called = () => quote(en(Content.of(open(), 'name'))); // for a page: marked up
  // Back to where the form was opened; without a history, to Library.
  function leave(said) {
    if (S.history.length) App.back(); else { S.route = { name: 'library' }; S.ui = {}; App.render({ nav: 'back' }); }
    if (said) App.snack(said);
  }
  // Keeps the change, or takes it back and says why when the storage is full.
  function keep(undo) {
    if (Adding.kept()) return true;
    undo(); App.persist();
    S.ui.failed = 'add.errFull'; App.render(); document.getElementById('co-failed').focus();
    return false;
  }

  Screens.add({
    routes: { course: { view: form, dest: 'library', bare: true } },
    sheets: {
      'course-full': { label: 'course.delete', modal: true, view: () => `<div class="result"><h3>${t('course.fullQ', { name: called() })}</h3><p class="t-bl">${t('course.fullText')}</p><ul class="ruled">${inIt(open().id).map(([key, n]) => `<li>${t(key, { n })}</li>`).join('')}</ul></div>` },
    },
    act: {
      'course-new'() { K.closeResult(); App.focusAfter('#co-name'); App.go('course'); },
      'course-edit'(el) { App.go('course', { courseId: el.dataset.course }); },
      'course-no-exam'() { (S.ui.form = S.ui.form || {})['co:exam'] = ''; App.focusAfter('#co-exam'); App.render(); },
      'course-save'() {
        const c = open(), text = (k) => String(value(k)).replace(/\s+/g, ' ').trim(), name = text('name');
        if (!name) { K.fieldFail('co-name', 'course.errName'); return; }
        // A date that is typed halfway reads as empty or as the year 20: the browser knows better.
        if (!document.getElementById('co-exam').validity.valid) { K.fieldFail('co-exam', 'course.errDate'); return; }
        const more = { code: text('code'), exam: text('exam') || null };
        if (c) {
          const before = JSON.stringify(c);
          Links.write(c, { name, short: text('short') });
          if (more.exam !== c.exam) c.examTime = null; // the time belonged to the other date
          Object.assign(c, more);
          if (!keep(() => { Object.keys(c).forEach((k) => delete c[k]); Object.assign(c, JSON.parse(before)); })) return;
        } else {
          const made = { id: Store.newId('k'), short: text('short') || null, name, ...more, term: null, examTime: null, language: null, aiRule: null, written: ['name', 'short'] };
          D().courses.push(made);
          if (!keep(() => { D().courses = D().courses.filter((x) => x !== made); })) return;
          Adding.choose(made.id);
        }
        leave(S.history.some((r) => r.name === 'add-check') ? '' : 'snack.courseSaved');
      },
      'course-delete'() {
        const c = open();
        if (inIt(c.id).length) { openResult({ kind: 'course-full' }); return; }
        App.undoable('snack.deletedName', { name: quote(Content.of(c, 'name')) }, () => {
          D().courses = D().courses.filter((x) => x !== c);
          S.history = S.history.map((r) => (r.course === c.id ? { ...r, course: '' } : r));
          leave();
        });
      },
    },
    input: {
      // In place: a render would take the cursor out of the part of the date that is being typed.
      course(el) {
        Screens.input.form(el);
        if (el.id !== 'co-exam') return;
        el.classList.toggle('blank', !el.value); document.getElementById('co-clear').hidden = !el.value;
        document.getElementById('co-day').textContent = longDate();
      },
    },
  });
  window.Courses = { note, newBtn };
})();
