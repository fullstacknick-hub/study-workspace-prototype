# Learning app aesthetic plan

> **Replaced in part on 22 December 2026.** The owner chose the Swiss tile grid (瑞士拼格) over the colour e-ink shelf that this document describes. The look that counts is in `docs/SIGNATURE_SHEET.md`. The evidence, the rules for reading Chinese and English and the tests below still hold; the parts about paper, colour, components and motion are a record.

Dec 16, 2026 · @fazzi · **Amended on 19 December 2026.** This is no longer a verbatim copy of the brief. The owner chose a new visual direction that day, and the parts about look, colour, type, components and motion were rewritten to it. On 22 December 2026 that direction became the annotated page, and later that day the owner's new brief replaced it with the colour e-ink shelf; those parts were changed each time. The first version is in git at commit `2b2816b`.

The app looks like a colour e-ink reader: cool white paper, dark ink, and every source a book with a cover in the colour of its course. The colours are flat print colours, low in saturation, and they never glow. The hue says which course; how it is laid on says whether a thing is a source, a card, a term or a note. The reading page stays the student's own: they choose its paper, font and size. The exact values are in `docs/SIGNATURE_SHEET.md`; this document says what the look is and why.

The web prototype has this look. The Android code still has the earlier Material 3 look.

## The direction and how it was chosen

The first plan used Android's standard Material 3 components with the device's own colours, and was going to let students choose between two variants of it. Two findings worked against that. The research report on the look (`docs/research/01-aesthetic-currency.md`) found that stock components and device colours are what every careful Android app looks like, so nothing told this app apart. And the two variants were the same components with more or less emphasis.

On 19 December 2026 three directions were built as clickable samples of Today and Library, with the same content (`prototype/directions/`):

| Direction | Skeleton | Strength | Cost |
|---|---|---|---|
| **One, Broadsheet (版面)** | Newspaper columns, rules and white space, no cards | Long reading and long headlines | Serious in tone; a graph or a heat map will need colours of its own |
| Two, Index (索引柜) | Library catalogue, dense aligned rows, one colour for each course | Much material, frequent lookup | Cold and tool-like; runs out of colours after about five courses |
| Three, Lecture (大字讲义) | Very large type on blocks of colour | The next step is clear at a glance | Tiring over a long day, and takes a lot of room |

**The owner chose direction one.** It suits what this app is made of: long questions as headlines, passages to read, and a student's own writing. It also lets structure do the work that colour and boxes do elsewhere.

**What changed on 22 December 2026.** In use it had too many lines: 13 to 30 on one screen of Library, about 74 on the activity page. And large serif headlines with hairlines and columns had become a common default of generated design, so pushing it further would have made the app look less like itself. Paper, ink, green and the ranks of size stayed. The newspaper went, and the margin of a textbook came, because it grows out of the principles of this app: a source that can be opened, a state with its reason, and always clear who wrote what. Whether something belongs in the look is asked with three questions: Could another app have it unchanged? What information is lost without it? Does it grow out of what this app is about?

**What changed again later that day.** The owner looked at the annotated page and wrote a new brief. On one paper, with few lines and no fills, the parts of a page could not be told apart at a glance, courses looked the same, and sources did not look like things to pick up. In the new look the ground of a block shows where a component begins and ends, and colour carries one fact that students sort by: the course. What stayed: ranks of size on Today, two voices, no bars, no shadows, one main button, the four motions. The cost named in the table above, running out of colours after about five courses, is met with six colours that repeat and with the name of the course always near.

The brief asked for warm paper. Seen on the screen, the owner found the yellow ugly, so the paper is a cool white and the dark theme black and grey. The page Sepia stays as a choice for reading.

## Evidence behind each decision

| Decision | Basis |
|---|---|
| Low saturation, and colour for one purpose only | Preferred colourfulness and complexity vary strongly between groups, and more education goes with preferring less of both (Reinecke and Gajos, 2014; 2.4 million ratings) |
| Effort goes to grid, spacing and alignment before colour | Layout structure affected perceived simplicity, variety and craftsmanship; colour mainly affected perceived colourfulness (Seckler, Opwis and Tuch, 2015) |
| The reading font is the reader's choice, helped by a comparison | Readers were 35% faster in their best font than in their worst, with comprehension unchanged, and the best font differed by person (Wallace et al., 2022; 352 participants, 16 fonts) |
| One main action on a page, and it is the only button in ink | Users find the main control faster when it stands out. The figure in the first plan (33% faster) comes from Google's test of its own Material 3 Expressive, so it supports the principle and not this look |
| The look is checked with students by a questionnaire | VisAWI measures four facets: simplicity, diversity, colourfulness, craftsmanship (Moshagen and Thielsch, 2010) |

No study shows that this look helps students learn. It is a design decision, and the student test checks whether people can use it and like it.

### Apps to study

