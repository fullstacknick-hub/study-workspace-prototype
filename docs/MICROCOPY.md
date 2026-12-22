# Microcopy: English and Simplified Chinese

This is the word list for the study app's interface (the "chrome"): labels, buttons, headings, states, messages and the help text around them. The prototype reads it from `prototype/js/i18n.js`. That file has one row per string, with the same keys, in the same order and under the same section headings as the tables below. The English column is the base English, en-SG. The few strings that differ in US English are in the table at the end, which matches the `US` map in the same file. Change both files together.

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
21. **Fonts.** The Chinese UI uses "Noto Sans SC" for text and "Noto Serif SC" for headlines, with system fonts as a fallback and no extra letter spacing. This applies to the interface only. The reading surface, project drafts and font-test passages keep their own reading fonts. English content inside the Chinese UI keeps the Latin stack.

### Keeping the list honest

- **Questionnaire items are drafts.** Rows in the student test section that translate the VisAWI-S, its instructions, anchors and the difficulty item are **unvalidated drafts**. They need forward and back-translation by two independent translators, and reconciliation, before any study uses the Chinese version. Until then, run the questionnaire in English or report the Chinese results as exploratory.
- **What stays English.** Leave these in English and keep them out of this list:
  - the prototype's harness bar;
  - the text of the test panel, except what the participant reads;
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
| `flag.checkDue` | Check due | 待自测 | Flag, never a state. Short form of 闭卷自测 (check without help). |
| `flag.sourceChanged` | Source changed | 资料有更新 | Flag. 资料 is the word for an imported source everywhere. |
| `flag.setByYou` | Set by you | 你已手动设定 | Flag after an override. Same pattern as 你已修改 (Edited by you): says who did it. Rejected: 已由你设定 (stiff passive). |
| `help.hint` | Hint | 提示 | Help ladder level 1. The standard word; free. The ladder as a whole is 分级提示. |
| `help.pointer` | Pointer | 定位原文 | Help ladder level 2: points to the student’s own passages. Rejected: 线索 (a clue, overlaps 提示), 指路 (too vague about where). |
| `help.step` | One step | 只讲一步 | Help ladder level 3. Rejected: 下一步 (reads as the wizard button Next), 一步 (too terse). |
| `help.full` | Full explanation | 完整解答 | Help ladder level 4. 解答 (an answer worked out), so 讲解 stays the student’s own teach-back. |
| `action.dontGet` | I don’t get this | 没看懂 | Selection toolbar, first item. First person and colloquial like the English; 3 characters fit the toolbar. Sets the state 没看懂. |
| `action.stillDontGet` | I still don’t get this | 还是没看懂 | Universal exit on every explanation and answer. Built on the same words. |
| `ai.translation` | AI translation | AI 翻译 | Role label, once per page in Both. From research 03 (AI-4). |
| `ai.editedByYou` | Edited by you | 你已修改 | Marker on a corrected translation. Research 03 (AI-5): says who edited. Rejected: 已由你修改 (stiff passive). |
| `ai.showOriginal` | Show AI original | 查看 AI 原译 | Link beside Edited by you. 原译 (the original translation), short and exact. |
| `ai.showYours` | Show your version | 查看你的版本 | The same link once the AI original is showing. |
| `ai.showingOriginal` | Showing AI original | 正在显示 AI 原译 | Screen-reader state of the link once the AI original is showing (signature sheet, b). |

## AI role labels and cautions

| key | English | 中文 | notes |
|---|---|---|---|
| `role.hint` | AI hint | AI 提示 | Role label on help level 1 output. Every role label is AI + the role, with a space. |
| `role.pointer` | AI pointer | AI 定位原文 | Role label on help level 2. |
| `role.step` | AI one step | AI 讲一步 | Role label on help level 3. |
| `role.full` | AI full explanation | AI 完整解答 | Role label on help level 4. |
| `role.card` | AI-proposed card | AI 建议的卡片 | Card head, cards the model proposed. |
| `role.question` | AI question | AI 出题 | Practice question header. |
| `role.check` | AI check | AI 批改 | Result of a teach-back or check. 批改 (marking) is what students call grading. |
| `role.explain` | AI explanation | AI 解释 | Explain in context result. |
| `role.breakdown` | AI breakdown | AI 拆解 | Sentence breakdown result. |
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
| `common.back` | Back | 返回 | Top of a page below another page that has no name of its own. |
| `common.backTo` | Back to `{s}` | 返回`{s}` | Top of a page opened from Today, Library or Projects. The section’s name follows the word. |
| `common.close` | Close | 关闭 | Dialog, sheet and pane action. |
| `common.cancel` | Cancel | 取消 |  |
| `common.save` | Save | 保存 |  |
| `common.ok` | OK | 知道了 | Snackbar dismiss. 知道了 is what Chinese apps put on a notice; 确定 reads as confirming an action. |
| `common.undo` | Undo | 撤销 | In a notice, after something was deleted. Puts all of it back. |
| `common.more` | More | 更多 |  |
| `common.next` | Next | 下一张 | Next card in a review (top bar). 下一张 because it moves to the next card. |
| `common.start` | Start | 开始 |  |
| `common.open` | Open | 打开 |  |
| `common.none` | None | 无 |  |
| `common.noneYet` | None yet | 暂无 |  |
| `common.you` | You | 你 | The student, in member lists and owners. |
| `common.result` | Result | 结果 |  |
| `common.details` | Details | 详情 |  |
| `common.source` | Source | 出处 | Label over one cited passage. |
| `common.yourNote` | Your note: `{note}` | 你的笔记：`{note}` | Card head, reader margin mark. A note is 笔记 everywhere, never 备注. |
| `lang.en` | English | 英文 | Answer-language picker and column heads. |
| `lang.zh` | 中文 | 中文 |  |

## Navigation

| key | English | 中文 | notes |
|---|---|---|---|
| `nav.today` | Today | 今天 | Destination 1 and its top bar. Not 今日 (more formal) or 我的一天 (a persona-like phrase). |
| `nav.library` | Library | 资料库 | Destination 2. 资料 is the student’s own material; 图书馆 would mean the university library. |
| `nav.projects` | Projects | 项目 | Destination 3. |
| `nav.main` | Main | 主导航 | Screen-reader name of the list of sections: in the masthead on tablets, in the bottom bar on phones. |
| `nav.settings` | Settings | 设置 |  |
| `nav.capture` | Add | 添加 | In the masthead: opens the ways to bring in a file, a photo or a note. Rejected: Capture (unusual for importing a file), 采集 (data collection), 捕获 (literal). |
| `nav.progress` | Progress | 进度 |  |

## Today

| key | English | 中文 | notes |
|---|---|---|---|
| `today.due` | Due today | 今天要复习 | Screen readers: the list of cards on Today. |
| `today.startReview` | Start review | 开始复习 | Primary action, under the card that comes first. |
| `today.goOn` | Continue the review | 接着复习 | In its place when some cards of today are done. |
| `today.again` | Next: `{date}` | 下次：`{date}` | Beside a reviewed card. The date can be the word “tomorrow”. |
| `today.tomorrow` | tomorrow | 明天 | In place of a date. |
| `today.next` | Next dates | 接下来 | Over the coming days with their number of cards. |
| `today.on` | `{date}`: `{cards}` | `{date}` `{cards}` | One of them. Joined by a comma. |
| `today.nothingNext` | No dates yet. | 还没有排上日期。 |  |
| `today.reviewedToday` | Reviewed today | 今天复习了 | Over the cards that were answered today, each with its new state and its next day. |
| `today.continue` | Continue reading | 继续阅读 | The next step when no card is left: the source that was open last. |
| `today.upToDate` | Nothing to review today | 今天没有要复习的 | Today, nothing due and nothing done. A status, not praise. |
| `today.doneCount` | `{n}` card reviewed today / `{n}` cards reviewed today | 今天的 `{n}` 张都复习完了 | Count: n = 1 / other. The end of a review: says what is done. |
| `today.noCards` | No cards yet | 还没有卡片 | Today with sources but no card. |
| `today.emptyCards` | While you read, select a passage you do not understand and press “I don’t get this”. It comes back here. | 阅读时选中看不懂的地方，点“没看懂”，它就会回到这里。 |  |
| `today.empty` | Start with your own material | 从你自己的资料开始 | Today without any source. |
| `today.emptyText` | Add a file or paste text, read it, and mark what you do not understand. | 添加文件或粘贴文字，读一读，把看不懂的地方标出来。 |  |
| `today.addFirst` | Add material | 添加资料 |  |
| `today.toWork` | `{n}` task waiting for you / `{n}` tasks waiting for you | 有 `{n}` 个任务等你处理 | Count: n = 1 / other. The next step when no card is left and a project waits. Opens Projects. |

## Why a card is on Today

