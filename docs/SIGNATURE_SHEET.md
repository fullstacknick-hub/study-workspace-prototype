# Signature sheet

Date: 19 December 2026. Status: to be fixed before the Compose build (EXECUTION_PLAN section 6.3).
Visual version: `prototype/signature.html` (every element, every state, light and dark, the four reading presets, with contrast computed live). Icon sources: `docs/assets/icon/`.

The app's identity comes from five parts only this app has (AE-9). This sheet fixes them once. **Everything not on this sheet is stock Material 3** (material3 1.5.0, `MaterialExpressiveTheme`), at default size, shape and color roles.

How to read it:
- Colors are Material color roles (`MaterialTheme.colorScheme.*`) unless they belong to the reading page, which has its own fixed colors (`ReadingColors`, below).
- Hex values are the prototype's stand-in for the teal `SchemeNeutral` fallback (seed hue 200, the harness "Off" swatch). `Color.kt` will be generated once with Material Color Utilities; recompute the ratios below from its values (the page does it for the CSS automatically). Under "Follow device", the same roles take the device's values.
- Sizes are dp; type sizes are sp. Chinese strings follow `prototype/js/i18n.js` (and `docs/MICROCOPY.md`, which owns them); strings this sheet adds are marked *new*; they are now rows in `docs/MICROCOPY.md` and `prototype/js/i18n.js`.
- Contrast ratios are WCAG 2.x, computed by `signature.html` from the prototype CSS. Text needs 4.5:1; graphics and boundaries that identify a control need 3:1.

Fallback scheme values used below:

| Role | Light | Dark |
|---|---|---|
| surface | #F3FBFB | #0D1515 |
| surfaceContainerLowest | #FFFFFF | #061010 |
| surfaceContainerLow | #EDF5F5 | #171D1D |
| onSurface | #171D1D | #DCE4E4 |
| onSurfaceVariant | #404949 | #BEC9C9 |
| outline | #6F7979 | #899393 |
| outlineVariant | #BEC9C9 | #404949 |
| primary | #366668 | #9DD0D1 |
| primaryContainer / onPrimaryContainer | #CAE9E9 / #1C4E50 | #1C4E50 / #CAE9E9 |
| secondary | #4D6363 | #B3CBCC |
| secondaryContainer / onSecondaryContainer | #CFE8E8 / #354B4B | #354B4B / #CFE8E8 |

**Interface type (Android, 19 December 2026).** No interface text is smaller than 14 sp. `ui/theme/Type.kt` sets the Material roles one step larger from titles down, with no added tracking: titleMedium 18 / 26, titleSmall 16 / 24, bodyLarge 18 / 26, bodyMedium 16 / 24, bodySmall 15 / 22, labelLarge 16 / 24, labelMedium 14 / 20, labelSmall 14 / 18. Where this sheet gives labelMedium as 12 sp / 16, the app uses 14 sp / 20. The state marker and flags in a card's head use labelLarge with 20 dp icons. The reading page keeps its own sizes (section (a)). The web prototype still shows the old sizes.

---

## (a) Reading page

**Presets.** Fixed; never dynamic color; independent of the app theme (a dark app frame may show a Sepia page). Dark follows the device's dark setting when the preset is "Auto".

| Preset | Page | Ink | Secondary ink (`sub`) | Rule | Yellow | Green | Blue | Pink |
|---|---|---|---|---|---|---|---|---|
| Light (default) | #FFFFFF | #1A1A1A | #5E5E5E | #E3E3E3 | #FFF07A | #86C98A | #CCE4FA | #F09ABB |
| Sepia | #F4ECD8 | #5B4636 | #6E5A48 | #E2D6BC | #F6E08E | #AEC593 | #D5E1EA | #E3AFBA |
| Green (optional, comfort) | #D3EBCF | #1F2E22 | #3F5442 | #BCD6B8 | #F1E58E | #A9D9A4 | #B9D7E8 | #EFC6CF |
| Dark | #121212 | #E0E0E0 | #A8A8A8 | #2C2C2C | #6A5E22 | #1B4026 | #335A80 | #4E2240 |

