# Learning app functional specification

Dec 16, 2026 · @fazzi · **Amended on 20 December 2026.** This is the brief's document with a few rules brought in step with the web prototype. Every change is marked *[Amended]*; the first version is in git at commit `2b2816b`. Features that are described here and not built yet are listed in `docs/EXECUTION_PLAN.md`.

## Scope and principles

The app is a study workspace for university students on Android phones and tablets, in which every AI output links back to the student's own material. This document defines functionality only; visual design, motion and layout come later.

**Users.** One student working alone, and optionally a project group of two to six.

**Priority.** Functions 1 to 3 (personal materials, learning feedback, multilingual reading) are primary. Function 4 (collaboration) is a supporting feature built on the same data.

### Principles that every feature follows

1. **Source-linked.** Every AI answer, card, translation and chart shows where it came from. Tapping the link opens the source at that spot.
2. **Inspectable and editable.** The student can correct any AI output. Corrections are kept, marked as user-edited, and never overwritten by regeneration.
3. **Student controls the help.** The app never gives a full answer when the student asked for a hint.
4. **Built for small models.** Each model request does one narrow job. Arithmetic, charts, search and file comparison are done by code.
5. **Local-first.** Materials live on the device. Only the passages needed for a request go to the model provider, using the student's own API key.

**Not in version 1.** Live co-editing, lecture audio recording, video, and any server run by the team.

*[Amended]* Version 1 has accounts, but only simulated ones. They exist on one device, so that several people can use it without mixing their work. There is no server behind them: no email is sent, an address cannot be verified, a forgotten password cannot be recovered, and nothing syncs. The app says so wherever somebody creates an account or signs in. Nobody needs an account: the app can be used as a guest, with the same features.

## Shared data model

All four functions read and write the same eight objects, which is what makes the app one product and not four tools.

| Object | What it is | Key fields |
|---|---|---|
| Source | An imported file, a capture or an article *[Amended]* | Type, title, course, language, version group, import date |
| Anchor | A location inside a source | Page and region, or a text range |
| Passage | A chunk of source text used for search | Text, anchor, language, search index entries |
| Card | One unit of knowledge | Type (term, concept, question, claim), text, anchors, mastery state, origin (AI or student), edited flag |
| Glossary entry | A term card with its translation | Source term, chosen translation, definition, field, anchors, locked flag |
| Course | A grouping of sources and cards | Name, term, language of instruction |
| Project | A container for group work | Members, sources, cards, draft, open questions, *[Amended]* tasks, activity |
| Session record | The log of one feedback session | Card, help levels used, result, date, the answer's text and whether help was open; for a source opened after a miss also the passages, the kind of question, the time it was open and who |

*[Amended]* A glossary entry also belongs to a course: the one of the source it was taken from.

*[Amended]* **Account.** A ninth object, kept apart from the eight: id, name, email, salted hash of the password with the number of rounds, date created. The password itself is never stored and never appears in logs, exports or addresses. Each account has its own set of the eight objects, and the guest has one too. When somebody creates an account, what they did as a guest moves to it, unless they choose to leave it with the guest. Language, theme and reading settings belong to the device.

*[Amended]* **Article.** An entry of the daily reading, kept apart from the student's objects: section (foreign press, academic, research news), title, authors, source, date, language, link, reading time, our own summary in both languages, topic words, terms of use, and a cover with credit and licence. Likes and saves are stored with the student's data, with their date.

*[Amended]* **Task.** Part of a project: title, what to do, state (open, doing, submitted, reviewing, returned, approved), assignee, due date, submitter, reviewer, submitted items (links to draft sections, cards and sources), timeline (time, member, step, state before and after, note, items). **Activity.** Part of a project: time, member, kind (work submitted, task reviewed, new card, completed card review) and the task or card it is about. A completed card review names no card. Members are referred to by id.

*[Amended]* **Note.** Kept with the student's objects: id, title (optional, else its first words), text with links, course (optional), passage it was written on (optional), date. It can stand alone or belong to a passage.

*[Amended]* **Link.** From a note or a card's note to a source, card, term or note. It is stored by the id of its target, so a new name changes no text. Connections from a card, term or note to the source it cites are read from the anchors and not stored.

*[Amended]* A card also has a title (optional, else the first words of the question) and own key points (optional; the student then compares the answer and judges it, as for a card without key points). If the student rewrites the question, the check, key points, hints and practice question made for the old one are no longer used.