| key | English | 中文 | notes |
|---|---|---|---|
| `due.check` | Check today | 今天自测 | Bold, in the margin beside the card. One of these stands beside every card of Today. |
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
| `cap.import` | Import a file | 导入文件 | First part of the page Add. |
| `add.kinds` | PDF, Word, PowerPoint, plain text or Markdown, up to 50 MB. | PDF、Word、PowerPoint、纯文本或 Markdown，不超过 50 MB。 |  |
| `add.choose` | Choose a file | 选择文件 | The main button of the page Add. |
| `add.drop` | You can also drop a file here. | 也可以把文件拖到这里。 | Wide windows only. |
| `add.reading` | Reading `{name}` | 正在读取《`{name}`》 | While a file is read, under the button. |
| `add.readingPage` | Reading `{name}`, page `{n}` of `{total}` | 正在读取《`{name}`》，第 `{n}`/`{total}` 页 | A PDF is read page by page. |
| `add.stop` | Stop | 停止 | Beside it. |
| `add.paste` | Paste text | 粘贴文字 | Second part of the page Add, and the name of its field. |
| `add.next` | Next | 下一步 | From the pasted text to the page that shows what was found. common.next is the next card. |
| `add.more` | Other ways | 其他方式 | Third part of the page Add. |
| `cap.note` | New note | 新建笔记 | A way to add. Also the title of the form of a new note. |
| `cap.noteSub` | Typed in the app | 在应用内输入 |  |
| `cap.problem` | A problem to solve | 不会做的题 |  |
| `cap.problemSub` | Find the cards and passages that help | 找出有帮助的卡片和段落 |  |
| `cap.photo` | Photograph pages | 拍照导入 |  |
| `cap.photoWhy` | Text in photos cannot be read yet. Type or paste the text, or choose a PDF whose text can be selected. | 现在还读不出照片里的文字。可以输入或粘贴文字，或者选一份能选中文字的 PDF。 | The reason. The row is marked Not available. |
| `cap.camera` | Look up with the camera | 拍一下找原文 |  |
| `cap.cameraWhy` | Finding a printed page with the camera is not possible yet. In the library you can search for a sentence of the page. | 现在还不能用相机找原文。可以在资料库里搜书页上的一句话。 | The reason. The row is marked Not available. |
| `add.failed` | `{name}` was not added. | 《`{name}`》没有添加。 | First sentence of a failed import. The reason follows in a line of its own. |
| `add.failedText` | The text was not added. | 这段文字没有添加。 | The same for pasted text. |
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
| `add.errMany` | Add one file at a time. | 一次只能添加一个文件。 |  |
| `add.errFull` | There is no room left in this browser’s storage. Nothing was changed. Delete a source you no longer need, or add a shorter part. | 浏览器的存储空间不够了，什么都没有改动。请删除不再需要的资料，或者只添加其中一部分。 | A source or a course could not be saved. |
| `add.title` | Add material | 添加资料 | Title of the page that shows what was found. |
| `add.found` | Text to add | 要添加的文字 | Over the first lines of it. |
| `add.kept` | Only this text is kept. The file itself and its pictures are not. | 只保存这些文字，不保存文件本身和其中的图片。 | Before the student adds it. |
| `add.cut` | The file has no page numbers, so the text was divided into pages by its length. | 文件没有页码，所以按长度分了页。 |  |
| `add.blank` | `{n}` page has no text that can be read. / `{n}` pages have no text that can be read. | 有 `{n}` 页读不到文字。 | Count: n = 1 / other. |
| `add.lost` | What was read is not kept until you add it. Choose the file or go on with the text again. | 没有添加的内容不会保留。请重新选择文件，或者从粘贴的文字继续。 | On this page after a reload. |
| `add.back` | Change the text | 修改文字 |  |
| `add.do` | Add | 添加 | The main button. |
| `add.errCourse` | Choose a course, or make a new one. | 请选一门课程，或者新建一门。 |  |
| `snack.added` | Added. | 已添加。 |  |
| `snack.pasteLost` | This text could not be kept. Add it before you close the page. | 这段文字没能暂存，请在关闭页面前添加。 | While the student types in the field of pasted text and the storage is full. |
| `src.ownPdf` | PDF | PDF | Kind of an added source, under its title. |
| `src.ownWord` | Word document | Word 文档 |  |
| `src.ownSlides` | PowerPoint slides | PowerPoint 幻灯片 |  |
| `src.ownText` | Text file | 文本文件 |  |
| `src.ownPaste` | Pasted text | 粘贴的文字 |  |
| `src.delete` | Delete source | 删除资料 | On the page of a source the student added. |
| `snack.srcDeleted` | Deleted `{name}`. Your cards and notes from it stay. | 已删除`{name}`。由它做的卡片和笔记还在。 | With Undo beside it. |
| `course.new` | New course | 新建课程 | A word beside the courses, and the title of the form. |
| `course.edit` | Edit course | 修改课程 | A word under the name of a course in Library, and the title of the form. |
| `course.name` | Name | 名称 |  |
| `course.short` | Short name (optional) | 简称（选填） |  |
| `course.shortHint` | Shown beside your cards and in the list of courses. | 显示在卡片旁边和课程选项里。 |  |
| `course.code` | Course code (optional) | 课程代码（选填） |  |
| `course.examDate` | Exam date (optional) | 考试日期（选填） |  |
| `course.examHint` | When several cards are due, the course with the nearest exam comes first. | 同一天要复习的卡片，考试近的课程排在前面。 |  |
| `course.noExam` | Clear | 清除 | Beside the date. |
| `course.exam` | exam on `{date}` | `{date}`考试 | Beside the code of a course. |
| `course.errName` | Enter the name of the course. | 请填写课程名称。 |  |
| `course.errDate` | Enter the whole date, or clear it. | 请填写完整的日期，或者清除。 |  |
| `course.delete` | Delete course | 删除课程 |  |
| `course.fullQ` | `{name}` cannot be deleted | 不能删除`{name}` | Instead of the question, when something is in the course. |
| `course.fullText` | A course can be deleted when nothing is in it. In it now: | 课程里没有内容时才能删除。现在里面有： | A list with the numbers follows. |
| `snack.courseSaved` | Course saved. | 课程已保存。 |  |
| `own.title` | Start with your own material | 从你自己的资料开始 | A choice on the first page, and in Settings for those who are on the sample course. |
| `own.text` | Without the sample course: add a file or paste text. | 不带示例课程，先添加文件或粘贴文字。 |  |
| `own.goOn` | You continue with your own material. If you create an account later, you can take what you did with you. | 接着用自己的资料学。以后注册，可以把学过的内容带过去。 | Instead of acc.leadText, when the guest has begun with own material. |
| `own.q` | Start without the sample course? | 不带示例课程，重新开始？ |  |
| `own.warn` | Everything done so far under this name on this device is cleared: courses, sources, cards, notes, projects and answers. This cannot be undone. | 这台设备上目前这个身份下的课程、资料、卡片、笔记、项目和作答都会清除，不能恢复。 |  |
| `own.keep` | To keep it, create an account first and take it along. | 想保留的话，先注册账号，把内容带过去。 | For the guest only. |
| `own.yes` | Clear and start | 清除并开始 |  |
| `empty.lib` | No material yet. Add a file or paste text, and you will find it here under its course. | 还没有资料。添加文件或粘贴文字后，会按课程排在这里。 |  |
| `empty.course` | No sources in this course yet. | 这门课程还没有资料。 |  |
| `empty.cards` | No cards yet. While you read, mark a passage you do not understand, and it becomes a card. | 还没有卡片。阅读时把看不懂的段落标为“没看懂”，就会生成卡片。 |  |
| `empty.terms` | No terms yet. While you read, select a word and add it to the glossary. | 还没有术语。阅读时选中一个词，就能加进术语表。 |  |
| `empty.projects` | No group projects yet. | 还没有小组项目。 |  |
| `empty.progress` | No progress to show yet. It begins with the first card you mark while reading. | 还没有进度可看。阅读时标出第一张卡片后，就从那里开始。 |  |
| `empty.graph` | Nothing to show yet. Your sources, cards, terms and notes will appear here with their links. | 图谱还是空的。有了资料、卡片、术语和笔记，它们和相互的链接会出现在这里。 |  |
| `empty.toSources` | Go to your sources | 去看资料 | The next step where cards or terms are missing. |
| `empty.notRelated` | No related passages for this passage yet. | 这一段还没有相关段落。 | Nothing was prepared for it; empty.noRelated says that nothing was found. |

## Daily reading and articles in the library

| key | English | 中文 | notes |
|---|---|---|---|
| `art.daily` | Daily reading | 每日阅读 | The second part of Today, and the title of the page with all articles. |
| `art.until` | Articles as of `{date}` | 内容截至 `{date}` | The day the articles were collected. They are a fixed set, so the app must not look as if it were live. |
| `art.press` | World news | 国际新闻 | The three sections. |
| `art.academic` | Academic | 学术资料 |  |
| `art.news` | Research news | 科研新闻 |  |
| `art.minutes` | `{n}` min read | 约 `{n}` 分钟 | Reading time, from the length of the article. |
| `art.all` | All `{n}` article / All `{n}` articles | 全部 `{n}` 篇 | Count: n = 1 / other. Under the three sections. Opens the page with all articles. |
| `art.savedCount` | `{n}` saved | 收藏 `{n}` 篇 | Beside it, once something is saved. |
| `art.count` | `{n}` article / `{n}` articles | `{n}` 篇 | Count: n = 1 / other. |
| `art.show` | Show | 显示 | Screen-reader name of the choice of a section. |
| `art.saved` | Saved | 已收藏 | Choice of the saved articles, and the mark on a saved one. |
| `art.noneSaved` | No saved articles yet. Choose Save on an article to keep it here. | 还没有收藏的文章。在文章里点“收藏”，就会留在这里。 |  |
| `art.order` | The closer an article is to your courses, the higher it stands. If you like or save one, others from the same course move up a little the next day. | 和你的课程越相关，排得越靠前。喜欢或收藏一篇之后，同一门课的其他文章第二天会再靠前一点。 | Says how the order is made. Only courses, likes and saves count. |
| `art.because` | Because you are taking `{course}` | 因为你在学`{course}` | Shown only when words of the course really stand in the article. |
| `art.for` | For `{course}` | 与`{course}`有关 | The same reason in a list, short, after the reading time. |
| `art.matched` | Words from your course in this article: `{words}` | 文中和这门课有关的词：`{words}` | Under the reason, on the article’s page. |
| `art.by` | By `{names}` | 作者：`{names}` |  |
| `art.byMore` | By `{names}` and others | 作者：`{names}` 等 | More than three authors. |
| `art.read` | Read on the original site | 去原站阅读 |  |
| `art.outside` | Opens `{host}` in a new tab. | 会在新标签页打开 `{host}`。 | Says that the link leaves the app, and where to. |
| `art.like` | Like | 喜欢 | On or off. The word stays the same, weight and a green rule show that it is on. |
| `art.save` | Save | 收藏 | Not 保存, which keeps what was typed. |
| `art.summary` | Summary | 摘要 |  |
| `art.ours` | This summary was written for this app. It is not the article’s own text. | 摘要是为这个应用写的，不是文章原文。 | Under every summary. It was written by hand for this app, so it has no AI label. |
| `art.credit` | Image: `{credit}` | 图片：`{credit}` | Credit under a picture, as its licence asks. |
| `art.resized` | Made smaller, cropped in lists | 已缩小，列表中有裁切 | Open licences ask to say what was changed. |
| `art.add` | Add to Library | 加入资料库 |  |
| `art.addWhat` | This adds the title, our summary and the link. The article itself is not copied: you can paste the paragraphs you need. | 会存下标题、摘要和原文链接，不会复制文章。需要细读的段落，可以自己粘贴进来。 |  |
| `art.course` | Which course is it for? | 放进哪门课程？ |  |
| `art.addTo` | Add | 加入 |  |
| `art.inLibrary` | In your library, `{course}`. | 已在资料库，属于`{course}`。 |  |
| `snack.artSaved` | Saved. Find it in Daily reading, under Saved. | 已收藏，在“每日阅读”的“已收藏”里。 |  |
| `snack.artAdded` | Added to Library, `{course}`. | 已加入资料库，放在`{course}`。 |  |
| `src.article` | Article, `{s}` | 文章，`{s}` | Kind of source, with the name of the site. |
| `lib.countParas` | `{n}` pasted paragraph / `{n}` pasted paragraphs | 粘贴了 `{n}` 段 | Count: n = 1 / other. Size of an article in the library. |
| `anchor.article` | `{title}`, paragraph `{para}` | `{title}`，第 `{para}` 段 | An article has no pages. |
| `anchor.summary` | `{title}`, summary | `{title}`，摘要 | So that a summary is never taken for the original. |
| `anchor.gone` | A passage that was deleted | 已删除的段落 | In place of a source whose passage the student deleted. |
| `paste.own` | Pasted from the original | 粘贴的原文 | Heading over the paragraphs the student copied into an article. |
| `paste.count` | `{n}` paragraph / `{n}` paragraphs | `{n}` 段 | Count: n = 1 / other. |
| `paste.tap` | Tap a paragraph to translate, change or delete it. Select words to highlight them, or press “I don’t get this” to make a card. | 点一下段落，可以写译文、修改或删除。选中文字可以高亮；点“没看懂”，会生成一张卡片。 | Over the pasted paragraphs of an article. The only place that says they can become cards. |
| `paste.title` | Paste paragraphs from the original | 粘贴原文段落 |  |
| `paste.why` | The app does not copy articles. Open the original, copy the paragraphs you want to study and paste them here. What you paste stays on this device. | 应用不会复制文章原文。打开原文，复制想细读的段落，粘贴到这里。粘贴的内容只存在这台设备上。 |  |
| `paste.label` | Text, with an empty line between paragraphs | 原文，段落之间空一行 |  |
| `paste.add` | Add paragraphs | 添加段落 |  |
| `paste.change` | Change paragraph | 修改这一段 | Opens the pasted text to correct or delete it. |
| `paste.delete` | Delete paragraph | 删除这一段 |  |
| `err.paste` | Paste a paragraph first. | 请先粘贴一段文字。 |  |
| `snack.pasted` | `{n}` paragraph added. / `{n}` paragraphs added. | 已添加 `{n}` 段。 | Count: n = 1 / other. |
| `reader.noTr` | No translation yet. | 还没有译文。 | In the place of a translation that does not exist. |
| `reader.writeTr` | Write a translation | 写译文 |  |
| `reader.changeTr` | Change translation | 修改译文 |  |
| `reader.ownTr` | Your translation | 你写的译文 | Label of a translation the student wrote. Never AI translation. |
| `reader.oldTr` | Your translation from before the change: `{text}` | 修改这一段之前，你写的译文：`{text}` | Under “No translation yet”, when a change switched the language of the paragraph. |
| `reader.trZh` | In Chinese | 中文译文 | Field for the student’s translation of an English paragraph. |
| `reader.trEn` | In English | 英文译文 | The same for a Chinese paragraph. |
| `task.translationEn` | Translate paragraph `{para}` of `{anchor}` into English, with your `{n}` locked terms | 把`{anchor}`的第 `{para}` 段译成英文，使用你锁定的 `{n}` 个译法 | Task line for a Chinese original. |
| `task.translationManyEn` | Translate `{k}` paragraphs of `{title}` into English, with your `{n}` locked terms | 把《`{title}`》的 `{k}` 段译成英文，使用你锁定的 `{n}` 个译法 |  |
| `rv.clear` | Explained clearly | 讲清了 | The student’s own verdict on a card without key points. Both answers look the same, so neither is suggested. |
| `rv.notYet` | Not clear yet | 还没讲清 |  |
| `rv.judge` | Was your explanation clear? | 你讲清了吗？ | In place of “Compare it with your source” when the passage was deleted. |
| `rv.noSource` | The passage for this card was deleted, so there is nothing to compare with. | 这张卡片对应的段落已经删除，没有原文可以对照。 | On the same page, in place of the source. |
| `rv.selfClear` | You judged it clear | 你觉得讲清了 | Title after the verdict. |
| `rv.selfNotYet` | You judged it not clear yet | 你觉得还没讲清 |  |
| `rv.unknown` | Not explained yet | 还没讲出来 | Title after “I don’t know”, on a card without key points. |
| `rv.self` | Judged by you | 自评 | In the history of a card, beside a change that the student’s own verdict made. |
| `why.tbPassSelf` | Explained: you judged your explanation clear. First check without help on `{date}`. | 能讲清：你觉得自己讲清了。首次自测在 `{date}`。 |  |
| `why.tbFailSelf` | Practising: you judged your explanation not clear yet. | 练习中：你觉得还没讲清。 |  |
| `why.checkFailedSelf` | Back to practising: you judged that you could not explain it yet. | 回到“练习中”：你觉得自己还讲不清。 |  |

