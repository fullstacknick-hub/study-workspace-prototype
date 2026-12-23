# Microcopy: English and Simplified Chinese

This is the word list for the study app's interface (the "chrome"): labels, buttons, headings, states, messages and the help text around them. The words that the rules share are in `prototype/js/i18n.js`, one row per string, with the same keys, in the same order and under the same section headings as the tables below. The words of the pages stand in the files that use them, and `node prototype/tools/words.js` writes them into the section "Words of the pages". The base English is en-SG. The few shared strings that differ in US English are in the last table.

Course content is not in this list. Some of it is never translated: source passages, quotes from them, passage headings, source titles, project drafts, member names, and anything the student or a group member types. These stay as they were written or imported (`prototype/js/data.js`), because the student has to match them to a file or a lecture. A translation of a passage is a separate, labelled layer in the reader. The rest has a Chinese version in `prototype/js/content-zh.js`, shown when the interface is Chinese: course names, the sample project’s name and questions, card questions, key points, practice questions, hints, explanations and other AI output, and glossary definitions. In those, the English technical term follows the Chinese in brackets at its first use. The glossary always shows the English and the Chinese term. If a Chinese sentence quotes English content, the content is marked `lang="en"`, so it keeps Latin glyphs and an English voice in screen readers.

## Rules

These rules apply to every row. A row's notes record only the choices the rules do not settle.

### Wording (both languages)