**Mastery states.** Every concept and question card is in one of five states: new, confused, practicing, explained, retained.

- A card becomes confused when the student marks it.
- *[Amended]* It becomes practicing with the student's first attempt, or when a teach-back does not pass.
- It becomes explained when a teach-back passes.
- *[Amended]* It becomes retained when two delayed re-tests pass without help, on different days. Two on the same day count as one.
- *[Amended]* A failed re-test returns it to practicing, and the count of passed re-tests starts again.

## Function 1: personal materials

The student imports everything they study from, and the app makes it searchable, connected and reusable for the task in front of them.

### Import

- File types in version 1: PDF (including slides exported as PDF), images, plain text and Markdown. *[Amended]* Notes typed in the app are notes with links (F1.10), not a source.
- Ways in: file picker, the Android share sheet from other apps, and camera capture.
- Duplicate files are detected and not imported twice.

### What happens on import

1. Text is extracted page by page; scanned pages go through on-device text recognition.
2. Text is split into passages, each with its anchor.
3. Language is detected per passage.
4. Passages are indexed for keyword search and for meaning-based search.
5. The model proposes a title, course and key terms; the student confirms or edits.

*[Amended]* An article is added with its title, link and our summary only. Its text is not copied. The student pastes the paragraphs they need; an empty line ends a paragraph, and each gets its own anchor (paragraph number) and language. Pasted text stays on the device and can be changed or deleted; text not added yet stays in the box. There is no translation until one exists, and the student may write it, marked as theirs and never as AI. Deleting a paragraph also deletes the translation written for it, and the question says so; cards, notes, highlights and terms made from it stay.

### Features

| ID | Feature | Behavior |
|---|---|---|
| F1.1 | Library views | Browse by course, by topic (clusters of cards), by project, or by recent use. |
| F1.2 | Ask my materials | A question returns an answer built only from retrieved passages, each cited. If nothing relevant exists, the app says so. A labelled switch allows general knowledge. *[Amended 22 December 2026]* There is one place to ask, the conversation. |
| F1.3 | Related from earlier | While reading, a list shows related passages from other sources and courses. |
| F1.4 | Compare | Two sources or passages on one concept produce three lists: where they agree, where they differ, and what only one covers. |
| F1.5 | Version tracking | A new version of a file joins its version group after the student confirms. Changed pages are listed, and cards anchored to changed text are flagged for checking. |
| F1.6 | Apply to this problem | The student pastes or photographs a problem. The app lists their relevant cards and passages, and any prerequisite cards still in the confused state. |
| F1.7 | Daily reading *[Amended]* | After the review, Today shows real articles in three sections with the date of the list. Articles that contain words of the student's courses come first, with the reason. The student can read the original on its site, like, save, or add the article to the library. |
| F1.8 | Links *[Amended]* | Typing `[[` in a note or a card's note offers sources, cards, terms and notes by their English or Chinese name. Renaming an item changes the name in every link. Things with one name are told apart by kind and course. A name nothing has is marked "not found" and can be written or corrected later. |
| F1.9 | Backlinks and mentions *[Amended]* | Every source, card, term and note has a page that lists what links to it, and texts that name it without a link. The search for mentions is done by code: whole words in Latin text, the longest name first. A mention in the student's own note can be turned into a link; a source is never changed. Hidden while a check without help of that card is due. |
| F1.10 | Notes *[Amended]* | A note can stand alone or belong to a passage. It can be edited, renamed and deleted; what is typed is kept until it is saved or given up. |
| F1.11 | Graph *[Amended]* | Sources, cards, terms and notes as points; links and citations as lines. Filter by course and kind, show only what is connected to one item, search, drag, zoom, open an item. The same content as a list for screen readers. Drawn by code, without a model. A card whose check without help is due shows no connections until it is answered. The graph of one course opens from the dots on its head; a large point is a card that was reviewed, a small one not yet, and the list says so in words. |
| F1.12 | Conversation *[Amended]* | From every main page. Shows what is worth doing now, answers from the student's passages, and carries out four requests: today's cards, days to the exam, a clock, the graph. It does not answer a card that is asked today. The student chooses which courses it may read, corrects an answer, or makes it a card or a note. |
| F1.13 | Focus *[Amended]* | A clock of work and rests with lengths the student sets, or time away from the phone that counts how often it was picked up. Sessions belong to a course, are listed by day and week and can be deleted. |

### Edge cases

