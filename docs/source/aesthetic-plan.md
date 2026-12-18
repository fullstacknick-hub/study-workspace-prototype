# Learning app aesthetic plan

Dec 16, 2026 · @fazzi · (source document, copied verbatim from the brief)

The app uses Android's standard Material 3 Expressive components with the device's own colors for its frame, and a neutral, reader-adjustable surface for study content. Layout and typography carry the look; there is no invented brand palette.

## Evidence behind each decision

Five findings and four open-source apps set the direction; nothing here rests on a mood or a style label.

| Decision | Basis |
|---|---|
| Accent color comes from the user's device, with a restrained default | Preferred colorfulness and complexity vary strongly between groups, and more education goes with preferring less of both (Reinecke and Gajos, 2014; 2.4 million ratings) |
| Effort goes to grid, spacing and alignment before color | Layout structure affected perceived simplicity, variety and craftsmanship; color mainly affected perceived colorfulness (Seckler, Opwis and Tuch, 2015) |
| Reading font is the reader's choice, helped by a short test | Readers were 35% faster in their best font than their worst, with comprehension unchanged, and the best font differed by person (Wallace et al., 2022; 352 participants, 16 fonts) |
| Expressive styling is used for navigation and primary actions only | In Google's study of 48 participants, users fixated on the correct element 33% faster in designs following Material 3 Expressive (Google Research). This is Google testing its own system. |
| The final look is chosen by a scored student test | The VisAWI questionnaire measures four facets: simplicity, diversity, colorfulness, craftsmanship (Moshagen and Thielsch, 2010) |

### Apps to study before mockups

| App | Study it for |
|---|---|
| Read You | Native Android reading and settings screens in Kotlin and Compose. GPL-licensed: study, do not copy code. |
| Readest | Reader settings and its bundled multilingual font list |
| KOReader | The full range of reading controls |
| Saber | Stylus conventions on tablets, including dark mode for handwritten pages |

The figures above come from each source's own summary; the sizes and ratios in the sections below are common platform and typographic conventions, to be confirmed in the student test.

## Layout

Every screen sits on a 4 dp spacing unit and adapts by width class, with the reading column held to a fixed character count.

**Spacing.** All gaps and padding are multiples of 4 dp. The steps in use are 4, 8, 12, 16, 24, 32 and 48 dp; no other values.

### Screen width classes

| Width | Typical device | Panes | Side margin |
|---|---|---|---|
| Under 600 dp | Phone | One; extras open as a bottom sheet | 16 dp |
| 600 to 839 dp | Small tablet, phone landscape | One, with a side sheet | 24 dp |
| 840 dp and over | Tablet | Two side by side | 24 dp |

### Reading column

- Latin scripts: 55 to 75 characters per line. Chinese, Japanese, Korean: 25 to 40 characters.
- In the side-by-side bilingual view, each column takes half the width and may drop to 40 characters for Latin text.
- Aligned paragraphs start on the same line. The shorter one is followed by empty space, never stretched.
- The column is centered when the window is wider than its maximum.

### Alignment rules

- Text is left-aligned for left-to-right scripts and never justified.
- Every screen has one left edge that titles, body text and list items share.
- Margin notes, AI output and related-material lists sit in the second pane on tablets and in a sheet on phones, never over the text.

**Touch.** Every tappable element is at least 48 by 48 dp, including anchor markers inside running text.

## Typography

The interface uses the device's system font at Material's standard sizes; the reading surface uses a font the student picks from a short, openly licensed list per script.

**Interface text.** System default font and the Material 3 type scale, unchanged. No custom display typeface.

### Reading fonts offered

| Script | Options | Default |
|---|---|---|
| Latin | Literata, Merriweather, Noto Serif, Noto Sans, Atkinson Hyperlegible | Literata |
| Chinese | Noto Serif SC, Noto Sans SC, LXGW WenKai | Noto Sans SC |
| Other scripts | The Noto family for that script | Noto Sans |
| Formulas and data | Roboto Mono | Roboto Mono |

All are published under open font licenses; confirm each license file before bundling.

### Reading text settings

| Setting | Default | Range |
|---|---|---|
| Size | 17 sp | 12 to 28 sp |
| Line height, Latin | 1.5 | 1.2 to 2.0 |
| Line height, Chinese, Japanese, Korean | 1.7 | 1.4 to 2.2 |
| Paragraph gap | 0.75 of a line | 0.5 to 1.5 |
| Column width | Middle of the allowed range | Narrow, medium, wide |

- The two sides of the bilingual view have separate font and size settings, since scripts differ in apparent size.
- Settings are saved per language and synced between phone and tablet.
- All sizes use scalable units, so the device's accessibility text size applies on top.

**Find your font.** A one-minute test in settings shows three short passages in different fonts, times the reading of each, and suggests the fastest. The student can accept it or keep their own choice.

**Emphasis in content.** Bold for terms on first definition; no italics for Chinese, Japanese or Korean text; no all-capitals labels.

## Color

The frame takes its colors from the device, the reading surface uses three fixed presets, and no information depends on color alone.

### App frame

