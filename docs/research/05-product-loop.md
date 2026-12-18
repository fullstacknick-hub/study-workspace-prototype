# 05 — Product loop, information architecture and build sequencing (area PL)

Researcher area: PL. Date of research: 17 December 2026.
Inputs: `docs/source/functional-spec.md` (the spec) and `docs/source/aesthetic-plan.md` (the plan), both read in full, plus the web and GitHub sources listed at the end.

Question: do the four functions form one logical, self-contained loop? How should the features be integrated, placed in the navigation, and sequenced for building?

---

## 0. Short answer

The four functions share a data model, and one real loop runs through them: **import → read → mark confusion → graded help → teach-back → delayed re-test → use the card in a draft → claim check**. But the loop is not closed as written. Six things break it:

1. About a dozen feature outputs go nowhere. Examples: "Explain in context", Compare, step check, expression practice, discussion-intake decisions and tasks, and above all the claim check's "no evidence found".
2. The eight-object data model has no home for things that features read or write: translations and corrections, annotations, practice questions, claim results, open-question items, topics, prerequisite links, per-member mastery, and a log of mastery changes.
3. Nothing moves a card into "practicing" except a failed re-test, and practice results never touch mastery.
4. Four features produce the same cited answer. "Ask my materials" sidesteps the hint-first help ladder.
5. The plan's navigation (Library, Review, Projects, Settings) gives no place to Ask, Glossary, Progress, the open-questions board or the provider settings. Neither document says what the first screen is.
6. The build order puts the differentiating loop (stage 4) behind three stages of infrastructure and commodity features. Stage 1 is not usable on its own, and the acceptance path needs five of the eight stages.

**Recommendation.** Make the first screen a daily "Review" (Today) destination. Cut the top level to three destinations plus Settings in the top bar. Close the missing transitions listed in section 3. Rebuild the sequence as a clickable loop prototype (M0), then one thin vertical slice of the core feedback loop on real data with one model (M1), then reading depth (M2), then a thin group extension that meets the full acceptance path (M3). Everything else sits behind explicit cut lines.

---

## 1. Method

1. I read both documents in full and extracted every feature (F1.1–F4.8), the import pipeline, the model layer, and sync/continuity.
2. For each one I recorded what it reads and writes in terms of the eight shared objects (Source, Anchor, Passage, Card, Glossary entry, Course, Project, Session record). I also recorded who consumes its output.
3. I looked for dead ends (outputs nothing consumes), orphan inputs (inputs nothing produces), missing transitions, and duplicated responsibilities.
4. I compared how ten comparable products structure their loop and navigation, using official docs, app store listings and release notes, GitHub repos, and reviews.
5. I checked Android navigation and adaptive-layout guidance on developer.android.com.
6. I evaluated the 8-stage build order and the acceptance check against these results, then proposed a revised sequence.

Time-sensitive facts I checked on the web are marked with a source number. Section 10 lists what I could not check.

---

## 2. Loop map: every feature traced to the data model

Legend: **R** = reads, **W** = writes, **→** = consumed by. "(none)" in the W column means the output is shown but not stored. ⚠ marks a gap.

| Feature | Reads | Writes | Consumed by | Gap |
|---|---|---|---|---|
| Import pipeline | File, camera image, share-sheet item | Source, Anchor, Passage (language, index entries); proposed title/course/key terms | Everything | Proposed "key terms" have no defined destination. They could become glossary candidates or term cards; the spec does not say. ⚠ |
| F1.1 Library views | Course, Source, Card, Project, "recent use" | (none) | Navigation | "Topic (clusters of cards)" needs a Topic object or a clustering job; neither is specified. "Recent use" needs a last-opened field. "By project" duplicates the Projects destination. ⚠ |
| F1.2 Ask my materials | Passage (retrieval) | Answer with citations (not stored) | Nobody | Dead end. No "save as card" or "I still don't get this". It also gives full answers, so it sidesteps the help ladder (see 3.4). ⚠ |
| F1.3 Related from earlier | Current Passage; Passages in other sources | (none) | Viewing only | Depends on the open meaning-search decision. Not connected to Compare or to card anchors. ⚠ |
| F1.4 Compare | Two Sources/Passages | Three lists (not stored) | Nobody | Dead end. No card type or note to save the comparison. ⚠ |
| F1.5 Version tracking | New file, version group | New Source version; changed-page list; "flag" on Cards | Nobody visible | Card has no flag field and no view lists flagged cards. Glossary anchors, annotations, cached translations and draft evidence on changed text are not covered. ⚠ |
| F1.6 Apply to this problem | Problem text/photo; Cards; Passages; **prerequisites**; mastery | (none; the problem is not stored) | Nobody | Orphan input: the data model has no prerequisite relation between cards. No route from the result to the help ladder or step check. ⚠ |
| F2.1 Confusion mark | Selection → Anchor | Card (question, confused, note) | F2.2, review queue, F2.7, F1.6, F4.1, F4.6 | Not listed among F3.2's selection actions (see 4.3). |
| F2.2 Help ladder | Card; Passages | Session record (levels used) | F2.7 indirectly | Level 2 "pointer" is the same retrieval as F1.2/F1.3. Level 4 is the same output as F1.2. |
| F2.3 Step check | One handwritten or photographed line, and the line before | Verdict and error kind (not stored) | Nobody | Dead end. Ink and handwritten pages are not an object. No link to a card or session record. ⚠ |
| F2.4 Teach-back | Card; anchored Passages; explanation (voice → speech-to-text) | Result (covered / missing / contradicting); up to 3 follow-ups; Session record; state → explained | F2.6, F2.7, F4.6 | The "key points" the result is judged against are not stored, so grading can drift between runs and the student cannot edit them (principle 2). The failure path is undefined. ⚠ |
| F2.5 Practice questions | Passages | Questions with anchors; "bad question" flags | Nobody | No object for a practice question or its answer. Results do not affect mastery. ⚠ |
| F2.6 Delayed re-test | Explained cards; interval | Session record; state → retained or practicing | F2.7 | The re-test **format** is unspecified (a teach-back again? practice questions? both?). ⚠ |
| F2.7 Progress view | Card states per Course; "moved this week" | (none) | Nobody | "Moved this week" needs a history of state changes, which no object holds. No route from the view to action, such as starting the cards that are due. ⚠ |
| F3.1 Bilingual reader | Passages per page; locked glossary; stored corrections | Translations; "wrong translation" corrections | Reader, cache | There is no Translation object, although corrections must be "stored and reused whenever that paragraph appears". ⚠ |
| F3.2 Selection actions | Selection | Translate → translation; Explain → (none); Add term → Glossary entry; Break down → (none); Ask → F1.2 answer | Partly | "Explain in context" and "Break down sentence" are dead ends. "I don't get this" (F2.1) and highlight/note (F3.7) are missing from the list. ⚠ |
| F3.3 Glossary | Term; proposed translation/definition | Glossary entry (locked flag) | F3.1 translation; lower-confidence flags; F3.8 | Scope undefined (global, per course, or per field?). Not in bundles. Terms never enter review. ⚠ |
| F3.4 Figure and table reading | Image region or text table | Explanation; data table ("read from image, verify") | F3.5, F3.6 | No Table object. |
| F3.5 Calculations | Formula or numbers | Expression, steps, result → saved as Card | Library, F4.2 | Card types (term, concept, question, claim) have no "calculation" type. ⚠ |
| F3.6 Comparison charts | Table | Chart spec → saved as Card | Library, F4.2, F4.7 | Same missing card type ("chart"). ⚠ |
| F3.7 Annotations | Anchor | Highlights and notes in either language | Nobody specified | No Annotation object. Unclear whether notes are searchable, exportable, or can become cards. ⚠ |
| F3.8 Expression practice | Student text or speech; Glossary | Feedback (not stored) | Nobody | Dead end. Not tied to a card or source. "Target language" depends on the open language-pair decision. ⚠ |
| F3.9 Camera lookup | Live camera text | (none) | Selection actions | A card made from a camera lookup has no Source to anchor to, which breaks principle 1 (source-linked). It duplicates camera capture at import. ⚠ |
| F4.1 Project library | Members' Sources and Cards | Project membership (added by, when) | F4.2, F4.3, F4.6 | A Card has one mastery field, but a shared card needs mastery per member. ⚠ |
| F4.2 Draft with evidence | Cards and Anchors via search | Draft sections and paragraphs with attachments | F4.3, F4.7 | The draft is one field inside Project. Paragraph-level attachments and edits need their own identity for merge. ⚠ |
| F4.3 Unsupported-claim check | Draft; project Passages | Claim status per claim (not stored) | Nobody | **"No evidence found" leads to no action.** Results are not stored, so they cannot be re-checked after edits or shown to teammates. ⚠ |
| F4.4 Open-questions board | Manual items; F4.5 output | Items (owner, status, linked evidence) | Nobody downstream | Not linked to confused cards or to claim-check results. ⚠ |
| F4.5 Discussion intake | Pasted chat or notes | Decisions, open questions, tasks | Open questions → F4.4 | Decisions and tasks have no object and no screen. ⚠ |
| F4.6 Who can explain what | Per-member mastery for project **topics** | Suggestions; "no one is strong" topics | Nobody | Two orphan inputs: per-member mastery and topics. A topic where no one is strong leads to no action. ⚠ |
| F4.7 Export | Draft, attachments, anchors | PDF/Markdown with references and evidence appendix; presentation outline | Terminal (fine) | — |
| F4.8 Bundle exchange | Project (+ optional Sources) | Bundle file; merged objects on import | Other members | Needs stable IDs, per-item edit versions and deletion proposals. The glossary is not listed in bundles. |
| Model layer | Provider config, routing, capability flags, eval results | Cache, usage counters, offline queue | All AI features | The eight task types do not cover all model jobs (see 7.3). ⚠ |
| Sync / continuity | All objects; last source, position and **open task** | Merged objects | Other device | "Open task" is not defined. The merge rule "a deletion is a proposal another member confirms" does not fit one student with two devices. ⚠ |

