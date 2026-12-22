/* What can be done with a passage, and the tools: practice, arithmetic, a figure, a chart, a derivation, writing, voice, camera. */
(function () {
  const { D, S, W, w, esc, C, P, Src } = M, K = V.kit, { icon, pill, round, glyph, roll, ai, srcDots, top2, page, foot, field, row, strips, en, clip } = K, ACT = App.act, X = EXTRA, pick = (x) => x[S.lang === 'zh' ? 1 : 0];
  Object.assign(W, {
    moreActs: ['More', '更多'], noAi: ['This demo has no prepared explanation for this passage.', '演示没有为这一段准备解释。'], ownTrans: ['Your translation', '你的译文'], markAs: ['Mark as', '标记为'], unmark: ['Remove the mark', '去掉标记'], hy: ['Exam', '考试重点'], hg: ['Definition', '定义'], hb: ['Example', '例子'], hp: ['Ask in class', '上课问'],
    withIt: ['What do you want to do with it?', '你想拿这一段做什么？'], breakdown: ['Break down the sentence', '拆开这个句子'], breakSaid: ['took one sentence of the passage apart', '拆开了这一段里的一个句子'], fix: ['Correct the translation', '改译文'], writeT: ['Write a translation', '写译文'], addTerm: ['Add to the glossary', '加入术语表'], writeNote: ['Write a note', '写笔记'], related: ['Related passages', '相关的段落'], relatedNone: ['Nothing else in your library is about this.', '资料库里没有别的内容讲到这里。'],
    calc: ['Calculate with these numbers', '用这些数算一算'], figure: ['Read the figure', '读这张图'], steps: ['Check my working', '检查我的推导'], express: ['Say it in English', '用英文转述'], expressZh: ['Say it in Chinese', '用中文转述'], means: ['Here it means', '这里的意思是'], transSaved: ['Your translation is used from now on.', '以后都用你改的译文。'],
    quiz: ['Practice question', '练习题'], mc: ['Multiple choice', '选择题'], short: ['Short answer', '简答题'], apply: ['A new case', '换个情境'], made1: ['wrote this question from', '出了这道题，依据'], right: ['That is right', '答对了'], wrong: ['Not this one', '不是这个'], notYet: ['Not quite', '还差一点'], bad: ['There is something wrong with this question', '这道题有问题'], badDone: ['Put aside. It will not be asked again.', '已收起，不会再问。'], nextQ: ['Next question', '下一题'], quizEnd: ['That was the last question', '题目都做完了'], practiceOnly: ['Practice never proves that you know a card.', '练习题不能证明你掌握了一张卡片。'], noQuiz: ['There are no practice questions here.', '这里没有练习题。'],
    calcT: ['Elasticity', '弹性'], calcS: ['by the midpoint method', '用中点法算'], byApp: ['The numbers were read from your passage. The app does the arithmetic.', '数字读自你的资料，计算由应用完成。'], elastic: ['elastic', '富有弹性'], inelastic: ['inelastic', '缺乏弹性'], unit: ['unit elastic', '单位弹性'], samePrice: ['The two prices are the same, so there is nothing to divide by.', '两个价格相同，没有可以除的变动。'], saveCard: ['Save as a card', '存成卡片'], cardSaved: ['Saved as a card', '已存成卡片'], eachStep: ['Step by step', '每一步'],
    figT: ['Demand', '需求'], figS: ['along a straight line', '沿一条直线'], figSaid: ['read this figure', '读了这张图'], verify: ['Read from an image. Check the numbers.', '从图片里读出的数，请核对。'], verified: ['You checked these numbers', '这些数你核对过了'], allRight: ['They are right', '都对'], price: ['Price', '价格'], qty: ['Quantity', '数量'], revenue: ['Revenue', '收益'], asChart: ['Draw a chart', '画成图'], axes: ['Axes', '坐标轴'], axesText: ['Price upwards, quantity to the right.', '纵轴是价格，横轴是数量。'], finding: ['What it shows', '图说明了什么'],
    chart: ['Chart', '图表'], chartSaid: ['proposed the type and the labels', '建议了图的类型和标签'], bars: ['Bars', '柱形'], line: ['Line', '折线'], table: ['Table', '表格'], chartTitle: ['Title', '标题'], revAt: ['Total revenue at each price', '每个价格下的总收益'], 
    stepsT: ['Working', '推导'], stepsS: ['one line, one step', '一行写一步'], hand: ['Write by hand', '手写'], eraseAll: ['Clear', '清空'], readHand: ['Read my handwriting', '识别手写'], handNo: ['The sample cannot read handwriting. It has put in an example instead.', '演示不识别手写，这里换成了一个例子。'], useEx: ['Use an example', '用一个例子'], checkStep: ['Check step {n}', '检查第 {n} 步'], addLine: ['Add a line', '加一行'], stepOk: ['This step follows', '这一步成立'], stepNo: ['This step does not follow', '这一步不成立'], sumOk: ['The arithmetic is right. The sample cannot judge the rest of your own steps.', '算术没错。你自己写的步骤，演示只能核对算术。'], sumNo: ['The arithmetic is not right: the left side gives {v}.', '算术不对：左边算出来是 {v}。'], sumNone: ['There is no calculation in this line to check.', '这一行没有可以核对的算式。'], showFix: ['Show how to correct it', '看怎么改'], stepN: ['Step {n}', '第 {n} 步'],
    exT: ['In your own words', '用自己的话说'], exS: ['in English', '用英文'], exSz: ['in Chinese', '用中文'], exAsk: ['Say what this passage says. Do not look at it while you write.', '说说这一段讲了什么。写的时候先别看原文。'], hidePass: ['Hide the passage', '收起原文'], showPass: ['Show the passage', '看原文'], byCode: ['Checked on this device against your glossary', '在这台设备上对照你的术语表检查'], termUsed: ['Term used', '用到的术语'], termMissed: ['Term not used', '没用到的术语'], copied: ['Copied from the source: “{x}”', '和原文一样的一段：“{x}”'], copiedNo: ['No long phrase copied', '没有照抄长句'], longS: ['One sentence has {n} words. Try two.', '有一句 {n} 个词，试着分成两句。'], longNo: ['Every sentence is easy to follow', '每句话长度合适'], saveNote: ['Save as a note', '存成笔记'],
    speak: ['Say it out loud', '口述'], listening: ['Listening', '正在听'], speakDemo: ['For the demonstration an example answer is put in. Nothing is recorded.', '这是演示：会填入一段示例回答，不会录音。'], useIt: ['Use this text', '用这段文字'], fromVoice: ['Written down from speech. Check it before you submit.', '由语音转成文字，提交前请核对。'], noVoice: ['There is no example answer for this card. Type your answer.', '这张卡片没有示例回答，请打字。'],
    cam: ['Camera', '拍照'], camPage: ['A page', '书页'], camProb: ['A problem', '题目'], snap: ['Take the picture', '拍下'], camAgain: ['Again', '重拍'], camFound: ['Text in the picture', '图里的文字'], camCheck: ['Read from an image. Correct what is wrong before you go on.', '从图片里识别的，有错先改好再继续。'], camDoubt: ['Unsure about “{x}”', '“{x}”不确定'], toLib: ['Add to the library', '加入资料库'], solve: ['Find what helps with it', '找能帮上忙的内容'], camDemo: ['An example page. The demo does not open your camera.', '这是示例画面，演示不会打开你的相机。'], 
    pasteHere: ['Paste paragraphs you need from the original', '把你需要的段落从原文粘贴过来'], pasteAdd: ['Add these paragraphs', '添加这些段落'], delPara: ['Delete paragraph', '删除这一段'], paraDel: ['Paragraph deleted, with the translation you wrote for it', '已删除这一段和你写的译文'],
  });
  const wordOf = (q) => { const k = q.trim().toLowerCase(), g = D.glossary.find((x) => x.term.toLowerCase() === k); return g ? g.translation : (D.ai.translateWord[k] || {}).translation; };

  // ---------- under a paragraph, and at the end of a source ----------
  V.under = (p) => { const notes = D.notes.filter((n) => n.passageId === p.id); return notes.length ? `<div class="pills undernotes">${notes.map((n) => pill(`${icon('pen')}<span>${en(K.noteTitle(n))}</span>`, { act: 'go', to: 'item', id: 'n:' + n.id, tile: 'un-' + n.id })).join('')}</div>` : ''; };
  V.after = (s) => (s.type !== 'article' ? '' : `<div class="pastebox">${field(w('pasteHere'), 'paste', s.pasteDraft, { rows: 4 })}<div class="acts">${pill(w('pasteAdd'), { act: 'paste-add', id: s.id }, 'on')}</div></div>`);
  App.typed.reader = (el, r) => { if (el.dataset.f === 'paste') Src(r.sid).pasteDraft = el.value; };
  ACT['paste-add'] = (el) => { const s = Src(el.dataset.id); if (!String(s.pasteDraft || '').trim()) return App.say(w('needText')); const list = ArticleSource.paste(D, s.id, s.pasteDraft); s.pasteDraft = null; App.redraw(); if (list[0]) App.show(App.top(), list[0].id); };

  // ---------- sheets for a selection ----------
  const MARKS = [['y', 'hy'], ['g', 'hg'], ['b', 'hb'], ['p', 'hp']];
  V.sheets.marks = (x, head) => `${head(w('markAs'))}<div class="marks">${MARKS.map(([c, l]) => `<button data-act="mark-as" data-v="${c}"><i class="${c}"></i><span>${w(l)}</span></button>`).join('')}</div>${D.annotations.some((a) => a.passageId === x.pid) ? `<div class="acts">${pill(w('unmark'), { act: 'mark-as', v: '' })}</div>` : ''}`;
  V.sheets.more = (x, head) => {
    const p = P(x.pid), s = Src(p.sourceId), tr = wordOf(x.quote), zh = p.lang === 'zh', list = [['breakdown', 'compare', D.ai.breakdown[x.pid]], ['fix', 'pen', true, p.zh || p.kind !== 'pasted' ? 'fix' : 'writeT'], ['term', 'plus', x.quote.length < 60, 'addTerm'], ['note', 'pen', true, 'writeNote'], ['related', 'graph', true], ['calc', 'plus', D.ai.calc[x.pid]], ['figure', 'ne', X.FIGURE.pid === x.pid], ['steps', 'check', s.type === 'image'], ['express', 'voice', p.text.length > 80, zh ? 'expressZh' : 'express'], ['del-para', 'close', p.kind === 'pasted', 'delPara']];
    return `${head(w('withIt'))}<blockquote>${en(clip(x.quote, 140))}</blockquote>${tr ? `<p class="said"><span class="b">${w('means')}</span> <span lang="zh-CN">${esc(tr)}</span></p>` : ''}<div class="strips"><ol>${list.filter((k) => k[2]).map(([k, ico, , l]) => row({ no: icon(ico), text: w(l || k), end: '', o: { act: 'with', do: k } })).join('')}</ol></div>`;
  };
  const shut = (x) => `<div class="ph"><h2 tabindex="-1">${x.h}</h2>${x.close}</div>`;
  V.panes.breakdown = (x, close) => { const l = D.ai.breakdown[x.pid]; return shut({ h: w('breakdown'), close }) + ai(w('breakSaid'), srcDots([x.pid])) + `<ol class="breakdown">${l.map(([a, b]) => `<li><p class="said" lang="en">${esc(a)}</p><p>${en(M.local(b))}</p></li>`).join('')}</ol>`; };
  V.panes.related = (x, close) => {
    const ready = (D.ai.related[x.pid] || []).filter((i) => P(i)), near = ready.length ? ready : Finder.closest(D, P(x.pid).text.slice(0, 160), { lang: S.lang, not: [x.pid], limit: 4 }).map((h) => h.id);
    return shut({ h: w('related'), close }) + (near.length ? `<div class="strips"><ol>${near.map((i, n) => row({ no: n + 1, text: en(clip(S.lang === 'zh' && P(i).zh ? P(i).zh : P(i).text, 90)), sub: esc(M.anchor(i)), o: { act: 'source', pid: i } })).join('')}</ol></div>` : `<p>${w('relatedNone')}</p>`);
  };
  V.panes.fix = (x, close) => `${shut({ h: w(P(x.pid).zh ? 'fix' : 'writeT'), close })}<label class="well"><span class="b">${w('trans')}</span><textarea data-input="explain" rows="6">${esc(x.text ?? P(x.pid).zh ?? '')}</textarea></label><div class="acts">${pill(w('save'), { act: 'fix-save' }, 'on')}</div>`;
  Object.assign(ACT, {
    'mark-as'(el) { const { pid, quote } = S.sheet, c = el.dataset.v; if (c) D.annotations.push({ id: Store.newId('a'), passageId: pid, color: c, quote }); else D.annotations = D.annotations.filter((a) => a.passageId !== pid); App.shutSheet(); App.redraw(); },
    with(el) {
      const { pid, quote } = S.sheet, go = el.dataset.do, cid = Src(P(pid).sourceId).courseId; if (!['breakdown', 'related', 'fix'].includes(go)) App.shutSheet(); else if (V.wide()) App.shutSheet();
      if (['breakdown', 'related', 'fix'].includes(go)) return App.panel({ kind: go, pid, quote });
      if (go === 'term') return App.open({ kind: 'edit', id: 'g:', v: { term: quote.trim(), translation: wordOf(quote) || '', passageId: pid, courseId: cid } });
      if (go === 'note') return App.open({ kind: 'edit', id: 'n:', v: { passageId: pid, courseId: cid } });
      if (go === 'del-para') return App.undoable(w('paraDel'), () => ArticleSource.remove(D, pid));
      App.open({ kind: go, id: pid });
    },
    'fix-save'() { const x = App.top().route.panel, p = P(x.pid); if (x.text !== undefined) { if (p.kind === 'pasted') p.zh = x.text.trim() || null; else { p.zh = x.text.trim() || p.zh; p.zhEdited = true; } } App.panel(null); App.say(w('transSaved')); },
  });

  // ---------- practice questions ----------
  const cardOf = (q) => (q.cardId ? C(q.cardId) : D.cards.find((c) => c.ladderKey === q.ladder)), open1 = () => D.practice.filter((q) => cardOf(q) && !(S.quiz[q.id] || {}).bad);
  V.quizOf = (id) => { const l = open1().filter((q) => cardOf(q).id === id && !M.own(C(id))); return l.find((q) => !S.quiz[q.id]) || l[0] || null; };
  V.quiz = (r) => {
    const q = D.practice.find((x) => x.id === r.id); if (!q) return page('quiz', top2(w('quiz')) + `<p>${w('noQuiz')}</p>`);
    const a = r.a, mc = q.type === 'mc', c = cardOf(q), k = c ? M.course(c.courseId).k : '';
    const opts = mc ? `<div class="options">${q.options.map((o, i) => { const on = a && (i === q.answer || i === a.i), ok = i === q.answer; return `<button class="tile option ${on ? (ok ? 'yes' : 'no1') : ''}" data-act="answer" data-v="${i}" ${a ? 'aria-disabled="true"' : ''}><span class="badge">${a && on ? icon(ok ? 'check' : 'close') : 'ABCD'[i]}</span><span class="tx">${en(M.local(o))}</span></button>`; }).join('')}</div>`
      : field(w('yourAnswer'), 'text', (r.v || {}).text, { rows: 4 }) + (a ? '' : `<div class="acts">${round('check', w('submit'), { act: 'answer', v: 't' }, 'big end')}</div>`);
    return page('quiz', `<div class="cols"><div class="ask"><p class="kindof"><span class="badge ${k}">?</span>${w(q.type)}</p><h1 class="question" data-shared tabindex="-1" data-fit="40,28">${en(M.local(q.q))}</h1>${ai(w('made1'), srcDots(q.anchors))}</div><div class="answer">${opts}
      ${a ? `<div class="result" role="status"><h2>${w(a.right ? 'right' : mc ? 'wrong' : 'notYet')}</h2><p class="said">${en(M.local(q.why))}</p>${a.why ? `<p>${esc(M.why(a.why))}</p>` : ''}<p class="note">${w('practiceOnly')}</p></div>` : ''}<div class="acts">${pill(w('bad'), { act: 'quiz-bad' })}${a ? round('e', w('nextQ'), { act: 'quiz-next' }, 'big end') : ''}</div></div></div>`);
  };
  const nextQ = (r) => { const l = open1(), i = l.findIndex((q) => q.id === r.id), n = l.slice(i + 1).concat(l.slice(0, Math.max(0, i))).find((q) => !S.quiz[q.id]); if (!n) { App.close(); return App.say(w('quizEnd')); } r.id = n.id; r.a = null; r.v = null; App.top().in.querySelector('.scroll').scrollTop = 0; App.redraw(); };
  Object.assign(ACT, {
    answer(el) { const r = App.top().route; if (r.a) return; const q = D.practice.find((x) => x.id === r.id), i = +el.dataset.v, text = (r.v || {}).text || ''; if (q.type !== 'mc' && !text.trim()) return App.say(w('write')); const right = q.type === 'mc' ? i === q.answer : Grade.answersFollowUp(text, q), c = cardOf(q); r.a = { i, right, why: c && ['new', 'confused'].includes(c.state) ? M.apply(c.id, { type: 'attempt' }) : null }; S.quiz[q.id] = { right, date: M.TODAY }; if (c) D.sessions.push({ card: c.id, date: M.TODAY, event: 'practice', correct: right }); App.redraw(); },
    'quiz-bad'() { const r = App.top().route; S.quiz[r.id] = { bad: true }; App.say(w('badDone')); nextQ(r); }, 'quiz-next'() { nextQ(App.top().route); },
  });

  // ---------- arithmetic ----------
  const dial = (name, label, v, max, step) => `<label class="dial tile"><span class="b">${label}</span><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46"/><g style="--a:${(v / max) * 270 - 135}deg"><line y1="-40" y2="-26"/></g></svg><strong class="n">${v}</strong><input type="range" min="0" max="${max}" step="${step}" value="${v}" data-f="${name}" aria-label="${label}"></label>`;
  function calcOut(v) {
    const [a, b, c, d] = ['P1', 'P2', 'Q1', 'Q2'].map((k) => +v[k]), r = Domain.midpointElasticity(a, b, c, d); if (a === b || !isFinite(r.E)) return `<p class="huge">–</p><p>${w('samePrice')}</p>`;
    return `<p class="huge"><strong>${r.abs}</strong><span>${w({ elastic: 'elastic', inelastic: 'inelastic', 'unit elastic': 'unit' }[r.kind])}</span></p><section class="tile block pad"><h2>${w('eachStep')}</h2><dl class="calcsteps">${r.steps.map(([x, y]) => `<dt lang="en">${esc(x).replace(/(\p{L})\u0304/gu, '<span class="ov">$1</span>')}</dt><dd lang="en">${esc(y)}</dd>`).join('')}</dl></section>`;
  }
  V.calc = (r) => {
    const from = D.ai.calc[r.id] || D.ai.calc.p3, v = (r.v = r.v || Object.fromEntries(from.vars.map(([k, x]) => [k.replace('₁', '1').replace('₂', '2'), x]))), pm = (r.pm = r.pm || Math.max(v.P1, v.P2) * 2), qm = (r.qm = r.qm || Math.max(v.Q1, v.Q2) * 2);
    return page('calc', `${top2(w('calcT'), w('calcS'))}${ai(w('byApp'), srcDots([r.id]))}<div class="two-col"><div class="dials">${dial('P1', 'P₁', v.P1, pm, 1)}${dial('P2', 'P₂', v.P2, pm, 1)}${dial('Q1', 'Q₁', v.Q1, qm, qm > 400 ? 10 : 1)}${dial('Q2', 'Q₂', v.Q2, qm, qm > 400 ? 10 : 1)}</div><div data-out aria-live="polite">${calcOut(v)}</div></div><div class="acts">${pill(w('saveCard'), { act: 'calc-save' }, 'on')}</div>`);
  };
  App.typed.calc = (el, r) => { const d = el.closest('.dial'), v = +el.value; r.v[el.dataset.f] = v; d.querySelector('strong').textContent = v; d.querySelector('g').style.setProperty('--a', (v / +el.max) * 270 - 135 + 'deg'); App.top().in.querySelector('[data-out]').innerHTML = calcOut(r.v); };
  const saveCard = (pid, text, note, more) => { const id = M.fresh(Src(P(pid).sourceId).courseId, pid, text, 'new', { note, plain: true, written: ['text', 'note'], ...more }); App.say(w('cardSaved'), () => { D.cards = D.cards.filter((c) => c.id !== id); App.draw(); }); };
  ACT['calc-save'] = () => { const r = App.top().route, v = r.v, x = Domain.midpointElasticity(+v.P1, +v.P2, +v.Q1, +v.Q2); saveCard(r.id, pick([`Price goes from ${v.P1} to ${v.P2} and quantity from ${v.Q1} to ${v.Q2}. What is the elasticity by the midpoint method?`, `价格从 ${v.P1} 变到 ${v.P2}，数量从 ${v.Q1} 变到 ${v.Q2}。用中点法算，弹性是多少？`]), `|E| = ${x.abs}`); };

  // ---------- a figure and its numbers ----------
  const fig = (pts) => { const X1 = (q) => 34 + q * 2.5, Y = (p) => 190 - p * 17; return `<svg class="plot" viewBox="0 0 300 226" role="img" aria-label="${esc(pick(X.FIGURE.main))}"><path class="ax" d="M34 14V190H292"/>${[0, 5, 10].map((p) => `<text x="26" y="${Y(p) + 5}" text-anchor="end">${p}</text>`).join('')}${[50, 100].map((q) => `<text x="${X1(q)}" y="212" text-anchor="middle">${q}</text>`).join('')}<path class="ln" d="M${pts.map(([p, q]) => `${X1(q)} ${Y(p)}`).join('L')}"/>${pts.map(([p, q]) => `<circle cx="${X1(q)}" cy="${Y(p)}" r="6"><title>${w('price')} ${p}, ${w('qty')} ${q}</title></circle>`).join('')}</svg>`; };
  V.figure = (r) => {
    const v = (r.v = r.v || {}), pts = (r.pts = r.pts || X.FIGURE.points.map((x) => x.slice()));
    return page('figure', `${top2(w('figT'), w('figS'))}<div class="two-col"><section class="tile block pad" data-fig>${fig(pts)}</section><div>${ai(w('figSaid'), srcDots([X.FIGURE.pid]))}<p class="b">${w('axes')}</p><p>${w('axesText')} ${pick(X.FIGURE.says)}</p><p class="b gapt">${w('finding')}</p><p class="said">${pick(X.FIGURE.main)}</p></div></div>
      <section class="tile block pad"><h2>${w('table')}</h2><p class="note">${r.sure ? w('verified') : `<span class="badge redb sm">!</span>${w('verify')}`}</p><div class="numtable" role="table"><div role="row"><span role="columnheader" class="b">${w('price')}</span><span role="columnheader" class="b">${w('qty')}</span><span role="columnheader" class="b">${w('revenue')}</span></div>${pts.map(([p, q], i) => `<div role="row"><input inputmode="decimal" data-f="p${i}" value="${p}" aria-label="${w('price')} ${i + 1}"><input inputmode="decimal" data-f="q${i}" value="${q}" aria-label="${w('qty')} ${i + 1}"><strong data-rev="${i}">${p * q}</strong></div>`).join('')}</div><div class="acts">${r.sure ? '' : pill(w('allRight'), { act: 'fig-ok' })}${pill(w('asChart'), { act: 'fig-chart' }, 'on')}</div></section>`);
  };
  App.typed.figure = (el, r) => { const i = +el.dataset.f.slice(1), n = parseFloat(el.value); if (!isFinite(n)) return; r.pts[i][el.dataset.f[0] === 'p' ? 0 : 1] = n; const p = App.top().in; p.querySelector('[data-fig]').innerHTML = fig(r.pts); p.querySelector(`[data-rev="${i}"]`).textContent = +(r.pts[i][0] * r.pts[i][1]).toFixed(2); };
  Object.assign(ACT, { 'fig-ok'() { App.top().route.sure = true; App.redraw(); }, 'fig-chart'(el) { const { pts, sure } = App.top().route; App.open({ kind: 'chart', id: X.FIGURE.pid, sure, rows: pts.map(([p, q]) => [String(p), +(p * q).toFixed(2)]).reverse() }, el); } });

  // One series in ink: the largest value is named, the others when they are pointed at; all of them are in the table.
  function draw(rows, type) {
    const n = rows.length, max = Math.max(1, ...rows.map((x) => +x[1] || 0)), H = 200, x = (i) => 30 + (i + 0.5) * (460 / n), y = (v) => 226 - (v / max) * H, top = rows.findIndex((r) => +r[1] === max);
    return `<svg class="plot wideplot" viewBox="0 0 500 262" role="img" aria-label="${w(type === 'bars' ? 'bars' : 'line')}"><path class="ax" d="M20 226.500H490"/>${type === 'bars' ? '' : `<path class="ln" d="M${rows.map((r, i) => `${x(i)} ${y(+r[1] || 0)}`).join('L')}"/>`}${rows.map((r, i) => { const v = +r[1] || 0; return `<g class="pt ${i === top ? 'max' : ''}"><rect class="hit" x="${x(i) - 230 / n}" y="6" width="${460 / n}" height="250"/>${type === 'bars' ? `<path class="bar1" d="M${x(i) - 20} 226V${y(v) + 4}q0-4 4-4h32q4 0 4 4V226Z"/>` : `<circle cx="${x(i)}" cy="${y(v)}" r="6"/>`}<text class="val" x="${x(i)}" y="${y(v) - 10}" text-anchor="middle">${v}</text><text x="${x(i)}" y="252" text-anchor="middle">${esc(r[0])}</text></g>`; }).join('')}</svg>`;
  }
  App.chartOf = (c) => `<h2>${esc(c.title)}</h2>${draw(c.rows, c.type)}`;
  V.chart = (r) => {
    const v = (r.v = r.v || { title: w('revAt'), type: 'bars' }), rows = (r.rows = r.rows || X.FIGURE.points.map(([p, q]) => [String(p), p * q]).reverse());
    return page('chart', `${top2(w('chart'), esc(v.title))}${ai(w('chartSaid'), srcDots([r.id]))}<div class="two-col"><section class="tile block pad" data-draw>${draw(rows, v.type)}</section><div><div class="pills" role="group">${['bars', 'line'].map((k) => pill(w(k), { act: 'chart-type', v: k }, v.type === k ? 'on' : '', `aria-pressed="${v.type === k}"`)).join('')}</div>${field(w('chartTitle'), 'title', v.title)}<div class="numtable two">${rows.map((x, i) => `<div><input data-f="l${i}" value="${esc(x[0])}" aria-label="${w('price')} ${i + 1}"><input inputmode="decimal" data-f="n${i}" value="${x[1]}" aria-label="${w('revenue')} ${i + 1}"></div>`).join('')}</div>${r.sure ? '' : `<p class="note"><span class="badge redb sm">!</span>${w('verify')}</p>`}</div></div><div class="acts">${pill(w('saveCard'), { act: 'chart-save' }, 'on')}</div>`);
  };
  App.typed.chart = (el, r) => { const k = el.dataset.f; if (k === 'title') { const h = App.top().in.querySelector('.big span'); if (h) h.textContent = el.value; return; } const i = +k.slice(1); if (k[0] === 'l') r.rows[i][0] = el.value; else if (isFinite(parseFloat(el.value))) r.rows[i][1] = parseFloat(el.value); App.top().in.querySelector('[data-draw]').innerHTML = draw(r.rows, r.v.type); };
  Object.assign(ACT, { 'chart-type'(el) { App.top().route.v.type = el.dataset.v; App.redraw(); }, 'chart-save'() { const r = App.top().route; saveCard(r.id, pick([`What does the chart “${r.v.title}” show?`, `图表“${r.v.title}”说明了什么？`]), '', { chart: { title: r.v.title, type: r.v.type, rows: r.rows.map((x) => x.slice()) } }); } });

  // ---------- a derivation ----------
  // Reads + − × ÷ and brackets; a percent sign divides by 100. Gives null for what is not a calculation.
  function value(s) {
    const t = (s.replace(/−|–/g, '-').replace(/÷/g, '/').replace(/×/g, '*').replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?%?|[-+*/()]|\S/g) || []); let i = 0;
    const atom = () => { const x = t[i++]; if (x === '-') return -atom(); if (x === '(') { const v = sum(); if (t[i++] !== ')') throw 0; return v; } if (!/^\d/.test(x || '')) throw 0; return x.endsWith('%') ? parseFloat(x) / 100 : +x; }, mul = () => { let v = atom(); while ('*/'.includes(t[i]) && t[i]) v = t[i++] === '*' ? v * atom() : v / atom(); return v; }, sum = () => { let v = mul(); while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + mul() : v - mul(); return v; };
    try { const v = sum(); return i === t.length ? v : null; } catch { return null; }
  }
  function judge(line, i) {
    const parts = line.split('=').map(value), n = parts.length, a = parts[n - 2], b = parts[n - 1]; if (n < 2 || a === null || b === null || a === undefined) return { ok: null, text: w('sumNone') };
    if (Math.abs(a - b) > Math.max(1e-9, Math.abs(a) * 0.015)) return { ok: false, text: w('sumNo', { v: +a.toFixed(4) }) }; const same = line === X.STEPS.lines[i], note = same && X.STEPS.notes[i];
    return note ? { ok: false, text: pick(note.kind), note } : { ok: true, text: same ? '' : w('sumOk') };
  }
  V.steps = (r) => {
    const v = (r.v = r.v || {}), lines = (r.lines = r.lines || ['', '', '', '']), pid = X.STEPS.pid;
    return page('steps', `${top2(w('stepsT'), w('stepsS'))}<div class="two-col"><div><p class="said">${en(S.lang === 'zh' ? P(pid).zh : P(pid).text)}</p><div class="acts">${srcDots([pid])}</div><div class="hand tile"><canvas data-pad aria-label="${w('hand')}"></canvas><span class="b">${w('hand')}</span></div><div class="acts">${pill(w('eraseAll'), { act: 'pad-clear' })}${pill(w('readHand'), { act: 'pad-read' })}${pill(w('useEx'), { act: 'steps-ex' })}</div>${r.note ? `<p class="note">${w('handNo')}</p>` : ''}</div>
      <ol class="lines">${lines.map((x, i) => { const j = r.done && r.done[i]; return `<li><div class="lineof"><span class="no">${i + 1}</span><input data-f="s${i}" value="${esc(x)}" lang="en" aria-label="${w('stepN', { n: i + 1 })}">${round('check', w('checkStep', { n: i + 1 }), { act: 'step-check', v: i }, 'tilec')}</div>${j ? `<div class="judged" role="status"><p class="b">${j.ok === null ? '' : `${icon(j.ok ? 'check' : 'close')}${w(j.ok ? 'stepOk' : 'stepNo')}`}</p>${j.note ? ai(`${esc(j.text)}`, srcDots([j.note.at])) : j.text ? `<p>${esc(j.text)}</p>` : ''}${j.note ? (j.show ? `<p class="said">${pick(j.note.fix)}</p>` : `<div class="acts">${pill(w('showFix'), { act: 'step-fix', v: i })}</div>`) : ''}</div>` : ''}</li>`; }).join('')}<li class="acts">${pill('+ ' + w('addLine'), { act: 'step-add' })}</li></ol></div>`);
  };
  App.typed.steps = (el, r) => { const i = +el.dataset.f.slice(1); r.lines[i] = el.value; if (r.done && r.done[i]) { delete r.done[i]; const j = el.closest('li').querySelector('.judged'); if (j) j.remove(); } };
  App.mounted.steps = (l) => {
    const c = l.in.querySelector('[data-pad]'), r = l.route, k = devicePixelRatio || 1, g = c.getContext('2d'); r.ink = r.ink || []; c.width = c.clientWidth * k; c.height = c.clientHeight * k; g.scale(k, k); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = getComputedStyle(c).color;
    const line = (a, b) => { g.lineWidth = 1.6 + 2.6 * (b[2] || 0.5); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }; r.ink.forEach((s) => s.forEach((p, i) => i && line(s[i - 1], p)));
    const at = (e) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top, e.pressure]; };
    c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); const s = [at(e)]; r.ink.push(s); c.onpointermove = (m) => { s.push(at(m)); line(s[s.length - 2], s[s.length - 1]); }; c.onpointerup = c.onpointercancel = () => { c.onpointermove = null; }; };
  };
  Object.assign(ACT, {
    'pad-clear'() { App.top().route.ink = []; App.redraw(); }, 'pad-read'() { const r = App.top().route; r.lines = X.STEPS.lines.slice(); r.done = {}; r.note = true; App.redraw(); }, 'steps-ex'() { const r = App.top().route; r.lines = X.STEPS.lines.slice(); r.done = {}; App.redraw(); },
    'step-check'(el) { const r = App.top().route, i = +el.dataset.v; (r.done = r.done || {})[i] = judge(r.lines[i], i); App.redraw(); }, 'step-fix'(el) { App.top().route.done[+el.dataset.v].show = true; App.redraw(); }, 'step-add'() { const r = App.top().route; r.lines.push(''); App.redraw(); const f = App.top().in.querySelector(`[data-f=s${r.lines.length - 1}]`); if (f) f.focus(); },
  });

  // ---------- saying it in one's own words ----------
  function exCheck(text, p) {
    const zh = p.lang === 'zh', terms = D.glossary.filter((g) => Recommend.has(p.text, zh ? g.translation : g.term)), cut = (s) => (zh ? [...s.replace(/[^\u3400-\u9fff\w]/g, '')] : s.toLowerCase().match(/[a-z0-9’'-]+/g) || []), a = cut(text), src = cut(p.text), least = zh ? 12 : 6; let best = [];
    for (let i = 0; i < a.length; i++) for (let j = 0; j < src.length; j++) { let k = 0; while (a[i + k] && a[i + k] === src[j + k]) k++; if (k > best.length) best = a.slice(i, i + k); }
    const long = Math.max(0, ...text.split(/[.!?。！？]+/).map((s) => cut(s).length));
    return { terms: terms.map((g) => ({ g, ok: Recommend.has(text, zh ? g.translation : g.term) })), copied: best.length >= least ? best.join(zh ? '' : ' ') : '', long: long > (zh ? 60 : 28) ? long : 0 };
  }
  V.express = (r) => {
    const p = P(r.id), v = (r.v = r.v || {}), c = r.out, zh = p.lang === 'zh';
    return page('express', `${top2(w('exT'), w(zh ? 'exSz' : 'exS'))}<div class="two-col"><div><p>${w('exAsk')}</p><div class="acts">${pill(w(r.see ? 'hidePass' : 'showPass'), { act: 'ex-see' })}${srcDots([r.id])}</div>${r.see ? `<p class="said">${en(p.text)}</p>` : ''}</div><div>${field(w('yourAnswer'), 'text', v.text, { rows: 6 })}<div class="acts">${round('check', w('submit'), { act: 'ex-go' }, 'big end')}</div>
      <div role="status">${c ? `<p class="b">${w('byCode')}</p>${strips([...c.terms.map((x) => row({ no: icon(x.ok ? 'check' : 'minus'), text: esc(zh ? x.g.translation : x.g.term), sub: w(x.ok ? 'termUsed' : 'termMissed'), o: App.goItem({ type: 'term', id: x.g.id }) })), row({ no: icon(c.copied ? 'minus' : 'check'), text: c.copied ? esc(w('copied', { x: c.copied })) : w('copiedNo'), end: '' }), row({ no: icon(c.long ? 'minus' : 'check'), text: c.long ? w('longS', { n: c.long }) : w('longNo'), end: '' })])}<div class="acts">${pill(w('saveNote'), { act: 'ex-note' }, 'on')}</div>` : ''}</div></div></div>`);
  };
  Object.assign(ACT, { 'ex-see'() { const r = App.top().route; r.see = !r.see; App.redraw(); }, 'ex-go'() { const r = App.top().route; if (!(r.v.text || '').trim()) return App.say(w('write')); r.see = false; r.out = exCheck(r.v.text, P(r.id)); App.redraw(); }, 'ex-note'() { const r = App.top().route; D.notes.unshift({ id: Store.newId('n'), courseId: Src(P(r.id).sourceId).courseId, passageId: r.id, title: '', text: r.v.text.trim(), date: M.TODAY, written: ['text'] }); App.close(); App.say(w('saved')); } });

  // ---------- voice ----------
  const hum = '<div class="hum" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>';
  V.sheets.speak = (x, head) => `${head(w('listening'))}${hum}<p class="said" data-heard aria-live="polite">${esc(x.heard || '')}</p><p class="note">${w('speakDemo')}</p><div class="acts">${pill(w('useIt'), { act: 'speak-use' }, x.heard ? 'on' : 'off', x.heard ? '' : `aria-disabled="true" data-why="write"`)}</div>`;
  Object.assign(ACT, {
    speak(el) {
      const id = el.dataset.id, r = M.rec(id), all = (SAMPLES[id] || {})[S.lang] || {}, text = (all[r.mode] || all.teach || [])[r.tries ? 1 : 0]; if (!text) return App.say(w('noVoice')); const x = { sheet: 'speak', id, heard: '' }; App.sheet(x); const bits = S.lang === 'zh' ? text.match(/.{1,3}/gs) : text.split(/(?<= )/); let i = 0;
      const t = setInterval(() => { if (S.sheet !== x) return clearInterval(t); x.heard += bits[i++]; const h = document.querySelector('[data-heard]'); if (h) h.textContent = x.heard; if (i >= bits.length) { clearInterval(t); x.done = true; App.sheet(x); } }, App.calm() ? 10 : 70);
    },
    'speak-use'() { const x = S.sheet; if (!x || !x.heard) return; const r = M.rec(x.id); r.text = (r.text ? r.text + '\n' : '') + x.heard; App.shutSheet(); App.redraw(); App.say(w('fromVoice')); },
  });

  // ---------- camera ----------
  V.camera = (r) => {
    const v = (r.v = r.v || { what: 'page' }), x = v.what === 'page' ? X.PAGE : X.PHOTO; if (r.got && v.text === undefined) v.text = x.text;
    return page('camera', `${top2(w('cam'), w(v.what === 'page' ? 'camPage' : 'camProb'))}<div class="pills" role="group">${[['page', 'camPage'], ['prob', 'camProb']].map(([k, l]) => pill(w(l), { act: 'cam-what', v: k }, v.what === k ? 'on' : '', `aria-pressed="${v.what === k}"`)).join('')}</div>
      <div class="two-col"><div><div class="finder ${r.got ? 'took' : ''} ${v.what}"><div class="paper" lang="en"><p>${esc(x.text)}</p></div><i></i><i></i><i></i><i></i></div>${r.got ? `<div class="acts">${pill(w('camAgain'), { act: 'cam-again' })}</div>` : ''}</div>
      <div>${r.got ? `${field(w('camFound'), 'text', v.text, { rows: 6, note: w('camCheck') })}${x.doubt && v.text.includes(x.doubt) ? `<p class="note"><span class="badge redb sm">!</span>${esc(w('camDoubt', { x: x.doubt }))}</p>` : ''}${S.lang === 'zh' ? `<div class="mine"><span class="b">${w('aiTrans')}</span><p lang="zh-CN">${esc(x.zh)}</p></div>` : ''}<div class="acts">${v.what === 'page' ? pill(w('toLib'), { act: 'cam-lib' }, 'on') : pill(w('solve'), { act: 'cam-solve' }, 'on') + pill(w('toLib'), { act: 'cam-lib' })}</div>` : `<div class="shutter">${round('shot', w('snap'), { act: 'snap' }, 'big')}<p>${w('camDemo')}</p></div>`}</div></div>`);
  };
  Object.assign(ACT, {
    'cam-what'(el) { const r = App.top().route; r.v = { what: el.dataset.v }; r.got = false; App.redraw(); }, snap() { App.top().route.got = true; App.redraw(); if (navigator.vibrate) navigator.vibrate(12); }, 'cam-again'() { const r = App.top().route; r.got = false; delete r.v.text; App.redraw(); },
    'cam-lib'(el) { const r = App.top().route, x = r.v.what === 'page' ? X.PAGE : X.PHOTO, text = r.v.text.trim(); if (!text) return App.say(w('needOne')); const course = (D.courses[0] || {}).id || null, id = Store.newId('s'), pid = Store.newId('p'); D.sources.push({ id, courseId: course, type: 'image', title: pick(x.title), pages: 1, firstPage: 1, lastPage: 1, language: 'en', imported: M.TODAY, lastOpened: M.TODAY, progress: 1, outline: [] }); D.passages.push({ id: pid, sourceId: id, kind: 'added', lang: 'en', anchor: { page: 1, para: 1 }, text, zh: text === x.text ? x.zh : null }); App.open({ kind: 'reader', sid: id }, el); },
    'cam-solve'(el) { D.typed.problem = { text: App.top().route.v.text }; App.open({ kind: 'problem' }, el); },
  });
})();