## Card

| key | English | 中文 | notes |
|---|---|---|---|
| `card.title` | Card | 卡片 |  |
| `card.review` | Review · `{i}` of `{total}` | 复习 · 第 `{i}`/`{total}` 张 | Top bar during a review. |
| `rv.place` | `{i}` of `{total}` | 第 `{i}`/`{total}` 张 | The same in the margin. |
| `card.changeState` | Change state | 更改状态 | Title of the dialog where the student sets the state. Its button says Change (更改), the same verb. |
| `card.history` | History (`{n}`) | 记录（`{n}`） |  |
| `card.passageIDontGet` | Passage I don’t get: `{q}` | 没看懂的段落：`{q}` | Text of a card made from I don’t get this (the quote stays in the source language). |
| `card.savedExplain` | Explain in your own words: `{q}` | 用自己的话讲：`{q}` | Text of a card saved from a result. |
| `card.savedBreakdown` | Break down this sentence: `{q}` | 拆解这句话：`{q}` |  |
| `card.savedCalc` | Work out the elasticity in: `{q}` | 算出其中的弹性：`{q}` |  |
| `card.savedAsk` | Question about: `{q}` | 关于这段的问题：`{q}` |  |

## Help ladder

| key | English | 中文 | notes |
|---|---|---|---|
| `help.title` | Help | 分级提示 | Heading over the ladder: hints in levels. 提示 alone is level 1. Rejected: 求助 (reads as asking a person for rescue). |
| `help.hint.desc` | Points the way, no answer | 指个方向，不给答案 |  |
| `help.pointer.desc` | Your own passages on this | 你的资料里讲到这一点的段落 |  |
| `help.step.desc` | Only the next step | 只讲接下来的一步 |  |
| `help.full.desc` | A complete answer with sources | 完整的答案，附出处 |  |
| `help.show` | Show | 查看 | Trailing button of the next level. |
| `help.afterAttempt` | After your attempt | 写下想法后可看 |  |
| `help.afterLevel` | After level `{n}` | 看过第 `{n}` 级后可看 |  |
| `help.rule` | Help never lowers this card’s state. While help is open, an answer counts as practice, not as a check. | 看提示不会降低这张卡片的状态。看着提示作答只算练习，不算自测。 | Shown before the ladder is used (research 04). |
| `help.noCanned` | No help for this passage yet. | 这一段还没有提示。 | In the answer area of a level that has no text. |
| `help.attemptFirst` | Your attempt first | 先写写你的想法 | 想法, not 尝试: 尝试 as a noun is translated English. |
| `help.attemptHow` | Write your best answer, or the point where you get stuck. Levels 3 and 4 open after this. | 写下你的答案，或者卡在哪里。写完就能看第 3、4 级。 |  |
| `help.attemptLabel` | Attempt | 你的想法 |  |
| `help.saveAttempt` | Save attempt | 保存想法 |  |
| `help.yourAttempt` | Your attempt: `{text}` | 你的想法：`{text}` |  |
| `help.seTitle` | Now explain one step of it in your own words | 现在用自己的话讲一讲其中一步 | Self-explanation after Full explanation. |
| `help.seLabel` | One step, your words | 用自己的话讲一步 |  |
| `help.seSaved` | Saved with this card: `{text}` | 已随卡片保存：`{text}` |  |

## Practice

| key | English | 中文 | notes |
|---|---|---|---|
| `practice.title` | Practice question | 练习题 |  |

## Teach-back

| key | English | 中文 | notes |
|---|---|---|---|
| `tb.fuMiss` | Your answer to the follow-up did not use the idea yet. | 追问的回答里还没有用到这个要点。 |  |

## Check without help

| key | English | 中文 | notes |
|---|---|---|---|

## Card page

One question on a page: write, submit, see your own sentences marked, then only what is missing. These rows replace the older practice, teach-back and check wording. The Android app still shows that older wording until it is brought in line.

| key | English | 中文 | notes |
|---|---|---|---|
| `rv.write` | Explain it in your own words… | 用自己的话讲讲看…… | Label of the answer field. Says the one thing to do; the only instruction on the page. |
| `rv.submit` | Submit | 提交 |  |
| `rv.forgot` | I don’t know | 不会 | On every page that waits for an answer. Counts as not passed. |
| `rv.follow` | One more question | 再问一个问题 | Every key point is there; opens the follow-up. |
| `rv.again` | Explain again | 再讲一遍 |  |
| `rv.finish` | Done | 完成 | Last card, or a card opened from Library. |
| `rv.score` | You covered `{n}` of `{total}` points | 讲到了 `{n}`/`{total}` 个要点 |  |
| `rv.legend` | The highlighted words cover a point. | 有底色的句子讲到了要点。 | On a phone, over the student’s own answer. On a tablet a note beside each sentence says it. |
| `rv.all` | You covered every point | 要点都讲到了 |  |
| `rv.checkPassed` | You passed the check | 自测通过了 | Headline when a check was answered in full without help. |
| `rv.wondered` | Your question: `{note}` | 你当时的问题：`{note}` | Under the question of a card: what the student wrote when they marked the passage. |
| `rv.points` | What to remember | 要记住的要点 | After 不会, on request: the key points, with no score. |
| `rv.missing` | Still missing | 还差一点 |  |
| `rv.differs` | Your source says otherwise | 原文不是这样说的 | Heading over the source sentence that a wavy-underlined sentence contradicts. |
| `rv.covers` | Covers: `{k}` | 讲到了：`{k}` | Screen readers, on a highlighted sentence. |
| `rv.said` | Covered | 讲到了 | In the margin beside a sentence of the answer; the key point follows on its own line. |
| `rv.compare` | Compare it with your source. Was it clear? | 和原文对照一下，讲清了吗？ | A card with no key points to mark against: the student decides. |
| `rv.passed` | You can explain this | 你讲清楚了 |  |
| `rv.almost` | The follow-up is still open | 追问还没答上 | The follow-up was missed. |
| `rv.nextCheck` | Check again on `{date}`. | `{date}`再自测一次。 |  |
| `rv.nextTomorrow` | Check again tomorrow. | 明天再自测一次。 |  |
| `rv.helped` | You looked at help or a source, so this counts as practice. | 你看过提示或原文，这次算练习。 |  |
| `rv.free` | Practice only. Your next check stays on `{date}`. | 这次只是练习，下次自测仍在 `{date}`。 |  |
| `rv.about` | About this card | 关于这张卡片 |  |
| `rv.moreHelp` | More help | 再给一点提示 | Opens the next level of help. |
| `rv.prevHint` | Previous | 上一条 |  |
| `rv.writeFirst` | Submit an answer first, then you can see the next step. | 先写下想法并提交，才能看下一级。 |  |
| `rv.openBook` | Open in the reader | 在阅读器中打开 |  |

## Back to the source

After a miss: a failed check, 不会, an explanation with points missing, a missed follow-up, a wrong practice answer. The passage opens with the question beside it (js/return-source.js).

| key | English | 中文 | notes |
|---|---|---|---|
| `src.back` | Back to the source | 回到原文 | Main button after a miss. Opens the passage with the question beside it. |
| `src.answer` | Answer again | 回去再答 | Beside the source: back to the same question, with what was written. |
| `src.missed` | `{n}` point missing / `{n}` points missing | 还差 `{n}` 个要点 | Count: n = 1 / other. Headline of the result after a miss. Says how many, not which. |
| `src.missedToo` | `{n}` point is missing too. / `{n}` points are missing too. | 另外还差 `{n}` 个要点。 | Count: n = 1 / other. After the line about the wavy sentence. |
| `src.points` | Show the points | 查看要点 | The missed points, on request. Seeing them is help, so the next answer is practice. |
| `src.wavy` | The sentence with the wavy line does not match your source. | 画波浪线的句子和原文说的不一样。 |  |
| `src.yours` | Your answer | 你的回答 | Heading beside the source. |
| `src.label` | The question you are working on | 正在答的问题 | Screen readers: the part of the page beside or over the source. |
| `src.here` | The passage for your question: `{anchor}` | 这段就是要看的原文：`{anchor}` | Screen readers, on the marked passage. |
| `src.practiceOn` | You looked at help or a source, so this counts as practice. Answer it without them on `{date}`. | 你看过提示或原文，这次算练习。`{date}`合上资料再答一次。 | The card comes back on that day. |
| `src.practice` | You looked at help or a source, so this counts as practice. Explain it once more without them, and the first check comes `{n}` day later. / You looked at help or a source, so this counts as practice. Explain it once more without them, and the first check comes `{n}` days later. | 你看过提示或原文，这次算练习。合上资料再讲清一次，`{n}` 天后自测。 | Count: n = 1 / other. |
| `rv.stuck` | This passage was missed on `{n}` different days. Read it again from the start, or make the question smaller. | 这一段有 `{n}` 天没答全。可以从头再读一遍，也可以把问题改小一点。 | After a miss, on the third day. |
| `rv.rewrite` | Change the question | 改问题 |  |
| `src.again` | A second try counts as practice. Answer it again on `{date}`. | 同一天再答，只算练习。`{date}`再答一次。 | Answered again on the day of a failed check, or of a look at the source, without help this time. |
| `src.old` | You wrote this with help or a source open, so it counts as practice. | 这些内容是看过提示或原文后写的，提交后只算练习。 | Over words of an earlier day that were not submitted. |
| `src.blank` | Start on an empty page | 清空重写 | After src.old. The old words stay in the learning records, and the new answer can count. |
| `src.answered` | You answered the question | 这个问题答上了 | A follow-up answered after looking at the source. The card is not explained yet. |
| `src.quizMiss` | That option is not right. | 这一项不对。 | A wrong practice answer, before the explanation. |
| `src.why` | Show the explanation | 查看解释 |  |
| `src.progress` | Back to the source this week | 本周回过原文的 | Heading in Progress over the cards that sent the student back to their source. |
| `src.times` | `{n}` time / `{n}` times | `{n}` 次 | Count: n = 1 / other. Under a card in Progress. |