### 2.1 The loop as written, and where it breaks

```
            ┌─────────────── Import (Source, Anchor, Passage) ───────────────┐
            │                                                                │
            ▼                                                                │
   Read (F3.1 bilingual, F3.2 actions) ──► Glossary (F3.3) ──► later translations
            │                                   │
            │                                   └──► Expression practice (F3.8) ──► (dead end)
            ▼
   Mark confusion (F2.1) ──► Card [confused]
            │
            ▼
   Help ladder (F2.2) ──► Teach-back (F2.4) ──► [explained] ──► Re-test (F2.6) ──► [retained]
            ▲                    │ fail: undefined                         │ fail
            │                    ▼                                         ▼
   Practice (F2.5) ── (no effect on state) ⚠                          [practicing]
            │
            ▼
   Card in project (F4.1) ──► Draft (F4.2) ──► Claim check (F4.3) ──► "no evidence found" ──► ⚠ nothing
                                                                                            │
   Open-questions board (F4.4) ◄── Discussion intake (F4.5)          (should go to F4.4 and back to Import/Read)
```

The intended loop is good. It just stops in four places: at practice, at the teach-back failure path, at the claim check, and at the board. Once the board can send a student back to reading, and resolving an item feeds the card, the whole thing becomes one cycle.

---

## 3. Findings on the loop

### PL-1 Dead ends: about a dozen outputs feed nothing (confidence: high; document analysis)

Outputs that are shown and then lost:

- F1.2 answers
- F3.2 "Explain in context" and "Break down sentence"
- F1.4's three comparison lists
- F2.3's step verdict
- F3.4's figure explanation (only the table goes on)
- F3.8's expression feedback
- F4.5's decisions and tasks
- F4.3's "no evidence found"
- F1.5's card flags
- F4.6's "topics where no one is strong"
- F2.7, which is a terminal view with no route to action

**Fix: one rule for every AI result surface.** Every result sheet or pane offers the same three exits:

- **Save as card**, with anchors kept
- **I still don't get this**, which creates or updates a confused card and logs that help level 4 was used
- **Attach to…** an annotation, a card or a draft paragraph

Specific transitions to add:

| From | Add transition to | Why |
|---|---|---|
| Claim check: "no evidence found" | (a) **Create open question** on the board, with the claim text, owner = paragraph author, and a link back to the paragraph; (b) **Search my whole library**, not only the project, and add the found source to the project; (c) **Attach evidence manually**; (d) **Mark as own argument**, logged and shown as such in export | Turns the check into work the group can track. Today it is only a label. |
| Claim check: "partly supported" | Show which part of the claim is covered. Offer the same four actions. | Same reason. |
| Practice result (F2.5) | Correct answers without help move a card from new or confused to **practicing**. Wrong answers keep it in its current state and offer the help ladder for that card. Flagged questions are excluded. | Practice currently has no effect. This defines the missing entry into "practicing" (see PL-3). |
| Confused card in a project | **Ask the group** creates a board item linked to the card. Resolving the item, which requires evidence, attaches that evidence to the card as an anchor and suggests a teach-back to the card owner. In the other direction, **I'll learn this** on a board item creates a confused card for that member. | Connects personal learning and group evidence. The two objects have different status sets (board: open / being checked / resolved; mastery: five states). Keep both status sets and link the objects; do not merge them. |
| Glossary → expression practice | Expression practice gets a **checklist of locked terms** for the current source or card. Repeated misuse proposes a term card for review. | The glossary feeds practice and is reinforced by it. |
| Translation correction → glossary | If a "wrong translation" correction changes how a term is rendered, propose adding or locking that term. | The student's corrections grow the glossary. |
| Version flags (F1.5) | A "Check N cards on changed pages" item on the Review/Today screen. Draft paragraphs whose evidence sits on changed pages get the claim-check status "evidence changed". | Flags need a place to be seen. |
| F4.6 "no one is strong" | Create a board item, or assign a teach-back to a volunteer. | Gives the finding a next step. |
| F1.6 confused prerequisites | **Start help** on that card, or **Check my step** (F2.3) for the pasted problem. | Gives the finding a next step. |
| Step check verdict | Save to a session record against a card the student picks or creates ("I don't get why this step is wrong" → confused card). | Gives the verdict a home. |
| Camera lookup (F3.9) | Any action that creates a card first saves the photo as an image Source, so the card has an anchor. | Keeps principle 1. |
| Discussion intake | Version 1: open questions only. Decisions become a dated note in the project. Tasks are cut or become board items of type "task". | Removes two orphan outputs. |

