# Execution plan: bilingual study app

Date: 17 December 2026.
Inputs: the aesthetic plan and the functional specification (both 16 Dec 2026, copied to `docs/source/`), and eight research reports in `docs/research/`:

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

**1. Is the aesthetic current, appealing and broadly acceptable?**
- Current: yes for Android. Material 3 Expressive is stable in Compose Material 3 1.5.0 (18 Nov 2026), and Google Play Books already uses the plan's split of device colors in the frame and fixed pages for reading (AE-1, AE-4). It is less current for Chinese phones, whose skins have moved toward iOS-style glass (AE-6).
- Distinctive: not yet. Stock components and device colors are what every careful Android app looks like. The identity has to come from the parts only this app has: the reading page, the marker system, the mastery glyphs, the numbered source chip and the source-link outline. Section 6 fixes them in a one-page "signature sheet" (AE-9).
- Broad acceptance: likely, after four fixes. Replace the purple fallback scheme; meet Chinese reading conventions (justified Chinese text with a two-character indent, translation stacked under each paragraph); keep Expressive styling off study screens; and test on a neutral scheme and a non-Pixel phone (AE recommendations 1–4, EV item 6).

**2. How to minimize the "AI-generated" look.**
The plan already avoids most visual tells: no gradients, mascot, sparkle or display font (AI short answer). What remains: the Material baseline purple (#6750A4) that any unthemed screen shows; bare "AI" and "Edited" labels; generic copy; and placeholder sample content. Fixes: a non-purple, non-slate-blue neutral fallback (muted teal, hue 200); role labels such as "AI translation" and "AI hint" with model, task, date and passages on tap; "Edited by you" with "Show AI original"; every string names a thing in the app or gives a number; one real course with uneven numbers and every caution state. The 25-rule checklist in report 03, section 6 is the working standard.

**3. Do the features form one self-contained loop?**
Yes, once six breaks are closed (PL short answer). The loop in one sentence:

> Every passage a student marks as confusing in their own material becomes a card they work through with the least help they choose. They prove it by explaining it back and keep it by passing a later test without help, and every step points back to the page it came from.

The breaks were: about a dozen outputs that fed nothing; missing data objects; no way into "practicing"; four entry points that skipped the hint-first ladder; no first screen; and a build order that put the loop behind three stages of infrastructure. Section 3 lists the fixes; the prototype implements them.

**4. Are layout, integration and sequencing sound?**
The layout instincts are right (4 dp grid, AI output beside the text, standard components), but four component choices and the width table were out of date, and two of them change what gets built (LY short answer). Section 5 has the corrected rules. The feature order is broadly sound for learning (LS section 8). The build order is not: it changes to a clickable loop prototype (M0) followed by one thin real slice of the loop (M1), then depth (section 8).

---

## 2. What has been built: the flow prototype (M0)

**Where:** `prototype/`. Run it with the `prototype` configuration in `.claude/launch.json` (Android Studio's bundled `jwebserver` on `http://127.0.0.1:5173`). It needs no installs and makes no network calls; every model output is canned.

**What it is for:** to fix the flows, the information architecture, the sample content and the learning rules before the Android build, and to pilot the student-test procedure. Report 07 recommends that the Android "front-end prototype" be built in Compose with fake data (section 7). This web prototype is the specification that Compose step follows. It is **not** the stimulus for the vote on the final look.

**What it shows** (checked on 17 Dec 2026 at 412 × 915, 800 × 1280 and 1280 × 800, Variants A and B, light and dark, with no console errors):

| Part of the loop | Prototype behaviour | Research basis |
|---|---|---|
| First screen | "Today": the titles of the cards due, in review order (checks first, then confused, then practice), and one button, Start review. Nothing else. When all are done: "You're up to date" and Continue reading (changed on 19 Dec 2026) | PL 6.1–6.2 |
| Navigation | Flexible bar on phones; collapsed rail with the Capture FAB on tablets; none in the reader, review, teach-back or settings | LY-6, LY table 3 |
| Reader | Phone and tablet portrait open on Original; tap a paragraph to reveal its translation below it. Wide screens open on Both, side by side only while each column keeps 20 em, else stacked. Untranslated pages offer "Translate page"; a queued page says it is waiting for a connection | LY-2, LY-8, LY section 4 |
| Translation layer | "AI translation" label once per page in Both; "Edited by you" with "Show AI original"; caution for formulas and low confidence; locked terms dotted-underlined; Chinese justified with a two-character indent | AI-4, AI-5, LY-15, EV item 6 |
| Selection | Platform-style text-selection toolbar: I don't get this · Translate · Explain · overflow (glossary, breakdown, ask, calculate, highlight, note, related, copy) | LY-4, LY section 5 |
| Results | Standard bottom sheet, partial height, no scrim, quote pinned on top (phone; max 640 dp on medium); supporting pane with Result · Related · Notes · Glossary tabs on wide screens; same result view in both | LY-10, LY section 7 |
| Universal exits | Save as card · I still don't get this · Attach to… on every explanation and answer | PL-1 |
| Help ladder | On the card page: a sheet that shows one level at a time, with A little more for the next. In the reader: a vertical list. In both: Hint and Pointer free; One step and Full explanation open only after a written attempt; a self-explanation prompt after level 4; the rule "help never lowers this card's state" shown before use | LS section 3, LY-5 |
| State machine | T1–T8 and T10 of LS section 7, with the reason for every change shown and logged; expanding intervals 2, 6, 14, 30, 60 days; retained after two unaided checks on different days; reviews logged in FSRS shape | LS section 7 |
| Card page | One question on a page, in the reader's paper style: write, submit, see the result. The sentences that cover a key point are highlighted in the student's own text, then only the missing points are listed, each with a source number; a contradiction is underlined with the source sentence quoted. One apply-or-why follow-up before "explained". Opening help or a source makes the answer count as practice. English or Chinese, detected from the text. Sources, notes, quiz, state, history and the override are in the ⋯ sheet | LS sections 2 and 6 |
| Check without help | The same card page with help and sources hidden, a prompt that differs from the practised one, and "I don't remember" in place of the hint | LS T6–T8 |
| Ask my materials | Cited answer from two passages; "Use general knowledge" off by default; scope chips | PL-4 |
| Projects | Draft with claim check (status marker at the start of each sentence); "No evidence found" leads to Create open question · Search all my sources · Mark as my own argument; board with resolve-with-evidence | PL-1 |
| Settings | App colors Follow device / Neutral; provider with API style, base URL, extra headers (`x-opencode-session`), key in protected storage, fast and strong model; never-send per course; session-record export | AE rec. 1, ST section 7 |
| Compare two fonts | Replaces the one-minute test: two fonts, A B B A A B B A, rotated passages, a question after each, suggestion only at 3 of 4 rounds with no fewer correct answers; a run with any passage over 600 words per minute suggests nothing | EV item 3 |
| Student-test pilot | "Student test" in the harness bar: counterbalanced order × task set, auto-detected tasks, success yes/partial/no, assists, VisAWI-S, difficulty, "what would you change", the AI-look question, preference with reason, severity-rated issues, the pre-written decision rule | EV item 5, AI section 8 |

**Known limits of the prototype:** text selection uses the browser's, not Android's; T9 (check due), T11 (dispute one graded item) and T12 (source changed) are not built (the student can only change the state by hand, which is logged); Today has no place yet for items assigned to you, requests waiting for a connection or version changes; the grader is a keyword stand-in for the model grader; only the elasticity chapter has canned help; the device frames are drawn, not real.

---

## 3. Product loop and information architecture

**Destinations:** Today (first screen), Library, Projects. Settings sits in the top bar (PL 6.1).

**Today's queue order:** checks without help, then confused cards (oldest first), then practice (PL 6.2). The count goes on the Today item's badge. Today lists titles only; version checks and board items, which PL 6.2 also put here, need a place of their own before M2.

**Where each feature lives:**
- Library: search bar ("Search or ask your materials"; Ask turns the query into a cited answer), tabs Sources · Cards · Glossary, Capture FAB (FAB menu on phones, rail FAB on tablets).
- Reader: selection toolbar; page toolbar with Original | Both, Ask, Glossary, Aa, overflow (Related, Notes, Find).
- Card: opened from Today or Library; one question per page (ask, result, follow-up); hints in a sheet; sources, notes, quiz, state with its reason, history and change state in the ⋯ sheet.
- Progress: opened from Library › Cards.
- Projects: Draft · Board · Members (a project library tab follows in M3).

**Closing the loop (PL-1, PL-3, PL-4):**
1. Every explanation or answer ends in Save as card, I still don't get this, or Attach to.
2. Any first attempt moves a new or confused card to practicing (T3).
3. Ask, Explain and the reader's "Ask a question" reuse the one answer engine; questions from a reading selection start at the hint level.
4. "No evidence found" in a claim check leads to an open question, a search of all sources, or "my own argument"; an open question is resolved by attaching evidence, which also attaches to the card.

**Data model additions (PL-2):** Translation (with correction and edited-by-student flag), Annotation (color meaning per student), Practice item, Key point (stored and editable per card), Check prompt, Mastery event (the log behind every visible reason), Claim result, Open question, Device state, Offline request queue, Session record. Topic, prerequisite link, ink page, per-member mastery, and calculation or chart cards wait for later milestones.

---

## 4. Learning rules

The prototype's `prototype/js/domain.js` is the reference implementation, written without DOM access so it ports line by line to Kotlin.

1. **States** stay new, confused, practicing, explained, retained. Flags (never states): check due, source changed, set by you.
2. **Transitions T1–T12** as in LS section 7. Every change shows its reason; the student can override and the override is logged.
3. **Retained** means two passed unaided checks on different days after explained, and the last check not overdue. *Decision needed:* the spec's acceptance step 5 ("pass the re-test") then shows "1 of 2 checks passed". Recommended: keep the stricter rule and reword step 5 as "pass the first help-off check; the card shows Explained, 1 of 2 checks", with a labelled demo interval for demos and at least 2 days in the trial (with FSRS defaults the first check falls about 3 days out).
4. **Help ladder:** Hint and Pointer are free; One step and Full explanation open after one written attempt; after Full explanation, ask the student to explain one step. Help never lowers a state. Assisted attempts can start practice but never pass a teach-back or count as a check.
5. **Teach-back gate:** closed book; all essential key points covered, each with a quote verified in code; no verified contradiction; one apply-or-why follow-up answered. Grade one key point per request (LS section 6). The verdict is **advisory** until the grader's false-pass rate, measured against two human raters, is at or below a threshold set before the trial; until then the student confirms the state change.
6. **Checks:** rotate a closed-book explanation of one key point, an apply-to-a-new-case question, and a short-answer question. Never repeat the last practised prompt.
7. **Disputes:** settled by the student's logged override, not by re-asking the model (LS summary point 5).
8. **Scheduling:** expanding intervals 2, 6, 14, 30, 60 days now; FSRS-6 through java-fsrs (MIT) later with default parameters, desired retention 0.90 and no per-student optimizer. Reviews are already logged in FSRS shape, so the switch needs no migration.
9. **Reuse in a project** labels a card "used in project" and never changes its state.

---

## 5. Layout and components

**Width classes (replaces the plan's table):**

| Breakpoint | Width | Typical device | Panes | Navigation | Results open in |
|---|---|---|---|---|---|
| Compact | < 600 | Phone portrait | 1 | Flexible navigation bar | Standard bottom sheet |
| Medium | 600–839 | Tablet portrait (~800) | 1 | Collapsed rail | Standard bottom sheet, ≤ 640 dp |
| Expanded | 840–1199 | Small tablet landscape; phone landscape (compact height) | 2 | Collapsed rail | Supporting pane, 360 dp |
| Large | 1200–1599 | 11-inch tablet landscape | 2 | Collapsed rail | Supporting pane, 412 dp |
| Extra-large | ≥ 1600 | Desktop windowing | 2–3 | Expanded rail | Supporting pane; third region allowed |

Decide by window size, never by device type (LY-1).

**Reading column:** cap at about 75 Latin or 40 Chinese characters; no minimum on phones (about 40–50 Latin or 20 Chinese characters is expected there). Side by side only while each column is at least 20 em; otherwise stack. Latin left-aligned and never justified; Chinese with a two-character first-line indent, justified where the renderer can do it, with a setting to turn justification off (EV item 6). Compose's `TextAlign.Justify` only stretches word spaces, and Android 15's inter-character justification exists only in the platform `TextView`, so justified Chinese means an `AndroidView` text view on API 35+ with its own selection path. Treat it as a *should*: test one Chinese paragraph in the Compose prototype first, and accept ragged-right Chinese in v1 if the second selection path costs too much (critic, gap 2). Paragraph gap in em: default 1.1, range 0.5–2 (EV item 9). Chinese line height 1.5–2.0, default 1.7.

**Second pane priority (LY section 7):** the student's latest request wins; unfinished output holds the pane; Related is the resting occupant and never opens the pane by itself; Notes and Glossary are tabs; reading settings borrow the pane on wide screens; the pane is closable.

**Components (material3 1.5.0, adaptive 1.3.0):** `NavigationSuiteScaffold` (ShortNavigationBar / WideNavigationRail); `ListDetailPaneScaffold`; `SupportingPaneScaffold`; text-selection toolbar via `appendTextContextMenuComponents`; `HorizontalFloatingToolbar` for page actions; `BottomSheetScaffold` for results; connected `ButtonGroup` for Original | Both and for answer language; expressive `ListItem` for the help ladder, cards and glossary; `FloatingActionButtonMenu`; `SplitButton` for Translate page and Export; `FlexibleBottomAppBar` for the docked primary action. Not used: segmented buttons, navigation drawer, baseline bar and rail, side sheets below 1600 dp, `MaterialShapes`, `LoadingIndicator` and wavy progress (use `CircularProgressIndicator` inside buttons and a plain `LinearProgressIndicator` on study screens).

Component caveats found by the verification pass:
- Bottom sheets (`BottomSheetScaffold`, `SheetState`) still carry `@ExperimentalMaterial3Api` in 1.5.0. Accept the opt-in, pin the version, and wrap the sheet in one app composable. `sheetPeekHeight` gives the partial height without a custom sheet.
- Compose Material 3 has no side-sheet composable at all; the supporting pane covers that role.
- Compose reports the Large and Extra-large width classes only when `supportLargeAndXLargeWidth` is enabled; without it a 1280 dp tablet reads as Expanded.
- App items appended to the text-selection toolbar always come after the built-in ones, and the filter API can only remove items. To lead with "I don't get this · Translate", filter out the built-in and PROCESS_TEXT items (installed translators would otherwise crowd the bar), then append the study actions followed by the app's own Copy, or supply `LocalTextContextMenuToolbarProvider`. Verify on a device.
- `MaterialExpressiveTheme` has no density parameter, so Variant A's compact density is set per component (for example `ListItem` content padding).
- Model output is never streamed token by token: the app checks each structured output before showing it. Progress is shown per validated unit ("Translating page 12: 4 of 9 paragraphs").

**Touch targets:** buttons, chips and list items at least 48 dp. Source numbers inside running text keep the line height (WCAG 2.5.8 inline exception), accept taps within about 12 dp, and every paragraph's sources also appear in a 48 dp list (EV item 8, LY-11).

---

## 6. Look and identity

1. **Fallback scheme, and the default.** Generate one fixed light and dark scheme with Material Color Utilities `SchemeNeutral` from a muted-teal seed (hue about 195–200). Offer "App colors: Neutral / Follow device", with **Neutral as the default**: on HyperOS 4 (Android 17) the system reports no wallpaper seed and apps receive the default blue-purple palette, which is close to the AI-template look (critic, gap 1). ColorOS appears to fill the palette from the wallpaper; vivo and Honor are still unknown, so check one of each on a borrowed phone. This settles a disagreement: AE proposed blue-grey, AI warned that slate blue is the AI-template default, and ST's step 1 still says "baseline scheme otherwise" (now corrected in section 7); teal satisfies all three concerns. The prototype's "Off" swatch shows it.
2. **Red** is reserved on the reading surface, charts and fixed markers only; under dynamic color the frame may be reddish (AE-3).
3. **Signature sheet** (one page, written before the Compose build): reading-page defaults; AI and "Edited by you" marker (outline, corner, label style); mastery glyph series with FILL steps; numbered source chip; source-link outline (1.1 s, reading-ink color, reduced-motion fallback). Everything else stays stock.
4. **Expressive styling** only on navigation and the one primary action per screen (Variant B); none on the reading or review surfaces.
5. **Reading presets:** Light #FFFFFF / #1A1A1A (17.4:1), Sepia #F4ECD8 / #5B4636 (7.5:1), Dark #121212 / #E0E0E0 (14.2:1), all verified (EV item 7). Optional Green #D3EBCF / #1F2E22. Highlighters per preset as computed in EV item 7 (now in `prototype/css/reading.css`), each with a student-given name shown on selection; color is never the only signal. Protect presets from forced dark modes (AE-11).
6. **App icon:** from the app's own glyphs (the half-filled mastery circle or a numbered source chip), adaptive with a monochrome layer.
7. **Copy:** sentence case; controls named by their action and kept through the flow ("Lock term" leads to "Term locked"); progress text names the work; no persona, praise, typewriter streaming or model-written headings; a bilingual microcopy list fixes the Chinese for I don't get this, Hint, Pointer, One step, Full explanation (AE rec. 13; AI rules 15–24).

---

## 7. Technology path

The owner's three steps map onto report 07's plan:

**Step 1, front-end prototype in Compose (next):** a new Android Studio project in Kotlin with Compose BOM 2026.12.00, material3 1.5.0, adaptive 1.3.0, Navigation 3 1.2.2; compileSdk and targetSdk 37; minSdk 28 provisional. `ui/` composables take plain state and callbacks (no `Context`, which keeps a Compose Multiplatform web build possible later); `data/` holds repository interfaces with `Fake*` implementations returning the canned outputs from `prototype/js/data.js`; `domain/` ports `prototype/js/domain.js`. Previews at all screen sizes, light and dark, dynamic colors and font scales. Add a tablet AVD and a resizable AVD to the existing phone AVD. Everything needed is already installed. Theme: `MaterialExpressiveTheme` with the teal `SchemeNeutral` by default and `dynamicLight/DarkColorScheme` only when the student picks "Follow device" (this replaces report 07's "baseline scheme otherwise"). Generate the color tokens once with Material Color Utilities into `Color.kt`; the web prototype's CSS only mirrors them.

**The web prototype after step 1:** it stays as the flow specification and the pilot of the test procedure. It gets fixes, not new features; the Compose build is the prototype of record and the stimulus for the look test (critic, contradiction 1).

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

**If users are in mainland China:** bundled ML Kit artifacts only, bundled fonts, no Firebase; dynamic color on HyperOS, ColorOS, OriginOS and MagicOS must be checked on real devices; HarmonyOS 5+ devices cannot install the app (ST section 6).

**Reuse and licenses (OS):** decide the app's own license before copying any code. Reuse: androidx.pdf, Room, androidx.ink, ML Kit, PaddleOCR, java-fsrs, EvalEx, Vico, KaTeX, mikepenz markdown renderer, openai-java or openai-kotlin. Study only (GPL or AGPL): Read You, Readest, KOReader, Saber, AnkiDroid, Read Frog, kiss-translator. Do not use: FSRS-Kotlin (no license), mXparser (paid for commercial use), exp4j (archived June 2026). OATutor's hint and scaffold "pathway" JSON is a ready data model for the help ladder. java-fsrs (FSRS-6, no optimizer) is the only official JVM port; an Apache-2.0 third-party Kotlin port (`ru.lorddarthart.fsrs`, FSRS-5) also exists.

**Fonts:** each bundled CJK family is about 17–25 MiB (Noto Sans SC 17, Noto Serif SC 24, LXGW WenKai 25). LXGW WenKai has no bold weight, so defined terms in WenKai use Medium or Noto Sans SC bold; keep WenKai as an on-demand download.

**Sample chapter licence:** the candidate OpenStax *Principles of Economics 3e* section 5.1 is CC BY-NC-SA 4.0 and its page forbids use in LLM training without permission. It suits a non-commercial competition build with attribution and with the precomputed translations shared under the same licence, if the chosen provider does not train on inputs. It does not suit a commercial release.

---

## 8. Milestones

| Milestone | Contents | Done when | Status |
|---|---|---|---|
| **M0 Flow prototype** | Section 2 | The whole loop is clickable in about two minutes on phone and tablet | Done (web); to be rebuilt in Compose as step 1 |
| **M1 Core slice** (real data, one device, one model) | Spike first: PDF page text to paragraphs on the real chapter and slides (section 7); text-PDF import and share sheet; passages with anchors; keyword search; reader with per-paragraph translation; "I don't get this" → card; one answer engine with help modes; Pointer by keyword retrieval with chips that open the anchor; teach-back graded against stored key points; check scheduler with a demo interval; Today queue; mastery-event log; override; provider setup with test connection; cache; evaluation set of 10–15 cases each for hint, one step, cited answer, grade teach-back, translate; bundled sample chapter with precomputed outputs | Import a chapter, mark a passage, get a hint whose chip opens the passage, pass a teach-back, see the check arrive and pass it with help off, and see why each state changed | Must |
| **M2 Reading depth** | Aligned bilingual view; glossary locking applied to later translations; stored corrections; annotations; Ask my materials; practice questions wired to practicing; Progress view; OCR; camera capture | A locked term visibly changes a later translation; a practice answer moves a card | Should |
| **M3 Thin group extension** | Projects with shared sources and cards; claim check with stored results; open questions resolved with evidence; board; bundle export and import with add-only merge; Markdown export | The revised acceptance path below | Should |
| **M4 Connections** | Related from earlier (after the embeddings decision); Compare; version tracking; who-can-explain-what (opt-in); discussion intake | | Later |

If the deadline is short (under about six weeks part time, PL's estimate), ship M0 and M1 and show M2–M3 as prototype screens marked as such.

**Revised acceptance path (M3):** import a foreign-language chapter and slides; read bilingually, lock five terms, translate a later page and see them applied; mark a slide passage as confusing and work up the ladder, with the pointer citing the chapter; pass a teach-back and see why the state changed; pass the check with help off (demo interval; two days or more in the trial); add the card to a project and use it in a paragraph; run the claim check and turn an unsupported sentence into an open question with an owner, then resolve it with evidence; export the bundle, import it on the second device and continue from the recorded position.

---

## 9. Student test of the look (replaces "Choosing the final look")

1. **Stimulus:** the Compose build on Android phones, on the fixed neutral scheme, including at least one non-Pixel phone. The web prototype only pilots the procedure.
2. **Design:** within subjects, fully counterbalanced: variant order (A then B, B then A) crossed with two equivalent task sets (different paragraphs and cards). Four sequences × 2 people = 8 participants.
3. **Per task:** success (yes, partial, no), time, errors and assists, with success criteria written before the sessions. Add LY's layout task: open the translation of a paragraph and return to the original.
4. **After each variant:** VisAWI-S (4 items, 1–7, "this site" adapted to "this app", Chinese translation back-translated; an unvalidated version, acceptable for an internal test); one difficulty rating; "What would you change?"; "Did anything on these screens look or read as if an AI tool made it? What?".
5. **At the end:** forced-choice preference with a reason; a severity-rated issue list merged across participants.
6. **Decision rule, written before the sessions:** adopt B only if it has no more severe issues than A, task success is no worse, and at least 7 of 8 participants prefer it or rate it higher on VisAWI-S. Otherwise A. Report each variant's VisAWI-S mean against 4.5. This is a decision heuristic: with 5–8 people the 95% uncertainty of a mean difference is roughly ±0.7 to ±1.5 points, so a 0.5-point rule cannot separate the variants (EV item 5).

The harness in `prototype/js/test.js` implements steps 2–6 and exports JSON. The font comparison stays out of the student test and out of the first run; it lives in Settings. The "default to A" rule is a risk heuristic only; it is not justified by Reinecke and Gajos, whose data support personalisation rather than maximal plainness (EV item 1).

---

## 10. Measurements for the trial

Session records include: card id, event (T1–T12), state before and after, highest help level and time on each hint, whether each attempt was unaided or assisted, grader model and prompt version, each key-point decision with its quote, disputes and overrides, and each check's prompt type and result. They support three checks (LS section 9): the grader's false-pass and false-fail rates against two human raters; whether retained cards pass a surprise unaided check two to four weeks later; and help-use patterns (hints before any attempt, hints read faster than about 0.25 s per word), used for research only, never for grading students.

---

## 11. Corrections to the source documents

| Document and section | Change | Basis |
|---|---|---|
| Aesthetic plan: Color > App frame | "Material's baseline scheme unchanged" → fixed neutral scheme from a muted-teal seed; "App colors: Follow device / Neutral" | AE-3, AI-1 |
| Aesthetic plan: red rule | Applies to reading surface, charts and fixed markers; the frame may be red under dynamic color | AE-3 |
| Aesthetic plan: Layout > alignment | Latin never justified; Chinese justified with a 2-character indent, with a setting to turn it off | EV item 6, AE-7 |
| Aesthetic plan: Reading column | 75 Latin / 40 CJK as maximums only; no minimum on phones | EV item 6, LY-7 |
| Aesthetic plan: paragraph gap | In em: default 1.1, range 0.5–2; CJK line height 1.5–2.0 | EV item 9 |
| Aesthetic plan: 48 dp targets | Inline markers use the WCAG inline exception plus a 48 dp sources list and 12 dp tap tolerance | EV item 8 |
| Aesthetic plan: research citations | Wallace et al.: each person read 5 of 16 fonts; Seckler et al.: "diversity", structure = symmetry and complexity; M3 Expressive: cite Bentley et al., CHI 2026 (48 participants, 33% faster fixation, 20% faster tasks), not "Google Research", and keep the "46 studies, up to 4×" marketing figure separate | EV items 2–4 |
| Aesthetic plan: Find your font | One-minute three-font test → "Compare two fonts" (section 2), Latin only until tested with Chinese readers, or drop it from v1 | EV item 3 |
| Aesthetic plan: Choosing the final look | Section 9 of this plan | EV item 5 |
| Aesthetic plan: Components | Section 5 table: selection toolbar, connected button group, flexible bar and collapsed rail, no side sheets | LY-4 to LY-6 |
| Aesthetic plan: Icons | Allow the FILL axis for selected navigation items and the mastery series | AE-10 |
| Aesthetic plan: AI marker | Role labels; "Edited by you" with "Show AI original"; model, task, date and passages on tap | AI-4, AI-5 |
| Spec: screen width classes | Section 5 table; decide by window, not device | LY-1 |
| Spec: phone reading | Tap reveals the translation below the paragraph; the original stays | LY-8 |
| Spec: tablet reading | Side by side only while each column ≥ 20 em | LY-2 |
| Spec: mastery states and F2.1–F2.7 | T1–T12, retained after two unaided checks, help rule, closed-book teach-back with follow-up | LS section 7 |
| Spec: navigation | Today, Library, Projects; Settings in the top bar | PL 6.1 |
| Spec: shared data model | Section 3 additions | PL-2 |
| Spec: provider settings | API style, extra headers, models URL per provider; OpenCode Go not the only provider | ST section 7 |
| Spec: build stages | M0–M4 (section 8) and the revised acceptance path | PL section 8 |

---

## 12. Risks

1. **Reach:** Android only; no HarmonyOS 5+ users and no iPhone testers; about 40% of new phones sold in China cannot run the app (AE verdicts, ST section 10).
2. **Dynamic color on Chinese skins** is unverified and may produce odd frames; the neutral fallback and the "Neutral" setting cover it.
3. **Grader reliability:** small models grading free explanations are only moderately reliable and lean toward a student's suggested answer. Mitigations: per-key-point requests, code-verified quotes, logged override, measured error rates before the gate matters.
4. **Provider terms and reachability:** OpenCode Go's coding-agent terms; reachability of foreign providers from mainland China.
5. **Pre-stable libraries:** androidx.pdf (beta), Room 3 (new major), Navigation 3 (new). Pin versions and spike each one before stage 2.
6. **APK size** if three CJK font families are bundled (about 17–25 MiB each).
7. **Team learning curve** with Kotlin, Compose and coroutines.
8. **PDF paragraphs:** turning `androidx.pdf` page text into passages is custom, load-bearing work (section 7).
9. **Store release in China:** an app that calls a hosted model counts as a generative-AI service provider (content review, labelling, data security, filing with the local Cyberspace Administration, model name and filing number shown). Not needed for a sideloaded competition APK.

---

## 13. Decisions for the owner

1. Language pair (English ↔ Chinese assumed throughout).
2. Retained after one check (matches the spec's acceptance step) or two (recommended)?
3. Keep "Compare two fonts" in v1, or drop the font test?
4. Users in mainland China? This decides providers, Play-services-free builds and distribution (sideloaded APK or store filing).
5. Does anyone need a browser link (for example competition judges)? If yes, keep composables Android-free and plan the Compose Multiplatform web module.
6. Competition deadline and what judges assess; this decides whether M3 is reachable.
7. The app's own license, before any code is copied.
8. Can a sample chapter with precomputed outputs be bundled (copyright)?
9. Minimum Android version (API 28 provisional).
10. Per-member mastery in projects in v1, or later?