- Poor text recognition: the page is flagged and the student can correct the recognized text.
- Large files: processing runs in the background with visible progress, and finished pages are usable at once.
- Offline: import, reading and keyword search work; requests that need the model wait in a queue.

## Function 2: learning feedback

The student marks what they do not understand, chooses how much help to receive, and proves understanding by explaining it back and passing a later test without help.

| ID | Feature | Behavior |
|---|---|---|
| F2.1 | Confusion mark | Selecting any passage and choosing "I don't get this" creates a question card in the confused state, with an optional note on what is unclear. |
| F2.2 | Help ladder | *[Amended]* Four levels, opened one after the other from the lowest. Levels 3 and 4 open only after the student has written an attempt. Each level used is logged. *[Amended]* Going back to the source after a miss is logged as the Pointer level and opens no further level. |
| F2.3 | Step check | The student selects one line of a derivation, written with a stylus or photographed. The app says whether the step follows from the previous one and names the kind of error, without giving the correction unless asked. |
| F2.4 | Teach-back | The student explains a card by voice or typing. The app checks the explanation against the source passages, asks a follow-up question when every key point is there *[Amended: was up to three]*, and shows the result. *[Amended]* When points are missing, the app says how many and offers the source first; the points are shown on request. An answer given after that is practice. |
| F2.5 | Practice questions | Questions are generated from passages, each with its anchor: short answer, multiple choice, and apply-to-a-new-case. The student can flag a bad question. |
| F2.6 | Delayed re-test | One or more days after a teach-back passes, the card returns in the review queue with help switched off. *[Amended]* The intervals grow: 1, 6, 14, 30, 60 days (the first was 2 until 22 December 2026). The student cannot change them yet. *[Amended]* After a failed check the student can go back to the source and answer the same question again at once, as practice. The card is Retained only after it is explained without help and passes two later checks on different days. |
| F2.7 | Progress view | Per course: how many cards are in each mastery state and which moved this week. |

### The four help levels

1. **Hint.** *[Amended]* A short hint that points in a direction and never gives the answer.
2. **Pointer.** The student's own passages that address the question.
3. **One step.** Only the next step of the reasoning.
4. **Full explanation.** A complete answer with sources.

**How a teach-back is judged.** The result lists three things: key points covered, points missing, and statements that contradict the source. A pass needs all key points and no contradictions. *[Amended]* It also needs a good answer to the follow-up question, and no help or source open during the explanation.

*[Amended]* A card without key points is judged by the student, who compares the answer with the source and chooses "Explained clearly" or "Not clear yet". The same schedule applies, help or an opened source makes it practice, and the history says "Judged by you". "Not clear yet" is a miss and offers the source, which makes the next answer of that day practice. Leaving the comparison does not start a new answer: the student comes back to the same page. If the passage was deleted, the page says there is nothing to compare with.

### Rules

- The app never changes a mastery state silently; the student always sees why.
- The student can dispute a result and override it; overrides are logged.
- Step check on handwriting needs a model that accepts images. Without one, the feature is hidden.
- Session records can be exported as a file, so trial results with real students can be measured.

## Function 3: multilingual reading

The student reads foreign-language material with the original always in view, builds a personal glossary that keeps translations consistent, and turns formulas and figures into results they can check.

| ID | Feature | Behavior |
|---|---|---|
| F3.1 | Bilingual reader | Original and translation are aligned paragraph by paragraph. Translation runs per page on demand, not for the whole file. Selecting a paragraph highlights its counterpart. |
| F3.2 | Selection actions | On any selected text, or on a paragraph that is touched: Translate, Explain in context, Add term to glossary, Break down sentence, Ask a question. |
| F3.3 | Glossary | Each entry holds the term, the chosen translation, a definition, an example from the source, and anchors. Locked entries are applied to every later translation. |
| F3.4 | Figure and table reading | The student selects a region. The app explains the axes and legend, states the main finding, and extracts the data into a table. |
| F3.5 | Calculations | The student selects a formula or numbers. The model writes the expression and variable values; the app computes the result and shows each step. |
| F3.6 | Comparison charts | From an extracted or typed table, the model proposes a chart type, series and labels; the app draws it. Editing the data redraws the chart. |
| F3.7 | Annotations | Highlights and notes in either language attach to the original text and survive re-translation. |
| F3.8 | Expression practice | The student writes or speaks a summary in the target language and gets feedback on terminology, checked against the glossary, and on clarity. |
| F3.9 | Camera lookup | On the phone, pointing the camera at a printed page recognizes the text and offers the same selection actions. |