### PL-2 The data model lacks objects that features need (confidence: high)

The spec says "All four functions read and write the same eight objects". But at least these are read or written and have no object or field:

| Missing | Needed by | Suggested home |
|---|---|---|
| **Translation** (passage, target language, text, model, glossary version, corrected flag) | F3.1, its accuracy rules, cache | New object, keyed like the cache |
| **Annotation** (anchor, colour/meaning, note text, language) | F3.7; the plan's named highlighters | New object |
| **Practice item** (card, question, type, anchors, answer, result, flagged) | F2.5, F2.6 | New object, or child of Card |
| **Teach-back key points** (card, list of points with anchors, edited flag) | F2.4 judging; principle 2 | Field on Card, editable |
| **Mastery event** (card, member, from, to, reason, session, date, override flag) | F2.7 "moved this week"; "never changes a mastery state silently"; overrides "are logged" | New log object (or extend Session record) |
| **Per-member mastery** | F4.1 shared cards; F4.6 | Split mastery out of Card into (card, member) |
| **Draft paragraph** and **claim result** | F4.2, F4.3, F4.7, bundle merge | Child objects of Project |
| **Open-question item** (text, owner, status, evidence links, linked card) | F4.4, F4.5 | Child object of Project |
| **Topic** | F1.1 "by topic"; F4.6 | Either define topics (a card tag or a cluster) or drop "by topic" for version 1 |
| **Prerequisite link** (card → card) | F1.6 | New relation, or cut F1.6's prerequisite part |
| **Ink / handwritten page** | F2.3, F3.7 handwritten annotations, the plan's "Saber" reference | New Source type |
| **Card types "calculation" and "chart"** | F3.5/F3.6 rule "save as cards" | Extend the Card type list |
| **Device state** (last source, position, open task) | Continuity | Small per-device record |

Two duplications inside the model should be settled:

- **Glossary entry vs term card.** The table says a Glossary entry is "a term card with its translation". Pick one: a Glossary entry is a Card of type term with translation fields. Then terms can enter review if the team wants that (see PL-3).
- **Card mastery in shared projects.** With one mastery field per card, the second member to import a bundle either overwrites the first member's state or creates a merge conflict on every review. Mastery must be keyed by (card, member).

### PL-3 Mastery transitions are incomplete (confidence: high; overlaps LS, which judges the learning design)

The spec defines four transitions: mark → confused; teach-back pass → explained; delayed re-test pass → retained; failed re-test → practicing. Missing:

- **How a card enters "practicing" from new or confused.** Nothing does this except a failed re-test.
- **What a failed teach-back does.** Does the state stay the same? Is a retry scheduled?
- **What the re-test consists of.** This decides which model task and evaluation cases are needed.
- **Whether term cards have mastery.** "Every concept and question card is in one of five states." Glossary terms therefore never enter review. If the users are Chinese students reading English, reviewing terms is a habit they already know from dictionary apps. 有道词典 promotes a personal word book ("打造你的专属单词本") [25]. LS should decide whether term review belongs in version 1.

**Proposal (structure only; LS owns the learning rules):**

- Practice or help-ladder progress moves new/confused → practicing.
- A failed teach-back leaves the state unchanged, shows the missing points as source chips, and offers a retry.
- The re-test is a short teach-back with help off, plus at most one practice item.
- Every change writes a Mastery event, and the card shows the reason.

### PL-4 One answer engine and one retrieval service, five-plus entry points (confidence: high)

- **Same cited answer:** F1.2 Ask, F2.2 level 4 "full explanation with sources", F3.2 "Explain in context", F3.2 "Ask a question".
- **Same retrieval of passages for a text:** F2.2 level 2 "pointer", F1.3 related, F1.6 apply-to-problem, F4.2 evidence search, F4.3 claim check.

Build each service once, in the first back-end slice, and let features call them with a mode:

- **Answer modes:** hint / pointer / one step / full.
- **Retrieval scopes:** this source / course / project / all.

**Principle 3 risk.** The app "never gives a full answer when the student asked for a hint". But F1.2 and F3.2 "Ask" give full answers by design, one tap away from the help ladder. That does not break the principle, because the student asked for an answer. It does make the ladder easy to bypass, which weakens the core loop. Recommendation:

- "Ask" from a **reading selection** opens the same sheet as the help ladder, with the level control visible. The default level is a setting, starting at hint.
- "Ask my materials" from the **Library search bar** (research use) gives the full cited answer, with "I still don't get this" and "Save as card" exits.

LS should confirm the default.

Two other duplications:

- **Camera capture (import) and camera lookup (F3.9)** should be one capture flow. Lookup is a capture whose photo is kept only if the student acts on it.
- **Device sync and bundle merge** should be one merge engine. The spec already says "Conflicts follow the same rule as project bundles". Build it once, in the bundle stage, and reuse it. The deletion-as-proposal rule then needs a single-user variant: a deletion made on your own other device is confirmed automatically, with tombstones.

### PL-5 Smaller structural issues (confidence: medium-high)

