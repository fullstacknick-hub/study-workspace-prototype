# Execution plan: bilingual study app

Date: 17 December 2026. **Amended on 22 December 2026, stage 12 (`docs/stages/stage-12.md`): one main line, "read material, understand it and remember it". Everything else helps it and stands beside it with a name.** **Amended on 22 December 2026, stage 11 (`docs/stages/stage-11.md`): the graph moves and has settings, wheels and a field of minutes in Focus, one plain box in the conversation.** **Amended on 22 December 2026, stage 10 (`docs/stages/stage-10.md`): Focus, a conversation with the AI, the graph of a course, four sets of course colours, serif titles.** **Amended on 22 December 2026, stage 9 (`docs/stages/stage-9.md`): the owner replaced the colour e-ink prototype with the Swiss tile grid, which has every function. Section 6 is new; where section 2 describes a page of the earlier prototype, the new one counts. The test panel with the student test went with the earlier prototype.** Amended on 19 December 2026, when the owner chose a new look, Broadsheet. It is in the web prototype. **The Android code still has the earlier Material look.** Amended again on 20 December 2026 after stage 1 of the second round (`docs/stages/stage-1.md`): type rule, checks, saved data and two learning rules; after stage 2 (`docs/stages/stage-2.md`): accounts, simulated on the device; after stage 6 (`docs/stages/stage-6.md`): tasks, review and activity in a project; and after stage 3 (20 December 2026, `docs/stages/stage-3.md`): daily reading, articles in the library and self-assessment; and after stage 5 (20 December 2026, `docs/stages/stage-5.md`): links between items, notes, and the graph. Amended on 22 December 2026 after stage 7 (`docs/stages/stage-7.md`): the look became the annotated page, the first check comes after 1 day, and the path from the student's own material to a passed check was closed. Amended the same day after stage 8 (`docs/stages/stage-8.md`): the owner replaced that look with the colour e-ink shelf.
Inputs: the aesthetic plan and the functional specification (both 16 Dec 2026, in `docs/source/`; the aesthetic plan was rewritten on 19 December 2026), and eight research reports in `docs/research/`:

| No. | Report | Area code |
|---|---|---|
| 01 | Is the aesthetic current, distinctive, broadly acceptable? | AE |
| 02 | Evidence and numeric checks of the plan's citations | EV |
| 03 | Avoiding the "AI-generated" look in visuals and copy | AI |
| 04 | Learning science behind the study loop | LS |
| 05 | Product loop, information architecture, build order | PL |
| 06 | Open-source projects to study or reuse | OS |
| 07 | Technology stack and delivery path | ST |
| 08 | Layout and presentation by screen size | LY |

Codes such as AE-3 or LY-8 point to a numbered finding in those reports.