| App | Study it for |
|---|---|
| Read You | Native Android reading and settings screens in Kotlin and Compose. GPL-licensed: study, do not copy code. |
| Readest | Reader settings and its bundled multilingual font list |
| KOReader | The full range of reading controls |
| Saber | Stylus conventions on tablets, including dark mode for handwritten pages |

## Layout

Blocks of paper make the structure. A block is the extent of one component, and its ground is its only edge.

- **One lead.** The first card is the largest question of Today, in the first block, with the one main button of the page. The rest follow in the size of their rank in the schedule.
- **The shelf.** Library shows sources as covers in a grid, at least six on a phone.
- **No lines.** Blocks are parted by paper, at least 12 px. A title and its state and numbers are in the same block. Progress is a number, not a bar.
- **No empty side.** Beside a list with nothing chosen stands the next thing to do.
- **Spacing** is a multiple of 4.
- **One left edge** on every screen, shared by titles, text and lists.

### Width classes

| Width | Typical device | Columns | Page margin |
|---|---|---|---|
| Under 600 | Phone | One. Results open in a sheet from the bottom | 20 |
| 600 to 839 | Tablet held upright | One. Results open in a sheet | 32 |
| 840 and over | Tablet on its side, desktop window | Two: what is opened stands beside its list. Results stand beside the text | 32 |

The window decides, not the device.

### Reading column

- Latin text has 66 characters in a line by default, at most 75. Chinese has at most about 40 characters. Phones have no minimum.
- Original and translation stand side by side only while each column keeps at least 20 characters of Chinese. Otherwise the translation stands under its paragraph.
- Aligned paragraphs start on the same line. The shorter one is followed by empty space and is never stretched.
- Latin text is left-aligned and never justified. Chinese text is justified, and the first line of a paragraph is indented by two characters.
- AI output and related material stand beside the text on wide windows and in a sheet on narrow ones, never over the passage they speak about.

**Touch.** Controls take a touch at least 48 high. A source number inside running text is smaller to the eye, but its touch area is nearly as large, and every source also has a full row in the list under the text.

## Typography

Two voices: the serif is for what is read or answered, the sans is the app speaking.

| | Latin | Chinese |
|---|---|---|
| Headlines | Source Serif 4 | Noto Serif SC |
| Text and interface | Source Sans 3 | Noto Sans SC |

- The size of a headline shows its rank. On Today there are three sizes, one for each rank of the schedule, and no other reason for a size.
- No text of the app is smaller than 16. Text has two inks: one for what is read and used, one for dates, pages and counts.
- Emphasis is weight. Chinese is never slanted, and no label is set in capitals.

### Reading fonts offered

The reading page has its own fonts, and the student picks them.

| Script | Options | Default |
|---|---|---|
| Latin | Literata, Merriweather, Noto Serif, Noto Sans, Atkinson Hyperlegible | Literata |
| Chinese | Noto Serif SC, Noto Sans SC, LXGW WenKai | Noto Sans SC |
| Other scripts | The Noto family for that script | Noto Sans |
| Formulas and data | Roboto Mono | Roboto Mono |

All are published under open font licences; confirm each licence file before bundling.

### Reading text settings

| Setting | Default | Range |
|---|---|---|
| Size | 17 | 12 to 28 |
| Line height, Latin | 1.5 | 1.2 to 2.0 |
| Line height, Chinese, Japanese, Korean | 1.7 | 1.5 to 2.0 |
| Space between paragraphs | 1.1 of the text size | 0.5 to 2.0 |
| Width of the text | Medium | Narrow, medium, wide |

- The prototype lets the student set the size, both fonts and the width. The line heights and the paragraph space are fixed at their defaults there.
- The reading size may go under 14, because the student sets it.
- On Android all sizes scale with the device's text size.

**Compare two fonts.** A comparison in settings shows short passages in two fonts and times them. It suggests a change only when one font is clearly faster and no less well understood. The student can keep their own choice.

## Colour

Paper, ink and the colours of the courses. No information depends on colour alone.

- **A hue means a course.** Indigo, brick, olive, mustard, mauve and teal, in the order the courses are made, each with a pale form mixed with the paper.
- **The main action and what is chosen are ink.** No accent colour competes with the courses.
- **Light and dark** are the same relation of paper, block and ink, reversed. The course colours stay as they are, as print does.
- **No colours from the wallpaper.** The first plan took the frame's colours from the device. That is gone, because the palette is now part of the identity.
- **Red** is for errors and a deletion that cannot be undone, **amber** for "please check", both always with words. A low mastery state is not an error: the five states are steps of green, with a shape and a label.

### Reading pages

| Page | Paper | Ink | Use |
|---|---|---|---|
| Light | #F6F8FA | #1B1F24 | Default by day |
| Sepia | #E9D8B4 | #43321F | Long sessions |
| Green | #D5DFC8 | #222B1F | Comfort |
| Dark | #151617 | #E6E8EA | Default when the app is dark |

