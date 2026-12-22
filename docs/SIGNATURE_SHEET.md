# Signature sheet

Date: 22 December 2026. The look is the **annotated page** (旁批). It grew out of Broadsheet, which the owner chose on 19 December from the samples in `prototype/directions/`: paper, ink and one green stayed; the rules between everything did not. Why: `docs/stages/stage-7.md`.
Visual version: `prototype/signature.html`. It draws the elements below with the app's own CSS, in light and dark, on the four reading pages and in both languages.

The values live in four files: `prototype/css/tokens.css` (colour, type, space), `reading.css` (the reading page), `components.css` (controls and marks) and `motion.css` (time and curve). The steps of the activity squares are in `project-work.css`, the course colours in `graph.css`. If this sheet and the code disagree, one of them is wrong: correct it, do not work around it.

**The Android code still has an earlier look:** Material 3 components, a teal scheme, rounded shapes, a navigation rail. It follows the sheet at commit `2b2816b`. What already holds for both is under "Android" at the end.

- Sizes are CSS px in the prototype, which equal dp on Android; text sizes equal sp.
- Contrast ratios are WCAG 2.x. Text needs 4.5:1. Marks and the edges of controls need 3:1.
- Chinese wording is in `docs/MICROCOPY.md`, which owns it.

---

## The idea

> **The text column holds only what is to be read or written. The margin beside it says why today, from where, how far.**

A textbook with notes in its margin. Place says who is speaking, so nothing has to be ruled off.

- **The text column:** a question, a passage, the student's own words.
- **The margin,** at the left: the reason, the state, the course, the number of a page, the AI label, the marking of an answer. 176 px wide and 32 px from the text (136 and 24 on a tablet held upright). On a phone it folds into one line above the text.
- **Two voices.** The serif is for what is read or answered. The sans is the app speaking.

Before anything is added, three questions: Could another app have it unchanged? What information is lost without it? Does it grow out of what this app is about?

## Colour

| Role | Light | Dark | Use |
|---|---|---|---|
| `surface` | #f9fbf9 | #111513 | Paper: every page, sheet, dialog and menu |
| `on-surface` | #15201a | #dfe5e0 | Ink: all text |
| `outline` | #66706a | #8b958e | "Write here", a word that can be tapped, a source number |
| `outline-variant` | #c6cec8 | #3d4640 | The edge of a sheet that lies on the same paper |
| `primary` | #0b5239 | #86c9a6 | The green |
| `primary-press` | #083d2a | #a3d8bc | The green under the finger |
| `on-primary` | #ffffff | #0d1c14 | Text on the green |
| `error` | #a3241b | #f2a79c | Errors, always in words too, and the button that confirms a loss |
| `caution` | #7a4a00 | #e2b45c | The three caution phrases |
| `scrim` | ink 40% | black 60% | Behind a sheet or dialog that asks for a decision |

**The green marks three things only:** the current place or choice, the main action of a page, and a change that has just happened. The focus frame is green too. It is never decoration.

**Course colours.** Only in the graph, only as a fill with an edge in ink, always beside the name of the course. Light: #1c5ca3, #f0b51f, #1c7650. Dark: #86bbf2, #f3c552, #74cba0. A fourth course has no colour: paper with an ink edge.

| Pair | Needs | Light | Dark |
|---|---|---|---|
| Text | 4.5 | 16.11 | 14.40 |
| Edge of a control | 3 | 4.94 | 5.95 |
| Green: lines, focus, chosen words | 4.5 | 8.86 | 9.57 |
| Text on the main button | 4.5 | 9.21 | 9.15 |
| Error text | 4.5 | 7.15 | 9.45 |
| Caution text | 4.5 | 7.19 | 9.57 |
| Edge of a sheet (decorative) | none | 1.55 | 1.88 |

**There is no grey for text.** What a student needs to know is in ink, at 16 px or more; a fact that only some need stands on the detail page; anything else is left out. The checks fail when the CSS gives text a colour that is not ink or one of the colours with a meaning.

## Lines

A line has one of six meanings and no other. Rows are held apart by space alone: at least twice as much between two items as inside one.

| Meaning | Drawing |
|---|---|
| Here you are | 3 px green under the word; for a whole row, at its side in the margin, 14 px left of the text |
| This has just changed | 3 px green, drawn from left to right |
| This word can be tapped | 1 px underline in `outline` |
| Write here | 1 px in `outline` under the field; 3 px green while it is written in |
| The edge of a sheet of paper | 1 px, around a sheet, dialog, menu or notice, and over a bar at the foot of the page |
| Here another part begins | 1 px in `outline-variant`, the palest line: over each part of a page but the first, across the margin and the text; upright between two columns side by side. 26 px over it and 20 under it (22 and 18 on a phone). At most six on one screen |

