# Signature sheet

Date: 19 December 2026. The look is **Broadsheet** (版面), chosen by the owner that day from three samples in `prototype/directions/`.
Visual version: `prototype/signature.html`. It draws every element below with the app's own CSS, in light and dark, on the four reading pages and in both languages, and computes the contrast live.

This sheet fixes the colours, type, marks and motions of the app. The values live in four files: `prototype/css/tokens.css` (colour, type, space), `reading.css` (the reading page), `components.css` (controls and marks) and `motion.css` (time and curve). The steps of the activity squares are the one exception, in `project-work.css`. If this sheet and the code disagree, one of them is wrong: correct it, do not work around it.

**The Android code still has the earlier look:** Material 3 components, a teal scheme, rounded shapes, a navigation rail. It follows the previous version of this sheet, which is in git at commit `2b2816b`. What already holds for both is listed under "Android" at the end.

How to read it:
- Sizes are CSS px in the prototype, which equal dp on Android; text sizes equal sp.
- Contrast ratios are WCAG 2.x. Text needs 4.5:1. Marks and the edges of controls need 3:1.
- Chinese wording is in `docs/MICROCOPY.md`, which owns it.

---

## The look

A newspaper page. The parts of a page are separated by rules and white space, not by boxes. One headline leads and the rest stand in a column beside or below it. There are no cards, fills, rounded corners or shadows.

### Colour

The role names are the ones the code already used. Their values are paper, ink and one green.

| Role | Light | Dark | Use |
|---|---|---|---|
| `surface` | #FFFFFF | #121413 | Paper: every page, sheet, dialog and menu |
| `on-surface` | #151716 | #E4E7E3 | Ink: all text, heavy rules, the edges of bars |
| `outline` | #6A716C | #8B938D | The edge of a control, a source chip, the AI box |
| `outline-variant` | #BFC4C0 | #424844 | Hairlines between columns and items |
| `primary` | #0B5239 | #86C9A6 | The green |
| `primary-press` | #083D2A | #A3D8BC | The main button while it is pressed |
| `on-primary` | #FFFFFF | #0D1C14 | Text on the green |
| `error` | #A3241B | #F2A79C | Errors, always in words too, and the button that confirms a loss (Reset) |
| `caution` | #7A4A00 | #E2B45C | The three caution phrases |
| `scrim` | black 40% | black 60% | Behind a dialog or a sheet that asks for a decision |

**The green marks three things only:** the current section or choice, the main action of a page, and progress or a change of state. The keyboard focus ring is green too. It is never decoration.

**Course colours.** Only in the graph, only as a fill with an edge in ink, always beside the name of the course. Light: #1c5ca3, #f0b51f, #1c7650. Dark: #86bbf2, #f3c552, #74cba0. They are `--course-1` to `--course-3` in `css/graph.css`, given to the courses in their order. A fourth course has no colour: paper with an ink edge.

Contrast against the paper, computed from the CSS:

| Pair | Needs | Light | Dark |
|---|---|---|---|
| Text | 4.5 | 18.01 | 14.83 |
| Edge of a control | 3 | 5.01 | 5.86 |
| Green: rules, focus ring, chosen words | 4.5 | 9.21 | 9.62 |
| Text on the main button | 4.5 | 9.21 | 9.15 |
| The same, pressed | 4.5 | 12.27 | 10.98 |
| Error text | 4.5 | 7.43 | 9.50 |
| Caution text | 4.5 | 7.48 | 9.62 |
| Hairline (decorative) | none | 1.77 | 1.98 |

**There is no grey for text.** The role for supporting text (`on-surface-variant`) is gone. What a student needs to know is in ink, at 16 px or more; a fact that only some need stands on the detail page; anything else is left out. The decision for every former grey text is in `docs/stages/stage-1.md`. `node prototype/js/test.js` fails when the CSS gives text a colour that is not ink or one of the colours with a meaning.

A control that cannot be used yet keeps its word in ink. It has no fill, and its edge is dashed, like the edge of a source that is gone. A row that leads to something the app does not have, such as password recovery, keeps its words and ends in a dashed box, "Not available" (不可用). It can be chosen and then tells why.

### Rules

| Rule | Weight | Meaning |
|---|---|---|
| Heavy | 4 px, ink | Starts a part of the page, a sheet or a dialog. In green it marks the open row of a list and the chosen tab |
| Mark | 3 px, green | Under the chosen word of a choice, and under what has just changed |
| Hairline | 1 px | Between items and columns (`outline-variant`), or the edge of a bar (ink) |

The masthead has a system of its own: a heavy rule, a gap of 3 px, a hairline. Under the current section both turn into one green block, 8 px high. On phones the sections are a bar at the bottom, where the mark is 5 px high at its top edge.

