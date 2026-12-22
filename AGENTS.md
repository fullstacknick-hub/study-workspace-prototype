# Rules for changing this repository

For anyone who changes it, person or agent. The other documents give reasons and values; this one says what must hold after every change. Where a document and the code disagree, correct the one that is wrong in the same change.

## What is here

A study app for university students, in English and Chinese.

- `prototype/`: the web prototype. It is the specification of the app and is ahead of Android. No build step and no packages.
- `android/`: the Compose app. **It still has the old Material look and older learning rules.** Do not change it, and do not mix its files into a commit, unless the task is about Android.
- `docs/`: the plan, the look, the wording, and a note for each stage.

| Question | Document |
|---|---|
| What is planned and decided | `docs/EXECUTION_PLAN.md` |
| What the app has to do | `docs/source/functional-spec.md` |
| How it looks, with every value | `docs/SIGNATURE_SHEET.md`; drawn live by `prototype/signature.html` |
| Every word on screen, and the wording rules | `docs/MICROCOPY.md` |
| What each stage changed and left open | `docs/stages/` |

## Principles that survive every change

1. **Source-linked.** Every AI output names its role ("AI hint") and links to the passages it was made from. Opening a link shows that passage.
2. **The student can correct it.** Corrections are kept, marked "Edited by you", and never overwritten.
3. **The student controls the help.** Asking for a hint never gives the answer. Help opens one level at a time, the last two levels only after an attempt. An answer given with help open is practice and never proves anything. After a miss the app says how much is missing and offers the source first; the missed points are shown only on request, and that is help too.
4. **Built for small models.** The model gets one narrow job per request. Arithmetic, search, the schedule and graphs are done by code.
5. **Local first.** Materials stay on the device. Only the passages a request needs are sent.

A card's state never changes without a reason the student can read.

## Type

- **App text is 16 px or more,** lines of facts and notes in the margin too. The owner's firm rule. Toolbar and test panel: 14 px or more.
- **There is no grey text.** What matters is in ink (`--on-surface`) at normal size. What only some need goes to the detail page. What only decorates is deleted. Do not bring back a role for muted text, and do not fade text with `opacity`.
- An empty field has a label, not example text. Only the search field shows its name inside.
- **Exception:** the size of the reading text is the student's choice (12 to 28 px). It covers the reader, the project draft and the card page, where an answer is never under 18.
- Chinese reading text is justified, and a paragraph starts with a 2-character indent. Latin text is never justified. Chinese is never slanted.

## The look: the annotated page (旁批)

> The text column holds only what is to be read or written. The margin beside it says why today, from where, how far.

A textbook with notes in its margin: paper, ink, one green. On a phone the margin folds into one line above the text. It grew out of Broadsheet, which the owner chose from the samples in `prototype/directions/`; those stay as a record and are not changed. Only their sample articles were replaced, in stage 3, with verified ones. Use the tokens, never raw values:

| For | Token | File in `prototype/css/` |
|---|---|---|
| Page background, text | `--surface`, `--on-surface` | `tokens.css` |
| "Write here", a word that can be tapped; the edge of a sheet on the same paper | `--outline`; `--outline-variant` | `tokens.css` |
| The green: current place or choice, main action, a change that just happened. Nothing else | `--primary`, `--on-primary`, `--primary-press` | `tokens.css` |
| Errors and a loss to confirm; the three caution phrases | `--error`; `--caution` | `tokens.css` |
| Weight of a line: here you are or just changed, all others; the line that opens a part | `--mark`, `--hairline`; `--part-line` | `tokens.css` |
| The margin and the space to the text | `--side`, `--side-gap` | `tokens.css` |
| Colour of a course, in the graph only | `--course-1` to `--course-3` | `graph.css` |
| Text: size, weight and family together | `font: var(--type-…)` | `tokens.css` |
| Space | `--row`, `--gap-stack`, `--part-above`, `--part-below`, `--m` (page margin), `--pane-pad`, then `--s1` to `--s12` | `tokens.css` |
| Paper, ink and highlighters of the reading page | `--rs-…`, `--hl-…` | `reading.css` |
| Every duration and curve | see below | `motion.css` |