**Progress is never a bar.** It is a number: "Page 2 of 24", "Card 1 of 6", "2 New".

## Type

Source Serif 4 and Source Sans 3 for Latin text, Noto Serif SC and Noto Sans SC for Chinese. The heaviest weight is 700. The page shows at once in the fonts of the system; the web fonts never hold it up.

| Role | Size, weight | Use |
|---|---|---|
| `lead` | 40 px (36 upright tablet, 30 phone), 700 serif | The question that comes first today |
| `second` | 24 px (22 phone), 700 serif | The questions of the second rank |
| `headline-l` | 30 px (26), 700 serif | The title of an open page, the question on a card |
| `headline-s` | 24 px, 700 serif | The title of a sheet or dialog |
| `title-l`, `-m`, `-s` | 22, 20, 18 px, 700 serif | Questions and titles in lists |
| `name`, `part` | 20 and 17 px, 700 sans | The name of a page, of a part of it |
| `body-l`, `body-m` | 18 and 16 px, 400 sans | Text |
| `label-l` | 17 px, 400 sans | Controls |
| `label-m`, `label-s` | 16 px, 400 and 700 sans | Notes in the margin, facts, states |

**The size of a question on Today is its rank in the schedule and nothing else:** a check that is due, then what was not understood or is practised, then new cards (`js/plan.js`). There are three sizes because there are three ranks.

Line height: headlines 1.25 in English and 1.4 in Chinese, text 1.5 and 1.65. No added letter spacing. Figures have equal width where they stand in lists. A Chinese word, a term of the student's glossary included, is never broken between two lines of a headline. **No text of the app is smaller than 16 px**; the toolbar and the test panel of the prototype are 14. The reading text is the one exception, because the student sets it (12 to 28 px). Chinese is never slanted.

## Controls

A control is a word, and its touch area is at least 48 px high. An icon stands only where it adds something: the search field, the caution phrases, a note, right and wrong in a practice question, the arrow of Back and the cross of Close. Icons are drawn in `index.html`, so none depends on a font.

| State | Drawing |
|---|---|
| At rest | The main action is filled green, one on a page. Others are underlined words, the second one in bold |
| Pointed at | The line appears or gets heavier. Only for a mouse or pen, never after a tap |
| Pressed | The line is 3 px and green at once, and lets go in 120 ms |
| Focus from the keyboard | A 3 px green frame, 3 px outside |
| Chosen | Bold, with the 3 px green line. The room for the bold word is kept free, so nothing beside it moves |
| Not possible now | The word stays in ink and has a dashed line; the reason stands beside it or comes when it is tapped |
| Working | An ellipsis behind the word, after 300 ms, in the free space of the button: the word does not move |

- **A choice on a phone** that has many answers is one underlined word that opens the others (Library: course, state). It has the green line only when it is not "all".
- **Deleting has no question before it.** A notice at the foot of the page says what went and offers Undo, until the page is left. Only what cannot be taken back asks first: resetting the sample, giving up a form.
- **A sheet** is paper with an edge. One that opens from a control outside of it comes from the foot of the screen. A menu opens from its word.
- A link in the student's own text is an underlined word. One that leads nowhere is dashed and says why (not found, choose one).
- **Like and Save** are words that never change; the line and the weight show that they are on.
- **External link:** a button that names the action, with the host and "new tab" in words beside it.
- **A cover** is the article's own openly licensed picture, with its credit, or the opening words of its title.

**Activity squares** are the only painted squares of the app: the green in five steps, none, 1, 2, 3 to 4, 5 or more (`css/project-work.css`). The number stands in the square, always 4.5:1 or more.

**Task states** are words in bold, without a glyph: the five glyphs belong to the learning states.

---

## (a) Reading page

**Pages.** Four fixed presets, plus Auto, which follows the light or dark setting. The bars and the side pane around the text take the colours of the page. The card page is a reading page too.

| Page | Paper | Ink | Edge of a control | Green | Yellow | Green | Blue | Pink |
|---|---|---|---|---|---|---|---|---|
| Light | #f9fbf9 | #15201a | #66706a | #0b5239 | #FFF07A | #86C98A | #CCE4FA | #F09ABB |
| Sepia | #F4ECD8 | #5B4636 | #806B57 | #0b5239 | #F6E08E | #AEC593 | #D5E1EA | #E3AFBA |
| Green | #D3EBCF | #1F2E22 | #55705A | #0b5239 | #F1E58E | #A9D9A4 | #B9D7E8 | #EFC6CF |
| Dark | #111513 | #dfe5e0 | #8b958e | #86c9a6 | #6A5E22 | #1B4026 | #335A80 | #4E2240 |