### Type

Headlines are set in a serif, everything else in a sans: Source Serif 4 and Source Sans 3 for Latin text, Noto Serif SC and Noto Sans SC for Chinese. The step from a list headline (20 px) to the lead headline (38 px) is the main sign of rank.

| Role | Size, weight | Use |
|---|---|---|
| `display-l` | 64 px (60 medium, 46 phone), 900 serif | The name of a page in the masthead |
| `display-m` | 38 px (36, 29), 900 serif | The lead headline on Today |
| `headline-l` | 32 px (27 phone), 900 serif | The title of an open page, the question on a card |
| `headline-s` | 24 px, 900 serif | The title of a sheet or dialog |
| `title-l`, `title-m`, `title-s` | 22, 20 and 18 px, 700 serif | Headings, headlines in a list, rows |
| `body-l` | 18 px, 400 sans | Text to read |
| `body-m` | 16 px, 400 sans | Other text |
| `label-l` | 17 px, 400 sans | Controls |
| `label-m`, `label-s` | 16 px, 400 and 700 sans | Facts, states, source numbers |

Line height: headlines 1.18 in English and 1.3 in Chinese, the name of a page 1.15 in both, body text 1.5 and 1.65, labels 1.4. No added letter spacing.

**No text is smaller than 14 px,** on the prototype, its toolbar, this sheet's page or Android. The app's own text is 16 px or more. The reading text is the one exception, because the student sets it (12 to 28 px). Emphasis is weight 700. Chinese is never slanted.

### Space, controls and icons

- Space is a step of 4 px. The page margin is 32 px, and 20 px on phones.
- A control is at least 48 px high; the filter words over Library's list are 44 px. The main button is 52 px, filled green, and there is one on a page. A second action has a 1 px outline. A quiet action is an underlined word.
- A control is a word. An icon (Material Symbols Sharp, one weight) stands only where it adds something: the search field, the three caution phrases, a note in the margin, right and wrong in a practice question, and the arrow and cross beside Back and Close.
- What is selected has a green rule and, in a row of words, weight 700. It never has a tinted box. The app has two tints, both of ink: the paragraph the student selected side by side with its translation (section (a)), and text selected with the finger or mouse (22%).
- A sheet or dialog is paper with a heavy rule on top. A sheet offers to expand, except a short one that asks or explains one thing: it shows all it has. A menu is paper with a hairline in ink. The scrim is plain.
- Keyboard focus: a 3 px green ring, 2 px outside the control, or just inside it in a menu and on the selection toolbar.
- A loss asks first (Reset the sample course, delete a note or a card, give up what was typed in a form): a dialog, and its button is filled in the `error` colour.
- A link in the student's own text is an underlined word in ink. A link that leads nowhere has a dashed underline and a small dashed box with the reason (not found, choose one).
- The list that opens at `[[` is paper with a heavy rule on top, beside the caret and above the keyboard. The marked name has a green rule at its side and an underline. It appears at once, without a motion.
- **Story** (an article on Today and in the list): headline in title-m, then facts: the source in bold on its own line; date, language and minutes; the reason on its own line. Tablets: three columns with hairline column rules, rows level. Phones: one section after the other, and only the first story of each has its cover (140 px wide) beside it. When an article is open beside the list, headlines only.
- **Cover:** the article's own openly licensed picture in a hairline frame, or the opening words of its title. Foreign press: the source between a mark rule and a hairline, the words centred in weight 900. Academic: the source over a hairline, the words in weight 400. Research news: sans words, the source at the foot under a mark rule.
- **External link:** a button that names the action, with the host and "new tab" in words beside it. No icon.
- **Like and Save:** words that never change; the green rule and the weight show that they are on.

**Activity squares.** The only painted squares of the app. One hue, the green, in five steps: none (paper with a hairline), 1, 2, 3 to 4, 5 or more. The steps are mixes of `--primary` and `--surface` (light 14, 42, 78, 100 %; dark 16, 36, 72, 100 %) in `css/project-work.css`. The number stands in the square, in ink on the first steps and in `--on-primary` on the last two, always 4.5:1 or more. A day is at least 24 px wide, so a phone shows two weeks and an upright tablet four. The chosen day stands on a green rule and its number is bold.

**Task states** are words in bold, without a glyph: the five glyphs belong to the learning states. What members typed keeps its line breaks, and a long word or link breaks at the edge.

---

## (a) Reading page

**Pages.** Four fixed presets, plus Auto, which follows the light or dark setting. The student chooses, so a dark app may show a sepia page. The bars and the side pane around the text take the colours of the page. The card page is a reading page too.