Contrast (computed): ink on page 17.40 / 7.51 / 11.24 / 14.19; secondary ink on page 6.48 / 5.54 / 6.47 / 7.88; ink on the selected-paragraph tint 15.41 / 6.87 / 10.14 / 12.63. Ink on highlighters, lowest per preset: Light 8.32 (pink), Sepia 4.68 (pink), Green 8.93 (green), Dark 4.91 (yellow); all pass 4.5:1.

**Type.**

| Setting | Latin | Chinese |
|---|---|---|
| Font | Literata (choices per aesthetic plan) | Noto Sans SC |
| Size | 17 sp (12–28) | 0.94 × the Latin size (16 sp at default), so both scripts look the same size |
| Line height | 1.5 (1.2–2.0) | 1.7 (1.5–2.0) |
| Weight | 400; a term on first definition 600 | 400; defined terms 600 (WenKai has no bold: Medium) |
| Passage heading | 1.18 × size (20 sp), weight 600, line height 1.3, 8 dp above, 12 dp below | same |
| Alignment | Start, never justified, no automatic hyphenation | Justified inter-character, first-line indent 2 em |
| Measure | 66 ch default; Narrow 56, Wide 74; cap 75 | 34 em default; Narrow 26, Wide 40; cap 40 |

- No minimum measure on phones. The column centers when the window is wider than the measure.
- **Paragraph gap** 1.1 em (0.5–2.0).
- **Page margins:** compact 24 dp top, 16 dp sides; medium and wider 32 dp top, 48 dp start, 32 dp end. The bottom leaves room for the floating reader toolbar (64 dp + 2 × 16 dp).
- **Page label row** ("Page 112"): labelMedium in `sub`, then a 1 dp line in `rule`; 24 dp above (0 for the first), 12 dp below.
- **Stacked translation** (phones, and "Both" when columns would drop under 20 em): the Chinese paragraph sits directly under its original, in `sub`, pulled up by 0.25 em, no tint. Its marks row (AI tag, "Edited by you", caution) sits above the Chinese text, 6 dp gaps.
- **Selected paragraph:** a 6% ink tint that reaches 6 dp beyond the paragraph, 4 dp corners.
- **Locked term:** dotted underline in the ink color, 4 dp below the baseline.
- **Highlighters:** the text keeps the page ink; 2 dp corners; 1 dp side padding. Each color carries the student's own name ("Exam", "Definition", "Example", "Ask in class" in the sample), shown in the selection toolbar and in TalkBack. Color is never the only signal: the name is always available.
- **Marked answer** (card page): the student's own answer is shown on the reading surface after it is submitted. A sentence that covers a key point gets the yellow highlighter, and TalkBack reads "Covers: …" with the point. A sentence that contradicts the source keeps no highlight: it gets a 1 dp wavy underline in the ink color, 5 dp below the baseline, with the source sentence quoted under it. No green or red: the marks say where, the words say what.
- **Confusion marker:** the Confused glyph from (c), 18 dp, in `sub`, at the start of the paragraph the student marked.

**States.** Tapping a paragraph reveals or hides its translation (phones); there is no ripple on the reading page: the revealed translation is the feedback. Keyboard focus: 3 dp ring in the ink color, 2 dp outside the paragraph. Nothing is disabled on the page.