- **Selection toolbar overload.** The selected-text toolbar would have to hold about ten actions:
  - F3.2's five actions
  - F2.1 I don't get this
  - F3.7 highlight and note
  - F3.4 region read (for regions)
  - F3.5 calculate (for formulas)
  - add to draft

  The plan specifies one "floating toolbar above the selection". Proposal: a fixed first row of three (**I don't get this**, **Translate**, **Add term**) and an overflow for the rest. Show context-specific sets for formula and region selections. LY owns the layout.
- **Primary action on a card depends on state.** The plan names "Start teach-back on a card" as the single emphasised action. For a confused card the next useful action is "Get a hint". For an explained card that is due, it is "Start re-test". Make the emphasised action follow the state.
- **Glossary scope.** One English term can need different translations in different fields. "Kernel" in operating systems and in linear algebra is an example. Glossary entries need a scope (course or field), and lock conflicts across scopes need a rule.
- **Group terminology.** Bundles should be able to carry the project's glossary, so a group report uses the same terms.

---

## 4. Inconsistencies between the two documents

### 4.1 Navigation leaves features unplaced

The plan's main navigation is "Library, Review, Projects, Settings". The spec's features have no stated home in it:

| Spec item | Where it lives today | Proposed home (section 6) |
|---|---|---|
| F1.2 Ask my materials | Unplaced | Search bar at the top of Library (scoped to course or all); "Ask" in the reader selection sheet |
| F3.3 Glossary | Unplaced | Library tab (Sources · Cards · Glossary); in-context via selection |
| F2.7 Progress view | Unplaced | Summary line at the top of Review/Today and on each course page; full view one tap away |
| F4.4 Open-questions board | Unplaced (presumably inside Projects) | Tab inside each project; items I own also appear on Review/Today |
| Review queue contents | "Review" exists but the spec never defines the queue | Section 6.2 |
| Provider settings, routing, usage counter, daily cap | Presumably Settings | Settings → Models |
| Privacy notice; per-course never-send switch | Unplaced | Shown before the first request; the switch lives on the course page (and in Settings → Privacy) |
| Session-record export | Unplaced | Settings → Data |
| "The other device offers to continue" | Unplaced | "Continue" row on Review/Today |
| F1.5 version flags | Unplaced | Review/Today item; marker on affected cards |
| F3.9 camera lookup (phone) | Unplaced | Inside the capture FAB's options |
| Evaluation set runner | Unplaced | A developer screen or test task, not student-facing (see 7.3) |

### 4.2 No first screen or daily entry point

Neither document says which screen opens the app or what brings a student back each day. The spec's only time-based mechanism is the re-test returning "in the review queue". That queue should be the reason to open the app (section 6.2).

### 4.3 Selection actions differ between features

F2.1 says "Selecting any passage and choosing 'I don't get this'", but F3.2's list of selection actions does not include it. F3.7 highlights and notes are also missing from F3.2. The confusion mark is the start of the core loop, so it must be on the toolbar.

### 4.4 Tablet second pane: too many occupants

- **Spec, tablet reading:** "Original and translation side by side, with a related-material panel" (three regions).
- **Plan:** "840 dp and over: Two side by side". "Margin notes, AI output and related-material lists sit in the second pane on tablets". "Results of a selection action: Second pane". "In the side-by-side bilingual view, each column takes half the width".

In bilingual mode the translation already fills the second pane. AI results, help-ladder output, margin notes and related material then have nowhere to go.

There is a second problem. Android's window size classes put **93.73% of tablets in portrait at medium width (600–839 dp)**; only landscape is mostly expanded (97.22% of tablets in landscape) [31]. The plan gives medium width "One, with a side sheet". On a tablet held in portrait, the "side by side" bilingual reading the spec promises for tablets therefore does not exist under the plan's own rules.

PL rule (LY owns the visual solution):

- **The second pane has one occupant at a time**, with a visible switcher: Translation · Help · Related · Notes.
- A selection action temporarily takes the pane and offers a back affordance to return to Translation.
- In portrait (medium), translation is shown stacked or toggled per paragraph, as on the phone. Tools open in the side sheet.
- At ≥1200 dp (Android's "large" class [31]), a third region could be allowed. That is an LY decision.

Android's guidance gives the supporting pane about a third of the window (70/30 at expanded width) [30]. That differs from the 50/50 bilingual split, which is one more reason to treat Translation as a pane occupant rather than a fixed column.

### 4.5 Other mismatches

- **Help-ladder context.** The plan's test screen is "Card review with the help ladder" (the review context). The spec starts the ladder right after marking a passage (the reading context). Both contexts are needed, with one component.
- **Caution labels.** The plan allows three ("Read from image, verify", "Lower confidence", "No evidence found"). The spec also implies:
  - "partly supported"
  - "could not produce a reliable result"
  - queued offline
  - "flagged for checking" (version change)
  - poor text recognition
  - disputed/overridden result
  - merge conflict ("both versions kept")

  AE/LY should extend the marker set. This is listed here only as an inconsistency.
- **Library "by project" vs the Projects destination.** The same thing is reachable in two places with possibly different contents. Keep projects in Projects. Library can offer a filter.
- **Priority vs navigation weight.** The spec calls Function 4 "a supporting feature", yet Projects takes a top-level slot equal to Library. That is acceptable (Android allows 3–5 destinations [29]), but the empty state must make clear that projects are optional for a student working alone.
- **Settings in the bar.** Settings is a rarely visited destination taking a bar slot. Android's guidance treats the bar as "three to five navigation destinations across the same hierarchy level" [29], and Settings is not a peer of Library and Review.

---

## 5. How comparable products structure the loop and navigation

| Product | Loop and structure (verified facts) | What students praise or complain about | Lesson for this app |
|---|---|---|---|
| **Google NotebookLM**, renamed **Gemini Notebook** on 16 July 2026 [6][7] | Three panes per notebook: sources, chat, studio [10]. Chat answers link to citations and can be saved as notes [10]. Studio makes flashcards, quizzes, reports, mind maps, practice exams and audio [10]. The Android/iOS app got flashcards and quizzes in Nov 2025 [3]. "Explain" on a card or quiz answer gives an explanation "pointing back to the original source material" [4]. "Learning Guide" chat asks "probing, open-ended questions" and breaks problems into steps [4]. Since March 2026, progress is "saved and loaded across sessions", with "Got it"/"Missed it" marking [5]. Release notes list "Notes as sources" (v1.60.7, 2 Oct) and expanded quiz formats (v1.70.7, 4 Dec) [8]. The mobile app's bottom bar is Sources / Chat / Studio [search result, 9]. | University of Michigan LSA consultants: chat answers were good enough for a pass "but lacked the deep analysis" for full marks; multimedia outputs were often "superficial summaries" [10]. At launch, the Android app lacked notes and other web features [9]. Third-party tools exist to export its flashcards to Anki (e.g., AnkiNLM [34]), which suggests demand for real spaced review (inference). | NotebookLM covers **source-grounded cited chat, generated cards/quizzes and step-by-step tutoring** on Android, at no cost to the student. Stage 2 (import + Ask) on its own is **not a differentiator**. What it does not do, as far as these sources show: confusion marks anchored to passages that become tracked cards; mastery states with a **help-off delayed re-test**; teach-back graded against sources; glossary-locked bilingual reading; claim check on a group draft. The first slice should prove those. |
| **Open Notebook** (lfnovo, MIT, ~43k stars, pushed 17 Dec 2026) [11] | Notebooks group sources and notes. Sources can belong to several notebooks. Transformations save "insights" on a source. Chat uses a hand-picked context; "Ask" searches the whole knowledge base. Runs as a self-hosted Docker web app with the user's own provider key [11]. | (Not researched for complaints.) | Same BYO-key model as this app. **No study or mastery loop at all.** Useful for its source ↔ notebook many-to-many model and its separation of chat vs ask (OS area covers reuse). |
| **Anki / AnkiDroid** (GPL-3.0, active) [12][13] | The first screen is the **deck list with three due counts** (new, learning, review). Tapping a deck starts studying. The drawer holds Decks, Card Browser, Statistics, Settings [12]. | (Common complaints about review backlog are LS's area.) | The **daily entry point is "what is due today"**, not the library. A learning app's first screen should show the due count and start the session in one tap. |
| **Readwise Reader + Readwise** [14] | Highlights made in Reader flow into a separate Daily Review. "Mastery" turns highlights into Q&A cards scheduled by a recall-probability half-life [14]. | One App Store review mentions a wrong review count (anecdotal, search result only). | Reading and reviewing are **separate destinations joined by one object** (the highlight). That matches Library ↔ Review joined by the Card. |
| **MarginNote 4** (Apple platforms only, per its listing) [15] | "Keep PDF highlights linked to mind-map cards, then add those cards to review" with FSRS. Recall mode hides answers in the mind map [15]. | A reviewer says it "lacks the proper instructions" at first, and another reports slowness and lost work with large study sets [15]. | One object with several views is powerful. The learning curve is the cost. Keep the number of views per object small in version 1. |
| **RemNote** [16] | "Click any sentence to turn it into a spaced repetition flashcard". AI chat answers about a PDF with "inline citations pointing to the exact page" [16]. | (Marketing page only.) | Highlight → card in one tap is the norm students expect. The confusion mark should be that tap. |
| **Heptabase** [17][18] | All apps share **one card database**. A card can appear on many whiteboards. New captures land in an **Inbox** [17]. Mobile gained PDF highlighting (May 2026) and AI tutor/agent (Aug 2026) [18]. No spaced-repetition items on the roadmap [18]. | Reviewers recommend capturing in the Journal first and promoting later (search result only). | Quick captures (camera lookup, share sheet) need an **inbox** before they are sorted into a course. That could be a row on Review/Today. |
| **LiquidText** (search results only) | Excerpts stay linked to their spot in the document. Tapping an excerpt returns to the source. Excerpts can be grouped and linked in a workspace beside the document (Macworld review, search result) [19]. | — | The source link must work in both directions: from the card to the passage, and from the passage to the cards anchored on it. |
| **Zotero 7 + plugins** [20][21][22] | Translate for Zotero (AGPL-3.0, ~12.5k stars) translates selections, titles, abstracts and annotations in a sidebar. It is widely documented for Chinese users [20][21]. The number of AI chat plugins (Beaver, LLM for Zotero, etc.) is growing [22]. | A forum user counted almost 50 AI plugins (unofficial count, search result). | Chinese students already have **selection translation** in their reference manager. Translation alone is not a reason to switch. A glossary that **locks** terms across a whole course and feeds review is less common. Whole-document bilingual PDFs are also offered by Immersive Translate/BabelDOC (search result only) [28]. |
| **Polar Bookshelf** [23] | Open-source era: a PDF manager with incremental reading, "pagemarks" and planned Anki export [23]. The original `burtonator/polar-bookshelf` repo now returns 404 (checked via GitHub API). AlternativeTo users report it went closed-source and was discontinued (search result). | — | The open-source version is a 2018 snapshot (forks only). Useful for "resume reading where you left off" ideas, not as a base. |
| **CNKI 知网研学** [24] | Search, reading, notes, excerpts, note compilation, writing, multi-device sync [24]. | **2.3 / 5 from 1,098 ratings** on the China App Store. Visible reviews complain about account binding and off-campus access. One praises excerpts that can be "used directly when writing papers" [24]. | Excerpt → writing with references is valued. Account friction is the main complaint, which supports the spec's no-account decision. |
| **有道词典 (Youdao Dictionary)** [25] | Dictionary, document translation, photo translation of textbooks, a personal word book, AI mode [25]. | 4.7 / 5 from about 600,000 ratings [25]. | Students are used to a **word book** they review. Treat the glossary as something reviewable, not only a translation setting (LS to confirm). |
| **Kimi / Doubao** (search results only) | Kimi: upload a PDF and ask questions [26]. Doubao desktop: selection toolbar (search, translate, explain, summarise) in any app, and an "AI 伴读" mode that translates a document side by side [27]. | Not verified. | Bilingual side-by-side reading plus chat is available free in general assistants. The differentiator again is what happens **after** reading: confusion → proof of understanding. |

**Summary of section 5.** The comparable products cover each half of the loop separately:

- **Reading + cited chat + generated quizzes:** NotebookLM, Doubao, Kimi.
- **Reading + highlight → spaced review:** Readwise, RemNote, MarginNote, Anki.
- **Translation in the reader:** Zotero plugins, Youdao, Immersive Translate.

None of the products I checked links a **student-marked confusion** to graded help, a **teach-back judged against the student's own sources**, and a **help-off delayed re-test**, with every step anchored. That chain is what the app should lead with. The claim is limited to the products and sources reviewed here.

---

## 6. Proposed information architecture

### 6.1 Top-level destinations

| Destination | Holds | Rationale |
|---|---|---|
| **Review** (shown as "Today" if AE prefers) | First screen. Due re-tests (help off), confused cards waiting, practice, "Continue reading" (last source and position, including from the other device), board items I own, version-change checks, inbox of quick captures, one-line progress per course → full Progress view | The product's value is the feedback loop, so the first screen should drive it, as Anki's deck list does with due counts [12]. It is also where the re-test "returns". |
| **Library** | Search bar (keyword results at once; "Ask" turns the query into a cited answer, scoped to a course or all). Tabs: **Sources** (by course, recent), **Cards** (filter by state and type), **Glossary**. Course page: sources, cards, progress, never-send switch. Capture FAB. | Reading and reference work. Ask, glossary and the card list are all lookups over the same material. |
| **Projects** | Project list → project with tabs **Draft · Board · Library · Members**. Export and bundle in the project menu. | Episodic group work. The phone opens on Board, the tablet on Draft (matches the spec's device table). |
| Settings (top-bar icon, not a destination) | Models (providers, test connection, fast/strong, capability flags, usage and cap), Privacy, Reading, Devices/sync, Data (session-record export, backup), About | Rarely visited. Frees the bar for the three peers. Android: 3–5 destinations of the same level [29]. |

If the team prefers to keep Settings in the bar as the plan says, that is a low-stakes choice. What matters is that Review is the first screen and that Ask, Glossary, Progress and the board have the homes listed above.

### 6.2 The primary daily loop the first screen should drive

1. Open the app → Review/Today shows: "3 re-tests due (help off) · 2 confused cards · Continue: Ch. 4, p. 12".
2. Do the re-tests (minutes) → state changes are shown with reasons.
3. Work one confused card: hint → pointer → teach-back.
4. Continue reading → mark new confusions; lock terms as they appear.
5. Weekly: the Progress line shows what moved. Projects are entered when a deadline approaches.

**Review queue composition** (currently unspecified). Order: due re-tests first, then confused cards (oldest first), then practicing cards with practice items, then version checks and board items. A daily cap is optional. LS sets the rules.

### 6.3 Where each feature is reached

| Feature | Phone | Tablet (landscape, ≥840 dp) |
|---|---|---|
| Import / capture / camera lookup | Library FAB → File · Camera · (share sheet from other apps) | Top-bar button; drag-in in split screen |
| F1.1 Library | Library tabs | List-detail: course/source list · source detail |
| F1.2 Ask | Library search bar; reader selection → Ask (opens in help sheet) | Same; result in the supporting pane |
| F1.3 Related | Reader menu → Related (bottom sheet) | Supporting pane occupant "Related" |
| F1.4 Compare | From Related or two selected sources → Compare | Same |
| F1.5 Version flags | Review/Today item; card marker | Same |
| F1.6 Apply to problem | Capture FAB → "A problem" | Same |
| F2.1 Confusion mark | Selection toolbar (first slot) | Same |
| F2.2 Help ladder | Bottom sheet from the reader or from the card in Review | Supporting pane (reader) or detail pane (Review) |
| F2.3 Step check | Camera on paper work → Check step | Stylus page → select line → Check step |
| F2.4 Teach-back | Card → Explain it back (voice on phone) | Same, typed or stylus |
| F2.5 Practice | Review queue and card → Practice | Same, plus longer sets |
| F2.6 Re-test | Review queue | Same |
| F2.7 Progress | Review summary line → Progress | Same |
| F3.1 Reader | One column; tap toggles translation (gesture conflicts are for LY) | Original + translation pane (landscape); stacked/toggled in portrait |
| F3.2 Selection actions | Floating toolbar: 3 fixed + overflow | Same |
| F3.3 Glossary | Library → Glossary; selection → Add term | Same |
| F3.4–F3.6 | Region/formula selection → actions → result saved as card | Same |
| F3.7 Annotations | Selection → Highlight / Note | Same; notes in the supporting pane |
| F3.8 Expression practice | Card or source → Practise writing | Same |
| F3.9 Camera lookup | Capture FAB → Look up | — (phone only, per spec) |
| F4.1–F4.4 | Projects → tabs | Draft · supporting pane with claim results and evidence |
| F4.5 Discussion intake | Board → Paste discussion | Same |
| F4.6 Who can explain | Members tab | Same |
| F4.7 / F4.8 Export, bundle | Project menu | Same |
| Model layer | Settings → Models | Same |
| Continuity | "Continue" row on Review/Today | Same |

### 6.4 Phone vs tablet

- **Phone:** bottom bar with three destinations, a capture FAB in Library, one pane, and all AI results in bottom sheets. It leads on capture and short review sessions.
- **Tablet portrait (medium width, most tablets in portrait [31]):** navigation rail, one main pane with a side sheet. Bilingual reading is stacked or toggled.
- **Tablet landscape (expanded):** navigation rail; list-detail for Library, Review and Projects [30]. The reader has one supporting pane with one occupant at a time (rule in 4.4).
- **Stylus:** the only tablet-only capability, per the spec.

---

## 7. Evaluation of the 8-stage build order and the acceptance check

### 7.1 Is each stage usable on its own?

| Stage | Usable alone? | Loop it demonstrates | Notes |
|---|---|---|---|
| 1 Model layer, providers, eval set | **No.** No student-facing function. | None | Infrastructure. The full eval set (240–400 cases) is the biggest up-front cost (7.3). |
| 2 Import, search, Ask | Yes | Ask → cited answer → open source | The same as free tools (NotebookLM/Gemini Notebook on Android [3][6]). Shows nothing the competition judges cannot already get free. |
| 3 Reader, bilingual, glossary, annotations | Yes (with 2) | Read → translate → lock term → consistent later translation | Partly differentiating (term locking). Selection translation is common [20][27]. |
| 4 Feedback loop | Yes (with 2; better with 3) | Mark → help → teach-back → re-test → mastery | **The core differentiator.** It comes fourth. |
| 5 Calculations, charts, figures, step check | Partly | Region → data → chart card | Figure reading and step check need an image-capable model ("Without one, the feature is hidden"). Step check also needs ink handling. High cost, side loop. |
| 6 Related, compare, version tracking, apply | Partly | Read → related passages | Related depends on the open meaning-search decision. Apply-to-problem has no prerequisite data. Version tracking needs re-anchoring. |
| 7 Projects | Yes, but heavy | Card → draft → claim check → board | Draft editor + claim check + board + bundle merge is a large stage. |
| 8 Sync, expression practice, camera lookup | Mixed | — | Three unrelated items. Sync depends on an open decision. |

The spec says the project "can stop after any stage and still demonstrate a working loop". That holds only for small per-function loops. The product's own loop first exists after stage 4, and the cross-function acceptance path needs stages 2, 3, 4, 7 and 8. Stages 7 and 8 are among the heaviest, and stage 8 depends on an open decision.

### 7.2 Acceptance check: issues

1. **Step 1's lecture slides are never used again.** Steps 2–8 use only the chapter. Either use them (mark the confusion on a slide, and have the pointer level cite the chapter; this tests cross-source linking, the "connected" promise of Function 1) or drop them.
2. **Step 2 locks five terms but never checks that the lock works.** Add: "translate a later page and see the locked terms used".
3. **Step 5 needs a two-day wait.** A live demo or judging session cannot wait two days. The interval is adjustable (F2.6), so allow a shortened demo interval, labelled as such, and keep the real interval for the student trial.
4. **Step 7 stops at the flag.** Add: "turn the flagged sentence into an open question with an owner, and resolve it by linking evidence". This exercises F4.4 and closes the loop.
5. **Step 8 does not need device sync.** "Open the same project on the second device and continue" is met by **bundle export/import (F4.8)**, which stage 7 already builds. Sync can move out of the acceptance path. "Continue" needs the device-state record (PL-2).
6. "Using only a small model" is a good constraint. It is only meaningful if the evaluation cases for the tasks on the path exist and pass (7.3).

### 7.3 The evaluation set

- **Size.** 30–50 cases × 8 task types = **240–400 fixed cases**, each with input passages, an expected output or rubric, and a pass rule. Grading tasks (grade teach-back, check claim) need human-labelled references.
- **Effort.** At 10–15 minutes per well-made case (my estimate, not measured), that is roughly 40–100 person-hours before any feature is gated.
- **Precision.** With 30 cases, an observed 90% pass rate has a 95% Wilson interval of about 74%–97%. With 50 cases it is about 79%–96% (computed for this report). EV owns any judgment about thresholds.
- **Coverage gap: the eight task types do not cover the model jobs the features need.** Task types listed: translate, explain, extract terms, compare, grade teach-back, check claim, write formula, propose chart. Jobs with no task type:
  - hint and one-step generation (F2.2)
  - practice-question generation and answer grading (F2.5, F2.6)
  - step check (F2.3)
  - figure reading (F3.4)
  - expression feedback (F3.8)
  - discussion intake (F4.5)
  - presentation outline (F4.7)
  - splitting a draft into claims (F4.3, possibly inside "check claim")
  - import metadata proposal (possibly "extract terms")

  Under the rule "a feature is enabled for a model only if it passes that task's threshold", features with no task type cannot be enabled, or are enabled without evidence.
- **Recommendation.** Write the eval cases **with each feature, not before all features**. Start with 10–15 cases per task type in the first slice (hint, one step, cited answer, grade teach-back, translate). Grow to 30+ only for tasks that gate a feature in the student trial.
- **Rate limits.** The spec notes OpenCode Go's per-5-hour and per-week caps. Running hundreds of cases per candidate model can hit them (EV/ST to quantify).

### 7.4 Scope

The spec lists 30 numbered features plus import, the model layer, the evaluation set and sync. For a small student team with an unknown deadline, the main risk is ending with stages 1–3 done: a settings screen, cited chat and a translation reader. All three exist free elsewhere, and the core loop would be missing.

---

## 8. Revised sequence (fits: front-end prototype → back-end added gradually → Android)

Framing:

- **"Back-end" means the on-device services** (database, import pipeline, retrieval, model-calling layer). The spec rules out a team-run server in version 1.
- **"Added gradually" means** replacing fixture repositories with real ones, one feature at a time, behind stable interfaces built around the data model in section 3.
- **M1 is a walking skeleton** in Cockburn's sense, "a thinly connected functioning architecture" [33]. Every layer (import, data, retrieval, model call, review) exists in thin form and is connected on the real path, so later milestones thicken layers instead of joining them late.
- **Prototype technology belongs to ST.** One-line PL concern: if the prototype is built in something other than the final Android UI toolkit, "conversion into an Android app" means building every screen twice. That cost should be weighed against the speed of the prototype.

| Milestone | Contents | Demonstrates | Cut line |
|---|---|---|---|
| **M0 Clickable loop prototype** (front-end only, fixture data) | Review/Today; Library by course; Reader (original + translation, selection toolbar); card sheet with the 4-level help ladder (canned outputs); teach-back result; progress line; project draft with claim-check results and board. Phone and tablet layouts. Variants A/B of the plan's three test screens. | The whole loop, clickable in about two minutes. Material for the plan's VisAWI test (its three screens are on this path). Early pitch material. | **Must** |
| **M1 Core slice: mark → help → explain → re-test** (real data, one device, one model) | Text-PDF import (file picker + share sheet via an ACTION_SEND intent filter [32]); page text → passages with anchors; keyword search. Reader with per-paragraph Translate on demand. "I don't get this" → card. One answer engine with help modes. Pointer = keyword retrieval with source chips that open the anchor. Typed teach-back graded against stored, editable key points. Re-test scheduler (adjustable; demo interval). Review queue. Mastery-event log with visible reasons; dispute/override. Minimal model layer: one provider, test connection, structured-output check + one retry + raw-text fallback, cache. Eval: 10–15 cases each for hint, one step, cited answer, grade teach-back, translate. Bundled sample chapter with precomputed outputs (section 9). | The differentiating loop end to end with a small model. Slice acceptance: import a chapter, mark a passage, get a hint with a chip that opens the passage, pass a teach-back, see the re-test arrive (demo interval) and pass it with help off, and see why each state changed. | **Must** |
| **M2 Reading depth** | Aligned bilingual page view; glossary with locking applied to later translations; "wrong translation" corrections stored and reused; annotations; Ask my materials (reuses the M1 engine); practice questions wired to "practicing"; per-course Progress view; on-device OCR for scanned pages; camera capture. | Foreign-language reading with consistent terms. The glossary visibly changes later translations. Practice moves cards. | **Should** |
| **M3 Thin group extension** | Projects (shared sources and cards, per-member mastery); draft with attached cards; claim check against project passages with stored results; "no evidence" → open question → resolve with evidence → evidence attached to card; board; bundle export/import with add-only and keep-both merge (the engine later reused for device sync); Markdown export. | **The revised full acceptance path** (7.2), with bundle import as the second-device step. | **Should** (needed for the full acceptance check) |
| **M4 Connections and polish** | Related from earlier (after the embeddings decision); Compare; tablet supporting-pane polish; who-can-explain-what (opt-in); discussion intake (open questions only); version tracking with flags; continuity via device-state record. | "Connected material" and group roles. | **Later**, if time |
| **Later** | Calculations, charts, figure reading, step check, apply-to-problem (needs prerequisite links), expression practice, camera lookup, true device sync, PDF export with evidence appendix, presentation outline, discussion-intake decisions/tasks, fast/strong routing, eval expansion to 30–50 cases per task. | — | **Later** |

**If the deadline turns out to be short (for example, under about six weeks for a part-time team; my judgment, not measured):** ship M0 and M1, and show M2/M3 as M0 prototype screens clearly marked as such.

**Revised acceptance check (M3):**

1. Import a foreign-language chapter and lecture slides.
2. Read the chapter bilingually, lock five terms, translate a later page and see the locks applied.
3. Mark a passage on the slides as confusing. Work up the help ladder; the pointer level cites the chapter.
4. Pass a teach-back and see why the state changed.
5. Pass the re-test with help off (demo interval for the demo; two days in the student trial).
6. Add the card to a project and write a paragraph that uses it.
7. Run the claim check, see one unsupported sentence flagged, turn it into an open question with an owner, and resolve it with evidence.
8. Export the project bundle, import it on the second device, and continue from the recorded position.

---

## 9. Core loop sentence and the first five minutes

**Core loop (one sentence):** Every passage a student marks as confusing in their own material becomes a card they work through with the least help they choose. They prove it by explaining it back and keep it by passing a later test without help, and every step points back to the page it came from.

**First-use moment (target: value shown within five minutes):**

| Time | Student does | App shows |
|---|---|---|
| 0:00 | Opens the app | Review/Today empty state: one sentence and one button, "Import a chapter you're reading this week", plus "Try a sample chapter" |
| 0:30 | Shares a text PDF from another app, or picks a file | Page 1 opens as soon as it is extracted (the spec already says finished pages are usable at once) |
| 1:00 | First AI request | The spec's privacy notice: what text is sent, and to which provider |
| 1:30 | Taps a paragraph | Its translation, aligned (phone: toggled) |
| 2:00 | Selects a sentence → **I don't get this** → optional note | A card is created with the "Confused" marker |
| 2:30 | Takes the hint, then the pointer | A one-sentence hint without the answer, then two source chips (one from another page). Tapping a chip outlines the passage. |
| 3:30 | **Explain it back**: types two sentences | "Covered 2 of 3 key points. Missing: … [chip]. No contradictions." The state change, or no change, is shown with its reason. |
| 4:30 | Returns to Review/Today | "1 card in progress · re-test scheduled for Friday, help off" |

The value shown: the app did not hand over the answer. It pointed into the student's own pages and checked their understanding.

**Precondition risk: the API key.** Principle 5 requires the student's own key. The privacy notice and "test connection" add steps. A student who first has to create a provider account and key will probably not reach minute 5 (my judgment). Two remedies:

- A **bundled sample chapter with precomputed outputs**. The spec's cache is keyed by passage, task, model and glossary version, so pre-filled cache entries fit without new machinery. The full loop can then run before any key is entered. The sample's copyright must allow bundling.
- A key-entry step placed **after** the sample loop, presented as "use your own material".

---

## 10. Limits of this research

- I could not open Reddit or app-store review threads at scale. Student complaints here come from a few visible reviews, a university teaching note [10] and reviews [9]. Treat them as indicative.
- LiquidText, Kimi and Doubao facts come from search-result summaries only (not opened pages). Doubao's App Store rating also comes from a search summary.
- I did not verify Heptabase's or MarginNote's Android availability beyond MarginNote's listing (Apple platforms only) and Heptabase's roadmap (Android share sheet, Oct 2024).
- The Gemini Notebook App Store release notes show day and month but not year. I read v1.60.7 "2 Oct" and v1.70.7 "4 Dec" as 2026 because the rename note (v1.47.6, 16 Jul) matches Google's 16 July 2026 post [6].
- Effort figures (minutes per eval case, the six-week cut line, onboarding minutes) are my estimates, not measurements.

## 11. Overlaps left to other areas (one line each)

- **LS:** the learning rules behind PL-3 (state transitions, re-test format, default help level, term review, queue order, daily cap).
- **LY:** visual resolution of the second-pane rule, phone tap-gesture conflicts in the reader, and toolbar layout.
- **AE/AI:** labels ("Review" vs "Today") and the extended caution-marker set.
- **EV:** eval-set thresholds and the precision of 30–50 cases; OpenCode Go cap arithmetic.
- **OS:** reuse value of Open Notebook, AnkiDroid and the Zotero plugins.
- **ST:** prototype technology and whether the "conversion" step is needed at all.

## 12. Open questions for the owner

1. Language pair(s), and the direction of expression practice. This decides the M1 translate direction.
2. Glossary scope (global, per course, per field), and whether the glossary travels in bundles.
3. Should term cards enter review (word-book style)?
4. Re-test format and the teach-back failure rule (with LS).
5. Is a bundled sample chapter with precomputed outputs acceptable, and which text can be bundled legally?
6. Competition deadline and what judges assess (live demo, user study, or code). This decides whether M3 is reachable.
7. Are per-member mastery states in projects needed in version 1, given the privacy opt-in? If not, F4.6 moves to Later and shared cards carry no mastery.

---

## Sources

1. Functional specification (local): `C:/Users/User/Desktop/study software/docs/source/functional-spec.md`
2. Aesthetic plan (local): `C:/Users/User/Desktop/study software/docs/source/aesthetic-plan.md`
3. Google Keyword blog, "NotebookLM app: quizzes and flashcards", 6 Nov 2025. https://blog.google/technology/google-labs/notebooklm-app-quizzes-flashcards/
4. Google Keyword blog, "6 ways to use NotebookLM to master any subject", 8 Sep 2025. https://blog.google/technology/google-labs/notebooklm-student-features/
5. Google Workspace Updates, "New ways to customize and interact with your content in NotebookLM", 20 Mar 2026. https://workspaceupdates.googleblog.com/2026/03/new-ways-to-customize-and-interact-with-your-content-in-NotebookLM.html
6. Google Keyword blog, "NotebookLM is now Gemini Notebook", 16 Jul 2026. https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook/
7. Google Workspace Updates, "NotebookLM is now Gemini Notebook", Jul 2026 (search result). https://workspaceupdates.googleblog.com/2026/07/notebooklm-now-gemini-notebook.html
8. Apple App Store listing, Gemini Notebook (formerly NotebookLM), release notes. https://apps.apple.com/in/app/notebooklm/id6737527615
9. Android Authority, NotebookLM Android app review, 23 May 2025. https://www.androidauthority.com/notebooklm-android-app-3560318/
10. U-M LSA Learning & Teaching Technology Consultants, "A Critical Look at NotebookLM", Mar 2026. https://prod.lsa.umich.edu/technology-services/news-events/all-news/teaching-tip-of-the-week/a-critical-look-at-notebookLM.html
11. lfnovo/open-notebook, README and `docs/2-CORE-CONCEPTS/index.md` (GitHub API, 17 Dec 2026: MIT, 42,961 stars). https://github.com/lfnovo/open-notebook
12. AnkiDroid User Manual. https://docs.ankidroid.org/manual.html
13. ankidroid/Anki-Android (GitHub API: GPL-3.0, active Dec 2026). https://github.com/ankidroid/Anki-Android
14. Readwise docs, "Reviewing Highlights". https://docs.readwise.io/readwise/docs/faqs/reviewing-highlights
15. Apple App Store listing, MarginNote 4. https://apps.apple.com/us/app/marginnote-4-ai-notes-mindmap/id1531657269
16. RemNote, "PDF Annotation" feature page. https://www.remnote.com/feature/annotate-pdf
17. Heptabase Wiki, "User interface logic". https://wiki.heptabase.com/user-interface-logic
18. Heptabase public roadmap. https://wiki.heptabase.com/roadmap
19. Macworld, LiquidText for iPad review (search result only). https://www.macworld.com/article/228419/liquidtext-for-ipad-review-all-you-need-for-deep-research-projects.html
20. windingwind/zotero-pdf-translate (GitHub API: AGPL-3.0, ~12.5k stars). https://github.com/windingwind/zotero-pdf-translate
21. Zotero 中文社区, translation plugin guide (search result). https://zotero-chinese.com/user-guide/plugins/translate
22. Zotero Forums, "Beaver: Zotero AI plugin…" thread (search result). https://forums.zotero.org/discussion/126573/beaver-zotero-ai-plugin-to-chat-with-your-library-organize-discover-research-and-read-papers
23. SilverHoodCorp/polar-bookshelf README (2018 snapshot; original burtonator/polar-bookshelf returns 404 via GitHub API). https://github.com/SilverHoodCorp/polar-bookshelf ; AlternativeTo page (search result) https://alternativeto.net/software/polar-1/about
24. Apple App Store (China), 知网研学. https://apps.apple.com/cn/app/id1459607218
25. Apple App Store (China), 网易有道词典. https://apps.apple.com/cn/app/%E7%BD%91%E6%98%93%E6%9C%89%E9%81%93%E8%AF%8D%E5%85%B8-10%E4%BA%BF%E4%BA%BA%E7%9A%84ai%E6%9F%A5%E8%AF%8D%E7%BF%BB%E8%AF%91%E5%8A%A9%E6%89%8B/id353115739
26. Kimi, "AI document analyzer" (search result only). https://www.kimi.com/capabilities/ai-document-analyzer
27. Juejin, "豆包电脑版提效新玩法" (search result only). https://juejin.cn/post/7552296709951979520 ; Doubao App Store listing (search result) https://apps.apple.com/cn/app/%E8%B1%86%E5%8C%85-%E6%8A%96%E9%9F%B3%E6%97%97%E4%B8%8B-ai-%E6%99%BA%E8%83%BD%E5%AE%A2%E6%88%B7%E7%AB%AF/id6683305962
28. Immersive Translate blog, academic reading/translation guide (search result only). https://immersivetranslate.com/blog/academic-literature-reading-translation-guide-zh-cn/
29. Android Developers, "Layouts and navigation patterns". https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns
30. Android Developers, "Canonical layouts" (list-detail, supporting pane, feed). https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts
31. Android Developers, "Use window size classes". https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes
32. Android Developers, "Receive simple data from other apps" (search result). https://developer.android.com/training/sharing/receive
33. Alistair Cockburn, bio page ("(1996) Walking Skeleton: A thinly connected functioning architecture"). https://alistaircockburn.com/Bio
34. Chrome Web Store, AnkiNLM extension (search result only). https://chromewebstore.google.com/detail/ankinlm/ecoealfdeebafjpmhjdlbdgpgegjeaem