| Page | Paper | Ink | Edge of a control | Hairline | Green | Yellow | Green | Blue | Pink |
|---|---|---|---|---|---|---|---|---|---|
| Light | #FFFFFF | #151716 | #6A716C | #BFC4C0 | #0B5239 | #FFF07A | #86C98A | #CCE4FA | #F09ABB |
| Sepia | #F4ECD8 | #5B4636 | #806B57 | #CFC0A2 | #0B5239 | #F6E08E | #AEC593 | #D5E1EA | #E3AFBA |
| Green | #D3EBCF | #1F2E22 | #55705A | #A6C4A2 | #0B5239 | #F1E58E | #A9D9A4 | #B9D7E8 | #EFC6CF |
| Dark | #121413 | #E4E7E3 | #8B938D | #424844 | #86C9A6 | #6A5E22 | #1B4026 | #335A80 | #4E2240 |

Light and Dark are the paper and ink of the app. The last four columns are the highlighters. Contrast:

| Pair | Needs | Light | Sepia | Green | Dark |
|---|---|---|---|---|---|
| Text | 4.5 | 18.01 | 7.51 | 11.24 | 14.83 |
| Edge of a control | 3 | 5.01 | 4.29 | 4.30 | 5.86 |
| Green on the page | 4.5 | 9.21 | 7.82 | 7.26 | 9.62 |
| Error text | 4.5 | 7.43 | 6.31 | 5.86 | 9.50 |
| Caution text | 4.5 | 7.48 | 6.35 | 5.90 | 9.62 |
| Text of the selected paragraph | 4.5 | 15.95 | 6.87 | 10.14 | 13.00 |
| Text on yellow | 4.5 | 15.43 | 6.73 | 11.10 | 5.20 |
| Text on green | 4.5 | 9.21 | 4.72 | 8.93 | 9.31 |
| Text on blue | 4.5 | 13.76 | 6.65 | 9.47 | 5.78 |
| Text on pink | 4.5 | 8.61 | 4.68 | 9.27 | 10.35 |

The lowest value is pink on Sepia, 4.68:1.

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
- **Page divider** ("Page 112"): the label, then a hairline to the end of the column. 24 px above it, 12 px below.
- **Translation:** under its paragraph on phones and tablets held upright; beside it on wide windows while each column keeps at least 20 characters of Chinese.
- **Selected paragraph,** side by side: ink at 6% behind the original and its translation.
- **The passage to read after a miss:** ink at 6% behind it and a 3 px ink rule at its left, 12 px outside the text, which stays where it was. It is still and stays while the question is open. Never a highlighter: those are the student's. Screen readers hear "The passage for your question: …" / "这段就是要看的原文：…".
- **Locked term:** dotted underline, 4 px below the baseline.
- **Highlighters:** the text keeps the page's ink. Each colour has the student's own name for it ("Exam", "Definition"), shown in the menu and the notes and read by a screen reader.
- **Margin marks:** the Confused glyph or a note sign, 24 px, in ink, at the start of the paragraph.
- **Marked answer** on the card page: a sentence that covers a key point gets the yellow highlighter, and a screen reader hears which point. A sentence that the source contradicts gets a wavy underline, and the source's own sentence is quoted on request. No red and no green: the marks say where, the words say what. The student's answer is never set smaller than 18 px.

---

## (b) AI marker and "Edited by you"

**Where it stands.** Model output is a part of the page between two rules: an ink hairline above and a light one below. Its first line holds the role box. There is no fill, no border around the text and no "AI colour".

**The role box.** A rectangle with a 1 px `outline` edge, 30 px high, text in `label-m`. It always says "AI" and the job: AI translation, AI hint, AI pointer, AI one step, AI full explanation, AI answer, AI explanation, AI breakdown, AI check, AI question, AI-proposed card, AI-proposed entry, AI-read expression. It is a button; its touch area is 48 px high.

**"Edited by you"** (你已修改): the same box with a dashed edge, after the role box. It is not a button. Where the student's version replaced the model's, the underlined words "Show AI original" follow and switch to "Show your version".

**A whole page of output.** In the translation layer the role box appears once: in the head of the translated column, or on the first translated paragraph of a page when the translation stands below. Only exceptions are marked on their own paragraph ("Edited by you", "Lower confidence").

**The details.** The role box opens a dialog above whatever is open, so closing it returns there. In this order: model; task, one sentence that names what was asked of which passage; date; the number of locked glossary terms applied; "Passages sent" with the source rows of (d). Its actions are Regenerate and Close.

**Caution.** A warning triangle and one of exactly three phrases in the `caution` colour: "Read from image, verify", "Lower confidence", "No evidence found".

**What the student wrote has no marker.** That is the default.

