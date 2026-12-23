/* What the conversation answers from, two sources side by side, a problem that is not solved here, and all articles. */
(function () {
  const { D, S, W, w, esc, C, P, Src } = M, K = V.kit, { icon, pill, round, glyph, badge, ai, srcDots, top2, page, foot, field, row, strips, en, clip, picture, Art } = K, ACT = App.act, X = EXTRA, pick = (x) => x[S.lang === 'zh' ? 1 : 0];
  Object.assign(W, {
    thinking: ['Looking through your sources', '正在翻你的资料'], answered: ['answered from', '根据这些段落回答'], noAns: ['The demo has no prepared answer. These passages have the words of your question.', '演示没有为这个问题准备回答。下面几段和你的问题用词相近。'], neverA: ['This course is never sent to a model, so there is no AI answer.', '这门课设为不发送给模型，所以没有 AI 回答。'], offA: ['You are offline. Your question waits here and is answered when you are connected.', '现在没有网络。问题先记着，连上后再回答。'], noHit: ['Nothing in your sources has these words.', '你的资料里没有讲到这个。'],
    passagesH: ['In your sources', '资料里的段落'], cardsH: ['Your cards', '你的卡片'], termsH: ['Terms in it', '里面的术语'], toCard: ['Make it a card', '做成卡片'], toNote: ['Keep as a note', '存成笔记'], isCard: ['You have a card with this question', '你已经有一张这样的卡片'],
    compare: ['Compare', '对比'], problem: ['Problem', '难题'], cmpT: ['Compare', '对比'], cmpS: ['two sources', '两份资料'], first: ['First', '第一份'], second: ['Second', '第二份'], sameH: ['Both say', '都讲到'], diffH: ['They differ', '说法不同'], oneH: ['Only in one', '只有一份讲到'], cmpAi: ['compared these passages', '对比了这些段落'], cmpCode: ['There is no prepared comparison for this pair. This is what the app finds by the terms in your glossary.', '这两份没有现成的对比。下面是应用按你的术语表找出来的。'], cmpNone: ['They share no term from your glossary.', '它们没有共同的术语。'], onlyIn: ['Only in {s}', '只在《{s}》里'], pickTwo: ['Choose two sources.', '选两份资料。'],
    probOwn: ['From your problem sets', '你习题里的题'], probT: ['A problem', '一道题'], probS: ['you cannot solve', '不会做'], probF: ['Type or paste the problem', '输入或粘贴题目'], probN: ['It is not solved here. You see what in your sources helps with it.', '这里不替你解题，只找出资料里能帮上忙的内容。'], shoot: ['Take a photo of it', '拍下题目'], work1: ['Work it out step by step', '一步一步写出来'], calcIt: ['Calculate', '算一算'],
    dailyT: ['Daily reading', '每日阅读'], dailyS: ['{n} articles', '{n} 篇文章'], secAll: ['All', '全部'], press: ['World news', '国际新闻'], academic: ['Academic', '学术资料'], news: ['Research news', '科研新闻'], savedA: ['Saved', '已收藏'], savedNo: ['No saved articles yet. Save one on its page.', '还没有收藏。在文章页里可以收藏。'], how: ['The nearer an article is to your courses, the higher it stands. What you like or save counts from tomorrow on.', '离你的课程越近，排得越靠前。喜欢和收藏的从明天起也会影响顺序。'],
    because: ['Because you are taking {c}', '因为你在学{c}'], words1: ['Words of the course in it: {w}', '文中有这门课的词：{w}'], like: ['Like', '喜欢'], save1: ['Save', '收藏'], toLibA: ['Add to the library', '加入资料库'], inLib: ['Open in the library', '在资料库里打开'], forCourse: ['For which course?', '放进哪门课？'], addWhatA: ['Title, our summary and the link are added. The article itself is not copied; paste the paragraphs you need.', '会加入标题、我们写的摘要和链接，不复制文章本身。需要的段落可以自己粘贴。'], artAdded: ['Added to {c}', '已加入{c}'],
  });
  const cut = (h, room = 200) => { const { from, to } = Finder.excerpt(h.text, h.marks || [], room), part = [...(h.marks || [])].filter((m) => m[0] >= from && m[1] <= to); let out = '', at = from; part.forEach(([a, b]) => { out += esc(h.text.slice(at, a)) + `<strong>${esc(h.text.slice(a, b))}</strong>`; at = b; }); return `${from ? '…' : ''}${out}${esc(h.text.slice(at, to))}${to < h.text.length ? '…' : ''}`; };
  const passage = (h, i) => row({ no: i + 1, text: `<span class="said" ${/[\u3400-\u9fff]/.test(h.text) ? '' : 'lang="en"'}>${cut(h)}</span>`, sub: esc(M.anchor(h.id)), o: { act: 'source', pid: h.id }, cls: 'quoted' });
  const cards = (list) => strips(list.map((c) => row({ no: glyph(c.state), text: en(M.text(c)), sub: t('state.' + c.state), o: { act: 'open-card', id: c.id, tile: 'fc-' + c.id } })), w('cardsH'));
  const terms = (list) => (list.length ? `<section class="block"><h2 class="parth">${w('termsH')}</h2><div class="pills">${list.map((g) => pill(`${en(g.term)}<span lang="zh-CN">${esc(g.translation)}</span>`, App.goItem({ type: 'term', id: g.id }))).join('')}</div></section>` : '');
  const cardOf = (text) => { const own = Finder.bare(text); return own && D.cards.find((c) => [c.text, M.text(c)].some((x) => Finder.bare(x) === own)); };

  // ---------- asking ----------
  const prepared = (q) => { const own = Finder.bare(q), l = q.toLowerCase(); return D.ai.asks.find((a) => [a.q, Content.ZH[a.q]].some((x) => x && Finder.bare(x) === own)) || D.ai.asks.find((a) => a.keywords && a.keywords.every((g) => g.some((k) => l.includes(k)))); };
  function answer(q, course) {
    const found = Finder.find(D, q, { course, lang: S.lang }), a = prepared(q), ids = a ? [...new Set(a.answer.flatMap((x) => x.anchors))] : [], src = ids.map((i) => P(i) && Src(P(i).sourceId)), ok = a && src.every((s) => s && (!course || s.courseId === course)), held = ok && src.some((s) => M.course(s.courseId).never);
    return { a: ok && !held ? a : null, ids, held, found, near: Finder.closest(D, q, { course, lang: S.lang, not: ok && !held ? ids : [], limit: 4 }) };
  }
  const made = (text, pid, state, done) => { const id = M.fresh(Src(P(pid).sourceId).courseId, pid, text, state, { plain: true, written: ['text'] }); App.redraw(); App.say(M.told(id), () => { M.drop(id); App.draw(); }); if (done) done(id); };
  const toNote = (q, x, mine) => { D.notes.unshift({ id: Store.newId('n'), courseId: Src(P(x.ids[0]).sourceId).courseId, passageId: x.ids[0], title: q, text: mine || x.a.answer.map((y) => M.local(y.text)).join('\n'), date: M.TODAY, written: ['title', 'text'] }); App.say(w('saved')); };
  App.lib = { answer, prepared, passage, cards, terms, cardOf, made, note: toNote }; // the conversation answers with these
  App.root.addEventListener('keydown', (ev) => { const f = ev.target.dataset && ev.target.dataset.enter; if (f && ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); ACT[f](); } });

  // ---------- two sources ----------
  const text = (sid) => D.passages.filter((p) => p.sourceId === sid), has = (p, g) => Recommend.has(p.text, g.term) || (p.zh && Recommend.has(p.zh, g.translation)) || (p.lang === 'zh' && Recommend.has(p.text, g.translation));
  function byTerms(a, b) { const pa = text(a), pb = text(b), out = { same: [], a: [], b: [] }; D.glossary.forEach((g) => { const x = pa.find((p) => has(p, g)), y = pb.find((p) => has(p, g)); if (x && y) out.same.push([g, [x.id, y.id]]); else if (x) out.a.push([g, [x.id]]); else if (y) out.b.push([g, [y.id]]); }); return out; }
  V.compare = (r) => {
    const list = D.sources.filter((s) => text(s.id).length); if (!r.a) { r.a = r.id && text(r.id).length ? r.id : Src('s-ch5') ? 's-ch5' : (list[0] || {}).id; const c = r.a && Src(r.a).courseId; r.b = (list.find((s) => s.id !== r.a && X.COMPARE[[r.a, s.id].sort().join(' ')]) || list.find((s) => s.id !== r.a && s.courseId === c) || list.find((s) => s.id !== r.a) || {}).id; }
    const choose = (side) => `<button class="tile side1 ${r[side] ? M.course(Src(r[side]).courseId).k : ''}" data-act="sheet" data-sheet="source" data-v="${side}"><span class="b">${w(side === 'a' ? 'first' : 'second')}</span><span class="tx">${r[side] ? en(M.srcTitle(Src(r[side]))) : '–'}</span></button>`;
    let out = `<p>${w('pickTwo')}</p>`;
    if (r.a && r.b) {
      const X1 = X.COMPARE[[r.a, r.b].sort().join(' ')], part = (h, l) => (l.length ? `<section class="tile block pad cmp"><h2>${w(h)}</h2>${l.map(([x, at]) => `<div><p class="said">${pick(x)}</p>${srcDots(at.filter((i) => P(i)))}</div>`).join('')}</section>` : '');
      if (X1) out = `${ai(w('cmpAi'), srcDots([...new Set([...X1.same, ...X1.differ].flatMap((x) => x[1]))].slice(0, 4)))}<div class="cmps">${part('sameH', X1.same)}${part('diffH', X1.differ)}${part('oneH', X1.one)}</div>`;
      else { const y = byTerms(r.a, r.b), l = (h, rows) => (rows.length ? `<section class="tile block pad cmp"><h2>${h}</h2>${rows.map(([g, at]) => `<div><p>${en(g.term)} <span lang="zh-CN">${esc(g.translation)}</span></p>${srcDots(at)}</div>`).join('')}</section>` : ''); out = `<p class="note big">${w('cmpCode')}</p>${y.same.length ? '' : `<p>${w('cmpNone')}</p>`}<div class="cmps">${l(w('sameH'), y.same)}${l(esc(w('onlyIn', { s: M.srcTitle(Src(r.a)) })), y.a)}${l(esc(w('onlyIn', { s: M.srcTitle(Src(r.b)) })), y.b)}</div>`; }
    }
    return page('compare', `${top2(w('cmpT'), w('cmpS'))}<div class="sides">${choose('a')}${choose('b')}</div>${out}`);
  };
  V.sheets.source = (x, head) => { const r = App.top().route; return `${head(w(x.v === 'a' ? 'first' : 'second'))}<div class="strips"><ol>${D.sources.filter((s) => text(s.id).length && s.id !== r[x.v === 'a' ? 'b' : 'a']).map((s) => row({ no: M.course(s.courseId).badge, text: en(M.srcTitle(s)), end: r[x.v] === s.id ? icon('check') : '', o: { act: 'cmp', id: s.id, v: x.v }, cls: M.course(s.courseId).k })).join('')}</ol></div>`; };
  ACT.cmp = (el) => { App.top().route[el.dataset.v] = el.dataset.id; App.shutSheet(); App.redraw(); };

  // ---------- a problem ----------
  const probText = () => (D.typed.problem || {}).text || '';
  function helps(q) {
    if (!q.trim()) { const l = D.passages.filter((p) => (Src(p.sourceId) || {}).type === 'image' && /[?？]|find |求|题|explain/i.test(p.text)).slice(0, 4); return strips(l.map((p, i) => row({ no: i + 1, text: `<span class="said">${en(clip(S.lang === 'zh' && p.zh ? p.zh : p.text, 120))}</span>`, sub: esc(M.anchor(p.id)), o: { act: 'prob-this', pid: p.id } })), w('probOwn')); } const near = Finder.closest(D, q, { lang: S.lang, limit: 3 }), ids = near.map((h) => h.id), all = [...new Map([...Finder.find(D, q, { lang: S.lang }).cards.map((h) => h.rec), ...D.cards.filter((c) => ids.includes(c.anchors[0]))].map((c) => [c.id, c])).values()].slice(0, 4), same = cardOf(q);
    return `<div class="acts">${same ? pill(w('isCard'), { act: 'open-card', id: same.id, tile: 'fc-' + same.id }, 'on') : near.length ? pill(w('toCard'), { act: 'prob-card' }, 'on') : ''}${pill(w('work1'), { act: 'go', to: 'steps', id: '' })}${(q.match(/\d/g) || []).length > 3 ? pill(w('calcIt'), { act: 'prob-calc' }) : ''}</div>${near.length ? strips(near.map(passage), w('passagesH')) : `<p>${w('noHit')}</p>`}${terms(Finder.named(D, q))}${cards(all.filter((c) => c !== same))}`;
  }
  V.problem = (r) => { const v = (r.v = { text: probText() }); return page('problem', `${top2(w('probT'), w('probS'))}<div class="two-col"><div><p>${w('probN')}</p>${field(w('probF'), 'text', v.text, { rows: 6 })}<div class="acts">${pill(w('shoot'), { act: 'go', to: 'camera', tile: 'camera' })}</div></div><div data-help>${helps(v.text)}</div></div>`); };
  let wait = 0; App.typed.problem = (el, r) => { D.typed.problem = { text: el.value }; clearTimeout(wait); wait = setTimeout(() => { const h = App.top() && App.top().route === r && App.top().in.querySelector('[data-help]'); if (h) h.innerHTML = helps(el.value); }, 250); };
  Object.assign(ACT, {
    'prob-this'(el) { const p = P(el.dataset.pid); D.typed.problem = { text: S.lang === 'zh' && p.zh ? p.zh : p.text }; App.redraw(); },
    'prob-card'() { const q = probText().trim(), near = Finder.closest(D, q, { lang: S.lang, limit: 1 })[0]; if (near) made(q, near.id, 'confused'); },
    'prob-calc'(el) { const n = (probText().replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || []).map(Number), near = Finder.closest(D, probText(), { lang: S.lang, limit: 1 })[0], has4 = n.length >= 4, back = /instead of|falls? from|而不是/.test(probText()); App.open({ kind: 'calc', id: near ? near.id : 'p3', ...(has4 && { v: { P1: n[0], P2: n[1], Q1: back && /instead of/.test(probText()) ? n[3] : n[2], Q2: back && /instead of/.test(probText()) ? n[2] : n[3] } }) }, el); },
  });

  // ---------- articles ----------
  const ranked = () => Recommend.rank(ARTICLES.items, { ...D, topics: D.topics || APP_DATA.topics }, M.TODAY), whyA = (x) => (x && x.courseId ? w('because', { c: M.course(x.courseId).name }) : '');
  V.daily = (r) => {
    const on = r.sec || 'all', list = ranked().filter(({ item: a }) => (on === 'all' ? true : on === 'saved' ? D.feed.saves[a.id] : a.section === on));
    return page('daily', `${top2(w('dailyT'), w('dailyS', { n: list.length }))}<p>${w('how')}</p><div class="pills" role="group">${['all', 'press', 'academic', 'news', 'saved'].map((k) => pill(w({ all: 'secAll', saved: 'savedA' }[k] || k), { act: 'daily-sec', v: k }, on === k ? 'on' : '', `aria-pressed="${on === k}"`)).join('')}</div>
      ${list.length ? `<div class="arts">${list.map((x) => { const a = x.item; return `<button class="tile article" data-act="open-article" data-id="${a.id}" data-tile="ar-${a.id}" data-key="ar-${a.id}"><span class="pic">${picture(a)}</span><span class="tx" data-title>${en(a.title)}</span><span class="under">${esc(whyA(x))}</span><span class="meta"><span>${esc(S.lang === 'zh' ? a.sourceZh : a.source)}</span><span>${a.minutes} ${w('min')}</span></span></button>`; }).join('')}</div>` : `<p>${w('savedNo')}</p>`}<p class="note">${w('until', { d: I18n.date(ARTICLES.captured) })}</p>`);
  };
  V.artMore = (id) => { const x = ranked().find((r) => r.item.id === id); return x && x.courseId ? `<div class="mine"><span class="b">${esc(whyA(x))}</span><p>${esc(w('words1', { w: x.words.map((k) => (Array.isArray(k) ? pick(k) : k)).join(S.lang === 'zh' ? '、' : ', ') }))}</p></div>` : ''; };
  V.artActs = (id) => { const there = D.sources.find((s) => s.articleId === id), b = (kind, l) => { const on = !!D.feed[kind][id]; return pill(w(l), { act: 'feed', id, v: kind }, on ? 'on' : '', `aria-pressed="${on}"`); }; return `${b('likes', 'like')}${b('saves', 'save1')}${there ? pill(w('inLib'), { act: 'open-source', id: there.id, tile: 'al' }) : pill(w('toLibA'), { act: 'sheet', sheet: 'artadd', id })}`; };
  V.sheets.artadd = (x, head) => `${head(w('forCourse'))}<p>${w('addWhatA')}</p><div class="strips"><ol>${D.courses.map((c) => { const k = M.course(c.id); return row({ no: k.badge, text: en(k.name), end: icon('plus'), cls: k.k, o: { act: 'art-add', id: x.id, v: c.id } }); }).join('')}${row({ no: icon('plus'), text: w('newCourse'), o: { act: 'art-course', id: x.id } })}</ol></div>`;
  const addArt = (id, cid) => { ArticleSource.add(D, Art(id), cid, ARTICLES.captured); App.redraw(); App.say(w('artAdded', { c: M.course(cid).name })); };
  Object.assign(ACT, {
    'daily-sec'(el) { App.top().route.sec = el.dataset.v; App.redraw(); }, feed(el) { const m = D.feed[el.dataset.v], id = el.dataset.id; if (m[id]) delete m[id]; else m[id] = M.TODAY; App.redraw(); },
    'art-add'(el) { App.shutSheet(); addArt(el.dataset.id, el.dataset.v); }, 'art-course'(el) { const id = el.dataset.id; App.shutSheet(); App.open({ kind: 'course', id: '', done: (cid) => setTimeout(() => addArt(id, cid), 50) }); },
  });
})();
