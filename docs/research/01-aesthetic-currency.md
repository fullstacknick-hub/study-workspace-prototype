# AE: Aesthetic currency and appeal

Research area AE, one of eight reviews of the planned Android study app. Written 17 December 2026.

Question: is the aesthetic direction in `docs/source/aesthetic-plan.md` (stock Material 3 Expressive components, the device's dynamic color for the app frame, a neutral reader-adjustable reading surface, no brand palette, with layout and typography carrying the look) current as of December 2026? Does it have a distinctive appeal, and will the likely users (probably Chinese-speaking university students reading English material) accept it?

Method: I read both source documents in full, then checked platform status in official Android sources (release notes, AOSP documentation, Material library source code on GitHub), tech press from 2025 to 2026, GitHub issue reports, app listings, and the primary papers the plan cites or that bear on the question. Each source in the list at the end was opened, or is marked "search result only" where I saw it only as a search hit. The section "What I could not check" lists the gaps.

---

## 1. Verdicts

| Question | Verdict | Short reason |
|---|---|---|
| Current? | **Yes, for Google's Android. Less so for Chinese phones.** | Material 3 Expressive became stable in Compose Material 3 1.5.0 (18 Nov 2026), and Google now calls it ready for every app. Android 17 left the app design language mostly unchanged. Google Play Books already uses the same split as the plan: dynamic color in the frame, neutral white, sepia or black pages. But Chinese OEM skins have moved toward iOS-style glass and translucency, and Chinese developers mostly do not adopt Material. |
| Distinctive appeal? | **Not yet, as written.** | Stock components, device colors and the system font are, by design, what every careful Android app looks like. The plan already contains the parts that could give it an identity: the reading page, the marker system, the source-link flash and the font test. But it never assigns them that job. Where dynamic color is missing, the fallback (Material baseline purple #6750A4 on a lavender-tinted background) is the most generic "template" look on Android. |
| Broad acceptance? | **Likely, with four adjustments.** | Low visual complexity and a familiar look are the safest first impression (Tuch et al. 2012). Restraint suits a highly educated audience (Reinecke and Gajos 2014), and Chinese readers value clean, ad-free reading apps. The risks are: (1) the purple fallback on the many Chinese phones where dynamic color may not work; (2) Chinese reading conventions the plan does not yet meet (justified Chinese body text, translation stacked under each paragraph, a green page option); (3) the "bubbly/childish" critique of Expressive, which the plan already limits; (4) about 40% of new phones sold in China (Huawei and Apple) cannot run an Android app at all. Point 4 is for area PL/ST. |

---

## 2. Findings

### AE-1. Material 3 Expressive is stable and is Google's current app standard (load-bearing)

- **Library status.** Compose Material 3 **1.5.0 was released as stable on 18 November 2026**. Its notes say "All components and APIs listed under New Material Design 3 Components are stable in 1.5.0, except those listed under Remaining experimental APIs". [1]
  - **Stable in 1.5.0:** expressive toggle buttons, `SplitButton`, `ButtonGroup`, expressive text fields and chips, expressive menus, wavy progress indicators, `FloatingToolbar` / `HorizontalFloatingToolbar`, expressive and segmented `ListItem`, the flexible top app bars, and expressive theming (`expressiveLightColorScheme`).
  - **Still experimental:** `LoadingIndicator`, `MaterialShapes` (the 35 "cookie/clover/burst" shapes), `AppBarWithSearch`, carousel parallax, and a new standalone static `Sheet` "for anchored bottom and side sheets". [1]
  - 1.6.0-alpha03 shipped on 16 Dec 2026. [1]
- **Google's message.** Android Headlines (2 Dec 2026) reports that Google calls Material 3 Expressive "ready for every Android app to adopt". It also reports that Google no longer maintains Material 2. [2]
- **Platform.** Expressive reached Pixels with Android 16 QPR1 in September 2025 [6]. Android 17 reached Pixels on 16 June 2026 with "nothing drastic" beyond the 2025 redesign. Its changes were blur on more system surfaces, icon tweaks, and settings lists in "shorter cards with less top and bottom padding". [3][4] 9to5Google notes that the blur "is not part of Material 3 Expressive for apps". [4]
- **What it means for the plan.**
  - The rule "every control is a standard M3 Expressive component" can be met with stable APIs for almost every row of the plan's component table.
  - The exception is the **tablet side sheet**. Compose has no stable side sheet; the only one is the experimental static `Sheet`. The adaptive pane scaffolds are the stable route. That is for area ST/LY.
  - Nothing in the plan depends on the experimental expressive pieces, and the plan should keep it that way.

### AE-2. Dynamic color will often not look like "the device's own colors" for the likely users (load-bearing)

- **Mechanism.** From Android 13, CTS checks that the system tonal palettes are generated through the defined theme styles. [12] The Material Components library treats dynamic color as available on every Android 13+ device; on Android 12 it uses a manufacturer allowlist that includes oppo, oneplus, realme, vivo and xiaomi but not honor or huawei. [13] Compose's `dynamicLightColorScheme()` reads the same system palettes on API 31+.
- **What fills the palette is up to the manufacturer.**
  - AOSP describes wallpaper extraction as something partners enable with patches, and tells partners without it to "use the default Material palette". [11]
  - When no wallpaper color qualifies, the AOSP fallback seed is **0xFF1B6EF3 (blue)**. [12]
  - So on a Chinese OEM phone the app may get a wallpaper-based palette, an OEM-chosen palette, or a fixed default. All of these are valid; only the first matches what the plan imagines.
- **Evidence by skin (thin; no official OEM documentation found):**
  - **Xiaomi HyperOS:** two October 2026 bug reports in popular open-source apps, apparently from the same user, say dynamic color "stays fixed" on HyperOS 3.0 (Xiaomi 15 Ultra) but worked on HyperOS 2.0. [14][15] A Google community thread reports Google apps following the wallpaper on a Redmi phone (search result only). [53] Enthusiasts maintain root modules to force wallpaper colors into Chinese apps, which shows interest, not system support. [54]
  - **OPPO ColorOS:** ColorOS 13 reportedly added Material You theming (TechRadar hands-on; the page did not load for me). Status on ColorOS 16 is unverified.
  - **vivo OriginOS 6 and Honor MagicOS:** I found no source saying third-party apps receive wallpaper-based palettes. OriginOS 6's changelog speaks of vivo's own "app theme colors". (search result only)
  - **Huawei:** HarmonyOS NEXT / HarmonyOS 5+ does not run Android APKs. [17]
- **Market context.** Counterpoint's preliminary Q3 2026 figures put **Huawei at 21.3% and Apple at 19.5%** of China's smartphone shipments. [16] Roughly 40% of new phones sold in China therefore cannot run this app. Nearly all of the rest run OEM skins; Pixels are not sold there.
- **Development setup.** The team's emulator (a Pixel-style API 37 image) will always show working wallpaper colors. That is the case least like the likely users' phones.
- **Implication.** For this audience, treat the fallback scheme as a primary look, not an edge case. Design it, test it and use it in the student test (AE-3).

### AE-3. The fallback "Material baseline unchanged" contradicts "a restrained default" (load-bearing)

- **What the baseline is.** In the current Compose source, the baseline light scheme's primary is **#6750A4 (purple)**, primaryContainer is #EADDFF, and the background is **#FEF7FF**, a lavender-tinted near-white. [42] The Android docs show the same values as the template example. [43]
- **Why it is the wrong fallback.**
  - It is not restrained: every surface takes a faint purple tint.
  - It is the look of an untouched Material template, which is the opposite of what a "restrained default" promises. The "template" impression is area AI's subject.
  - The plan puts a pure white #FFFFFF reading page inside this lavender frame, so the reading page will look like a separate white card.
- **Further conflict: red under dynamic color.** The rule "Red is reserved for errors and destructive actions" cannot be guaranteed while dynamic color is on. A red or pink wallpaper produces a reddish primary, so Capture, Start teach-back and the selected tab all become reddish. The plan's own safeguard, that no state depends on color alone, still holds. Restate the red rule as applying to the reading surface, charts and fixed markers, not the dynamic frame.
- **Recommended fallback.**
  - Generate one fixed light and dark scheme from a single **low-chroma blue-grey seed**, using `SchemeNeutral` (or `SchemeTonalSpot` with a muted seed) from Material Color Utilities. [41]
  - This is not a brand palette: it uses the standard tonal roles, with no colors added outside them.
  - A blue-grey hue sits near Android's own fallback seed (#1B6EF3), so the app looks similar whether a Chinese OEM supplies its default palette or the app supplies its own.
  - Use it on Android 11 and older, when the student turns device colors off, and as the fixed scheme for the student test. Running the test on a fixed scheme keeps each tester's wallpaper from confounding the VisAWI "colorfulness" facet. Seckler et al. 2015, cited in the plan, found that color mainly moves that facet.
  - Offer a two-option setting: "App colors: Follow device / Neutral".

### AE-4. The plan's color split matches Google's own reading app (not load-bearing; supports "current")

- **Play Books.** Google Play Books added dynamic color in April 2025. The bottom bar, top bars and search field take the wallpaper palette, while "the reading view stays neutral", with white, sepia and black pages unchanged. [22] That is exactly the plan's frame and surface split.
- **Readest.** Readest (AGPL-3.0, about 27.4k GitHub stars, active December 2026) offers Default, Gray, Sepia, Grass, Cherry, Sky, Solarized, Gruvbox, Nord, Contrast and Sunset themes. [23]
  - Its sepia (#f1e8d0 background, #5b4636 text) is almost the same as the plan's sepia (#F4ECD8 / #5B4636).
  - Its "Grass" theme (#d7dbbd) is a green page option.
- **Readwise Reader.** Its 2026 listing names Sepia, Slate, Soft and Ink themes. [24]
- The plan's three presets are therefore conventional, and lean toward the minimal end.

### AE-5. Reception of Expressive: liked on average, called childish by a vocal group, and Google itself found a "strong minority" wanting calmer versions (load-bearing)

- **Google's research** (46 studies, more than 18,000 participants) reports [9]:
  - key elements were found "up to four times faster";
  - age gaps in fixation times disappeared;
  - preference reached up to 87% among 18 to 24 year olds;
  - a 34% boost in perceived modernity.
- **Google's own caveats** on the same page [9]:
  - expressive design is "not a one-size-fits-all solution";
  - "When basic interaction paradigms are broken, expressive design can lead to poor usability";
  - "a strong minority of users preferred calmer, less intense versions".
- **Press and readers:**
  - An Android Authority poll of May 2025 (9,910 self-selected votes): 55% "love it", 10% want no change, 35% would wait and see. [7]
  - An October 2025 roundup of reader complaints quotes "childification", "a caricature of what it used to be", and fonts likened to Comic Sans. [8]
  - 9to5Google's year-end recap (December 2025) calls it "Material 3.5". It says Google's app updates were mostly "straightforward component swaps", that large buttons in Meet and Stopwatch look disproportionate, and that lists feel over-containerized. [5]
  - In June 2026, Android 17's own settings moved to more compact cards. [3]
  - A Chinese tech outlet (sspai, December 2025) found the mixed shapes in the control center "messy at first glance" and calls the approach more attention-grabbing than iOS 26's Liquid Glass. [10]
- **Implication.**
  - The plan's limit of one primary expressive action per screen, with outlined or text styles elsewhere, is the right hedge for a study tool.
  - Keep `MaterialShapes`, shape-morphing chips, wavy and morphing loading indicators, and large flexible app bars off the reader and review screens.
  - The tie-break toward the plainer Variant A agrees with Google's "strong minority" finding.
  - The plan's figure "48 participants, 33% faster" does not match the public Google Design page's "up to four times faster", and Google describes no 48-person study there. Area EV should check it.

### AE-6. For Chinese students, "prototypical app" does not mean Material (load-bearing)

- **Chinese developers.** sspai writes that Chinese developers in particular treat Google's design guidelines with "尊重理解但不采用" (respect and understand, but do not adopt). It adds that most Android users still think of Material 3 as "wallpaper color picking" and Monet. [10] Older Chinese industry pieces explain the habit by cost and cross-platform reuse of iOS designs (search results only).
- **Chinese OEM skins in 2025 to 2026:**
  - vivo's OriginOS 6 looks "very glass-like", with translucent, blurred panels, an "iOS-like aesthetic" and an island around the front camera. [18][19]
  - A ColorOS 16 review describes cues from iOS 26's Liquid Glass. (search result only) [20]
- **Chinese open-source developers.** Miuix, a Compose library that imitates HyperOS, has about 2,000 stars and is being adopted by Chinese open-source apps in late 2026. [45]
- **System fonts.** Interface text will appear in each OEM's system font (MiSans on HyperOS, vivo Sans and others). [47] That actually helps the app feel at home.
- **Why prototypicality matters.** In Tuch et al. (2012), prototypicality meant how typical a design looks for its category ("looks like a typical company website"). [35] For these users the category prototype for a reading or dictionary app is WeChat Read, Eudic or an OEM-styled app, not a Pixel app.
- **Implication.**
  - Material 3 Expressive will read as "clean, Google-style" rather than native to a Xiaomi or vivo phone. That is acceptable for a tool, and the system font and neutral reading page lower the gap.
  - Acceptance therefore depends more on the reading page meeting Chinese reading conventions (AE-7) than on the frame.
  - The plan should not try to imitate glass or blur: it is not part of Material 3 Expressive for apps, and it competes with text.

### AE-7. Reading and study conventions these users already expect (load-bearing)

| App | Visual direction relevant here | Confidence |
|---|---|---|
| Google Play Books | Dynamic color frame; reading page stays white, sepia or black [22] | High |
| Readest | Neutral frame; 11 page themes including a green one; bundles Literata, Merriweather, LXGW WenKai, MiSans, Source Han [23] | High |
| Readwise Reader | Own (non-Material) design; reading themes Sepia, Slate, Soft, Ink [24]. One undated review says the Android app "feels like an iOS app" (search result only) | Medium |
| NotebookLM (Android, launched May 2025) | Colorful notebook cards; follows system light/dark with no toggle; reviewers said it does not fully embrace current Material 3 (search results only) [25] | Medium |
| AnkiDroid | No app-wide Material 3 migration yet; Deck Picker and Card Browser redesigns in progress in 2026; a forum request asks for an Expressive FAB menu [26] | Medium |
| Obsidian mobile | Own theme system; a November 2025 feature request asks for Material You colors, implying they are not used [27] | Medium |
| Immersive Translate 沉浸式翻译 | "Vertical bilingual layout": the translation sits **directly under each original paragraph**, optionally on a light tinted background; the original is never replaced [28] | High |
| WeChat Read 微信读书 | Users value its "pure", ad-free pages (Zhihu answer, search result only) [29]; reader menus offer font, size, margin and warm "eye-care" backgrounds (user reports, search result only) | Medium-low |
| Eudic 欧路词典 | Markets itself as ad-free and undisturbed; offers light and dark modes [30] | Medium |
| Youdao 网易有道, GoodNotes, Moon+ Reader | Not checked in this session. From general knowledge: Youdao uses strong brand-red chrome with dense promotional content; Moon+ Reader offers very heavy, older-style theming; GoodNotes uses its own cross-platform design | Low |

Conventions the plan does not yet meet:

1. **Justified Chinese body text.**
   - The W3C Chinese layout requirements (Group Note Draft, 4 Nov 2026) say Chinese book body text is "rarely left-aligned, and instead should be justified" (§6.2.1). [31]
   - The plan's rule "left-aligned ... never justified" would give Chinese paragraphs a ragged right edge, which looks unfinished to Chinese readers.
   - Android 15 (API 35) added `JUSTIFICATION_MODE_INTER_CHARACTER` for this purpose. [32]
   - Keep Latin text ragged and justify Chinese. Area LY owns the detail.
2. **Translation stacked under each paragraph on phones.**
   - Immersive Translate's stacked layout is the bilingual convention these students most likely know.
   - The plan's phone design, "tap a paragraph to switch between original and translation", hides one language. Its tablet design is side by side.
   - Add a stacked mode on phones, with the translation in a quieter text color, no tint, directly under its paragraph. Area LY.
3. **A green page option.**
   - Light "bean green" backgrounds (#C7EDCC; WPS's eye-care mode uses #CFE8CC) are a long-standing Chinese convention.
   - The best direct study I found (Li et al. 2025, 40 Chinese university students, #CFE8CC against white) found lower negative emotion and lower rated task difficulty when reading Chinese. It found **no effect on reading time or accuracy** in either Chinese or English, and in English only a pupil effect in women. [33]
   - Offer it, if at all, as a comfort preset, not as eye protection, and check its contrast like the others.

### AE-8. What the aesthetics research supports, and where the plan over-reads it (load-bearing)

- **Reinecke and Gajos 2014.** [34]
  - The data: 2.4 million ratings from about 40,000 LabintheWild volunteers, on 430 website screenshots shown for 500 ms, collected 2012 to 2013. In the country analysis, 43% of participants were from the US and 17% from the UK.
  - **Education.** Higher education went with preferring less colorful and less complex sites. Peak preferred colorfulness was 6.9 for pre-high-school participants against 5.0 for PhDs; complexity was 4.7 against 4.0. This supports restraint for university students.
  - **China.** The paper's only statement on China cuts slightly the other way: "Northern European countries also preferred a lower colorfulness than Asian countries, such as China, Singapore, and Malaysia". Hong Kong and Japan sat between.
  - **Reading.** "Restrained" should mean calm, with clear use of one accent, not grey on grey. A mid-tone accent on the one primary action per screen is consistent with both findings.
  - **Fit.** These are website first impressions, not app use. The plan's decision table cites the paper for "a restrained default" but then specifies a purple one (AE-3).
- **Tuch et al. 2012.** [35]
  - Visual complexity affected beauty ratings even at **17 ms**. The prototypicality effect grew to equal size by 33 to 50 ms.
  - "Websites with low VC and high PT were perceived as highly appealing".
  - Prototypicality mattered much more when complexity was low: d = 1.96 at low complexity against 0.24 at high.
  - This supports a plain, familiar frame. Which prototype counts is a question of the users' category (AE-6).
  - The same paper cites Hekkert et al. (2003): novelty is liked only so long as it does not reduce typicality. That favors small, specific signature elements over a novel overall style (AE-10).
- **Aesthetic-usability effect.**
  - The classic correlational findings, Kurosu and Kashimura 1995 and Tractinsky et al. 2000, were not re-opened here.
  - The controlled test by Tuch, Roth, Hornbæk, Opwis and Bargas-Avila (2012, n = 80, an online shop) found that **aesthetics did not change perceived usability, while poor usability lowered post-use aesthetic ratings**. [36]
  - Do not count on looks to cover usability faults. The student test's task errors matter more than its VisAWI means.
- **Calm, low-distraction study tools.**
  - A meta-analysis of the seductive-details effect (Sundararajan and Adesope 2020: 58 studies, more than 7,500 students) found lower learning when interesting but irrelevant material was added. The effect was worse for constant decorations such as static images. [37] This supports "no mascot, no decorative illustration".
  - A kindergarten classroom study (Fisher et al. 2014) is often cited for the same point but does not transfer well to university students. [52]
  - Overlap with area LS.

### AE-9. Distinctiveness without a brand palette: what can carry identity (not load-bearing)

- **Why the current plan has no identity yet.** It removes the usual identity carriers: brand color, custom typeface, illustration and custom motion. What remains is generic by construction, especially under the purple fallback.
- **What it already has.** It contains five product-specific visual elements that no other app has together:
  1. the reading page;
  2. the origin marker ("AI" text label in an outlined container, plus "Edited");
  3. the mastery glyph series (empty circle, question mark, half-filled circle, check, double check);
  4. the numbered source chip;
  5. the one-second anchor outline when a source link opens.
- **Recommendation.** Treat these as the identity and specify them once, precisely, as a small "signature sheet" (see recommendations). Section 3 gives low-cost options that stay inside the plan's rules.

### AE-10. Icon rule conflicts with Material's own conventions (not load-bearing)

- **Navigation conflict.** "Material Symbols only, in one weight and one style (outlined)" conflicts with the Material 3 navigation bar and rail convention. The selected destination uses a **filled** icon on a pill indicator; unselected ones are outlined. [48]
- **Mastery glyph.** The plan's own "half-filled circle" also needs a fill.
- **Fix.** Keep one family and one weight. Allow the Material Symbols FILL axis for selected states and for the mastery series.

### AE-11. OEM and system dark modes can override the reading presets (not load-bearing; overlaps ST)

- **System.** Android 16 QPR2 added an "expanded dark theme". It inverts apps whose theme reports `isLightTheme` as true, and Google advises a native dark theme. [38]
- **Xiaomi.** HyperOS has per-app forced dark mode. [39]
- **Honor.** One project traced invisible text on Honor MagicOS to the OEM forcing a light rendering, and added `android:forceDarkAllowed="false"`. [40]
- **Risk.** A sepia page inverted by the system will look broken.
- **Fix.** Use a proper DayNight theme. Set the attributes so the system never re-colors the reading surface, and test sepia and the green option under each OEM's dark mode.

### AE-12. Typography of the frame (not load-bearing)

- **Google Sans Flex.** It became open source under the OFL in November 2025 but has no Chinese glyphs (search results only). [46]
- **The plan's choice holds.** "System default font, no custom display typeface" is right. It gives MiSans, vivo Sans and similar fonts on Chinese phones and avoids a Latin-only brand face beside Chinese text.
- **Where identity can come from.** The reading font list (Literata, LXGW WenKai) is where the typographic identity can live (AE-9).

---

## 3. Recommendations

**Must**

1. **Replace the fallback.**
   - Generate one fixed light and dark scheme from a low-chroma blue-grey seed with Material Color Utilities `SchemeNeutral`.
   - Use it on Android 11 and older and when device colors are off, and offer "App colors: Follow device / Neutral" in settings.
   - Change the Color > App frame section ("Material's baseline scheme unchanged") and make the decision table row match it.
   - Check every role pair with a contrast tool, as the plan already requires for the reading presets.
2. **Run the student test on the fixed neutral scheme, on a non-Pixel phone if one is available.**
   - This keeps each tester's wallpaper out of the comparison.
   - It also shows the look most likely target users will get (AE-2, AE-3).
   - Change Choosing the final look > The test.
3. **Meet Chinese reading conventions on the reading surface:**
   - justify Chinese, Japanese and Korean body text (inter-character justification on API 35+; plain left alignment is the fallback below that);
   - add a stacked bilingual mode on phones, with each translation under its paragraph.
   - Changes Layout > Alignment rules and the phone reading row of the functional spec. Area LY owns the detail.
4. **Restate the red rule** as applying to the reading surface, charts and fixed markers. Under dynamic color the frame's primary can be red (AE-3).

**Should**

5. **Write a one-page "signature sheet"** fixing the identity elements once:
   - the reading page defaults (font, size, measure, paragraph gap, top margin, title block);
   - the AI and Edited marker container (stroke, corner, label style);
   - the mastery glyph series with FILL steps;
   - the numbered source chip;
   - the anchor-outline timing and color role.
   These are what make the app recognizable; everything else stays stock.
6. **Allow the FILL axis** for selected navigation items and the mastery series (AE-10). Change Motion, icons and imagery > Icons.
7. **Keep experimental and most attention-seeking Expressive pieces off study screens**, and keep the "one primary action per screen" rule. The pieces to exclude are `MaterialShapes`, morphing loading indicators, shape-morphing chips, large flexible app bars and wavy progress on the reader and review screens.
8. **Make an app icon from the product's own glyphs**, for example the half-filled mastery circle or a numbered source chip.
   - Supply a monochrome layer: since Android 16 QPR2 the system otherwise auto-tints icons that lack one. [38]
   - The plan never mentions the launcher icon, yet it is the one place an app's identity is always visible.
9. **Use the student's content as the library's imagery**, with first-page thumbnails of each source, already allowed by the Imagery rule. It gives each library a personal look at zero design cost.
10. **Protect the reading presets from forced dark modes** and test them under HyperOS per-app dark mode and Android's expanded dark theme (AE-11).

**Could**

11. **Offer a fourth reading preset, "Green"** (around #CFE8CC, dark green-grey text, contrast-checked), with highlighter variants.
    - Present it as a comfort option. The evidence for eye benefits is weak (AE-7).
    - Alternatively, include it only if students ask for it in the test.
12. **Set source and card titles in the student's reading font**, while menus and controls keep the system font.
    - This carries the reading identity into the library and costs nothing.
    - It needs an explicit line in Typography, because the current rule is "Interface text: system default font".
13. **Write a short bilingual microcopy guide:**
    - plain, second person;
    - fixed Chinese equivalents for "I don't get this", Hint, Pointer, One step, Full explanation;
    - one sentence per empty state, naming the concrete first action.
    Consistent wording is part of what users recognize.
14. **Make the "Find your font" test a deliberate first-run moment.** It is the one interaction that is clearly this product's own.

---

## 4. Overlaps with other areas (one line each)

- **EV:** the plan's "48 participants, 33% faster" figure does not match Google's public "up to four times faster" page. VisAWI-S (4 items) gives one overall score, not four facets. A published estimate of the smallest meaningful VisAWI difference (arXiv 2305.08945, search result only) is relevant to the 0.5-point rule with 5 to 8 testers.
- **AI:** the untouched baseline purple scheme is a strong "template" signal.
- **LY:** Chinese justification, the stacked bilingual phone mode, and no stable Compose side sheet.
- **LS:** the seductive-details evidence for keeping decoration out.
- **PL:** Huawei (HarmonyOS 5+) and Apple together are about 40% of new phones sold in China, and cannot run the app.
- **OS:** Readest's theme list and font list; Miuix as evidence of local taste.
- **ST:** Material Web is "in maintenance mode pending new maintainers" and has no Expressive components [44], so a web front-end prototype cannot show the planned look. Prototype the look in Compose previews or the Figma kit instead. Also ST: the force-dark attributes.

## 5. What I could not check

- Official statements from Xiaomi, OPPO, vivo or Honor on whether third-party apps receive wallpaper-based dynamic color on HyperOS 3/4, ColorOS 16, OriginOS 6 or MagicOS 10/11. Evidence is anecdotal (AE-2). The cheapest check is to borrow one phone of each brand and open any dynamic-color app.
- TechRadar's ColorOS 13 hands-on page did not load.
- The ColorOS 16 review was seen only as a search result.
- The current reading themes and fonts of WeChat Read, Youdao, Eudic, GoodNotes and Moon+ Reader: no official pages were opened. The Youdao, GoodNotes and Moon+ rows rest on general knowledge.
- The phone-brand share among Chinese university students specifically: no reliable survey found. The Counterpoint figures are shipments to all buyers.
- Kurosu and Kashimura (1995) and Tractinsky et al. (2000) were not re-opened.
- Whether a validated Chinese VisAWI exists: none found. An Arabic adaptation exists. Use the English or German original with a careful translation, and say so in the results.

---

## 6. Sources

1. Android Developers, "Compose Material 3" release notes (1.5.0 stable 18 Nov 2026; 1.6.0-alpha03 16 Dec 2026). https://developer.android.com/jetpack/androidx/releases/compose-material3
2. Android Headlines, "Compose Material 3 Expressive stable, Material 2 deprecated", 2 Dec 2026. https://www.androidheadlines.com/2026/12/compose-material-3-expressive-stable-material-2-deprecated.html
3. 9to5Google (Abner Li), "Google launches Android 17, rolling out now to Pixel", 16 Jun 2026. https://9to5google.com/2026/06/16/google-android-17-pixel-launch/
4. 9to5Google (Abner Li), Android 17 blur, 25 Jan 2026. https://9to5google.com/2026/01/25/android-17-blur/
5. 9to5Google, Material 3 Expressive year-end recap, 27 Dec 2025. https://9to5google.com/2025/12/27/recap-material-3-expressive/
6. Android Authority (Adamya Sharma), Material 3 Expressive features and availability, 16 Dec 2025. https://www.androidauthority.com/google-material-3-expressive-features-changes-availability-supported-devices-3556392/
7. Android Authority (Robert Triggs), opinion piece with reader poll, 15 May 2025. https://www.androidauthority.com/describe-material-3-expressive-3557618/
8. Android Authority (Stephen Schenck), "A lot of you are very upset with Google's Material 3 Expressive design choices", 31 Oct 2025. https://www.androidauthority.com/material-3-expressive-dislike-3608927/
9. Google Design, "Expressive Design: Google's UX Research". https://design.google/library/expressive-material-design-google-research
10. 少数派 sspai (克莱德), "具透｜那究竟什么是 Material 3 Expressive？", 14 Dec 2025. https://sspai.com/post/104595
11. Android Open Source Project, "Material You design" (partner integration, fallback, allowlist). https://source.android.com/docs/core/display/material
12. Android Open Source Project, "Dynamic color" (theme styles, CTS SystemPaletteTest, fallback seed 0xFF1B6EF3). https://source.android.com/docs/core/display/dynamic-color
13. Material Components for Android, `DynamicColors.java` (manufacturer allowlist; Android 13+ always available). https://github.com/material-components/material-components-android/blob/master/lib/java/com/google/android/material/color/DynamicColors.java
14. LocalSend issue #3638, "Dynamic color not working on Xiaomi 15 Ultra (HyperOS)", 24 Oct 2026. https://github.com/localsend/localsend/issues/3638
15. Next Player issue #2038, same report, 24 Oct 2026. https://github.com/anilbeesetti/nextplayer/issues/2038
16. Counterpoint Research, "China smartphone shipments hit 14-year low in Q3 2026", 19 Oct 2026. https://www.counterpointresearch.com/en/insights/china-smartphone-shipments-hit-14-year-low-in-q3-2026
17. GSMArena, "HarmonyOS NEXT won't have Android app support" (search result only). https://www.gsmarena.com/harmonyos_next_wont_have_android_app_support-news-60561.php
18. Android Authority, vivo OriginOS 6 global with an iOS 26-like look, 15 Oct 2025. https://www.androidauthority.com/android-brand-embrace-ios-26-new-update-3603373/
19. GSMArena, "vivo shows off the glassy new look of OriginOS 6", 9 Oct 2025. https://m.gsmarena.com/vivo_shows_off_the_glassy_new_look_of_originos_6-news-69857.php
20. Business Standard, ColorOS 16 review (search result only). https://www.business-standard.com/technology/tech-reviews/coloros-16-review-refinement-forefront-new-advanced%20processing-smarts-oppo-find-x9-pro-125102900563_1.html
21. (number intentionally unused)
22. 9to5Google (Abner Li), "Google Play Books gets Dynamic Color", 1 Apr 2025. https://9to5google.com/2025/04/01/google-play-books-dynamic-color/
23. Readest repository and `themes.ts`. https://github.com/readest/readest and https://github.com/readest/readest/blob/main/apps/readest-app/src/styles/themes.ts
24. Readwise Reader, App Store listing (search result only). https://apps.apple.com/app/id1567599761
25. 9to5Google, NotebookLM app launch, 19 May 2025 (search result only). https://9to5google.com/2025/05/19/notebooklm-app-launch/ ; Android Headlines NotebookLM review (search result only) https://www.androidheadlines.com/?p=1215962
26. AnkiDroid forums: "AnkiDroid 2025 #wrapped" https://forums.ankiweb.net/t/ankidroid-2025-wrapped/68014 ; Expressive FAB request https://forums.ankiweb.net/t/update-the-add-fab-menu-to-follow-the-material-3-expressive-guidelines/69159 (search results)
27. Obsidian forum, "Support Android Material You dynamicColors in Obsidian CSS", 11 Nov 2025. https://forum.obsidian.md/t/support-android-material-you-dynamiccolors-in-obsidian-css/107856
28. Immersive Translate blog, bilingual reading guide, 7 May 2026 (updated 27 May 2026). https://immersivetranslate.com/blog/bilingual-translation-language-learning-immersive-reading-guide/
29. Zhihu, "微信读书还能活多久?" (search result only). https://www.zhihu.com/tardis/jm/ans/2023055660787484056
30. Eudic 欧路词典, App Store listing (search result only). https://apps.apple.com/cn/app/%E6%AC%A7%E8%B7%AF%E8%AF%8D%E5%85%B8-eudic-%E5%A2%9E%E5%BC%BA%E7%89%88/id393670998
31. W3C, "Requirements for Chinese Text Layout" (clreq), Group Note Draft 4 Nov 2026, §6.2.1. https://www.w3.org/TR/clreq/
32. Android API diff level 35, `LineBreaker` (JUSTIFICATION_MODE_INTER_CHARACTER). https://developer.android.com/sdk/api_diff/35/changes/android.graphics.text.LineBreaker
33. Li, Guan, Wu and Bai, "Light green background enhances reading performance in visual display terminal tasks", Frontiers in Psychology 16, 25 Jul 2025. https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2025.1627013/full
34. Reinecke and Gajos, "Quantifying Visual Preferences Around the World", CHI 2014. https://iis.seas.harvard.edu/papers/reinecke14visual.pdf
35. Tuch, Presslaber, Stöcklin, Opwis and Bargas-Avila, "The role of visual complexity and prototypicality regarding first impression of websites", IJHCS 70(11), 2012. https://research.google.com/pubs/archive/38315.pdf
36. Tuch, Roth, Hornbæk, Opwis and Bargas-Avila, "Is beautiful really usable?", Computers in Human Behavior 28(5), 2012. https://research.google/pubs/is-beautiful-really-usable-toward-understanding-the-relation-between-usability-aesthetics-and-affect-in-hci/
37. Washington State University news on Sundararajan and Adesope (2020), "Keep it Coherent: A Meta-Analysis of the Seductive Details Effect", Educational Psychology Review 32(3). https://news.wsu.edu/2020/03/19/seductive-details-inhibit-learning/
38. Android Developers Blog, "Android 16 QPR2 is released", 2 Dec 2025. https://android-developers.googleblog.com/2025/12/android-16-qpr2-is-released.html
39. TechBone, Xiaomi per-app dark mode guide. https://www.techbone.net/xiaomi/smartphone/turn-dark-mode-on-or-off-for-individual-apps
40. AndroDR issue #193, Honor MagicOS invisible-text fix, 18 May 2026. https://github.com/yasirhamza/AndroDR/issues/193
41. Material Color Utilities (scheme variants incl. SchemeNeutral, SchemeMonochrome, SchemeTonalSpot). https://github.com/material-foundation/material-color-utilities
42. androidx source: `PaletteTokens.kt`, `ColorLightTokens.kt`, `ColorScheme.kt` (baseline Primary40 #6750A4, Neutral98 #FEF7FF). https://github.com/androidx/androidx/tree/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3
43. Android Developers, "Enable users to personalize their color experience in your app". https://developer.android.com/develop/ui/views/theming/dynamic-colors
44. Material Web repository README ("in maintenance mode pending new maintainers"). https://github.com/material-components/material-web
45. Miuix, Compose UI library in HyperOS style. https://github.com/compose-miuix-ui/miuix
46. 9to5Google, Google Sans Flex available, 18 Nov 2025 (search result only). https://9to5google.com/2025/11/18/google-sans-flex-font-available/
47. Xiaomi, MiSans font site (search result only). https://hyperos.mi.com/font/en/
48. 9to5Google, Material Design 3 launch coverage (filled icon for active tab), 28 Oct 2021 (search result only). https://9to5google.com/2021/10/28/google-material-design-3/
49. VisAWI instrument page (search result only). https://aupsy.uni-wuppertal.de/en/instrumente/visawi/
50. "Is a Mean Difference of 0.46 Relevant? Towards Determining the Smallest Effect Size of Interest for Visual Aesthetics of Websites", arXiv 2305.08945 (search result only; authors not checked). https://arxiv.org/pdf/2305.08945
51. (Hekkert et al. 2003 is cited through Tuch et al. 2012 [35]; not opened.)
52. Fisher, Godwin and Seltman, Psychological Science 2014 (PubMed, search result only). https://pubmed.ncbi.nlm.nih.gov/24855019/
53. Google Phone community thread on dynamic color on a Redmi phone (search result only). https://support.google.com/phoneapp/thread/249674999/how-to-disable-google-dynamic-color-change?hl=en
54. Project-Monet README (root overlays to add dynamic color to Chinese apps). https://github.com/N3kOk0/Project-Monet