A verification pass re-checked 59 load-bearing claims against their sources: 39 confirmed, 19 corrected (mostly narrowed or made more precise, none reversed) and 1 unverifiable (EV's font-test simulation rests on an assumed noise level). A completeness critic then resolved 17 contradictions between reports, each in favour of the area that owns the topic (ST for the stack, LY for layout, LS for learning rules, PL for sequence), and filled 11 gaps. Both are folded into the sections below and marked "critic" where they changed a decision.

---

## 1. Answers to the four questions

**1. Is the aesthetic current, appealing and broadly acceptable?** (The research judged the first plan, which used Material 3 and device colors. That plan was replaced on 19 December 2026; see section 6.)
- Current: yes for Android. Material 3 Expressive is stable in Compose Material 3 1.5.0 (18 Nov 2026), and Google Play Books already uses the plan's split of device colors in the frame and fixed pages for reading (AE-1, AE-4). It is less current for Chinese phones, whose skins have moved toward iOS-style glass (AE-6).
- Distinctive: the first plan was not. Stock components and device colors are what every careful Android app looks like. The look answers this with the page of a textbook with notes in its margin, and the parts only this app has keep their place in it: the reading page, the AI marker, the mastery glyphs, the source number and the line under an opened source. The signature sheet fixes them (AE-9).
- Broad acceptance: not tested yet. Three of the research fixes still apply and are in the prototype: no purple, Chinese reading conventions (justified text with a two-character indent, the translation under each paragraph), and quiet study screens. The fourth, a test with students, is section 9.

**2. How to minimize the "AI-generated" look.**
The plan already avoided most visual tells: no gradients, mascot or sparkle (AI short answer). What remained: the Material baseline purple (#6750A4) that any unthemed screen shows; bare "AI" and "Edited" labels; generic copy; and placeholder sample content. Fixes: a palette of its own (paper, ink and one green) and no cards, rounded boxes or shadows; role labels such as "AI translation" and "AI hint" with model, task, date and passages on tap; "Edited by you" with "Show AI original"; every string names a thing in the app or gives a number; one real course with uneven numbers and every caution state. The 25-rule checklist in report 03, section 6 is the working standard.

**3. Do the features form one self-contained loop?**
Yes, once six breaks are closed (PL short answer). The loop in one sentence:

> Every passage a student marks as confusing in their own material becomes a card they work through with the least help they choose. They prove it by explaining it back and keep it by passing a later test without help, and every step points back to the page it came from.

The breaks were: about a dozen outputs that fed nothing; missing data objects; no way into "practicing"; four entry points that skipped the hint-first ladder; no first screen; and a build order that put the loop behind three stages of infrastructure. Section 3 lists the fixes; the prototype implements them.

**4. Are layout, integration and sequencing sound?**
The layout instincts are right (4 dp grid, AI output beside the text), but four component choices and the width table were out of date, and two of them change what gets built (LY short answer). Section 5 has the corrected rules. The feature order is broadly sound for learning (LS section 8). The build order is not: it changes to a clickable loop prototype (M0) followed by one thin real slice of the loop (M1), then depth (section 8).

---

## 2. What has been built: the flow prototype (M0)

**Where:** `prototype/`. Run it with the `prototype` configuration in `.claude/launch.json` (Android Studio's bundled `jwebserver` on `http://127.0.0.1:5173`). It needs no installs. Fonts and icons are in the repository. It uses no network; every model output is canned.

**What it is for:** to fix the flows, the information architecture, the sample content and the learning rules before the Android build, and the look, and to run the student test of it. Report 07 recommends that the Android "front-end prototype" be built in Compose with fake data (section 7). This web prototype is the specification that the Compose step follows, for the flows and now also for the look.

**What it shows** (checked by `node prototype/js/test.js` at 412 × 915, 800 × 1280 and 1280 × 800, English and Chinese, light and dark: the learning rules, then every page and sheet for script errors, sideways overflow, small text, contrast and missing words, then whole tasks with real clicks):

| Part of the loop | Prototype behaviour | Research basis |
|---|---|---|
| First screen | "Today" has one main thing: the question that comes first, the largest text of the page, and one black control in words ("Start: 6 cards, about 26 min"). Under it three named rows: read on (at the page where it was left), the group's tasks, progress with the next exam. Then the other cards in the order of `js/plan.js` (section 3), and daily reading last. When all are done, the main thing is reading on (Owner, 22 Dec 2026: one direction, the rest helps) | PL 6.1–6.2 |
| Accounts | Create account, Sign in, Sign out, and "Look around" (先看看) as a guest. A new device opens on a first page: what the app is for, shown with one real sentence; the sample course or the student's own material; then the account. It comes again after signing out, with the account first; otherwise they are in Settings. Nobody has to sign in. Accounts are simulated on the device and the app says so; "Forgot password?" and "Verify email" are there, marked "Not available", and tell why. Only a salted PBKDF2 hash of the password is kept. Each person has their own learning data; a new account takes along what was done as a guest, unless the student says no. The pages know accounts only through `Auth.repo` (`prototype/js/auth.js`), the one place where a server would come in | Owner, 19 Dec 2026 |
| Navigation | Three words: at the bottom on phones, on the first line of the page from 600 dp up. Add and Settings are words on that line. None in the reader, a review, settings or the font comparison | LY-6, LY table 3 |
| Reader | Phone and tablet portrait open on Original; tap a paragraph to reveal its translation below it. Wide screens open on Both, side by side only while each column keeps 20 em, else stacked. Untranslated pages offer "Translate page" | LY-2, LY-8, LY section 4 |
| Translation layer | "AI translation" label once per page in Both; "Edited by you" with "Show AI original"; caution for formulas and low confidence; locked terms dotted-underlined; Chinese justified with a two-character indent | AI-4, AI-5, LY-15, EV item 6 |
| Selection | A touch on a paragraph takes all of it, a selection takes some words. Then a bar of words: Ask · Don't get it · Make card · Mark · More (breakdown, term, note, related, calculate and others). One line at the top of a source says so, and its end leads to the cards made from it | LY-4, LY section 5 |
| Results | Standard bottom sheet, partial height, no scrim, quote pinned on top (phone; max 720 dp on medium); supporting pane with Result · Related · Notes · Glossary tabs on wide screens; same result view in both. While a source is open after a miss there is no side pane: the result opens in a sheet over the source, and the question stays | LY-10, LY section 7 |
| Universal exits | Save as card · I still don't get this · Attach to… on every explanation and answer | PL-1 |
| Help ladder | On the card page: a sheet that shows one level at a time, with A little more for the next. In the reader: a vertical list. In both: Hint and Pointer free; One step and Full explanation open only after a written attempt; a self-explanation prompt after level 4; the rule "help never lowers this card's state" shown before use. Reading the source after a miss is logged as Pointer with `via: 'source'` and opens no further level | LS section 3, LY-5 |
| State machine | T1–T8 and T10 of LS section 7, with the reason for every change shown and logged; expanding intervals 1, 6, 14, 30, 60 days (the first was 2 until 22 Dec 2026); retained after two unaided checks on different days; a failed check starts the count again; reviews logged in FSRS shape | LS section 7 |
| Card page | One question on a page, in the reader's paper style: write, submit, see the result. The sentences that cover a key point are highlighted in the student's own text and named in the margin; a sentence that the source contradicts comes first. The page says how many points are missing and offers the source; after misses on three different days it suggests to read the passage again or to change the question; the points, with their source numbers, and the sentence that contradicts are shown on request. One apply-or-why follow-up before "explained". Opening help or a source makes the answer count as practice. English or Chinese, detected from the text. Sources, notes, quiz, state, history and the override are in "About this card" | LS sections 2 and 6 |
| Check without help | The same card page with help and sources hidden, a prompt that differs from the practised one, and no hint. "I don't know" is on every page that waits for an answer | LS T6–T8 |
| Back to the source | After a failed check, "I don't know", an explanation with points missing, a missed follow-up, a wrong practice answer or "Not clear yet" on a card without key points: the card's passages, numbered (missed points first), open in the reader with the question beside them (two columns on tablets held either way, a sheet with two heights on phones). "Answer again" returns to the same question with the student's words. That answer is practice, and so is every other answer of that day | Owner, 20 Dec 2026 |
| Links, notes, item pages | `[[` in a note or a card's note offers sources, cards, terms and notes by their English or Chinese name; the link is stored by id, so renaming changes every link. Every item has a page with what links to it and what only mentions it (found by code; a mention in the student's own text can be turned into a link). Notes can stand alone or belong to a passage. A card can get a title, a question of its own and own key points; the student then compares the answer and judges it. What is typed in a form is kept until it is saved or given up. No sources, links or graph before a check without help is answered |
| Graph | Own force layout and SVG, no library. It is alive: a pulled point takes its neighbours along, names come in with the zoom, pointing at a point lights what it leads to. Settings: name, kind, unconnected points, arrows, names, sizes, four forces, how it grew. One to three steps around a point, drag, zoom, keyboard, list. A filter hides points and moves none. A card with a check due shows no connections |
| Focus | A clock of work and rest, or the time the phone lies untouched, for one course. Two wheels set study and rest; with the phone down the time left is a level that falls. Beside the clock stands what the time is for: "Review 4 cards" (with the minutes they need) and "Read on" start the clock and open the thing, and the clock stays in its title bar. Before the phone is put down the student takes one question along; it comes first when the time is up. The session is kept with its minutes, the seven days are on Progress only. It never changes the state of a card | Owner, 22 and 23 Dec 2026 |
| Conversation | In the middle of the navigation. What is worth doing now, counted by code; answers from passages; a card that is due today is not answered but opened. A sentence can set the clock, open the graph or today's cards. The answer can become a card or a note and be corrected | Owner, 22 Dec 2026 |
| Add material | A file (PDF, Word, PowerPoint, text, Markdown) or pasted text becomes a source with pages and paragraphs. The student sees what was read before it is added, and chooses or makes a course. Only the text is kept, on this device. Reading a PDF needs a connection, because its reader is loaded when it is first needed; offline the app says so and offers to paste the text. A scan without text is refused with the reason. The two camera entries are marked "Not available" | F1.1; owner, 22 Dec 2026 |
| Courses | A course has a name, a code and an exam date, which the student can change. A course with anything in it cannot be deleted. A new student starts with the sample course or with own material and nothing else | Owner, 22 Dec 2026 |
| Search | Library searches while the student types: passages, cards, terms, notes and sources, by the words in both languages. It does not know meanings | Owner, 22 Dec 2026 |
| Ask my materials | It is the conversation: there is one place to ask and one list of questions, opened from the navigation or by "Ask" in the Library. An AI answer appears only for the question that has a prepared one; otherwise the passages that have its words; where nothing is found the app says so. Which courses may be read is set in the conversation. The page of its own with a course filter for one question is gone since stage 12 | PL-4 |
| A problem I can't solve | The student pastes a problem and gets the passages, cards and terms that belong to it, never a solution. It can become a card, which is on Today at once | PL-1 |
| Projects | Draft with claim check (status marker at the start of each sentence); "No evidence found" leads to Create open question · Search all my sources · Mark as my own argument; board with a column for each state and resolve-with-evidence; tasks (to claim, in progress, submitted, in review, returned, approved) with work handed in as links to draft sections, cards and sources, a review by a member who never submitted the task, comments and a timeline; activity: one row per member, one square per day, with the number in the square and the day's events below; people outside the group see only the project's name | PL-1 |
| Settings | Reading page, fonts and size; provider with API style, base URL, extra headers (`x-opencode-session`), key (only typed here, the prototype does not save it), fast and strong model; never-send per course; session-record export | ST section 7 |
| Compare two fonts | Replaces the one-minute test: two fonts, A B B A A B B A, rotated passages, a question after each, suggestion only at 3 of 4 rounds with no fewer correct answers; a run with any passage over 600 words per minute suggests nothing | EV item 3 |
| Student test | "Test panel" in the harness bar, part "Student test", one version: four tasks in a fixed order, recognized when done and timed, success yes/partial/no, assists, VisAWI-S, difficulty, "what would you change", the AI-look question, severity-rated issues, JSON export. A session runs as a guest; the owner's account and data are put aside and restored | EV item 5, AI section 8 |
| Checks and demo controls | The other two parts of the test panel. Checks: the logic checks, with their results. Demo controls: advance the sample course by a day, go back to 17 December, act in Projects as one of four members or as an outside classmate, reset the sample data. The sample course begins on 17 December 2026 and moves on with the real days that pass; the controls add days, so a later check can be shown without waiting | Owner, 19 Dec 2026 |
| Saved data | Everything is kept in this browser, apart for each account and for the guest. Language, theme and reading settings belong to the device. When a new version adds fields or sample content, saved data gets them at load; nothing the student has is removed or replaced. Every submitted answer is kept as a record, and unfinished words move on to the next day | Owner, 19 Dec 2026 |

**Known limits of the prototype:** accounts protect nothing from a person who can open the browser's developer tools, because the learning data itself is not encrypted, so they separate the work of people who share a device and no more; they need a page from `localhost` or over https; text selection uses the browser's, not Android's; T9 (check due), T11 (dispute one graded item) and T12 (source changed) are not built (the student can only change the state by hand, which is logged); working without a connection is not simulated; Today has no place yet for items assigned to you, requests waiting for a connection or version changes; the grader is a keyword stand-in for the model grader; help, explanations and translations are prepared texts: every sample source has them, but what a student adds has none, so its cards are compared with the passage by the student; search goes by words, not by meaning; the device frames are drawn, not real.

---

## 3. Product loop and information architecture

**Destinations:** Today (first screen), Library, Projects. Settings sits on the first line of the page (PL 6.1).

**Today's queue order** (`prototype/js/plan.js`, changed on 22 December 2026): checks without help, then confused cards (oldest first), then practice, then new cards, at most five a day. Inside a rank a course whose exam is nearer comes first; the exam changes the order and the reason that is shown, never a date. A card that is being practised and has no date comes back too. A card that was answered is done for the day, also when it was missed. Each card shows why it is there today. Tasks of a project that wait for the student stand on Today as one line. A new card is asked on the day it is made while that day is not done, otherwise the next day; the message says which.

**Where each feature lives:**
- Library: four small keys (Ask, Graph, Compare, Problem), under them the material itself: tabs Sources · Cards · Glossary · Notes, a course filter, and the order by course or by last opened. Graph opens every source, card, term and note as a point with its links and citations. On wide windows the chosen item opens beside the graph, on others under it. The same content is there as a list. On wide windows a source, card, term or note opens beside the list; a card row opens the card's page, and the review starts from there. Add is in the masthead.
- Reader: selection toolbar; bar at the foot of the page with Original | Both, Ask, Glossary, Text, More (Related, Notes, Find).
- Card: opened from Today or Library; one question per page (ask, result, back to the source, follow-up); hints in a sheet; sources, notes, quiz, state with its reason, history and change state in "About this card".
- Progress: opened from Library › Cards.
- Projects: Draft · Tasks · Board · Activity · Members (a project library tab follows in M3). A task is a page: on tablets the list stands beside it.

**Closing the loop (PL-1, PL-3, PL-4):**
1. Every explanation or answer ends in Save as card, I still don't get this, or Attach to.
2. Any first attempt moves a new or confused card to practicing (T3).
3. Ask, Explain and the reader's "Ask a question" reuse the one answer engine; questions from a reading selection start at the hint level.
4. "No evidence found" in a claim check leads to an open question, a search of all sources, or "my own argument"; an open question is resolved by attaching evidence, which also attaches to the card.

**Data model additions (PL-2):** Account (since 20 December 2026, simulated; every other object belongs to one account or to the guest), Translation (with correction and edited-by-student flag), Annotation (color meaning per student), Practice item, Key point (stored and editable per card), Check prompt, Mastery event (the log behind every visible reason), Claim result, Open question, Task and Activity (both part of a project), Note and Link (since 20 December 2026: a note stands alone or on a passage; a link is stored by id, in notes and in a card's note), and a card's title and own key points, Device state, Offline request queue, Session record. Topic, prerequisite link, ink page, per-member mastery, and calculation or chart cards wait for later milestones.

---

## 4. Learning rules

The prototype's `prototype/js/domain.js` is the reference implementation, written without DOM access so it ports line by line to Kotlin. The Kotlin port in `android/` was made before 20 December 2026 and is behind in two points of rule 3: it counts two passed checks on one day, and keeps the count after a failed check.

1. **States** stay new, confused, practicing, explained, retained. Flags (never states): check due, source changed, set by you.
2. **Transitions T1–T12** as in LS section 7. Every change shows its reason; the student can override and the override is logged.
3. **Retained** means two passed unaided checks on different days after explained. Two on one day count as one, and a failed check starts the count again. *Decided on 19 December 2026:* this stricter rule stays. The spec's acceptance step 5 now reads "pass the first check with help off; the card shows Explained, 1 of 2 checks". For a demonstration the test panel advances the day. *Decided on 22 December 2026:* the first check comes after 1 day, so that what a student explains today is asked again tomorrow (with FSRS defaults it would fall about 3 days out). Dates that were already set are kept.
4. **Help ladder:** Hint and Pointer are free; One step and Full explanation open after one written attempt; after Full explanation, ask the student to explain one step. Help never lowers a state. Assisted attempts can start practice but never pass a teach-back or count as a check. The source opened after a miss, and the missed points shown on request, are help for the next answer.
5. **Teach-back gate:** closed book; all essential key points covered, each with a quote verified in code; no verified contradiction; one apply-or-why follow-up answered. Grade one key point per request (LS section 6). The verdict is **advisory** until the grader's false-pass rate, measured against two human raters, is at or below a threshold set before the trial; until then the student confirms the state change.
6. **Checks:** rotate a closed-book explanation of one key point, an apply-to-a-new-case question, and a short-answer question. Never repeat the last practised prompt. After a failed check, or after help was looked at following a miss, every answer on that card for the rest of the day is practice; the next day the card's state decides again. *Open:* each card has one check prompt, so a later check repeats it.
7. **Disputes:** settled by the student's logged override, not by re-asking the model (LS summary point 5).
8. **Scheduling:** expanding intervals 1, 6, 14, 30, 60 days now; FSRS-6 through java-fsrs (MIT) later with default parameters, desired retention 0.90 and no per-student optimizer. Reviews are already logged in FSRS shape, so the switch needs no migration.
9. **Reuse in a project** labels a card "used in project" and never changes its state.

---

## 5. Layout and components

**Width classes (replaces the plan's table):**

| Breakpoint | Width | Typical device | Panes | Navigation | Results open in |
|---|---|---|---|---|---|
| Compact | < 600 | Phone portrait | 1 | Bar of three words at the bottom | Standard bottom sheet |
| Medium | 600–839 | Tablet portrait (~800) | 1; 2 for a task and its list | Masthead | Standard bottom sheet, ≤ 720 dp |
| Expanded | 840–1199 | Small tablet landscape; phone landscape (compact height) | 2 | Masthead | Supporting pane, 400 dp |
| Large | 1200–1599 | 11-inch tablet landscape | 2 | Masthead | Supporting pane, 440 dp |
| Extra-large | ≥ 1600 | Desktop windowing | 2–3 | Masthead | Supporting pane, 440 dp; third region allowed |

Decide by window size, never by device type (LY-1). The navigation and the widths are those of the prototype; the Android code still has the navigation bar and rail.

**Reading column:** cap at about 75 Latin or 40 Chinese characters; no minimum on phones (about 40–50 Latin or 20 Chinese characters is expected there). Side by side only while each column is at least 20 em; otherwise stack. Latin left-aligned and never justified; Chinese with a two-character first-line indent, justified where the renderer can do it, with a setting to turn justification off (EV item 6). Compose's `TextAlign.Justify` only stretches word spaces, and Android 15's inter-character justification exists only in the platform `TextView`, so justified Chinese means an `AndroidView` text view on API 35+ with its own selection path. Treat it as a *should*: test one Chinese paragraph in the Compose prototype first, and accept ragged-right Chinese in v1 if the second selection path costs too much (critic, gap 2). Paragraph gap in em: default 1.1, range 0.5–2 (EV item 9). Chinese line height 1.5–2.0, default 1.7.

**Second pane priority (LY section 7):** the student's latest request wins; unfinished output holds the pane; Related is the resting occupant and never opens the pane by itself; Notes and Glossary are tabs; reading settings borrow the pane on wide screens; the pane is closable.

**Components on Android (material3 1.5.0, adaptive 1.3.0).** This list was written for the earlier look. The behavior each component was chosen for still holds (panes, sheets, adding to the selection toolbar); its shape, color and motion have to follow the signature sheet, so some will become custom. The prototype draws its own controls from `prototype/css/components.css`. The list: `NavigationSuiteScaffold` (ShortNavigationBar / WideNavigationRail); `ListDetailPaneScaffold`; `SupportingPaneScaffold`; text-selection toolbar via `appendTextContextMenuComponents`; `HorizontalFloatingToolbar` for page actions; `BottomSheetScaffold` for results; connected `ButtonGroup` for Original | Both and for answer language; expressive `ListItem` for the help ladder, cards and glossary; `FloatingActionButtonMenu`; `SplitButton` for Translate page and Export; `FlexibleBottomAppBar` for the docked primary action. Not used: segmented buttons, navigation drawer, baseline bar and rail, side sheets below 1600 dp, `MaterialShapes`, `LoadingIndicator` and wavy progress (use `CircularProgressIndicator` inside buttons and a plain `LinearProgressIndicator` on study screens).

Component caveats found by the verification pass:
- Bottom sheets (`BottomSheetScaffold`, `SheetState`) still carry `@ExperimentalMaterial3Api` in 1.5.0. Accept the opt-in, pin the version, and wrap the sheet in one app composable. `sheetPeekHeight` gives the partial height without a custom sheet.
- Compose Material 3 has no side-sheet composable at all; the supporting pane covers that role.
- Compose reports the Large and Extra-large width classes only when `supportLargeAndXLargeWidth` is enabled; without it a 1280 dp tablet reads as Expanded.
- App items appended to the text-selection toolbar always come after the built-in ones, and the filter API can only remove items. To lead with "I don't get this · Translate", filter out the built-in and PROCESS_TEXT items (installed translators would otherwise crowd the bar), then append the study actions followed by the app's own Copy, or supply `LocalTextContextMenuToolbarProvider`. Verify on a device.
- `MaterialExpressiveTheme` has no density parameter, so density is set per component (for example `ListItem` content padding).
- Model output is never streamed token by token: the app checks each structured output before showing it. Progress is shown per validated unit ("Translating page 12: 4 of 9 paragraphs").

**Touch targets:** buttons, chips and list items at least 48 dp. Source numbers inside running text keep the line height (WCAG 2.5.8 inline exception), accept taps within about 12 dp, and every paragraph's sources also appear in a 48 dp list (EV item 8, LY-11).

---

## 6. Look and identity

The look is the **Swiss tile grid** (瑞士拼格): tiles on a strict grid, the biggest one the next thing to do, each growing into its page. The owner's brief of 22 December 2026 set it, inspired by the work of Slava Kornilov; it replaces the colour e-ink shelf. `docs/SIGNATURE_SHEET.md` has every value and the way to Android. **Only the web prototype has it. The Android code still has the old Material look.** Bringing the look to Compose is the next step.

1. **Palette.** Page #EDEEF0, tile #F8F9FA, ink #0B0B0C; black and grey in the dark. Eight colors for courses, and a color means nothing else. No device or wallpaper colors.
2. **Red** is for errors and what is lost for good. A low mastery state is never red.
3. **Signature sheet:** grid, colors, type, pieces, AI label, mastery glyphs, motion, what not to do, Android.
4. **Emphasis and motion.** One black main action. No outlines, shadows or gradients; glass only on what floats. None of the app is under 16 px; the size of the reading text is the student's own. One spring for all motion; nothing moves while the student reads; reduced motion leaves only short fades.
5. **Reading papers:** plain, warm, green, night, each with its ink and four highlighters; color is never the only signal. Protect them from forced dark modes (AE-11).
6. **App icon:** the half-filled Practising glyph, adaptive with a monochrome layer. Its files still have the teal of the earlier look; the new colors are not decided.
7. **Copy:** sentence case; controls named by their action and kept through the flow ("Lock term" leads to "Term locked"); progress text names the work; no persona, praise, typewriter streaming or model-written headings; a bilingual microcopy list fixes the Chinese for I don't get this, Hint, Pointer, One step, Full explanation (AE rec. 13; AI rules 15–24).

---

## 7. Technology path

The owner's three steps map onto report 07's plan:

**Step 1, front-end prototype in Compose (started, in the earlier look):** an Android Studio project in Kotlin with Compose BOM 2026.12.00, material3 1.5.0, adaptive 1.3.0, Navigation 3 1.2.2; compileSdk and targetSdk 37; minSdk 28 provisional. `ui/` composables take plain state and callbacks (no `Context`, which keeps a Compose Multiplatform web build possible later); `data/` holds repository interfaces with `Fake*` implementations returning the canned outputs from `prototype/js/data.js`; `domain/` ports `prototype/js/domain.js`. Previews at all screen sizes, light and dark, and font scales. Add a tablet AVD and a resizable AVD to the existing phone AVD. Everything needed is already installed. Theme: the code has `MaterialExpressiveTheme` with a teal scheme in `Color.kt` and a "Follow device" setting. These belong to the earlier look and have to be replaced. The source of the new values is `prototype/css/tokens.css`, `reading.css` and `motion.css`, and `Color.kt`, `Type.kt` and the shapes take them from there.

**The web prototype and Android:** since 19 December 2026 the web prototype is ahead of the Android app. It has the new look, and it is where changes are tried first; Compose follows. It is the flow specification, the reference for the look and the version the student test uses. This reverses the earlier rule that it gets fixes only and that the Compose build is the prototype of record.

**Daily reading** is a fixed list of 17 real articles as of 19 December 2026, ranked by code from the words of the student's courses. Open for the real app: where new articles come from, how often, and who writes the summaries. Until then nothing is fetched.

**Step 2, on-device back end, stage by stage:** replace one fake at a time, keeping the app runnable:

| Stage | Real implementation |
|---|---|
| Model layer and evaluation set | OkHttp or Ktor client; per-provider API style, base URL, models URL, extra headers and key (Keystore AES-GCM with DataStore); structured-output check with one retry and a raw-text fallback; result cache by passage, task, model and glossary version; usage counter |
| Import, passages, search | File picker and share sheet; WorkManager per-page pipeline; `androidx.pdf`; bundled ML Kit OCR (PaddleOCR ONNX as the fallback without Play services); Room 3 with FTS5 and a bigram column for Chinese |
| Reader and glossary | Real anchors; paragraph translation in batches of about 4 paragraphs; locked terms inserted in the request and checked in code afterwards |
| Feedback loop | Domain port; session records; check scheduling |
| Later stages | EvalEx for calculations, Vico for charts, KaTeX for formulas, androidx.ink for the stylus, project bundles as zip files |

**Step 3, "conversion into an Android app"** becomes release hardening: R8, signing key outside the repository, a device matrix (one phone without Play services, one Chinese-OEM phone, a stylus tablet, a foldable or resizable emulator), TalkBack and font-scale pass, data export for the trial.

**Model providers:** OpenCode Go works but needs the `x-opencode-session` header on chat requests, and its terms describe it as built for coding agents with traffic monitoring. Do not make it the only provider. Keep at least one domestic OpenAI-compatible provider (DeepSeek, Alibaba Model Studio, Moonshot, Zhipu or SiliconFlow) in the evaluation set (ST section 7). Go's default allowed regions are Europe and the United States; requests from China need the workspace's region setting to allow "Global". Pace evaluation-set runs to stay under Go's 5-hour cap (20% of the monthly allowance).

**PDF pages to passages (new M1 risk):** `androidx.pdf` returns each page's text with character bounds, but no paragraphs, reading order, font sizes or columns. Column detection, header and footer removal, de-hyphenation, footnotes and formulas are custom code, and passages, anchors, bilingual alignment and the translation cache all depend on them. Plan two views: a reflowed view (default for prose chapters; presets, fonts, bilingual) and a page view (slides, figure and table regions, scanned pages, checking a passage against the page). Start M1 with a spike on the real validation chapter and slide deck, with Markdown or plain-text import as the fallback.

**Chinese keyword search:** an overlapping two-character (bigram) column in the FTS5 index is the primary method, as in Lucene's CJK analyzer; it needs no dictionary and matches two-character words. ICU word segmentation is optional, for highlighting only.

**Privacy notice:** bundled ML Kit still opens a telemetry connection through Play services when they are present, so "files stay on this phone" needs that footnote.

**If users are in mainland China:** bundled ML Kit artifacts only, bundled fonts (the web prototype, too, needs its fonts stored locally), no Firebase; HarmonyOS 5+ devices cannot install the app (ST section 6).

**Reuse and licenses (OS):** decide the app's own license before copying any code. Reuse: androidx.pdf, Room, androidx.ink, ML Kit, PaddleOCR, java-fsrs, EvalEx, Vico, KaTeX, mikepenz markdown renderer, openai-java or openai-kotlin. Study only (GPL or AGPL): Read You, Readest, KOReader, Saber, AnkiDroid, Read Frog, kiss-translator. Do not use: FSRS-Kotlin (no license), mXparser (paid for commercial use), exp4j (archived June 2026). OATutor's hint and scaffold "pathway" JSON is a ready data model for the help ladder. java-fsrs (FSRS-6, no optimizer) is the only official JVM port; an Apache-2.0 third-party Kotlin port (`ru.lorddarthart.fsrs`, FSRS-5) also exists.

**Fonts:** the new look needs two Chinese families for the interface itself, Noto Sans SC and, for headlines, Noto Serif SC. A subset or a download will be needed. Each bundled CJK family is about 17–25 MiB (Noto Sans SC 17, Noto Serif SC 24, LXGW WenKai 25). LXGW WenKai has no bold weight, so defined terms in WenKai use Medium or Noto Sans SC bold; keep WenKai as an on-demand download.

**Sample chapter licence:** the candidate OpenStax *Principles of Economics 3e* section 5.1 is CC BY-NC-SA 4.0 and its page forbids use in LLM training without permission. It suits a non-commercial competition build with attribution and with the precomputed translations shared under the same licence, if the chosen provider does not train on inputs. It does not suit a commercial release.

---

## 8. Milestones

| Milestone | Contents | Done when | Status |
|---|---|---|---|
| **M0 Flow prototype** | Section 2 | The whole loop is clickable in about two minutes on phone and tablet | Done (web), in the new look; the Compose rebuild (step 1) has started, in the earlier look |
| **M1 Core slice** (real data, one device, one model) | Spike first: PDF page text to paragraphs on the real chapter and slides (section 7); text-PDF import and share sheet; passages with anchors; keyword search; reader with per-paragraph translation; "I don't get this" → card; one answer engine with help modes; Pointer by keyword retrieval with chips that open the anchor; teach-back graded against stored key points; check scheduler with a demo control for the day; Today queue; mastery-event log; override; provider setup with test connection; cache; evaluation set of 10–15 cases each for hint, one step, cited answer, grade teach-back, translate; bundled sample chapter with precomputed outputs | Import a chapter, mark a passage, get a hint whose chip opens the passage, pass a teach-back, see the check arrive and pass it with help off, and see why each state changed | Must |
| **M2 Reading depth** | Aligned bilingual view; glossary locking applied to later translations; stored corrections; annotations; Ask my materials; practice questions wired to practicing; Progress view; OCR; camera capture | A locked term visibly changes a later translation; a practice answer moves a card | Should |
| **M3 Thin group extension** | Projects with shared sources and cards; claim check with stored results; open questions resolved with evidence; board; bundle export and import with add-only merge; Markdown export | The revised acceptance path below | Should |
| **M4 Connections** | Related from earlier (after the embeddings decision); Compare; version tracking; who-can-explain-what (opt-in); discussion intake | | Later |

**In the specification and in no milestone yet:** browse by topic (F1.1); apply to this problem (F1.6); step check (F2.3); teach-back by voice (F2.4); figure reading and comparison charts (F3.4, F3.6); expression practice (F3.8); camera lookup (F3.9).

If the deadline is short (under about six weeks part time, PL's estimate), ship M0 and M1 and show M2–M3 as prototype screens marked as such.

**Revised acceptance path (M3):** import a foreign-language chapter and slides; read bilingually, lock five terms, translate a later page and see them applied; mark a slide passage as confusing and work up the ladder, with the pointer citing the chapter; pass a teach-back and see why the state changed; pass the check with help off (the demo control advances the day; two days or more in the trial); add the card to a project and use it in a paragraph; run the claim check and turn an unsupported sentence into an open question with an owner, then resolve it with evidence; export the bundle, import it on the second device and continue from the recorded position.

---

## 9. Student test of the look

The owner chose the look, so the test no longer compares two variants and no longer decides between them. It is a single-version test: it finds what does not work and how the look is received.

1. **What is tested:** the web prototype. When the Compose build has the look, repeat the test on Android phones, at least one of them not a Pixel.
2. **Design:** one participant at a time, 5 to 8 people, one version. Four short tasks, always in the same order: show the translation of a paragraph, mark a passage as confusing and ask for a hint, and the same two again on other passages. The second pair shows what was learnt.
3. **Per task:** success (yes, partial with help, no), time, assists. A task ends by itself when it is done.
4. **After the tasks:** VisAWI-S (4 items, 1–7, "this site" adapted to "this app"; an unvalidated version, and the Chinese text is a first draft that still needs back-translation, acceptable for an internal test); one difficulty rating; "What would you change?"; "Did anything on these screens look or read as if an AI tool made it? What?".
5. **Throughout:** a list of issues, each with a severity from 1 to 4, merged across participants.
6. **What the result is for:** severe issues and failed tasks become fixes. Report the VisAWI-S mean against 4.5. With 5–8 people its 95% uncertainty is roughly ±0.7 to ±1.5 points, so it is a hint and not a pass mark (EV item 5).

The earlier prototype had a test panel that implemented steps 2–5 and exported JSON. It went with that prototype on 22 December 2026, so steps 2–5 need a new one for the tile grid before a test. Results of the earlier two-variant test stay in the export and are not counted. The font comparison stays out of the student test; it lives in Settings.

---

## 10. Measurements for the trial

Session records include: card id, event (T1–T12), state before and after, highest help level and time on each hint, whether each attempt was unaided or assisted, grader model and prompt version, each key-point decision with its quote, disputes and overrides, and each check's prompt type and result. Time with the source open after a miss is in the session records (`ms`, counted only while the app is in view), with the passages and the kind of question it came from. They support three checks (LS section 9): the grader's false-pass and false-fail rates against two human raters; whether retained cards pass a surprise unaided check two to four weeks later; and help-use patterns (hints before any attempt, hints read faster than about 0.25 s per word), used for research only, never for grading students.

---

## 11. Corrections to the source documents

The specification was amended on 20 December 2026, with the changes marked, where the learning rules and the reader of the prototype differ from it. The aesthetic plan was rewritten on 19 December 2026 and now includes the corrections that still apply. The rows on its colors, components, icons and the choice of the look give the new decision.

| Document and section | Change | Basis |
|---|---|---|
| Aesthetic plan: Color > App frame | Device colors and "Material's baseline scheme unchanged" → a fixed palette of paper, ink and one green (replaces the teal scheme of 17 December) | Owner's choice, 19 Dec 2026; AE-9, AI-1 |
| Aesthetic plan: red rule | Holds everywhere, because no color comes from the device any more | Section 6 |
| Aesthetic plan: Layout > alignment | Latin never justified; Chinese justified with a 2-character indent, with a setting to turn it off | EV item 6, AE-7 |
| Aesthetic plan: Reading column | 75 Latin / 40 CJK as maximums only; no minimum on phones | EV item 6, LY-7 |
| Aesthetic plan: paragraph gap | In em: default 1.1, range 0.5–2; CJK line height 1.5–2.0 | EV item 9 |
| Aesthetic plan: 48 dp targets | Inline markers use the WCAG inline exception plus a 48 dp sources list and 12 dp tap tolerance | EV item 8 |
| Aesthetic plan: research citations | Wallace et al.: each person read 5 of 16 fonts; Seckler et al.: "diversity", structure = symmetry and complexity; M3 Expressive: cite Bentley et al., CHI 2026 (48 participants, 33% faster fixation, 20% faster tasks), not "Google Research", and keep the "46 studies, up to 4×" marketing figure separate | EV items 2–4 |
| Aesthetic plan: Find your font | One-minute three-font test → "Compare two fonts" (section 2), Latin only until tested with Chinese readers, or drop it from v1 | EV item 3 |
| Aesthetic plan: Choosing the final look | The owner chose one of three directions; a single-version student test follows (section 9) | Owner's choice, 19 Dec 2026; EV item 5 |
| Aesthetic plan: Components | Standard Material components → controls of the look (words, rules, one filled button); behavior by width as in section 5 | Owner's choice, 19 Dec 2026; LY-4 to LY-6 |
| Aesthetic plan: Icons | A control is a word; a few icons from Material Symbols Sharp, one weight; the mastery glyphs are drawn | Section 6, AE-10 |
| Aesthetic plan: AI marker | Role labels; "Edited by you" with "Show AI original"; model, task, date and passages on tap | AI-4, AI-5 |
| Spec: screen width classes | Section 5 table; decide by window, not device | LY-1 |
| Spec: phone reading | Tap reveals the translation below the paragraph; the original stays | LY-8 |
| Spec: tablet reading | Side by side only while each column ≥ 20 em | LY-2 |
| Spec: mastery states and F2.1–F2.7 | T1–T12, retained after two unaided checks, help rule, closed-book teach-back with follow-up | LS section 7 |
| Spec: navigation | Today, Library, the conversation, Projects, Focus; Settings on the first line of Today | PL 6.1; Owner, 22 Dec 2026 |
| Spec: shared data model | Section 3 additions | PL-2 |
| Spec: "Not in version 1", shared data model, continuity between devices | Still no server of the team. Accounts exist, simulated on one device; signing in does not sync | Owner, 19 Dec 2026 |
| Spec: provider settings | API style, extra headers, models URL per provider; OpenCode Go not the only provider | ST section 7 |
| Spec: build stages | M0–M4 (section 8) and the revised acceptance path | PL section 8 |

---

## 12. Risks

1. **Reach:** Android only; no HarmonyOS 5+ users and no iPhone testers; about 40% of new phones sold in China cannot run the app (AE verdicts, ST section 10).
2. **Two looks at once:** the web prototype and the Android app differ until Compose follows. Every change made only in the web prototype widens the gap. The risk of device colors on Chinese skins goes away with the earlier look.
3. **Grader reliability:** small models grading free explanations are only moderately reliable and lean toward a student's suggested answer. Mitigations: per-key-point requests, code-verified quotes, logged override, measured error rates before the gate matters.
4. **Provider terms and reachability:** OpenCode Go's coding-agent terms; reachability of foreign providers from mainland China.
5. **Pre-stable libraries:** androidx.pdf (beta), Room 3 (new major), Navigation 3 (new). Pin versions and spike each one before stage 2.
6. **APK size:** headlines in Noto Serif SC make a second Chinese family necessary in the interface, and LXGW WenKai is a third (about 17–25 MiB each). Subset them or load them on demand.
7. **Team learning curve** with Kotlin, Compose and coroutines.
8. **PDF paragraphs:** turning `androidx.pdf` page text into passages is custom, load-bearing work (section 7).
9. **Store release in China:** an app that calls a hosted model counts as a generative-AI service provider (content review, labelling, data security, filing with the local Cyberspace Administration, model name and filing number shown). Not needed for a sideloaded competition APK.

---

## 13. Decisions for the owner

1. Language pair (English ↔ Chinese assumed throughout).
2. ~~Retained after one check or two?~~ Decided on 19 December 2026: two, on different days.
3. Keep "Compare two fonts" in v1, or drop the font test?
4. Users in mainland China? This decides providers, Play-services-free builds and distribution (sideloaded APK or store filing).
5. Does anyone need a browser link (for example competition judges)? If yes, keep composables Android-free and plan the Compose Multiplatform web module.
6. Competition deadline and what judges assess; this decides whether M3 is reachable.
7. The app's own license, before any code is copied.
8. Can a sample chapter with precomputed outputs be bundled (copyright)?
9. Minimum Android version (API 28 provisional).
10. Per-member mastery in projects in v1, or later?
11. The colors of the app icon: keep the teal of the files, or green and paper to match the new look?