Screen readers hear "AI translation. Show details". The origin is never shown by colour: it is the box and the words.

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
- **Where:** Today, Library, Progress and the card page show the glyph and its label under the headline. Today and the card page add the course. The reason for the state is in "About this card".
- **Colour:** the colour of the text around it, the same for every state. Never red: a low state is not an error.
- The label is always there, so the shape is not the only signal. Screen readers read the label and skip the glyph.

**Flags** are facts beside the state, never states and never a change to the glyph. They are words in the line of facts, without icons, in this order: Check due (待自测), Source changed (资料有更新), Set by you (你已手动设定). Library lists them.

**When a state changes,** a green rule is drawn under the label (the state motion). When the student chooses a state, the chosen row has the heavy green rule at its top edge.

---

## (d) Numbered source chip

One style in answers, hints, cards and drafts. A chip is shown only for a passage that was really used, and it always opens that passage.

- A square, 26 × 26 px, with a 1 px `outline` edge and the number in weight 700 with figures of equal width. Two digits make it wider. It does not change the line spacing.
- The touch area is about 44 × 46 px. Where two chips touch, the border between their areas lies in the middle. Every chip's passage also has a row of at least 48 px in the list of sources (WCAG 2.5.8, inline exception).
- **List of sources:** the same number, the place ("Chapter 5: Elasticity, p. 112") and the first nine words of the passage. The whole row is the control. The numbers match those in the text. After a miss the passages of the missed points come first. The result page, the list and the panel beside the source use the same numbers. These rows name the page and the paragraph instead of the first words.
- In the reader the chip goes to the passage. On the card page it opens the passage in a sheet or dialog, so the student's answer stays where it is.

| State | Look |
|---|---|
| Can be opened | As above |
| Pointed at or pressed | Edge and number in green |
| Keyboard focus | 3 px green ring, 2 px outside |
| Open now, beside the source | 3 px green rule under the number; in the list the row's words are bold |
| Passage or source removed | Dashed edge, number in ink. Can take focus, cannot be opened |

Screen readers hear "Source 1: Chapter 5: Elasticity, p. 112" / "出处 1：Chapter 5: Elasticity，第 112 页", with ", unavailable" / "，已不可用" when it is gone.

---

## (e) Opening a source

- The page goes to the passage at once and places its top about a third of the way down, or 16 px from the top when a sheet covers the lower half. A passage too long to fit from there starts higher, until all of it shows.
- A 3 px green rule is drawn under the passage, left to right, over its full width. This is the state motion.
- The rule stays until the next change on the page. It replaces the outline of the earlier look, which closed in around the passage and faded after about a second.
- With reduced motion the rule is simply there.
- Screen readers hear "Opened source 2: Chapter 5: Elasticity, p. 112" (已打开出处 2：…).
- The rule has at least 7.26:1 on every page.
- After a miss the passage has the standing mark of (a) instead of the green rule. On phones the question lies in a sheet with two heights, and the passage is placed above it.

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

## The three motions

Nothing else in the app moves. Everything else appears at once. All times and curves are in `prototype/css/motion.css`; `prototype/js/motion.js` plays them.

| Motion | What happens | Time | Curve |
|---|---|---|---|
| **Position** | An item that changes place travels along its column to the new place and stops | 320 ms | (.3, 0, .1, 1) |
| **Level**, in | A page, pane, sheet, dialog or menu unfolds out of the control that opened it. Its text stands still, as print does | 340 ms | (.3, 0, .1, 1) |
| **Level**, out | It folds back into that place | 240 ms | (.4, 0, .4, 1) |
| **State** | A rule is drawn under what changed, left to right | 280 ms | (.3, 0, .2, 1) |

The main button darkens in 90 ms while it is pressed. That is feedback, not a fourth motion.

- A motion never blocks a tap. A tap during an unfolding ends it and goes to what is under the finger.
- Nothing moves on a page while the student reads it.
- **Reduced motion:** no travel, no unfolding, no drawing. A level fades in or out in 120 ms. The rule under a change is simply there.

---

## Do not

- No filled cards, rounded corners, shadows, pills or floating buttons (the activity squares are the one exception to fills).
- No gradients, glass, blur, textures or background patterns.
- No second accent colour (the course colours of the graph apart), and no green for decoration. No colours from the wallpaper.
- No tinted box for what is selected.
- No sparkle, wand, robot or brain, on markers or on buttons that call a model.
- No mascot, avatar, persona name, greeting or decorative illustration.
- No colour as the only signal, and no red for a mastery state.
- No grey text, and no text under 14 px.
- No motion other than the three, and none while the student reads.
- No AI output without its marker, and no such marker on anything else.
- No duration, curve or colour written outside the four files named at the top, except the activity steps in `css/project-work.css` and the course colours in `css/graph.css`.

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