## Results and universal exits

| key | English | 中文 | notes |
|---|---|---|---|
| `exit.save` | Save as card | 存为卡片 | Universal exit 1. |
| `exit.attach` | Write a note | 记笔记 | Under an explanation or an answer: a note on its passage. |
| `res.confused` | What is unclear? | 哪里没看懂？ | Sheet after I don’t get this. |
| `res.newCard` | New card | 新卡片 |  |
| `res.haveCard` | You have this card already | 这张卡片已经有了 | In place of New card, when the same words were marked before. |
| `res.noteLabel` | Optional, one sentence | 选填，一句话 |  |
| `res.openCard` | Open card | 打开卡片 |  |
| `res.translation` | Translation | 译文 |  |
| `res.fromGlossary` | From your glossary | 来自你的术语表 |  |
| `res.lockedSuffix` | , locked | ，已锁定 |  |
| `res.cannedFew` | No translation for this selection yet. | 所选文字还没有译文。 | In place of a translation. |
| `res.wrongTr` | Wrong translation | 译文有误 | Correction action inside the AI container (research 03). |
| `res.explain` | Explain in context | 结合上下文解释 |  |
| `res.explainFallback` | No explanation for this passage yet. | 这一段还没有解释。 | In place of an explanation. |
| `res.breakdown` | Sentence breakdown | 长难句拆解 | 长难句 (long, hard sentence) is the word students know from exam preparation. |
| `res.part` | Part | 部分 |  |
| `res.whatItDoes` | What it does | 作用 |  |
| `res.breakdownFew` | No breakdown for this sentence yet. | 这句话还没有拆解。 | In place of a breakdown. |
| `res.ask` | Ask about this passage | 就这一段提问 |  |
| `res.calc` | Calculate | 计算 |  |
| `res.calcSelect` | Select a formula or numbers first. | 请先选中公式或数字。 |  |
| `res.computed` | Computed by the app | 应用计算 | The model reads the expression; the app does the arithmetic. |
| `res.step` | Step | 步骤 |  |
| `res.value` | Value | 数值 |  |
| `res.calcVerdict` | \|E\| = `{abs}`, so demand is <b>`{kind}`</b> over this range. | \|E\| = `{abs}`，因此在这一区间内需求<b>`{kind}`</b>。 | Contains <b> around the verdict. |
| `calc.elastic` | elastic | 富有弹性 | The glossary’s locked translations. |
| `calc.inelastic` | inelastic | 缺乏弹性 |  |
| `calc.unit` | unit elastic | 为单位弹性 | With 为, because it follows 需求 in the calculation line: 需求为单位弹性. |
| `res.addTerm` | Add to glossary | 加入术语表 |  |
| `res.term` | Term | 术语 |  |
| `res.editBefore` | edit before saving | 保存前可修改 |  |
| `res.chinese` | Chinese | 中文译法 |  |
| `res.definition` | Definition | 定义 |  |
| `res.lockThis` | Lock this translation | 锁定这个译法 |  |
| `res.lockThisNote` | Every later translation in this course uses it | 本课程之后的翻译都用这个译法 |  |
| `gloss.lock` | Lock term | 锁定译法 | What is locked is the translation, not the term. Leads to the snackbar Term locked (译法已锁定): same words through the flow. |
| `gloss.unlock` | Unlock term | 取消锁定 | Not 解锁: on the banned promo-word list, and 取消 is the platform verb for undoing a setting. |
| `gloss.locked` | Locked | 已锁定 | Mark of a term in a list. |
| `res.addTermBtn` | Add term | 添加术语 | Add to glossary without locking. |
| `res.note` | Note | 笔记 |  |
| `res.yourNote` | Your note | 你的笔记 |  |
| `res.saveNote` | Save note | 保存笔记 |  |
| `res.related` | Related from earlier | 之前学过的相关内容 |  |
| `res.notes` | Notes and highlights | 笔记和高亮 |  |
| `res.overrideNote` | Your choice is logged and the card shows “Set by you”. The model is not asked again. | 你的选择会记录下来，卡片上会显示“你已手动设定”。AI 不会重新批改。 |  |
| `res.cardState` | Card state | 卡片状态 |  |
| `res.current` | Current state | 当前状态 |  |
| `res.change` | Change | 更改 |  |
| `res.model` | Model: `{m}` | 模型：`{m}` | AI details dialog. |
| `res.task` | Task: `{task}` | 任务：`{task}` | AI details dialog: one sentence naming what was asked of which passage (signature sheet, b). |
| `res.madeOn` | Made on `{date}` and saved with this passage | `{date}`生成，已随这一段保存 | Not “cached” or 缓存 (jargon). |
| `res.termsApplied` | `{n}` locked glossary term applied / `{n}` locked glossary terms applied | 用了 `{n}` 个锁定译法 | Count: n = 1 / other. |
| `res.passagesSent` | Passages sent | 发送给 AI 的段落 |  |
| `task.translation` | Translate paragraph `{para}` of `{anchor}` into Chinese, with your `{n}` locked terms | 把`{anchor}`的第 `{para}` 段译成中文，使用你锁定的 `{n}` 个译法 | Task line for one translated paragraph. |
| `task.translationMany` | Translate `{k}` paragraphs of `{title}` into Chinese, with your `{n}` locked terms | 把《`{title}`》的 `{k}` 段译成中文，使用你锁定的 `{n}` 个译法 | Task line for the column head in Both: the page's paragraphs. |
| `task.hint` | Give one hint for this card, without the answer | 为这张卡片给出一条提示，不给答案 |  |
| `task.pointer` | Find the passages in your own sources that cover this card | 在你自己的资料里找出讲到这张卡片的段落 |  |
| `task.step` | Give only the next step after your attempt | 根据你写的想法，只讲接下来的一步 | Not 下一步, which reads as the Next button. |
| `task.full` | Explain this card in full, with its sources | 完整解答这张卡片，并标出出处 |  |
| `task.card` | Propose a card from `{anchor}` | 根据`{anchor}`建议一张卡片 |  |
| `task.cardNoSource` | Propose a card for this course | 为这门课程建议一张卡片 | An AI-proposed card with no passage yet. |
| `task.question` | Write a practice question from `{anchor}` | 根据`{anchor}`出一道练习题 |  |
| `task.check` | Grade your answer against the card’s key points | 按卡片的要点批改你的回答 |  |
| `task.explain` | Explain the passage you selected in `{anchor}` | 解释你在`{anchor}`选中的段落 |  |
| `task.breakdown` | Break the sentence you selected in `{anchor}` into its parts | 拆解你在`{anchor}`选中的句子 |  |
| `task.expr` | Read the expression in `{anchor}`; the app does the arithmetic | 识别`{anchor}`中的算式，计算由应用完成 |  |
| `task.entry` | Propose a glossary entry from `{anchor}` | 根据`{anchor}`建议一个术语表词条 |  |
| `task.answer` | Answer your question from your own sources only | 只根据你自己的资料回答你的问题 |  |
| `res.regenerate` | Regenerate | 重新生成 |  |
| `sheet.expand` | Expand | 展开 | Word in a sheet’s head. Makes the sheet taller. |
| `sheet.shrink` | Shrink | 收起 | The same word once the sheet is tall. |

## Reader and selection toolbar

| key | English | 中文 | notes |
|---|---|---|---|
| `sel.toolbar` | Selection actions | 选中文字操作 | Screen-reader name. |
| `sel.translate` | Translate | 翻译 | Toolbar item 2. |
| `sel.explain` | Explain | 解释 | Toolbar item 3. The model’s act is 解释; the student’s is 讲解. |
| `sel.more` | More actions | 更多操作 |  |
| `sel.menu` | More selection actions | 选中文字的更多操作 |  |
| `menu.reader` | More page actions | 更多页面操作 |  |
| `menu.find` | Find in this source | 在这份资料中查找 |  |
| `menu.breakdown` | Break down sentence | 拆解长难句 | Same words as the result heading 长难句拆解. |
| `menu.ask` | Ask a question | 提问 |  |
| `menu.highlight` | Highlight: `{m}` | 高亮：`{m}` | The meaning is the student’s own name for the colour. |
| `menu.addNote` | Add note | 添加笔记 |  |
| `menu.copy` | Copy | 复制 |  |
| `reader.original` | Original | 原文 | View switch, and the column head in side by side. |
| `reader.both` | Both | 双语 | View switch. Rejected: 对照 (needs 中英 in front to be clear), 两者 (literal). |
| `reader.translation` | Translation | 译文 | Column head in side by side. |
| `reader.page` | Page `{n}` | 第 `{n}` 页 | Page divider. |
| `reader.slide` | Slide `{n}` | 第 `{n}` 张幻灯片 |  |
| `reader.rangeP` | p. `{a}` | 第 `{a}` 页 | Top bar subtitle. |
| `reader.rangePP` | pp. `{a}`–`{b}` | 第 `{a}`–`{b}` 页 |  |
| `reader.rangeS` | Slide `{a}` | 第 `{a}` 张幻灯片 |  |
| `reader.rangeSS` | Slides `{a}`–`{b}` | 第 `{a}`–`{b}` 张幻灯片 |  |
| `reader.pageNotTr` | Page `{n}` is not translated yet. | 第 `{n}` 页还没有翻译。 |  |
| `reader.slideNotTr` | Slide `{n}` is not translated yet. | 第 `{n}` 张幻灯片还没有翻译。 |  |
| `reader.partTr` | Not all of this is translated yet. | 这里还没有全部翻译。 | Instead of the two above when the student opened the translation of single paragraphs. |
| `reader.howMark` | Select what you don’t understand and press “I don’t get this”. It becomes a card to review. | 选中看不懂的地方，点“没看懂”，就会变成一张要复习的卡片。 | Over the text of the student’s own material until the first card is made. |
| `reader.translatePage` | Translate page | 翻译这一页 | Leads to the snackbar Translated page 12 (已翻译第 12 页). |
| `reader.translateSlide` | Translate slide | 翻译这张幻灯片 |  |
| `reader.markedConfusing` | You marked this as confusing | 你把这里标为“没看懂” |  |
| `reader.lockedTerm` | Locked term: `{term}` | 译法已锁定：`{term}` |  |
| `reader.highlight` | Highlight: `{m}` | 高亮：`{m}` |  |
| `reader.highlighted` | Highlighted: `{m}` | 已高亮：`{m}` | Screen readers, on a highlight, with the student's own name for that colour (signature sheet, a). |
| `reader.pageActions` | Page actions | 页面操作 |  |
| `reader.view` | View | 视图 |  |
| `reader.askAria` | Ask about this source | 就这份资料提问 |  |
| `reader.glossary` | Glossary | 术语表 |  |
| `reader.text` | Text | 阅读设置 | Word in the reader’s bar that opens Reading settings. Short in English, so five words fit on a phone. |
| `reader.settings` | Reading settings | 阅读设置 |  |
| `pane.beside` | Beside the text | 侧栏 | Same word as 关闭侧栏 (Close pane). |
| `pane.result` | Result | 结果 | Supporting-pane tabs. |
| `pane.related` | Related | 相关 |  |
| `pane.notes` | Notes | 笔记 |  |
| `pane.close` | Close pane | 关闭侧栏 |  |
| `pane.showRelated` | Show related material | 查看相关内容 |  |
| `pane.relatedTo` | Related to `{anchor}`, found by meaning in your other sources: | 你其他资料里与`{anchor}`相关的内容： |  |
| `pane.compare` | Compare | 对比 |  |
| `pane.glossaryNote` | Locked terms are used in every translation in this course. | 本课程的翻译都会使用已锁定的译法。 |  |
| `pane.yourNotes` | Your notes | 你的笔记 |  |
| `anchor.page` | `{title}`, p. `{page}` | `{title}`，第 `{page}` 页 | Source row and chip label. The title stays as the student imported it. |
| `anchor.slide` | `{title}`, slide `{page}` | `{title}`，第 `{page}` 张幻灯片 |  |
| `anchor.para` | Paragraph `{n}` | 第 `{n}` 段 | Under the page in About this card: two sources can be on one page. |
| `anchor.source` | Source `{n}` | 出处 `{n}` | Numbered source chip (screen readers). 出处 is a cited passage; 资料 is a whole imported source. |
| `anchor.sourceAt` | Source `{n}`: `{anchor}` | 出处 `{n}`：`{anchor}` | Source chip for screen readers: number and passage (signature sheet, d). |
| `anchor.unavailable` | , unavailable | ，已不可用 | Added to a chip whose passage was deleted or whose source was removed. |
| `anchor.opened` | Opened source `{n}`: `{anchor}` | 已打开出处 `{n}`：`{anchor}` | Announced when a chip opens its passage; the rule is visual only (signature sheet, e). |
| `anchor.openedRow` | Opened `{anchor}` | 已打开`{anchor}` | The same, from a source row. |
| `font.missing` | Not on this device · KaiTi is used instead | 这台设备没有此字体 · 以楷体代替 |  |