The last four columns are the highlighters. Contrast:

| Pair | Needs | Light | Sepia | Green | Dark |
|---|---|---|---|---|---|
| Text | 4.5 | 16.11 | 7.51 | 11.24 | 14.40 |
| Edge of a control | 3 | 4.94 | 4.29 | 4.30 | 5.95 |
| Green on the page | 4.5 | 8.86 | 7.82 | 7.26 | 9.57 |
| Error text | 4.5 | 7.15 | 6.31 | 5.86 | 9.45 |
| Caution text | 4.5 | 7.19 | 6.35 | 5.90 | 9.57 |
| Text of the selected paragraph | 4.5 | 14.34 | 6.87 | 10.14 | 12.73 |
| Text on yellow | 4.5 | 14.36 | 6.73 | 11.10 | 5.07 |
| Text on green | 4.5 | 8.56 | 4.72 | 8.93 | 9.08 |
| Text on blue | 4.5 | 12.80 | 6.65 | 9.47 | 5.63 |
| Text on pink | 4.5 | 8.01 | 4.68 | 9.27 | 10.09 |

**Text.**

| Setting | Latin | Chinese |
|---|---|---|
| Font, the student's choice | Literata by default; Merriweather, Noto Serif, Noto Sans, Atkinson Hyperlegible | Noto Sans SC by default; Noto Serif SC, LXGW WenKai |
| Size, the student's choice | 17 px, from 12 to 28 | The same size as the original |
| Line height | 1.5 | 1.7 |
| Alignment | Left, never justified | Justified between characters, first line indented by 2 characters |
| Width of the text | 32 × the size, about 66 characters; Narrow 27 (56), Wide 36 (74). Side by side each column may be a tenth wider, up to 36 | The same column: 32 characters |
| Passage heading | 1.18 × the size, weight 700 | |
| Space between paragraphs | 1.1 × the size | |

- LXGW WenKai is offered, but the prototype does not load it. The list says so and shows KaiTi instead.
- **The margin** (from 700 px of width): the number of the page, the AI label of a translation and the student's own marks stand beside their paragraph: the Confused glyph with its words, a note with up to four lines of it. A paragraph grows with its notes. On a phone the number and the label stand above the text, and the marks are icons, 20 px, in front of it. Side by side keeps the margin while both columns still have 20 times the text size.
- **Translation:** under its paragraph on phones and tablets held upright; beside it on wide windows while each column keeps at least 20 characters of Chinese.
- **Selected paragraph,** side by side: ink at 6% behind the original and its translation.
- **The passage to read after a miss:** the green line of "here you are" at its side, 14 px outside the text, which stays where it was. It is still and stays while the question is open. Never a highlighter: those are the student's. Screen readers hear "The passage for your question: …" / "这段就是要看的原文：…".
- **Locked term:** dotted underline, 4 px below the baseline.
- **Highlighters:** the text keeps the page's ink. Each colour has the student's own name for it ("Exam", "Definition"), shown in the menu and the notes and read by a screen reader.
- **Marked answer** on the card page: a sentence that covers a key point gets the yellow highlighter, and a screen reader hears which point. A sentence that the source contradicts gets a wavy underline, and the source's own sentence is quoted on request. No red and no green: the marks say where, the words say what. From 700 px of width the point stands beside its sentence in the margin. A sentence that the source contradicts comes first on the page, before the way back to the source. The student's answer is never set smaller than 18 px.

---

## (b) AI label and "Edited by you"

- **The label** is a bold underlined word that begins with "AI" and names the job: AI translation, AI hint, AI check, AI-proposed card … It stands in the margin beside what the model wrote, or on the line above it. There is no box, no fill and no "AI colour". It is a button; its touch area is 48 px high.
- **"Edited by you"** (你已修改) is a plain word in the same place. Where the student's version replaced the model's, "Show AI original" follows and switches to "Show your version".
- **A whole page of output** has the label once. Only exceptions are marked on their own paragraph.
- **The details** open above whatever is open: model; task, one sentence that names what was asked of which passage; date; the number of locked terms applied; "Passages sent" with their rows.
- **Caution.** A warning triangle and one of exactly three phrases in the `caution` colour: "Read from image, verify", "Lower confidence", "No evidence found".
- **What the student wrote has no marker.** That is the default.

