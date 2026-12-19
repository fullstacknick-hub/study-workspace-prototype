# Microcopy: English and Simplified Chinese

This is the word list for the study app's interface (the "chrome"): labels, buttons, headings, states, messages and the help text around them. The prototype reads it from `prototype/js/i18n.js`. That file has one row per string, with the same keys, in the same order and under the same section headings as the tables below. Change both together.

Course content is not in this list and is never translated by the interface. That covers source passages and their translations, card questions, course and source titles, glossary terms, canned model output, project drafts, member names and anything the student types. All of it stays in `prototype/js/data.js` in the language it was written in. If a Chinese sentence quotes English content, the content is marked `lang="en"`, so it keeps Latin glyphs and an English voice in screen readers.

## Rules

These rules apply to every row. A row's notes record only the choices the rules do not settle.

### Wording (both languages)

1. **Sentence case in English.** Capitalize only the first word and proper names: "Check without help", "Lock term", "Run claim check". This includes headings, buttons, tabs and chips.
2. **Name a control by its action, and keep that name through the whole flow.** The button, the result and any later mention use the same words:
   - Lock term → Term locked / 锁定术语 → 术语已锁定
   - Unlock term / 取消锁定
   - I don’t get this → Confused / 没看懂 → 没看懂 (the state uses the action's words)
   - Start teach-back → Teach-back / 开始讲解 → 讲解
   - Check my answer → AI check / 批改我的回答 → AI 批改

   Never use two names for one thing. 资料 always means an imported source and 出处 always means a citation. 解释 and 解答 are always the model's help; 讲解 is always the student's own explanation.
3. **Progress text names the work, not a percentage of nothing.** Write "Translate page 114 of Chapter 5: Elasticity", not "Loading…", and 翻译《Chapter 5: Elasticity》第 114 页, not 加载中. A count names its noun: "4 cards to review" / 4 张卡片待复习.
4. **No persona, no praise, no exclamation marks.** The app does not say "Great job!", "I think…" or "Oops". Results state what happened and why, and what changed: 能讲清：要点全部讲到，没有矛盾，追问也已回答. Errors say what failed and what to do next.
5. **Say who did it.** Marks of authorship name the actor: 已由你修改 (Edited by you), 已由你设定 (Set by you), AI 翻译, AI 批改. Model output always carries a role label (research 03, AI-4).
6. **Second person, plain register.** Use 你, never 您: the app talks to one student, as Chinese study apps do. Use "you" in English. Use short, colloquial forms where the English is colloquial: 没看懂, not 不理解.

### Chinese typography

7. **A space between Chinese and Latin letters or digits:** 第 113 页, AI 翻译, ECON 1101 · 概念, 4 张卡片. There is no space next to full-width punctuation: “没看懂”。 The strings are written this way. Where a placeholder meets the text around it, `t()` adds the space at run time, because a value such as a title, a time or a count can start or end with either script. It never changes the inside of a value: quotes of the student's writing stay exactly as written.
8. **A count never splits from its noun.** In the table, the space after `{n}` is a no-break space at run time: 4 张卡片 does not wrap after the 4. English counts are pluralized by `t()`: a row with two English forms uses the first when n = 1.
9. **Dates:** English "16 Dec" (no-break space). Chinese 12月16日: no spaces inside, joined so it never wraps. It takes a space after a Chinese character before it (下次复习在 12月16日), but none after it, because it ends in 日 (12月16日在平板上读到这里). Times: "16 Dec, 22:40" and 12月16日 22:40.
10. **Full-width punctuation in Chinese sentences:** ，。：；？（）. Half-width punctuation is used only inside Latin text, numbers and code. Quotes are “” (and ‘’ inside them), never 「」, because they are the mainland norm.
11. **Source titles take 《》 in a Chinese sentence:** 翻译《Chapter 5: Elasticity》第 114 页. They are not used in a list row or a top bar, where the title stands alone, or in an anchor label such as "Chapter 5: Elasticity，第 113 页".
12. **Ellipsis.** Use …… (two characters) in Chinese prose and in placeholders that invite a sentence (我不明白为什么……). Use … (one character) only on a label that opens a further choice (附加到…), matching the English. English always uses the single character "…".
13. **No full stop on short labels:** buttons, chips, tabs, headings and field labels. Sentences in help text and messages end with 。 in Chinese and "." in English.
14. **Separator.** " · " between items in a meta line, in both languages (no-break space before it): 练习中 · 练习 · ECON 1101.
15. **Fonts.** The Chinese UI uses "Noto Sans SC", "Microsoft YaHei" and the system sans, with no extra letter spacing. It applies to the interface only. The reading surface, project drafts and font-test passages keep their own reading fonts. English content inside the Chinese UI keeps the Latin stack.

### Keeping the list honest

- **Questionnaire items are drafts.** Rows in the student test section that translate the VisAWI-S, its instructions, anchors and the difficulty item are **unvalidated drafts**. They need forward and back-translation by two independent translators, and reconciliation, before any study uses the Chinese version. Until then, run the questionnaire in English or report the Chinese results as exploratory.
- **What stays English.** Leave these in English and keep them out of this list:
  - the prototype's harness bar;
  - the moderator's text in the student test panel;
  - the font names;
  - the API style names (Chat, Responses, Anthropic);
  - the model name;
  - the stored history reasons in English, which are kept for logs; the interface shows the translated `why.*` rows instead.
- **Placeholders** are written `{name}`. Never translate a placeholder name. Never build a sentence by joining two rows: give the whole sentence its own row, because word order differs.
- **Blank notes.** A blank note means a direct rendering with no alternative worth recording. The section heading says where the row is used.
- **Motion keys never carry text.** Elements are keyed by ids, so switching language does not re-run entrance animations.

## Core terms at a glance

| English | 中文 | Why |
|---|---|---|
| New · Confused · Practising · Explained · Retained | 未开始 · 没看懂 · 练习中 · 能讲清 · 已掌握 | The five mastery states. Each is a short status the student can read at a glance. 没看懂 reuses the action that sets it. 能讲清 says what was shown, which is that the student can explain it. |
| Check due · Source changed · Set by you | 待自测 · 资料有更新 · 已由你设定 | Flags, never states. |
| Hint · Pointer · One step · Full explanation | 提示 · 定位原文 · 只讲一步 · 完整解答 | The help ladder, from least to most help. 定位原文 says it points into the student's own sources. 只讲一步 avoids 下一步 (Next). |
| I don’t get this · I still don’t get this | 没看懂 · 还是没看懂 | The selection action and the universal exit. |
| Check without help | 闭卷自测 (自测 in running text) | 闭卷 (closed book) is the exam word every student knows. |
| Teach-back | 讲解 (screen title 讲给同学听) | Always the student's act. The model's help is 解释 or 解答. |
| AI translation · Edited by you · Show AI original | AI 翻译 · 已由你修改 · 查看 AI 原译 | Role label and authorship (research 03, AI-4 and AI-5). |
| Library · Today · Projects · Capture | 资料库 · 今天 · 项目 · 添加 | Navigation. 资料 is an imported source throughout. |
| Original · Both | 原文 · 双语 | Reader views. 双语 is the usual label for a side-by-side view. |
| Sources (citations) | 出处 | Keeps 资料 for the files themselves. |
| Run claim check · Supported · Partly supported · No evidence found · Your own argument | 核查论点 · 有依据 · 部分有依据 · 未找到依据 · 你自己的观点 | Claim check in projects. 依据 (grounds) fits a claim better than 证据 (legal proof). |
| Lock term → Term locked | 锁定术语 → 术语已锁定 | Rule 2. |
| OK (on a notice) | 知道了 | 确定 reads as confirming an action. |

# Strings by area

## Core study terms

| key | English | 中文 | notes |
|---|---|---|---|
| `state.new` | New | 未开始 | Mastery state 1. Chip on cards, filters, progress. Not 新 alone (one character is too thin for a chip) or 新卡片 (every item is a card). |
| `state.confused` | Confused | 没看懂 | Mastery state 2. Same words as the action that sets it (没看懂), so the flow keeps one name. Rejected: 困惑 (literary, reads as a feeling), 不懂 (blunt, about the person). |
| `state.practicing` | Practising | 练习中 | Mastery state 3. en-GB spelling like the dates. 练习中 is the usual in-progress form. |
| `state.explained` | Explained | 能讲清 | Mastery state 4: the student passed a teach-back. Rejected: 已讲解 (sounds as if a teacher explained it to you), 已理解 (claims more than was tested). |
| `state.retained` | Retained | 已掌握 | Mastery state 5: two unaided checks on different days. 已掌握 is what Chinese study apps use for the top state; 已记住 was rejected as rote memory. |
| `flag.checkDue` | Check due | 待自测 | Flag, never a state. Short form of 闭卷自测 (check without help). Not built as a chip yet (T9). |
| `flag.sourceChanged` | Source changed | 资料有更新 | Flag. 资料 is the word for an imported source everywhere. Not built as a chip yet (T12). |
| `flag.setByYou` | Set by you | 已由你设定 | Flag after an override. Same pattern as 已由你修改 (Edited by you): says who did it. |
| `help.hint` | Hint | 提示 | Help ladder level 1. The standard word; free. |
| `help.pointer` | Pointer | 定位原文 | Help ladder level 2: points to the student’s own passages. Rejected: 线索 (a clue, overlaps 提示), 指路 (too vague about where). |
| `help.step` | One step | 只讲一步 | Help ladder level 3. Rejected: 下一步 (reads as the wizard button Next), 一步 (too terse). |
| `help.full` | Full explanation | 完整解答 | Help ladder level 4. 解答 (an answer worked out), so 讲解 stays the student’s own teach-back. |
| `action.dontGet` | I don’t get this | 没看懂 | Selection toolbar, first item. First person and colloquial like the English; 3 characters fit the toolbar. Sets the state 没看懂. |
| `action.stillDontGet` | I still don’t get this | 还是没看懂 | Universal exit on every explanation and answer. Built on the same words. |
| `check.name` | Check without help | 闭卷自测 | The unaided check (T6–T8). 闭卷 (closed book) is the word every student knows from exams. Short form 自测 inside sentences. Rejected: 不看提示测试 (long), 独立检测 (stiff). |
| `tb.name` | Teach-back | 讲解 | The student explains the card back. Always the student’s act: the model’s help is 解释 or 解答. Rejected: 费曼讲解 (a method name, reads as a slogan), 复述 (repeat word for word). |
| `ai.translation` | AI translation | AI 翻译 | Role label, once per page in Both. From research 03 (AI-4). |
| `ai.editedByYou` | Edited by you | 已由你修改 | Marker on a corrected translation. Research 03 (AI-5): says who edited. |
| `ai.showOriginal` | Show AI original | 查看 AI 原译 | Link beside Edited by you. 原译 (the original translation), short and exact. |
| `ai.showYours` | Show your version | 查看你的版本 | The same link once the AI original is showing. |
| `ai.showingOriginal` | Showing AI original | 正在显示 AI 原译 | Screen-reader state of the link once the AI original is showing (signature sheet, b). |

## AI role labels and cautions

| key | English | 中文 | notes |
|---|---|---|---|
| `role.hint` | AI hint | AI 提示 | Role label on help level 1 output. Every role label is AI + the role, with a space. |
| `role.pointer` | AI pointer | AI 定位原文 | Role label on help level 2. |
| `role.step` | AI one step | AI 只讲一步 | Role label on help level 3. |
| `role.full` | AI full explanation | AI 完整解答 | Role label on help level 4. |
| `role.card` | AI-proposed card | AI 建议的卡片 | Card head, cards the model proposed. |
| `role.question` | AI question | AI 出题 | Practice question header. |
| `role.check` | AI check | AI 批改 | Result of a teach-back or check. 批改 (marking) is what students call grading. |
| `role.explain` | AI explanation | AI 解释 | Explain in context result. |
| `role.breakdown` | AI breakdown | AI 拆句 | Sentence breakdown result. |
| `role.expr` | AI-read expression | AI 识别的算式 | Calculate result: the model only reads the formula; the app computes. |
| `role.entry` | AI-proposed entry | AI 建议的词条 | Add to glossary. |
| `role.answer` | AI answer | AI 回答 | Ask my materials. |
| `role.details` | `{role}`. Show details | `{role}`。查看详情 | Screen-reader label of a role label. |
| `caution.image` | Read from image, verify | 从图片识别，请核对 | One of exactly three caution labels. |
| `caution.low` | Lower confidence | 可信度较低 | Caution label. Rejected: 置信度较低 (statistics jargon). |
| `caution.none` | No evidence found | 未找到依据 | Caution label, also a claim status. |
| `caution.formula` | contains a formula | 含公式 | Detail after Lower confidence. |
| `caution.notInGlossary` | Term `{term}` is not in your glossary | 术语`{term}`不在你的术语表中 | Detail after Lower confidence on a translated paragraph. |

## Common controls

| key | English | 中文 | notes |
|---|---|---|---|
| `common.back` | Back | 返回 | Top app bar navigation icon (label for screen readers). |
| `common.close` | Close | 关闭 | Dialog and sheet action, close icon. |
| `common.cancel` | Cancel | 取消 |  |
| `common.save` | Save | 保存 |  |
| `common.ok` | OK | 知道了 | Snackbar dismiss. 知道了 is what Chinese apps put on a notice; 确定 reads as confirming an action. |
| `common.more` | More | 更多 |  |
| `common.next` | Next | 下一张 | Next card in a review (top bar). 下一张 because it moves to the next card. |
| `common.start` | Start | 开始 |  |
| `common.open` | Open | 打开 |  |
| `common.none` | None | 无 |  |
| `common.noneYet` | None yet | 暂无 |  |
| `common.you` | You | 你 | The student, in member lists and owners. |
| `common.result` | Result | 结果 |  |
| `common.details` | Details | 详情 |  |
| `common.youWrote` | You wrote | 你写的 | Caption over the student’s submitted answer. |
| `common.youWroteQ` | You wrote: `{q}` | 你写的：`{q}` | Quote that proves a covered key point. |
| `common.yourAnswer` | Your answer | 你的回答 | Field label. |
| `common.yourNote` | Your note: `{note}` | 你的备注：`{note}` | Card head, reader margin mark. |
| `lang.en` | English | 英文 | Answer-language picker and column heads. |
| `lang.zh` | 中文 | 中文 |  |

## Navigation

| key | English | 中文 | notes |
|---|---|---|---|
| `nav.today` | Today | 今天 | Destination 1 and its top bar. Not 今日 (more formal) or 我的一天 (a persona-like phrase). |
| `nav.library` | Library | 资料库 | Destination 2. 资料 is the student’s own material; 图书馆 would mean the university library. |
| `nav.projects` | Projects | 项目 | Destination 3. |
| `nav.main` | Main | 主导航 | Screen-reader name of the bar and the rail. |
| `nav.settings` | Settings | 设置 |  |
| `nav.capture` | Capture | 添加 | Phone FAB and rail FAB. 添加 is what a Chinese FAB says; rejected 采集 (data collection), 捕获 (literal). |
| `nav.closeCapture` | Close capture menu | 关闭添加菜单 |  |
| `nav.progress` | Progress | 进度 |  |

## Today

| key | English | 中文 | notes |
|---|---|---|---|
| `today.toReview` | `{n}` card to review / `{n}` cards to review | `{n}` 张卡片待复习 | Count: n = 1 / other. Headline. Progress text names the work and gives the number. |
| `today.nothingDue` | Nothing due today | 今天没有待复习的卡片 |  |
| `today.checks` | `{n}` check without help / `{n}` checks without help | `{n}` 张待闭卷自测 | Count: n = 1 / other. Supporting line under the headline. |
| `today.toPractise` | `{n}` to practise | `{n}` 张待练习 |  |
| `today.nextReview` | Next review `{date}` | 下次复习：`{date}` |  |
| `today.emptyCards` | Cards appear here when you mark a passage you do not understand. | 在阅读中把看不懂的段落标为“没看懂”，卡片就会出现在这里。 | Empty state: status plus the action that fills it, named as the control is named. |
| `today.startReview` | Start review | 开始复习 | Primary action. |
| `today.openLibrary` | Open Library | 打开资料库 |  |
| `today.dueNow` | Due now | 待复习 | Section heading. |
| `today.reviewedToday` | Reviewed today | 今天已复习 | Tablet list, a card a check moved out of the queue. |
| `today.continue` | Continue reading | 继续阅读 |  |
| `today.page` | Page `{page}` | 第 `{page}` 页 |  |
| `today.lastRead` | last read on your tablet, `{date}` | `{date}`在平板上读到这里 | Date first in Chinese; it ends in 日, so no space before the next character. |
| `today.assigned` | Assigned to you | 分配给你的 |  |
| `today.waiting` | Waiting for a connection | 等待联网 |  |
| `today.offlineTask` | Translate page `{page}` of `{title}` | 翻译《`{title}`》第 `{page}` 页 | Queued request. Source titles take book-title marks in Chinese sentences. |
| `today.offlineAsked` | Asked `{when}`. It runs when you are online. | `{when}`提交，联网后自动运行。 |  |
| `today.afterUpdate` | Check after an update | 资料更新后核对 |  |
| `today.newVersion` | `{title}` has a new version | 《`{title}`》有新版本 |  |
| `today.slideChanged` | `{n}` card points to a slide that changed / `{n}` cards point to a slide that changed | `{n}` 张卡片引用的幻灯片有改动 | Count: n = 1 / other. |
| `today.selectCard` | Select a card to review it here. | 选择一张卡片，在这里复习。 | Tablet detail pane, nothing selected. |
| `today.upToDate` | You’re up to date | 已全部复习 | Tablet detail pane, nothing due. A status, not praise. |
| `today.nextOn` | Next review on `{date}`. | 下次复习在 `{date}`。 |  |
| `today.noneScheduled` | No reviews are scheduled. | 还没有安排复习。 |  |

## Card

| key | English | 中文 | notes |
|---|---|---|---|
| `card.title` | Card | 卡片 |  |
| `card.review` | Review · `{i}` of `{total}` | 复习 · 第 `{i}`/`{total}` 张 | Top bar during a review. |
| `card.whyState` | Why this state | 状态原因 | Label over the reason for the current state. |
| `card.nextCheck` | Next check without help on `{date}`. Checks get further apart each time you pass one. | 下次闭卷自测在 `{date}`。每通过一次，间隔就会拉长。 |  |
| `card.changeState` | Change state | 更改状态 | Opens the override. The dialog’s button says Change (更改), the same verb. |
| `card.history` | History (`{n}`) | 记录（`{n}`） |  |
| `card.startTeachback` | Start teach-back | 开始讲解 | Docked primary action. Leads to the screen 讲给同学听. |
| `card.do.check` | Check without help | 闭卷自测 | Today row: what to do with the card. |
| `card.do.confused` | Work through with help | 借助提示弄懂 |  |
| `card.do.practicing` | Practise | 练习 |  |
| `card.do.new` | Start | 开始 |  |
| `type.concept` | Concept | 概念 | Card type. |
| `type.question` | Question | 问题 |  |
| `type.term` | Term | 术语 |  |
| `card.passageIDontGet` | Passage I don’t get: `{q}` | 没看懂的段落：`{q}` | Text of a card made from I don’t get this (the quote stays in the source language). |
| `card.savedExplain` | Explain in your own words: `{q}` | 用自己的话解释：`{q}` | Text of a card saved from a result. |
| `card.savedBreakdown` | Break down this sentence: `{q}` | 拆解这句话：`{q}` |  |
| `card.savedCalc` | Work out the elasticity in: `{q}` | 算出其中的弹性：`{q}` |  |
| `card.savedAsk` | Question about: `{q}` | 关于这段的问题：`{q}` |  |

## Help ladder

| key | English | 中文 | notes |
|---|---|---|---|
| `help.title` | Help | 求助 | Heading over the ladder. 求助, so 提示 keeps meaning level 1 only. |
| `help.hint.desc` | One sentence, no answer | 一句话，不给答案 |  |
| `help.pointer.desc` | Your own passages on this | 你资料中讲这一点的段落 |  |
| `help.step.desc` | Only the next step | 只给出下一步 |  |
| `help.full.desc` | A complete answer with sources | 带出处的完整答案 |  |
| `help.show` | Show | 查看 | Trailing button of the next level. |
| `help.afterAttempt` | After your attempt | 作答后开放 |  |
| `help.afterLevel` | After level `{n}` | 第 `{n}` 级后开放 |  |
| `help.rule` | Help never lowers this card’s state. While help is open, an answer counts as practice, not as a check. | 求助不会降低这张卡片的状态。打开提示后作答只算练习，不算自测。 | Shown before the ladder is used (research 04). |
| `help.noCanned` | No canned help for this passage in the prototype. In the app, one request per level goes to the model with the anchored passages. | 原型没有为这一段准备提示。在正式应用中，每一级会带上关联段落向模型发送一次请求。 |  |
| `help.attemptFirst` | Your attempt first | 先写下你的尝试 |  |
| `help.attemptHow` | Write your best answer, or the point where you get stuck. Levels 3 and 4 open after this. | 写下你的答案，或者卡住的地方。写完后开放第 3、4 级。 |  |
| `help.attemptLabel` | Attempt | 你的尝试 |  |
| `help.attemptPh` | I think it changes because… | 我觉得它会变，是因为…… | Placeholder. Chinese prose uses the six-dot ellipsis. |
| `help.saveAttempt` | Save attempt | 保存尝试 |  |
| `help.yourAttempt` | Your attempt: `{text}` | 你的尝试：`{text}` |  |
| `help.seTitle` | Now explain one step of it in your own words | 现在用自己的话讲一讲其中一步 | Self-explanation after Full explanation. |
| `help.seLabel` | One step, your words | 用你的话讲一步 |  |
| `help.sePh` | The percentage change is bigger at the top because… | 在顶部百分比变化更大，是因为…… |  |
| `help.seSaved` | Saved with this card: `{text}` | 已随卡片保存：`{text}` |  |

## Practice

| key | English | 中文 | notes |
|---|---|---|---|
| `practice.title` | Practice question | 练习题 |  |
| `practice.from` | from `{anchor}` | 出自`{anchor}` |  |
| `practice.correct` | Correct answer | 正确答案 |  |
| `practice.bad` | Bad question | 题目有问题 | Flags the question. Says what is wrong, not 举报 (report a user). |

## Teach-back

| key | English | 中文 | notes |
|---|---|---|---|
| `tb.title` | Explain it back | 讲给同学听 | Screen title. Repeats the prompt’s idea: explain to a classmate. |
| `tb.prompt` | Explain this to a classmate who missed the lecture | 讲给一位没来上课的同学听 |  |
| `tb.hidden` | Your sources and the help you opened are hidden while you explain. | 讲解时，你的资料和打开过的提示都会隐藏。 |  |
| `tb.opened` | You opened your sources, so this attempt counts as practice. | 你打开了资料，所以这次只算练习。 |  |
| `tb.showSources` | Show my sources | 查看我的资料 |  |
| `tb.thenPractice` | (this attempt then counts as practice) | （这样这次只算练习） |  |
| `tb.yourExplanation` | Your explanation | 你的讲解 |  |
| `tb.check` | Check my explanation | 批改我的讲解 | Primary action. Same verb as the result label AI 批改. |
| `tb.speak` | Speak | 语音输入 |  |
| `tb.sample` | Fill an example answer | 填入示例回答 | Prototype only. |
| `tb.tryAgain` | Try again | 再试一次 |  |
| `tb.oneMore` | One more question | 还有一个问题 | Apply-or-why follow-up. |
| `tb.answer` | Answer | 回答 |  |
| `tb.backToCard` | Back to the card | 返回卡片 |  |
| `tb.notPassed` | Not passed yet. | 还没有通过。 |  |
| `tb.fuMiss` | Your answer to the follow-up did not use the idea yet. | 你对追问的回答还没有用上这个要点。 |  |

## Check without help

| key | English | 中文 | notes |
|---|---|---|---|
| `check.helpOff` | Check without help. | 闭卷自测。 | Bold lead of the closed-book banner. |
| `check.helpOffBody` | Help and your sources are hidden. It counts only if you answer from memory. | 提示和你的资料都已隐藏。只有凭记忆作答才算数。 |  |
| `check.prompt` | Explain in two or three sentences: `{text}` | 用两三句话解释：`{text}` |  |
| `check.submit` | Check my answer | 批改我的回答 |  |
| `check.dispute` | Dispute this result | 对结果有异议 | Opens the override; a dispute is settled by the student’s logged choice. |
| `check.nextCard` | Next card | 下一张卡片 |  |
| `check.finish` | Finish review | 结束复习 |  |
| `check.answerLang` | Answer language | 作答语言 |  |
| `judged.compared` | compared with your sources | 已与你的资料对照 |  |
| `judged.covered` | Covered (`{n}` of `{total}`) | 已讲到（`{n}`/`{total}`） |  |
| `judged.missing` | Missing | 没讲到 |  |
| `judged.contradicts` | Contradicts the source | 与出处矛盾 |  |
| `judged.sourceSays` | Source: `{q}` | 出处：`{q}` |  |
| `judged.noContra` | Nothing contradicts your sources. | 没有与你的资料矛盾的地方。 |  |

## Results and universal exits

| key | English | 中文 | notes |
|---|---|---|---|
| `exit.save` | Save as card | 存为卡片 | Universal exit 1. |
| `exit.attach` | Attach to… | 附加到… | Universal exit 3. A label that opens a further choice ends in one ellipsis character, as Android’s Chinese strings do. |
| `res.confused` | What don’t you see? | 哪里没看懂？ | Sheet after I don’t get this. |
| `res.newCard` | New card | 新卡片 |  |
| `res.noteLabel` | Optional, one sentence | 选填，一句话 |  |
| `res.notePh` | I don’t see why… | 我不明白为什么…… |  |
| `res.openCard` | Open card | 打开卡片 |  |
| `res.translation` | Translation | 翻译 |  |
| `res.fromGlossary` | From your glossary | 来自你的术语表 |  |
| `res.lockedSuffix` | , locked | ，已锁定 |  |
| `res.cannedFew` | Prototype: canned translations exist for a few terms only. | 原型只为少数术语准备了示例译文。 |  |
| `res.wrongTr` | Wrong translation | 译文有误 | Correction action inside the AI container (research 03). |
| `res.explain` | Explain in context | 结合上下文解释 |  |
| `res.explainFallback` | The model explains the selected text using only this passage and the ones next to it. | 模型只根据这一段及其前后段落解释所选文字。 |  |
| `res.breakdown` | Sentence breakdown | 句子拆解 |  |
| `res.part` | Part | 部分 |  |
| `res.whatItDoes` | What it does | 作用 |  |
| `res.breakdownFew` | Prototype: a canned breakdown exists for the straight-line paragraph only. | 原型只为讲直线型需求曲线的那一段准备了示例拆解。 |  |
| `res.ask` | Ask about this passage | 就这一段提问 |  |
| `res.askNote` | Questions from your reading start with a hint. Open more only if you need it. | 阅读中提出的问题先给提示，需要时再逐级打开。 |  |
| `res.calc` | Calculate | 计算 |  |
| `res.calcSelect` | Select a formula or numbers first. | 请先选中公式或数字。 |  |
| `res.computed` | Computed by the app | 由应用计算 | The model reads the expression; the app does the arithmetic. |
| `res.step` | Step | 步骤 |  |
| `res.value` | Value | 数值 |  |
| `res.calcVerdict` | \|E\| = `{abs}`, so demand is <b>`{kind}`</b> over this range. | \|E\| = `{abs}`，因此在这一区间内需求<b>`{kind}`</b>。 | Contains <b> around the verdict. |
| `calc.elastic` | elastic | 富有弹性 | The glossary’s locked translations. |
| `calc.inelastic` | inelastic | 缺乏弹性 |  |
| `calc.unit` | unit elastic | 单位弹性 |  |
| `res.addTerm` | Add to glossary | 加入术语表 |  |
| `res.term` | Term | 术语 |  |
| `res.editBefore` | edit before saving | 保存前可修改 |  |
| `res.chinese` | Chinese | 中文译法 |  |
| `res.definition` | Definition | 定义 |  |
| `res.lockThis` | Lock this translation | 锁定这个译法 |  |
| `res.lockThisNote` | Every later translation in this course uses it | 本课程之后的翻译都会使用它 |  |
| `gloss.lock` | Lock term | 锁定术语 | Leads to the snackbar Term locked (术语已锁定): same words through the flow. |
| `gloss.unlock` | Unlock term | 取消锁定 | Not 解锁: on the banned promo-word list, and 取消 is the platform verb for undoing a setting. |
| `res.addTermBtn` | Add term | 添加术语 | Add to glossary without locking. |
| `res.note` | Note | 笔记 |  |
| `res.yourNote` | Your note | 你的笔记 |  |
| `res.saveNote` | Save note | 保存笔记 |  |
| `res.related` | Related from earlier | 之前学过的相关内容 |  |
| `res.notes` | Notes and highlights | 笔记和高亮 |  |
| `res.override` | Change this card’s state | 更改这张卡片的状态 |  |
| `res.overrideNote` | Your choice is logged and the card shows “Set by you”. The model is not asked again. | 你的选择会被记录，卡片上会显示“已由你设定”。不会再次询问模型。 |  |
| `res.cardState` | Card state | 卡片状态 |  |
| `res.current` | Current state | 当前状态 |  |
| `res.change` | Change | 更改 |  |
| `res.model` | Model: `{m}` | 模型：`{m}` | AI details dialog. |
| `res.task` | Task: `{task}` | 任务：`{task}` | AI details dialog: one sentence naming what was asked of which passage (signature sheet, b). |
| `res.madeOn` | Made on `{date}`, cached for this passage | `{date}`生成，已为这一段缓存 |  |
| `res.termsApplied` | `{n}` locked glossary term applied / `{n}` locked glossary terms applied | 已应用 `{n}` 个锁定术语 | Count: n = 1 / other. |
| `res.passagesSent` | Passages sent | 已发送的段落 |  |
| `task.translation` | Translate paragraph `{para}` of `{anchor}` into Chinese, with your `{n}` locked terms | 把`{anchor}`的第 `{para}` 段译成中文，套用你锁定的 `{n}` 个术语 | Task line for one translated paragraph. |
| `task.translationMany` | Translate `{k}` paragraphs of `{title}` into Chinese, with your `{n}` locked terms | 把《`{title}`》的 `{k}` 段译成中文，套用你锁定的 `{n}` 个术语 | Task line for the column head in Both: the page's paragraphs. |
| `task.hint` | Give one hint for this card, without the answer | 为这张卡片给出一条提示，不给答案 |  |
| `task.pointer` | Find the passages in your own sources that cover this card | 在你自己的资料里找出讲到这张卡片的段落 |  |
| `task.step` | Give only the next step after your attempt | 根据你的尝试，只讲接下来的一步 | Not 下一步, which reads as the Next button. |
| `task.full` | Explain this card in full, with its sources | 完整解答这张卡片，并标出出处 |  |
| `task.card` | Propose a card from `{anchor}` | 根据`{anchor}`建议一张卡片 |  |
| `task.cardNoSource` | Propose a card for this course | 为这门课程建议一张卡片 | An AI-proposed card with no passage yet. |
| `task.question` | Write a practice question from `{anchor}` | 根据`{anchor}`出一道练习题 |  |
| `task.check` | Grade your answer against the card’s key points | 按卡片的要点批改你的回答 |  |
| `task.explain` | Explain the passage you selected in `{anchor}` | 解释你在`{anchor}`选中的段落 |  |
| `task.breakdown` | Break the sentence you selected in `{anchor}` into its parts | 把你在`{anchor}`选中的句子拆开 |  |
| `task.expr` | Read the expression in `{anchor}`; the app does the arithmetic | 识别`{anchor}`中的算式，计算由应用完成 |  |
| `task.entry` | Propose a glossary entry from `{anchor}` | 根据`{anchor}`建议一个术语表词条 |  |
| `task.answer` | Answer your question from your own sources only | 只根据你自己的资料回答你的问题 |  |
| `res.regenerate` | Regenerate | 重新生成 |  |
| `sheet.expand` | Expand sheet | 展开面板 |  |
| `sheet.shrink` | Shrink sheet | 收起面板 |  |
| `cap.import` | Import a file | 导入文件 | Capture menu. |
| `cap.import.sub` | PDF, image, text or Markdown | PDF、图片、文本或 Markdown |  |
| `cap.photo` | Photograph pages | 拍摄页面 |  |
| `cap.photo.sub` | Text is recognized on this device | 在本机识别文字 |  |
| `cap.note` | New note | 新建笔记 |  |
| `cap.note.sub` | Typed in the app | 在应用内输入 |  |
| `cap.problem` | A problem to solve | 要解的题 |  |
| `cap.problem.sub` | Find the cards and passages that help | 找出有帮助的卡片和段落 |  |
| `cap.camera` | Look up with the camera | 用相机查找 |  |
| `cap.camera.sub` | Point at a printed page | 对准纸质页面 |  |

## Reader and selection toolbar

| key | English | 中文 | notes |
|---|---|---|---|
| `sel.toolbar` | Selection actions | 选中文字操作 | Screen-reader name. |
| `sel.translate` | Translate | 翻译 | Toolbar item 2. |
| `sel.explain` | Explain | 解释 | Toolbar item 3. The model’s act is 解释; the student’s is 讲解. |
| `sel.more` | More actions | 更多操作 |  |
| `sel.menu` | More selection actions | 更多选中文字操作 |  |
| `menu.reader` | More page actions | 更多页面操作 |  |
| `menu.find` | Find in this source | 在这份资料中查找 |  |
| `menu.breakdown` | Break down sentence | 拆解句子 |  |
| `menu.ask` | Ask a question | 提问 |  |
| `menu.highlight` | Highlight: `{m}` | 高亮：`{m}` | The meaning is the student’s own name for the color. |
| `menu.addNote` | Add note | 添加笔记 |  |
| `menu.copy` | Copy | 复制 |  |
| `reader.original` | Original | 原文 | View switch, and the column head in side by side. |
| `reader.both` | Both | 双语 | View switch. Rejected: 对照 (needs 中英 in front to be clear), 两者 (literal). |
| `reader.translation` | Translation | 译文 | Column head in side by side. |
| `reader.lockedTerms` | `{n}` locked term / `{n}` locked terms | `{n}` 个已锁定术语 | Count: n = 1 / other. |
| `reader.page` | Page `{n}` | 第 `{n}` 页 | Page divider. |
| `reader.slide` | Slide `{n}` | 第 `{n}` 张幻灯片 |  |
| `reader.rangeP` | p. `{a}` | 第 `{a}` 页 | Top bar subtitle. |
| `reader.rangePP` | pp. `{a}`–`{b}` | 第 `{a}`–`{b}` 页 |  |
| `reader.rangeS` | Slide `{a}` | 第 `{a}` 张幻灯片 |  |
| `reader.rangeSS` | Slides `{a}`–`{b}` | 第 `{a}`–`{b}` 张幻灯片 |  |
| `reader.pageNotTr` | Page `{n}` is not translated yet. | 第 `{n}` 页还没有翻译。 |  |
| `reader.slideNotTr` | Slide `{n}` is not translated yet. | 第 `{n}` 张幻灯片还没有翻译。 |  |
| `reader.translatePage` | Translate page | 翻译这一页 | Leads to the snackbar Translated page 12 (已翻译第 12 页). |
| `reader.translateSlide` | Translate slide | 翻译这张幻灯片 |  |
| `reader.waitingPage` | Waiting for a connection: you asked for this page on `{when}`. | 等待联网：你在 `{when}`请求翻译这一页。 |  |
| `reader.markedConfusing` | You marked this as confusing | 你把这里标为“没看懂” |  |
| `reader.lockedTerm` | Locked term: `{term}` | 已锁定术语：`{term}` |  |
| `reader.highlight` | Highlight: `{m}` | 高亮：`{m}` |  |
| `reader.highlighted` | Highlighted: `{m}` | 已高亮：`{m}` | Screen readers, on a highlight, with the student's own name for that colour (signature sheet, a). |
| `reader.pageActions` | Page actions | 页面操作 |  |
| `reader.view` | View | 视图 |  |
| `reader.askAria` | Ask about this source | 就这份资料提问 |  |
| `reader.glossary` | Glossary | 术语表 |  |
| `reader.settings` | Reading settings | 阅读设置 |  |
| `pane.beside` | Beside the text | 正文旁 |  |
| `pane.result` | Result | 结果 | Supporting-pane tabs. |
| `pane.related` | Related | 相关 |  |
| `pane.notes` | Notes | 笔记 |  |
| `pane.close` | Close pane | 关闭侧栏 |  |
| `pane.showRelated` | Show related material | 查看相关内容 |  |
| `pane.relatedTo` | Related to `{anchor}`, found by meaning in your other sources: | 与`{anchor}`含义相关、来自你其他资料的内容： |  |
| `pane.compare` | Compare | 对比 |  |
| `pane.glossaryNote` | Locked terms are used in every translation in this course. | 本课程的所有翻译都会使用已锁定的术语。 |  |
| `pane.yourNotes` | Your notes | 你的笔记 |  |
| `anchor.page` | `{title}`, p. `{page}` | `{title}`，第 `{page}` 页 | Source row and chip label. The title stays as the student imported it. |
| `anchor.slide` | `{title}`, slide `{page}` | `{title}`，第 `{page}` 张幻灯片 |  |
| `anchor.source` | Source `{n}` | 出处 `{n}` | Numbered source chip (screen readers). 出处 is a cited passage; 资料 is a whole imported source. |
| `anchor.sourceAt` | Source `{n}`: `{anchor}` | 出处 `{n}`：`{anchor}` | Source chip for screen readers: number and passage (signature sheet, d). |
| `anchor.unavailable` | , unavailable | ，已不可用 | Added to a chip whose passage was deleted or whose source was removed. |
| `anchor.opened` | Opened source `{n}`: `{anchor}` | 已打开出处 `{n}`：`{anchor}` | Announced when a chip opens its passage; the outline is visual only (signature sheet, e). |
| `anchor.openedRow` | Opened `{anchor}` | 已打开`{anchor}` | The same, from a source row. |
| `font.missing` | Not loaded in the prototype · KaiTi stands in | 原型未加载此字体 · 以楷体代替 |  |

## Library

| key | English | 中文 | notes |
|---|---|---|---|
| `lib.sources` | Sources | 资料 | Library tab. The word for an imported file, photo or note everywhere. |
| `lib.cards` | Cards | 卡片 |  |
| `lib.glossary` | Glossary | 术语表 |  |
| `lib.search` | Search your materials | 搜索你的资料 | Search field placeholder and label. |
| `lib.ask` | Ask | 提问 | Turns the query into a cited answer. |
| `lib.countSources` | `{n}` source / `{n}` sources | `{n}` 份资料 | Count: n = 1 / other. |
| `lib.countCards` | `{n}` card / `{n}` cards | `{n}` 张卡片 | Count: n = 1 / other. |
| `lib.countConfused` | `{n}` confused | `{n}` 张没看懂 |  |
| `lib.countPages` | `{n}` page / `{n}` pages | `{n}` 页 | Count: n = 1 / other. |
| `lib.countSlides` | `{n}` slide / `{n}` slides | `{n}` 张幻灯片 | Count: n = 1 / other. |
| `src.readerEn` | Course reader, English | 课程读本，英文 | Kind of source under its title (data.js detailKey). |
| `src.slidesPdf` | Slides exported as PDF | 幻灯片，导出为 PDF |  |
| `src.photos` | `{n}` photo, recognized text / `{n}` photos, recognized text | `{n}` 张照片，已识别文字 | Count: n = 1 / other. |
| `src.typedNote` | Typed note | 输入的笔记 |  |
| `src.handoutEn` | Handout, English | 讲义，英文 |  |
| `lib.newVersion` | new version | 有新版本 |  |
| `lib.read` | Read | 已读完 | Trailing text of a finished source. |
| `lib.pct` | `{pct}`% | `{pct}`% |  |
| `lib.all` | All | 全部 | Filter chip. |
| `lib.filter` | Filter by state | 按状态筛选 |  |
| `lib.aiProposed` | AI-proposed | AI 建议 |  |
| `lib.editedSuffix` | , edited by you | ，已由你修改 |  |
| `lib.countTerms` | `{n}` term / `{n}` terms | `{n}` 个术语 | Count: n = 1 / other. |
| `lib.countLocked` | `{n}` locked | `{n}` 个已锁定 |  |
| `gloss.lockedDesc` | Locked: every translation in this course uses it | 已锁定：本课程的所有翻译都使用这个译法 |  |
| `gloss.notLocked` | Not locked | 未锁定 |  |
| `lib.imported` | imported `{date}` | `{date}`导入 |  |
| `lib.pctRead` | `{pct}`% read | 已读 `{pct}`% |  |
| `lib.cardsFrom` | Cards from this source (`{n}`) | 来自这份资料的卡片（`{n}`） |  |
| `lib.termsFrom` | Terms from this source (`{n}`) | 来自这份资料的术语（`{n}`） |  |

## Ask

| key | English | 中文 | notes |
|---|---|---|---|
| `ask.title` | Answer | 回答 | Top bar of the answer screen. |
| `ask.edit` | Edit the question: `{q}` | 修改问题：`{q}` |  |
| `ask.scope` | Search in | 搜索范围 |  |
| `ask.thisCourse` | This course | 本课程 |  |
| `ask.allCourses` | All courses | 全部课程 |  |
| `ask.general` | Use general knowledge | 使用通用知识 | Off by default. Wording from research 03. |
| `ask.generalOff` | Off: answers use only your sources | 关闭时只根据你的资料回答 |  |
| `ask.from` | from `{n}` of your passages | 来自你的 `{n}` 个段落 |  |
| `ask.sources` | Sources | 出处 | Heading over the cited passages, not the Library tab. |

## Progress

| key | English | 中文 | notes |
|---|---|---|---|
| `prog.still` | Still confusing | 仍然没看懂 |  |
| `prog.markedToday` | marked today | 今天标记 |  |
| `prog.markedAgo` | marked `{n}` day ago / marked `{n}` days ago | `{n}` 天前标记 | Count: n = 1 / other. |
| `prog.moved` | Moved this week | 本周状态变化 |  |
| `prog.noMoves` | No card changed state this week. | 本周没有卡片改变状态。 |  |
| `prog.review` | Review what is due | 复习到期卡片 |  |

## Projects and claim check

| key | English | 中文 | notes |
|---|---|---|---|
| `board.open` | Open | 待处理 | Open-question status. |
| `board.checking` | Being checked | 核实中 |  |
| `board.resolved` | Resolved | 已解决 |  |
| `claim.supported` | Supported | 有依据 | Claim status marker at the start of a sentence. |
| `claim.partly` | Partly supported | 部分有依据 |  |
| `claim.none` | No evidence found | 未找到依据 | Same words as the caution label. |
| `claim.own` | Your own argument | 你自己的观点 |  |
| `proj.due` | due `{date}` | `{date}`截止 |  |
| `proj.countMembers` | `{n}` member / `{n}` members | `{n}` 名成员 | Count: n = 1 / other. |
| `proj.countOpen` | `{n}` open question / `{n}` open questions | `{n}` 个待解决问题 | Count: n = 1 / other. |
| `proj.optional` | Projects are optional: use them when you write with a group. | 项目是可选的：和小组一起写作时再用。 |  |
| `proj.export` | Export | 导出 |  |
| `proj.draft` | Draft | 草稿 | Project tabs. |
| `proj.board` | Board | 看板 | Rejected: 问题板 (not a word), 公告板 (a notice board). |
| `proj.members` | Members | 成员 |  |
| `proj.tabs` | Project | 项目 |  |
| `proj.runCheck` | Run claim check | 核查论点 | The claim check: 论点核查. Rejected: 事实核查 (fact-checking news). |
| `proj.checkNote` | Finds the passages behind each sentence. It never rewrites your draft. | 为每句话找出依据段落，不会改写你的草稿。 |  |
| `proj.sumSupported` | `{n}` supported | `{n}` 句有依据 |  |
| `proj.sumPartly` | `{n}` partly | `{n}` 句部分有依据 |  |
| `proj.sumNone` | `{n}` no evidence | `{n}` 句未找到依据 |  |
| `proj.sumOwn` | `{n}` your own | `{n}` 句是你的观点 |  |
| `proj.needs` | Needs evidence | 需要依据 |  |
| `proj.createQ` | Create open question | 创建待解决问题 | Leads to the snackbar Open question added (待解决问题已加入看板). |
| `proj.searchAll` | Search all my sources | 搜索我的全部资料 |  |
| `proj.markOwn` | Mark as my own argument | 标为我自己的观点 | Leads to Marked as your own argument (已标为你自己的观点). |
| `proj.allDone` | Every sentence has evidence or is marked as your own argument. | 每句话都有依据，或已标为你自己的观点。 |  |
| `proj.fromCheck` | from the claim check | 来自论点核查 |  |
| `proj.resolve` | Resolve with evidence | 附上依据并解决 | Leads to Resolved with evidence (已附上依据并解决). |
| `proj.paste` | Paste discussion | 粘贴讨论记录 |  |
| `proj.sharingOff` | Sharing what you can explain: off | 分享你能讲清的内容：关闭 |  |
| `proj.notShared` | Has not shared | 未分享 |  |
| `proj.whoCan` | “Who can explain what” combines mastery states only for members who opt in. It is planned for a later milestone. | “谁能讲清什么”只汇总选择加入的成员的掌握状态，计划在后续阶段实现。 |  |
| `proj.findEvidence` | Find evidence: `{q}` | 寻找依据：`{q}` | Text of an open question made from a claim. |

## Settings

| key | English | 中文 | notes |
|---|---|---|---|
| `set.title` | Settings | 设置 |  |
| `set.reading` | Reading | 阅读 |  |
| `set.pageFonts` | Page, fonts and size | 页面、字体和字号 |  |
| `set.textSize` | text size `{n}` | 字号 `{n}` |  |
| `set.compare` | Compare two fonts | 比较两种字体 |  |
| `set.compareSub` | About 5 minutes; suggests a switch only on a clear difference | 约 5 分钟；只在差别明显时建议更换 |  |
| `set.colors` | App colors | 应用配色 |  |
| `set.followDevice` | Follow device | 跟随设备 |  |
| `set.neutral` | Neutral | 中性 |  |
| `set.colorsNote` | The reading page never takes device colors. | 阅读页面始终不使用设备配色。 |  |
| `set.provider` | Model provider | 模型服务 | Wording from research 03 (设置 › 模型服务). |
| `set.name` | Name | 名称 |  |
| `set.apiStyle` | API style | API 格式 | The style names Chat, Responses and Anthropic stay in English: they are API names. |
| `set.baseUrl` | Base URL | 接口地址 |  |
| `set.headers` | Extra headers | 额外请求头 |  |
| `set.key` | API key | API 密钥 |  |
| `set.keyNote` | Stored in this device’s protected key storage | 保存在本机受保护的密钥存储中 |  |
| `set.test` | Test connection | 测试连接 |  |
| `set.fast` | Fast model | 快速模型 |  |
| `set.fastSub` | Hints, translation, term extraction | 提示、翻译、术语提取 |  |
| `set.strong` | Strong model (optional) | 强模型（可选） |  |
| `set.strongSub` | Grading teach-backs, claim checks | 批改讲解、论点核查 |  |
| `set.notSet` | Not set | 未设置 |  |
| `set.privacy` | Privacy | 隐私 |  |
| `set.privacyText` | Only the passages a request needs are sent, to the provider above, with your key. Files stay on this phone. Nothing is sent from a course marked “never send”. | 每次请求只把需要的段落用你的密钥发送给上面的服务商。文件保存在这台手机上。标为“从不发送”的课程不会发送任何内容。 |  |
| `set.neverSend` | Never send this course to a model | 从不发送这门课程给模型 |  |
| `set.data` | Data | 数据 |  |
| `set.export` | Export session records | 导出学习记录 |  |
| `set.exportSub` | Help levels, attempts, results and state changes, as a file | 求助级别、尝试、结果和状态变化，导出为文件 |  |
| `set.reset` | Reset prototype data | 重置原型数据 |  |
| `set.resetSub` | Back to the sample course | 恢复为示例课程 |  |

## Reading settings and font comparison

| key | English | 中文 | notes |
|---|---|---|---|
| `rs.title` | Reading | 阅读 |  |
| `rs.page` | Page | 页面 | Preset group. |
| `rs.auto` | Auto | 自动 |  |
| `rs.light` | Light | 浅色 |  |
| `rs.sepia` | Sepia | 米黄 | Rejected: 羊皮纸 (decorative), 护眼 (a health claim). |
| `rs.green` | Green | 绿色 |  |
| `rs.dark` | Dark | 深色 |  |
| `rs.size` | Text size `{n}` | 字号 `{n}` |  |
| `rs.fontLatin` | English font | 英文字体 |  |
| `rs.fontCjk` | Chinese font | 中文字体 |  |
| `rs.width` | Line width | 行宽 |  |
| `rs.narrow` | Narrow | 窄 |  |
| `rs.medium` | Medium | 中 |  |
| `rs.wide` | Wide | 宽 |  |
| `ft.intro` | Compare your reading font with one other font. You read 8 short passages, switching between the two fonts, and answer one question after each. It takes about 5 minutes. | 把你的阅读字体和另一种字体比较。你会读 8 段短文，两种字体交替出现，每段读完回答一个问题，约需 5 分钟。 |  |
| `ft.with` | Compare `{font}` with | 把 `{font}` 与以下字体比较 |  |
| `ft.other` | Other font | 另一种字体 |  |
| `ft.rule` | The app suggests a switch only if the other font is faster in at least 3 of 4 rounds and you answer as many questions right. Speed also depends on the text and on the day, so treat the result as a suggestion. English text only for now. | 只有另一种字体在 4 轮中至少有 3 轮更快、且答对的题不比原来少时，应用才会建议更换。阅读速度也受文章和当天状态影响，结果仅供参考。目前只测英文。 |  |
| `ft.passage` | Passage `{i}` of `{total}` | 第 `{i}`/`{total}` 段 |  |
| `ft.done` | Done reading | 读完了 |  |
| `ft.again` | Run it again at your normal pace | 按平常的速度再测一次 |  |
| `ft.skimmed` | Some passages went by faster than 600 words per minute, which is skimming rather than reading, so this run cannot suggest a font. | 有几段的速度超过每分钟 600 词，这是略读而不是阅读，所以这次无法给出字体建议。 |  |
| `ft.startAgain` | Start again | 重新开始 |  |
| `ft.keep` | Keep `{f}` | 保留 `{f}` |  |
| `ft.use` | Use `{f}` | 改用 `{f}` |  |
| `ft.suggest` | Suggestion: switch to `{f}` | 建议：改用 `{f}` |  |
| `ft.noDiff` | No clear difference: keep `{f}` | 差别不明显：保留 `{f}` |  |
| `ft.round` | Round | 轮次 |  |
| `ft.wpm` | `{n}` wpm | `{n}` 词/分 |  |
| `ft.faster` | faster | 更快 |  |
| `ft.correct` | Correct answers | 答对题数 |  |
| `ft.ofFour` | `{n}` of 4 | `{n}`/4 |  |
| `ft.summary` | `{f}` was faster in `{n}` of 4 rounds. A switch is suggested at 3 or 4 with no fewer correct answers. | `{f}` 在 4 轮中有 `{n}` 轮更快。达到 3 轮或 4 轮、且答对题数不少时才建议更换。 |  |

## State-change reasons

| key | English | 中文 | notes |
|---|---|---|---|
| `why.markConfused` | Marked as confusing by you on `{date}`. | 你在 `{date}`标为“没看懂”。 | The reason under Why this state and in History. Stored as a key and parameters, so it follows the UI language. |
| `why.markConfusedAt` | Marked as confusing by you on `{date}`, on `{anchor}`. | 你在 `{date}`于`{anchor}`标为“没看懂”。 |  |
| `why.markConfusedPaused` | Marked as confusing by you on `{date}`. Its checks are paused until you explain it again. | 你在 `{date}`标为“没看懂”。在你重新讲清之前，闭卷自测暂停。 |  |
| `why.attempt` | Practising since `{date}`: you made a first attempt. | 从 `{date}`起练习中：你完成了第一次尝试。 |  |
| `why.tbAssisted` | Help or sources were open while you explained, so this counts as practice, not as a teach-back. Try again with them closed. | 讲解时打开了提示或资料，所以只算练习，不算讲解。关掉它们再试一次。 |  |
| `why.tbPass` | Explained: all key points, no contradictions, follow-up answered. First check without help on `{date}`. | 能讲清：要点全部讲到，没有矛盾，追问也已回答。第一次闭卷自测在 `{date}`。 |  |
| `why.tbFailStill` | Not passed yet: some key points were missing. Still practising; see what to add. | 还没有通过：漏了一些要点。仍在练习中，看看还要补充什么。 |  |
| `why.tbFailMoved` | Not passed yet: some key points were missing. Moved to practising; see what to add. | 还没有通过：漏了一些要点。已转为练习中，看看还要补充什么。 |  |
| `why.checkAssisted` | Help was open, so this does not count as a check. The check stays due. | 打开了提示，所以这次不算自测，自测仍待完成。 |  |
| `why.retainedAgain` | Retained. Checked on `{date}`. Next check on `{next}`. | 已掌握。`{date}`已自测，下次自测在 `{next}`。 |  |
| `why.retained` | Retained: `{n}` checks passed on different days. Next check on `{next}`. | 已掌握：在不同日期通过了 `{n}` 次自测。下次自测在 `{next}`。 |  |
| `why.checkPassed` | `{n}` of `{total}` checks passed. Next check on `{next}`. | 已通过 `{n}`/`{total}` 次自测。下次自测在 `{next}`。 |  |
| `why.checkFailed` | Back to practising: you missed `{missed}`. A short re-teach of that point can make it explained again. | 回到练习中：你漏掉了“`{missed}`”。把这一点重新讲一遍，就能回到“能讲清”。 |  |
| `why.checkFailedAny` | Back to practising: you missed a key point. A short re-teach of that point can make it explained again. | 回到练习中：你漏掉了一个要点。把这一点重新讲一遍，就能回到“能讲清”。 |  |
| `why.override` | Set by you: `{from}` → `{to}`. The change is logged; scheduled checks go ahead as planned. | 已由你设定：`{from}` → `{to}`。更改已记录，已安排的自测照常进行。 |  |
| `why.saved` | Saved by you from a result, with its source anchors. | 由你从结果中保存，附带出处。 |  |

## Errors and empty states

| key | English | 中文 | notes |
|---|---|---|---|
| `err.term` | Enter the term first. | 请先输入术语。 | Field errors say what to do, with no apology. |
| `err.note` | Write a note first. | 请先写下笔记。 |  |
| `err.se` | Write one step in your own words first. | 请先用自己的话写下一步。 |  |
| `err.attempt` | Write a few words: your answer, or where you get stuck. | 写几个字：你的答案，或者卡住的地方。 |  |
| `err.tb` | Write at least a sentence or two first. | 请先写至少一两句话。 |  |
| `err.fu` | Answer the question first. | 请先回答问题。 |  |
| `err.check` | Write your answer first. | 请先写下你的回答。 |  |
| `empty.noCardsState` | No cards in this state. | 没有处于这个状态的卡片。 |  |
| `empty.noCardsSource` | No cards yet. Mark a passage you do not understand to make one. | 还没有卡片。选中看不懂的段落，点“没看懂”即可生成。 |  |
| `empty.pane` | Select text to translate it, explain it or ask about it. Results appear here, beside the text. | 选中文字即可翻译、解释或提问，结果会显示在正文旁边。 |  |
| `empty.noRelated` | Nothing related in your other sources. | 你的其他资料中没有相关内容。 |  |
| `empty.ocr` | The text read from these photos is not in the prototype. In the app it shows here, for you to verify against the photos. | 原型里没有这些照片识别出的文字。在正式应用中，文字会显示在这里，供你对照照片核对。 |  |
| `empty.noText` | This source has no text yet. Import arrives in milestone M1. | 这份资料还没有文字。导入功能将在 M1 阶段加入。 |  |
| `empty.noKeyPoints` | This sample card has no stored key points, so the prototype cannot grade it. Try the elasticity cards. | 这张示例卡片没有保存要点，原型无法批改。请试试弹性相关的卡片。 |  |
| `empty.noKeyPointsCheck` | This sample card has no stored key points, so the prototype cannot grade it. | 这张示例卡片没有保存要点，原型无法批改。 |  |
| `err.clipboard` | This browser blocked the clipboard. Select the text and copy it from the browser menu. | 浏览器阻止了剪贴板。请选中文字，从浏览器菜单中复制。 |  |
| `err.ladderAttempt` | Write your attempt first. Levels 3 and 4 open after it. | 请先写下你的尝试，之后开放第 3、4 级。 |  |
| `err.ladderOrder` | Each level opens after the one before. | 每一级都要在上一级之后打开。 |  |

## Snackbars

| key | English | 中文 | notes |
|---|---|---|---|
| `snack.termLocked` | Term locked: later translations use `{t}`. | 术语已锁定：之后的翻译都用`{t}`。 | After Lock term in the glossary. |
| `snack.termUnlocked` | Term unlocked. | 术语已取消锁定。 |  |
| `snack.termLockedNew` | Term locked: `{t}`. | 术语已锁定：`{t}`。 | After Lock term in Add to glossary. |
| `snack.termAdded` | Term added: `{t}`. | 术语已添加：`{t}`。 |  |
| `snack.translated` | Translated page `{page}` with your `{n}` locked term. / Translated page `{page}` with your `{n}` locked terms. | 已翻译第 `{page}` 页，使用了你的 `{n}` 个锁定术语。 | Count: n = 1 / other. After Translate page. |
| `snack.highlighted` | Highlighted as `{m}`. | 已高亮为`{m}`。 |  |
| `snack.find` | Find in this source: keyword search, including Chinese two-character words. | 在这份资料中查找：按关键词搜索，也支持中文双字词。 |  |
| `snack.copied` | Copied. | 已复制。 |  |
| `snack.noteSaved` | Note saved on the original text. It stays when the page is translated again. | 笔记已保存在原文上，重新翻译此页后仍会保留。 |  |
| `snack.seSaved` | Saved with this card. It counts as practice. | 已随卡片保存，计为一次练习。 |  |
| `snack.savedCard` | Saved as a card in Library › Cards. | 已存为卡片，位于“资料库 › 卡片”。 | After Save as card. |
| `snack.questionAdded` | Open question added to the board, owned by you. | 待解决问题已加入看板，由你负责。 |  |
| `snack.foundPartly` | Found 1 passage in `{anchor}` that partly supports this. Attached as evidence. | 在`{anchor}`找到 1 个部分支持这句话的段落，已作为依据附上。 |  |
| `snack.noOther` | No other passages in your library support this. | 你的资料库里没有其他段落支持这句话。 |  |
| `snack.markedOwn` | Marked as your own argument. The export shows it as such. | 已标为你自己的观点，导出时也会这样标注。 |  |
| `snack.resolved` | Resolved with evidence: `{anchor}`. | 已附上依据并解决：`{anchor}`。 |  |
| `snack.reset` | Prototype data reset to the sample course. | 原型数据已重置为示例课程。 |  |
| `snack.fontSet` | Reading font set to `{f}`. | 阅读字体已改为 `{f}`。 |  |
| `snack.generalOn` | General knowledge on: answers can include facts that are not in your sources. | 已开启通用知识：回答可能包含你资料里没有的内容。 |  |
| `snack.generalOff` | Answers use only your sources. | 回答只使用你的资料。 |  |
| `snack.regenerate` | Regenerating never overwrites your corrections. | 重新生成不会覆盖你的修改。 |  |
| `snack.versionPlanned` | Version tracking is planned for milestone M4. The prototype only shows where it appears. | 版本追踪计划在 M4 阶段实现，原型只展示它出现的位置。 |  |
| `snack.badQuestion` | Flagged. A flagged question is not asked again and goes into the evaluation set. | 已标记。这道题不会再出现，并会加入评估集。 |  |
| `snack.voice` | Voice input uses on-device speech recognition. You see the transcript and can fix it before it is checked. | 语音输入使用本机语音识别。批改前你可以查看并修改转写的文字。 |  |
| `snack.attach` | Attach to: a note on this passage, a card, or a draft paragraph. | 可附加到：这一段的笔记、一张卡片，或草稿中的一段。 |  |
| `snack.correction` | Your correction is used wherever this text appears. | 凡是出现这段文字的地方，都会使用你的修改。 | Research 03: tell the student what a correction changes. |
| `snack.compare` | Compare lists where two passages agree, differ, or cover something only one has. Planned for milestone M4. | 对比会列出两段内容的相同点、不同点和各自独有的内容。计划在 M4 阶段实现。 |  |
| `snack.export` | Export as Markdown or PDF with numbered references, or as a project bundle for your group. | 导出为带编号引用的 Markdown 或 PDF，或导出项目包分享给小组。 |  |
| `snack.paste` | Paste chat or meeting notes. The app proposes open questions, and you confirm each one. | 粘贴聊天或会议记录，应用会提出待解决问题，由你逐条确认。 |  |
| `snack.testConn` | The prototype makes no network calls. In M1 this checks the key and loads the model list with image-input and structured-output flags. | 原型不会联网。从 M1 阶段起，这里会检查密钥，并加载模型列表，标明是否支持图片输入和结构化输出。 |  |
| `snack.models` | Models are chosen from the provider’s list, which loads after Test connection (milestone M1). The prototype has no list to choose from. | 模型要从服务商的列表中选择，列表在“测试连接”后加载（M1 阶段）。原型里没有可选的列表。 |  |
| `snack.cap.import` | Import arrives in milestone M1 (text PDFs first). This prototype uses the sample chapter. | 导入功能将在 M1 阶段加入（先支持文字版 PDF）。原型使用示例章节。 |  |
| `snack.cap.photo` | Photographing pages arrives with on-device text recognition in M2. | 拍摄页面将随本机文字识别在 M2 阶段加入。 |  |
| `snack.cap.note` | Typed notes arrive in M1. They become a source you can mark and ask about. | 输入笔记将在 M1 阶段加入。笔记会成为一份资料，可以标记和提问。 |  |
| `snack.cap.problem` | Problem capture is planned for M3: the app finds the cards and passages that help. | 录入题目计划在 M3 阶段实现：应用会找出有帮助的卡片和段落。 |  |
| `snack.cap.camera` | Camera look-up is planned for M3: point at a printed page to find it in your sources. | 相机查找计划在 M3 阶段实现：对准纸质页面，即可在你的资料中找到它。 |  |

## Student test panel (participant-facing parts)

| key | English | 中文 | notes |
|---|---|---|---|
| `test.task1.s1` | Open “Chapter 5: Elasticity”. Find the paragraph you highlighted in yellow and show its Chinese translation. | 打开《Chapter 5: Elasticity》。找到你用黄色高亮的段落，显示它的中文译文。 | Read aloud to the participant. The moderator’s own text in the panel stays English. |
| `test.task2.s1` | In the same chapter, mark the paragraph about the straight-line demand curve as confusing, then ask for a hint. | 在同一章中，把讲直线型需求曲线的段落标为“没看懂”，然后查看提示。 |  |
| `test.task1.s2` | Open “Chapter 5: Elasticity”. Find the paragraph you highlighted in pink and show its Chinese translation. | 打开《Chapter 5: Elasticity》。找到你用粉色高亮的段落，显示它的中文译文。 |  |
| `test.task2.s2` | In the same chapter, mark the paragraph about total revenue as confusing, then ask for a hint. | 在同一章中，把讲总收益的段落标为“没看懂”，然后查看提示。 |  |
| `test.agree` | How much do you agree? 1 = strongly disagree, 7 = strongly agree. | 你在多大程度上同意？1 = 非常不同意，7 = 非常同意。 | UNVALIDATED DRAFT translation of the VisAWI-S instructions: needs back-translation before use. |
| `test.v1` | Everything goes together in this app. | 这个应用里的一切都很协调。 | VisAWI-S item 1 (adapted to “app”). UNVALIDATED DRAFT: needs forward and back-translation before use. |
| `test.v2` | The layout is pleasantly varied. | 这个布局富于变化，令人愉快。 | VisAWI-S item 2. UNVALIDATED DRAFT: needs back-translation. |
| `test.v3` | The color composition is attractive. | 这个配色很有吸引力。 | VisAWI-S item 3. UNVALIDATED DRAFT: needs back-translation. |
| `test.v4` | The layout appears professionally designed. | 这个布局看起来是专业设计的。 | VisAWI-S item 4. UNVALIDATED DRAFT: needs back-translation. |
| `test.disagree` | strongly disagree | 非常不同意 | UNVALIDATED DRAFT (VisAWI-S anchors). |
| `test.agreeEnd` | strongly agree | 非常同意 | UNVALIDATED DRAFT (VisAWI-S anchors). |
| `test.difficulty` | Overall, how easy or difficult were the tasks? | 总的来说，这些任务容易还是难？ | Single-item difficulty rating. UNVALIDATED DRAFT translation. |
| `test.veryDifficult` | very difficult | 非常难 |  |
| `test.veryEasy` | very easy | 非常容易 |  |
| `test.change` | What would you change? | 你会改动哪里？ |  |
| `test.aiLook` | Did anything on these screens look or read as if an AI tool made it? What? | 这些界面上有没有哪里看起来或读起来像是 AI 工具做的？是哪里？ | Research 03 section 8. UNVALIDATED DRAFT translation. |
| `test.prefer` | Which version would you rather use for studying? | 学习时你更愿意用哪个版本？ |  |
| `test.first` | The first one | 第一个 |  |
| `test.second` | The second one | 第二个 |  |
| `test.why` | Why? | 为什么？ |  |