## Library

| key | English | 中文 | notes |
|---|---|---|---|
| `lib.sources` | Sources | 资料 | Library tab. The word for an imported file, photo or note everywhere. |
| `lib.cards` | Cards | 卡片 |  |
| `lib.glossary` | Glossary | 术语表 |  |
| `lib.search` | Search your materials | 搜索资料 | Search field placeholder and label. |
| `lib.course` | Course | 课程 | Screen-reader name of the course choice in Library. |
| `lib.sort` | Order | 排序 | Screen-reader name of the two orders of the source list. |
| `lib.byCourse` | By course | 按课程 |  |
| `lib.byRecent` | Last opened | 最近打开 | The same words stand before the date in a row. |
| `lib.lastOpened` | Last opened `{date}` | 最近打开 `{date}` |  |
| `lib.ask` | Ask | 提问 | Turns the query into a cited answer. |
| `lib.countSources` | `{n}` source / `{n}` sources | `{n}` 份资料 | Count: n = 1 / other. |
| `lib.countCards` | `{n}` card / `{n}` cards | `{n}` 张卡片 | Count: n = 1 / other. |
| `lib.countPages` | `{n}` page / `{n}` pages | `{n}` 页 | Count: n = 1 / other. |
| `lib.countSlides` | `{n}` slide / `{n}` slides | `{n}` 张幻灯片 | Count: n = 1 / other. |
| `src.readerEn` | Course reader, English | 课程阅读材料，英文 | Kind of source under its title (data.js detailKey). Not 读本, which suggests a graded reader. |
| `src.slidesPdf` | Slides exported as PDF | 幻灯片导出的 PDF |  |
| `src.photos` | `{n}` photo, recognised text / `{n}` photos, recognised text | `{n}` 张照片，已识别文字 | Count: n = 1 / other. |
| `src.typedNote` | Typed note | 文字笔记 |  |
| `src.handoutEn` | Handout, English | 讲义，英文 |  |
| `lib.newVersion` | updated | 有更新 |  |
| `lib.read` | Read, `{size}` | 已读完，`{size}` | How far a source was read. The size is a count of pages or slides. |
| `lib.atPage` | Page `{n}` of `{total}` | 读到第 `{n}`/`{total}` 页 | The same, for a source that is not finished. |
| `lib.atSlide` | Slide `{n}` of `{total}` | 读到第 `{n}`/`{total}` 张 |  |
| `lib.all` | All | 全部 | Filter: no filter. |
| `lib.allStates` | All states | 全部状态 | On a phone, where the choice is one word. |
| `lib.filter` | Filter by state | 按状态筛选 |  |
| `lib.aiProposed` | AI-proposed | AI 建议 |  |
| `lib.editedSuffix` | , edited by you | ，你已修改 |  |
| `lib.countTerms` | `{n}` term / `{n}` terms | `{n}` 个术语 | Count: n = 1 / other. |
| `gloss.lockedDesc` | Locked: every translation in this course uses it | 已锁定：本课程的翻译都用这个译法 |  |
| `gloss.notLocked` | Not locked | 未锁定 |  |
| `lib.imported` | imported `{date}` | `{date}`导入 |  |
| `lib.contents` | Contents | 目录 | Heading over a source’s own headings. Each opens the source at that page. |

## Links, notes and the pages of items