Screen readers hear "AI translation. Show details". The origin is never shown by colour alone.

---

## (c) Mastery glyphs

One ring that fills as the card is learnt. Drawn on a 24-unit grid with a 2-unit stroke.

| State | Label | Drawing (24-unit grid, colour of the text) | Fill |
|---|---|---|---|
| New | New (未开始) | Dashed ring: circle r 9, stroke 2, dashes 4.2 / 2.869, phase 2.1 | none, dashed |
| Confused | Confused (没看懂) | Ring r 9, stroke 2; question mark `M9.6 9.7C9.6 8.4 10.7 7.4 12 7.4S14.4 8.3 14.4 9.6C14.4 10.8 13.5 11.3 12.8 11.7 12.2 12.1 12 12.6 12 13.4`, stroke 1.8, round caps; dot r 1.1 at (12, 16.5) | none |
| Practising | Practising (练习中) | `M12 2A10 10 0 1 1 12 22 10 10 0 1 1 12 2ZM4 12A8 8 0 0 1 20 12Z`, even-odd | half, from below |
| Explained | Explained (能讲清) | Disc r 10 with a check cut out: `M7.4 12.4 10.5 15.4 16.6 9.3`, stroke 2, round caps and joins | full |
| Retained | Retained (已掌握) | Disc r 10 with a double check cut out: `M5.4 12.6 8.3 15.5 13.9 9.9 M12 14.8 12.7 15.5 18.3 9.9`, stroke 2 | full, second check |

- The glyphs have not changed with the look.
- **Sizes:** 20 px beside a label; 24 px at the start of a marked paragraph and in the list of states to choose from.
- **Where:** In the margin beside the question, or in the line above or below it where there is no margin. The reason for the state is in "About this card".
- **Colour:** the colour of the text around it, the same for every state. Never red: a low state is not an error.
- The label is always there, so the shape is not the only signal. Screen readers read the label and skip the glyph.

**Flags** are facts beside the state, never states and never a change to the glyph. They are words in the line of facts, without icons, in this order: Check due (待自测), Source changed (资料有更新), Set by you (你已手动设定). Library lists them.

**When a state changes,** the green line is drawn under it (the stroke).

---

## (d) Source number

One style in answers, hints, cards and drafts. It stands only for a passage that was really used, and always opens that passage.

- A bold figure on a line, as a note's number in a book. It does not change the line spacing. The touch area is about 48 × 48 px; where two numbers touch, the border between their areas lies in the middle.
- **List of sources:** the same number, the place ("Chapter 5: Elasticity, p. 112") and the first nine words of the passage. The whole row is the control. The numbers match those in the text. After a miss the passages of the missed points come first. The result page, the list and the panel beside the source use the same numbers. These rows name the page and the paragraph instead of the first words.
- In the reader the chip goes to the passage. On the card page it opens the passage in a sheet or dialog, so the student's answer stays where it is.

| State | Look |
|---|---|
| Can be opened | Figure on a line in `outline` |
| Pointed at | The line in ink, 2 px |
| Pressed | The line green, 3 px |
| Open now, beside the source | 3 px green; in the list the row has the green line at its side |
| Passage or source removed | Dashed line. Can take focus, cannot be opened |

Screen readers hear "Source 1: Chapter 5: Elasticity, p. 112" / "出处 1：Chapter 5: Elasticity，第 112 页", with ", unavailable" / "，已不可用" when it is gone.

---

## (e) Opening a source

- The page goes to the passage at once and places its top about a third of the way down, or 16 px from the top when a sheet covers the lower half. A passage too long to fit from there starts higher, until all of it shows.
- The green line is drawn under the passage, over its full width, and stays until the next change on the page.
- Screen readers hear "Opened source 2: Chapter 5: Elasticity, p. 112" (已打开出处 2：…).
- After a miss the passage has the standing mark of (a) instead. On phones the question lies in a sheet with two heights, and the passage is placed above it.

---

## (f) App icon

The Practising glyph: the ring with its lower half filled. Every card passes through practising, and the shape stays clear at launcher sizes and in one colour.