### Accuracy rules

- Every translated paragraph has a "wrong translation" action. The student's correction is stored and reused whenever that paragraph appears.
- If the model proposes a different translation for a locked glossary term, the locked one wins.
- Paragraphs containing formulas, or terms missing from the glossary, are flagged as lower confidence.
- Values read from an image are labelled "read from image, verify" until the student confirms them.
- Unit conversions and all arithmetic are done by the app, never by the model.
- Charts and calculation results save as cards with anchors, so they appear in the library and can be reused in projects.

**Dependency.** Figure reading needs a model that accepts images. Table extraction from text-based PDFs works without one.

## Function 4: collaboration

A project group shares sources and cards, writes a draft in which every claim can be traced to evidence, and tracks what is still unverified. There is no live co-editing; members exchange project bundles that the app merges.

| ID | Feature | Behavior |
|---|---|---|
| F4.1 | Project library | Members add their own sources and cards to the project. Each item records who added it and when. |
| F4.2 | Draft with evidence | The draft is made of sections and paragraphs. Any paragraph can have cards or anchors attached, found through library search. |
| F4.3 | Unsupported-claim check | The app splits the draft into claims and looks for supporting passages in the project library. Each claim is marked supported, partly supported, or no evidence found. The app never rewrites the draft itself. |
| F4.4 | Open-questions board | Each item has an owner and a status: open, being checked, or resolved. Resolving an item requires linking the evidence. |
| F4.5 | Discussion intake | A member pastes chat logs or meeting notes. The app proposes decisions, open questions and tasks; a member confirms each before it is saved. |
| F4.6 | Who can explain what | With each member's consent, the app combines mastery states for the project's topics. It suggests who presents which part and shows topics where no one is strong. |
| F4.7 | Export | The report exports as PDF or Markdown with numbered references and an evidence appendix. A presentation outline can be generated from the draft. |
| F4.8 | Bundle exchange | A member exports the project as one file and others import it. Sources can be left out to keep the file small. |
| F4.9 | Tasks, review and activity | *[Amended]* Members create, claim or assign tasks and hand in draft sections, cards or sources. Another member reviews: approve, or return with a comment. Nobody who has submitted work for a task, and not its assignee, can review it, also after a handover. Every step stands in the timeline, with what was handed in. An activity page shows how much each member submitted, reviewed and added on each day, with the events of a day on request. A card review counts when a written answer is submitted, whatever the verdict, once per card and day. No ranking and no scores. |

### Merge rules for bundles

- Items that exist in only one copy are added.
- If two members edited the same item, both versions are kept and flagged for the group to choose.
- Nothing is deleted by a merge; a deletion is recorded as a proposal that another member confirms.

**Privacy.** Sharing mastery states is opt-in per member and per project. API keys never travel in a bundle. *[Amended]* Tasks, timeline and activity are for members only. A card that is handed in shares its text and sources, never the student's answers or mastery; if a member changed a card that AI proposed, it says so. Completed card reviews are shown as a number only; a new card is named to others only after it was handed in.

## Phone and tablet

Both devices run the same app with the same features; the phone leads on capture and quick use, the tablet on long reading and handwriting. Stylus input is the only tablet-specific capability.

| Activity | Phone | Tablet |
|---|---|---|
| Capture | Camera capture, share-sheet import, camera lookup | File import, drag in from another app in split screen |
| Reading | *[Amended]* One column; tap a paragraph to show its translation below it. The original stays in view | *[Amended]* Held sideways: original and translation side by side while each column has room, with a panel for results and related material. Held upright: as on the phone |
| Handwriting | Photograph paper work | Stylus derivations, step check, handwritten annotations |
| Review | Review queue, teach-back by voice | The same, plus longer practice sets |
| Project | Open-questions board, *[Amended]* tasks, quick additions | Draft editing, the unsupported-claim check, *[Amended]* tasks beside their list |

### Continuity between devices

- Both devices hold the same library, cards, glossary and projects.
- Each device records the last source, position and open task. The other device offers to continue from there.
- Conflicts follow the same rule as project bundles: keep both versions and ask.
- The sync method is an open decision, listed at the end.
- *[Amended]* Signing in does not sync. An account of version 1 is known only on the device where it was created, and the same email on two devices is two accounts.

## Model layer

The app talks to cloud models through one configurable layer, and every feature is designed so a small, cheap model can do its part reliably.

### Provider settings

