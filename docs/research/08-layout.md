# 08 Layout and presentation (area LY)

Question: how should the features be laid out and presented on phone and tablet so they are learnable, fast and consistent with Material 3 Expressive, and is the plan's layout section correct and current?

Checked on 17 December 2026. Material 3 guidance was read on m3.material.io in a live browser (the site renders client-side). Compose facts come from the androidx release notes, the API reference and the androidx source on GitHub. Device sizes come from Android Studio's own device definitions on this machine.

---

## 0. Short answer

The plan's layout section has the right instincts: a 4 dp grid, one left edge, AI output beside the text and not over it, and standard components. It is out of date in four places, and two of them change what gets built.

1. **Width classes.** Material now has five breakpoints (compact, medium, expanded, large, extra-large), and calls them "breakpoints" rather than window size classes. The plan's device column is wrong in two places. An 11-inch tablet in portrait is about 800 dp wide, which is *medium*, so it gets one pane. A phone in landscape is about 914 dp wide, which is *expanded width* but *compact height*. So "tablet" behaviour must follow the window width, not the device type. Android 17 also takes away the option to lock orientation on large screens.
2. **Pane budget.** On a tablet the spec wants original and translation side by side *and* a related-material panel. With Material's margins and a 360 to 412 dp supporting pane, that fits only at 1200 dp or more and at default text size. Use one rule based on column width (section 7).
3. **Component names.** Four of the plan's components need correcting:
   - The "floating toolbar above the selection" mixes up two different things. Material's floating toolbar is a page-level bar at the bottom of the screen. The bar beside a selection is Android's text-selection toolbar, which Compose now lets apps extend: `appendTextContextMenuComponents`, foundation 1.9+.
   - Segmented buttons have not been recommended since May 2025. Use the connected button group instead.
   - The baseline navigation bar and rail are not recommended. Use the flexible navigation bar and the collapsed or expanded navigation rail.
   - Compose has no stable side sheet.
4. **Bilingual reading on phones.** The spec says "tap a paragraph to switch between original and translation". A switch hides the original, which contradicts the spec's own "original always in view". It also goes against the evidence on L1 reliance. Tap should *reveal* the translation below the paragraph, with the original first and kept on screen.

Section 6 gives concrete compact and expanded specs for the six key screens. Section 7 gives priority rules for the tablet's second pane. Section 8 is a corrected component table.

---

## 1. Method and limits

- Material 3: I read the Breakpoints pages (overview, compact, medium, expanded, large and extra-large) and the canonical layout examples (overview, list-detail, supporting pane). Component pages: toolbars, segmented buttons, button groups, split button, FAB menu, navigation bar, navigation rail, navigation drawer, bottom sheets, side sheets, loading indicator and lists.
- Compose: release notes for material3 (1.5.0 stable, 18 Nov 2026; 1.6.0-alpha03, 16 Dec 2026), material3-adaptive (1.3.0 stable, 12 Aug 2026; 1.4.0-alpha03) and foundation (1.13.1 stable, 2 Dec 2026). API reference pages for the text context menu and TextToolbar, the androidx source for `navigationSuiteType()`, and the Material token files.
- Research: I read the full text of ScholarPhi, Paper Plain, CiteSee and the Semantic Reader overview through ar5iv. For the bilingual studies I used abstracts and Crossref records. I could not open full texts behind bot checks (UH ScholarSpace, CORE) and did not try to get around those checks.
- **Not checked:**
  - WeChat Read's bilingual layout. I confirmed only its long-press menu with "AI问书" and a book-translation feature.
  - The exact average character width of Literata and Noto Sans SC. The character counts below assume about 0.5 em per Latin character and exactly 1 em per CJK character.
  - The Türk and Erçetin (2014) result on simultaneous versus interactive glosses. Only the citation was visible.

---

## 2. Findings

### LY-1 Breakpoints: five classes now, and the plan's device mapping is wrong (load-bearing)

Material's Breakpoints overview now says: "A breakpoint (previously window size class) is the window size at which a layout needs to change". It lists five breakpoints:

| Breakpoint | Width | Panes (Material) | Margin | Spacer | Fixed pane | Navigation |
|---|---|---|---|---|---|---|
| Compact | < 600 dp | 1 | 16 dp | - | - | Navigation bar (or modal expanded rail) |
| Medium | 600-839 dp | 1 recommended; 2 only for low-density content (each 50%) | 24 dp | 24 dp | - | Rail for single-pane, navigation bar for two-pane |
| Expanded | 840-1199 dp | 1 or 2 (2 recommended) | 24 dp | 24 dp | 360 dp | Collapsed or expanded rail |
| Large | 1200-1599 dp | 1 or 2 (2 recommended) | 24 dp | 24 dp | 412 dp | Collapsed or expanded rail |
| Extra-large | ≥ 1600 dp | 1 to 3 (a standard side sheet may be the third) | 24 dp | 24 dp | 412 dp | Expanded rail suits it |

Sources: [1]-[5]. Android's own page gives the same five, plus height classes. Compact height is under 480 dp and covers "99.78% of phones in landscape" [9]. Large and extra-large are opt-in: `currentWindowAdaptiveInfo(supportLargeAndXLargeWidth = true)` [9], supported since material3-adaptive 1.2.0 [23].

What this means for real devices, using Android Studio's device definitions on this machine:

