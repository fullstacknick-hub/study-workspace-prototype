# Rules for changing this repository

For anyone who changes it, person or agent. The other documents give reasons and values; this one says what must hold after every change. Where a document and the code disagree, correct the one that is wrong in the same change.

## What is here

A study app for university students, in English and Chinese.

- `prototype/`: the web prototype: every function of the app, to be clicked through. It is the specification of the app and is ahead of Android. No build step and no packages.
- `android/`: the Compose app. **It still has the old Material look and older learning rules.** Do not change it, and do not mix its files into a commit, unless the task is about Android.
- `docs/`: the plan, the look, the wording, and a note for each stage.

| Question | Document |
|---|---|
| What is planned and decided | `docs/EXECUTION_PLAN.md` |
| What the app has to do | `docs/source/functional-spec.md` |
| How it looks and moves, with every value, and how to bring it to Android | `docs/SIGNATURE_SHEET.md` |
| Every word on screen, and the wording rules | `docs/MICROCOPY.md` |
| What each stage changed and left open | `docs/stages/` |

## Principles that survive every change

1. **Source-linked.** Every AI output names its role ("AI hint") and links to the passages it was made from. Opening a link shows that passage.
2. **The student can correct it.** Corrections are kept, marked "Edited by you", and never overwritten.
3. **The student controls the help.** Asking for a hint never gives the answer. Help opens one level at a time, the last two levels only after an attempt. An answer given with help open is practice and never proves anything. After a miss the app says how much is missing and offers the source first; the missed points are shown only on request, and that is help too.
4. **Built for small models.** The model gets one narrow job per request. Arithmetic, search, the schedule and graphs are done by code.
5. **Local first.** Materials stay on the device. Only the passages a request needs are sent.

A card's state never changes without a reason the student can read.