- On Android 12 and later, navigation, buttons and sheets use the device's dynamic color scheme, in light and dark.
- On older devices, or when the student switches dynamic color off, the app uses Material's baseline scheme unchanged.
- The app defines no brand colors of its own.

### Reading surface presets

| Preset | Background | Text | Use |
|---|---|---|---|
| Light | #FFFFFF | #1A1A1A | Default by day |
| Sepia | #F4ECD8 | #5B4636 | Long sessions |
| Dark | #121212 | #E0E0E0 | Follows the device's dark setting |

These are starting values, to be checked with a contrast tool before they are fixed. The reading surface does not pick up the device's dynamic color.

**Highlighters.** Four fixed colors (yellow, green, blue, pink), each with a light, sepia and dark variant so highlighted text stays readable in every preset. The student can name what each color means.

### Rules

- Body text meets a contrast ratio of at least 4.5 to 1 against its background in every preset; large text and icons at least 3 to 1.
- A color is never the only signal. Every state also has an icon and a text label.
- Charts use a color set that stays distinguishable for common forms of color blindness, plus direct labels on each series.
- Red is reserved for errors and destructive actions. A low mastery state is not an error and is not shown in red.

## Markers for meaning

Four kinds of marker recur across the whole app, and each looks and behaves the same wherever it appears.

### Origin of content

| Origin | Marker |
|---|---|
| Written by the student | No marker; this is the plain default |
| Generated by AI | An outlined container with a small "AI" text label and the model's name on tap |
| AI output corrected by the student | The same container with an "Edited" label; the original stays viewable |

The AI marker is a text label, not a sparkle or robot icon.

### Mastery state

| State | Icon | Label |
|---|---|---|
| New | Empty circle | New |
| Confused | Question mark in a circle | Confused |
| Practicing | Half-filled circle | Practicing |
| Explained | Single check | Explained |
| Retained | Double check | Retained |

**Source link.** One style of numbered chip, used in answers, cards, charts and drafts. Tapping it opens the source at the anchor and briefly outlines the passage.

**Caution labels.** A small warning icon with a short phrase, used for three cases only: "Read from image, verify", "Lower confidence", and "No evidence found".

**Placement.** Markers sit at the start of the item they describe, in the same position on every screen.

## Components

Every control is a standard Material 3 Expressive component with default shape and size, so the build needs no custom widgets.

| Need | Phone | Tablet |
|---|---|---|
| Main navigation: Library, Review, Projects, Settings | Navigation bar | Navigation rail |
| Library to source | Full-screen navigation | List and detail panes |
| Actions on selected text | Floating toolbar above the selection | The same |
| Results of a selection action | Bottom sheet | Second pane |
| Capture | Floating action button | Button in the top bar |
| Help ladder levels | Segmented buttons | The same |
| Source links | Chips | The same |
| Cards and glossary entries | List items that expand in place | The same |
| Reading settings | Bottom sheet with sliders | Side sheet |

**Where expressive emphasis is allowed.** One primary action per screen gets the larger, filled treatment: Capture in the library, Start teach-back on a card, Run claim check in a draft. Everything else uses the quieter outlined or text styles.

**Density.** Lists in the library and glossary use the compact list height; the reader and review screens use the default.

## Motion, icons and imagery

Motion is limited to showing where something came from, and imagery to standard icons.

### Motion

- Components keep Material's default transitions; no custom animation is designed in this phase.
- One app-specific rule: opening a source link moves the view to the anchor and outlines the passage for about one second.
- Nothing animates on the reading surface while the student is reading. Model responses appear in the pane or sheet, not over the text.
- The device's "remove animations" setting switches all movement to simple fades.

**Icons.** Material Symbols only, in one weight and one style (outlined) throughout.

### Imagery

- No mascot, no decorative illustration, no gradients, no background patterns.
- Empty screens show one sentence and one button for the first action.
- The student's own content (page thumbnails, photos, handwriting, charts) is the only imagery in the app.

## Choosing the final look

Two variants of three screens are built and scored by students; the higher score wins, and a tie goes to the plainer one.

### The two variants

| | Variant A | Variant B |
|---|---|---|
| Components | Material 3 at default emphasis | Material 3 Expressive, with larger primary actions and grouped containers |
| Density | Compact | Default |
| Reading surface | Identical in both | Identical in both |

Screens mocked up in each variant, on phone and tablet:

1. Bilingual reader with a selection action open.
2. Card review with the help ladder.
3. Library by course.

### The test

- Five to eight students from the target discipline.
- Each does two tasks per variant: find and translate a marked paragraph, then mark a passage as confusing and request a hint.
- After each variant they fill in the short VisAWI questionnaire and say what they would change.
- Each also runs the font test, which checks that the test itself is understood.
- Order of variants alternates between students.

**Decision rule.** The variant with the higher mean VisAWI score is adopted. If the means differ by less than half a point on the seven-point scale, Variant A is adopted. Task errors common to both variants become layout fixes.

## Next steps

- [ ] Try Read You, Readest and Saber and note three things to copy and three to avoid.
- [ ] Confirm the language pair, which fixes the reading font list.
- [ ] Mock up the three screens in both variants.
- [ ] Recruit students and run the test.
- [ ] Record the result and freeze the look.