**Accessibility.** Every paragraph is one TalkBack node; Chinese text carries `LocaleList("zh-CN")` so TalkBack switches voice. A highlighted span reads "Highlighted: Exam" (*new*: 已高亮：考试, using the student's own name). A translated paragraph reads its marks first: "AI translation. Edited by you." Font scale applies on top of the reading size.

**Forced dark.** Set `android:forceDarkAllowed="false"` on the app theme and keep a real DayNight theme; the reading surface draws only its own colors. Test Sepia and Green under HyperOS per-app dark mode and Android 16 QPR2's expanded dark theme (AE-11).

**Compose.** A `ReadingSurface` composable provides `LocalReadingColors` (a `staticCompositionLocalOf<ReadingColors>` with `page, ink, sub, rule, outline, highlighter[4]`); nothing inside it reads `MaterialTheme.colorScheme`. Text uses `TextStyle(fontFamily = Literata, fontSize = size.sp, lineHeight = (size * 1.5).sp, lineHeightStyle = LineHeightStyle(Alignment.Center, Trim.None))`; the paragraph gap is a `Spacer` of `size * gap` sp converted with `LocalDensity`. Chinese: `textIndent = TextIndent(firstLine = 2.em)`. Compose's `TextAlign.Justify` only stretches spaces, so justified Chinese needs an `AndroidView` `TextView` with `justificationMode = LineBreaker.JUSTIFICATION_MODE_INTER_CHARACTER` on API 35+; below that, or with "Justify Chinese" off, `TextAlign.Start` (plan section 5: a *should*; ragged Chinese is acceptable in v1 if the second selection path costs too much). The dotted underline has no `TextDecoration`: draw it in `drawBehind` from `TextLayoutResult.getPathForRange`.

---

## (b) AI marker and "Edited by you"

**Container (AI output only).** 1 dp border in `outlineVariant`, `shapes.medium` (12 dp), filled with the surface it sits on (no tint, no elevation). Padding 12 dp top, 16 dp sides and bottom. Header row: minimum 32 dp, 8 dp gaps, wraps; 4 dp below it. The outlined container is used for nothing else in the app (AI report rule 9 and "Exclusivity").

**Role tag** (first item of the header, at the start of the item it describes):
- 24 dp high, 8 dp horizontal padding, `shapes.extraSmall` (4 dp), 1 dp border in `outline`, no fill.
- Text: labelMedium (12 sp / 16, weight 500, tracking 0.5) in `onSurfaceVariant`. Always "AI" + the role: AI translation, AI hint, AI pointer, AI one step, AI full explanation, AI answer, AI explanation, AI breakdown, AI check, AI question, AI-proposed card, AI-proposed entry, AI-read expression (Chinese: AI 翻译, AI 提示, AI 定位原文, AI 只讲一步, AI 完整解答, AI 回答, AI 解释, AI 拆句, AI 批改, AI 出题, AI 建议的卡片, AI 建议的词条, AI 识别的算式).
- A button: touch target 48 dp.

**"Edited by you"** (已由你修改): same geometry as the role tag with a **dashed** 1 dp `outline` border (3 dp dash, 2 dp gap), 4 dp after the role tag. Not a button. Followed by the text link **"Show AI original"** (查看 AI 原译), which toggles to "Show your version" (查看你的版本): labelMedium, `primary`, underlined 2 dp below the baseline, 48 dp target.

**Whole-region output.** Where a whole pane or page is AI output (the translation layer), the role tag appears once: in the side-by-side column head ("Translation · 中文 · AI translation · 5 locked terms") or on the first translated paragraph of each page when stacked. Only exceptions are marked per paragraph ("Edited by you", "Lower confidence"). On the reading page there is no container; the tag border and text use `sub`, the link uses `ink`.

**Tap the role tag → details.** A stock `ModalBottomSheet` on compact and medium widths, a stock `Dialog` (max 560 dp) on expanded and wider, stacked above any open result so closing returns to it. Content, in this order:
1. Title: the role label (titleLarge).
2. Rows, 20 dp icon + bodyMedium: **Model** (模型：…) with provider and which model (fast or strong); **Task** (*new*: 任务：…), one sentence naming what was asked of which passage, for example "Translate paragraph 2 of page 112 into Chinese, with your 5 locked terms"; **Made on** date and time, cached for this passage (…生成，已为这一段缓存); glossary terms applied (已应用 n 个锁定术语); for edited output, what the student changed and when.
3. "Passages sent" (已发送的段落): the 48 dp source rows from (d).
4. Actions, stock `TextButton`s: for translations Show AI original · Wrong translation (译文有误) · Regenerate (重新生成); for other roles Regenerate. The same corrections also sit in the container's own footer, not in an overflow menu (AI rule 20).

**States (role tag).** Enabled; hovered: 8% `onSurfaceVariant` state layer; pressed: 10% plus ripple clipped to the tag shape; focused: 10% plus a 3 dp `secondary` ring 2 dp outside. Never disabled: the details are stored with the output, so they open offline. "Edited by you" has no states.

**Accessibility.**
- Light / dark: tag text 8.82 / 10.91:1; tag border 4.27 / 5.87:1; "Show AI original" 6.14 / 10.90:1; focus ring 6.10 / 10.86:1. On the reading presets the tag uses `sub`: 6.48 / 5.54 / 6.47 / 7.88:1.
- The container outline is 1.61 / 2.00:1. It is decorative: the text label carries the meaning, so WCAG 1.4.11 does not apply. Do not raise it to `outline`; a heavy box around every answer is the "SaaS card" look.
- TalkBack: role tag `Role.Button`, label "AI translation. Show details" / "AI 翻译。查看详情" (pattern `{role}. Show details`); "Edited by you" / "已由你修改"; the link "Show AI original" / "查看 AI 原译", with state "Showing AI original" (*new*: 正在显示 AI 原译) after use. The container is a traversal group so the tag is read first.
- Never color alone: AI origin is the outline plus the words; "edited" is the dash plus the words.

**Compose.** Two small composables. `AiRegion(role, edited, onDetails, content)`: `Surface(shape = shapes.medium, color = Color.Transparent, border = BorderStroke(1.dp, colorScheme.outlineVariant))` with `Modifier.semantics { isTraversalGroup = true }`. `OriginTag(label, onClick)`: `Box(Modifier.minimumInteractiveComponentSize().height(24.dp).clip(shapes.extraSmall).border(1.dp, colorScheme.outline, shapes.extraSmall).clickable(role = Role.Button, onClickLabel = …).padding(horizontal = 8.dp))` with `Text(style = typography.labelMedium, color = colorScheme.onSurfaceVariant)`. "Edited by you" draws its border in `drawBehind { drawRoundRect(outline, cornerRadius = CornerRadius(4.dp.toPx()), style = Stroke(1.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(3.dp.toPx(), 2.dp.toPx())))) }`. Not a chip: M3 chips are 32 dp with 8 dp corners and would read as filters.

**Changes from the prototype** (applied to the prototype on 19 Dec 2026).
1. The reader's "AI translation" label is a plain `span` in `screens.js`; here it is the same tappable role tag as everywhere else, so the details open from the page too.
2. "Set by you" used the outlined tag shape (`screens.js` card head). It moves to the flag style in (c), so the outlined tag stays exclusive to AI origin.
3. The details sheet gains a **Task** line (the plan asks for model, task, date and passages; the prototype shows model, date, terms, passages).

---

## (c) Mastery glyph series

One ring that fills as the card is learnt. Drawn on a 24 dp grid with one stroke weight (2 dp, matching Material Symbols weight 400 at optical size 24).

| State | Label (zh) | Drawing (24 dp grid, `currentColor`) | Fill step |
|---|---|---|---|
| New | New (未开始) | Dashed ring: circle r 9, stroke 2, dashes 4.2 / 2.869, phase 2.1 (8 dashes, one centered on each 45°) | 0, dashed |
| Confused | Confused (没看懂) | Ring r 9, stroke 2; question mark `M9.6 9.7C9.6 8.4 10.7 7.4 12 7.4S14.4 8.3 14.4 9.6C14.4 10.8 13.5 11.3 12.8 11.7 12.2 12.1 12 12.6 12 13.4`, stroke 1.8, round caps; dot r 1.1 at (12, 16.5) | 0 |
| Practising | Practising (练习中) | `M12 2A10 10 0 1 1 12 22 10 10 0 1 1 12 2ZM4 12A8 8 0 0 1 20 12Z`, even-odd: ring with its lower half filled | ½, from below |
| Explained | Explained (能讲清) | Disc r 10 with a check knocked out: `M7.4 12.4 10.5 15.4 16.6 9.3`, stroke 2, round caps and joins | 1 |
| Retained | Retained (已掌握) | Disc r 10 with a double check knocked out: `M5.4 12.6 8.3 15.5 13.9 9.9 M12 14.8 12.7 15.5 18.3 9.9`, stroke 2 | 1, second check |

**Why drawn, not Material Symbols.** The prototype uses `fiber_new`, `help`, `contrast`, `check`, `done_all`: five glyphs from five families (a badge, a circled symbol, a display-settings icon split vertically, two bare checks). The FILL axis alone cannot make a series from them: FILL on `circle` gives only empty or full. A drawn set shares one ring, so the five read as steps of one thing (AE-9, AE-10), and the Practising half fills from below, like a level rising, instead of the vertical split that reads as "contrast". New is dashed so it is never mistaken for a radio button in the state picker (the reason the prototype avoided an empty circle).

**Sizes.** 18 dp beside labelMedium (marker, card head); 24 dp as a list item's leading icon (Library, Progress). Today's list and the card page show no glyph and no flags: Today is titles only, and the state with its reason is in the card's ⋯ sheet. A screen reader still hears the state in each Today row. Not used larger in the app (48 dp only on this sheet and in the icon).

**Color.** `LocalContentColor`: `onSurfaceVariant` in markers and list leads; `onSurface` in the progress line; `onSecondaryContainer` in a selected row. One color for every state; no hue per state; never `error` or any red.

**Marker.** Glyph, 6 dp, label in labelMedium. Flags follow after 12 dp.

**Flags** (never states; never a change to the glyph): a 16 dp Material Symbol (outlined, FILL 0) + 4 dp + labelMedium in `onSurfaceVariant`, in this fixed order:

| Flag | Icon | Label (zh) |
|---|---|---|
| Check due | `event_upcoming` | Check due (待自测) |
| Source changed | `difference` | Source changed (资料有更新) |
| Set by you | `person_edit` | Set by you (已由你设定) |

In list rows the flags join the supporting line as words: "Explained · Check due · ECON 1101". The warning triangle stays reserved for the three caution labels.

**States.** The marker is not interactive; inside a list item the list item owns the state layer, and the glyph takes the row's content color. Nothing to disable.

**Accessibility.**
- Glyph on surface 8.82 / 10.91:1 (light / dark); on a card (`surfaceContainerLow`) 8.37 / 10.07:1; in a selected row 7.24 / 7.24:1. All above 3:1 for graphics.
- Shape alone separates the five (dashed, question mark, half, check, double check), and the label is always beside the glyph or in the row's text.
- The glyph has no content description (`contentDescription = null`); the marker merges into one node: "Explained, check due" / "能讲清，待自测". A list row reads its headline, then "Explained. Check due. ECON 1101".

**Compose.** One `MasteryGlyph(state, modifier = Modifier.size(18.dp), tint = LocalContentColor.current)` drawn on a `Canvas`. Knockouts need an offscreen layer:

```kotlin
Canvas(modifier.graphicsLayer(compositingStrategy = CompositingStrategy.Offscreen)) {
    val u = size.minDimension / 24f
    val ring = Stroke(2 * u)
    when (state) {
        New -> drawCircle(tint, 9 * u, style = Stroke(2 * u,
            pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.2f * u, 2.869f * u), 2.1f * u)))
        Confused -> { drawCircle(tint, 9 * u, style = ring)
            drawPath(question(u), tint, style = Stroke(1.8f * u, cap = StrokeCap.Round))
            drawCircle(tint, 1.1f * u, Offset(12 * u, 16.5f * u)) }
        Practicing -> { drawCircle(tint, 9 * u, style = ring)
            drawArc(tint, 0f, 180f, useCenter = true, topLeft = Offset(3 * u, 3 * u), size = Size(18 * u, 18 * u)) }
        Explained, Retained -> { drawCircle(tint, 10 * u)
            drawPath(checks(state, u), Color.Black, blendMode = BlendMode.Clear,
                style = Stroke(2 * u, cap = StrokeCap.Round, join = StrokeJoin.Round)) }
    }
}
```

**Changes from the prototype** (applied on 19 Dec 2026). Drawn series replaces the five Material Symbols; Practising fills from below instead of the vertical `contrast` split; "Set by you" becomes a flag (icon + words) instead of an outlined tag; Check due and Source changed get a defined look (T9 and T12 are not built yet).

---

## (d) Numbered source chip

One style everywhere: answers, hints, cards, charts, drafts. A chip is shown only for a passage the retrieval actually supplied, and always opens that passage (AI-6).

**Inline in running text.**
- 20 sp high, minimum 24 sp wide, 6 dp horizontal padding, 2 dp outside margins; `shapes.extraSmall` (4 dp); 1 dp border in `outline`; filled with `surfaceContainerLowest`.
- Number: labelMedium with tracking 0 and tabular figures (`fontFeatureSettings = "tnum"`), in `onSurfaceVariant`. Vertically centered on the text line; the line height does not change (WCAG 2.5.8 inline exception).
- Tap tolerance: 12 dp beyond the chip on the sides, 14 dp above and below, which makes a single-digit chip a 48 × 48 dp target. Where two chips touch ("2 3"), the boundary between them is the midpoint; neither steals the other's taps.

**Sources list.** Every paragraph's or answer's chips also appear as stock `ListItem` rows, minimum 48 dp: leading = the same chip (decorative), headline = the anchor ("Chapter 5: Elasticity, p. 112" / "Chapter 5: Elasticity，第 112 页"; the title stays as imported), supporting = the passage's first nine words in quotes. The numbers match the inline chips in order. The whole row is the target.

**On the reading page** (notes, drafts shown on a preset): border `sub`, number `ink`, no fill, state layer in `ink`. (New: the prototype has no reading-surface variant; the reading rule forbids app roles on the page.)

**States.**

| State | Look |
|---|---|
| Enabled | as above |
| Hovered | 8% `onSurfaceVariant` layer |
| Pressed | 10% layer + ripple clipped to the chip |
| Focused | 10% layer + 3 dp `secondary` ring, 2 dp outside |
| Open (its passage is showing in the pane, or its row is selected) | `secondaryContainer` fill, `onSecondaryContainer` number and border |
| Unavailable (passage deleted or source removed) | number `onSurface` 38%, border `onSurface` 12%, no fill; not clickable but focusable (*new*) |

**Accessibility.**
- Number on its fill 9.26 / 11.37:1; border on surface 4.27 / 5.87:1; open state 7.24 / 7.24:1. On presets: border `sub` 5.54–7.88:1, number `ink` 7.51–17.40:1.
- TalkBack: `Role.Button`; "Source 1: Chapter 5: Elasticity, p. 112" / "出处 1：Chapter 5: Elasticity，第 112 页" (pattern `anchor.source` + `anchor.page`); unavailable adds ", unavailable" (*new*: "，已不可用").

**Compose.** In running text, use `LinkAnnotation.Clickable` over the number (TalkBack link nodes, keyboard focus and taps come with it), padded with a thin space (U+2009) on each side inside the annotated range; draw the box in `drawBehind` from `TextLayoutResult.getBoundingBox` of that range. A `pointerInput` on the `Text` maps a tap that misses every link but falls within 12 dp (14 dp vertically) of a chip box to that chip, nearest center first. Avoid `InlineTextContent` for chips: it is not accessible by default. In lists, a `SourceChip(n, state)` composable (`Box` + `border` + `Text`) as `ListItem`'s `leadingContent`. Check on a device that the selection toolbar still works across chips.

---

## (e) Source-link outline

Opening a chip or a source row goes to the anchored passage and outlines it once.

- **Scroll first:** the paragraph's top lands one third down the viewport (16 dp from the top when a sheet covers the lower half). The outline starts when scrolling has settled.
- **Ring:** 2 dp stroke in the preset's ink (`ReadingColors.outline` = `ink`); inner edge 6 dp outside the paragraph's bounds (the same reach as the selected-paragraph tint); corner radius 10 dp at the inner edge; no fill.
- **Timeline, 1100 ms, M3 standard easing `(0.2, 0, 0, 1)` on each segment:** 0–132 ms the ring closes in from 12 dp to 6 dp outside and fades in; 132–880 ms it holds; 880–1100 ms it fades out.
- **Reduced motion** (animator duration scale 0, or "Remove animations"): the scroll jumps; the ring appears at full strength, stays 1100 ms, and is removed, with no movement and no fade.
- **Contrast:** ink on page 17.40 / 7.51 / 11.24 / 14.19:1, well above 3:1.
- **Accessibility:** the outline is visual only, so TalkBack announces "Opened source 2: Chapter 5: Elasticity, p. 112" (*new*: 已打开出处 2：…) and accessibility focus moves to the paragraph.
- **Nothing else animates** on the reading surface.

**Compose.** `Modifier.drawWithContent { drawContent(); drawRoundRect(ink.copy(alpha = a), topLeft = Offset(-o, -o), size = Size(width + 2 * o, height + 2 * o), cornerRadius = CornerRadius(r), style = Stroke(2.dp.toPx())) }` where `o` = current offset + 1 dp (the stroke's centre line), driven by an `Animatable` with `keyframes { durationMillis = 1100 … }`. The paragraph's container must not clip (a `LazyColumn` item does not). Compose snaps animations to their end when the animator scale is 0, which would hide the ring at once: read `Settings.Global.ANIMATOR_DURATION_SCALE` and, when it is 0, show the ring and remove it after a 1100 ms `delay`.

**Change from the prototype** (applied on 19 Dec 2026). `motion.css` drew the ring as a 2 px `box-shadow` at the paragraph's edge, closing in from 6 px. At 0 dp the ring touches the first letter of every line (visible on `signature.html`). Moved to 6 dp outside, closing in from 12 dp. Applied to the prototype's `.rs .para.flash` in `motion.css` (`outline: 2px solid; outline-offset: 6px`, animated from 12px).

---

## (f) App icon

**Choice: the Practising glyph** (ring with its lower half filled), not a numbered source chip.
- It is the loop itself: every card passes through practising, and the half-full ring says "in progress, getting there" without words.
- A numbered chip in an icon reads as a notification count or a calendar date, and a bare "1" says nothing about studying.
- It stays legible at launcher sizes and as a one-color themed icon, because it is one solid shape with no small parts; a chip's 1 dp border and digit would vanish at 48 dp.
- Filling from below keeps it apart from Material's `contrast` and brightness icons, which split vertically.

**Spec.**
- Adaptive icon, 108 dp canvas. Glyph = the 24 dp drawing × 2.3, centered: outer radius 23 dp, ring 4.6 dp, 46 dp across, inside the 66 dp safe zone and the 72 dp visible area.
- Background `#CAE9E9` (light `primaryContainer`), foreground `#1C4E50` (light `onPrimaryContainer`): 7.25:1. Dark glyph on a light tile, so the icon reads exactly like the glyph on screen.
- Monochrome layer: the same path, alpha only, for themed icons (Android 13+; required since Android 16 QPR2 auto-tints icons without one). Themed preview, light 7.23:1, dark 9.50:1.
- Flat: no gradient, shadow, texture or second color.

**Files.** `docs/assets/icon/ic_launcher_foreground.svg`, `ic_launcher_background.svg`, `ic_launcher_monochrome.svg`, `preview.svg` (circle, squircle and rounded-square masks at 144 and 48 px, dark home screen, themed mode on three wallpaper hues). Android: `android/app/src/main/res/drawable/ic_launcher_{foreground,background,monochrome}.xml` and `mipmap-anydpi/ic_launcher.xml`, `ic_launcher_round.xml` (minSdk 28, so no `-v26` qualifier is needed). The manifest references `@mipmap/ic_launcher` and `@mipmap/ic_launcher_round`.

---

## Do not

- No gradients anywhere: backgrounds, borders, text, progress, the icon.
- No sparkle, wand, robot, brain or orb, on markers or on buttons that call a model.
- No mascot, avatar, persona name, greeting or decorative illustration.
- No purple or indigo, including Material's baseline #6750A4 / #FEF7FF.
- No tinted "AI color", colored left stripe, glow or shimmer on the AI container; no outlined container for anything that is not AI output.
- No Expressive styling on the reading or review surfaces: no `MaterialShapes`, shape morphs, wavy progress or `LoadingIndicator` there.
- No color as the only signal, and no red for any mastery state.
- No animation on the reading surface while the student reads, other than the source-link outline.
- No dynamic color and no forced dark mode on the reading page.
- No glass, blur or translucent panels over text.