**One main line: read material, understand it, remember it** (the owner's decision of 22 December 2026). Add → read → card → own words → asked again after days. Everything else (graph, compare, problem, focus, projects, daily reading, progress) helps it. So on each page:

- One thing is large and has the one black control. On Today that is the first question; what helps is a row with its name under it.
- An entrance says in words where it leads. No tile with only a number, no second page for the same thing: there is one place to ask, the conversation.
- The line never breaks: new material offers something to do at once, also without a model (`offer` in `page-make.js`), reading goes on where it stopped (`D.reading`), the end of a source leads to its cards.

## Type

- **App text is 16 px or more,** facts and dates too. The owner's firm rule.
- **There are two inks and no third.** Text is `--ink`. `--sub` is for the second line of a title, dates, pages, counts and the reason a control is not available. Do not fade text with `opacity`.
- **Titles, questions and answers are in the serif (`--d56`, `--d40`, `--d28`, `--say`); labels, controls, facts and every number in the sans.** Nothing else decides which one.
- One title of two lines on a page, black and grey (`top2`). No label is in capitals.
- **Every font is in `prototype/fonts/`** with its licence, named in `css/fonts.css`. Nothing on a page comes from another host; a check looks.
- **Fonts may come late,** half a minute from a server far away. A size is never chosen by the height of letters, only by counting lines (`fit` in `app.js`), and what is measured is measured again when fonts arrive (`loadingdone`). `tools/pages.js late` compares both cases word by word.
- An empty field has a label, not example text. The one exception is the box of the conversation (the owner's wish of 22 December 2026): its label stands in the empty box and goes when something is written, and it has no line round it.
- The size of the reading text is the student's choice. Chinese reading text is justified, and a paragraph starts with a 2-character indent. Latin text is never justified. Chinese is never slanted.

## The look: the Swiss tile grid (瑞士拼格)

From the owner's brief of 22 December 2026, chosen the same day over the colour e-ink shelf, which it replaced. It is inspired by the work of Slava Kornilov: his ideas, never his pictures, icons, texts or the composition of a screen. He is the first source for every page. The owner's Lumina prototype is only the model for how the block of the navigation slides, how the conversation behaves and how colours change; where the two differ, he wins. All values are in `docs/SIGNATURE_SHEET.md` and `css/tokens.css`; use the tokens, never raw values.

- **The grid.** 4, 8 or 12 columns (from 600 and 1000 px), 8 px between tiles, 12 or 20 px at the edge, corners of 14. From 1508 px the edges grow and the tiles do not. A tile is the smallest thing on a page: a ground and no line, shadow or gradient around it.
- **Paper is cool.** Grey-white by day, black and grey by night, never cream or brown. Only a reading paper that the student picks is warm.
- **A colour means a course and nothing else does** (`.k1` to `.k8`, from `hue` of the course). The name or letter of the course is near. The student chooses one of four sets in Settings (`.p-…` in `tokens.css`); a new set must pass the check for contrast. Red is for errors and what is lost for good, never for a learning state.
- **Black is for the one main action, what is chosen, and round badges.** A control is a word in a pill or a thick arrow in a circle. Glass is only on what floats over the page: the navigation, the ruler, sheets, the bar of a form.
- **A form ends in one bar:** ✕, its name, ✓ (`foot`). What is not ready says why in words.
- **The navigation is a bar with the corners of a tile,** not a capsule or a circle: Today, Library, the conversation in the middle, Projects, Focus. One black block slides to what is chosen, there and in every `seg`.
- **A large dot is reviewed, a small one is not yet** (`Plan.reviewed`: an answer was given at least once; a state set by hand does not count). On the head of a course the dots open its graph, everything around them folds the course.
- **What is counted is drawn from the data:** the ruler, the dots, the strip of days, the dials, the level of the time that is left. No decoration, no mascots, no sparkle or robot icons.
- **Every control has its states:** pointed at (only inside `@media (hover: hover) and (pointer: fine)`), pressed, focus, not possible now, working. A touch area is 48 px high or more. `tools/pages.js feel` compares pictures of them.
- **Motion says where a thing came from.** One spring for all (`spring.js`, stiffness 300 to 380, damping 0.8 to 0.9). A tile grows into its page and shrinks back the same way; a seam runs between two cards; a card turns over to its result; a group folds; a thing is picked up and put down. Every one can be turned round on the way. Nothing moves while the student reads. With reduced motion there is only a fade of 150 ms.
- **The device's back** closes the last thing that was opened: the menu of a selection, a sheet, a side pane, a page (`back` in `app.js`).
- **Deleting has Undo, not a question.** `App.undoable(text, change)`. Ask first only where nothing can be brought back.

## Words

1. Read the rules at the top of `docs/MICROCOPY.md`.
2. The words of a page stand at the top of its file, in `W`: `key: ['English', '中文']`, or `[['{n} card', '{n} cards'], '{n} 张卡片']` for a count. Use them with `w('key', { n })`. Then run `node prototype/tools/words.js`, which writes them into `docs/MICROCOPY.md`.
3. Words that the rules share (states, reasons, tasks, accounts) are in `prototype/js/i18n.js`, used with `t('key')`, and stand in the same row of `docs/MICROCOPY.md`. If the code puts such a key together (`t('some.' + x)`), list it under `MADE` in `prototype/js/checks.js`.
4. Delete words that nothing uses. A check finds them.

Write the Chinese as a Chinese writer would, short and plain, not as a translation. Never join two strings into a sentence. Chinese for the sample course is in `content-zh.js`, keyed by the English text, so change both together. A sample note has the same links in both languages; a check compares them. Words that a group wrote (a draft, a comment, a file) stay as written.

## Articles

- The list in `articles.js` is fixed and says its date on screen. The app never fetches an article, and no check in `test.js` uses the network.
- Take an article only from a site whose robots.txt and terms allow it. Store the title, date, authors and link as the page gives them, and a summary of our own in both languages, at most two sentences. Never store the text of the article.
- To add one: open the page, fill in every field that the header of `articles.js` names (with `checked` and `terms`), then run `node prototype/tools/check-articles.js <id>` and `node prototype/js/test.js --logic`. The tool reads robots.txt for all programs and for the AI crawlers it names; a rule it cannot read, read by hand.
- A cover is in `prototype/img/articles/` and is CC BY, CC BY-SA or CC0. Its credit and licence are in the list and shown on the article's page, the licence as a link. Without such a picture it gets a pattern of dots, one bright dot for each minute.
- A reason ("Because you are taking …") stands only where a word of the course is really in the article.

## The prototype's files

Classic scripts that share globals, in the order of `app.html`. Those before `spring.js` must run without a page, because Node loads them for the checks. `index.html` is only the frame: the device, the switches, a list of all functions and "To tomorrow".

| File in `prototype/js/` | What it holds |
|---|---|
| `data.js`, `content-zh.js`, `samples.js` | The sample course with the topic words of each course, its Chinese, sample answers |
| `i18n.js` | The words that the rules share; dates |
| `domain.js`, `grade.js` | Learning rules, schedule, arithmetic; grading of an answer |
| `plan.js` | Today: which cards, in what order, for what reason; new cards a day |
| `focus.js`, `talk.js` | The clock: rounds, rests, minutes, told by times; what a sentence in the conversation asks for and what is worth doing now |
| `finder.js`, `import.js`, `layout.js` | Search in the student's own material; reading a file into paragraphs; the arithmetic of the graph |
| `store.js`, `links.js`, `auth.js` | Saved data and migration; links between sources, cards, terms and notes; accounts, simulated on this device |
| `tasks.js` | Group work: the states of a task, who may do what, the activity |
| `articles.js`, `recommend.js`, `article-source.js` | Daily reading: the fixed list, its order and reasons, an article in the library |
| `spring.js`, `app.js` | The spring; drawing, actions, motion, back, saving, the messages of the frame |
| `model.js`, `views.js` | State, saving and what happens after an answer; Today, Library, card, reader, article, and the pieces that all pages are made of (`V.kit`) |
| `page-read.js` | A marked text, quiz, calculation, figure, chart, working, own words, speaking, camera |
| `page-make.js` | Adding material; the pages of a source, card, term and note, their forms, a new version of a source |
| `page-find.js` | What the conversation answers from (`App.lib`), compare, a problem, daily reading |
| `page-graph.js` | The graph: filters, settings, the moving picture. Its look and forces are in `D.graph.set`, moved points in `D.graph.moved` |
| `page-chat.js` | The conversation with the AI |
| `page-focus.js` | Focus: setting the clock, the running clock, today's sessions |
| `page-team.js` | Projects: tasks, draft, board, activity, members, merging, export |
| `page-me.js` | Progress, course, settings, account, model provider |
| `extra.js` | Content for the demonstration only. Where the app would ask a model, this takes the place of the answer |
| `checks.js`, `checks-find.js`, `checks-add.js` | The logic checks |

**To add a page:** `V.name = (route) => html` in a `page-*.js`, its actions in `App.act` (`data-act`), a sheet in `V.sheets`, a side pane in `V.panes`. It opens with `data-act="go" data-to="name" data-id="…"`. A field has `data-f` and stands in `route.v`; `App.typed.name` runs while the student types, `App.mounted.name` after the page was drawn. Then add it to `PAGES` in `tools/pages.js` and to the list in `index.html`.

- An action name is used once in all files: the last one would win.
- Every page works on a phone (412 × 915), a tablet held upright (800 × 1280) and a tablet on its side (1280 × 800), in both languages, light and dark, with full and reduced motion. The windows people really have are in between: narrower (360), 630, low (1366 × 650) and wide (1920). There too nothing lies on anything else, no word stands upright, and the black control is in sight. `tools/pages.js fit` checks it.
- Put everything a student or a file wrote through `esc()` or `en()`.
- Code style: compact plain JavaScript, HTML as strings. Comments say why, briefly. No dead code, no new dependencies, LF line endings.
- When a file changed, raise every `?v=` in `app.html` and `index.html` together, or browsers keep the old one.
- The three samples in `prototype/directions/` stay as a record. They use `data.js`, `i18n.js`, `content-zh.js` and `domain.js`.

## Saved data

What a student has is never lost or overwritten.

- It is in `localStorage`. `fswiss.v1` holds what belongs to the device: language, theme, motion, who is signed in. `fswiss.v1.<user id>` holds the data (`M.D`) and the state (`STATE` in `model.js`) of one person; without an account that is `guest`. `App.keep()` saves soon, `M.save()` now and says false when there is no room. The names come from the sample this began as: renaming them would lose what is saved. Data of the earlier look is under `studyproto.v6` and is not touched.
- `?keep=off` keeps nothing. The checks run with it, except the part that looks whether a reload keeps everything.
- Two tabs do not follow each other yet: the last one to save wins.
- `Store.migrate` runs at every load. It fills in from `data.js` a new collection, a new field of a record that has an `id`, and a new sample record. What the student deleted stays deleted. A change that a default cannot express is a new function at the end of `STEPS` in `store.js`. Old steps stay. To clear a field, set it to `null`.
- Accounts are behind the interface of `auth.js`, so a server can replace it. A password is in its input field and nowhere else; only a salted PBKDF2 hash is stored. Such a field has `data-secret`. Without WebCrypto there are no accounts. The key of a model provider is never stored or exported.
- `D.focus` has the finished sessions and `D.focusSet` the lengths. The clock that runs is `M.S.run`: only times, so it goes on when the page is closed. Its `marks` are the minutes in which the phone was picked up. Less than a minute and a rest are not kept. No streaks, no praise, no loss for ending early.
- `D.chat` has the questions and the student's corrections (`mine`), never the answers: those are made from the material each time. A card that is asked today is not answered in the conversation. Which courses it may read is `neverSend` of the course, the same switch as in Settings.
- Members of a project are named by id. `D.actingAs` is who acts in Projects, for a demonstration, and not the account. All rules of a task are in `Tasks.refusal` and `Tasks.step`: never decide them in a page. No ranks and no scores of members.
- `M.S.rec[cardId]` is the page of a card for one day: its question, words, opened help and result. Words that were not submitted move on to the next day; a submitted answer is also a record in `D.sessions`.
- After a miss, after help or after the source was looked at, every further answer of that day is practice (`held`). A card whose question the student rewrote, or without key points, is judged by the student against the source, and the record says so.
- A link in a note is stored by id (`[[c:c2]]`), never by name: use `Links.toEdit` and `Links.toStored`. Change the words of a record with `Links.write`, and show them with `Content.of(record, field)`.
- A passage can be deleted, so an anchor may lead nowhere: `M.anchor` says so.
- Forms that are not saved yet are in `D.typed`.
- A new card is made with `M.fresh`, which gives its day (`Plan.firstDay`) and puts it into today's row. Say `M.told(id)`, never a fixed promise, and take it back with `M.drop(id)`.
- A record the student makes gets its id from `Store.newId()`. Today is `M.TODAY`, never the computer's clock: the sample course begins on 17 December 2026 and moves on with the real days that pass and with "To tomorrow".
- `D.own` is true when the student began with their own material: the data then holds nothing of the sample.
- `hue` of a course is the number of its colour. A new course gets it from `Domain.nextHue`. It never changes when another course is deleted.

## This repository is public

- Commit no image of others unless its licence is open and the credit is beside it. The covers of articles are the only such images; see Articles.
- Commit no personal data, no keys, no file of a student.
- Never invent sample articles, titles, links, dates or authors.

## Run and check

```
jwebserver -b 127.0.0.1 -p 5173 -d "<full path>/prototype"
node prototype/js/test.js
```

Any static server does. The checks need Node 18 or later and Chrome or Edge, and take about five minutes with the two browsers they start (`--one` for one, `--logic` for none). `node prototype/tools/pages.js look|more|use|loop|feel|late|fit` runs one part of the pages, a minute or less each. If a command is not found, it may still be on the computer: `jwebserver` is in Android Studio's folder under `jbr/bin`, and `node` in Visual Studio 2022's folder under `MSBuild/Microsoft/VisualStudio/NodeJs`.

Before every commit:

1. `node prototype/js/test.js` ends with 0 failed and 0 not run. New rules have a check beside the others in `checks.js`, new pages and flows in `tools/pages.js`. Do not weaken a check to make it pass.
2. You have used what you changed in a browser, at the three sizes, and looked at it. The checks do not see an ugly page.
3. The documents say what the code does.

One commit for each stage, with a note in Chinese in `docs/stages/`: what changed, how to walk through it, what is left. Commit by path, so nothing else in the working tree goes along. Do not push or publish; the owner decides that.