1. **Sentence case in English.** Capitalize only the first word and proper names: "Check without help", "Lock term", "Run claim check". This includes headings, buttons, tabs and chips.
2. **Name a control by its action, and keep that name through the whole flow.** The button, the result and any later mention use the same words:
   - Lock term → Term locked / 锁定译法 → 译法已锁定
   - Unlock term → Term unlocked / 取消锁定 → 译法已取消锁定
   - I don’t get this → Confused / 没看懂 → 没看懂 (the state uses the action's words)
   - Explain again → Explain it in your own words / 再讲一遍 → 用自己的话讲
   - Break down sentence → Sentence breakdown / 拆解长难句 → 长难句拆解

   Never use two names for one thing. 资料 always means an imported source, 出处 always means a citation, and 原文 is the source's own words. 解释 and 解答 are always the model's help; 讲解 is always the student's own explanation. The help ladder is 分级提示, and 提示 covers any help on it. A note is 笔记, never 备注. A device is 这台设备 ("this device"), never 手机 or "phone", because the app also runs on tablets.
3. **Progress text names the work, not a percentage of nothing.** Write "Translate page 114 of Chapter 5: Elasticity", not "Loading…", and 翻译《Chapter 5: Elasticity》第 114 页, not 加载中. A count names its noun: "10 cards" / 10 张卡片.
4. **No persona, no praise, no exclamation marks.** The app does not say "Great job!", "I think…" or "Oops". Results state what happened and why, and what changed: 能讲清：要点都讲到了，与资料没有矛盾，追问也答上了. Errors say what failed and what to do next.
5. **Say who did it.** Marks of authorship name the actor: 你已修改 (Edited by you), 你已手动设定 (Set by you), AI 翻译, AI 批改. Put the actor first, not in a passive with 由. Model output always carries a role label (research 03, AI-4).
6. **Second person, plain register.** Use 你, never 您: the app talks to one student, as Chinese study apps do. Use "you" in English. Use short, colloquial forms where the English is colloquial: 没看懂, not 不理解. Leave out 你的 where the owner is obvious (搜索资料): Chinese repeats possessives far less than English.
7. **The text is about the student's work, never about the software's development.** No string mentions a prototype, a milestone, a plan or a later version. If something is missing, say what is missing: "No help for this passage yet."
   **Exception: the demo notice.** An account here looks like a real one, so the text must say that it is not: "Accounts here are demo accounts" / 这里的账号是演示账号. It says what the student has to know (only on this device, no server, no email, no sync), and what a demo account cannot do, such as recovering a password. Nothing else uses the word.
8. **Snackbars are short:** at most about 12 English words or 24 Chinese characters, not counting what a placeholder inserts. Longer text belongs on the screen.

### English by region

9. **Spelling follows the region, not the language setting.** The base English is en-SG, which uses British spelling. With the region set to the United States, `t()` uses the US table where it has a row. Course content, quotes and the student's own text are never respelled. Pairs to watch:
   - practise (verb), practising / practice, practicing. The noun is "practice" in both.
   - colour, recognised, analyse, summarise, organise / color, recognized, analyze, summarize, organize
   - programme, centre, enrol / program, center, enroll
   - exam / final, where the text means the exam at the end of the course
10. **Use "course" in both regions,** never "module". In Chinese it is 课程.

### Dates, times, numbers and money

11. **Dates and times follow the region in English.** Never write a date in numbers only: 5/3 is 5 March in Singapore and May 3 in the US. Use the helpers in `i18n.js`:

    | helper | Singapore | United States | 中文 (both regions) |
    |---|---|---|---|
    | `I18n.date` | 17 Dec | Dec 17 | 12月17日 |
    | `I18n.dateLong` | Thu, 17 Dec | Thu, Dec 17 | 12月17日 周四 |
    | `I18n.dateYear` | 17 Dec 2026 | Dec 17, 2026 | 2026年12月17日 |
    | `I18n.time` | 1:00 pm | 1:00 PM | 13:00 |
    | `I18n.when` | 16 Dec, 10:40 pm | Dec 16, 10:40 PM | 12月16日 22:40 |

    The parts of a date are joined with no-break spaces in English and word joiners in Chinese, so a date never wraps. A Chinese date has no spaces around 年, 月 and 日. It takes a space after a Chinese character before it (下次复习在 12月16日), but none after it, because it ends in 日 (12月16日在平板上读到这里).
12. **A number stays with its unit.** Between a number and a Chinese measure word or a Latin unit there is one space that does not wrap: 4 张卡片, 5 分钟, 第 3、4 级. Type an ordinary space: `t()` makes it no-break after `{n}` in English and, in Chinese, after any placeholder or digit that comes before a Chinese character, and after 第. A Chinese count always keeps its measure word (张, 份, 段, 个, 句, 名, 次). No space before % or °, or between $ and a number. Formulas keep the spaces around their operators. English counts are pluralized by `t()`: a row with two English forms uses the first when n = 1.
13. **Money.** Dollars are 美元 in Chinese text and Singapore dollars are 新元: 8 美元, never 8 元, because 元 reads as yuan. Use $ only in English text and formulas. Write S$ or US$ only where one text compares the two.

### Chinese typography

14. **A space between Chinese and Latin letters or digits:** 第 113 页, AI 翻译, ECON 1101 · 概念, 4 张卡片. There is no space next to full-width punctuation: “没看懂”。 The strings are written this way. Where a placeholder meets the text around it, `t()` adds the space at run time, because a value such as a title, a time or a count can start or end with either script. It never changes the inside of a value: quotes of the student's writing stay exactly as written.
15. **Full-width punctuation in Chinese sentences:** ，。：；？（）, also after an English word: 弹性（elasticity）. Half-width punctuation is used only inside Latin text, numbers and code. Quotes are “” (and ‘’ inside them), never 「」, because they are the mainland norm.
16. **Source titles take 《》 in a Chinese sentence:** 翻译《Chapter 5: Elasticity》第 114 页. They are not used in a list row or a top bar, where the title stands alone, or in an anchor label such as "Chapter 5: Elasticity，第 113 页".
17. **Ellipsis.** Use …… (two characters) in Chinese prose and in a label that invites a sentence (用自己的话讲讲看……). Use … (one character) only on a label that opens a further choice (添加到…), matching the English. English always uses the single character "…".
18. **No full stop on short labels:** buttons, chips, tabs, headings and field labels. Sentences in help text and messages end with 。 in Chinese and "." in English.
19. **Separator.** " · " between items in a meta line, in both languages (no-break space before it): 练习中 · 练习 · ECON 1101.
20. **Emphasis is weight 700, used sparingly.** Never slant Chinese characters, and never underline for emphasis in either language: a dotted underline in the reader means a locked term, and a plain underlined word is a control. Do not emphasise with 「」, dots under characters or extra letter spacing.
21. **Fonts.** The Chinese UI uses "Noto Sans SC" for text and headlines, with system fonts as a fallback and no extra letter spacing. This applies to the interface only. The reading surface, project drafts and font-test passages keep their own reading fonts. English content inside the Chinese UI keeps the Latin stack.

### Keeping the list honest

- **What stays English.** Leave these in English and keep them out of this list:
  - the font names;
  - the API style names (Chat, Responses, Anthropic);
  - the name of a real model. The sample data only describes its model, and that text is translated;
  - the stored history reasons in English, which are kept for logs; the interface shows the translated `why.*` rows instead.
- **No example text in an empty field.** The label says what to write. Only the search field shows its name inside, because it has no label above it.
- **Placeholders** are written `{name}`. Never translate a placeholder name. Never build a sentence by joining two rows: give the whole sentence its own row, because word order differs.
- **Blank notes.** A blank note means a direct rendering with no alternative worth recording. The section heading says where the row is used.
- **Motion keys never carry text.** Elements are keyed by ids, so switching language does not re-run entrance animations.

## Core terms at a glance

| English | 中文 | Why |
|---|---|---|
| New · Confused · Practising · Explained · Retained | 未开始 · 没看懂 · 练习中 · 能讲清 · 已掌握 | The five mastery states. Each is a short status the student can read at a glance. 没看懂 reuses the action that sets it. 能讲清 says what was shown, which is that the student can explain it. |
| Check due · Source changed · Set by you | 待自测 · 资料有更新 · 你已手动设定 | Flags, never states. |
| Hint · Pointer · One step · Full explanation | 提示 · 定位原文 · 只讲一步 · 完整解答 | The help ladder (分级提示), from least to most help. 定位原文 says it points into the student's own sources. 只讲一步 avoids 下一步 (Next). |
| Attempt | 想法 | What the student writes before the higher levels open. 尝试 as a noun is translated English. |
| I don’t get this · I still don’t get this | 没看懂 · 还是没看懂 | The selection action and the universal exit. |
| Check without help | 闭卷自测 (自测 in running text) | 闭卷 (closed book) is the exam word every student knows. |
| Teach-back | 讲解 (讲 in running text: 用自己的话讲, 再讲一遍) | Always the student's act. The model's help is 解释 or 解答. |
| AI translation · Edited by you · Show AI original | AI 翻译 · 你已修改 · 查看 AI 原译 | Role label and authorship (research 03, AI-4 and AI-5). |
| Library · Today · Projects · Add | 资料库 · 今天 · 项目 · 添加 | Navigation. 资料 is an imported source throughout. |
| Original · Both | 原文 · 双语 | Reader views. 双语 is the usual label for a side-by-side view. |
| Sources (citations) | 出处 | Keeps 资料 for the files themselves. |
| Sentence breakdown | 长难句拆解 | 长难句 is the word students know from exam preparation. |
| Run claim check · Supported · Partly supported · No evidence found · Your own argument | 核查论点 · 有依据 · 部分有依据 · 未找到依据 · 你自己的观点 | Claim check in projects. 依据 (grounds) fits a claim better than 证据 (legal proof). |
| Lock term → Term locked | 锁定译法 → 译法已锁定 | Rule 2. What is locked is the translation, so 译法. |
| OK (on a notice) | 知道了 | 确定 reads as confirming an action. |

# Strings by area

## Core study terms

| key | English | 中文 | notes |
|---|---|---|---|
| `state.new` | New | 未开始 | Mastery state 1. Chip on cards, filters, progress. Not 新 alone (one character is too thin for a chip) or 新卡片 (every item is a card). |
| `state.confused` | Confused | 没看懂 | Mastery state 2. Same words as the action that sets it (没看懂), so the flow keeps one name. Rejected: 困惑 (literary, reads as a feeling), 不懂 (blunt, about the person). |
| `state.practicing` | Practising | 练习中 | Mastery state 3. British spelling is the base; the US spelling is in the US table. 练习中 is the usual in-progress form. |
| `state.explained` | Explained | 能讲清 | Mastery state 4: the student passed a teach-back. Rejected: 已讲解 (sounds as if a teacher explained it to you), 已理解 (claims more than was tested). |
| `state.retained` | Retained | 已掌握 | Mastery state 5: two unaided checks on different days. 已掌握 is what Chinese study apps use for the top state; 已记住 was rejected as rote memory. |
| `help.hint` | Hint | 提示 | Help ladder level 1. The standard word; free. The ladder as a whole is 分级提示. |
| `help.pointer` | Pointer | 定位原文 | Help ladder level 2: points to the student’s own passages. Rejected: 线索 (a clue, overlaps 提示), 指路 (too vague about where). |
| `help.step` | One step | 只讲一步 | Help ladder level 3. Rejected: 下一步 (reads as the wizard button Next), 一步 (too terse). |
| `help.full` | Full explanation | 完整解答 | Help ladder level 4. 解答 (an answer worked out), so 讲解 stays the student’s own teach-back. |

## AI role labels and cautions

| key | English | 中文 | notes |
|---|---|---|---|
| `role.hint` | AI hint | AI 提示 | Role label on help level 1 output. Every role label is AI + the role, with a space. |
| `role.pointer` | AI pointer | AI 定位原文 | Role label on help level 2. |
| `role.step` | AI one step | AI 讲一步 | Role label on help level 3. |
| `role.full` | AI full explanation | AI 完整解答 | Role label on help level 4. |
| `caution.notInGlossary` | Term `{term}` is not in your glossary | 术语`{term}`不在你的术语表中 | Detail after Lower confidence on a translated paragraph. |

## Common controls

| key | English | 中文 | notes |
|---|---|---|---|
| `common.close` | Close | 关闭 | Dialog, sheet and pane action. |
| `common.open` | Open | 打开 |  |
| `common.you` | You | 你 | The student, in member lists and owners. |

## Navigation

| key | English | 中文 | notes |
|---|---|---|---|
| `nav.today` | Today | 今天 | Destination 1 and its top bar. Not 今日 (more formal) or 我的一天 (a persona-like phrase). |
| `nav.library` | Library | 资料库 | Destination 2. 资料 is the student’s own material; 图书馆 would mean the university library. |
| `nav.projects` | Projects | 项目 | Destination 3. |
| `nav.focus` | Focus | 专注 | Destination 4: the clock. Two characters, as the owner asked. Not 禅 (a borrowed mood) or 番茄钟 (only one of its two clocks). |
| `nav.chat` | Ask AI | 对话 | The middle of the bar. It opens over the page and is no destination, so it is never the chosen one. |
| `nav.main` | Main | 主导航 | Screen-reader name of the list of sections: in the masthead on tablets, in the bottom bar on phones. |

## Today

| key | English | 中文 | notes |
|---|---|---|---|
| `today.startReview` | Start review | 开始复习 | Primary action, under the card that comes first. |
| `today.continue` | Continue reading | 继续阅读 | The next step when no card is left: the source that was open last. |
| `today.noCards` | No cards yet | 还没有卡片 | Today with sources but no card. |

## Why a card is on Today

| key | English | 中文 | notes |
|---|---|---|---|
| `due.check` | Check today | 今天自测 | Bold, over the question of the card. One of these stands over every card of Today. |
| `due.checkLate` | Check `{n}` day late / Check `{n}` days late | 自测晚了 `{n}` 天 | Count: n = 1 / other. A fact, with no reproach. |
| `due.marked` | You marked it on `{date}` | `{date}`标记的 | The state beside it says 没看懂, so the reason does not repeat it. |
| `due.markedToday` | You marked it today | 今天标记的 |  |
| `due.confused` | Not looked at again yet | 还没回头看过 | Confused without a date of marking. |
| `due.failed` | Missed in the last check | 上次自测没答上 |  |
| `due.practice` | Not yet explained without help | 还没独立讲清 |  |
| `due.new` | First try | 第一次讲 |  |
| `due.exam` | Exam in `{n}` day / Exam in `{n}` days | `{n}` 天后考试 | Count: n = 1 / other. Under the reason, from 30 days before the exam of the course. |
| `due.examToday` | Exam today | 今天考试 |  |

## Adding material and courses

| key | English | 中文 | notes |
|---|---|---|---|
| `add.errType` | This kind of file cannot be read. Choose a PDF, Word, PowerPoint, text or Markdown file. | 读不了这种文件。请选 PDF、Word、PowerPoint、纯文本或 Markdown 文件。 |  |
| `add.errImage` | Text in pictures cannot be read yet. Choose a PDF whose text can be selected, or paste the text. | 现在还读不出图片里的文字。请选能选中文字的 PDF，或者粘贴文字。 |  |
| `add.errOld` | This is an old Word or PowerPoint format. Open it there, save it as .docx or .pptx, and choose the new file. | 这是旧版的 Word 或 PowerPoint 格式。请打开它，另存为 .docx 或 .pptx，再选新文件。 |  |
| `add.errLocked` | The file has a password. Save a copy without one, and choose the copy. | 文件设了密码。请另存一份不带密码的，再选那一份。 |  |
| `add.errBroken` | The file is damaged, or it is not what its name says. Open it to see whether it is complete, or paste its text. | 文件已损坏，或者内容和扩展名不符。请打开看看是否完整，或者粘贴其中的文字。 |  |
| `add.errBig` | The file is too large. Split it, or paste the part you need. | 文件太大了。请拆分后再选，或者只粘贴需要的部分。 |  |
| `add.errLong` | There is too much text for one source. Split it, and add the parts one by one. | 一份资料放不下这么多文字。请拆成几份，分别添加。 |  |
| `add.errEmpty` | There is no text in it. | 里面没有文字。 |  |
| `add.errScan` | No text can be read from this PDF. Its pages are probably pictures, as in a scan. Choose a version whose text can be selected, or paste the text. | 这份 PDF 里读不到文字，它的页面可能是扫描的图片。请换一份能选中文字的，或者粘贴文字。 |  |
| `add.errOffline` | The first PDF needs a connection, to load the part that reads PDFs. Connect and try again, or paste the text. | 第一次读取 PDF 需要联网，加载读取 PDF 的组件。请联网后重试，或者粘贴文字。 |  |
| `add.errBrowser` | This browser cannot open Word or PowerPoint files. Update it, or paste the text. | 这个浏览器打不开 Word 和 PowerPoint 文件。请更新浏览器，或者粘贴文字。 |  |

## Daily reading and articles in the library

| key | English | 中文 | notes |
|---|---|---|---|
| `why.tbPassSelf` | Explained: you judged your explanation clear. First check without help on `{date}`. | 能讲清：你觉得自己讲清了。首次自测在 `{date}`。 |  |
| `why.tbFailSelf` | Practising: you judged your explanation not clear yet. | 练习中：你觉得还没讲清。 |  |
| `why.checkFailedSelf` | Back to practising: you judged that you could not explain it yet. | 回到“练习中”：你觉得自己还讲不清。 |  |

## Help ladder

| key | English | 中文 | notes |
|---|---|---|---|
| `help.afterAttempt` | After your attempt | 写下想法后可看 |  |

## Card page

One question on a page: write, submit, see your own sentences marked, then only what is missing. These rows replace the older practice, teach-back and check wording. The Android app still shows that older wording until it is brought in line.

| key | English | 中文 | notes |
|---|---|---|---|
| `rv.write` | Explain it in your own words… | 用自己的话讲讲看…… | Label of the answer field. Says the one thing to do; the only instruction on the page. |
| `rv.submit` | Submit | 提交 |  |

## Reader and selection toolbar

| key | English | 中文 | notes |
|---|---|---|---|
| `reader.page` | Page `{n}` | 第 `{n}` 页 | Page divider. |
| `reader.slide` | Slide `{n}` | 第 `{n}` 张幻灯片 |  |
| `anchor.page` | `{title}`, p. `{page}` | `{title}`，第 `{page}` 页 | Source row and chip label. The title stays as the student imported it. |
| `anchor.slide` | `{title}`, slide `{page}` | `{title}`，第 `{page}` 张幻灯片 |  |

## Library

| key | English | 中文 | notes |
|---|---|---|---|
| `lib.sources` | Sources | 资料 | Library tab. The word for an imported file, photo or note everywhere. |
| `lib.cards` | Cards | 卡片 |  |
| `lib.glossary` | Glossary | 术语表 |  |
| `lib.countSources` | `{n}` source / `{n}` sources | `{n}` 份资料 | Count: n = 1 / other. |
| `lib.countCards` | `{n}` card / `{n}` cards | `{n}` 张卡片 | Count: n = 1 / other. |
| `lib.countPages` | `{n}` page / `{n}` pages | `{n}` 页 | Count: n = 1 / other. |
| `src.readerEn` | Course reader, English | 课程阅读材料，英文 | Kind of source under its title (data.js detailKey). Not 读本, which suggests a graded reader. |
| `src.slidesPdf` | Slides exported as PDF | 幻灯片导出的 PDF |  |
| `src.photos` | `{n}` photo, recognised text / `{n}` photos, recognised text | `{n}` 张照片，已识别文字 | Count: n = 1 / other. |
| `src.typedNote` | Typed note | 文字笔记 |  |
| `src.handoutEn` | Handout, English | 讲义，英文 |  |
| `lib.all` | All | 全部 | Filter: no filter. |
| `lib.countTerms` | `{n}` term / `{n}` terms | `{n}` 个术语 | Count: n = 1 / other. |
| `lib.imported` | imported `{date}` | `{date}`导入 |  |

## Projects and claim check

| key | English | 中文 | notes |
|---|---|---|---|
| `proj.findEvidence` | Find evidence: `{q}` | 寻找依据：`{q}` | Text of an open question made from a claim. |

## Project tasks and activity

The tabs Tasks and Activity of a project, the page of a task and its sheets. Titles, descriptions and comments are the group's own words and stay as they were typed; those of the sample have a Chinese version.

| key | English | 中文 | notes |
|---|---|---|---|
| `work.new` | Create task | 新建任务 | Button, title of the sheet and the button that ends it: one name. |
| `work.none` | No tasks yet. | 还没有任务。 |  |
| `work.gone` | This task is no longer here. | 这个任务已经不在了。 |  |
| `work.state.open` | To claim | 待认领 | Task states. They are no learning states and have no glyph. |
| `work.state.doing` | In progress | 进行中 |  |
| `work.state.submitted` | Submitted | 已提交 |  |
| `work.state.reviewing` | In review | 审核中 | 审核 is the review of a task; 复习 is the review of a card. |
| `work.state.returned` | Returned | 退回修改 |  |
| `work.state.approved` | Approved | 已通过 |  |
| `work.mine` | Waiting for you | 等你处理 | First group of the task list: your own unfinished work, and work you can review. In it each task names its state. |
| `work.others` | With others | 别人在做 | Third group, after To claim: tasks that wait for somebody else. |
| `work.title` | Title | 标题 |  |
| `work.assignee` | Assignee | 负责人 |  |
| `work.nobody` | Nobody yet | 暂不指派 | The choice that leaves a new task to be claimed. |
| `work.claim` | Claim | 认领 |  |
| `work.assign` | Assign to… | 指派给… | Opens the list of members. |
| `work.release` | Hand back | 放回待认领 | The task goes back to the state To claim. |
| `work.submit` | Submit work | 提交成果 |  |
| `work.resubmit` | Submit again | 重新提交 |  |
| `work.resume` | Start revising | 开始修改 |  |
| `work.startReview` | Start review | 开始审核 |  |
| `work.approve` | Approve | 通过 |  |
| `work.return` | Return for changes | 退回修改 |  |
| `work.send` | Add comment | 发表留言 |  |
| `work.items` | Submitted work | 成果 |  |
| `work.nextOn` | Comes back on `{date}` | `{date}`再答 |  |
| `work.isToday` | On Today now | 今天要答 |  |
| `work.cardQ` | Why is this true: `{claim}` | 为什么可以这样说：`{claim}` | Question of the card made from a sentence of the draft. {claim} is in quotation marks. |
| `work.itemGone` | No longer available | 已经不在了 | Work that was submitted and has been deleted since. |
| `work.type.draft` | Draft | 草稿 | What kind of thing was submitted. |
| `work.type.card` | Card | 卡片 |  |
| `work.type.source` | Source | 资料 |  |
| `work.timeline` | Timeline | 时间线 |  |
| `work.ev.create` | `{who}` created the task | `{who}`新建了任务 | Entries of the timeline. {who} can be You / 你. |
| `work.ev.claim` | `{who}` claimed it | `{who}`认领了任务 |  |
| `work.ev.assign` | `{who}` assigned it to `{to}` | `{who}`把任务指派给`{to}` |  |
| `work.ev.release` | `{who}` released it | `{who}`把任务放回待认领 |  |
| `work.ev.submit` | `{who}` submitted work | `{who}`提交了成果 |  |
| `work.ev.resubmit` | `{who}` submitted again | `{who}`重新提交了成果 |  |
| `work.ev.resume` | `{who}` started revising | `{who}`开始修改 |  |
| `work.ev.startReview` | `{who}` started the review | `{who}`开始审核 |  |
| `work.ev.approve` | `{who}` approved it | `{who}`通过了审核 |  |
| `work.ev.return` | `{who}` returned it for changes | `{who}`退回修改 |  |
| `work.ev.comment` | `{who}` commented | `{who}`留言 |  |
| `work.err.member` | Only members of the project can do this. | 只有项目成员能操作。 | Why a step is refused: on the page in place of the main button, under the field, or in a notice. |
| `work.err.now` | The task has moved on. Look at its state again. | 任务状态已经变了，请再看一下。 |  |
| `work.err.final` | This task is approved and no longer changes. | 任务已通过，不能再改。 |  |
| `work.err.notYours` | Only the assignee can do the next step. | 下一步只有负责人能做。 |  |
| `work.err.self` | You submitted this work, so somebody else has to review it. | 提交者不能审核自己的成果。 |  |
| `work.err.assignee` | Choose another member. | 请选另一位成员。 |  |
| `work.err.items` | Choose at least one item. | 请至少选一项。 |  |
| `work.err.note` | Write what has to change, then return it. | 请写明要改什么，再退回。 |  |
| `work.err.comment` | Write a comment first. | 请先写留言。 |  |
| `work.err.title` | Write a title. | 请写标题。 |  |
| `work.err.due` | Choose today or a later day. | 请选今天或以后的日期。 |  |
| `work.closed` | Only members can see this project. | 只有项目成员能看到。 | In the list and on the page, for somebody outside the group. |
| `work.cell` | `{who}`, `{date}`: `{n}` event / `{who}`, `{date}`: `{n}` events | `{who}`，`{date}`：`{n}` 次 | Count: n = 1 / other. Name of a day for screen readers, and the title of its list. |
| `work.nothing` | Nothing on this day. | 这天没有记录。 |  |
| `work.did.submit` | Submitted work | 提交成果 |  |
| `work.did.review` | Reviewed a task | 审核任务 |  |
| `work.did.card` | New card | 新增卡片 |  |
| `work.reviews` | Completed `{n}` card review / Completed `{n}` card reviews | 完成 `{n}` 次卡片复习 | Count: n = 1 / other. Only the number: which cards, and how it went, is private. |

## Account

| key | English | 中文 | notes |
|---|---|---|---|
| `acc.noCrypto` | This page was not opened over a secure connection, so a password cannot be protected here. You can continue as a guest. | 这个页面不是用安全连接打开的，没法保护密码，所以不能注册或登录。你可以先以访客身份继续。 | Shown where Create account and Sign in cannot work: the page was opened over plain http, where the browser has no encryption. |
| `acc.noStorage` | This browser blocks storage, so an account cannot be kept. You can go on as a guest, but what you do is gone when you close the page. | 这个浏览器禁用了存储，没法保存账号。你可以先以访客身份继续，但关闭页面后内容不会保留。 |  |
| `acc.errName` | Enter a name. | 请填写名字。 |  |
| `acc.errEmail` | Enter a full email address. | 请填写完整的邮箱地址。 |  |
| `acc.errShort` | The password is too short. | 密码太短。 |  |
| `acc.errPassword` | Enter the password. | 请填写密码。 |  |
| `acc.errTaken` | This email already has an account on this device. Sign in instead. | 这个邮箱已在这台设备上注册过，请直接登录。 |  |
| `acc.errWrong` | The email or the password is wrong. | 邮箱或密码不对。 | The same for both, so nobody learns which emails have an account. |
| `acc.errSave` | The browser could not save this. Its storage may be full. | 浏览器没能保存，可能是存储空间满了。 |  |
| `acc.errOther` | That did not work. Try again. | 没有成功，请再试一次。 | Something nobody expected. |

## State-change reasons

| key | English | 中文 | notes |
|---|---|---|---|
| `why.markConfused` | Marked as confusing by you on `{date}`. | 你在 `{date}`把它标为“没看懂”。 | The reason under Why this state and in History. Stored as a key and parameters, so it follows the UI language. |
| `why.markConfusedAt` | Marked as confusing by you on `{date}`, on `{anchor}`. | 你在 `{date}`读`{anchor}`时标为“没看懂”。 |  |
| `why.markConfusedPaused` | Marked as confusing by you on `{date}`. Its checks are paused until you explain it again. | 你在 `{date}`把它标为“没看懂”。在你重新讲清之前，自测暂停。 |  |
| `why.attempt` | Practising since `{date}`: you made a first attempt. | `{date}`开始练习：你第一次写下了想法。 |  |
| `why.tbAssisted` | Help or sources were open while you explained, so this counts as practice, not as a teach-back. Try again with them closed. | 讲解时打开了提示或资料，所以只算练习，不算讲解。关掉后再试一次。 |  |
| `why.tbPass` | Explained: all key points, no contradictions, follow-up answered. First check without help on `{date}`. | 能讲清：要点都讲到了，与资料没有矛盾，追问也答上了。首次自测在 `{date}`。 |  |
| `why.tbFailStill` | Not passed yet: some key points were missing. Still practising; see what to add. | 还没有通过：漏了一些要点。状态仍是“练习中”，看看还要补充什么。 |  |
| `why.tbFailMoved` | Not passed yet: some key points were missing. Moved to practising; see what to add. | 还没有通过：漏了一些要点。已转为“练习中”，看看还要补充什么。 |  |
| `why.checkAssisted` | Help was open, so this does not count as a check. The check stays due. | 你看了提示，这次不算自测，之后还要再测一次。 |  |
| `why.retainedAgain` | Retained. Checked on `{date}`. Next check on `{next}`. | 已掌握。`{date}`已自测，下次自测在 `{next}`。 |  |
| `why.retained` | Retained: `{n}` checks passed on different days. Next check on `{next}`. | 已掌握：在不同日期通过了 `{n}` 次自测。下次自测在 `{next}`。 |  |
| `why.checkSameDay` | You already passed a check on this card today. Two on one day count as one. | 这张卡片今天已经通过一次自测，同一天只算一次。 | The state and the next date stay as they are. |
| `why.checkPassed` | `{n}` of `{total}` checks passed. Next check on `{next}`. | 已通过 `{n}`/`{total}` 次自测。下次自测在 `{next}`。 |  |
| `why.checkFailed` | Back to practising: you missed `{missed}`. A short re-teach of that point can make it explained again. | 回到“练习中”：你漏掉了“`{missed}`”。把这一点重新讲一遍，就能回到“能讲清”。 |  |
| `why.checkFailedAny` | Back to practising: some key points were missing. A short re-teach of them can make it explained again. | 回到“练习中”：要点没有讲全。把漏掉的重新讲一遍，就能回到“能讲清”。 |  |
| `why.override` | Set by you: `{from}` → `{to}`. The change is logged; scheduled checks stay as they are. | 你已手动设定：`{from}` → `{to}`。更改已记录，已安排的自测不变。 |  |
| `why.saved` | Saved by you from a result, with its sources. | 你从结果中存下的卡片，附有出处。 |  |

## Words of the pages

Written by `node prototype/tools/words.js` from the files that use them. Change the words there, never here. `one / other` is a count.

### All pages, Today, Library, card, reader (`js/model.js`)

| key | English | 中文 |
|---|---|---|
| `add` | Add material | 添加资料 |
| `exam` | Exam in | 离考试 |
| `days` | day / days | 天 |
| `noExam` | No exam | 没有考试 |
| `min` | min | 分钟 |
| `more` | {n} more / {n} more | 还有 {n} 张 |
| `less` | Show fewer | 收起 |
| `next` | Up next | 接下来 |
| `done` | Reviewed today | 今天复习了 |
| `allDone` | All {n} done | {n} 张都复习完了 |
| `startAll` | Start: {c} card, about {m} min / Start: {c} cards, about {m} min | 开始，{c} 张约 {m} 分钟 |
| `goOnAll` | Go on: {c} card, about {m} min / Go on: {c} cards, about {m} min | 继续，还有 {c} 张约 {m} 分钟 |
| `readOn` | Read on | 接着读 |
| `readAt` | Read on, page {n} | 接着读，第 {n} 页 |
| `groupN` | {n} group task / {n} group tasks | 小组任务 {n} 件 |
| `groupDue` | The next is due {d} | 最近一件{d}截止 |
| `examIn` | {n} day until the exam: {c} / {n} days until the exam: {c} | {c}，离考试 {n} 天 |
| `withLib` | What you can do with your material | 用资料能做的事 |
| `daily` | Daily reading | 每日阅读 |
| `until` | As of {d} | 截至 {d} |
| `toSite` | Read on the original site | 去原站阅读 |
| `ours` | Summary written for this app | 本应用写的摘要 |
| `cover` | Picture: {c}. {l} | 图片：{c}。{l} |
| `courses` | {n} course / {n} courses | {n} 门课程 |
| `reviewed` | Reviewed | 复习过 |
| `seeGraph` | {c}: see its cards in the graph, {n} of {m} reviewed | {c}：在图谱里看，{m} 张卡片复习过 {n} 张 |
| `files` | {n} source / {n} sources | {n} 份资料 |
| `search` | Search the library | 搜索资料库 |
| `clear` | Clear the search | 清空搜索 |
| `close` | Close | 关闭 |
| `none` | Nothing found for “{q}” | 没有找到“{q}” |
| `noCards` | No cards in this course yet. Select a passage while reading to make one. | 这门课还没有卡片。阅读时选中一段就能做一张。 |
| `noNotes` | No notes in this course yet. | 这门课还没有笔记。 |
| `openFirst` | Open its first source | 打开它的第一份资料 |
| `pdf` | PDF | PDF |
| `slides` | Slide | 幻灯 |
| `image` | Photo | 照片 |
| `note` | Note | 笔记 |
| `readTo` | {p} of {n} pages | 读到 {p} / {n} 页 |
| `movedTo` | Moved to {c} | 已移到{c} |
| `sameCourse` | It is already in this course. | 它本来就在这门课里。 |
| `undo` | Undo | 撤销 |
| `undone` | Put back | 已放回 |
| `back` | Back | 返回 |
| `explain` | Explain it in your own words | 用自己的话讲一遍 |
| `hint` | Hint | 提示 |
| `dunno` | I don’t know | 不会 |
| `submit` | Submit | 提交 |
| `write` | Write a sentence or two first. | 先写一两句再提交。 |
| `asked` | wrote this question from | 出了这道题，依据 |
| `yours` | Your question, about | 你提的问题，出自 |
| `edited` | Edited by you | 你已修改 |
| `practiceHelp` | Help is open, so this answer counts as practice. | 看过提示，这次回答只算练习。 |
| `practiceSource` | You opened the source, so this answer counts as practice. | 看过原文，这次回答只算练习。 |
| `practiceAgain` | Another try at the same question, so it counts as practice. | 同一道题再答一遍，只算练习。 |
| `nextLevel` | Next: {l} | 再看一级：{l} |
| `points` | of {n} key points | / {n} 个要点 |
| `marked` | compared your answer with your material | 拿你的回答对照了资料 |
| `missing` | One point is missing | 还差一个要点 |
| `against` | This contradicts your material | 这里和资料矛盾 |
| `showMissing` | Show what is missing | 看差了什么 |
| `again` | Answer again | 再答一遍 |
| `nextCard` | Next card | 下一张 |
| `finish` | Back to Today | 回到今天 |
| `yourAnswer` | Your answer | 你的回答 |
| `noAnswer` | You said you don’t know yet. | 你说还不会。 |
| `follow` | One more question | 追问一句 |
| `followNo` | That does not answer it yet. Your explanation stays complete; try the question once more. | 还没答到点上。前面的要点都讲到了，这一问再想想。 |
| `stateAsk` | Where are you with this card? | 这张卡片学到哪一步了？ |
| `stateKept` | State unchanged | 状态不变 |
| `sourceN` | Source {n}: {s} | 出处 {n}：{s} |
| `prev` | Previous | 上一张 |
| `prevP` | Previous page | 上一页 |
| `nextP` | Next page | 下一页 |
| `cardsOf` | Card {i} of {n} | 第 {i} 张，共 {n} 张 |
| `pageOf` | Page {i} | 第 {i} 页 |
| `noPage` | The demo has no text for page {n}. | 演示里没有第 {n} 页的文字。 |
| `ask` | Ask | 提问 |
| `confused` | Don’t get it | 没看懂 |
| `make` | Make card | 做成卡片 |
| `mark` | Mark | 标记 |
| `made` | Card made. It is asked today. | 已做成卡片，今天会问你。 |
| `madeNext` | Card made. It comes up tomorrow. | 已做成卡片，明天来问你。 |
| `madeLater` | Card made. At most {n} new cards come up in a day, so it waits its turn. | 已做成卡片。每天最多 {n} 张新卡片，这张往后排。 |
| `explained` | explained the passage you selected | 解释了你选中的这一段 |
| `loading` | Reading your passage | 正在读这一段 |
| `offline` | No connection | 没有网络 |
| `offlineText` | Asking needs the network. Your selection is kept. | 提问需要联网。你选中的内容还在。 |
| `retry` | Try again | 重试 |
| `edit` | Correct it | 我来改 |
| `save` | Save | 保存 |
| `text` | Text and paper | 文字和纸张 |
| `size` | Size | 字号 |
| `font` | Font | 字体 |
| `serif` | Serif | 宋体 |
| `sans` | Sans | 黑体 |
| `kai` | Kai | 楷体 |
| `paper` | Paper | 纸色 |
| `plain` | Plain | 素白 |
| `warm` | Warm | 暖黄 |
| `green` | Green | 浅绿 |
| `night` | Night | 夜间 |
| `smaller` | Smaller | 小一号 |
| `larger` | Larger | 大一号 |
| `notes` | Notes | 笔记 |
| `aiTransEdited` | AI translation, edited by you | AI 翻译，你已修改 |
| `trans` | Translation | 译文 |
| `on` | Shown | 显示 |
| `off` | Hidden | 隐藏 |
| `aiTrans` | AI translation | AI 翻译 |
| `noCourse` | No course | 没有课程 |
| `gone` | The passage was deleted | 原文已删除 |
| `paraOf` | {s}, paragraph {n} | {s}，第 {n} 段 |
| `practiceEarly` | Its check is not due yet, so this counts as practice. | 还没到自测的日子，这次只算练习。 |
| `selfCompare` | Compare it with your source | 和原文对一对 |
| `selfWhy` | This card has no key points, so you judge it yourself. | 这张卡片没有要点，由你自己判断。 |
| `selfYes` | Explained clearly | 讲清楚了 |
| `selfNo` | Not clear yet | 还没讲清 |
| `byYou` | Judged by you | 你自己判断 |
| `nothing` | The passage is gone, so there is nothing to compare with. | 原文已经删除，没有可对照的内容。 |
| `readTip` | Tap a paragraph, or select a few words, to ask about it or make a card. | 点一段，或选中几个字，就能提问或做成卡片。 |
| `tellIt` | Explain in your own words: “{s}” | 用自己的话讲讲：“{s}” |
| `endCards` | {n} card comes from this source. / {n} cards come from this source. | 这份资料做成了 {n} 张卡片。 |
| `endDue` | Review the {n} due today / Review the {n} due today | 复习今天要问的 {n} 张 |
| `endNone` | Tap a passage you want to remember and make it a card. It is asked again after some days. | 想记住哪一段，就点它做成卡片，过几天会再来问你。 |
| `fromHere` | {n} card from this passage / {n} cards from this passage | 这一段做成了 {n} 张卡片 |

### Progress, course, settings, account (`js/page-me.js`)

| key | English | 中文 |
|---|---|---|
| `me` | Settings | 设置 |
| `emptyStart` | Nothing here yet | 这里还是空的 |
| `emptyAdd` | Add your first source | 添加第一份资料 |
| `allFree` | Nothing to review today | 今天没有要复习的 |
| `all17` | All {n} | 全部 {n} 篇 |
| `full` | This browser has no room left, so the change was not kept. | 浏览器没有空间了，这次改动没有存下来。 |
| `dayIs` | It is now {d} | 现在是{d} |
| `queued` | {n} question you asked offline is ready under Ask / {n} questions you asked offline are ready under Ask | 断网时问的 {n} 个问题有结果了，在“提问”里 |
| `progress` | Progress | 学习进度 |
| `cardsN` | {n} card / {n} cards | {n} 张卡片 |
| `ahead` | The next four weeks | 接下来四周 |
| `dayN` | {n} card comes back / {n} cards come back | {n} 张要复习 |
| `day0` | Nothing comes back | 没有要复习的 |
| `dayPick` | Choose a day | 选一天 |
| `week` | Moved this week | 这一周的变化 |
| `weekNone` | No card has moved in the last seven days. | 最近七天没有卡片变化。 |
| `byState` | Where each course stands | 每门课学到哪了 |
| `stuck` | Missed again and again | 老是答不上 |
| `stuckN` | Missed on {n} days | {n} 天没答上 |
| `showCards` | Show these cards | 看这些卡片 |
| `editCourse` | Edit course | 修改课程 |
| `newCourse` | New course | 新建课程 |
| `cName` | Name | 名称 |
| `cShort` | Letter or short name | 简称 |
| `cCode` | Course code | 课程代码 |
| `cExam` | Exam | 考试 |
| `cNoExam` | No date | 没有日期 |
| `cDays` | Days until the exam | 离考试的天数 |
| `cDate` | Exam date | 考试日期 |
| `cNever` | Never send this course to a model | 这门课的内容不发给模型 |
| `cSend` | Passages can be sent when you ask | 提问时可以发送原文 |
| `cDelete` | Delete course | 删除课程 |
| `cFull` | It still has {s} sources, {c} cards and {n} notes, so it cannot be deleted. | 里面还有 {s} 份资料、{c} 张卡片、{n} 条笔记，不能删除。 |
| `cDeleted` | {c} deleted | 已删除{c} |
| `cNeed` | Enter a name first. | 先填写名称。 |
| `cSaved` | Course saved | 课程已保存 |
| `guest` | Guest | 访客 |
| `guestSub` | Kept on this device, without an account | 内容存在这台设备上，没有账号 |
| `signedIn` | Signed in on this device | 已在这台设备登录 |
| `look` | Look | 外观 |
| `bright` | Brightness | 明暗 |
| `language` | Language | 语言 |
| `light` | Light | 浅色 |
| `dark` | Dark | 深色 |
| `motion` | Motion | 动效 |
| `motionFull` | Full | 完整 |
| `motionLess` | Reduced | 减少 |
| `colours` | Course colours | 课程颜色 |
| `pTiles` | Tiles | 拼格 |
| `pSignal` | Signal | 信号 |
| `pGarden` | Garden | 花圃 |
| `pMineral` | Mineral | 矿石 |
| `auto` | Device | 系统 |
| `goOn` | Go on from the tablet | 接着平板上的读 |
| `goOnSub` | {s}, page {n} | {s}，第 {n} 页 |
| `ai` | AI and privacy | AI 与隐私 |
| `provider` | Model provider | 模型服务 |
| `providerNone` | Not set up. This demo shows prepared answers. | 还没设置。演示显示的是准备好的回答。 |
| `sends` | What is sent | 会发送什么 |
| `sendsText` | Only the passages a request needs. Files stay on this device. | 只发送这次需要的段落。文件留在这台设备上。 |
| `data` | Your data | 你的数据 |
| `exportLog` | Export learning records | 导出学习记录 |
| `exportSub` | Answers, help and state changes as a file | 回答、提示和状态变化，存成一个文件 |
| `reset` | Start the sample again | 重新开始示例 |
| `resetSub` | Everything you added or changed is cleared | 你添加和改动的内容都会清除 |
| `own` | Start with my own material | 用我自己的资料开始 |
| `ownSub` | The sample courses are removed | 示例课程会移走 |
| `sure` | This cannot be undone. | 这一步不能撤销。 |
| `doIt` | Clear and start | 清除并开始 |
| `cancel` | Cancel | 取消 |
| `demo` | For the demonstration | 演示用 |
| `tomorrow` | Go to the next day | 跳到明天 |
| `skip5` | Move the clock on by 5 minutes | 计时快进 5 分钟 |
| `skip5Sub` | So that a session ends without waiting | 不用真的等到一段结束 |
| `tomorrowSub` | Checks come due as they would in real use | 自测会像真实使用那样到期 |
| `account` | Account | 账号 |
| `signUp` | Create account | 注册 |
| `signIn` | Sign in | 登录 |
| `signOut` | Sign out | 退出登录 |
| `name` | Name | 名字 |
| `email` | Email | 邮箱 |
| `password` | Password | 密码 |
| `pwNote` | At least 8 characters. Do not use one you use elsewhere. | 至少 8 个字符。不要用你在别处用的密码。 |
| `accNote` | A demonstration account: it exists on this device only and does not sync. | 演示账号：只在这台设备上，不会同步。 |
| `take` | Take along what I did as a guest | 把访客期间的内容带过去 |
| `wait` | One moment… | 请稍等…… |
| `noKeep` | Nothing is kept in this window, so there are no accounts here. | 这个窗口不保存内容，所以没有账号。 |
| `pName` | Name of the service | 服务名称 |
| `pUrl` | Base URL | 接口地址 |
| `pKey` | API key | API 密钥 |
| `pKeyNote` | Used only while this page is open. It is never saved or exported. | 只在这一页打开时有效，不保存，也不会导出。 |
| `pFast` | Fast model | 快速模型 |
| `pStrong` | Strong model, optional | 高质量模型（选填） |
| `pTest` | Test connection | 测试连接 |
| `pTested` | The sample connects to nothing. In the app this lists the models of the service. | 演示不连接任何服务。在应用里，这里会列出该服务的模型。 |
| `pUrlBad` | Enter an address that begins with https:// | 请填写以 https:// 开头的地址。 |
| `pSaved` | Provider saved, without the key | 已保存，不含密钥 |

### Adding, details, editing (`js/page-make.js`)

| key | English | 中文 |
|---|---|---|
| `addTitle` | Add | 添加 |
| `addWhat` | material | 资料 |
| `pickFile` | Choose a file | 选择文件 |
| `pickSub` | Word, PowerPoint, text or Markdown | Word、PowerPoint、纯文本或 Markdown |
| `pickPhoto` | Take a photo | 拍一页 |
| `pickPhotoSub` | Text on paper or on the board | 纸上或黑板上的文字 |
| `paste` | Paste text | 粘贴文字 |
| `pasteSub` | An empty line ends a paragraph | 空一行就是新的一段 |
| `sample` | Try the example file | 用示例文件试试 |
| `pdfNo` | This demo cannot read a PDF of your own, because it loads nothing from the network. Use the example file, or paste the text. | 演示不从网络加载任何东西，所以读不了你自己的 PDF。请用示例文件，或者粘贴文字。 |
| `reading` | Reading | 正在读取 |
| `ofN` | of {n} pages | / {n} 页 |
| `stop` | Stop | 停止 |
| `goodToKnow` | Everything is read on this device. | 所有内容都在这台设备上读取。 |
| `checkIt` | Check before adding | 添加前看一下 |
| `title` | Title | 标题 |
| `into` | Course | 课程 |
| `found` | Text to add | 要添加的文字 |
| `parasPages` | {p} paragraphs on {n} pages | {n} 页，共 {p} 段 |
| `termsFound` | proposed terms for the glossary | 建议加入术语表的词 |
| `needCourse` | Choose a course first. | 先选一门课程。 |
| `needText` | Paste some text first. | 先粘贴一些文字。 |
| `dup` | You already have this text, in “{s}”. | 资料库里已经有这份内容：《{s}》。 |
| `openIt` | Open it | 打开它 |
| `asVersion` | As a new version of “{s}” | 作为《{s}》的新版本 |
| `asNew` | As a source of its own | 作为单独的一份 |
| `same` | A source with this title is there already. | 已经有同名的资料。 |
| `added` | Added | 已添加 |
| `cardsProp` | proposed cards from your new source | 根据新资料建议的卡片 |
| `keptS` | Kept | 已留下 |
| `readNow` | Start reading | 开始读 |
| `pickP` | Which of these do you want to remember? | 想记住哪几段？ |
| `pickN` | A passage you choose becomes a card. You explain it in your own words and compare it with the text. | 选中的段落会变成卡片：先用自己的话讲一遍，再和原文对照。 |
| `reviewN` | Review {n} card / Review {n} cards | 去复习这 {n} 张 |
| `aboutCard` | About this card | 这张卡片的详情 |
| `aboutSource` | About this source | 这份资料的详情 |
| `source1` | Source | 资料 |
| `card1` | Card | 卡片 |
| `term1` | Term | 术语 |
| `note1` | Note | 笔记 |
| `article1` | Article | 文章 |
| `text1` | Text | 文字 |
| `untitled` | Untitled | 未命名 |
| `noTerms` | No terms in this course yet. Select a word while reading to add one. | 这门课还没有术语。阅读时选中一个词就能加。 |
| `noFiles` | No sources in this course yet. | 这门课还没有资料。 |
| `noText` | There is no text in this source yet. | 这份资料里还没有文字。 |
| `stateOff` | Show all states | 显示全部状态 |
| `read` | Read | 去读 |
| `edit1` | Edit | 修改 |
| `del` | Delete | 删除 |
| `deleted` | Deleted | 已删除 |
| `contents` | Contents | 目录 |
| `moveTo` | Move to another course | 移到别的课程 |
| `links` | Connected | 有联系的内容 |
| `linkIn` | links here | 链接到这里 |
| `linkOut` | linked from here | 这里链接出去 |
| `mention` | mentions it | 提到了它 |
| `linkIt` | Make it a link | 变成链接 |
| `linked` | Linked | 已链接 |
| `noLinks` | Nothing is connected to it yet. | 还没有和它有联系的内容。 |
| `hiddenLinks` | Shown after today’s check, because they could give the answer away. | 今天自测之后再显示，免得透露答案。 |
| `history` | What happened to it | 经过 |
| `myNote` | My note | 我的备注 |
| `proposed` | proposed this card | 建议了这张卡片 |
| `byMe` | Written by you | 你写的 |
| `quizMe` | Practice question | 练习题 |
| `answerIt` | Answer it | 去作答 |
| `lock` | Always translate it this way | 翻译时固定用这个译法 |
| `locked` | Used in every later translation | 以后的翻译都用它 |
| `unlocked` | A suggestion only | 只作参考 |
| `example` | In your material | 原文例句 |
| `newVer` | There is a new version | 有新版本 |
| `verSub` | {n} passage changed, {c} of your cards stand on it / {n} passages changed, {c} of your cards stand on them | {n} 处改动，涉及你的 {c} 张卡片 |
| `before` | Before | 原来 |
| `after` | Now | 现在 |
| `useVer` | Use the new version | 换成新版本 |
| `keepVer` | Keep the old one | 保留旧的 |
| `verDone` | Changed. Your marks and notes stayed. | 已换成新版本，标记和笔记都还在。 |
| `flagged` | Its source has changed. Check that the card is still right. | 它的出处改过了，看看卡片还对不对。 |
| `flagOk` | Still right | 还是对的 |
| `question` | Question | 问题 |
| `qNote` | If you rewrite the question, its key points no longer fit and you judge your answers yourself. | 改写问题以后，原来的要点就不再适用，由你自己判断答得怎样。 |
| `noteOpt` | Note, optional | 备注（选填） |
| `termF` | Term | 术语 |
| `transF` | Translation | 译法 |
| `defF` | Definition, optional | 解释（选填） |
| `text2` | Text | 正文 |
| `linkTip` | Type [[ to link to something in your library. | 输入 [[ 可以链接到资料库里的内容。 |
| `saved` | Saved | 已保存 |
| `needOne` | Write something first. | 先写点内容。 |
| `newNote` | New note | 写笔记 |
| `newTerm` | New term | 添加术语 |
| `editIt` | Edit | 修改 |
| `renameS` | Title | 标题 |
| `orphan` | “{n}” leads nowhere yet | “{n}”还没有对应的内容 |
| `onPassage` | On {s} | 写在{s} |

### Reading tools and practice (`js/page-read.js`)

| key | English | 中文 |
|---|---|---|
| `moreActs` | More | 更多 |
| `noAi` | This demo has no prepared explanation for this passage. | 演示没有为这一段准备解释。 |
| `ownTrans` | Your translation | 你的译文 |
| `markAs` | Mark as | 标记为 |
| `unmark` | Remove the mark | 去掉标记 |
| `hy` | Exam | 考试重点 |
| `hg` | Definition | 定义 |
| `hb` | Example | 例子 |
| `hp` | Ask in class | 上课问 |
| `withIt` | What do you want to do with it? | 你想拿这一段做什么？ |
| `breakdown` | Break down the sentence | 拆开这个句子 |
| `breakSaid` | took one sentence of the passage apart | 拆开了这一段里的一个句子 |
| `fix` | Correct the translation | 改译文 |
| `writeT` | Write a translation | 写译文 |
| `addTerm` | Add to the glossary | 加入术语表 |
| `writeNote` | Write a note | 写笔记 |
| `related` | Related passages | 相关的段落 |
| `relatedNone` | Nothing else in your library is about this. | 资料库里没有别的内容讲到这里。 |
| `calc` | Calculate with these numbers | 用这些数算一算 |
| `figure` | Read the figure | 读这张图 |
| `steps` | Check my working | 检查我的推导 |
| `express` | Say it in English | 用英文转述 |
| `expressZh` | Say it in Chinese | 用中文转述 |
| `means` | Here it means | 这里的意思是 |
| `transSaved` | Your translation is used from now on. | 以后都用你改的译文。 |
| `quiz` | Practice question | 练习题 |
| `mc` | Multiple choice | 选择题 |
| `short` | Short answer | 简答题 |
| `apply` | A new case | 换个情境 |
| `made1` | wrote this question from | 出了这道题，依据 |
| `right` | That is right | 答对了 |
| `wrong` | Not this one | 不是这个 |
| `notYet` | Not quite | 还差一点 |
| `bad` | There is something wrong with this question | 这道题有问题 |
| `badDone` | Put aside. It will not be asked again. | 已收起，不会再问。 |
| `nextQ` | Next question | 下一题 |
| `quizEnd` | That was the last question | 题目都做完了 |
| `practiceOnly` | Practice never proves that you know a card. | 练习题不能证明你掌握了一张卡片。 |
| `noQuiz` | There are no practice questions here. | 这里没有练习题。 |
| `calcT` | Elasticity | 弹性 |
| `calcS` | by the midpoint method | 用中点法算 |
| `byApp` | The numbers were read from your passage. The app does the arithmetic. | 数字读自你的资料，计算由应用完成。 |
| `elastic` | elastic | 富有弹性 |
| `inelastic` | inelastic | 缺乏弹性 |
| `unit` | unit elastic | 单位弹性 |
| `samePrice` | The two prices are the same, so there is nothing to divide by. | 两个价格相同，没有可以除的变动。 |
| `saveCard` | Save as a card | 存成卡片 |
| `eachStep` | Step by step | 每一步 |
| `figT` | Demand | 需求 |
| `figS` | along a straight line | 沿一条直线 |
| `figSaid` | read this figure | 读了这张图 |
| `verify` | Read from an image. Check the numbers. | 从图片里读出的数，请核对。 |
| `verified` | You checked these numbers | 这些数你核对过了 |
| `allRight` | They are right | 都对 |
| `price` | Price | 价格 |
| `qty` | Quantity | 数量 |
| `revenue` | Revenue | 收益 |
| `asChart` | Draw a chart | 画成图 |
| `axes` | Axes | 坐标轴 |
| `axesText` | Price upwards, quantity to the right. | 纵轴是价格，横轴是数量。 |
| `finding` | What it shows | 图说明了什么 |
| `chart` | Chart | 图表 |
| `chartSaid` | proposed the type and the labels | 建议了图的类型和标签 |
| `bars` | Bars | 柱形 |
| `line` | Line | 折线 |
| `table` | Table | 表格 |
| `chartTitle` | Title | 标题 |
| `revAt` | Total revenue at each price | 每个价格下的总收益 |
| `stepsT` | Working | 推导 |
| `stepsS` | one line, one step | 一行写一步 |
| `hand` | Write by hand | 手写 |
| `eraseAll` | Clear | 清空 |
| `readHand` | Read my handwriting | 识别手写 |
| `handNo` | The sample cannot read handwriting. It has put in an example instead. | 演示不识别手写，这里换成了一个例子。 |
| `useEx` | Use an example | 用一个例子 |
| `checkStep` | Check step {n} | 检查第 {n} 步 |
| `addLine` | Add a line | 加一行 |
| `stepOk` | This step follows | 这一步成立 |
| `stepNo` | This step does not follow | 这一步不成立 |
| `sumOk` | The arithmetic is right. The sample cannot judge the rest of your own steps. | 算术没错。你自己写的步骤，演示只能核对算术。 |
| `sumNo` | The arithmetic is not right: the left side gives {v}. | 算术不对：左边算出来是 {v}。 |
| `sumNone` | There is no calculation in this line to check. | 这一行没有可以核对的算式。 |
| `showFix` | Show how to correct it | 看怎么改 |
| `stepN` | Step {n} | 第 {n} 步 |
| `exT` | In your own words | 用自己的话说 |
| `exS` | in English | 用英文 |
| `exSz` | in Chinese | 用中文 |
| `exAsk` | Say what this passage says. Do not look at it while you write. | 说说这一段讲了什么。写的时候先别看原文。 |
| `hidePass` | Hide the passage | 收起原文 |
| `showPass` | Show the passage | 看原文 |
| `byCode` | Checked on this device against your glossary | 在这台设备上对照你的术语表检查 |
| `termUsed` | Term used | 用到的术语 |
| `termMissed` | Term not used | 没用到的术语 |
| `copied` | Copied from the source: “{x}” | 和原文一样的一段：“{x}” |
| `copiedNo` | No long phrase copied | 没有照抄长句 |
| `longS` | One sentence has {n} words. Try two. | 有一句 {n} 个词，试着分成两句。 |
| `longNo` | Every sentence is easy to follow | 每句话长度合适 |
| `saveNote` | Save as a note | 存成笔记 |
| `speak` | Say it out loud | 口述 |
| `listening` | Listening | 正在听 |
| `speakDemo` | For the demonstration an example answer is put in. Nothing is recorded. | 这是演示：会填入一段示例回答，不会录音。 |
| `useIt` | Use this text | 用这段文字 |
| `fromVoice` | Written down from speech. Check it before you submit. | 由语音转成文字，提交前请核对。 |
| `noVoice` | There is no example answer for this card. Type your answer. | 这张卡片没有示例回答，请打字。 |
| `cam` | Camera | 拍照 |
| `camPage` | A page | 书页 |
| `camProb` | A problem | 题目 |
| `snap` | Take the picture | 拍下 |
| `camAgain` | Again | 重拍 |
| `camFound` | Text in the picture | 图里的文字 |
| `camCheck` | Read from an image. Correct what is wrong before you go on. | 从图片里识别的，有错先改好再继续。 |
| `camDoubt` | Unsure about “{x}” | “{x}”不确定 |
| `toLib` | Add to the library | 加入资料库 |
| `solve` | Find what helps with it | 找能帮上忙的内容 |
| `camDemo` | An example page. The demo does not open your camera. | 这是示例画面，演示不会打开你的相机。 |
| `pasteHere` | Paste paragraphs you need from the original | 把你需要的段落从原文粘贴过来 |
| `pasteAdd` | Add these paragraphs | 添加这些段落 |
| `delPara` | Delete paragraph | 删除这一段 |
| `paraDel` | Paragraph deleted, with the translation you wrote for it | 已删除这一段和你写的译文 |

### Ask, compare, problem, daily reading (`js/page-find.js`)

| key | English | 中文 |
|---|---|---|
| `thinking` | Looking through your sources | 正在翻你的资料 |
| `answered` | answered from | 根据这些段落回答 |
| `noAns` | The demo has no prepared answer. These passages have the words of your question. | 演示没有为这个问题准备回答。下面几段和你的问题用词相近。 |
| `neverA` | This course is never sent to a model, so there is no AI answer. | 这门课设为不发送给模型，所以没有 AI 回答。 |
| `offA` | You are offline. Your question waits here and is answered when you are connected. | 现在没有网络。问题先记着，连上后再回答。 |
| `noHit` | Nothing in your sources has these words. | 你的资料里没有讲到这个。 |
| `passagesH` | In your sources | 资料里的段落 |
| `cardsH` | Your cards | 你的卡片 |
| `termsH` | Terms in it | 里面的术语 |
| `toCard` | Make it a card | 做成卡片 |
| `toNote` | Keep as a note | 存成笔记 |
| `isCard` | You have a card with this question | 你已经有一张这样的卡片 |
| `compare` | Compare | 对比 |
| `problem` | Problem | 难题 |
| `cmpT` | Compare | 对比 |
| `cmpS` | two sources | 两份资料 |
| `first` | First | 第一份 |
| `second` | Second | 第二份 |
| `sameH` | Both say | 都讲到 |
| `diffH` | They differ | 说法不同 |
| `oneH` | Only in one | 只有一份讲到 |
| `cmpAi` | compared these passages | 对比了这些段落 |
| `cmpCode` | There is no prepared comparison for this pair. This is what the app finds by the terms in your glossary. | 这两份没有现成的对比。下面是应用按你的术语表找出来的。 |
| `cmpNone` | They share no term from your glossary. | 它们没有共同的术语。 |
| `onlyIn` | Only in {s} | 只在《{s}》里 |
| `pickTwo` | Choose two sources. | 选两份资料。 |
| `probOwn` | From your problem sets | 你习题里的题 |
| `probT` | A problem | 一道题 |
| `probS` | you cannot solve | 不会做 |
| `probF` | Type or paste the problem | 输入或粘贴题目 |
| `probN` | It is not solved here. You see what in your sources helps with it. | 这里不替你解题，只找出资料里能帮上忙的内容。 |
| `shoot` | Take a photo of it | 拍下题目 |
| `work1` | Work it out step by step | 一步一步写出来 |
| `calcIt` | Calculate | 算一算 |
| `dailyT` | Daily reading | 每日阅读 |
| `dailyS` | {n} articles | {n} 篇文章 |
| `secAll` | All | 全部 |
| `press` | World news | 国际新闻 |
| `academic` | Academic | 学术资料 |
| `news` | Research news | 科研新闻 |
| `savedA` | Saved | 已收藏 |
| `savedNo` | No saved articles yet. Save one on its page. | 还没有收藏。在文章页里可以收藏。 |
| `how` | The nearer an article is to your courses, the higher it stands. What you like or save counts from tomorrow on. | 离你的课程越近，排得越靠前。喜欢和收藏的从明天起也会影响顺序。 |
| `because` | Because you are taking {c} | 因为你在学{c} |
| `words1` | Words of the course in it: {w} | 文中有这门课的词：{w} |
| `like` | Like | 喜欢 |
| `save1` | Save | 收藏 |
| `toLibA` | Add to the library | 加入资料库 |
| `inLib` | Open in the library | 在资料库里打开 |
| `forCourse` | For which course? | 放进哪门课？ |
| `addWhatA` | Title, our summary and the link are added. The article itself is not copied; paste the paragraphs you need. | 会加入标题、我们写的摘要和链接，不复制文章本身。需要的段落可以自己粘贴。 |
| `artAdded` | Added to {c} | 已加入{c} |

### Graph (`js/page-graph.js`)

| key | English | 中文 |
|---|---|---|
| `graph` | Graph | 图谱 |
| `graphS` | how it connects | 看看怎么连着 |
| `asList` | As a list | 看列表 |
| `asMap` | As a picture | 看图 |
| `fitAll` | Show all | 全部显示 |
| `zin` | Zoom in | 放大 |
| `zout` | Zoom out | 缩小 |
| `tidy` | Undo moves | 还原位置 |
| `openT` | Open | 打开 |
| `nCon` | {n} connection / {n} connections | {n} 处相连 |
| `gHint` | Touch a point to see what it is connected to. Pull one, and the others follow. | 点一个点，看它和什么相连。拖动一个点，相连的会跟着走。 |
| `gMost` | Most connected | 连得最多的 |
| `gName` | Graph. Arrow keys go from point to point, Enter chooses one, plus and minus zoom. The list has the same content. | 图谱。方向键移动，回车选中，加减号缩放。列表里是同样的内容。 |
| `gAll` | All | 全部 |
| `gCourse` | Course to show | 显示哪门课 |
| `gWas` | {n} reviewed / {n} reviewed | 复习过 {n} 张 |
| `gTodo` | {n} not yet / {n} not yet | 还没复习 {n} 张 |
| `was1` | Reviewed | 复习过 |
| `todo1` | Not reviewed yet | 还没复习 |
| `gTodoH` | Not reviewed yet | 还没复习的 |
| `gSet` | Settings of the graph | 图谱设置 |
| `gShow` | What is shown | 显示什么 |
| `gFind` | Name contains | 名字里有 |
| `kindsG` | Kinds to show | 显示哪些内容 |
| `gAlone` | Unconnected points | 没有连线的点 |
| `gLook` | How it looks | 看起来 |
| `gArrows` | Arrows | 箭头 |
| `gNames` | Names | 名字多少 |
| `gSize` | Size of points | 点的大小 |
| `gLine` | Thickness of lines | 线的粗细 |
| `gForce` | Forces | 力 |
| `gCenter` | Towards the middle | 向中间靠 |
| `gRepel` | Away from each other | 互相推开 |
| `gPull` | Pull of a line | 连线的拉力 |
| `gDist` | Length of a line | 连线的长度 |
| `gPlay` | Play how it grew | 播放生长过程 |
| `gReset` | Set back | 恢复默认 |
| `gDepth` | How far around it | 看多远 |
| `gNear` | {n} step / {n} steps | {n} 步 |
| `gNothing` | Nothing matches these filters. | 没有符合条件的内容。 |

### Projects (`js/page-team.js`)

| key | English | 中文 |
|---|---|---|
| `projN` | {n} project / {n} projects | {n} 个项目 |
| `newProj` | New project | 新建项目 |
| `pName1` | Name | 名称 |
| `pMade` | Project created. Send the project file to the others. | 项目已建好，把项目文件发给组员吧。 |
| `waitYou` | for you | 等你 |
| `openQs` | open | 待解决 |
| `noProj` | No projects yet. | 还没有项目。 |
| `tTasks` | Tasks | 任务 |
| `tDraft` | Draft | 草稿 |
| `tBoard` | Board | 看板 |
| `tAct` | Activity | 动态 |
| `tPeople` | Members | 成员 |
| `by` | with {n} | 由{n}负责 |
| `due1` | Due {d} | {d}截止 |
| `late` | Past its date | 已过期 |
| `goesOn` | Its cards go on in your own review | 这些卡片会继续在你的复习里出现 |
| `hand1` | Choose what to hand in | 选要提交的内容 |
| `hand2` | A card shares its text and sources, never your answers. | 提交卡片只分享内容和出处，不分享你的回答。 |
| `nHand` | Submit {n} item / Submit {n} items | 提交 {n} 项 |
| `toWhom` | Assign to | 指派给 |
| `needNote` | Write what has to change | 写明要改什么 |
| `sayIt` | Your comment | 你的留言 |
| `whatDo` | What to do, optional | 要做什么（选填） |
| `dueOpt` | Due date, optional | 截止日期（选填） |
| `checkD` | Check the draft | 核查草稿 |
| `checkSaid` | looked for passages behind each sentence. Your words were not changed. | 为每句话找了依据，没有改动你的文字。 |
| `allGood` | Every sentence has a source or is marked as your own. | 每句话都有依据，或已标为自己的观点。 |
| `needsN` | {n} sentence needs evidence / {n} sentences need evidence | {n} 句还缺依据 |
| `s_supported` | Supported | 有依据 |
| `s_partly` | Partly supported | 部分有依据 |
| `s_none` | No evidence | 没有依据 |
| `s_attached` | Source attached by you | 你附上了出处 |
| `s_own` | Your own argument | 自己的观点 |
| `addS` | Add a sentence | 加一句 |
| `addSec` | Add a section | 加一节 |
| `sec` | Section name | 小节名称 |
| `sentence` | Sentence | 句子 |
| `find1` | Find evidence | 找依据 |
| `ask1` | Make it an open question | 记成待解决问题 |
| `own1` | Mark as our own argument | 标为自己的观点 |
| `card2` | Make it a card | 做成卡片 |
| `edit2` | Edit the sentence | 改这句话 |
| `del2` | Delete the sentence | 删除这句话 |
| `judge1` | They share its words. Whether one supports it is for you to decide. | 这几段和它用词相近，能不能作依据由你判断。 |
| `attach` | Attach | 附上 |
| `detach` | Remove | 撤下 |
| `attached1` | Source attached | 已附上出处 |
| `noEv` | No passage in your sources has these words. | 资料里没有用词相近的段落。 |
| `qAdded` | Added to the board | 已加到看板 |
| `ownDone` | Marked as your own | 已标为自己的观点 |
| `addQ` | Add a question | 加一个问题 |
| `qText` | Question | 问题 |
| `talk` | Paste a discussion | 粘贴讨论记录 |
| `talkEx` | Use an example | 用一段示例 |
| `talkNote` | Every sentence with a question mark is offered. Names and times are left out. Nothing is added until you say so. | 会列出每个带问号的句子，去掉人名和时间。你点了才会加入。 |
| `talkF` | Discussion | 讨论记录 |
| `talkFound` | Questions in it | 里面的问题 |
| `talkHave` | On the board already | 看板上已有的 |
| `talkNone` | No new question in it. | 里面没有新的问题。 |
| `addIt` | Add | 加入 |
| `added1` | Added | 已加入 |
| `statusOf` | State | 状态 |
| `q_open` | Open | 待解决 |
| `q_checking` | Being checked | 核实中 |
| `q_resolved` | Resolved | 已解决 |
| `resolveW` | Attach evidence to resolve it | 附上依据就算解决 |
| `unres` | Attach a passage first. A question is resolved by evidence, not by a vote. | 先附上一段原文。问题靠依据解决，不靠投票。 |
| `acts` | What was done, day by day | 每天做了什么 |
| `actsNote` | Work handed in, tasks reviewed, new cards and card reviews. How a review went is never shown. | 计入提交、审核、新卡片和卡片复习。复习答得怎样不会显示。 |
| `dayOf` | {n}, {d} | {n}，{d} |
| `few` | none | 无 |
| `many` | 5 or more | 5 次以上 |
| `earlier` | Earlier | 更早 |
| `later` | Later | 更晚 |
| `latest1` | Latest | 最近 |
| `people` | {n} members | {n} 位成员 |
| `acting` | Acting as {n} | 现在的身份：{n} |
| `actAs` | For the demonstration: act as another member | 演示用：换一位成员来操作 |
| `outside` | A classmate outside | 组外的同学 |
| `who1` | Who can explain what | 谁能讲清什么 |
| `whoN` | Only members who chose to share it. It helps you know whom to ask; it is no score. | 只包含选择分享的成员。用来知道该问谁，不是打分。 |
| `share1` | Share what I can explain | 分享我能讲清的内容 |
| `shareOn` | Shared with the group. You can stop at any time. | 已分享给小组，随时可以停止。 |
| `shareOff` | Off. The group sees only that you have not shared it. | 未分享。小组只会看到你没有分享。 |
| `notShared` | Not shared | 未分享 |
| `file` | Project file | 项目文件 |
| `fileN` | There is no server: the group sends this file around, in a chat or by email. | 没有服务器：组员之间用聊天或邮件互传这个文件。 |
| `exFile` | Export the project file | 导出项目文件 |
| `exMd` | Export the draft as Markdown | 把草稿导出成 Markdown |
| `exPrint` | Print the draft | 打印草稿 |
| `exSrc` | Sources | 出处 |
| `exNone` | no evidence yet | 还没有依据 |
| `exMine` | own argument | 自己的观点 |
| `imFile` | Take in a file from a member | 导入组员发来的文件 |
| `imEx` | Open the example from {n} | 打开{n}发来的示例 |
| `imT` | Changes | 改动 |
| `imS` | from {n} | 来自{n} |
| `imAdd` | A new sentence | 新的一句 |
| `imEdit` | The same sentence, changed by both | 同一句，两边都改过 |
| `imDrop` | Suggests deleting | 建议删除 |
| `yoursV` | Here | 这里的 |
| `theirsV` | In the file | 文件里的 |
| `both` | Keep both | 两句都留 |
| `keepMine` | Keep mine | 留这里的 |
| `takeTheirs` | Take theirs | 用文件里的 |
| `accept` | Accept | 接受 |
| `decline` | Decline | 不接受 |
| `imDone` | Done. Nothing was replaced without asking. | 处理完了，没有任何内容被直接覆盖。 |
| `imBad` | This is not a project file of this app. | 这不是本应用的项目文件。 |
| `imSame` | There is nothing new in this file. | 这个文件里没有新内容。 |
| `section1` | In {s} | 在“{s}” |

### Focus (`js/page-focus.js`)

| key | English | 中文 |
|---|---|---|
| `fWork` | Pomodoro | 番茄钟 |
| `fAway` | Phone down | 放下手机 |
| `fToday` | {n} min today | 今天 {n} 分钟 |
| `fNone` | Not started today | 今天还没开始 |
| `fFree` | Any course | 不限课程 |
| `fWhich` | What is it for? | 学哪门课？ |
| `fRound` | Round {n} of {m} | 第 {n} 轮，共 {m} 轮 |
| `fStart` | Start | 开始 |
| `fPause` | Pause | 暂停 |
| `fGo` | Go on | 继续 |
| `fEnd` | End | 结束 |
| `fOpen` | Open the clock | 打开时钟 |
| `fPaused` | Paused | 已暂停 |
| `wWork` | Minutes of study | 学几分钟 |
| `wRest` | Minutes of rest | 休息几分钟 |
| `wAway` | Minutes without the phone | 放下几分钟 |
| `fSayWork` | Study {n} min, rest {m} min | 学 {n} 分钟，歇 {m} 分钟 |
| `fSayAway` | Phone down for {n} min | 放下 {n} 分钟 |
| `fMinute` | Minute {n} of {m} | 第 {n} 分钟，共 {m} 分钟 |
| `fDo` | Study with the clock on | 边计时，边学 |
| `fDoCards` | Review {n} card / Review {n} cards | 复习 {n} 张卡片 |
| `fDoRead` | Read on | 接着读 |
| `fTimed` | {n} min on the clock | 计时 {n} 分钟 |
| `fPick` | Choose something to read | 去资料库选一份资料 |
| `fTake` | Take one question with you | 放下手机前，带走一个问题 |
| `fTakeText` | Think it through without the screen. Afterwards, write it down here. | 不看屏幕，想想怎么讲。时间到了，再回来写。 |
| `fOther` | Another one | 换一个 |
| `fWeek` | Seven days | 这七天 |
| `fList` | Today’s sessions | 今天的记录 |
| `fWhole` | Finished | 完成 |
| `fPart` | Ended early | 提前结束 |
| `fPicks` | Picked up {n} time / Picked up {n} times | 拿起 {n} 次 |
| `fDel` | Delete this session | 删除这段记录 |
| `fDeleted` | Session deleted | 记录已删除 |
| `fRest` | Rest | 休息 |
| `fRestText` | Get up and look at something far away. | 起来走走，看看远处。 |
| `fAwayText` | Put the phone face down. The level falls as time passes; each time you pick it up leaves a line. | 把手机扣在桌上。时间过去，水位就降；每拿起一次，就留下一道线。 |
| `fShort` | Under a minute, so nothing was recorded | 不到一分钟，没有记下来 |
| `fDone` | {n} min | {n} 分钟 |
| `fRestDone` | Rest is over | 休息结束 |
| `fNextRest` | Rest {n} minute / Rest {n} minutes | 休息 {n} 分钟 |
| `fNextWork` | Start round {n} | 开始第 {n} 轮 |
| `fCards` | Cards waiting | 等着复习的卡片 |
| `fSaved` | Kept in today’s sessions | 已记进今天的记录 |
| `fNoRun` | No clock is running | 现在没有计时 |
| `fRhythm` | Rhythm | 节奏 |
| `fRestLen` | Rest | 休息 |
| `fLong` | Long rest | 长休息 |
| `fRounds` | Rounds before it | 几轮后长休息 |
| `fSound` | Sound at the end | 结束时响一声 |
| `fOn` | On | 开 |
| `fOff` | Off | 关 |
| `fShorter` | Less: {k} | 减少：{k} |
| `fLonger` | More: {k} | 增加：{k} |
| `fOver` | Time is up | 时间到了 |

### Conversation (`js/page-chat.js`)

| key | English | 中文 |
|---|---|---|
| `chHello` | What would you like to understand? | 想弄懂什么？ |
| `chNow` | Worth doing now | 现在值得做的 |
| `chTry` | Ask your sources | 问问资料 |
| `chSay` | What would you like to know? | 想问什么？ |
| `chScope` | {n} course / {n} courses | {n} 门课 |
| `chSend` | Send | 发送 |
| `chNew` | Start over | 重新开始 |
| `chNewDone` | Conversation cleared | 对话已清空 |
| `chReads` | What it can read | 它能看什么 |
| `chNever` | It never reads your account, your keys or what your group wrote. | 账号、密钥和小组写的内容，它从不读取。 |
| `chOpenC` | Can be read | 可以看 |
| `chShutC` | Never read | 不看 |
| `chDue` | {n} card is due / {n} cards are due | 有 {n} 张卡片要复习 |
| `chDue1` | Start with the first | 从第一张开始 |
| `chStuck` | One passage was missed on {n} days | 有一段原文，{n} 天都没答上 |
| `chStuck1` | Read it again | 再读一遍 |
| `chUnread` | {n} card was never reviewed / {n} cards were never reviewed | 有 {n} 张卡片还没复习过 |
| `chUnread1` | See them in the graph | 在图谱里看 |
| `chLost` | You marked a card as not understood | 有一张卡片你标了没看懂 |
| `chLost1` | Back to its passage | 回到原文 |
| `chHold` | This is a card that is asked today. Try it first; its hints open one at a time. | 这是今天要问你的卡片。先自己试试，提示会一级一级打开。 |
| `chOpenCard` | Open the card | 打开卡片 |
| `chFocus` | Set to {n} minutes. The clock starts when you press. | 定好 {n} 分钟，按下就开始计时。 |
| `chFocus1` | Start the clock | 开始计时 |
| `chRuns` | A clock is already running. | 时钟已经在走了。 |
| `chExam` | {c}: {n} days until the exam. | {c}：离考试 {n} 天。 |
| `chOpenDates` | Change the date | 修改日期 |
| `chExam0` | No course has an exam date yet. | 还没有课程填考试日期。 |
| `chToday` | {n} card for today, about {m} minutes. / {n} cards for today, about {m} minutes. | 今天 {n} 张卡片，大约 {m} 分钟。 |
| `chToday0` | Nothing is left for today. | 今天的都复习完了。 |
| `chWeak` | {n} card is not clear to you yet. / {n} cards are not clear to you yet. | 有 {n} 张卡片还没弄懂。 |
| `chWeak0` | No card is marked as not understood. | 没有标为没看懂的卡片。 |
| `chGraph` | The graph shows how your material is connected. | 图谱里能看到资料之间怎么连着。 |
| `chGraph1` | Open the graph | 打开图谱 |
| `chMine` | In your words | 你的说法 |

## Android app only

These rows live in `android/app/src/main/res/values*/strings.xml` and have no key in `i18n.js`. Each `soon_*` row goes when its screen is built.

| key | English | 中文 | notes |
|---|---|---|---|
| `soon_reader` | The reader is coming soon. | 阅读页面即将推出。 | Snackbar: a source, or Continue reading. |
| `soon_review` | Reviewing card after card is coming soon. | 逐张复习即将推出。 | Snackbar: Start review on a wide window, where the first card already shows. |
| `soon_search` | Search is coming soon. | 搜索即将推出。 | Snackbar. |
| `soon_capture` | Adding materials is coming soon. | 添加资料即将推出。 | Snackbar: Capture. |
| `soon_project` | Project pages are coming soon. | 项目页面即将推出。 | Snackbar: a project row. |
| `card_m0_note` | Coming soon: hints, practice, teach-back and checks without help. | 即将推出：提示、练习、讲解和闭卷自测。 | On a card. |
| `passage_expand` | Show the whole passage | 展开整段 | A cited passage on a card, two lines by default. |
| `passage_collapse` | Show less | 收起 |  |
| `pane_pick_card` | Select a card to see it here | 选择一张卡片，在这里查看 | The empty detail pane on wide windows. |
| `project_members` | `{n}` member / `{n}` members | `{n}` 名成员 | In the list of projects. The prototype shows the members on their own tab. |
| `action_work_through` | Work through with help | 借助提示弄懂 | On a card in Today. This row and the rows below go when the Android app gets the Broadsheet look. |
| `action_practise` | Practise | 练习 | On a card in Today. |
| `settings_app_colors` | App colors | 应用配色 |  |
| `settings_colors_neutral` | Neutral | 中性 |  |
| `settings_colors_neutral_desc` | The app’s own teal scheme | 应用自带的青绿色配色 |  |
| `settings_colors_device` | Follow device | 跟随设备 |  |
| `settings_colors_device_desc` | Colors from your wallpaper (Android 12 and later) | 取自壁纸的颜色（Android 12 及以上） |  |
| `settings_colors_note` | The reading page never takes device colors. | 阅读页面始终不使用设备配色。 |  |

## US English

Used instead of the English above when the language is English and the region is the United States. One row per key in the `US` map of `i18n.js`. The Chinese does not change with the region.

| key | English (Singapore) | English (US) |
|---|---|---|
| `state.practicing` | Practising | Practicing |
| `src.photos` | `{n}` photo, recognised text / `{n}` photos, recognised text | `{n}` photo, recognized text / `{n}` photos, recognized text |
| `why.attempt` | Practising since `{date}`: you made a first attempt. | Practicing since `{date}`: you made a first attempt. |
| `why.tbFailStill` | Not passed yet: some key points were missing. Still practising; see what to add. | Not passed yet: some key points were missing. Still practicing; see what to add. |
| `why.tbFailMoved` | Not passed yet: some key points were missing. Moved to practising; see what to add. | Not passed yet: some key points were missing. Moved to practicing; see what to add. |
| `why.checkFailed` | Back to practising: you missed `{missed}`. A short re-teach of that point can make it explained again. | Back to practicing: you missed `{missed}`. A short re-teach of that point can make it explained again. |
| `why.checkFailedAny` | Back to practising: some key points were missing. A short re-teach of them can make it explained again. | Back to practicing: some key points were missing. A short re-teach of them can make it explained again. |
| `why.tbFailSelf` | Practising: you judged your explanation not clear yet. | Practicing: you judged your explanation not clear yet. |
| `why.checkFailedSelf` | Back to practising: you judged that you could not explain it yet. | Back to practicing: you judged that you could not explain it yet. |