| key | English | 中文 | notes |
|---|---|---|---|
| `lib.countNotes` | `{n}` note / `{n}` notes | `{n}` 篇笔记 | Count: n = 1 / other. |
| `note.write` | Write a note | 写笔记 | Over the list of notes in Library. |
| `note.unsaved` | Not saved yet | 还没保存 | Under a new note in Library that was begun and not saved. A tap opens its form again. |
| `item.rename` | Rename | 改名 | On the page of a source, card, term or note. The name changes in place. |
| `item.edit` | Edit | 编辑 | On the page of a card or note. Opens the form. |
| `item.resume` | Keep editing, not saved | 继续编辑（还没保存） | In place of Edit while what was typed in the form is not saved. |
| `item.review` | Review this card | 复习这张卡片 | From the page about a card to its question. |
| `item.more` | Links and mentions | 链接和提到它的地方 | Under an open term in Library on narrow windows. Opens the term’s page. |
| `item.aboutSource` | About this source | 关于这份资料 | Reader menu. Opens the page about the source. |
| `item.backlinks` | Linked from | 链接到这里的内容 | Heading: the notes and cards whose text links here. |
| `item.mentions` | Mentioned, not linked | 提到但未链接 | Heading: texts that have the name in them without a link. |
| `item.allMentions` | Show all `{n}` | 显示全部 `{n}` 处 |  |
| `item.toLink` | Turn into a link | 转为链接 | Only where the text is the student’s own. A source is never changed. |
| `item.closed` | A check of this card is due. Its sources and links show after you answer. | 这张卡片到了自测时间，答完再显示出处和链接。 | Closed book: they would give the answer away. |
| `item.points` | Your key points | 你的要点 |  |
| `item.gone` | This is no longer here | 这项内容已经不在了 | Title of the page of something that was deleted. |
| `item.name` | Name | 名称 | Field for a new name. |
| `item.renameNote` | `{n}` text links here and will show the new name. / `{n}` texts link here and will show the new name. | `{n}` 处链接会显示新名称。 | Count: n = 1 / other. Under the field for a new name. |
| `edit.card` | Edit card | 编辑卡片 |  |
| `edit.note` | Edit note | 编辑笔记 |  |
| `edit.title` | Title | 标题 |  |
| `edit.titleHint` | Left empty, the first words are used. | 不填就用开头几个字。 |  |
| `edit.question` | Question | 问题 |  |
| `edit.questionHint` | With another question, the hints and key points made for this one are no longer used. You compare your answer yourself. | 换了问题，原来的提示和要点就不再使用，答完由你自己对照。 | Under the question of a card that has them. |
| `edit.text` | Text | 正文 |  |
| `edit.linkHint` | Type [[ to link to a source, card, term or note. | 输入 [[ 可以链接到资料、卡片、术语或笔记。 |  |
| `edit.points` | Your own key points, one per line | 自己的要点，每行一条 |  |
| `edit.pointsHint` | With your own points, you compare your answer yourself. | 写了自己的要点，答完后由你自己对照。 |  |
| `link.list` | Link to | 链接到 | Screen-reader name of the list that opens after [[. |
| `link.none` | No match | 没有匹配的内容 |  |
| `link.found` | `{n}` match / `{n}` matches | `{n}` 项匹配 | Count: n = 1 / other. Read out when the list changes. |
| `link.missing` | not found | 没有找到 | Mark after a [[name]] that nothing has, or that was deleted. |
| `link.several` | choose one | 选一个 | Mark after a [[name]] that several things have. |
| `link.missQ` | Nothing is called `{name}` | 没有叫`{name}`的内容 | Title of the sheet behind the mark. |
| `link.goneQ` | `{name}` was deleted | `{name}`已经删除 |  |
| `link.manyQ` | Which `{name}` do you mean? | 要链接到哪一个`{name}`？ |  |
| `link.write` | Write a note with this name | 用这个名字写笔记 |  |
| `link.change` | Change the text | 修改这段文字 |  |
| `clash.q` | This was changed in the meantime | 这里后来又改过 | Asks on saving, when the item got other words after the form was opened. |
| `clash.text` | Since you began to edit, it got the text below. Your form says something else. | 你开始编辑以后，内容又改成了下面这样，和表单里的不同。 |  |
| `clash.keep` | Keep this text | 保留现有内容 | The text in the dialog stays. The rest of the form is saved. |
| `clash.replace` | Use my text | 用表单里的内容 | The text in the form takes its place. |
| `drop.q` | Discard your changes? | 放弃这次修改？ | Asks when the form is left with Cancel and something was typed. |
| `drop.text` | What you typed here will be lost. | 刚才写的内容不会保留。 |  |
| `drop.no` | Keep editing | 继续编辑 |  |
| `drop.yes` | Discard | 放弃 |  |
| `del.card` | Delete card | 删除卡片 |  |
| `del.note` | Delete note | 删除笔记 |  |
| `err.name` | Enter a name. | 请填写名称。 |  |
| `err.question` | Enter a question. | 请填写问题。 |  |
| `err.noteEmpty` | Write something first. | 先写点内容。 |  |
| `snack.renamed` | Renamed | 已改名 |  |
| `snack.linked` | Linked | 已转为链接 |  |
| `snack.saved` | Saved | 已保存 |  |
| `snack.noAi` | This needs an AI service. The app cannot connect to one yet. | 这要用到 AI 服务，应用现在还不能连接。 | The reason behind Compare, Regenerate, Test connection and the models. |
| `snack.deletedName` | Deleted `{name}`. | 已删除`{name}`。 | With Undo beside it, until the page is left. It takes the place of a question before the deletion. |
| `snack.deletedLinked` | Deleted `{name}`. `{n}` text links to it; the name stays there. / Deleted `{name}`. `{n}` texts link to it; the name stays there. | 已删除`{name}`。有 `{n}` 处链接到它，那里会保留名称。 | Count: n = 1 / other. |
| `snack.paraGone` | Paragraph deleted. Cards and notes made from it stay. | 已删除这一段，由它生成的卡片和笔记还在。 |  |
| `snack.paraGoneTr` | Paragraph deleted, with the translation you wrote. | 已删除这一段和你写的译文。 |  |

## Graph

| key | English | 中文 | notes |
|---|---|---|---|
| `graph.title` | Graph | 图谱 | The page that shows how sources, cards, terms and notes are connected, and the word in Library that opens it. 图谱 is what note apps call it. |
| `graph.show` | View in graph | 在图谱中查看 | On the page of a source, card, term or note. |
| `graph.asList` | Show as list | 看列表 | The same content in words. |
| `graph.asMap` | Show as graph | 看图谱 | Back from the list. |
| `graph.find` | Find in the graph | 在图谱里查找 | Search field. |
| `graph.notFound` | Nothing has this name. | 没有叫这个名字的内容。 | Under the search field. |
| `graph.types` | Kinds to show | 显示哪些内容 | Screen-reader name of the four words below it. |
| `graph.terms` | Terms | 术语 | Kind, beside Sources, Cards and Notes. 术语表 is the list, 术语 is one entry. |
| `graph.notes` | Notes | 笔记 | Kind. |
| `graph.aSource` | Source | 资料 | Kind of one item. |
| `graph.aCard` | Card | 卡片 | Kind of one item. |
| `graph.aTerm` | Term | 术语 | Kind of one item. |
| `graph.aNote` | Note | 笔记 | Kind of one item. |
| `graph.map` | Graph. Arrow keys move between items, Enter chooses one. The list has the same content. | 图谱。用方向键移动，按回车选中。列表里是同样的内容。 | Screen-reader name of the picture. |
| `graph.link` | Link | 链接 | Key to the thick line, and the kind of a connection: one item links to the other. |
| `graph.cited` | Citation | 出处 | Key to the thin line, and the kind of a connection: a card, term or note was made from the source. |
| `graph.in` | Zoom in | 放大 |  |
| `graph.out` | Zoom out | 缩小 |  |
| `graph.fit` | Fit | 全部显示 | Zooms so that everything fits. |
| `graph.tidy` | Undo moves | 还原位置 | Only after the student has moved an item: puts all of them back. |
| `graph.hint` | Choose an item to see what it is connected to. | 点一项内容，看看它和什么相连。 | Beside the picture while nothing is chosen. |
| `graph.near` | Connected to | 和它相连的 | Heading over the connections of the chosen item. |
| `graph.direct` | Only its connections | 只看直接相连的 | Hides everything that is not connected to the chosen item. |
| `graph.connections` | `{n}` connection / `{n}` connections | `{n}` 处相连 | Count: n = 1 / other. |
| `graph.count` | `{n}` item / `{n}` items | `{n}` 项 | Count: n = 1 / other. |
| `graph.alone` | Nothing is connected to it yet. | 还没有和它相连的内容。 |  |
| `graph.nothing` | Nothing matches these choices. | 没有符合条件的内容。 | All kinds are off, or the course has nothing yet. |
| `graph.noCourse` | No course | 未分课程 | Heading in the list, for notes without a course. |

## Ask

| key | English | 中文 | notes |
|---|---|---|---|
| `ask.edit` | Edit the question | 修改问题 | The question becomes a field, in its place. |
| `ask.scope` | Search in | 搜索范围 | Screen-reader name of the course choice in Ask. |
| `ask.allCourses` | All courses | 全部课程 |  |
| `ask.sources` | Sources | 出处 | Heading over the cited passages, not the Library tab. |

## Search and Ask

| key | English | 中文 | notes |
|---|---|---|---|
| `find.clear` | Clear | 清除 | Empties the search field, which brings the list back. |
| `find.passages` | Passages | 原文 | Heading over found passages. |
| `find.countPassages` | `{n}` passage / `{n}` passages | `{n}` 段 | Count: n = 1 / other. |
| `find.all` | Show all `{n}` | 全部 `{n}` 条 | Under the first few of a list. |
| `find.said` | `{n}` result shown / `{n}` results shown | 显示 `{n}` 条结果 | Count: n = 1 / other. For screen readers, after each search. |
| `find.searched` | `{n}` passage searched / `{n}` passages searched | 找过 `{n}` 段原文 | Count: n = 1 / other. In the margin: how much was looked through. |
| `find.none` | Nothing in your materials has `{q}`. | 资料里没有找到`{q}`。 | The query is quoted. |
| `find.everywhere` | Search all courses | 在全部课程里找 |  |
| `find.add` | Add material | 添加资料 |  |
| `find.which` | Which passage goes on the card? | 这张卡片用哪一段作出处？ | A sheet with the passages that were found. |
| `find.hasCard` | You have a card for this. | 这个问题已经有卡片了。 |  |
| `find.openCard` | Open the card | 打开卡片 |  |
| `find.onToday` | Card made and marked Confused. It is on Today. | 已做成卡片，标为“没看懂”，“今天”里就有。 | Snackbar. The card is due at once. |
| `ask.title` | Ask your materials | 向资料提问 | Title of the page before a question is asked. |
| `ask.general` | Use general knowledge | 用资料以外的知识 | Not available: the row stays and tells why. |
| `ask.generalNa` | Answers come only from your materials. Anything else needs a connected model. | 现在只根据你的资料回答。要用资料以外的知识，需要先连接模型。 | The reason, when the row is tapped. |
| `ask.yours` | Your question | 你的问题 |  |
| `ask.hasAnswer` | A question with an AI answer | 有 AI 回答的问题 | Over the sample question. |
| `ask.noAnswer` | The app is not connected to an AI service, so there is no answer. These passages contain words from your question. | 应用还没有连接 AI 服务，所以没有回答。下面几段原文里有你问到的词。 |  |
| `ask.held` | This course is never sent, so there is no AI answer. These passages have the words of your question. | 这门课程设为不发送，所以没有 AI 回答。下面几段原文里有你问到的词。 | The search runs on the device, so it finds passages of such a course too. |
| `ask.none` | No passage in your materials has the words of this question. | 资料里没有找到讲到这个问题的段落。 |  |
| `ask.more` | Other passages with these words | 其他相关段落 | After the sources of an answer. |
| `err.askEmpty` | Write a question first. | 请先写下问题。 |  |
| `claim.attached` | Source attached by you | 出处由你附上 | Status of a sentence. The app has not checked it, so it never says “supported”. |
| `claim.sumAttached` | `{n}` with a source you attached | `{n}` 句的出处由你附上 |  |
| `claim.byYou` | source `{n}` attached by you | 出处 `{n}` 由你附上 | Beside the status Partly supported. |
| `claim.others` | Other passages for this sentence | 这句话的其他出处 | Title of the sheet. |
| `claim.judge` | They share its words. Whether one supports the sentence is for you to decide. | 这几段和这句话用词相近。能不能作依据，由你判断。 |  |
| `claim.noOthers` | No other passage in your materials has the words of this sentence. | 资料里没有其他段落提到这句话的内容。 |  |
| `claim.forQuestion` | Evidence for this question | 给这个问题找依据 | Title of the sheet, from the board of a project. |
| `claim.judgeQuestion` | They share its words. Whether one settles the question is for you to decide. | 这几段和问题用词相近。能不能作依据，由你判断。 |  |
| `claim.noneQuestion` | No passage in your materials has the words of this question. | 资料里没有讲到这个问题的段落。 |  |
| `claim.attach` | Attach | 附上这一段 |  |
| `claim.detach` | Remove what you attached | 撤下你附上的出处 |  |
| `claim.done` | Attached by you: `{anchor}`. | 已附上：`{anchor}`。 | Snackbar. |
| `prob.title` | A problem I can’t solve | 不会做的题 |  |
| `prob.what` | It is not solved here. You get what in your materials belongs to it. | 这里不解题，只找出资料里用得上的内容。 |  |
| `prob.label` | Paste or type the problem | 粘贴或输入题目 |  |
| `prob.make` | Make a card | 做成卡片 |  |
| `prob.then` | The card asks this problem again, from today on. | 卡片从今天起会再问你这道题。 | Under Make a card. |
| `prob.needs` | A card needs a passage, and none has the words of this problem. | 卡片要有出处，资料里还没有讲到这道题的段落。 | Under Make a card while it cannot be used. |
| `prob.none` | Nothing in your materials has the words of this problem. | 资料里没有讲到这道题的内容。 |  |
| `prob.next` | Another problem | 换一道题 | Empties the page after a card was made. |

## Progress

| key | English | 中文 | notes |
|---|---|---|---|
| `prog.still` | Still confusing | 还没看懂的 |  |
| `prog.markedToday` | marked today | 今天标记 |  |
| `prog.markedAgo` | marked `{n}` day ago / marked `{n}` days ago | `{n}` 天前标记 | Count: n = 1 / other. |
| `prog.moved` | Moved this week | 本周状态变化 |  |
| `prog.noMoves` | No card changed state this week. | 本周没有卡片改变状态。 |  |
| `prog.review` | Review what is due | 复习到期的卡片 |  |

## Projects and claim check

| key | English | 中文 | notes |
|---|---|---|---|
| `board.open` | Open | 待解决 | Open-question status. Matches 待解决问题 (open question). |
| `board.checking` | Being checked | 核实中 |  |
| `board.resolved` | Resolved | 已解决 |  |
| `claim.supported` | Supported | 有依据 | Claim status marker at the start of a sentence. |
| `claim.partly` | Partly supported | 部分有依据 |  |
| `claim.none` | No evidence found | 未找到依据 | Same words as the caution label. |
| `claim.own` | Your own argument | 你自己的观点 |  |
| `proj.due` | due `{date}` | `{date}`截止 |  |
| `proj.count` | `{n}` project / `{n}` projects | `{n}` 个项目 | Beside the page name in the masthead. |
| `proj.countOpen` | `{n}` open question / `{n}` open questions | `{n}` 个待解决问题 | Count: n = 1 / other. |
| `proj.export` | Export | 导出 |  |
| `export.done` | The draft is saved as a Markdown file, with numbered sources. | 草稿已存为 Markdown 文件，出处带编号。 |  |
| `export.none` | no source yet | 还没有出处 | In the exported file, behind a sentence. |
| `export.mine` | our own argument | 我们自己的论点 | In the exported file, behind a sentence. |
| `proj.draft` | Draft | 草稿 | Project tabs. |
| `proj.board` | Board | 看板 | Rejected: 问题板 (not a word), 公告板 (a notice board). |
| `proj.members` | Members | 成员 |  |
| `proj.tabs` | Project | 项目 |  |
| `proj.runCheck` | Run claim check | 核查论点 | The claim check: 论点核查. Rejected: 事实核查 (fact-checking news). |
| `proj.checkNote` | Finds the passages behind each sentence. It never rewrites your draft. | 为每句话找出依据段落，不会改写你的草稿。 |  |
| `proj.sumSupported` | `{n}` supported | `{n}` 句有依据 |  |
| `proj.sumPartly` | `{n}` partly supported | `{n}` 句部分有依据 |  |
| `proj.sumNone` | `{n}` without evidence | `{n}` 句未找到依据 |  |
| `proj.sumOwn` | `{n}` your own | `{n}` 句是你的观点 |  |
| `proj.needs` | Needs evidence | 需要依据 |  |
| `proj.createQ` | Add open question | 新建待解决问题 | Leads to the snackbar Open question added (待解决问题已加入看板). |
| `proj.searchAll` | Search all my sources | 搜索我的全部资料 |  |
| `proj.markOwn` | Mark as your own argument | 标为你自己的观点 | Leads to Marked as your own argument (已标为你自己的观点). |
| `proj.allDone` | Every sentence has evidence or is marked as your own argument. | 每句话都有依据，或已标为你自己的观点。 |  |
| `proj.fromCheck` | from the claim check | 来自论点核查 |  |
| `proj.resolve` | Resolve with evidence | 附上依据，标为已解决 | Leads to Resolved with evidence (已附上依据，标为已解决). |
| `proj.paste` | Paste discussion | 粘贴讨论记录 |  |
| `talk.text` | Chat or meeting notes | 聊天或会议记录 |  |
| `talk.how` | Every sentence with a question mark becomes an open question on the board. | 每个带问号的句子，都会成为看板上的待解决问题。 |  |
| `talk.find` | Find the questions | 找出问题 |  |
| `talk.none` | There is no new question in this text. | 这段文字里没有新的问题。 |  |
| `talk.added` | `{n}` question is on the board. / `{n}` questions are on the board. | 已把 `{n}` 个问题放上看板。 | Count: n = 1 / other. With Undo beside it. |
| `proj.sharingOff` | Sharing what you can explain: off | 未分享你能讲清的内容 |  |
| `proj.notShared` | Has not shared | 未分享 |  |
| `proj.whoCan` | “Who can explain what” includes only members who choose to share it. | “谁能讲清什么”只包含选择分享的成员。 |  |
| `proj.findEvidence` | Find evidence: `{q}` | 寻找依据：`{q}` | Text of an open question made from a claim. |

## Project tasks and activity

The tabs Tasks and Activity of a project, the page of a task and its sheets. Titles, descriptions and comments are the group's own words and stay as they were typed; those of the sample have a Chinese version.

| key | English | 中文 | notes |
|---|---|---|---|
| `work.tasks` | Tasks | 任务 | Project tab: the work to be done. Open questions, what is not known yet, stay on the Board. |
| `work.activity` | Activity | 动态 | Project tab: what each member produced on each day. Rejected: 活动 (an event one attends), 活跃 (an adjective). |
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
| `work.countMine` | `{n}` task waiting for you / `{n}` tasks waiting for you | `{n}` 个任务等你处理 | Under a project’s name in the list of projects. |
| `work.title` | Title | 标题 |  |
| `work.text` | What to do (optional) | 要做什么（选填） |  |
| `work.assignee` | Assignee | 负责人 |  |
| `work.nobody` | Nobody yet | 暂不指派 | The choice that leaves a new task to be claimed. |
| `work.due` | Due date (optional) | 截止日期（选填） |  |
| `work.claim` | Claim | 认领 |  |
| `work.assign` | Assign to… | 指派给… | Opens the list of members. |
| `work.assignTo` | Assign | 指派 | Title and button of that list. |
| `work.release` | Hand back | 放回待认领 | The task goes back to the state To claim. |
| `work.submit` | Submit work | 提交成果 |  |
| `work.resubmit` | Submit again | 重新提交 |  |
| `work.resume` | Start revising | 开始修改 |  |
| `work.startReview` | Start review | 开始审核 |  |
| `work.approve` | Approve | 通过 |  |
| `work.return` | Return for changes | 退回修改 |  |
| `work.reviewNote` | Comment on the work | 评语 |  |
| `work.comment` | Comment | 留言 | Field under the timeline. |
| `work.send` | Add comment | 发表留言 |  |
| `work.note` | Note (optional) | 说明（选填） |  |
| `work.items` | Submitted work | 成果 |  |
| `work.used` | Used in `{project}` | 用在`{project}`里 | A card that is part of approved work. {project} is in quotation marks. |
| `work.goesOn` | In your own review | 你自己的复习 | Under the work of an approved task: the cards that were handed in. |
| `work.nextOn` | Comes back on `{date}` | `{date}`再答 |  |
| `work.isToday` | On Today now | 今天要答 |  |
| `work.addCard` | Add to my cards | 加入我的卡片 |  |
| `work.cardQ` | Why is this true: `{claim}` | 为什么可以这样说：`{claim}` | Question of the card made from a sentence of the draft. {claim} is in quotation marks. |
| `work.itemGone` | No longer available | 已经不在了 | Work that was submitted and has been deleted since. |
| `work.shares` | A card shares its text and sources, never your answers or progress. | 提交卡片只会分享内容和出处，不会分享你的回答和进度。 |  |
| `work.edited` | Edited by a member of the group | 内容有成员改过 | Under “AI-proposed card” in a card the group sees, when the words are no longer the AI's alone. |
| `work.type.draft` | Draft | 草稿 | What kind of thing was submitted. |
| `work.type.card` | Card | 卡片 |  |
| `work.type.source` | Source | 资料 |  |
| `work.openDraft` | Open the draft | 打开草稿 |  |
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
| `work.actingAs` | Acting as `{who}` | 当前身份：`{who}` | Over Projects, when the demo control lets somebody else act. |
| `work.student` | The student on this device | 这台设备的学生 | What the others call a student without an account, so without a name. |
| `work.outsider` | Outside classmate | 外部同学 |  |
| `work.earlier` | Earlier | 更早 |  |
| `work.later` | Later | 更晚 |  |
| `work.range` | `{from}` to `{to}` | `{from}`至`{to}` | The weeks on the page. |
| `work.cell` | `{who}`, `{date}`: `{n}` event / `{who}`, `{date}`: `{n}` events | `{who}`，`{date}`：`{n}` 次 | Count: n = 1 / other. Name of a day for screen readers, and the title of its list. |
| `work.legend` | Events in one day | 一天的次数 | In front of the five squares. |
| `work.latest` | Latest | 最近 | Heading of the last things done in the group, until a day is chosen. |
| `work.nothing` | Nothing on this day. | 这天没有记录。 |  |
| `work.did.submit` | Submitted work | 提交成果 |  |
| `work.did.review` | Reviewed a task | 审核任务 |  |
| `work.did.card` | New card | 新增卡片 |  |
| `work.reviews` | Completed `{n}` card review / Completed `{n}` card reviews | 完成 `{n}` 次卡片复习 | Count: n = 1 / other. Only the number: which cards, and how it went, is private. |
| `work.counted` | Counted: work submitted, tasks reviewed, new cards and completed card reviews. Card reviews show only their number. | 计入提交成果、审核任务、新增卡片和完成卡片复习。卡片复习只显示次数。 |  |

## Settings

| key | English | 中文 | notes |
|---|---|---|---|
| `set.title` | Settings | 设置 |  |
| `set.reading` | Reading | 阅读 |  |
| `set.pageFonts` | Page, fonts and size | 页面、字体和字号 |  |
| `set.textSize` | text size `{n}` | 字号 `{n}` |  |
| `set.compare` | Compare two fonts | 比较两种字体 |  |
| `set.compareSub` | About 5 minutes; suggests a switch only on a clear difference | 约 5 分钟；只在差别明显时建议更换 |  |
| `set.provider` | Model provider | 模型服务 | Wording from research 03 (设置 › 模型服务). A row in Settings and the title of its page. |
| `set.name` | Name | 名称 |  |
| `set.apiStyle` | API style | API 格式 | The style names Chat, Responses and Anthropic stay in English: they are API names. |
| `set.baseUrl` | Base URL | 接口地址 |  |
| `set.headers` | Extra headers | 自定义请求头 |  |
| `set.key` | API key | API 密钥 |  |
| `set.keyNote` | Kept only while this page is open, and not saved. | 只在这一页打开时有效，不会保存。 |  |
| `set.test` | Test connection | 测试连接 |  |
| `set.models` | Models | 模型 | Heading of the two models on the page of the provider. |
| `set.fast` | Fast model | 快速模型 |  |
| `set.fastSub` | Hints, translation, term extraction | 提示、翻译、术语提取 |  |
| `set.strong` | Strong model (optional) | 高质量模型（可选） |  |
| `set.strongSub` | Grading teach-backs, claim checks | 批改讲解、论点核查 |  |
| `set.ai` | AI and privacy | AI 与隐私 | Section: the model provider, the courses that are never sent, and what is sent. |
| `set.privacyText` | Only the passages a request needs are sent, to the model provider, with your key. Files stay on this device. | 每次只把需要的段落发给模型服务商，用的是你自己的密钥。文件保存在这台设备上。 |  |
| `set.neverSend` | Never send this course | 不发送这门课程 |  |
| `set.data` | Data | 数据 |  |
| `set.export` | Export session records | 导出学习记录 |  |
| `set.exportSub` | Help levels, attempts, results and state changes, as a file | 提示级别、作答、结果和状态变化，导出为文件 |  |
| `set.reset` | Reset the sample course | 重置示例课程 | Asks first, then shows the snackbar Sample course reset (示例课程已重置). |
| `set.resetSub` | Clears everything you added or changed, and starts the sample course again | 清除你添加和改动的全部内容，从示例课程重新开始 | Says what is lost, because it cannot be undone. |
| `set.toSample` | Change to the sample course | 改用示例课程 | In place of set.reset for those who began with their own material. |
| `set.toSampleQ` | Change to the sample course? | 改用示例课程？ | The same in the question. |
| `set.resetQ` | Reset the sample course? | 重置示例课程？ | Title of the dialog that asks first. |
| `set.resetWarn` | Every course, source, card, note, highlight, project and answer you added or changed will be cleared, and the sample course starts again. This cannot be undone. | 你添加和改动的课程、资料、卡片、笔记、高亮、项目和作答都会清除，然后从示例课程重新开始。清除后无法恢复。 |  |
| `set.resetYes` | Reset | 重置 |  |

## Account

| key | English | 中文 | notes |
|---|---|---|---|
| `acc.title` | Account | 账号 | Section of Settings. 账号, never 帐号 or 账户. |
| `acc.about` | About accounts | 关于账号 | Beside both forms, over the demo notice. |
| `acc.demo` | Accounts here are demo accounts. They exist only on this device: no server, no email, and nothing syncs to your other devices. | 这里的账号是演示账号，只存在这台设备上：没有服务器，不发邮件，也不会同步到你的其他设备。 | The demo notice (the exception in rule 7). In Settings, on the first page and beside both forms. |
| `acc.lead` | Mark what you don’t understand. Then explain it in your own words. | 看不懂的先标出来，再用自己的话讲清楚 | Headline of the first page: what the app is for. |
| `acc.leadText` | No account needed. Look around in the sample course, or bring your own material. If you create an account later, you can take what you did with you. | 不用注册。先看示例课程，或者直接用自己的资料。以后注册，可以把学过的内容带过去。 | Under the headline. |
| `acc.leadClosed` | No account needed. Look around in the sample course, or bring your own material. | 不用注册。先看示例课程，或者直接用自己的资料。 | Where accounts cannot work. |
| `acc.leadGuest` | You continue where the guest left off. If you create an account later, you can take what you did with you. | 接着访客期间的内容往下学。以后注册，可以把学过的内容带过去。 | Instead of acc.leadText when the guest has done something. |
| `acc.look` | Look around | 先看看 | The main button of the first page: go on as a guest. The owner’s words. |
| `acc.what` | How it works | 怎么用 | Heading for screen readers over the four lines: what the student does stands at the left, one real example beside it. |
| `acc.step1` | Mark it | 标出来 | The first of four steps. |
| `acc.show1` | Along a straight-line demand curve the slope is constant, but <mark>elasticity is not</mark>. | 在一条直线型需求曲线上，斜率是不变的，<mark>但弹性却会变化</mark>。 | The sentence of the sample course, with a highlighter. The one row with markup in it. |
| `acc.step2` | Say it yourself | 自己讲一遍 |  |
| `acc.show2` | $1 more is a big change when the price is low and a small one when it is high. | 同样涨 1 元，价格低时是大变化，价格高时是小变化。 | An answer as a student would write it. |
| `acc.step3` | Checked the next day | 第二天自测 |  |
| `acc.show3` | Answered without a hint. The next check is in 6 days. | 没看提示，答对了。下一次在 6 天后。 |  |
| `acc.step4` | Use it in a report | 写进小组报告 |  |
| `acc.show4` | Every claim has its source beside it. | 每个论点旁边都有出处。 |  |
| `acc.signUp` | Create account | 注册 | One name in the link, the title and the button. The result is Account created (已注册). |
| `acc.signUpText` | Keep what you learn apart from other people on this device. | 在这台设备上，你的学习内容和别人的分开。 |  |
| `acc.signIn` | Sign in | 登录 |  |
| `acc.signInText` | If you already created an account on this device. | 已经在这台设备上注册过。 |  |
| `acc.haveOne` | I have an account: sign in | 已有账号，去登录 | Under Create account. |
| `acc.needOne` | No account yet: create one | 还没有账号，去注册 | Under Sign in. |
| `acc.signOut` | Sign out | 退出登录 |  |
| `acc.signOutSub` | What you did stays on this device. Sign in to see it again. | 学习内容留在这台设备上，再次登录就能看到。 |  |
| `acc.guest` | Guest | 访客 | Whoever uses the app without signing in. |
| `acc.guestSub` | You are not signed in. What you do is kept on this device, as a guest. | 你没有登录。学习内容记在访客名下，保存在这台设备上。 |  |
| `acc.guestGo` | Continue as a guest | 以访客身份继续 | The main button when a guest has already done something, and in Settings’ forms where accounts cannot work. |
| `acc.guestStays` | What you did as a guest stays with the guest. You see it again after you sign out. | 访客期间的学习内容留在访客名下，退出登录后还能看到。 | Beside Sign in, only when the guest has done something. |
| `acc.name` | Name | 名字 | The person’s name. set.name is the name of a service. |
| `acc.email` | Email | 邮箱 |  |
| `acc.password` | Password | 密码 |  |
| `acc.passwordHint` | At least 8 characters. Do not use a password you use elsewhere. | 至少 8 个字符。不要用你在别处用的密码。 |  |
| `acc.show` | Show | 显示 | Beside the password. |
| `acc.hide` | Hide | 隐藏 |  |
| `acc.showLabel` | Show password | 显示密码 | What a screen reader says for the button Show. |
| `acc.hideLabel` | Hide password | 隐藏密码 | What a screen reader says for the button Hide. |
| `acc.take` | Take along what I did as a guest | 把访客期间的学习内容带过去 | On at first. Only when the guest has done something. |
| `acc.takeSub` | It moves to the new account, and the guest starts again from the sample course. Otherwise it stays with the guest. | 内容会移到新账号，访客重新从示例课程开始。不勾选就留在访客名下。 | Says that it is moved, not copied. |
| `acc.signingUp` | Creating the account… | 正在注册…… | Screen readers, while the password is being hashed. The button keeps its word. |
| `acc.signingIn` | Signing in… | 正在登录…… |  |
| `acc.na` | Not available | 不可用 | In a dashed box at the end of a row. Choosing the row tells why. |
| `acc.forgot` | Forgot password? | 忘记密码？ |  |
| `acc.forgotText` | A demo account has no password recovery: there is no server to send an email. The password itself is not stored, so nobody can look it up. You can create another account with another email, or go on as a guest. What you did in the old account stays on this device. | 演示账号不能找回密码：没有服务器，发不了邮件。这台设备也没有存下密码本身，谁都查不到。你可以换一个邮箱重新注册，或者以访客身份继续。原账号的学习内容仍留在这台设备上。 |  |
| `acc.verify` | Verify email | 验证邮箱 |  |
| `acc.verifyText` | A demo account sends no email, so the address cannot be verified. It is used only to sign in on this device. | 演示账号不发邮件，所以没法验证邮箱。邮箱只用来在这台设备上登录。 |  |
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

## Reading settings and font comparison

| key | English | 中文 | notes |
|---|---|---|---|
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
| `ft.skimmed` | Some passages went by faster than 600 words per minute, which is skimming rather than reading, so this run cannot suggest a font. | 有几段的速度超过每分钟 600 词，这是略读，不是阅读，所以这次无法给出字体建议。 |  |
| `ft.startAgain` | Start again | 重新开始 |  |
| `ft.keep` | Keep `{f}` | 保留 `{f}` |  |
| `ft.use` | Use `{f}` | 改用 `{f}` |  |
| `ft.suggest` | Suggestion: switch to `{f}` | 建议：改用 `{f}` |  |
| `ft.noDiff` | No clear difference: keep `{f}` | 差别不明显：保留 `{f}` |  |
| `ft.round` | Round | 轮次 |  |
| `ft.wpm` | `{n}` wpm | `{n}` 词/分钟 |  |
| `ft.faster` | faster | 更快 |  |
| `ft.correct` | Correct answers | 答对题数 |  |
| `ft.ofFour` | `{n}` of 4 | `{n}`/4 |  |
| `ft.summary` | `{f}` was faster in `{n}` of 4 rounds. A switch is suggested at 3 or 4 with no fewer correct answers. | `{f}` 在 4 轮中有 `{n}` 轮更快。至少快 3 轮、且答对的题不比原来少时，才建议更换。 |  |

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
| `why.checkFailedAny` | Back to practising: you missed a key point. A short re-teach of that point can make it explained again. | 回到“练习中”：你漏掉了一个要点。把这一点重新讲一遍，就能回到“能讲清”。 |  |
| `why.override` | Set by you: `{from}` → `{to}`. The change is logged; scheduled checks stay as they are. | 你已手动设定：`{from}` → `{to}`。更改已记录，已安排的自测不变。 |  |
| `why.saved` | Saved by you from a result, with its sources. | 你从结果中存下的卡片，附有出处。 |  |

## Errors and empty states

| key | English | 中文 | notes |
|---|---|---|---|
| `err.term` | Enter the term first. | 请先输入术语。 | Field errors say what to do, with no apology. |
| `err.termZh` | Enter the Chinese translation first. | 请先输入中文译法。 |  |
| `err.note` | Write a note first. | 请先写下笔记内容。 |  |
| `err.se` | Write one step in your own words first. | 请先用自己的话写下一步。 |  |
| `err.attempt` | Write a few words: your answer, or where you get stuck. | 写几个字就行：你的答案，或者卡在哪里。 |  |
| `empty.noCardsState` | No cards in this state. | 没有这个状态的卡片。 |  |
| `empty.noCardsSource` | No cards yet. Mark a passage you do not understand to make one. | 还没有卡片。选中看不懂的段落，点“没看懂”即可生成。 |  |
| `empty.pane` | Select text to translate it, explain it or ask about it. Results appear here, beside the text. | 选中文字即可翻译、解释或提问，结果会显示在正文旁边。 |  |
| `empty.noRelated` | Nothing related in your other sources. | 你的其他资料中没有相关内容。 |  |
| `empty.ocr` | No text to show from these photos. | 这些照片没有可显示的文字。 | Photos whose text is not in the library. |
| `empty.noText` | This source has no text yet. | 这份资料还没有文字。 |  |
| `err.clipboard` | Copying is blocked. Select the text and copy it yourself. | 无法复制，请选中文字后手动复制。 | Shown as a snackbar. |
| `err.ladderAttempt` | Write your attempt first. Levels 3 and 4 open after it. | 请先写下你的想法，再看第 3、4 级。 |  |
| `err.ladderOrder` | Each level opens after the one before. | 看过上一级，才能打开这一级。 |  |

## Snackbars

| key | English | 中文 | notes |
|---|---|---|---|
| `snack.termLocked` | Term locked: later translations use `{t}`. | 译法已锁定：之后的翻译都用`{t}`。 | After Lock term in the glossary. |
| `snack.termUnlocked` | Term unlocked. | 译法已取消锁定。 |  |
| `snack.termLockedNew` | Term locked: `{t}`. | 译法已锁定：`{t}`。 | After Lock term in Add to glossary. |
| `snack.termAdded` | Term added: `{t}`. | 术语已添加：`{t}`。 |  |
| `snack.translated` | Translated page `{page}` with your `{n}` locked term. / Translated page `{page}` with your `{n}` locked terms. | 已翻译第 `{page}` 页，用了你锁定的 `{n}` 个译法。 | Count: n = 1 / other. After Translate page. |
| `snack.highlighted` | Highlighted as `{m}`. | 已标为`{m}`。 |  |
| `snack.find` | Search this source by keyword, in English or Chinese. | 按关键词查找，中英文都支持。 |  |
| `snack.copied` | Copied. | 已复制。 |  |
| `snack.noteSaved` | Note saved. It stays when the page is translated again. | 笔记已保存，重新翻译也会保留。 |  |
| `snack.seSaved` | Saved with this card. It counts as practice. | 已随卡片保存，计为一次练习。 |  |
| `snack.savedCard` | Saved as a card in Library › Cards. | 已存为卡片，在“资料库 › 卡片”里。 | After Save as card. |
| `snack.savedTomorrow` | Saved as a card. It comes tomorrow. | 已存为卡片，明天开始复习。 | After the last card of the day. |
| `snack.cardComing` | Added. It comes on Today with the new cards. | 已加入，会和新卡片一起出现在“今天”。 |  |
| `snack.questionAdded` | Open question added to the board, owned by you. | 待解决问题已加入看板，由你负责。 |  |
| `snack.markedOwn` | Marked as your own argument, also in the export. | 已标为你自己的观点，导出时也会注明。 |  |
| `snack.resolved` | Resolved with evidence: `{anchor}`. | 已附上依据，标为已解决：`{anchor}`。 |  |
| `snack.reset` | Sample course reset. | 示例课程已重置。 |  |
| `snack.signedUp` | Account created. You are signed in. | 已注册并登录。 |  |
| `snack.signedUpTook` | Account created, with what you did as a guest. | 已注册，访客期间的内容也带过来了。 |  |
| `snack.notTaken` | Account created. No room to move your work: the guest keeps it. | 已注册。空间不够，学习内容仍留在访客名下。 | The storage is full. |
| `snack.signedIn` | Signed in as `{name}`. | 已登录：`{name}`。 |  |
| `snack.unreadable` | Your saved data could not be read. It is kept as it was. | 保存的内容读不出来，已原样保留。 | After a start or a sign-in with data that this version cannot open. The sample course is shown instead. |
| `snack.signedOut` | Signed out. What you did stays on this device. | 已退出登录，内容留在这台设备上。 |  |
| `snack.notSignedOut` | Not signed out: your latest work could not be saved. | 没有退出：最近的内容没能保存，存储空间可能满了。 | The work is only in the open page. Somebody else’s must not take its place. |
| `snack.fontSet` | Reading font set to `{f}`. | 阅读字体已改为 `{f}`。 |  |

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
| `test.v3` | The colour composition is attractive. | 这个配色很有吸引力。 | VisAWI-S item 3. UNVALIDATED DRAFT: needs back-translation. |
| `test.v4` | The layout appears professionally designed. | 这个布局看起来是专业设计的。 | VisAWI-S item 4. UNVALIDATED DRAFT: needs back-translation. |
| `test.disagree` | strongly disagree | 非常不同意 | UNVALIDATED DRAFT (VisAWI-S anchors). |
| `test.agreeEnd` | strongly agree | 非常同意 | UNVALIDATED DRAFT (VisAWI-S anchors). |
| `test.difficulty` | Overall, how easy or difficult were the tasks? | 总的来说，这些任务容易还是难？ | Single-item difficulty rating. UNVALIDATED DRAFT translation. |
| `test.veryDifficult` | very difficult | 非常难 |  |
| `test.veryEasy` | very easy | 非常容易 |  |
| `test.change` | What would you change? | 你会改动哪里？ |  |
| `test.aiLook` | Did anything on these screens look or read as if an AI tool made it? What? | 这些界面上有没有哪里看起来或读起来像是 AI 工具做的？是哪里？ | Research 03 section 8. UNVALIDATED DRAFT translation. |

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
| `why.checkFailedAny` | Back to practising: you missed a key point. A short re-teach of that point can make it explained again. | Back to practicing: you missed a key point. A short re-teach of that point can make it explained again. |
| `why.tbFailSelf` | Practising: you judged your explanation not clear yet. | Practicing: you judged your explanation not clear yet. |
| `why.checkFailedSelf` | Back to practising: you judged that you could not explain it yet. | Back to practicing: you judged that you could not explain it yet. |
| `test.v3` | The colour composition is attractive. | The color composition is attractive. |
