/*
 * UI strings in English and Simplified Chinese, and the helpers that format them.
 * Classic script, loaded before the pages: exposes window.I18n and window.t.
 *
 * The keys and wording match docs/MICROCOPY.md, which also gives the rules (sentence
 * case, one name per action through a flow, spacing between Chinese and Latin text,
 * punctuation). Course content is not here. Source passages, quotes and source titles stay
 * in data.js as they were imported; the Chinese for card questions, hints, definitions and
 * course names is in content-zh.js.
 *
 * Row format, one row per line so the list can be checked against MICROCOPY.md:
 *   'key': ['English', '中文'], // notes
 *   'key': [['English one', 'English other'], '中文'], // a count: n === 1 picks the first
 * The English is en-SG (British spelling). Where US English differs, the key also has a row
 * in US below. Strings use typographic apostrophes (’), never ASCII ones. Placeholders are
 * {name}. Type ordinary spaces: t() makes them no-break where a number must stay with its
 * noun. Strings never contain markup, except where a row says so (<b> in one calculation line).
 */
(function () {
  const STR = {
    // ## Core study terms
    'state.new': ['New', '未开始'], // Mastery state 1. Chip on cards, filters, progress. Not 新 alone (one character is too thin for a chip) or 新卡片 (every item is a card).
    'state.confused': ['Confused', '没看懂'], // Mastery state 2. Same words as the action that sets it (没看懂), so the flow keeps one name. Rejected: 困惑 (literary, reads as a feeling), 不懂 (blunt, about the person).
    'state.practicing': ['Practising', '练习中'], // Mastery state 3. British spelling is the base; the US spelling is in the US table. 练习中 is the usual in-progress form.
    'state.explained': ['Explained', '能讲清'], // Mastery state 4: the student passed a teach-back. Rejected: 已讲解 (sounds as if a teacher explained it to you), 已理解 (claims more than was tested).
    'state.retained': ['Retained', '已掌握'], // Mastery state 5: two unaided checks on different days. 已掌握 is what Chinese study apps use for the top state; 已记住 was rejected as rote memory.
    'help.hint': ['Hint', '提示'], // Help ladder level 1. The standard word; free. The ladder as a whole is 分级提示.
    'help.pointer': ['Pointer', '定位原文'], // Help ladder level 2: points to the student’s own passages. Rejected: 线索 (a clue, overlaps 提示), 指路 (too vague about where).
    'help.step': ['One step', '只讲一步'], // Help ladder level 3. Rejected: 下一步 (reads as the wizard button Next), 一步 (too terse).
    'help.full': ['Full explanation', '完整解答'], // Help ladder level 4. 解答 (an answer worked out), so 讲解 stays the student’s own teach-back.

    // ## AI role labels and cautions
    'role.hint': ['AI hint', 'AI 提示'], // Role label on help level 1 output. Every role label is AI + the role, with a space.
    'role.pointer': ['AI pointer', 'AI 定位原文'], // Role label on help level 2.
    'role.step': ['AI one step', 'AI 讲一步'], // Role label on help level 3.
    'role.full': ['AI full explanation', 'AI 完整解答'], // Role label on help level 4.
    'caution.notInGlossary': ['Term {term} is not in your glossary', '术语{term}不在你的术语表中'], // Detail after Lower confidence on a translated paragraph.

    // ## Common controls
    'common.close': ['Close', '关闭'], // Dialog, sheet and pane action.
    'common.open': ['Open', '打开'],
    'common.you': ['You', '你'], // The student, in member lists and owners.

    // ## Navigation
    'nav.today': ['Today', '今天'], // Destination 1 and its top bar. Not 今日 (more formal) or 我的一天 (a persona-like phrase).
    'nav.library': ['Library', '资料库'], // Destination 2. 资料 is the student’s own material; 图书馆 would mean the university library.
    'nav.projects': ['Projects', '项目'], // Destination 3.
    'nav.focus': ['Focus', '专注'], // Destination 4: the clock. Two characters, as the owner asked. Not 禅 (a borrowed mood) or 番茄钟 (only one of its two clocks).
    'nav.chat': ['Ask AI', '对话'], // The middle of the bar. It opens over the page and is no destination, so it is never the chosen one.
    'nav.main': ['Main', '主导航'], // Screen-reader name of the list of sections: in the masthead on tablets, in the bottom bar on phones.

    // ## Today
    'today.startReview': ['Start review', '开始复习'], // Primary action, under the card that comes first.
    'today.continue': ['Continue reading', '继续阅读'], // The next step when no card is left: the source that was open last.
    'today.noCards': ['No cards yet', '还没有卡片'], // Today with sources but no card.

    // ## Why a card is on Today
    'due.check': ['Check today', '今天自测'], // Bold, over the question of the card. One of these stands over every card of Today.
    'due.checkLate': [['Check {n} day late', 'Check {n} days late'], '自测晚了 {n} 天'], // A fact, with no reproach.
    'due.marked': ['You marked it on {date}', '{date}标记的'], // The state beside it says 没看懂, so the reason does not repeat it.
    'due.markedToday': ['You marked it today', '今天标记的'],
    'due.confused': ['Not looked at again yet', '还没回头看过'], // Confused without a date of marking.
    'due.failed': ['Missed in the last check', '上次自测没答上'],
    'due.practice': ['Not yet explained without help', '还没独立讲清'],
    'due.new': ['First try', '第一次讲'],
    'due.exam': [['Exam in {n} day', 'Exam in {n} days'], '{n} 天后考试'], // Under the reason, from 30 days before the exam of the course.
    'due.examToday': ['Exam today', '今天考试'],

    // ## Adding material and courses
    'add.errType': ['This kind of file cannot be read. Choose a PDF, Word, PowerPoint, text or Markdown file.', '读不了这种文件。请选 PDF、Word、PowerPoint、纯文本或 Markdown 文件。'],
    'add.errImage': ['Text in pictures cannot be read yet. Choose a PDF whose text can be selected, or paste the text.', '现在还读不出图片里的文字。请选能选中文字的 PDF，或者粘贴文字。'],
    'add.errOld': ['This is an old Word or PowerPoint format. Open it there, save it as .docx or .pptx, and choose the new file.', '这是旧版的 Word 或 PowerPoint 格式。请打开它，另存为 .docx 或 .pptx，再选新文件。'],
    'add.errLocked': ['The file has a password. Save a copy without one, and choose the copy.', '文件设了密码。请另存一份不带密码的，再选那一份。'],
    'add.errBroken': ['The file is damaged, or it is not what its name says. Open it to see whether it is complete, or paste its text.', '文件已损坏，或者内容和扩展名不符。请打开看看是否完整，或者粘贴其中的文字。'],
    'add.errBig': ['The file is too large. Split it, or paste the part you need.', '文件太大了。请拆分后再选，或者只粘贴需要的部分。'],
    'add.errLong': ['There is too much text for one source. Split it, and add the parts one by one.', '一份资料放不下这么多文字。请拆成几份，分别添加。'],
    'add.errEmpty': ['There is no text in it.', '里面没有文字。'],
    'add.errScan': ['No text can be read from this PDF. Its pages are probably pictures, as in a scan. Choose a version whose text can be selected, or paste the text.', '这份 PDF 里读不到文字，它的页面可能是扫描的图片。请换一份能选中文字的，或者粘贴文字。'],
    'add.errOffline': ['The first PDF needs a connection, to load the part that reads PDFs. Connect and try again, or paste the text.', '第一次读取 PDF 需要联网，加载读取 PDF 的组件。请联网后重试，或者粘贴文字。'],
    'add.errBrowser': ['This browser cannot open Word or PowerPoint files. Update it, or paste the text.', '这个浏览器打不开 Word 和 PowerPoint 文件。请更新浏览器，或者粘贴文字。'],

    // ## Daily reading and articles in the library
    'why.tbPassSelf': ['Explained: you judged your explanation clear. First check without help on {date}.', '能讲清：你觉得自己讲清了。首次自测在 {date}。'],
    'why.tbFailSelf': ['Practising: you judged your explanation not clear yet.', '练习中：你觉得还没讲清。'],
    'why.checkFailedSelf': ['Back to practising: you judged that you could not explain it yet.', '回到“练习中”：你觉得自己还讲不清。'],

    // ## Help ladder
    'help.afterAttempt': ['After your attempt', '写下想法后可看'],

    // ## Card page
    'rv.write': ['Explain it in your own words…', '用自己的话讲讲看……'], // Label of the answer field. Says the one thing to do; the only instruction on the page.
    'rv.submit': ['Submit', '提交'],

    // ## Reader and selection toolbar
    'reader.page': ['Page {n}', '第 {n} 页'], // Page divider.
    'reader.slide': ['Slide {n}', '第 {n} 张幻灯片'],
    'anchor.page': ['{title}, p. {page}', '{title}，第 {page} 页'], // Source row and chip label. The title stays as the student imported it.
    'anchor.slide': ['{title}, slide {page}', '{title}，第 {page} 张幻灯片'],

    // ## Library
    'lib.sources': ['Sources', '资料'], // Library tab. The word for an imported file, photo or note everywhere.
    'lib.cards': ['Cards', '卡片'],
    'lib.glossary': ['Glossary', '术语表'],
    'lib.countSources': [['{n} source', '{n} sources'], '{n} 份资料'],
    'lib.countCards': [['{n} card', '{n} cards'], '{n} 张卡片'],
    'lib.countPages': [['{n} page', '{n} pages'], '{n} 页'],
    'src.readerEn': ['Course reader, English', '课程阅读材料，英文'], // Kind of source under its title (data.js detailKey). Not 读本, which suggests a graded reader.
    'src.slidesPdf': ['Slides exported as PDF', '幻灯片导出的 PDF'],
    'src.photos': [['{n} photo, recognised text', '{n} photos, recognised text'], '{n} 张照片，已识别文字'],
    'src.typedNote': ['Typed note', '文字笔记'],
    'src.handoutEn': ['Handout, English', '讲义，英文'],
    'lib.all': ['All', '全部'], // Filter: no filter.
    'lib.countTerms': [['{n} term', '{n} terms'], '{n} 个术语'],
    'lib.imported': ['imported {date}', '{date}导入'],

    // ## Projects and claim check
    'proj.findEvidence': ['Find evidence: {q}', '寻找依据：{q}'], // Text of an open question made from a claim.

    // ## Project tasks and activity
    'work.new': ['Create task', '新建任务'], // Button, title of the sheet and the button that ends it: one name.
    'work.none': ['No tasks yet.', '还没有任务。'],
    'work.gone': ['This task is no longer here.', '这个任务已经不在了。'],
    'work.state.open': ['To claim', '待认领'], // Task states. They are no learning states and have no glyph.
    'work.state.doing': ['In progress', '进行中'],
    'work.state.submitted': ['Submitted', '已提交'],
    'work.state.reviewing': ['In review', '审核中'], // 审核 is the review of a task; 复习 is the review of a card.
    'work.state.returned': ['Returned', '退回修改'],
    'work.state.approved': ['Approved', '已通过'],
    'work.mine': ['Waiting for you', '等你处理'], // First group of the task list: your own unfinished work, and work you can review. In it each task names its state.
    'work.others': ['With others', '别人在做'], // Third group, after To claim: tasks that wait for somebody else.
    'work.title': ['Title', '标题'],
    'work.assignee': ['Assignee', '负责人'],
    'work.nobody': ['Nobody yet', '暂不指派'], // The choice that leaves a new task to be claimed.
    'work.claim': ['Claim', '认领'],
    'work.assign': ['Assign to…', '指派给…'], // Opens the list of members.
    'work.release': ['Hand back', '放回待认领'], // The task goes back to the state To claim.
    'work.submit': ['Submit work', '提交成果'],
    'work.resubmit': ['Submit again', '重新提交'],
    'work.resume': ['Start revising', '开始修改'],
    'work.startReview': ['Start review', '开始审核'],
    'work.approve': ['Approve', '通过'],
    'work.return': ['Return for changes', '退回修改'],
    'work.send': ['Add comment', '发表留言'],
    'work.items': ['Submitted work', '成果'],
    'work.nextOn': ['Comes back on {date}', '{date}再答'],
    'work.isToday': ['On Today now', '今天要答'],
    'work.cardQ': ['Why is this true: {claim}', '为什么可以这样说：{claim}'], // Question of the card made from a sentence of the draft. {claim} is in quotation marks.
    'work.itemGone': ['No longer available', '已经不在了'], // Work that was submitted and has been deleted since.
    'work.type.draft': ['Draft', '草稿'], // What kind of thing was submitted.
    'work.type.card': ['Card', '卡片'],
    'work.type.source': ['Source', '资料'],
    'work.timeline': ['Timeline', '时间线'],
    'work.ev.create': ['{who} created the task', '{who}新建了任务'], // Entries of the timeline. {who} can be You / 你.
    'work.ev.claim': ['{who} claimed it', '{who}认领了任务'],
    'work.ev.assign': ['{who} assigned it to {to}', '{who}把任务指派给{to}'],
    'work.ev.release': ['{who} released it', '{who}把任务放回待认领'],
    'work.ev.submit': ['{who} submitted work', '{who}提交了成果'],
    'work.ev.resubmit': ['{who} submitted again', '{who}重新提交了成果'],
    'work.ev.resume': ['{who} started revising', '{who}开始修改'],
    'work.ev.startReview': ['{who} started the review', '{who}开始审核'],
    'work.ev.approve': ['{who} approved it', '{who}通过了审核'],
    'work.ev.return': ['{who} returned it for changes', '{who}退回修改'],
    'work.ev.comment': ['{who} commented', '{who}留言'],
    'work.err.member': ['Only members of the project can do this.', '只有项目成员能操作。'], // Why a step is refused: on the page in place of the main button, under the field, or in a notice.
    'work.err.now': ['The task has moved on. Look at its state again.', '任务状态已经变了，请再看一下。'],
    'work.err.final': ['This task is approved and no longer changes.', '任务已通过，不能再改。'],
    'work.err.notYours': ['Only the assignee can do the next step.', '下一步只有负责人能做。'],
    'work.err.self': ['You submitted this work, so somebody else has to review it.', '提交者不能审核自己的成果。'],
    'work.err.assignee': ['Choose another member.', '请选另一位成员。'],
    'work.err.items': ['Choose at least one item.', '请至少选一项。'],
    'work.err.note': ['Write what has to change, then return it.', '请写明要改什么，再退回。'],
    'work.err.comment': ['Write a comment first.', '请先写留言。'],
    'work.err.title': ['Write a title.', '请写标题。'],
    'work.err.due': ['Choose today or a later day.', '请选今天或以后的日期。'],
    'work.closed': ['Only members can see this project.', '只有项目成员能看到。'], // In the list and on the page, for somebody outside the group.
    'work.cell': [['{who}, {date}: {n} event', '{who}, {date}: {n} events'], '{who}，{date}：{n} 次'], // Name of a day for screen readers, and the title of its list.
    'work.nothing': ['Nothing on this day.', '这天没有记录。'],
    'work.did.submit': ['Submitted work', '提交成果'],
    'work.did.review': ['Reviewed a task', '审核任务'],
    'work.did.card': ['New card', '新增卡片'],
    'work.reviews': [['Completed {n} card review', 'Completed {n} card reviews'], '完成 {n} 次卡片复习'], // Only the number: which cards, and how it went, is private.

    // ## Account
    'acc.noCrypto': ['This page was not opened over a secure connection, so a password cannot be protected here. You can continue as a guest.', '这个页面不是用安全连接打开的，没法保护密码，所以不能注册或登录。你可以先以访客身份继续。'], // Shown where Create account and Sign in cannot work: the page was opened over plain http, where the browser has no encryption.
    'acc.noStorage': ['This browser blocks storage, so an account cannot be kept. You can go on as a guest, but what you do is gone when you close the page.', '这个浏览器禁用了存储，没法保存账号。你可以先以访客身份继续，但关闭页面后内容不会保留。'],
    'acc.errName': ['Enter a name.', '请填写名字。'],
    'acc.errEmail': ['Enter a full email address.', '请填写完整的邮箱地址。'],
    'acc.errShort': ['The password is too short.', '密码太短。'],
    'acc.errPassword': ['Enter the password.', '请填写密码。'],
    'acc.errTaken': ['This email already has an account on this device. Sign in instead.', '这个邮箱已在这台设备上注册过，请直接登录。'],
    'acc.errWrong': ['The email or the password is wrong.', '邮箱或密码不对。'], // The same for both, so nobody learns which emails have an account.
    'acc.errSave': ['The browser could not save this. Its storage may be full.', '浏览器没能保存，可能是存储空间满了。'],
    'acc.errOther': ['That did not work. Try again.', '没有成功，请再试一次。'], // Something nobody expected.

    // ## State-change reasons
    'why.markConfused': ['Marked as confusing by you on {date}.', '你在 {date}把它标为“没看懂”。'], // The reason under Why this state and in History. Stored as a key and parameters, so it follows the UI language.
    'why.markConfusedAt': ['Marked as confusing by you on {date}, on {anchor}.', '你在 {date}读{anchor}时标为“没看懂”。'],
    'why.markConfusedPaused': ['Marked as confusing by you on {date}. Its checks are paused until you explain it again.', '你在 {date}把它标为“没看懂”。在你重新讲清之前，自测暂停。'],
    'why.attempt': ['Practising since {date}: you made a first attempt.', '{date}开始练习：你第一次写下了想法。'],
    'why.tbAssisted': ['Help or sources were open while you explained, so this counts as practice, not as a teach-back. Try again with them closed.', '讲解时打开了提示或资料，所以只算练习，不算讲解。关掉后再试一次。'],
    'why.tbPass': ['Explained: all key points, no contradictions, follow-up answered. First check without help on {date}.', '能讲清：要点都讲到了，与资料没有矛盾，追问也答上了。首次自测在 {date}。'],
    'why.tbFailStill': ['Not passed yet: some key points were missing. Still practising; see what to add.', '还没有通过：漏了一些要点。状态仍是“练习中”，看看还要补充什么。'],
    'why.tbFailMoved': ['Not passed yet: some key points were missing. Moved to practising; see what to add.', '还没有通过：漏了一些要点。已转为“练习中”，看看还要补充什么。'],
    'why.checkAssisted': ['Help was open, so this does not count as a check. The check stays due.', '你看了提示，这次不算自测，之后还要再测一次。'],
    'why.retainedAgain': ['Retained. Checked on {date}. Next check on {next}.', '已掌握。{date}已自测，下次自测在 {next}。'],
    'why.retained': ['Retained: {n} checks passed on different days. Next check on {next}.', '已掌握：在不同日期通过了 {n} 次自测。下次自测在 {next}。'],
    'why.checkSameDay': ['You already passed a check on this card today. Two on one day count as one.', '这张卡片今天已经通过一次自测，同一天只算一次。'], // The state and the next date stay as they are.
    'why.checkPassed': ['{n} of {total} checks passed. Next check on {next}.', '已通过 {n}/{total} 次自测。下次自测在 {next}。'],
    'why.checkFailed': ['Back to practising: you missed {missed}. A short re-teach of that point can make it explained again.', '回到“练习中”：你漏掉了“{missed}”。把这一点重新讲一遍，就能回到“能讲清”。'],
    'why.checkFailedAny': ['Back to practising: you missed a key point. A short re-teach of that point can make it explained again.', '回到“练习中”：你漏掉了一个要点。把这一点重新讲一遍，就能回到“能讲清”。'],
    'why.override': ['Set by you: {from} → {to}. The change is logged; scheduled checks stay as they are.', '你已手动设定：{from} → {to}。更改已记录，已安排的自测不变。'],
    'why.saved': ['Saved by you from a result, with its sources.', '你从结果中存下的卡片，附有出处。'],

  };

  // US English, used when the language is English and the region is 'us'. Only the keys whose
  // spelling or wording differs from the en-SG text above. A value is a string, or a pair
  // ['one', 'other'] for a count. Same one-row-per-line format; MICROCOPY.md lists these too.
  const US = {
    'state.practicing': 'Practicing',
    'src.photos': ['{n} photo, recognized text', '{n} photos, recognized text'],
    'why.attempt': 'Practicing since {date}: you made a first attempt.',
    'why.tbFailStill': 'Not passed yet: some key points were missing. Still practicing; see what to add.',
    'why.tbFailMoved': 'Not passed yet: some key points were missing. Moved to practicing; see what to add.',
    'why.checkFailed': 'Back to practicing: you missed {missed}. A short re-teach of that point can make it explained again.',
    'why.checkFailedAny': 'Back to practicing: you missed a key point. A short re-teach of that point can make it explained again.',
    'why.tbFailSelf': 'Practicing: you judged your explanation not clear yet.',
    'why.checkFailedSelf': 'Back to practicing: you judged that you could not explain it yet.',
  };

  const NBSP = '\u00A0';
  // Word joiners keep a Chinese date ("12月16日") on one line: Chinese text may otherwise break
  // between any two characters.
  const WJ = '\u2060';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const DAYS_ZH = ['日', '一', '二', '三', '四', '五', '六'];
  let lang = 'en', region = 'sg';
  const warned = new Set();
  const warn = (msg) => { if (!warned.has(msg)) { warned.add(msg); console.warn('i18n: ' + msg); } };
  Object.keys(US).forEach((k) => { if (!(k in STR)) warn('US text for an unknown key ' + k); });

  // Chinese spacing rule (MICROCOPY.md): a space between a Chinese character and a Latin
  // letter or digit. The strings are written that way; where a placeholder meets the text
  // around it, t() adds the space, because a value (a title, a date, a time) can start or
  // end with either script. The inside of a value is never changed: quotes of the
  // student's writing stay exactly as written.
  const CJK = /[㐀-鿿]/, LAT = /[A-Za-z0-9]/;
  const gap = (a, b) => !!a && !!b && ((CJK.test(a) && LAT.test(b)) || (LAT.test(a) && CJK.test(b)));
  // The visible text at either end of a value or of the text so far (values can be markup,
  // such as a span that marks English content).
  const vis = (s) => s.replace(/<[^>]*>/g, '');
  // Spaces that must not wrap. Chinese: after a number or a placeholder, before its measure
  // word (4 张, 第 3、4 级), and after 第. English: between a count and its noun.
  const tie = (s) => (lang === 'zh'
    ? s.replace(/(\{\w+\}|\d) (?=[㐀-鿿])/g, '$1' + NBSP).replace(/第 (?=[{\d])/g, '第' + NBSP)
    : s.replace(/\{n\} /g, '{n}' + NBSP));

  function t(key, p = {}) {
    const row = STR[key];
    if (!row) { warn('missing key ' + key); return key; }
    let s = lang === 'zh' ? row[1] : region === 'us' && key in US ? US[key] : row[0];
    if (s == null) { warn('no ' + lang + ' text for ' + key); s = row[0]; }
    if (Array.isArray(s)) s = p.n === 1 ? s[0] : s[1];
    let out = '', after = false;
    tie(s).split(/(\{\w+\})/).forEach((part) => {
      const m = /^\{(\w+)\}$/.exec(part);
      const v = m ? (m[1] in p ? String(p[m[1]]) : part) : part;
      if (!v) return;
      // After a value the added space is no-break, like the typed ones.
      if (lang === 'zh' && (m || after)) { const o = vis(out), w = vis(v); if (gap(o[o.length - 1], w[0])) out += after ? NBSP : ' '; }
      out += v;
      after = !!m;
    });
    return out;
  }

  // Dates never use numbers only: 5/3 is 5 March in Singapore and May 3 in the US. The parts
  // of a date are joined with no-break spaces, so it stays on one line.
  const ymd = (iso) => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(iso || '')); return m ? m.slice(1).map(Number) : null; };
  const dayMonth = (m, d) => (lang === 'zh' ? `${m}${WJ}月${WJ}${d}${WJ}日`
    : region === 'us' ? MONTHS[m - 1] + NBSP + d : d + NBSP + MONTHS[m - 1]);
  // '17 Dec' | 'Dec 17' | '12月17日'
  const date = (iso) => { const p = ymd(iso); return p ? dayMonth(p[1], p[2]) : ''; };
  // 'Thu, 17 Dec' | 'Thu, Dec 17' | '12月17日 周四'. Date.UTC, so the weekday never depends
  // on the device's time zone.
  const dateLong = (iso) => {
    const p = ymd(iso);
    if (!p) return '';
    const w = new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay(), dm = dayMonth(p[1], p[2]);
    return lang === 'zh' ? `${dm}${NBSP}周${WJ}${DAYS_ZH[w]}` : `${DAYS[w]},${NBSP}${dm}`;
  };
  // '17 Dec 2026' | 'Dec 17, 2026' | '2026年12月17日'
  const dateYear = (iso) => {
    const p = ymd(iso);
    if (!p) return '';
    const dm = dayMonth(p[1], p[2]);
    return lang === 'zh' ? `${p[0]}${WJ}年${WJ}${dm}` : `${dm}${region === 'us' ? ',' : ''}${NBSP}${p[0]}`;
  };
  // '13:00' -> '1:00 pm' | '1:00 PM' | '13:00'
  const time = (hm) => {
    const m = /^(\d{1,2}):(\d{2})/.exec(String(hm || ''));
    if (!m) return '';
    const h = Number(m[1]);
    if (lang === 'zh') return `${h}:${m[2]}`;
    const half = h < 12 ? 'am' : 'pm';
    return `${h % 12 || 12}:${m[2]}${NBSP}${region === 'us' ? half.toUpperCase() : half}`;
  };
  // '2026-12-16 22:40' -> '16 Dec, 10:40 pm' | 'Dec 16, 10:40 PM' | '12月16日 22:40'
  const when = (s) => {
    const [day, hm] = String(s || '').split(/[ T]/);
    const d = date(day), c = time(hm);
    if (!d || !c) return d || c;
    return lang === 'zh' ? `${d}${NBSP}${c}` : `${d}, ${c}`;
  };

  window.I18n = {
    get lang() { return lang; },
    set(l) { lang = l === 'zh' ? 'zh' : 'en'; },
    // Region sets English spelling and the date and time format. It never changes the language.
    get region() { return region; },
    setRegion(r) { region = r === 'us' ? 'us' : 'sg'; },
    t, date, dateLong, dateYear, time, when, has: (k) => k in STR,
    rows: STR, us: US, // for js/checks.js
  };
  window.t = t;
})();