- The student adds one or more providers: name, base URL, API key, model ID.
- A "test connection" action checks the key and fetches the provider's model list.
- Keys are stored in the device's protected key storage. They never appear in logs, exports or bundles.
- The base URL is always editable, never fixed in the code.

### OpenCode Go specifics (source, read 16 December 2026)

- Base URL: https://opencode.ai/inference/go, with the key sent as a bearer token.
- Model list: GET /v1/models. GPT 6 Luna is among the models named on the page.
- Embeddings are offered in OpenAI's format at /openai/v1/embeddings, billed at list price outside the Go discount.
- The page states that text models can be called through several API formats, and points to the console for each model's exact path. Confirm the chat path there before coding it.
- Usage is capped: 20% of the monthly allowance per five-hour window and 50% per week. Heavy testing can hit the five-hour cap.
- The page does not say which models accept images. Check each one before relying on figure reading or step check.

### Task routing

- Each task type has an assigned model: translate, explain, extract terms, compare, grade teach-back, check claim, write formula, propose chart.
- The student sets a "fast" model and optionally a "strong" model. With only one set, it handles everything.
- Each model has capability flags: image input, structured output, context length. Features that need a missing capability are hidden or use on-device recognition.

### Rules for every model request

1. One job per request.
2. At most about six retrieved passages as context.
3. A fixed output structure, checked by the app.
4. One retry if the check fails, including the error in the retry.
5. If it fails again, the app says it could not produce a reliable result and offers the raw text.

### Done by code or on the device, not by the cloud model

- Arithmetic, unit conversion, chart drawing, version comparison, search ranking.
- Text recognition, speech-to-text and the keyword index.

### Cost, limits and failure

- Results are cached by passage, task, model and glossary version, so repeat views cost nothing.
- A usage counter shows tokens per task type, with an optional daily cap.
- Rate-limit responses trigger a wait and retry; an invalid key produces a clear message that links to settings.
- Offline requests queue and run when the connection returns.

### Privacy

- Before the first request, the app shows what kind of text is sent and to which provider.
- A per-course switch marks material as never sent to a model.

**Evaluation set.** Each task type has 30 to 50 fixed test cases. The set is run against every candidate model, and a feature is enabled for a model only if it passes that task's threshold.

## Build order and acceptance check

Build in eight stages, each usable on its own, so the project can stop after any stage and still demonstrate a working loop.

1. Model layer, provider settings and the evaluation set.
2. Import, passages and search; Ask my materials (F1.1, F1.2).
3. Reader with selection actions, bilingual view and glossary (F3.1 to F3.3, F3.7).
4. Confusion mark, help ladder, teach-back, practice and re-test (F2.1, F2.2, F2.4 to F2.7).
5. Calculations, charts, figure reading and step check (F3.4 to F3.6, F2.3).
6. Related material, compare, version tracking, apply to problem (F1.3 to F1.6).
7. Projects: bundles, draft, claim check, board (function 4).
8. Sync between phone and tablet; expression practice and camera lookup (F3.8, F3.9).

### Acceptance check: one path through all four functions

The app passes when one student can complete this path in a single discipline, using only a small model:

1. Import a foreign-language textbook chapter and a set of lecture slides.
2. Read the chapter in the bilingual view and lock five glossary terms.
3. Mark one passage as confusing and work up the help ladder.
4. Pass a teach-back on that card.
5. Pass the first re-test the next day with help off. *[Amended]* The card then shows Explained, 1 of 2 checks; the second re-test, on a later day, makes it Retained.
6. Add the card to a project and write a paragraph that uses it.
7. Run the claim check and see one unsupported sentence flagged.
8. Open the same project on the second device and continue.

## Open decisions

Eight choices are still open, and the first four change what gets built.

- [ ] Language pair or pairs for version 1.
- [ ] Discipline and course used for validation with real students.
- [ ] Sync method between phone and tablet: the student's cloud drive folder, direct transfer on a local network, or a small server.
- [ ] Meaning-based search: the provider's embeddings endpoint, or a small model on the device.
- [ ] Whether in-class capture (marking confusion during a live lecture, with audio) joins version 1 or waits.
- [ ] File types beyond PDF, images and text.
- [ ] Minimum Android version and the tablet used for testing.
- [ ] Competition deadline, which decides how many of stages 5 to 8 fit.

## Note added with the brief (17 Dec 2026)

The owner's requested delivery path: first a front-end prototype, then back-end functionality added gradually, and finally conversion into an Android app.