| Device (Studio profile) | Pixels and density | dp | Width class |
|---|---|---|---|
| Medium Phone (the team's AVD) | 1080×2400, 420 dpi | 411 × 914 | Compact (portrait); **expanded width, compact height** in landscape |
| Medium Tablet / Pixel Tablet | 2560×1600, xhdpi | 1280 × 800 | **Large** in landscape, **medium** in portrait |
| Small Tablet | 1920×1200, xhdpi | 960 × 600 | Expanded in landscape, medium in portrait |
| Compose `@PreviewScreenSizes` "Tablet" | spec | 1280 × 800 | Same as above [32] |

So the plan's row "600 to 839 dp: small tablet, phone landscape" is wrong. Phone landscape is expanded width. The row "840 dp and over: tablet" hides the fact that the usual tablet in portrait is medium, so one pane. Android's table says "93.73% of tablets in portrait" are medium [9]. The plan's margins (16, 24, 24) are correct. It is missing the 24 dp spacer and the 360/412 dp fixed-pane widths.

Two related facts:
- Apps targeting Android 16 have orientation, resizability and aspect-ratio restrictions ignored on displays with smallest width ≥ 600 dp. Apps targeting Android 17 (API 37) cannot opt out [33][34]. The team has the android-37 SDK, so the reader cannot be locked to landscape on tablets. Every screen must work at every class, including split-screen.
- Compose's default navigation mapping (`NavigationSuiteScaffoldDefaults.navigationSuiteType`) gives:
  - compact width → `ShortNavigationBarCompact`;
  - compact height or tabletop posture → `ShortNavigationBarMedium` (horizontal items);
  - everything else → `WideNavigationRailCollapsed` [29].

  This handles phone landscape correctly without custom code.

### LY-2 The tablet reading layout in the spec fits only on large tablets in landscape (load-bearing)

The spec's tablet reading row reads "Original and translation side by side, with a related-material panel". That makes three regions. Here is the arithmetic, using Material margins and spacers, the rail hidden in the reader (allowed in secondary destinations [3][4]), and 17 sp text. In dp, Latin text runs at about 8.5 dp per character and CJK at 17 dp per character.

| Window | Supporting pane | Each bilingual column | ≈ Latin chars | CJK chars |
|---|---|---|---|---|
| 1280 (large, landscape) | closed | (1280−48−24)/2 = 604 dp | 71 | 35 |
| 1280 | open, 412 dp | (1280−48−24−412−24)/2 = 386 dp | 45 | 22 |
| 960 (expanded) | open, 360 dp | (960−48−24−360−24)/2 = 252 dp | 30 | 14 |
| 800 (medium, portrait) | closed | (800−48−24)/2 = 364 dp | 43 | 21 |
| 800 with rail kept (96 dp) | closed | 316 dp | 37 | 18 |

The plan lets a side-by-side column "drop to 40 characters for Latin text". At 17 sp, side-by-side *plus* a supporting pane therefore works only from about 1200 dp. In portrait, side-by-side works only with the rail hidden, no pane open, and text at 18 sp or smaller. Material also limits layouts to two panes below extra-large [1][5]. The fix is to treat the bilingual pair as one pane with two internal columns, and to choose its form by measured column width, not by device. Rule in section 7.

### LY-3 Medium width: put supporting content below the text, not in a side sheet (load-bearing)

The plan gives 600-839 dp "One, with a side sheet". Material's supporting-pane example says the supporting pane appears "below the focus pane" at compact and medium. It goes beside the focus pane, as a fixed 360 dp pane, only from expanded [8].

The pane arithmetic agrees. At 800 dp, a 360 dp side sheet leaves 800−48−24−360 = 368 dp for reading (about 43 Latin characters), or 272 dp if the rail stays. At 600 dp it leaves 168 dp. Compose material3 also has no stable side-sheet composable. The package reference lists none, and 1.5.0 adds only an experimental static `Sheet` [22]. Material's side-sheet page lists MDC-Android as its implementation [19].

Recommendation: at medium, show selection results, reading settings and AI output in a standard (non-modal) bottom sheet. Compose caps it at 640 dp wide (`SheetMaxWidth`) [31]. Use two panes at medium only for low-density screens such as Settings and the Library course list, as Material allows [3][7]. PL's report suggested a side sheet at medium [PL 4.4]. This finding replaces that suggestion on layout grounds.

### LY-4 "Floating toolbar above the selection" names the wrong component (load-bearing)

In Material 3 Expressive, the floating toolbar:
- "Floats above the body content". It is "best used for contextual actions relevant to the body content or the specific page".
- Is horizontal at the bottom with at least 16 dp margin, or vertical at the side on larger windows.
- Must not be shown together with a navigation bar [10].

It is not the bar that appears next to a text selection. That bar is Android's text-selection toolbar, the platform floating action mode. Compose exposes it as `TextToolbar` [28].

As of Compose foundation 1.9.0, apps can:
- add items to it with `Modifier.appendTextContextMenuComponents { item(...) }`;
- remove items with `filterTextContextMenuComponents`;
- replace its UI entirely through `LocalTextContextMenuToolbarProvider` / `TextContextMenuProvider` [25][26][27].

The same 1.9.0 work added `ProcessTextKey` for PROCESS_TEXT apps and smart-selection items. A `LookUpKey` item arrived in 1.14.0-alpha01 [25]. So the selection actions should go into this toolbar, next to the finger, and not into a Material floating toolbar.

The Material floating toolbar still has a job in the reader: page-level actions at the bottom. Examples are the view mode (Original / Both), reading settings, Ask and Glossary. Material notes that its vibrant color style can "indicate a temporary change in the page behavior" [10]. The reader must then be a secondary screen without the navigation bar.

The plan lists five selection actions. The spec's F2.1 adds a sixth, "I don't get this", and PL notes that it is missing from F3.2 [PL 4.3]. The platform toolbar shows the first few items and moves the rest to its overflow, so put "Translate", "Explain" and "I don't get this" first. Appended items probably follow the default ones (Copy, Select all). Moving them to the front may need `filterTextContextMenuComponents` or a custom toolbar provider. I have not verified the ordering; check it in the prototype. If the original PDF page view is used for selection instead of reflowed text, androidx.pdf has its own menu hook (`PdfView.SelectionMenuItemPreparer`, seen in search results, not tested).

### LY-5 Segmented buttons are no longer recommended, and the help ladder is not a segmented choice (load-bearing)

Material's segmented button page, May 2025: "The segmented button is no longer recommended. Use the connected button group instead" [11]. Button groups come in standard and connected forms, five sizes, and single-select, multi-select or selection-required modes [12]. `ButtonGroup` is stable in material3 1.5.0 [22].

A one-for-one swap would still fit the help ladder poorly:
- The ladder is an ordered series of *requests*, each logged. It is not a persistent choice between modes.
- Its fourth label, "Full explanation", does not fit in a quarter of a 379 dp phone row.

Recommendation:
- Show the ladder as a vertical list of four levels. Each row has a level-number marker at the start, a label and a one-line description, and expands in place when revealed. This matches the plan's "list items that expand in place", which Material lists support [21].
- Use the connected button group where it does fit: the reader's view mode (Original | Both) and the Library view switch.

Whether higher levels are gated is a learning-science question for LS.

### LY-6 Navigation and FAB components were renamed or restricted in M3 Expressive (load-bearing)

- **Navigation bar.** The baseline bar is "no longer recommended". It is replaced by the flexible navigation bar, which is shorter and can show horizontal items at medium width [15]. In Compose this is `ShortNavigationBar`, stable since 1.4.0 [22].
- **Navigation rail.** The baseline rail is "no longer recommended". The collapsed rail (96 dp, or 80 dp narrow) replaces it, and the expanded rail (220-360 dp) replaces the navigation drawer [16][30]. The drawer page says it is "no longer recommended … use an expanded navigation rail" [17]. In Compose this is `WideNavigationRail`, which is not experimental [22].
- **Toolbars and the navigation bar.** They "should not be shown at the same time" [10]. Screens with a toolbar (reader, review session, draft) must therefore be secondary destinations without the bar.
- **FAB menu.** It holds 2-6 closely related items and opens only from a FAB. Material says "When a FAB is paired with other components, like the floating toolbar or navigation rail, don't use the FAB menu" [14]. So Capture can be a FAB menu on the phone (Camera, Import file, New note, Problem). On a tablet it should be the rail's FAB opening an ordinary menu. The plan's "button in the top bar" on tablets also puts a frequent action in the top 25%, which Material marks as hard to reach on tablets [3].
- **Bottom app bar.** It is replaced by the docked toolbar [10].

### LY-7 The reading-column character counts cannot hold on phones (load-bearing)

The plan sets Latin text at 55-75 characters per line and CJK at 25-40. Material says "Across all breakpoints, adjust margins and type styles to keep text between 40–60 characters per line" [1]. At the default 17 sp and 16 dp margins, the column is 379 dp on the team's 411 dp AVD and 328 dp on a 360 dp phone. That gives:

- Latin: about 44 characters (411 dp) or 38 (360 dp).
- CJK: 22 or 19 characters.
- At the 28 sp maximum: about 27 Latin or 13 CJK characters.

Android 14+ also scales fonts up to 200%, non-linearly [35]. Reaching 55 Latin characters would need about 468 dp; 25 CJK characters would need 425 dp. So on phones the ranges can only be **caps**. Text must never shrink to meet them. Proposed rule:

- The column is the window width minus margins, up to a cap of about 37.5 em for Latin (75 characters) or 40 em for CJK.
- When the window is wider, the column is centered.
- A minimum applies only when deciding side-by-side versus interleaved bilingual layout (section 7).

The 0.5 em average for Latin is an estimate; measure it with Literata in the prototype.

### LY-8 Bilingual presentation: original first, translation on demand, revealed below and not swapped (load-bearing)

Evidence:
- **Zhang and Webb (2019).** 82 Chinese EFL learners read four versions of a text: English-only, glossed, English then Chinese, and Chinese then English. Glossed and bilingual texts gave durable vocabulary gains. Only the English-first order (and glossed text) beat English-only on the immediate test. Both bilingual orders beat English-only on the delayed test [42].
- **Wang and Pellicer-Sánchez (2022, *Language Learning*).** 112 Chinese learners of English watched video with bilingual subtitles. They "spent more time reading the Chinese translations of the target items than the English target words". Attention to "the English target words (but not to the translations) predicted learning gains" [43].
- **The same authors in *SSLA* (2023).** Bilingual-subtitle users spent significantly more time on L1 than L2 lines, and processed the L2 lines for less time than caption users did [44].

  These two are subtitle studies, not reading studies. They are the strongest evidence that showing L1 and L2 at the same time pulls attention to the L1.
- **High et al. (2024).** Interviews at a transnational Chinese university found machine translation use "widespread", and instructors reported "a lack of engagement with English language texts" [45].
- **A June 2026 preprint (n = 27, not peer reviewed).** Layout had no effect on vocabulary. Same-page two-column layouts drew significantly more fixations and revisits than facing pages [46].
- **Paper Plain.** Generated gists were placed "as close to the original text as possible without overlapping" and given "on-demand … to encourage readers to focus on the paper". One participant who read only the gists rated confidence 5/5 but answered 2 of 7 comprehension questions correctly [39].

What Chinese students already know: Immersive Translate's core feature is "双语显示，按照段落分割" (bilingual display split by paragraph, interleaved), and it defaults to bilingual mode [48]. WeChat Read puts AI help in the long-press menu on selected text ("AI问书") [49]. I could not confirm how WeChat Read lays out its translations.

Recommendation:
- **Phone:**
  - Default view is Original.
  - Tapping a paragraph reveals its translation directly below it, in interleaved form; tapping again hides it. This keeps the original on screen, which the spec's own Function 3 intro requires, unlike "switch".
  - A connected button group (Original | Both) in the reader's floating toolbar switches the whole page to interleaved.
  - No side-by-side on phones: each column would be about 180 dp, or 21 Latin characters.
- **Tablet:**
  - Same default.
  - "Both" shows aligned columns (original on the leading side) when each column is at least 20 em. Otherwise it shows interleaved text.
  - Selecting a paragraph outlines its counterpart, using an outline and not color alone.
- **Translation-only mode:** do not offer it in the reader. LS may weigh in.

The tap gesture must not conflict with showing the reader's chrome. Use scroll direction to show or hide the top bar and floating toolbar, not taps.

### LY-9 Where AI help helped and where it distracted in reading interfaces

- **ScholarPhi (CHI 2021, 27 researchers).** Readers answered questions faster and viewed less of the paper than with a plain PDF reader. Tooltips were the most used feature (median 10 per reader for symbols, 5 for terms).

  The pilot studies are the key to placement. Packed tooltips "occluded text that they wished to see" without much value beyond the first definition. Some readers still preferred tooltips to side notes "as it allowed them to view definitions without losing their place". Multiple highlight colors "added visual clutter", and the final design uses one.

  The final split: a compact tooltip holding only the nearest definition, with longer lists in a sidebar "to avoid occluding the text" [38].
- **Paper Plain (TOCHI 2023, 24 participants).** Key questions in a toggleable sidebar were "a clear favorite" (18 of 20 chose them as most helpful). In earlier designs, guidance distracted readers who wanted to read on their own, and two participants did not notice the sidebar toggle until told [39].
- **CiteSee (CHI 2023).** Users could "toggle different augmentation types to avoid distraction". Some field-study participants "were initially overwhelmed trying to memorize the five different visual augmentation types" [40].
- **Semantic Reader overview (CACM 2024).** CiteRead's margin notes beat a separate faceted-browsing interface for understanding follow-on work. Glosses "run the risk of distracting readers" [37].
- **Kim et al. (CHI 2025, N = 308).** Explanations raised reliance on both correct and incorrect LLM answers. Sources lowered reliance on incorrect ones [41]. This supports showing source links right next to every AI answer.

Implications for this app:
- Very short results (a word or term translation) can go in the sheet's peek or partial state, right below the text.
- Longer output goes in the supporting pane or sheet, never over the text. This confirms the plan's rule, but the selection must be scrolled clear of the sheet.
- Keep the number of marker kinds small and give each a toggle.
- Make the supporting pane's entry point visible from the start: a labelled button, not a bare icon.

### LY-10 Sheets on phones: standard (non-modal), partial height first, the source kept visible

- Material: standard bottom sheets "co-exist with the screen's main UI region". A modal sheet's initial position "can't exceed 50% of the screen height". A full-screen sheet needs a collapse or close affordance. Drag-handle taps should cycle through the preset heights [18].
- NN/g: support Back to dismiss, include a close button, do not stack sheets, and "use bottom sheets only for short interactions" [50].

So:
- Selection results open in a standard sheet at partial height, about 45% of the window. The reader scrolls the selection into the area above the sheet.
- The sheet header holds a two-line quote of the selection, which can be tapped to return to it, and a close button.
- Long output (Explain, Full explanation, Ask) can be dragged to full height. The quote stays pinned at the top, so the source stays visible as text.
- A new action replaces the sheet's content and adds a back step inside the sheet. It never stacks a second sheet.
- In phone landscape (height ≈ 411 dp), use a side pane instead of a sheet. The expanded-width layout applies.

In Compose 1.5.0, `ModalBottomSheet` and `BottomSheetScaffold` no longer drop the partially-expanded anchor based on layout height, and anchors are controlled through `rememberBottomSheetState` [22]. Whether an arbitrary partial height such as 45% can be set without a custom sheet is not confirmed; check it in the prototype.

### LY-11 48 dp markers inside running text are not practical; use the WCAG inline exception plus an equivalent control

At 17 sp and 1.5 line height a line is about 25.5 dp tall. A 48 dp target on an inline marker would overlap the lines above and below and compete with long-press selection.

WCAG 2.2 SC 2.5.8 exempts targets "in a sentence or [whose] size is otherwise constrained by the line-height of non-target text". It also accepts an "Equivalent" control elsewhere on the page [52]. Hoober's touch data: accuracy ranges from 7 mm at the screen center to 12 mm at the corners. He recommends rows of at least 9-10 mm when actions sit along the edges [51].

Recommendation:
- Inline citation numbers in AI answers stay text-sized.
- Each answer also has a "Sources" list of 48 dp-high list items with the same numbers.
- Paragraph-level markers (AI, Edited, Lower confidence) sit at the start of the paragraph's first line, on the shared left edge, and are not interactive inline. The paragraph itself is the tap target.

This replaces the plan's "including anchor markers inside running text".

### LY-12 Reach and ergonomics

- **Phones.**
  - Put the screen's primary action and the help-ladder controls in the lower half.
  - The selection toolbar appears next to the finger that just made the selection, so it is within reach by construction.
  - Results come up from the bottom.
- **Tablets.** Material notes that "the top 25% of the screen is likely out of reach" on horizontal tablets, and that interactions too close to the bottom edge are also hard to reach [3]. Keep primary actions in the middle band: in the supporting pane's header, or in a bottom floating toolbar inset from the edge.
- **Edges.** Hoober warns that bezels and cases make screen edges hard to tap, so keep 16 dp or more between controls and the window edge [51]. The plan's 16 dp margin already does this.

### LY-13 Waiting for model output

Material: use no indicator under 200 ms. Use the loading indicator for 200 ms to 5 s, and a progress indicator over 5 s. Do not turn a loading indicator into a determinate progress bar [20]. `LoadingIndicator` is still experimental in 1.5.0 [22].

Model calls often take longer than 5 s:
- Show the result container at once, with the quote and a status line ("Translating page 12…").
- Stream the text into it.
- Use a linear progress indicator for page-level translation and import.
- Use the loading indicator only inside buttons for short checks such as "Test connection".

Nothing on the reading surface moves.

### LY-14 Component status at today's versions

material3 1.5.0 (stable, 18 Nov 2026) includes, as stable:
- `ButtonGroup` and toggle buttons;
- `SplitButton`;
- `FloatingToolbar`, `HorizontalFloatingToolbar` and vertical variants;
- FAB and `FloatingActionButtonMenu`, graduated during 1.5.0 alphas;
- expressive and segmented `ListItem`;
- the expressive text fields and wavy progress indicators.

Still experimental: `LoadingIndicator`, `MaterialShapes`, `AppBarWithSearch` and the static sheet.

`ShortNavigationBar` has been stable since 1.4.0. `WideNavigationRail` graduated from experimental just before 1.4.0, and its current overloads are listed as added in 1.5.0 [22]. material3-adaptive 1.3.0 (12 Aug 2026) adds `ListDetailSceneStrategy` and `SupportingPaneSceneStrategy` for Navigation 3, and margin and edge-to-edge support in the scaffolds [23]. `calculatePaneScaffoldDirective` gives one pane at medium. `calculatePaneScaffoldDirectiveWithTwoPanesOnMediumWidth` gives two panes there, and the docs caution it "can make your layout look too packed" [24]. Expressive lists were updated in December 2025 [21].

### LY-15 Translation markers: mark the layer once, not every paragraph

The plan marks AI content with "an outlined container with a small 'AI' text label". In "Both" mode every translated paragraph would then be boxed, so a page becomes a stack of outlines. CiteSee users were overwhelmed by five augmentation types, and ScholarPhi cut down to one highlight color [38][40].

Recommendation:
- In the reader, label the translation layer once: the column header in side-by-side ("Translation · AI · model"), or a single "AI" label at the start of each interleaved translation block, without the outline.
- Keep the outlined container for generated explanations and answers.
- Mark exceptions (Edited, Lower confidence) per paragraph.

AE and AI areas should confirm the visual treatment.

---

## 3. Corrected width-class table (replaces the plan's "Screen width classes")

| Breakpoint | Width | Typical devices (dp) | Panes | Margin / spacer | Navigation | Extras open in |
|---|---|---|---|---|---|---|
| Compact | < 600 | Phones in portrait (360-412) | 1 | 16 / - | Flexible navigation bar | Standard bottom sheet (partial → full) |
| Medium | 600-839 | Tablets in portrait (~800), foldables open in portrait, small tablets (600) | 1; 2 only for low-density lists (Settings, course list) | 24 / 24 | Collapsed rail (hidden in reader and review sessions) | Standard bottom sheet, max 640 dp wide |
| Expanded | 840-1199 | Small tablets in landscape (960), foldables in landscape; phones in landscape (891-914, but height < 480) | 2 | 24 / 24 | Collapsed rail; flexible bar if height is compact | Supporting pane, fixed 360 dp |
| Large | 1200-1599 | 11-inch tablets in landscape (1280) | 2 | 24 / 24 | Collapsed rail (expanded rail optional) | Supporting pane, fixed 412 dp |
| Extra-large | ≥ 1600 | Desktop windowing, external displays | 2-3 | 24 / 24 | Expanded rail | Supporting pane; a third region allowed |

Rule of use: decide by window width and height, never by device type. Re-evaluate when the window changes (rotation, split-screen, folding).

---

## 4. Reading column (replaces the plan's "Reading column" bullets)

- Column width = available width minus margins, capped at about 37.5 em for Latin (75 characters) or 40 em for CJK (40 characters). The column is centered beyond the cap.
- No minimum on single-column reading. On phones at default size expect about 38-44 Latin or 19-22 CJK characters, which is within Material's 40-60 for Latin.
- Side-by-side bilingual only when *each* column is ≥ 20 em of its own font size: about 40 Latin or 20 CJK characters, which is 340 dp at 17 sp. Otherwise interleave.
- Aligned paragraphs start on the same line; the shorter one is followed by space (plan rule kept).

---

## 5. Placement of selection actions and results (all sizes)

1. Long-press selects text. The platform text-selection toolbar appears next to the selection with app items first: Translate · Explain · I don't get this. Add to glossary · Break down sentence · Ask a question · Highlight/Note follow, in the overflow after Copy. Build: `appendTextContextMenuComponents`, plus `filterTextContextMenuComponents` if needed to put study actions first (ordering not verified). Replace the toolbar's UI only if the student test shows the overflow is missed.
2. Result destination:
   - compact and medium: standard bottom sheet;
   - expanded and wider, or compact height: supporting pane, Result tab.
3. Result anatomy, the same composable in sheet and pane:
   - quote of the selection (two lines, tap to scroll to it);
   - action name;
   - result in an AI container with model name on tap;
   - source chips;
   - one primary action for that result (for example "Lock term" for a glossary entry);
   - secondary text buttons: "Wrong translation", "Copy";
   - close button.

---

## 6. Screen specs

Reference sizes: compact = 411 × 914 dp (the team's AVD); expanded/large = 1280 × 800 dp (Studio "Medium Tablet"). Medium differences are noted where they matter. All values are multiples of 4 dp.

Common rules:
- one shared left edge per pane (the margin, or the centered column's edge);
- markers at the start of the item;
- states carry icon + text label;
- one filled primary action per screen.

Top-level navigation follows PL's information architecture: three destinations plus Settings in the top bar [PL 6.1]. These layouts also work if the plan's four destinations are kept.

### 6.1 Library by course

**Compact**
- Top: search bar, "Search or ask your materials" (stable `SearchBar`; `AppBarWithSearch` is still experimental). Trailing settings icon if Settings is not a destination.
- Below it: connected button group or tabs for the view: Course | Recent (PL also lists Topic and Project views; keep at most four).
- First item: "Continue: [source], p. 12". A list item with a page thumbnail at the start; this is the only imagery.
- Course list (expressive list, segmented style):
  - headline: course name;
  - supporting line: "12 sources · 48 cards · 3 confused", where "confused" carries the question-mark icon and label;
  - courses with import in progress show a linear progress bar and "Processing 34 of 120 pages".
- Bottom: FAB (Capture) 16 dp from the trailing edge, above the navigation bar. It opens a FAB menu: Camera, Import file, New note, Problem.
- Tap a course → full-screen course page with tabs Sources | Cards | Glossary. Sources list items show a type icon, title, language, and "Read 40%".
- **Primary action:** Capture (FAB).
- **Empty state:** "Add a lecture PDF or a chapter to start." + button "Import a file". The FAB is hidden while the empty-state button is shown.

**Expanded / large**
- Collapsed rail (96 dp) with the Capture FAB at its top. The FAB opens a plain menu, not a FAB menu [14].
- List pane: fixed 360 dp (expanded) or 412 dp (large). It holds the search bar, view switch and course list, with the selected course highlighted (selection state is shown only in two-pane layouts [7]).
- Detail pane: the course page (header with name, term and language of instruction; tabs; sources list).
- Opening a source leaves list-detail for the full-window reader. Back returns with the selection and scroll position kept [7].
- **Primary action:** Capture (rail FAB).
- **Empty detail pane:** "Select a course to see its sources."
- **Medium:** single pane with list → detail navigation. Two panes are permitted, since the course list is low-density.
- **Compose:** `ListDetailPaneScaffold`, or `ListDetailSceneStrategy` with Navigation 3 [23].

### 6.2 Reader, bilingual view, with a selection action open

**Compact**
- Secondary screen: no navigation bar, no rail.
- Top app bar: back, source title (one line), "p. 12 / 48". It hides on scroll down and returns on scroll up.
- Reading surface:
  - one column, 16 dp margins (379 dp);
  - in Original mode, tapping a paragraph reveals its translation directly below it;
  - in Both mode, every paragraph on the page is followed by its translation;
  - each translation block starts with a single "AI" label and uses the target-script font and size settings.
- An untranslated page in Both mode shows, at its top, one sentence and a split button: "Translate page", with a menu offering "This page" and "Next 5 pages".
- Bottom: horizontal floating toolbar, standard color, 16 dp from the edges. It holds:
  - the Original | Both button group;
  - Ask;
  - Glossary;
  - Aa (reading settings);
  - overflow: Related, Notes, Find.

  It hides on scroll down.
- **Selection action open:**
  - the platform selection toolbar is beside the text;
  - after an action is picked, a standard bottom sheet rises to about 45% height (≈ 412 dp);
  - the page scrolls so the selection sits just above the sheet;
  - sheet content follows section 5, item 3; it can expand to full height with the quote pinned.
- **Primary action:** none on the reading surface. Inside a result, one primary action (for example "Lock term").
- **Empty states:**
  - text not yet extracted: "Recognizing text, page 3 of 48. Finished pages can be read now." + "Go to page 1";
  - a page with failed recognition carries the caution label "Read from image, verify".

**Expanded / large**
- Rail hidden; top app bar holds back, title, the Original | Both group and Aa. The floating toolbar stays at the bottom center of the reading pane.
- Reading pane (flexible):
  - Both mode with the supporting pane closed: aligned columns, original on the leading side;
  - selecting a paragraph outlines its counterpart;
  - when the pane is open and columns would fall below 20 em, the view switches to interleaved.
- Supporting pane: 360 dp at expanded, 412 dp at large. Tabs: Result · Related · Notes · Glossary. Priority rules are in section 7.
- **Primary action:** none on the reading pane; one per result.
- **Empty supporting pane:** "Select text to translate it, explain it or ask about it." + button "Show related material".
- **Medium (≈ 800 dp portrait):** one pane. Side-by-side only if each column is ≥ 20 em, which with the rail hidden means 18 sp or less. Results in a bottom sheet capped at 640 dp wide.
- **Compose:** `SupportingPaneScaffold`; `SelectionContainer` with `appendTextContextMenuComponents`.

### 6.3 Card review with help ladder and teach-back

**Compact**
- The review session is a secondary screen (entered from Review/Today), with no navigation bar.
- Top app bar: close, "3 of 12", overflow (Skip, Dispute last result).
- Card region, top half:
  - marker row at the start: mastery icon + label (for example "Confused"), and "AI" if AI-made;
  - card type ("Question");
  - card text (title style);
  - source chip.
- Help region, lower half: a list titled "Help" with four rows:
  - 1 Hint: "One sentence, no answer";
  - 2 Pointer: "Your passages on this";
  - 3 One step: "Only the next step";
  - 4 Full explanation: "Complete answer with sources".

  Each row has its level number as a marker at the start and a trailing "Show" text button. A revealed row expands in place with its content in an AI container. Gating is for LS to decide.
- Re-test mode: the help list is replaced by one line with an info icon, "Help is off for this re-test".
- Bottom: docked toolbar with the primary "Start teach-back" (filled, large, full width minus margins) and a "Skip" text button.
- **Teach-back:** a full-screen secondary page.
  - Top: the card prompt, pinned.
  - Middle: a multi-line field, "Explain it in your own words".
  - Bottom: a large microphone toggle and "Check my explanation" (primary).
  - Result screen: three labelled lists, each item with a source chip:
    - "Covered" (check icon);
    - "Missing" (empty-circle icon);
    - "Contradicts the source" (distinct icon, not red: red is reserved for errors).
  - Then up to three follow-up questions, then the state change with its reason ("Now: Explained") and a "Dispute" text button.
- **Primary action:** Start teach-back.
- **Empty state:** "Nothing to review now. Mark a passage you don't understand while reading." + "Open library".

**Expanded / large**
- No rail during the session.
- Focus pane: card, help list and teach-back field (the same layout as the phone, max width ≈ 640 dp).
- Supporting pane (412 dp): source passages opened from a chip or from the Pointer level, and teach-back evidence. It never shows the source before the student asks, to keep retrieval practice intact (LS).
- **Primary action:** Start teach-back.
- **Empty supporting pane:** "Sources open here when you ask for them."

### 6.4 Ask my materials: answer with citations

**Compact**
- Reached from the Library search bar.
- Top app bar: back, "Answer".
- Under it:
  - the question (editable);
  - scope filter chips (This course / All courses);
  - a labelled switch, "Use general knowledge", off by default.
- Answer: an AI container with sentences ending in small inline numbers. Inline numbers are text-sized under the WCAG inline exception.
- Below the answer: "Sources", a numbered list of two-line, 72 dp items with the number marker at the start. Each shows source title and page, plus a snippet with the matched words in bold. Tap opens the reader at the anchor with the one-second outline; Back returns to the answer at the same scroll position.
- No evidence: the caution label "No evidence found" at the start, the sentence "Your materials don't cover this.", and the button "Answer with general knowledge".
- Bottom: a docked field, "Ask another question", with send.
- **Primary action:** Ask (send).
- **Empty state, no materials:** "Import materials first, then ask about them." + "Import a file".

**Expanded / large**
- Rail visible (Library destination).
- Focus pane: question, answer, sources list.
- Supporting pane: a passage viewer. Tapping a number shows that passage with its anchor outlined, plus "Open in reader". The answer does not leave the screen. This is the canonical supporting-pane use: "secondary content is only meaningful in relation to the primary content" [8].
- **Empty supporting pane:** "Tap a source number to see the passage here."

### 6.5 Project draft with claim check

**Compact** (the phone leads on the board; drafting is lighter here)
- Secondary screen.
- Top app bar: back, project name, overflow (Export, Bundle).
- Tabs: Draft · Board · Library.
- Draft: section headings and paragraphs, with an evidence count chip at the start of each paragraph.
- After a check, each claim sentence gets a marker at the start: icon + label "Supported", "Partly supported", or the caution label "No evidence found". These must not reuse the mastery icons.
- Extended FAB "Check claims". It is the primary; a split button can offer "Whole draft / This section".
- Results: a standard bottom sheet with counts ("2 supported · 1 partly · 1 no evidence") and a claim list. Tapping a claim scrolls the draft to it and outlines it. Expanding a claim shows candidate passages and "Attach as evidence". The app never rewrites the draft.
- **Empty state:** "Write a first paragraph, then attach cards as evidence." + "Add section".

**Expanded / large**
- Rail hidden while editing; back returns to the project.
- Focus pane: the draft editor (column cap applies) with claim markers.
- Supporting pane (412 dp), tabs Claims · Evidence · Questions:
  - Claims lists results; selecting a paragraph filters to its claims;
  - Evidence is library search for attaching cards (F4.2);
  - Questions shows linked board items.
- **Primary action:** "Run claim check", a filled button in the Claims tab header.
- **Empty Claims tab:** "Run a claim check to see which sentences have evidence." + "Run claim check".

### 6.6 Settings with provider setup

**Compact**
- Settings list (top-bar icon or destination). Groups: Model providers · Task routing · Usage and limits · Privacy · Reading · Devices · Data · About. Supporting text shows state, for example "Model providers: none set up".
- Providers page: list items showing name, base-URL host and status ("Connected · 23 models", icon + label), plus a bottom button "Add provider".
- Add/edit provider, full screen. Fields:
  - Name;
  - Base URL (always editable);
  - API key (`OutlinedSecureTextField`, with the note "Stored in this device's protected key storage");
  - Model ID, with "Choose from list" after a test.

  Below the fields: a short "What is sent, and to whom" notice.
- Primary is "Test connection", with a loading indicator inside the button. After a pass, the primary becomes "Save", and the fetched model list appears with capability rows: image input, structured output, context length, each with icon + label.
- Invalid-key errors appear under the key field in the error color, with an icon and text.
- **Empty state:** "Add a model provider to use translation and AI help. Reading and keyword search work without one." + "Add provider".

**Expanded / large, and medium**
- List-detail: categories in the list pane, the selected page in the detail pane. Medium may also use two panes here: Material's own example of a good two-pane medium layout is settings [3].
- **Empty detail pane:** "Choose a setting."

---

## 7. Priority rules for the tablet's second pane

The second pane is one region with one occupant at a time and visible tabs. This agrees with PL's rule [PL 4.4]. The rules below decide which occupant shows.

1. **The student's latest explicit request wins.** A selection action, a tapped source number or a tapped tab takes the pane at once. Nothing system-initiated ever replaces it.
2. **Unfinished output holds the pane.** While a result streams, a new request queues in the same pane, and the pane keeps a back step. Results are never discarded silently.
3. **Related material is the resting occupant.** It shows only when the student opens the pane without a request. It never opens the pane by itself: a count on the tab ("Related 3") is the only signal, so nothing moves on the reading surface.
4. **Notes and Glossary are tabs, not pop-ups.** The tab last chosen is remembered per source.
5. **Reading settings borrow the pane.** On expanded and wider windows, Aa temporarily replaces the pane's content, so the reading column does not jump. Closing settings restores the previous occupant. On compact and medium windows, settings use a standard bottom sheet without a scrim, so changes preview live.
6. **The translation is not a pane occupant; it is the reading pane's second column.** If opening the supporting pane would push either bilingual column below 20 em, the reading pane switches to interleaved and switches back when the pane closes. At ≥ 1600 dp the supporting pane may sit beside the two columns.
7. **On phones, the same order decides the sheet's content.** The sheet never opens without a student action.
8. **The pane is closable.** It has a close button (Material recommends one for side surfaces [19]). Closing it restores the full reading width.

---

## 8. Corrected component table (replaces the plan's "Components" table)

| Need | Compact | Medium | Expanded and wider | Compose (material3 1.5.0 unless noted) |
|---|---|---|---|---|
| Main navigation | Flexible navigation bar | Collapsed rail | Collapsed rail (expanded rail optional at ≥ 1200) | `NavigationSuiteScaffold` → `ShortNavigationBar` / `WideNavigationRail` |
| Library to course | Full-screen navigation | Single pane (two allowed) | List-detail | `ListDetailPaneScaffold` (adaptive 1.3.0) |
| Actions on selected text | Platform text-selection toolbar with app items first | Same | Same | `appendTextContextMenuComponents` (foundation ≥ 1.9) |
| Reader page actions | Floating toolbar, horizontal, standard color | Same | Same | `HorizontalFloatingToolbar` |
| Results of a selection action | Standard bottom sheet, partial → full | Standard bottom sheet, ≤ 640 dp | Supporting pane 360 / 412 dp | `BottomSheetScaffold`; `SupportingPaneScaffold` |
| Capture | FAB → FAB menu | FAB in rail → menu | FAB in rail → menu | `FloatingActionButtonMenu`; `WideNavigationRail` header |
| Help ladder | Vertical list, levels expand in place | Same | Same | `ListItem` (expressive) |
| Original / Both | Connected button group | Same | Same | `ButtonGroup` (connected) |
| Source links | Inline numbers in text plus a numbered sources list; chips outside running text | Same | Same | `AssistChip`, `ListItem` |
| Cards and glossary entries | List items that expand in place | Same | Same | `ListItem` |
| Reading settings | Standard bottom sheet, no scrim | Same | Takes the supporting pane | `BottomSheetScaffold` / supporting pane |
| Action with variants (Translate page, Export, Claim check) | Split button | Same | Same | `SplitButton` |
| Bottom actions on secondary screens | Docked toolbar | Same | Same | `FlexibleBottomAppBar` / docked toolbar |
| Waiting | Streamed text, linear progress; loading indicator only for 0.2-5 s | Same | Same | `LinearProgressIndicator`; `LoadingIndicator` (experimental) |

Not used: segmented buttons, the navigation drawer, the baseline navigation bar and rail, and side sheets below 1600 dp.

---

## 9. Testing the layouts

- **Widths to test:**
  - 411 × 914 (existing AVD);
  - 914 × 411 (same AVD rotated: expanded width, compact height);
  - 800 × 1280 (tablet portrait, medium);
  - 1280 × 800 (tablet landscape, large);
  - 960 × 600 (expanded).

  Studio's "Medium Tablet" and "Small Tablet" profiles give the last three. `@PreviewScreenSizes` covers phone, landscape, foldable and tablet in Compose previews [32].
- **Text:** test at 12, 17 and 28 sp, and at 200% system font scale [35].
- **Planned student test:** add one layout task, "open the translation of a paragraph and return to the original", so tap-to-reveal and the floating toolbar get measured alongside the planned tasks.

---

## 10. Overlaps (left to other areas)

- AE: emphasis sizes and the vibrant toolbar color; icon choice for claim states.
- AI: how the AI marker looks, beyond the density point in LY-15.
- EV: contrast and numeric checks.
- LS: gating of help levels, whether "Both" may be the default, and whether a translation-only view exists.
- PL: destinations (Review/Today first, Settings in the top bar) and where Ask lives.
- OS: Read You, Readest and KOReader for reader chrome.
- ST: Navigation 3 versus Navigation Compose, the Compose BOM, and the prototype stack.

---

## 11. Open questions

1. Language pair. CJK targets change column caps, font pairing and the 20 em rule's CJK side.
2. Does the reader show reflowed text only, or also the original PDF page? Selection APIs differ (Compose text versus androidx.pdf).
3. Should a translation-only view exist at all (LS)?
4. Minimum Android version. Predictive back and some sheet behavior depend on it.
5. How often students actually rotate tablets. This decides whether side-by-side reading is worth building before stage 8.

---

## Sources

1. Material Design 3, Breakpoints overview (window size classes now "breakpoints"; five breakpoints; panes table; 40-60 characters per line). https://m3.material.io/foundations/layout/breakpoints/overview
2. Material Design 3, Breakpoints: Compact (16 dp margins, one pane). https://m3.material.io/foundations/layout/breakpoints/compact
3. Material Design 3, Breakpoints: Medium (one pane recommended, 50% two-pane, 24 dp margin and spacer, top 25% reachability). https://m3.material.io/foundations/layout/breakpoints/medium
4. Material Design 3, Breakpoints: Expanded (fixed pane 360 dp, 24 dp margin and spacer). https://m3.material.io/foundations/layout/breakpoints/expanded
5. Material Design 3, Breakpoints: Large & extra-large (fixed pane 412 dp, side sheet as third pane at extra-large, max three panes). https://m3.material.io/foundations/layout/breakpoints/large-extra-large
6. Material Design 3, Canonical layout examples overview (feed, list-detail, supporting pane; levitate strategy). https://m3.material.io/foundations/layout/canonical-examples/overview
7. Material Design 3, List-detail. https://m3.material.io/foundations/layout/canonical-examples/list-detail
8. Material Design 3, Supporting pane (below at compact/medium, fixed 360 dp beside at expanded). https://m3.material.io/foundations/layout/canonical-examples/supporting-pane
9. Android Developers, Use window size classes (five width classes, height classes, device percentages, `supportLargeAndXLargeWidth`). https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes
10. Material Design 3, Toolbars overview and guidelines (docked and floating; not with navigation bar; vibrant color; 16/24 dp margins). https://m3.material.io/components/toolbars/overview and https://m3.material.io/components/toolbars/guidelines
11. Material Design 3, Segmented buttons overview ("no longer recommended", May 2025). https://m3.material.io/components/segmented-buttons/overview
12. Material Design 3, Button groups overview (connected button groups replace segmented buttons). https://m3.material.io/components/button-groups/overview
13. Material Design 3, Split button guidelines. https://m3.material.io/components/split-button/guidelines
14. Material Design 3, FAB menu guidelines (2-6 items; not with floating toolbar or navigation rail). https://m3.material.io/components/fab-menu/guidelines
15. Material Design 3, Navigation bar overview (flexible navigation bar replaces baseline). https://m3.material.io/components/navigation-bar/overview
16. Material Design 3, Navigation rail overview and specs (collapsed and expanded rails). https://m3.material.io/components/navigation-rail/overview
17. Material Design 3, Navigation drawer overview ("no longer recommended"). https://m3.material.io/components/navigation-drawer/overview
18. Material Design 3, Bottom sheets guidelines (standard vs modal, 50% cap, drag handle). https://m3.material.io/components/bottom-sheets/guidelines
19. Material Design 3, Side sheets guidelines. https://m3.material.io/components/side-sheets/guidelines
20. Material Design 3, Loading indicator guidelines (200 ms-5 s). https://m3.material.io/components/loading-indicator/guidelines
21. Material Design 3, Lists overview and guidelines (expressive lists Dec 2025; expand and collapse). https://m3.material.io/components/lists/overview and https://m3.material.io/components/lists/guidelines
22. Android Developers, Compose Material3 release notes (1.4.0, 1.5.0 stable 18 Nov 2026, 1.6.0-alpha03). https://developer.android.com/jetpack/androidx/releases/compose-material3
23. Android Developers, Compose Material3 Adaptive release notes (1.2.0, 1.3.0 stable 12 Aug 2026, 1.4.0-alpha03). https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive
24. Android Developers, adaptive layout package reference (`calculatePaneScaffoldDirective`, `...WithTwoPanesOnMediumWidth`). https://developer.android.com/reference/kotlin/androidx/compose/material3/adaptive/layout/package-summary
25. Android Developers, Compose Foundation release notes (context menu APIs public in 1.9.0; 1.13.1 stable). https://developer.android.com/jetpack/androidx/releases/compose-foundation
26. Android Developers, `appendTextContextMenuComponents` reference. https://developer.android.com/reference/kotlin/androidx/compose/foundation/text/contextmenu/modifier/appendTextContextMenuComponents.modifier
27. Android Developers, text context menu provider package (`LocalTextContextMenuToolbarProvider`). https://developer.android.com/reference/kotlin/androidx/compose/foundation/text/contextmenu/provider/package-summary
28. Android Developers, `TextToolbar` reference. https://developer.android.com/reference/kotlin/androidx/compose/ui/platform/TextToolbar
29. androidx source, `NavigationSuiteScaffold.kt` (`navigationSuiteType` mapping). https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3-adaptive-navigation-suite/src/commonMain/kotlin/androidx/compose/material3/adaptive/navigationsuite/NavigationSuiteScaffold.kt
30. androidx source, Material3 tokens (`NavigationRailCollapsedTokens` 96/80 dp; `NavigationRailExpandedTokens` 220-360 dp; `FloatingToolbarTokens` 64 dp). https://github.com/androidx/androidx/tree/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens
31. Android Developers, `BottomSheetDefaults` reference, and androidx `SheetDefaults.kt` (`SheetMaxWidth` 640 dp, `SheetPeekHeight` 56 dp). https://developer.android.com/reference/kotlin/androidx/compose/material3/BottomSheetDefaults
32. Android Developers, `PreviewScreenSizes` reference (Tablet spec 1280 × 800 dp). https://developer.android.com/reference/kotlin/androidx/compose/ui/tooling/preview/PreviewScreenSizes
33. Android Developers, Android 16 behavior changes (orientation and resizability ignored at sw ≥ 600 dp). https://developer.android.com/about/versions/16/behavior-changes-16
34. Android Developers, Android 17 behavior changes (opt-out removed for API 37). https://developer.android.com/about/versions/17/behavior-changes-17
35. Android Developers, Android 14 features (non-linear font scaling to 200%). https://developer.android.com/about/versions/14/features
36. Android Studio device definitions, `sdklib.jar` → `com/android/sdklib/devices/devices.xml` on this machine (Medium Phone 1080×2400 at 420 dpi; Medium Tablet and Pixel Tablet 2560×1600 at xhdpi; Small Tablet 1920×1200 at xhdpi). Local file, no URL.
37. Lo, K., Chang, J. C., Head, A., et al. The Semantic Reader Project. *Communications of the ACM* 67(10), 2024, 50-61. https://cacm.acm.org/research/the-semantic-reader-project ; preprint https://arxiv.org/abs/2303.14334
38. Head, A., Lo, K., Kang, D., Fok, R., Skjonsberg, S., Weld, D. S., Hearst, M. A. Augmenting Scientific Papers with Just-in-Time, Position-Sensitive Definitions of Terms and Symbols (ScholarPhi). CHI 2021. https://arxiv.org/abs/2009.14237 (read via https://ar5iv.labs.arxiv.org/html/2009.14237)
39. August, T., et al. Paper Plain: Making Medical Research Papers Approachable to Healthcare Consumers with Natural Language Processing. *ACM TOCHI* 30, 2023, doi 10.1145/3589955. https://arxiv.org/abs/2203.00130
40. Chang, J. C., et al. CiteSee: Augmenting Citations in Scientific Papers with Persistent and Personalized Historical Context. CHI 2023, doi 10.1145/3544548.3580847. https://arxiv.org/abs/2302.07302
41. Kim, S. S. Y., et al. Fostering Appropriate Reliance on Large Language Models: The Role of Explanations, Sources, and Inconsistencies. CHI 2025, doi 10.1145/3706598.3714020. https://arxiv.org/abs/2502.08554
42. Zhang, Z., Webb, S. The effects of reading bilingual books on vocabulary learning. *Reading in a Foreign Language* 31(1), 2019. https://nflrc.hawaii.edu/rfl/item-detail/419
43. Wang, A., Pellicer-Sánchez, A. Incidental Vocabulary Learning From Bilingual Subtitled Viewing: An Eye-Tracking Study. *Language Learning* 72(3), 2022, 765-805, doi 10.1111/lang.12495. https://api.crossref.org/works/10.1111/lang.12495
44. Wang, A., Pellicer-Sánchez, A. Examining the effectiveness of bilingual subtitles for comprehension: An eye-tracking study. *Studies in Second Language Acquisition* 45(4), 2023, 882-905. https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/examining-the-effectiveness-of-bilingual-subtitles-for-comprehension-an-eyetracking-study/D3E6D4CDE5C5023CE085E95CA4D18ACE
45. High, M. D., McIntosh, A., Li, S., Ji, Y. Student machine translation use in a transnational English-medium instruction university. *Journal of English-Medium Instruction*, published online 5 Nov 2024, doi 10.1075/jemi.24010.hig. https://api.crossref.org/works/10.1075/jemi.24010.hig
46. Dolgunsöz, E., Kimsesiz, F., Sarıkaya, İ. The Effect of Dual Language Book Page Layout on L2 Vocabulary Gains: An Eye Tracking Study. Research Square preprint, posted 3 June 2026, not peer reviewed. https://www.researchsquare.com/article/rs-9426248/v1
47. Pillias, C., Cubaud, P. Bilingual Reading Experiences: What They Could Be and How to Design for Them. INTERACT 2015. https://cedric.cnam.fr/fichiers/art_3397.pdf ; https://link.springer.com/chapter/10.1007/978-3-319-22701-6_39
48. Immersive Translate: GitHub release repository readme, archived open-source readme ("双语显示，按照段落分割"), and usage docs (bilingual is the default). https://github.com/immersive-translate/immersive-translate ; https://github.com/immersive-translate/old-immersive-translate ; https://immersivetranslate.com/en/docs/usage/
49. 人人都是产品经理 (woshipm), article on WeChat Read's AI问书, 13 May 2024 (long-press menu entry). https://www.woshipm.com/it/6050604.html
50. Laubheimer, P. Bottom Sheets: Definition and UX Guidelines. Nielsen Norman Group, 11 June 2023. https://www.nngroup.com/articles/bottom-sheet/
51. Hoober, S. Design for Fingers, Touch, and People, Part 3. UXmatters, July 2017. https://www.uxmatters.com/mt/archives/2017/07/design-for-fingers-touch-and-people-part-3.php
52. W3C, Understanding SC 2.5.8 Target Size (Minimum), WCAG 2.2. https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html

[PL x.y] refers to sections of `docs/research/05-product-loop.md`.