**Highlighters.** Four fixed colours (yellow, green, blue, pink), each with a version for every page, so highlighted text stays readable. The student can name what each colour means.

### Rules

- Text has a contrast of at least 4.5 to 1 against its background on every page. Marks and the edges of controls have at least 3 to 1.
- Every state also has a shape and a label.
- Charts, when they come, use colours that stay apart for common forms of colour blindness, with a label on each series. The colours of the courses may stand in them only for courses.

## Markers for meaning

Markers look and behave the same wherever they appear.

### Origin of content

| Origin | Marker |
|---|---|
| Written by the student | No marker; this is the plain default |
| Generated by AI | A bold underlined word beside it or on the line above: "AI" and the job it did. It opens the model, task, date and passages sent |
| AI output corrected by the student | The same, with "Edited by you" beside it; the original stays viewable |

The AI label is words, not a sparkle or a robot.

### Mastery state

| State | Glyph | Label |
|---|---|---|
| New | Dashed ring | New |
| Confused | Question mark in a ring | Confused |
| Practising | Ring with its lower half filled | Practising |
| Explained | Disc with a check | Explained |
| Retained | Disc with a double check | Retained |

**Source link.** One style of number on a small square, used in answers, hints, cards and drafts. It opens the source at the passage and draws a line of ink under it.

**Caution labels.** A small warning triangle with a short phrase, for three cases only: "Read from image, verify", "Lower confidence", and "No evidence found".

**Placement.** The AI marker and a claim's status stand at the start of what they describe. A card's state stands in its block, in the line of facts.

## Components

The prototype draws its own few controls from the tokens, because the standard ones bring rounded shapes and shadows with them.

| Need | Phone | Tablet on its side |
|---|---|---|
| Main navigation: Today, Library, Projects | Three words at the bottom | Three words on the first line of the page |
| Add, Settings | Words on the first line of the page | The same |
| List to item | A new page | The item beside its list |
| Actions on selected text | A bar of words at the selection | The same |
| Results of such an action | Sheet from the bottom | Beside the text |
| Help | One level at a time in a sheet; in the reader, a numbered list | A dialog; in the reader, beside the text |
| A choice of a few | Blocks with a word, the chosen one in ink; many answers fold into one that opens them | Blocks with a word, the chosen one in ink |
| Reading settings | Sheet | Beside the text |

A tablet held upright has the first line of the tablet and the sheets of the phone.

**Emphasis.** One button in ink on a page: Start review on Today, Submit on a card, Run claim check in a draft. Any other action is a block of paper with a word, the second one in bold.

**On Android** these have to be built in Compose or set on standard components without their shapes and colours. The first plan's promise that the build needs no custom widgets no longer holds.

## Motion, icons and imagery

### Motion

Four motions, and nothing else moves:

1. **Answer.** A control changes the moment it is pressed, and takes a little time to let go.
2. **Unfold.** What is opened comes out of the control that was used, and goes back the same way.
3. **Shift.** An item that changes place travels along its column, and back on Undo.
4. **Stroke.** A line of ink is drawn under what has just changed.

- Opening a source goes to the passage and draws the line under it.
- The next card, a tab, a choice and anything done from the keyboard appear without motion.
- Nothing moves on the reading page while the student is reading. Model output appears beside the text or in a sheet, not over the passage.
- With the device's "remove animations" setting there is no movement, only short fades.

**Icons.** A control is a word. Icons stand only where they add something. They are drawn in the page, like the mastery glyphs, so none depends on a font.

### Imagery

- No mascot, no decorative illustration, no gradients, no background patterns.
- Empty screens show one sentence and one button for the first action.
- The student's own content (page thumbnails, photos, handwriting, charts) is the only imagery in the app.

## Testing the look

The comparison of two variants is dropped: the owner has chosen the direction. The student test now checks that one version.

- Five to eight students from the target discipline, one at a time.
- Each does four short tasks, always in the same order: show the translation of a paragraph and mark a passage as confusing and ask for a hint, twice, on different passages.
- Then they fill in the short VisAWI questionnaire and a difficulty rating, and say what they would change and whether anything looks made by an AI tool.
- The moderator notes issues with a severity.

**What the result is for.** Severe issues and failed tasks become fixes. A mean VisAWI score above 4.5 on the seven-point scale suggests the look is received well, but with five to eight people the number is rough.

## Next steps

- [x] Build and compare visual directions, and choose one (19 December 2026).
- [x] Put the chosen look into the web prototype.
- [ ] Confirm the language pair, which fixes the reading font list.
- [ ] Recruit students and run the test.
- [x] Replace it with the colour e-ink shelf, from the owner's brief (22 December 2026).
- [ ] Bring the look to the Android app.
- [ ] Choose the colours of the app icon, which are still those of the earlier look.