- Adaptive icon on a 108 dp canvas. The glyph is the 24-unit drawing × 2.3, centred: 46 dp across, inside the 66 dp safe zone. A monochrome layer has the same path.
- **Open:** the files in `docs/assets/icon/` and the Android resources still have the teal of the earlier look (#CAE9E9 and #1C4E50). Green on paper (#0B5239 on #FFFFFF, 9.21:1), or the reverse, would match this sheet. Nobody has decided this yet, and no file has it.

---

## The graph

- Source: square, 22 px. Card: ring in the course colour around the mastery glyph, 30 px. Term: diamond, 30 px. Note: triangle, 30 px wide. All with a 1.5 px edge in ink. They shrink to half when zoomed far out; labels stay 16 px.
- Link: 2.5 px in ink. Citation: 1 px in `outline`. Lines of the chosen item are green.
- Chosen: a 4 px green ring and a bold label. Keyboard focus: the usual 3 px green outline.
- A label is drawn where it covers no point and no other label. The point with focus or under the mouse shows its whole name, over everything else.
- The picture stands still: it is worked out before it is drawn, and only the finger moves anything.
- The choices above the picture are also its key: each type has its shape beside its word, each course its colour beside its name.

---

## The four motions

Nothing else moves. Times and curves are in `prototype/css/motion.css`; `prototype/js/motion.js` plays the second and the third.

| Motion | What happens | Time | Curve |
|---|---|---|---|
| **Answer** (回应) | A control changes the moment it is pressed and takes a little time to let go | 120 ms | linear |
| **Unfold** (展开) | A page, pane, sheet or menu opens out of the control that was used. Its text stands still; the edge of the paper moves | 300 ms | (.23, 1, .32, 1) |
| the same, back | It goes back into its place, also from the middle of opening | 200 ms | (.23, 1, .32, 1) |
| **Shift** (移位) | An item that changes place travels along its column, and back again on Undo | 320 ms | (.3, 0, .1, 1) |
| **Stroke** (落笔) | A green line is drawn under what has just changed | 360 ms | (.23, 1, .32, 1) |

- The next card, a tab, a choice and anything done from the keyboard appear without motion. Nothing moves while the student reads, and nothing bounces.
- A motion never blocks a tap: it goes to what is under the finger.
- A switch between light and dark, or of the language, is no motion: all colours change at once.
- **Reduced motion:** a new page or sheet fades in on paper of its own in 120 ms. No unfolding, no travel, no drawing, and never two pages through each other. What leaves is gone at once.

---

## Do not

- No cards, fills (the activity squares apart), rounded corners, shadows, pills or floating buttons. No gradients, glass, blur or textures.
- No line without one of the six meanings, and no bar for progress.
- No second accent colour (the course colours of the graph apart), and no green for decoration.
- No streak, ranking or points.
- No sparkle, wand, robot or brain; no mascot, greeting or decorative illustration.
- No colour as the only signal, and no red for a learning state.
- No grey text, and none of the app under 16 px.
- No AI output without its label, and no such label on anything else.
- No word of the idea on screen: "margin" and "annotation" are for us, not for the student.
- No duration, curve or colour written outside the files named at the top.

---

## Android

The Compose app has not been changed to this look. Until it is, its colours (`Color.kt`), shapes, navigation, icons and motion follow the earlier sheet.

What holds for both already: the glyph drawings in (c), the wording, the order of the flags, the content of the AI details, and the 14 sp floor.

**Interface type.** `ui/theme/Type.kt` sets the Material roles one step larger from titles down, with no added tracking and nothing under 14 sp. The serif headlines and the sizes above are not there yet.

Notes for the Compose build that do not depend on the look:
- **Justified Chinese.** Compose's `TextAlign.Justify` stretches only spaces. Chinese needs an `AndroidView` with a `TextView` and `LineBreaker.JUSTIFICATION_MODE_INTER_CHARACTER` on API 35 and later; below that, ragged text is acceptable in v1 (plan, section 5). The indent is `TextIndent(firstLine = 2.em)`.
- **Dotted and wavy underlines** have no `TextDecoration`. Draw them in `drawBehind` from the `TextLayoutResult`.
- **Glyphs.** The check is cut out with `BlendMode.Clear`, which needs an offscreen layer (`MasteryGlyph.kt`).
- **Source chips in running text.** Use `LinkAnnotation.Clickable` over the number and draw the square behind it from `getBoundingBox`. `InlineTextContent` is not accessible by default. Give a missed tap near a chip to the nearest one.
- **Screen readers.** A paragraph is one node. Chinese text carries its locale, so TalkBack changes voice. After a source opens, accessibility focus should move to the passage; the prototype only announces it.
- **Forced dark.** Set `android:forceDarkAllowed="false"`, and test Sepia and Green under the dark modes of Chinese phones (AE-11).
- **Font scale** applies on top of every size here.
- **Fonts.** The four families are open (SIL Open Font License). The Chinese ones are large, so a build needs a subset or a download (plan, section 7).