- **A line means one of six things:** here you are, this has just changed, this word can be tapped, write here, the edge of a sheet of paper, here another part begins. The last one (`--part-line`) is a pale hairline over each part of a page but the first, and between two columns that stand side by side. The owner asked for it: few lines, but enough to tell the parts apart. Never put one between rows: leave space, at least twice as much between two items as inside one. At most six of them on one screen; a check counts them. Progress is a number, never a bar.
- **The serif is for what is read or answered, the sans is the app speaking.** On Today the size of a question is its rank in the schedule (`plan.js`) and nothing else.
- **What is chosen** is bold with a 3 px green line under the word, or at the side of a row. A word that can become bold has `data-word`, which keeps the room, so nothing beside it moves.
- **Every control has its states:** pointed at (only inside `@media (hover: hover) and (pointer: fine)`), pressed (heavy and green at once), focus, not possible now (dashed, with the reason), working (`…` after 300 ms in room kept free). A touch area is 48 px high or more.
- **Four motions and no fifth.** *Answer*: a press, and 120 ms to let go. *Unfold*: a page, pane, sheet or menu opens out of the control that was used and goes back the same way (`data-m="level"`). *Shift*: an item travels to its new place (`data-mk`, `data-m="item"`). *Stroke*: a line is drawn under what changed (`data-mk` with `data-mv`). The next card, a tab, a choice and anything from the keyboard appear without motion. Nothing moves while the student reads. With reduced motion a new page or sheet only fades in.
- **Deleting has Undo, not a question.** `App.undoable(text, params, change)` makes the change and shows the notice, which stays until the page is left. Ask first only where nothing can be brought back (reset, giving up a form).
- **The idea is for us.** No word of it on screen: no "margin", no "annotation".
- **Not allowed:** cards, fills (one exception: the squares of the activity page), rounded corners, shadows, gradients, pills, floating buttons, tinted boxes for what is selected, a second accent colour (the three course colours, `--course-1` to `--course-3` in `graph.css`, stand only in the graph, only as a fill with an edge in ink, always beside the course's name), colour as the only signal, red for a learning state, mascots, sparkle icons.
- **Icons.** A control is a word. An icon stands only where the signature sheet lists it, and is drawn as a `<symbol>` in `index.html`, never taken from a font. The learning states use the five drawn glyphs (`UI.mastery`) with their label, always.
- **A control that cannot be used yet** keeps its word in ink and has a dashed line.
- The reader has one `.rs` inside another. Never set `--rs-size`, line height, gap or a font on `.rs` in the CSS: the inner one would undo the student's settings. The defaults are in `app.js` and reach the page through `rsAttrs()`.

## Words

1. Read the rules at the top of `docs/MICROCOPY.md`.
2. Add the string to `prototype/js/i18n.js` as one row, `'key': ['English', '中文'], // note`, and the same row to the same table in `docs/MICROCOPY.md`.
3. Use it with `t('key')`. If the code puts a key together (`t('some.' + x)`), list it under `MADE` in `prototype/js/checks.js`.
4. Delete rows that nothing uses, in both files.

Write the Chinese as a Chinese writer would, short and plain, not as a translation. Never join two strings into a sentence. Chinese for the sample course is in `content-zh.js`, keyed by the English text, so change both together. A sample note has the same links in both languages; a check compares them. Toolbar and test panel are in English only, except what the participant of a student test reads.

## Articles

- The list in `articles.js` is fixed and says its date on screen. The app never fetches an article, and no check in `test.js` uses the network.
- Take an article only from a site whose robots.txt and terms allow it. Store the title, date, authors and link as the page gives them, and a summary of our own in both languages, at most two sentences. Never store the text of the article.
- To add one: open the page, fill in every field that the header of `articles.js` names (with `checked` and `terms`), then run `node prototype/tools/check-articles.js <id>` and `node prototype/js/test.js --logic`. The tool reads robots.txt for all programs and for the AI crawlers it names; a rule it cannot read, read by hand.
- A cover is in `prototype/img/articles/` and is CC BY, CC BY-SA or CC0. Its credit and licence are in the list and shown on the article's page. Without such a picture the cover is set from the title.
- A reason ("Because you are taking …") stands only where a word of the course is really in the article.

## The prototype's files

Classic scripts that share globals, in the order of `index.html`. Those before `screens.js` must run without a page, because Node loads them for the checks.

| File in `prototype/js/` | What it holds |
|---|---|
| `data.js`, `content-zh.js`, `samples.js` | The sample course with the topic words of each course, its Chinese, sample answers |
| `i18n.js`, `ui.js` | Strings and dates; small drawing helpers |
| `domain.js`, `grade.js` | Learning rules, schedule, arithmetic; grading of an answer |
| `plan.js` | Today: which cards, in what order, for what reason; new cards a day; a passage that is missed again and again |
| `finder.js` | Search in the student's own material: words in both languages, ranking, what is marked in a result |
| `import.js` | Reading a file or pasted text into pages and paragraphs; draws and saves nothing |
| `layout.js` | The arithmetic of the graph: places of the points, which labels fit, where an arrow key goes |
| `store.js` | Saved data: the day, ids, migration, and the place of each person's data |
| `links.js` | Links between sources, cards, terms and notes: parsing, backlinks, mentions, rename |
| `auth.js` | Accounts: `Auth.repo`, simulated on this device |
| `tasks.js` | Group work: the states of a task, who may do what, the activity log and who sees it |
| `articles.js`, `recommend.js`, `article-source.js` | Daily reading: the fixed list of articles, their order and reasons, an article in the library and its pasted paragraphs |
| `checks.js`, `checks-find.js`, `checks-add.js` | The logic checks; those of search; those of import, courses and an empty start |
| `screens.js`, `review.js`, `return-source.js`, `account.js`, `reading-list.js`, `graph.js`, `project-work.js` | Pages, sheets and actions; the card page; the source opened after a miss, with the question beside it; the first page, Create account, Sign in; daily reading, the article page, articles in the reader; the graph; a project's tasks and activity |
| `today.js` | Today, and the page of a day that is done |
| `add.js`, `courses.js` | Adding material, what was read before it goes into the library, deleting a source; the form of a course with its exam date |
| `ask.js`, `problem.js` | Library's search results, Ask, the sources for a sentence or a question; a problem the student can't solve |
| `link-pages.js`, `link-list.js` | The page of a source, card, term and note, their forms; the list that opens at `[[` |
| `app.js`, `motion.js` | State, rendering, history, saving; the motions |
| `test.js` | The test panel, and the command of the checks |

**To add a page, sheet or action,** write a new file, load it after `screens.js`, draw with `Screens.kit` and register once with `Screens.add({ routes, sheets, act, input, change, after })`. Its header in `screens.js` shows how. `after(route, root)` runs after every render. A route can have `up(route)`: the page Back goes to when there is no history, after a reload. Then add a row to `VIEWS` in `prototype/tools/walk.js`, and to `OVER_TEXT` if it can lie over the reading page.

- Every page works on a phone (412 × 915), a tablet held upright (800 × 1280, which is `medium()` and not `wide()`) and a tablet on its side (1280 × 800), in both languages, light and dark, with full and reduced motion.
- Two whole columns on a tablet are `.split` (`css/split.css`). An aside within a listing is `.withside` (`css/screens.css`). While a source is open after a miss (`route.task`) the reader has no side pane: ask `hasPane()`, not `wide()`.
- Put everything a student or a file wrote through `UI.esc()`.
- Code style: compact plain JavaScript, HTML as strings, actions by `data-act`. Comments say why, briefly. No dead code, no new dependencies, LF line endings.
- When a file changed, raise every `?v=` in `index.html` together, or browsers keep the old one.

## Saved data

What a student has is never lost or overwritten.

- It is in `localStorage`. `studyproto.v6` holds what belongs to the device: language, theme, reading settings. `studyproto.v6.<user id>` holds the learning data of one person; without an account that is `guest`. Save only through `App.persist()` or `App.persistSoon()`. `persistSoon(failed)` calls `failed` when the save did not work, so a page can say so and keep the words.
- Accounts are apart from it, under `studyproto.accounts.v1`. The pages use only `Auth.repo` (its header gives the interface), so a server can replace it. Another person comes in through `App.enter`, and only after `App.persist()` said yes: when the storage is full, the open page holds the only copy of the newest work.
- Two tabs can be open. What one saves, the other takes over before it saves again (`follow` in `app.js`), and it follows who signs in or out.
- Members of a project are named by id. `data.actingAs` is who acts in Projects, for a demonstration. It is not the account, which only gives the student (`me`) the name that the others see. Change it only through `App.setActor`, which also leaves pages of the student's own library that were opened from Projects. All rules of a task are in `Tasks.refusal` and `Tasks.step`: never decide them in a page.
- A new card is announced with `App.log('card-created', { card })`, a submitted written answer with `App.log('review-done', { card })`; the activity of a project counts them. A completed review is stored without its card.
- Words of a task that are not sent yet (a comment, the note of a submission, a new task) are in `data.taskNotes`, each member's apart.
- A password is in its input field and nowhere else: not in `S`, the markup, a log, an export or an address. Only a salted PBKDF2 hash is stored. Such a field has `data-secret`. Without WebCrypto there are no accounts; never fall back to something weaker.
- A student test runs as the guest, on data and accounts that are not kept (`App.holdSaves`). It replaces `Auth.repo` too, so ask for `Auth.repo` each time and keep no copy of it.
- A browser with nothing saved starts on the page `welcome`. A script that clears the storage goes past it with `App.resetData()`.
- `Store.migrate` runs at every load. It fills in from `data.js`: a new collection, a new field at any depth of a record that has an `id`, and a new sample record (card, source, passage …). What the student deleted stays deleted.
- It cannot see a new item in a list inside a record (a member of a project), or a new field in a list without ids (the sentences of a draft). These, and every change that a default cannot express, are a new function at the end of `STEPS` in `store.js`. Old steps stay.
- To clear a field, set it to `null`. A deleted field is filled in again.
- The page of an answer and the opened help belong to one day. Words that were not submitted move on to the next day; a submitted answer, attempt or explanation is also a record with its text in `S.data.sessions`.
- `S.data.feed` is `{ likes: { articleId: date }, saves: { articleId: date } }`. An article in the library is a source with `type: 'article'` and `articleId`. Its passages have `kind: 'summary'` (ours) or `kind: 'pasted'` (from the student). Every translation of a pasted paragraph is the student's own and never carries the AI label. Deleting the paragraph deletes that translation too, and the question says so. Text in the paste box that is not added yet is `pasteDraft` of the source, kept like the words of a card page.
- A passage can be deleted, so an anchor may lead nowhere. Use `anchorLabel`, which says so, and test that the passage exists before you offer a way back to it. A card without key points, whose passage is gone, says that there is nothing to compare with.
- A card without key points is judged by the student after comparing the answer with the source: `S.data.review[cardId].self` is `null`, `'clear'` or `'notYet'`. The same rules apply, the history entry has `self: true`, the session record is `'self-assess'` with `{ pass, assisted }`. A comparison that was left comes back to the same page (`enter` in `review.js`), so reading the source and leaving never makes a new answer that counts as unaided. "Not clear yet" is itself a miss: it offers the source, and because the comparison showed it, every further answer of that day is practice (`held`). "I don't know" on such a card is a miss too and offers the source.
- After a miss the question is pinned in the review record (`asked`: mode, own, text, key points) until it is answered in full, because a failed check changes the card's state. In `review.js` ask for it with `askedOf`, elsewhere with `Review.questionOf`, never from the card's state alone. It lasts one day: the next day `rec()` drops it and the state decides again. `held` says that after a failed check, or after the source or the missed points were looked at, every answer of that day is practice.
- A link in a note or a card's note is stored by id (`[[c:c2]]`), never by name. A field shows names: use `Links.toEdit` and `Links.toStored`. Show such a text with `LinkPages.inline`, or `Links.plain` inside a button.
- A field the student changed is listed in the record's `written`. Show the question, title and note of a card, and the title and text of a note, with `Content.of(record, field)`, and change them with `Links.write`, so a student's words show as written in both languages.
- `drafts` holds the forms that are not saved yet, each with only the fields that were changed (`now`) and what the item had when the first of them was changed (`was`), so saving writes nothing else and asks where the item has changed since. `gone` holds the names of deleted notes and cards, so texts that link to them stay readable.
- A card whose question the student rewrote, or that has own key points, is compared by the student like one without key points: its check, key points, hints and quiz were made for the old question and are not used (`checkOf`, `keyPointsFor`, `ladderFor` in `screens.js`). Rewriting the question also unpins the question kept after a miss.
- `S.data.graph.moved` holds the places of the points the student moved on the graph page.
- A record the student makes gets its id from `Store.newId()`. Today is `Store.today(S.data)`, never the computer's clock: the sample course begins on 17 December 2026 and moves on with the real days that pass.
- `S.data.own` is true when the student began with their own material: the data then holds nothing of the sample (`App.startOwn`, `Store.empty`), and today is the real day. The text in the paste field that is not added yet is `S.data.adding.text`; one the storage has no room for is only on the page (`S.pasted`), because in the data it would keep everything done later from being saved. A source that was added has `file` (its name, never the file), its passages `kind: 'added'`.
- `asks` on a card says that its note is the question the student wrote when they marked the passage. It then stands under the card's question. Rewriting the note clears it, because the note may hold the answer.
- `marked` on a card holds the words it was marked by, so the same words marked again, in either language, open that card.
- Midnight can pass while a card is open. A verdict or a follow-up question goes on with its page (`goOn` in `review.js`); an answer that was not submitted is kept, and today's question is asked (`stale`).
- A page passed today opens as it was only while the card still holds that state. Marking the card again, setting its state or rewriting its question ends it.
- Only an answer starts a new card or counts as reviewed; saving one does neither.
- A card made after the last one of the day is due the next day (`Plan.firstDay`), so a day that is done stays done. A passage marked as not understood still comes at once.
- The order of Today, the reasons beside the cards and the five new cards a day are in `plan.js`. `Domain.queue` is not used for them. A card that was answered is done for the day.
- `Store.undo(data, was, now)` puts back what a deletion changed and keeps everything that was written since.

## This repository is public

- Commit no image of others unless its licence is open and the credit is beside it. The covers of articles are the only such images; see Articles.
- Commit no personal data, no keys, no file of a student.
- Never invent sample articles, titles, links, dates or authors.

## Run and check

```
jwebserver -b 127.0.0.1 -p 5173 -d prototype
node prototype/js/test.js
```

Any static server does. The checks need Node 18 or later and Chrome or Edge, and take about five minutes with the two browsers they start (`--one` for one); `README.md` lists the options. If a command is not found, it may still be on the computer: `jwebserver` is in Android Studio's folder under `jbr/bin`, and `node` in Visual Studio 2022's folder under `MSBuild/Microsoft/VisualStudio/NodeJs`.

Before every commit:

1. `node prototype/js/test.js` ends with 0 failed and 0 not run. New rules have a check beside the others in `checks.js`. Do not weaken a check to make it pass.
2. You have used what you changed in a browser, at the three sizes, and looked at it. The checks do not see an ugly page.
3. The documents say what the code does.

One commit for each stage, with a note in Chinese in `docs/stages/`: what changed, how to walk through it, what is left. Commit by path, so nothing else in the working tree goes along. Do not push or publish; the owner decides that.
