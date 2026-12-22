/*
 * The pages around a link (links.js has the logic): one page each for a source, a card, a term and a
 * note, with what links to it and what only mentions it; the form for a card or note; renaming in place;
 * what happens behind a [[name]] that leads nowhere. The list that opens at [[ is in link-list.js.
 *
 * Any textarea with data-links gets that list. It keeps the names as typed: what is stored goes through
 * Links.toStored, what a field shows through Links.toEdit.
 */
(function () {
  const K = Screens.kit;
  const { esc, words, mastery, aiTag, fmtDate, quote } = UI;
  const { CARD, P, TERM, COURSE, en } = K;
  const course = (id) => (COURSE(id) ? id : ''); // the course of a draft may be deleted since
  const st = () => window.S, D = () => window.S.data;
  const { keyOf, refOf } = Links;
  const kind = (type) => ({ source: t('graph.aSource'), card: t('graph.aCard'), term: t('graph.aTerm'), note: t('graph.aNote') }[type]);
  const nameOf = (ref) => Links.titleOf(D(), ref);
  const courseOf = (ref) => { const id = Links.courseOf(D(), ref); return id && COURSE(id) ? en(K.courseShort(id)) : ''; };
  const noteText = (n) => Content.of(n, 'text') || '';
  const NAV = { source: 'sourceId', card: 'cardId', term: 'termId', note: 'noteId' }; // in the route of a page
  // A closed-book page gives nothing away (review.js).
  const closed = (ref) => ref.type === 'card' && !!CARD(ref.id) && Review.closed(CARD(ref.id));

  // ---------- a text with links ----------
  // HTML of the student's own text. from: the record it stands in, for a name that leads nowhere.
  // live false: the words only, because it stands in a button or a link would give an answer away.
  function inline(text, from, live = true, tag = 'span') {
    if (!live) return en(Links.plain(D(), text));
    const lang = Links.langOf(text), ui = I18n.lang === 'zh' ? 'zh-CN' : 'en';
    // Chinese words in an English text keep their own font and voice.
    const own = (s) => (lang === 'zh' ? esc(s) : esc(s).replace(/[\u3400-\u9fff]+/g, '<span lang="zh">$&</span>'));
    return `<${tag} lang="${lang}">${Links.parse(Links.index(D()), text).map((p) => {
      if (p.ref) return `<a class="lk" href="#" data-act="open-link" data-ref="${keyOf(p.ref)}">${own(Links.titleOf(D(), p.ref, lang))}</a>`;
      if (p.miss === undefined) return own(p.text);
      const why = p.many.length ? 'many' : p.gone ? 'gone' : 'none';
      return `<a class="lk miss" href="#" data-act="link-miss" data-ref="${keyOf(from)}" data-raw="${esc(p.raw)}" data-name="${esc(p.miss)}" data-why="${why}">${own(p.miss)}<span class="lkm" lang="${ui}">${t(why === 'many' ? 'link.several' : 'link.missing')}</span></a>`;
    }).join('')}</${tag}>`;
  }
  const fieldLang = (s) => (/[\u3400-\u9fff]/.test(s) ? 'zh' : Links.langOf(s)); // a field has one language
  const rich = (text, from, live = true) => `<div class="own">${text.split(/\n+/).filter((x) => x.trim()).map((x) => (live ? inline(x, from, live, 'p') : `<p>${inline(x, from, live)}</p>`)).join('')}</div>`;

  // ---------- what links here, what only mentions it ----------
  const around = (x) => `<span class="ex"${K.enAttr(x.before + x.hit + x.after)}>${esc(x.before)}<b>${esc(x.hit)}</b>${esc(x.after)}</span>`;
  const linkRow = (ref, x) => `<button class="row" data-act="open-link" data-ref="${keyOf(ref)}"><span class="head">${en(nameOf(ref))}</span>${K.facts([kind(ref.type), courseOf(ref)])}${around(x)}</button>`;
  const mentionRow = (ref, x) => (x.passage
    ? `<button class="row" data-act="open-anchor" data-p="${esc(x.passage)}"><span class="head">${en(K.anchorLabel(x.passage))}</span>${around(x)}</button>`
    : linkRow(x.ref, x)) + (x.field ? `<button class="btn text" data-act="mention-link" data-ref="${keyOf(ref)}" data-from="${keyOf(x.ref)}" data-at="${x.at}" data-hit="${esc(x.hit)}">${t('item.toLink')}</button>` : '');
  const FEW = 5; // mentions shown at first
  // A part with nothing in it is left out.
  function links(ref, h = 'h2') {
    if (closed(ref)) return '';
    const back = Links.backlinks(D(), ref), all = Links.mentions(D(), ref), some = st().ui.allMentions ? all : all.slice(0, FEW);
    const part = (id, text, n, body) => (n ? `<section id="${id}" tabindex="-1"><${h} class="sect">${text}<span>${n}</span></${h}>${body()}</section>` : '');
    if (!back.length && !all.length) return '';
    return `<div class="lks">${part('lk-back', t('item.backlinks'), back.length, () => `<ul>${back.map((x) => `<li>${linkRow(x.ref, x)}</li>`).join('')}</ul>`)}
      ${part('lk-mentions', t('item.mentions'), all.length, () => `<ul>${some.map((x) => `<li>${mentionRow(ref, x)}</li>`).join('')}</ul>${all.length > some.length ? `<button class="btn text" data-act="all-mentions">${t('item.allMentions', { n: all.length })}</button>` : ''}`)}</div>`;
  }

  // ---------- the name, and changing it in place ----------
  const fieldsOf = (ref) => (ref.type === 'term' ? [['term', 'res.term', 'en'], ['translation', 'res.chinese', 'zh']] : [['title', 'item.name', '']]);
  const valueOf = (ref, f) => (ref.type === 'term' ? TERM(ref.id)[f] || '' : nameOf(ref));
  function name(ref, tag) {
    const key = keyOf(ref), cls = tag === 'h1' ? 'title' : 't-title';
    if (st().ui.rename !== key) return `<${tag} class="${cls}${ref.type === 'term' ? ' entry' : ''}" tabindex="-1">${ref.type === 'term' ? `${en(TERM(ref.id).term)}<span lang="zh">${esc(TERM(ref.id).translation)}</span>` : words(en(nameOf(ref)))}</${tag}>`;
    const n = Links.backlinks(D(), ref).length;
    return `<form class="rename">${fieldsOf(ref).map(([f, label, lang]) => {
      const id = 'rn-' + f, value = K.F('rn:' + f, valueOf(ref, f));
      return `<div class="${K.tfCls(id)}"><label for="${id}">${t(label)}</label><input id="${id}" autocomplete="off" lang="${lang || fieldLang(value)}" data-input="form" data-k="rn:${f}" ${K.tfAria(id)} value="${esc(value)}">${K.tfSup(id)}</div>`;
    }).join('')}${n ? `<p>${t('item.renameNote', { n })}</p>` : ''}
      <div class="exits"><button class="btn filled" data-act="rename-save" data-ref="${key}">${t('common.save')}</button><button class="btn text" type="button" data-act="rename-end">${t('common.cancel')}</button></div></form>`;
  }
  // The quiet actions every item has.
  const actions = (ref) => `${closed(ref) ? '' : `<button class="btn outlined" data-act="graph" data-key="${keyOf(ref)}">${t('graph.show')}</button>`}
      <span class="quiet">${st().ui.rename === keyOf(ref) ? '' : `<button class="btn text" data-act="rename" data-ref="${keyOf(ref)}">${t('item.rename')}</button>`}${ref.type === 'card' || ref.type === 'note' ? `<button class="btn text" data-act="edit" data-ref="${keyOf(ref)}">${t(D().drafts[keyOf(ref)] ? 'item.resume' : 'item.edit')}</button>` : ''}${ref.type === 'source' ? Adding.deleteBtn(Links.recordOf(D(), ref)) : ''}</span>`;

  // ---------- the four items ----------
  // What stands under the name. h: the level of the headings.
  const ABOUT = {
    source: (s, ref, h) => `${K.sourceAbout(s, actions(ref))}${links(ref, h)}`,
    term: (g, ref, h) => `<div class="icols"><div><p class="t-bl">${en(Content.local(g.definition))}</p>${K.termMore(g, actions(ref))}</div>${links(ref, h)}</div>`,
    card(c, ref, h) {
      const hide = closed(ref), question = Content.of(c, 'text'), sect = (text) => `<${h} class="sect">${text}</${h}>`, anchors = c.anchors.filter(P), points = c.ownPoints || [];
      return `<div class="icols"><div>${K.facts([courseOf(ref), ...K.cardNotes(c)], mastery(c.state, 'cdst:' + c.id))}
        ${question.replace(/[.。]$/, '') === nameOf(ref) ? '' : `<p class="t-tl question">${words(en(question))}</p>`}
        <div class="exits"><button class="btn filled" data-act="open-card" data-card="${c.id}" data-from="library">${t('item.review')}</button>${actions(ref)}</div>
        ${c.note ? sect(t('res.yourNote')) + rich(Content.of(c, 'note'), ref, !hide) : ''}
        ${hide ? `<p class="settext">${t('item.closed')}</p>` : `${points.length ? `${sect(t('item.points'))}<ul class="ruled">${points.map((x) => `<li>${en(x)}</li>`).join('')}</ul>` : ''}
          ${anchors.length ? sect(t('ask.sources')) + K.sourceRows(anchors) : ''}`}
        ${c.origin === 'ai' ? `<div class="exits">${aiTag('role.card', c.edited, c.anchors)}</div>` : ''}</div>${links(ref, h)}</div>`;
    },
    note(n, ref, h) {
      const p = n.passageId && P(n.passageId);
      return `<div class="icols"><div>${K.facts([courseOf(ref) || t('graph.noCourse'), n.date && fmtDate(n.date)])}
        ${rich(noteText(n), ref)}<div class="exits">${actions(ref)}</div>
        ${p ? `<${h} class="sect">${t('common.source')}</${h}>${K.sourceRows([p.id])}` : ''}</div>${links(ref, h)}</div>`;
    },
  };
  const about = (ref, h) => ABOUT[ref.type](Links.recordOf(D(), ref), ref, h);
  // Beside a list: the name and all of it.
  const body = (ref) => name(ref, 'h2') + about(ref, 'h3');
  function page(type) {
    const ref = { type, id: st().route[NAV[type]] };
    if (!Links.recordOf(D(), ref)) return K.shell(K.topbar({ title: t('item.gone') }));
    return K.shell(`<header class="phead">${K.bar(K.backBtn())}<div class="ttl">${name(ref, 'h1')}</div></header>
      <div class="scroll" data-keep-scroll="item:${keyOf(ref)}"><div class="listing">${about(ref, 'h2')}</div></div>`);
  }

  // ---------- Library ----------
  // A row opens its item beside the list on wide windows, and as a page of its own on others.
  const TAB = { card: 'cards', note: 'notes' };
  const inList = (type) => K.wide() && st().route.name === 'library' && st().route.tab === TAB[type];
  const shown = (route) => { const type = Object.keys(TAB).find((x) => route.tab === TAB[x]), id = type && route[NAV[type]]; return id && Links.recordOf(D(), { type, id }) ? { type, id } : null; };
  function beside(route) {
    const ref = shown(route);
    return ref && { home: `[data-ref="${keyOf(ref)}"]`, html: K.inPane('item:' + keyOf(ref), body(ref)) };
  }
  const row = (ref, head, facts) => `<li><button class="row crd" data-act="item" data-ref="${keyOf(ref)}"${inList(ref.type) && st().route[NAV[ref.type]] === ref.id ? ' aria-current="true"' : ''}>${head}${facts}</button></li>`;
  const noteRow = (n) => {
    const ref = { type: 'note', id: n.id }, text = Links.line(Links.plain(D(), noteText(n))).trim(), p = n.passageId && P(n.passageId);
    return row(ref, `<span><span class="head">${words(en(nameOf(ref)))}</span>${text && text.replace(/[.。]$/, '') !== nameOf(ref) ? `<span class="def"${K.enAttr(text)}>${esc(text)}</span>` : ''}</span>`, K.facts([n.date && fmtDate(n.date), p && en(K.anchorLabel(p.id))]));
  };
  function noteList(items) {
    const list = (course) => items.filter((n) => Links.courseOf(D(), { type: 'note', id: n.id }) === course);
    const parts = [...D().courses.map((c) => [c.id, K.courseName(c), Courses.note(c)]), [null, t('graph.noCourse'), '']].filter(([id]) => list(id).length);
    // A new note that was not saved yet is not lost from view either.
    const half = Object.entries(D().drafts).filter(([key]) => key.startsWith('new')).map(([key, { now, route }]) => `<li><button class="row crd" data-act="note-resume" data-key="${esc(key)}"><span class="head">${words(en(now.title || route.title || Links.short(Links.plain(D(), now.text)) || t('cap.note')))}</span>${K.facts([t('note.unsaved')])}</button></li>`).join('');
    return `<div class="exits"><button class="btn outlined" data-act="note-new">${t('note.write')}</button></div>${half && `<ul>${half}</ul>`}${parts.map(([id, title, code]) => K.group(title, code, `<ul>${list(id).map(noteRow).join('')}</ul>`)).join('') || `<p class="empty">${t('common.noneYet')}</p>`}`;
  }

  // ---------- the form ----------
  // What is typed is a draft in the data until it is saved or given up, so going back or closing the app
  // loses nothing. It holds only the fields that were changed: now, what the form says, and was, what the
  // item said then. So saving writes nothing else, and asks where the item has changed as well. Links in
  // it are ids, as in the item. Its key is the item's. A new note has "new", or "new:" and the missing
  // name it is written for, and keeps the route to its form.
  const target = () => { const { ref } = st().route; return ref ? refOf(ref) : { type: 'note', id: null }; };
  const draftKey = () => st().route.ref || st().route.draft || 'new';
  const fieldOf = (k) => (k === 'question' ? 'text' : k);
  const inStore = (k, v) => (Object.values(Links.FIELD).includes(k) ? Links.toStored(D(), v) : v);
  // What the item has, whatever the language of the interface.
  function saved(ref, k) {
    const rec = Links.recordOf(D(), ref);
    return k === 'points' ? (rec.ownPoints || []).join('\n') : k === 'courseId' ? Links.courseOf(D(), ref) || '' : rec[fieldOf(k)] || '';
  }
  // What the form shows before anything is changed.
  const start = (ref, k) => (!ref.id ? (k === 'courseId' ? course(st().route.courseId) : st().route[k]) || '' : ['points', 'courseId'].includes(k) ? saved(ref, k) : Content.of(Links.recordOf(D(), ref), fieldOf(k)) || '');
  const value = (k) => { const d = D().drafts[draftKey()]; return d && k in d.now ? d.now[k] : start(target(), k); };
  function setDraft(k, typed) {
    const ref = target(), key = draftKey(), { name: _, ...route } = st().route, v = inStore(k, typed);
    const d = D().drafts[key] || (ref.id ? { now: {}, was: {} } : { now: {}, was: {}, route });
    if (v === inStore(k, start(ref, k))) { delete d.now[k]; delete d.was[k]; } else {
      if (!(k in d.now) && ref.id) d.was[k] = saved(ref, k);
      d.now[k] = v;
    }
    if (Object.keys(d.now).length) D().drafts[key] = d; else delete D().drafts[key];
    App.persistSoon();
  }
  const labelOf = (k) => t({ title: 'edit.title', question: 'edit.question', note: 'res.yourNote', points: 'edit.points', text: 'edit.text', courseId: 'lib.course' }[k]);
  function editPage() {
    const ref = target(), card = ref.type === 'card';
    if (ref.id && !Links.recordOf(D(), ref)) return K.shell(K.topbar({ title: t('item.gone') }));
    const field = (k, { hint = '', rows = 0, linked = false } = {}) => {
      const id = 'ed-' + k, label = labelOf(k), own = linked ? Links.toEdit(D(), value(k)) : value(k), at = `id="${id}" data-input="edit" data-k="${k}" lang="${fieldLang(own)}" ${K.tfAria(id) || (hint ? `aria-describedby="${id}-hint"` : '')}`;
      return `<div class="${K.tfCls(id)}"><label for="${id}">${label}</label>${rows ? `<textarea ${at} rows="${rows}" style="--rows:${rows}"${linked ? ' data-links' : ''}>${esc(own)}</textarea>` : `<input ${at} autocomplete="off" value="${esc(own)}">`}${K.tfSup(id)}${hint ? `<div class="support hint" id="${id}-hint">${hint}</div>` : ''}</div>`;
    };
    // Hints and key points were made for the question as it was.
    const made = card && (K.ladderFor(CARD(ref.id)) || K.keyPointsFor(CARD(ref.id)).length || K.checkOf(CARD(ref.id)));
    const title = field('title', { hint: t('edit.titleHint') }), linked = { linked: true, hint: t('edit.linkHint') };
    const form = card
      ? title + field('question', { rows: 2, hint: made ? t('edit.questionHint') : '' }) + field('note', { rows: 3, ...linked }) + field('points', { rows: 3, hint: t('edit.pointsHint') })
      : `${title}${field('text', { rows: 8, ...linked })}<div class="fieldgroup"><span class="fieldlabel">${t('lib.course')}</span>${K.choice(t('lib.course'), 'edit-course', [...D().courses.map((c) => [c.id, en(K.courseShort(c.id))]), ['', t('graph.noCourse')]], value('courseId'))}</div>`;
    return K.shell(`${K.topbar({ title: t(card ? 'edit.card' : ref.id ? 'edit.note' : 'cap.note') })}<div class="scroll" data-keep-scroll="edit:${draftKey()}"><div class="listing"><div class="form">${form}
      <div class="exits stick"><button class="btn filled" data-act="edit-save">${t('common.save')}</button><button class="btn text" data-act="edit-drop">${t('common.cancel')}</button>${ref.id ? `<button class="btn text away" data-act="delete" data-ref="${keyOf(ref)}">${t(card ? 'del.card' : 'del.note')}</button>` : ''}</div></div></div></div>`);
  }
  // From the form to the item: back to where it was opened, or for a new note to its page.
  function leave(ref) {
    const S = st(), prev = S.history[S.history.length - 1];
    if (prev && (!ref || st().route.ref || st().route.from)) { App.back(); return; }
    S.route = ref ? Object.assign({ name: Links.routeOf(ref).name }, Links.routeOf(ref).params) : { name: 'library', tab: 'notes' };
    S.ui = {}; App.focusAfter('#appbody .title'); App.render({ nav: 'forward' });
  }

  // ---------- sheets ----------
  const SHEETS = {
    // A name that leads nowhere: choose among several, write it now, or change the text.
    'link-miss'(r) {
      const refs = r.why === 'many' ? Links.parse(Links.index(D()), r.raw)[0].many || [] : [];
      const one = (ref) => `<li><button class="li" data-act="link-fix" data-ref="${keyOf(ref)}"><span class="body"><span class="hd">${en(nameOf(ref))}</span><span class="sp">${K.facts([kind(ref.type), courseOf(ref)])}</span></span></button></li>`;
      return `<div class="result"><h3>${t({ many: 'link.manyQ', gone: 'link.goneQ', none: 'link.missQ' }[r.why], { name: quote(en(r.name)) })}</h3>
        ${refs.length ? `<ul class="list">${refs.map(one).join('')}</ul>` : `<div class="exits"><button class="btn outlined" data-act="link-write">${t('link.write')}</button><button class="btn text" data-act="edit" data-ref="${r.from}">${t('link.change')}</button></div>`}</div>`;
    },
    // The item got other words since the form was opened: neither of the two goes without a question.
    'edit-clash'(r) {
      const ref = target(), text = (k) => (k === 'courseId' ? courseOf(ref) || t('graph.noCourse') : en(Links.line(Links.plain(D(), start(ref, k)))) || t('common.none'));
      return `<div class="result"><h3>${t('clash.q')}</h3><p class="t-bl">${t('clash.text')}</p>${r.fields.map((k) => `<div><h4 class="tb-h">${labelOf(k)}</h4><p class="t-bl">${text(k)}</p></div>`).join('')}
        <div class="exits"><button class="btn text" data-act="edit-keep">${t('clash.keep')}</button><button class="btn outlined" data-act="edit-replace">${t('clash.replace')}</button></div></div>`;
    },
    'edit-drop': () => `<div class="result"><h3>${t('drop.q')}</h3><p class="t-bl">${t('drop.text')}</p>
      <div class="exits"><button class="btn text" data-act="close">${t('drop.no')}</button><button class="btn danger" data-act="do-drop">${t('drop.yes')}</button></div></div>`,
  };

  // ---------- actions ----------
  const short = (s) => { const x = Links.line(s); return x.length > 30 ? x.slice(0, 29) + '…' : x; }; // a notice is one line
  const go = (ref) => { const to = Links.routeOf(ref); App.focusAfter('#appbody .title'); App.go(to.name, to.params); };
  const act = {
    'open-link'(el) {
      const ref = refOf(el.dataset.ref), r = st().ui.result;
      if (!Links.recordOf(D(), ref)) return;
      // From "About this card" in the middle of an answer: what opens can hold the answer, like a source.
      if (r && r.kind === 'about') Review.helped(CARD(r.cardId));
      go(ref);
    },
    item(el) {
      const ref = refOf(el.dataset.ref), S = st();
      if (!inList(ref.type)) { go(ref); return; }
      S.route = Object.assign({}, S.route, { [NAV[ref.type]]: ref.id });
      S.ui = {}; App.render();
    },
    rename(el) {
      const S = st(), id = 'rn-' + fieldsOf(refOf(el.dataset.ref))[0][0];
      S.ui.rename = el.dataset.ref; S.ui.ferr = null;
      Object.keys(S.ui.form || {}).filter((k) => k.startsWith('rn:')).forEach((k) => { delete S.ui.form[k]; });
      App.focusAfter('#' + id); App.render();
      const field = document.getElementById(id); if (field) field.select();
    },
    'rename-end'() { const { ui } = st(), key = ui.rename; ui.rename = ui.ferr = null; App.focusAfter(`#appbody [data-act="rename"][data-ref="${key}"]`); App.render(); },
    'rename-save'(el) {
      const ref = refOf(el.dataset.ref), values = Object.fromEntries(fieldsOf(ref).map(([f]) => [f, String(K.F('rn:' + f, valueOf(ref, f))).trim()]));
      const empty = Object.keys(values).find((f) => !values[f]);
      if (empty) { K.fieldFail('rn-' + empty, 'err.name'); return; }
      const changed = Object.keys(values).some((f) => values[f] !== valueOf(ref, f));
      if (changed) Links.rename(D(), ref, values);
      act['rename-end'](); if (changed) App.snack('snack.renamed');
    },
    'all-mentions'() { st().ui.allMentions = true; App.focusAfter('#lk-mentions'); App.render(); },
    'mention-link'(el) {
      const { ref, from, at, hit } = el.dataset, done = Links.linkMention(D(), refOf(ref), { ref: refOf(from), at: Number(at), hit });
      App.focusAfter('#lk-mentions', '#lk-back'); App.render(); if (done) App.snack('snack.linked');
    },
    'link-miss'(el) { const { ref, raw, name: own, why } = el.dataset; K.openResult({ kind: 'link-miss', from: ref, raw, name: own, why }); },
    'link-fix'(el) { const { from, raw } = st().ui.result; Links.repair(D(), refOf(from), raw, refOf(el.dataset.ref)); K.closeResult(); App.render(); App.snack('snack.linked'); },
    'link-write'() {
      const { from, raw, name: title } = st().ui.result;
      App.focusAfter('#ed-text'); App.go('edit', { draft: 'new:' + title, title, from, raw, courseId: Links.courseOf(D(), refOf(from)) || '' });
    },
    'note-new'() { App.focusAfter('#ed-title'); App.go('edit', D().drafts.new ? D().drafts.new.route : { courseId: st().route.course || '' }); },
    'note-resume'(el) { App.focusAfter('#ed-text'); App.go('edit', D().drafts[el.dataset.key].route); },
    edit(el) { App.focusAfter('#ed-title'); App.go('edit', { ref: el.dataset.ref }); },
    'edit-course'(el) { setDraft('courseId', el.dataset.v); App.render(); },
    'edit-drop'() { if (D().drafts[draftKey()]) K.openResult({ kind: 'edit-drop' }); else act['do-drop'](); },
    'do-drop'() { delete D().drafts[draftKey()]; leave(st().route.ref && target()); },
    // Where the form and the item differ: the form goes over the item, or the item stays as it is.
    'edit-replace'() { const { was } = D().drafts[draftKey()]; st().ui.result.fields.forEach((k) => { was[k] = saved(target(), k); }); K.closeResult(); act['edit-save'](); },
    'edit-keep'() { const { now, was } = D().drafts[draftKey()]; st().ui.result.fields.forEach((k) => { delete now[k]; delete was[k]; }); K.closeResult(); act['edit-save'](); },
    'edit-save'() {
      Links.settle(D());
      const ref = target(), { now = {}, was = {} } = D().drafts[draftKey()] || {}, { from, raw } = st().route, text = (k) => value(k).trim();
      if (ref.type === 'card' && !text('question')) { K.fieldFail('ed-question', 'err.question'); return; }
      if (ref.type === 'note' && !text('text') && !text('title')) { K.fieldFail('ed-text', 'err.noteEmpty'); return; }
      const fields = ref.id ? Object.keys(now).filter((k) => ![was[k], text(k)].includes(saved(ref, k))) : [];
      if (fields.length) { K.openResult({ kind: 'edit-clash', fields }); return; }
      if (ref.id) {
        const rec = Links.recordOf(D(), ref), { points, courseId } = now, before = rec.text;
        Links.write(rec, Object.fromEntries(Object.keys(now).filter((k) => !['points', 'courseId'].includes(k)).map((k) => [fieldOf(k), text(k)])));
        if (now.note !== undefined && rec.asks) rec.asks = null; // it may hold the answer now, so it no longer stands beside the question
        if (courseId !== undefined) rec.courseId = course(courseId) || null;
        if (points !== undefined) {
          const own = points.split('\n').map((x) => x.trim()).filter(Boolean);
          // The points a miss was judged by are the old ones: the next answer is compared with the new.
          if (JSON.stringify(own) !== JSON.stringify(rec.ownPoints || [])) { const open = D().review[rec.id]; if (open) delete open.asked; }
          rec.ownPoints = own.length ? own : null;
        }
        if (ref.type === 'card' && rec.text !== before) {
          if (rec.origin === 'ai') rec.edited = true;
          // The question that was to follow, and one kept after a miss (review.js), belong to the old one.
          const open = D().review[rec.id]; if (open) { delete open.asked; if (open.page === 'follow' || open.page === 'done' || open.passed) open.page = 'ask'; open.more = open.passed = false; }
        }
      } else {
        ref.id = Store.newId('n');
        D().notes.push({ id: ref.id, title: text('title'), text: text('text'), courseId: course(value('courseId')) || null, passageId: null, date: K.TODAY() });
        if (from) Links.repair(D(), refOf(from), raw, ref);
        App.log('note', {});
      }
      delete D().drafts[draftKey()];
      Links.settle(D());
      leave(ref); App.snack('snack.saved');
    },
    // No question before it: the notice says what went, and Undo brings all of it back, its history too.
    delete(el) {
      const S = st(), { ref: key } = el.dataset, ref = refOf(key), nav = NAV[ref.type], name = quote(short(nameOf(ref))), n = Links.backlinks(D(), ref).length;
      App.undoable(n ? 'snack.deletedLinked' : 'snack.deletedName', { name, n }, () => {
        Links.remove(D(), ref);
        delete D().drafts[key];
        // No way back leads to its page or its form. A list it was open beside stays.
        S.history = S.history.filter((r) => r.ref !== key && (r[nav] !== ref.id || ['library', 'today'].includes(r.name)));
        S.history.forEach((r) => { if (r[nav] === ref.id) delete r[nav]; });
        // On a list that shows it beside itself, only that side closes.
        S.ui.result = null;
        if (['library', 'today'].includes(S.route.name) && S.route[nav] === ref.id) { delete S.route[nav]; App.render(); } else App.back();
      });
    },
  };
  const input = { edit(el) { K.clearErr(el); el.lang = fieldLang(el.value); setDraft(el.dataset.k, el.value); } };

  const view = (type) => ({ view: () => page(type), dest: 'library' });
  Screens.add({
    routes: { source: view('source'), cardinfo: view('card'), term: view('term'), note: view('note'), edit: { view: editPage, dest: 'library', bare: 'phone' } },
    sheets: { 'link-miss': { view: SHEETS['link-miss'], label: 'link.list', modal: true, long: true }, 'edit-clash': { view: SHEETS['edit-clash'], label: 'item.edit', modal: true, long: true }, 'edit-drop': { view: SHEETS['edit-drop'], label: 'item.edit', modal: true, own: true, long: true } },
    act, input,
  });
  window.LinkPages = { kind, courseOf, inline, body, beside, shown, row, noteRow, noteList };
})();
