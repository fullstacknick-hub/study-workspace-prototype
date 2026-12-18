# EV: Evidence and numeric checks

Area question: are the plan's cited findings and numeric conventions accurate and correctly applied?

Reviewed documents: `docs/source/aesthetic-plan.md` and `docs/source/functional-spec.md` (both dated 16 Dec 2026). Checked on 17 Dec 2026. Source numbers in square brackets refer to the list at the end.

## Summary

| # | Item | Status | One-line correction |
|---|---|---|---|
| 1 | Reinecke and Gajos 2014 | Accurate | Add context: website screenshots, 500 ms first impressions. Very plain designs were also rated lower. |
| 2 | Seckler, Opwis and Tuch 2015 | Accurate, wording fix | The facet is "diversity", not "variety". "Structure" meant symmetry and visual complexity, not grid or spacing. |
| 3 | Wallace et al. 2022 | Partly accurate | Each person read 5 of the 16 fonts. The 35% compares each person's fastest and slowest of those 5. Comprehension was near ceiling. The one-minute, three-passage test is not a valid reduction. |
| 4 | Material 3 Expressive study | Accurate, citation incomplete | Cite Bentley et al., CHI 2026 (Google and Ipsos). "46 studies, 18,000+ participants, up to 4x faster" is a separate marketing claim. |
| 5 | VisAWI and the decision rule | Facts partly accurate; rule not defensible | VisAWI-S has 4 items and gives one score, not four facets. With 5 to 8 people, a 0.5-point difference is inside the noise. |
| 6 | Line length and alignment | Partly accurate | Treat 75 (Latin) and 40 (CJK) as maximums. Phones at 17 sp cannot reach the lower bounds. Chinese body text is normally justified, and the plan's rule as written forbids that. |
| 7 | Contrast of presets | Accurate | Light 17.40:1, Sepia 7.51:1, Dark 14.19:1; all pass AA and AAA. A highlighter palette with computed ratios is given below. |
| 8 | 48 dp inline touch targets | Not feasible as written | WCAG 2.5.8 exempts inline targets. Use the line-height marker plus an equivalent 48 dp control and tap tolerance. |
| 9 | Size, line height, paragraph gap | Consistent with conventions; units need fixing | 17 sp equals Read You's default. 1.5 and 1.7 are within the standards. Define the paragraph gap in multiples of font size, and allow up to 2x for WCAG 1.4.12. |
| 10 | No italics for CJK | Accurate | Also name the positive convention: bold (heavier weight) or emphasis dots (着重号). |

Load-bearing results, which would change the plan:

- (a) The font test cannot do what the plan says (item 3).
- (b) The VisAWI decision rule cannot separate variants at this sample size (item 5).
- (c) Line-length minimums are impossible on phones (item 6).
- (d) The alignment rule conflicts with Chinese typesetting (item 6).
- (e) The touch-target rule is infeasible inside text (item 8).
- (f) The contrast numbers and the M3 Expressive figures, both verified (items 4 and 7).

---

## 1. Reinecke and Gajos 2014, "Quantifying visual preferences around the world" (CHI '14, pp. 11-20)

**Plan says:** "Preferred colorfulness and complexity vary strongly between groups, and more education goes with preferring less of both (Reinecke and Gajos, 2014; 2.4 million ratings)".

**Source (full paper read [1], abstract page [2]):**
- Abstract: "we collected 2.4 million ratings of the visual appeal of websites from nearly 40 thousand participants". The method section says "approximately 2.4 million subjective ratings ... from almost 40 thousand participants ... applied to a set of 430 websites". After cleaning, 1,542,166 observations from 32,222 participants remained.
- "the level of colorfulness and visual complexity at which visual appeal is highest strongly varies". The word "strongly" is the authors' own.
- Education: "Education level negatively correlates with preferences for colorful and complex sites." In the summary: "Independent of age, highly educated users prefer less complex and less colorful websites than others."
- Effect sizes for education:
  - Colorfulness: F(7) = 113.04. Peak appeal falls from 6.9 (pre-high school) to 5.0 (PhD) on a 1-9 scale.
  - Complexity: F(7) = 28.80. Peak falls from 4.7 to 4.0 on a 1-10 scale, and the authors note "complexity is less influential".
- Method limits:
  - Participants rated screenshots of websites shown for 500 ms, so these are first impressions.
  - The fixed effects explain little variance (marginal R² = .07, conditional R² = .47).
- Very plain designs are not favored either. The paper concludes "websites with a low to medium complexity, but not extremely low, will appeal to most". The drop from peak appeal to low complexity was Cohen's d = 0.6. The overall colorfulness peak was 6.1 of 9 ("medium to high colorfulness").

**Status:** Accurate. The numbers and both claims match the paper.

**Application caveat:** The finding supports personalisation, which the paper itself recommends ("users should therefore receive designs personalized to their visual preferences"). It does not support making the design as plain as possible. This matters for the plan's tie-break toward the plainer variant (see item 5). One more point belongs to AE: the paper groups China with Asian countries that preferred more colorful sites than Northern Europe, so the country effect and the education effect point in opposite directions for the likely users.

**Suggested wording:** "Preferred levels of colorfulness and visual complexity differ between groups. People with more formal education preferred somewhat less colorful and less complex websites, and very plain sites were also rated below moderately complex ones (Reinecke and Gajos, CHI 2014; about 2.4 million first-impression ratings of 430 website screenshots from nearly 40,000 people)."

## 2. Seckler, Opwis and Tuch 2015 (Computers in Human Behavior 49, 375-389)

**Plan says:** "Layout structure affected perceived simplicity, variety and craftsmanship; color mainly affected perceived colorfulness".

**Source (abstract and highlights from the British Library record [3]):**
- "Five online experiments based upon the screenshots of real-existing websites with a total of N = 194 participants".
- The two "structural factors" were vertical symmetry and visual complexity. The color factors were hue, saturation and brightness.
- "Both structural factors have a great impact on simplicity, diversity and craftsmanship whereas the color factors have a great impact especially on colorfulness. Only complexity affects all facets".
- "websites of high symmetry, low complexity, blue hue, medium brightness or medium and high saturation received the highest overall aesthetics ratings."

**Status:** Accurate in substance, with two wording issues:
- The paper names the facet "diversity". The plan says "variety" here and "diversity" in the VisAWI row. The VisAWI developers' current English page does use "variety" and "artistry" [13], but both papers use "diversity" and "craftsmanship", so pick one pair and use it everywhere.
- "Layout structure" was operationalised as symmetry and amount of visual complexity. Grid, spacing and alignment were not manipulated. The plan's step from "structure matters more than color" to "effort goes to grid, spacing and alignment" is a reasonable design inference, not a tested result.

**Suggested wording:** "In five online experiments with website screenshots (N = 194), structural factors (symmetry and visual complexity) had a broader and stronger effect than color, affecting perceived simplicity, diversity and craftsmanship. Color mainly affected perceived colorfulness (Seckler, Opwis and Tuch, 2015)."

## 3. Wallace et al. 2022 (ACM TOCHI 29(4), article 38, DOI 10.1145/3502222)

**Plan says:** "Readers were 35% faster in their best font than their worst, with comprehension unchanged, and the best font differed by person (Wallace et al., 2022; 352 participants, 16 fonts)". It also proposes "A one-minute test in settings shows three short passages in different fonts, times the reading of each, and suggests the fastest."

**Source (full paper read [4]; procedure confirmed in the study's own code [5]):**
- Abstract: "Participants' reading speeds (measured in words-per-minute (WPM)) increased by 35% when comparing fastest and slowest fonts without affecting reading comprehension. High WPM variability across fonts suggests that one font does not fit all."
- Sample: 500 recruited on Mechanical Turk, 352 left after quality filtering. Ages 18-71, English text, US participants. The authors state the results are not cross-cultural.
- 16 fonts were in the study, but **each participant read only 5**:
  - their preferred font (from a tournament of pairwise comparisons),
  - Times and Noto Sans as controls,
  - two random others.

  The code [5] builds this list, duplicates it, and shuffles it, so each font was read twice in random order. Each passage was split over two screens of roughly 70-90 words, which gives up to four speed measurements per font. Fonts were size-normalised, with line spacing 1.5 and a fixed-width text box.
- The 35% is "fastest compared to their slowest font ... out of the five fonts tested". The averages were 314 vs 232 WPM, and the preferred font averaged 275 WPM.
- Comprehension: median about 90%. The authors note "minimum variation in scores, so there is lower sensitivity in the hypothesis testing", and the font effect was not significant (p = 0.411). "Unchanged" therefore means "no detectable difference near ceiling".
- Preference: participants read fastest in their preferred font about 20% of the time, "precisely at chance level". 73% expected their preferred font to be fastest.
- At the population level, font was not a significant predictor of WPM for all participants (p = 0.197). It was significant for those 35 and older.
- Noise and order effects:
  - The second screen of a passage was read about 39 WPM faster than the first.
  - Speed rose by about 1.6 WPM per passage (learning).
  - The authors call their WPM calculation "rough" and say it "can introduce noisy data".
  - They call their Cohen's d analysis a "rough sanity check".
- The authors' own conclusions: "Finding the best font for an individual is an open question worth exploring", and matching a reader to a font "is presently time-consuming". They do not report a test-retest check that a person's fastest font stays fastest.
- Follow-up: Cai, Wallace et al., DIS '22 [7], trained a ranking model (FontMART) on 252 participants. In the search summary of Adobe's blog, it picks fonts about 23 WPM faster than a random font. Adobe's 2022 blog [6] restates the preference-performance mismatch: fastest about 14% faster than preferred, and 73% believed their preferred font would be fastest. I found no published replication with Chinese readers, Chinese fonts, or second-language readers.

**Status:** Partly accurate.
- 352 participants, 35%, the comprehension result and "best font differs by person" all match the abstract.
- "16 fonts" is misleading without "each read 5".
- None of the plan's Latin fonts except Noto Sans were tested (study fonts included Times, Garamond, Montserrat and Avenir Next).
- The 35% is a maximum-minus-minimum of noisy averages, so part of it is measurement noise. A rough estimate (see the method notes): if per-screen noise is 45-62 WPM, the expected spread between the fastest and slowest of 5 fonts from noise alone is about 52-72 WPM, or 23-31% of 232 WPM. This is my estimate from the paper's variance figures, not the authors' claim. It means the size of the true per-person effect is uncertain.

**Is a one-minute test with three passages a valid reduction?** No. Three reasons:

1. **One measurement per font.** One short passage per font is below even the paper's design of up to four screens per font.
2. **Passage and order are confounded with font.** Passage difficulty and the learning effect (later passages read faster) are mixed with the font effect unless passages and order are rotated.
3. **The noise is large relative to plausible true differences.** A simple simulation (6,000 runs per cell; method notes below) gives the probability of picking the truly fastest of 3 fonts:

| Design | True per-person font SD (WPM) | Noise per screen (WPM) | P(pick true fastest) | Chance |
|---|---|---|---|---|
| 3 fonts x 1 screen (plan) | 10 / 20 / 30 | 62 | 38% / 44% / 50% | 33% |
| 3 fonts x 1 screen (plan) | 10 / 20 / 30 | 45 | 41% / 50% / 57% | 33% |
| 3 fonts x 4 screens | 20 | 45-62 | 56-62% | 33% |
| 2 fonts x 6 screens (paired) | 20 | 45-62 | 72-76% | 50% |

With the plan's design, the suggestion is right less than half the time unless true differences are large. There is no comprehension check, so a student who skims "wins" with whichever font they skimmed. For Chinese text there is no comparable evidence at all.

**Suggested wording (finding):** "In an online study of 352 English-speaking US adults, each person read in 5 of 16 fonts. On average they read 35% faster in the fastest of their 5 fonts than in the slowest, comprehension did not measurably differ, the fastest font varied between people, and their preferred font was no more likely than chance to be their fastest (Wallace et al., ACM TOCHI 2022)."

**Suggested wording (feature):** "Compare two fonts. The student reads 4 short passages in each of two fonts, alternating (A B B A A B B A) with rotated passages. A one-line comprehension question follows each passage. The app suggests a switch only if one font is faster in at least 3 of the 4 pairs with no drop in answers, and presents this as a suggestion. About 5 minutes. Latin script only until tested with Chinese." Alternatively, drop the test from version 1 and keep plain font choice. The LS and PL areas own the decision. This report only shows that the one-minute version is not supported.

## 4. Google's Material 3 Expressive research

**Plan says:** "In Google's study of 48 participants, users fixated on the correct element 33% faster in designs following Material 3 Expressive (Google Research). This is Google testing its own system."

**Source:**
- The peer-reviewed paper is Bentley, Schmidt (Google), Sheehan, Gallardo and Wang (Ipsos), "Usability Hasn't Peaked: Exploring How Expressive Design Overcomes the Usability Plateau", CHI '26, pp. 1-14, DOI 10.1145/3772318.3790373. Authors and DOI were confirmed in Crossref [8b].
- Abstract (Google Research page [8a]): "Through a study with 48 diverse participants completing tasks in 10 different applications, we found that in designs created following Material 3 Expressive guidelines, users fixated on the correct screen element for a task 33% faster, completed tasks 20% faster, and rated experiences more positively compared to versions designed using the previous Material design system."
- Secondary detail from Nielsen's UX Tigers roundup [9], which I could not check against the paper because the ACM page returned 403:
  - eye-tracking glasses, in Chicago;
  - time to first fixation 2.40 s to 1.60 s; task time 5.92 s to 4.75 s;
  - age 45+ fixation 4.11 s to 1.69 s;
  - single-tap tasks on first exposure, in Google's own apps.
- The "46 studies, 18,000+ participants" figure is separate and comes from Google Design's article [10]: "Through 46 separate research studies with hundreds of designs, and more than 18,000 participants from around the world". It also says "Participants were able to spot key UI elements up to four times faster in the M3 Expressive designs", and gives "up to 87%" preference among 18-24-year-olds. The article has no byline or methods and is not peer-reviewed.
- Android's design page [11] adds a caveat worth quoting in the plan: "a strong minority of users preferred calmer, less intense versions."

**Status:** Accurate. The 48 / 33% figures are real and come from a peer-reviewed CHI 2026 paper.

**Corrections:**
- Cite it as Bentley et al., CHI 2026 (Google and Ipsos), not as "Google Research".
- Do not mix in the "up to 4x" figure, which is a different and less documented measure.
- The study compared whole app redesigns against shipping versions. It did not test the plan's rule of "expressive styling for navigation and primary actions only". That rule is a reasonable restriction but is not what was measured.

**Suggested wording:** "In a CHI 2026 study by Google and Ipsos (48 participants, single-step tasks in 10 Android apps, shipping Material 3 versions versus Material 3 Expressive redesigns), participants fixated on the correct element 33% faster and finished tasks 20% faster (Bentley et al., 2026). This is Google evaluating its own system with its own redesigns. Google also reports that a strong minority of users prefer calmer versions."

## 5. VisAWI, VisAWI-S, and the decision rule

**Plan says:** VisAWI "measures four facets: simplicity, diversity, colorfulness, craftsmanship (Moshagen and Thielsch, 2010)". Students "fill in the short VisAWI". Decision: "The variant with the higher mean VisAWI score is adopted. If the means differ by less than half a point on the seven-point scale, Variant A is adopted." Five to eight students.

**Source:**
- Developer page [13]: "the VisAWI with 18 questions and the short version VisAWI-S with 4 questions". Developed over "ten studies with over 4000 respondents".
- Original: Moshagen and Thielsch (2010), *IJHCS* 68, 689-709. Short form: Moshagen and Thielsch (2013), *Behaviour & Information Technology* 32(12), 1305-1311 [13][15].
- VisAWI-S English form [14]: a 1-7 scale from "strongly disagree" to "strongly agree", with four items:
  - "Everything goes together on this site."
  - "The layout is pleasantly varied."
  - "The color composition is attractive."
  - "The layout appears professionally designed."
- One item comes from each facet, and the short form is scored as a single overall value. Per the search summary of the 2013 paper, the authors describe it as capturing "a single dimension".
- Benchmark: "For completely new websites, we have defined a critical threshold value of 4.5 - if this is exceeded, a website is more likely to be rated positively" [13]. The cut point comes from ROC analysis (Hirschfeld and Thielsch, *Ergonomics* 2015 [17]); I saw only the record, not the full text.
- Languages: "Currently in German and English" [13]. I found no validated Chinese version.
- Smallest meaningful difference: Brühlmann's preprint [18] (arXiv 2305.08945, not peer-reviewed, N = 249) estimates the smallest subjectively experienced difference on VisAWI-S at about 0.4 (6.58% of the scale). The paper converts this to 0.46, though dividing by the 1-7 range of 6 gives about 0.39. It warns that the estimate depends on the stimuli, and that "the interpretation that a difference below this effect size is not relevant or not noticeable by users is not permitted." Single-site rating SDs in that paper are about 1.1.

**Status:**
- **Facts: partly accurate.** The long form has four facets, but the short form the plan uses yields one score. "The final look is chosen by a scored student test" therefore rests on one overall aesthetics number, not four facets.
- **The wording targets websites.** Changing "this site" to "this app" and translating into Chinese means using an unvalidated version. That is acceptable for an internal test but should be stated.
- **Decision rule: not defensible as a test.** The 0.5 threshold happens to sit near the 0.4-0.46 smallest-meaningful-difference estimate, but with 5 to 8 people the uncertainty is much larger than 0.5. Assuming the SD of within-person differences is 0.8 to 1.2 (an assumption; I found no published value), the 95% confidence half-width of the mean paired difference is:

| n | SD 0.8 | SD 1.0 | SD 1.2 |
|---|---|---|---|
| 5 | 0.99 | 1.24 | 1.49 |
| 8 | 0.67 | 0.84 | 1.00 |
| 16 | 0.43 | 0.53 | 0.64 |

  Reliably detecting a 0.46 difference (80% power, two-sided alpha .05) needs about 26, 39 or 55 paired participants for SD 0.8, 1.0 or 1.2. A 7-of-8 split in preference gives a two-sided sign-test p of 0.07. Five to eight users are the right number for finding usability problems: Nielsen [19] says five users find about 85% of problems, and recommends "Quantitative Studies (usability metrics): Test 20 Users". They are not enough for choosing between two designs by score.

**More defensible small-sample design (fits 8 students):**
1. **Within-subjects, fully counterbalanced.** Order (A then B, B then A) crossed with two equivalent task sets (different paragraphs and cards), so no variant gets the second, easier attempt. Four sequences times 2 people = 8 participants.
2. **Write success criteria for each task before the sessions.** Record success (yes, partial, no), time on task, errors, and assists. Report counts and medians, not significance tests.
3. **After each variant:** VisAWI-S (adapted wording, Chinese translation back-translated), one difficulty rating, and "what would you change".
4. **At the end:** forced-choice preference with a reason.
5. **Severity-rated issue list,** merged across participants.
6. **Pre-written decision rule:**
   - Adopt B only if it has no more severe issues than A, task success is no worse, and at least 7 of 8 participants prefer it or rate it higher on VisAWI-S.
   - Otherwise adopt A.
   - State in the report that this is a decision heuristic, not a statistical test, and give the observed differences with their confidence intervals.
   - Also report each variant's VisAWI-S mean against the 4.5 threshold, as a check that neither look is poor.

**Suggested wording:** "VisAWI (Moshagen and Thielsch, 2010) has 18 items in four facets: simplicity, diversity, colorfulness and craftsmanship. The short form VisAWI-S (2013) has 4 items rated 1-7 and gives one overall score; its authors treat 4.5 as the level above which a new site is more likely to be rated positively. With 5 to 8 students the score is descriptive. The decision rests on task results and severe issues, with a pre-written rule that defaults to Variant A."

## 6. Line length and alignment

**Plan says:**
- "Latin scripts: 55 to 75 characters per line. Chinese, Japanese, Korean: 25 to 40 characters."
- "Text is left-aligned for left-to-right scripts and never justified."
- Phone side margin 16 dp; default size 17 sp.

**Source:**
- **Latin.**
  - The Nanavati and Bias review [24] says "Research has led to recommendations that line length should not exceed about 70 characters per line", and that "both very short and very long lines slow down reading".
  - WCAG 2.2 SC 1.4.8 (AAA) requires a mechanism so that "Width is no more than 80 characters or glyphs (40 if CJK)" [22][23].
  - On small displays, Atilgan, Xiong and Legge (PNAS 2020) found that normally sighted readers need only 13 characters per line to reach 80% of maximum reading speed (press release [25]).
  - The often-quoted "55 cpl" result is usually attributed to Dyson and Haselgrove (2001). I could not open that paper; search results suggest the clearest 55 cpl result is in Dyson and Kipping [26]. I treat it as unverified.
- **CJK.**
  - jlreq [21]: "The best line length (number of characters per line) is around 52 characters, maximum, in vertical writing mode, and 40 characters, maximum, in horizontal writing mode."
  - clreq [20] gives no characters-per-line number; it says to specify line length as a multiple of the font size.
  - A small preference study (Gao and Han [27]) found 76 characters preferred for Chinese technical text on desktop, adjusted by participants themselves.
  - I found no reading-speed study that establishes a lower bound of 25 for Chinese on screens.
- **Phone arithmetic** (PowerShell; the emulator AVD is 1080 x 2400 at 420 dpi, so 411 dp wide). With 16 dp margins at 17 sp:

| Screen width | Column | Chinese chars per line (1 em each) | Latin chars per line (average glyph 0.45-0.50 em, an assumption) |
|---|---|---|---|
| 360 dp | 328 dp | 19.3 | 39-43 |
| 393 dp | 361 dp | 21.2 | 42-47 |
| 411 dp | 379 dp | 22.3 | 45-50 |

  66 Latin characters at 17 sp need about 561 dp of column, and 35 Chinese characters need about 595 dp. On every phone in portrait, the plan's lower bounds (55 Latin, 25 CJK) cannot be met at the default size. They become harder still at larger sizes and with Android 14+ font scaling up to 200% [32].
- **Alignment.** clreq [20]: "the body text in Chinese books are rarely left-aligned, and instead should be justified", and "Justified text alignment is an important feature of Chinese composition." Horizontal Chinese is a left-to-right script, so the plan's rule as written ("never justified" for left-to-right scripts) would forbid normal Chinese setting. Readest, an app the plan names, defaults CJK books to full justification with a 2-character indent, paragraph gap 1 and line height 1.6. Its mobile default for other text is not justified [34]. WCAG 1.4.8 (AAA) asks for a way to make text unjustified, which a user setting satisfies.

**Status:** Partly accurate. The upper values (75 Latin, 40 CJK) agree with the conventions and standards. The lower values are not evidence-based and cannot be met on phones. The alignment rule is wrong for Chinese.

**Suggested wording:**
- "Maximum line length: about 75 characters for Latin text and 40 for Chinese, Japanese and Korean (WCAG 1.4.8 sets 80 and 40 as upper limits; jlreq gives 40 as the maximum for horizontal Japanese). On phones the column is the screen width minus margins. At the default size that gives about 40-50 Latin or about 20 Chinese characters, which is expected."
- "Latin text is left-aligned with a ragged right edge and is never justified. Chinese and Japanese body text is justified, with a 2-character first-line indent for Chinese (clreq), and the reader can switch it to unjustified."

The bilingual tablet column's "may drop to 40" is fine. LY owns the column and margin values; ST owns how justification is done in Compose.

## 7. Contrast of the reading presets

Computed in PowerShell with the WCAG 2.2 relative-luminance formula [22]:
- Linearise each channel: c <= 0.04045 gives c/12.92, otherwise ((c+0.055)/1.055)^2.4.
- L = 0.2126 R + 0.7152 G + 0.0722 B.
- Ratio = (L1 + 0.05) / (L2 + 0.05).

| Preset | Text | Background | L text | L background | Ratio | AA 4.5 | AAA 7 |
|---|---|---|---|---|---|---|---|
| Light | #1A1A1A | #FFFFFF | 0.0103 | 1.0000 | **17.40:1** | pass | pass |
| Sepia | #5B4636 | #F4ECD8 | 0.0687 | 0.8418 | **7.51:1** | pass | pass |
| Dark | #E0E0E0 | #121212 | 0.7454 | 0.0060 | **14.19:1** | pass | pass |

Provenance worth recording:
- Sepia is exactly Firefox for Android's Reader View sepia: `color: #5b4636; background-color: #f4ecd8` [36].
- Dark matches Material 2's dark baseline: surface #121212, high-emphasis text at 87% white, which is #E0E0E0. This comes from search results [37]; the page itself did not render for me.

**Status:** Accurate. All pass, so "to be checked with a contrast tool" can be marked done.

### Highlighter colors

**Constraint (text must stay at 4.5:1 or better on the highlight):**
- Light: highlight luminance at least 0.2215 (L* at least 54).
- Sepia: at least 0.4842 (L* at least 75; the page is L* 93.5).
- Dark: at most 0.1268 (L* at most 42).

**Method:**
- Color-vision deficiency was simulated with the Machado, Oliveira and Fernandes (2009) severity-1.0 matrices on linear RGB. The matrix values were checked against the authors' page [38].
- Pairwise difference is CIEDE2000. My implementation reproduced the standard published test pairs (for example 2.0425 and 27.1492) to four decimals; I used those test values from memory and did not re-open the source.
- To keep the pairs that deficient vision confuses apart, the colors are also separated by lightness: yellow and blue lighter, green and pink darker. Protan and deutan confuse yellow/green and blue/pink; tritan confuses green/blue and yellow/pink.

| Preset | Yellow | Green | Blue | Pink |
|---|---|---|---|---|
| Light (text #1A1A1A) | #FFF07A, 14.92:1 | #86C98A, 8.90:1 | #CCE4FA, 13.30:1 | #F09ABB, 8.32:1 |
| Sepia (text #5B4636) | #F6E08E, 6.73:1 | #AEC593, 4.72:1 | #D5E1EA, 6.65:1 | #E3AFBA, 4.68:1 |
| Dark (text #E0E0E0) | #6A5E22, 4.91:1 | #1B4026, 8.80:1 | #335A80, 5.46:1 | #4E2240, 9.78:1 |

Smallest pairwise CIEDE2000 among the four highlights:

| Preset | Normal | Protan | Deutan | Tritan |
|---|---|---|---|---|
| Light | 24.3 | 14.5 | 14.3 | 13.3 |
| Sepia | 16.6 | 10.4 | 11.4 | 9.5 |
| Dark | 22.6 | 15.2 | 15.6 | 12.7 |

Notes:
- Sepia is the weak preset because its allowed lightness band is narrow (L* 75 to 93). If testing shows confusion, darkening the sepia text to #4A3A2C (9.23:1 on #F4ECD8) widens the band to L* 68 or above.
- None of these fills reach 3:1 against the page background. Light yellow on white is 1.17:1, though about 26 CIEDE2000 units apart. Meeting both 3:1 against the page and 4.5:1 for text is possible only with mid-grey fills (Light needs L* 54-62), which read poorly.
- So follow the plan's own rule that color is never the only signal. When a highlight is selected, show its user-given name in the toolbar and notes list. Offer an optional pattern per color, such as solid, dashed, dotted or double underline.
- These hex values are a starting proposal, to be checked on a real device in sunlight and at night.

## 8. Touch targets inside running text

**Plan says:** "Every tappable element is at least 48 by 48 dp, including anchor markers inside running text."

**Source:**
- Android [29]: "we recommend that each interactive UI element have a focusable area, or touch target size, of at least 48dpx48dp. Larger is even better."
- Compose [30]: "set the minimum size to 48dp to correctly follow the Material Design accessibility guidelines."
- WCAG 2.2 SC 2.5.8 Target Size (Minimum), AA [22]: "at least 24 by 24 CSS pixels, except when: ... Inline: The target is in a sentence or its size is otherwise constrained by the line-height of non-target text". The "Equivalent" exception also applies: "The function can be achieved through a different control on the same page that meets this criterion".

**Check:**
- At 17 sp with line height 1.5, the line pitch is 25.5 dp.
- A 48 dp tall target is 1.9 lines. It either pushes the line apart, giving uneven leading on every line with a marker, or overlaps the lines above and below, so taps hit neighbouring markers and selection.

**Status:** Not feasible as written, and not required by WCAG for inline targets.

**Correct technique:**
1. Keep the marker inline at the line's height, using `LinkAnnotation` in Compose `Text` [31] or a clickable span, so it is exposed to TalkBack as a link.
2. Add tap tolerance: on a tap that misses all glyphs, pick the nearest marker within about 12 dp, using the text layout's bounding boxes.
3. Provide an equivalent 48 dp control: the paragraph's sources listed in the selection toolbar, the side pane or sheet, or a margin button for the paragraph. This also satisfies WCAG's "Equivalent" exception.
4. Keep 48 dp for every chip, button and list item outside running text.

ST owns the Compose details.

**Suggested wording:** "Buttons, chips and list items are at least 48 by 48 dp. Source markers inside running text keep the line's height (WCAG 2.2's inline exception), accept taps within about 12 dp, and every paragraph's sources are also reachable through a 48 dp control."

## 9. Default size, line height, paragraph gap

**Plan says:** size 17 sp (12-28); line height 1.5 Latin (1.2-2.0) and 1.7 CJK (1.4-2.2); paragraph gap "0.75 of a line" (0.5-1.5).

**Conventions found:**
- **Material 3 type scale** (androidx tokens [33]): Body Large 16 sp on a 24 sp line (1.5), Body Medium 14/20, Body Small 12/16.
- **Read You** [35]: reading text size defaults to **17**, the same as the plan.
- **Readest** [34]: 16 px with line height 1.4 and paragraph margin 0.6. CJK defaults are line height 1.6, paragraph margin 1, 2-character indent, justified.
- **WCAG 1.4.8 (AAA):** line spacing "at least space-and-a-half within paragraphs, and paragraph spacing is at least 1.5 times larger than the line spacing" [23].
- **WCAG 1.4.12 (AA):** content must survive line height of 1.5x the font size and "Spacing following paragraphs to at least 2 times the font size" [22].
- **clreq** [20]: line gap "between 50% and 100% of the height of the character frame", which means line height 1.5-2.0, and "Increasing the line gap beyond the font size does not improve the reading experience."
- **jlreq** [21]: line gap between half-em and one em, with "one em spacing or close to it is more appropriate when the line length is longer than 35 characters".
- **Chinese smartphone study** (Zhu et al., Interacting with Computers 2021 [28]; 115 participants, 5.9-inch phone): font size and line spacing (1.25, 1.5, 2) both affected reading time, and larger spacing was more comfortable at medium and large sizes.

**Status:** Consistent with conventions; no direct evidence for 17 versus 16.

**Fixes:**
1. "0.75 of a line" is ambiguous. Express the gap in multiples of font size (em). The default 0.75 x line height of 1.5 is about 1.1 em.
2. Let the range reach at least 2 em (WCAG 1.4.12).
3. CJK line height: 1.7 is inside clreq's 1.5-2.0. The lower end of the range (1.4) is below the norm, and the upper end (2.2) is beyond what clreq says helps. 1.5-2.0 is the defensible range.
4. On phones, Chinese lines are about 20 characters, so the lower half of the range suits them.
5. Add the Chinese 2-character first-line indent (clreq: "Chinese publications usually apply 2-em wide first-line indents").
6. In Compose, set line height as a multiple of font size (`em`), not of the font's own line spacing, because CJK fonts carry larger built-in line spacing. ST owns this.

## 10. "No italics for CJK" and emphasis conventions

**Source:**
- clreq [20] section 5.3.1 "Emphasis marks 着重号": "For horizontal writing mode, emphasis marks are placed under the characters ... Both U+25CF BLACK CIRCLE [●] or U+2022 BULLET [•] can work as emphasis marks."
- clreq also says: "In body text, characters in Hei style with thicker strokes typically indicate emphasis."
- Most CJK fonts have no italic, and renderers fake one by slanting. A CSS working-group thread [39] calls italicised CJK "technically ... an error, at least as far as native conventions go."

**Status:** Accurate.

**Suggested wording:** "No italic or slanted text for Chinese, Japanese or Korean, since these fonts have no italic and the system would fake it. Emphasis in Chinese uses a heavier weight, or emphasis dots under the characters (着重号) where the renderer supports them. Bold marks terms on first definition in every script."

Android has no built-in span for emphasis dots, so they need custom drawing (ST). AE and ST should confirm that LXGW WenKai ships a bold or medium weight before relying on bold.

---

## Overlaps (left to other areas)

- **AE:** the Chinese-country colorfulness result versus the education result.
- **LY:** column, margin and width-class values that follow from item 6.
- **ST:** Compose justification, `em` line height, emphasis dots, link hit-testing.
- **PL and LS:** whether "Find your font" stays in version 1.
- **OS:** Readest and Read You defaults as references.

## What I could not verify

- The full ACM text of Bentley et al. 2026 (HTTP 403). The figures come from the Google Research abstract and Crossref; method details come from a secondary blog.
- The Moshagen and Thielsch 2013 reliability figures and VisAWI-S benchmark tables. The PDFs were downloaded but not read, to save context; facts are from the developer page and the form.
- The full text of Hirschfeld and Thielsch 2015.
- Dyson and Haselgrove 2001's 55 cpl attribution.
- The Material 2 dark-theme page, which did not render. Its values come from search results.
- Adobe's blog figures, seen only in search summaries.

## Method notes

- **Contrast and highlighter checks:** PowerShell script at `C:\Users\User\AppData\Local\Temp\claude\s\558342855850\scratchpad\hl.ps1`, covering WCAG luminance, Machado CVD simulation and CIEDE2000.
- **Font-test simulation:** `C:\Users\User\AppData\Local\Temp\claude\s\558342855850\scratchpad\fontsim.ps1`.
  - Model: per-person true font effects drawn from N(0, tau^2), plus independent per-screen noise N(0, sigma^2).
  - sigma of 45-62 WPM is my estimate from the paper's mixed-model figures (conditional R² about 0.65, per-font SD about 90-121 WPM). If the model residual includes genuine person-by-font differences, real noise is lower and the test does somewhat better than shown.
  - The model ignores order and passage effects, which would make the plan's version worse.
- **Sample-size figures:** normal approximation for a paired design, plus 2. The SD of within-person VisAWI-S differences (0.8-1.2) is assumed, not sourced.

## Sources

1. Reinecke, K. and Gajos, K. Z. (2014). Quantifying Visual Preferences Around the World. CHI '14, 11-20. Full PDF read. https://kgajos.seas.harvard.edu/papers/reinecke14visual.pdf
2. Abstract page. https://eecs.harvard.edu/~kgajos/papers/2014/reinecke14visual.shtml
3. Seckler, M., Opwis, K. and Tuch, A. N. (2015). Linking objective design factors with subjective aesthetics. Computers in Human Behavior 49, 375-389. DOI 10.1016/j.chb.2015.02.056. Abstract from British Library record. https://eld.bl.uk/catalog/100055952999_0x000001
4. Wallace, S. et al. (2022). Towards Individuated Reading Experiences: Different Fonts Increase Reading Speed for Different Individuals. ACM TOCHI 29(4), 38. Full PDF read. https://jeffhuang.com/papers/Readability_TOCHI22.pdf
5. Study code and materials. https://github.com/virtual-readability-lab/tochi-paper-materials-towards-individuated-reading
6. Adobe blog (2022), The need to personalize fonts for each individual reader (search result only). https://blog.adobe.com/en/publish/2022/05/10/the-need-to-personalize-fonts-for-each-individual-reader
7. Cai, T., Wallace, S. et al. (2022). Personalized Font Recommendations: Combining ML and Typographic Guidelines to Optimize Readability. DIS '22. DOI 10.1145/3532106.3533457 (search results). https://research.adobe.com/publication/personalized-font-recommendations-combining-ml-and-typographic-guidelines-to-optimize-readability/
8. (a) Bentley, F., Schmidt, L. L., Sheehan, A., Gallardo, B. and Wang, Y. (2026). Usability Hasn't Peaked. CHI '26. Google Research page with abstract: https://research.google/pubs/usability-hasnt-peaked-exploring-how-expressive-design-overcomes-the-usability-plateau/ (b) Crossref metadata: https://api.crossref.org/works/10.1145/3772318.3790373 (c) ACM DOI (403 for me): https://dl.acm.org/doi/10.1145/3772318.3790373
9. Nielsen, J. UX Roundup, 31 Aug 2026 (secondary). https://www.uxtigers.com/post/ux-roundup-20260831
10. Google Design, Better, Easier, Emotional UX (Material 3 Expressive research). https://design.google/library/expressive-material-design-google-research
11. Android Developers, Benefits of expressive design. https://developer.android.com/design/ui/wear/guides/get-started/benefits
12. Dezeen (2025), Google ushers in age of "expressive" interfaces (search result). https://www.dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/
13. VisAWI developer page (University of Wuppertal). https://aupsy.uni-wuppertal.de/en/instrumente/visawi/
14. VisAWI-S English form. http://www.thielsch.org/download/VisAWI/VisAWI-S_English.pdf
15. Moshagen, M. and Thielsch, M. T. (2013). A short version of the visual aesthetics of websites inventory. BIT 32(12), 1305-1311 (record). https://ideas.repec.org/a/taf/tbitxx/v32y2013i12p1305-1311.html
16. Moshagen, M. and Thielsch, M. T. (2010). Facets of visual aesthetics. IJHCS 68, 689-709 (PDF link from developer page, not read). http://www.thielsch.org/download/paper/moshagen_2010.pdf
17. Hirschfeld, G. and Thielsch, M. T. (2015). Establishing meaningful cut points for online user ratings. Ergonomics 58(2), 310-320 (record). https://www.hsbi.de/publikationsserver/record/468
18. Brühlmann, F. (2023). Is a Mean Difference of 0.46 Relevant? arXiv 2305.08945 (preprint, not peer-reviewed). https://arxiv.org/abs/2305.08945
19. Nielsen, J. (2000). Why You Only Need to Test with 5 Users. https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/
20. W3C, Requirements for Chinese Text Layout (clreq), Group Note Draft 4 Nov 2026. https://www.w3.org/TR/clreq/
21. W3C, Requirements for Japanese Text Layout (jlreq). https://www.w3.org/TR/jlreq/
22. W3C, WCAG 2.2. https://www.w3.org/TR/WCAG22/
23. W3C, Understanding SC 1.4.8 Visual Presentation. https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html
24. Nanavati, A. A. and Bias, R. G. (2005). Optimal Line Length in Reading: A Literature Review. Visible Language 39(2). https://journals.uc.edu/index.php/vl/article/view/5765
25. Atilgan, N., Xiong, Y.-Z. and Legge, G. E. (2020). Reconciling print-size and display-size constraints on reading. PNAS (press release). https://www.eurekalert.org/news-releases/725933
26. Dyson, M. C. and Kipping, G. J. The Effects of Line Length and Method of Movement on Patterns of Reading from Screen. Visible Language (search result only; abstract not opened). https://journals.uc.edu/index.php/vl/article/view/5671. Dyson and Haselgrove (2001), IJHCS 54, 585-612, is often cited for 55 cpl; I did not open it and have no URL for it.
27. Gao and Han (2019). Initial Exploration of Ideal Line Length for Chinese Technical Text. https://research.utwente.nl/en/publications/initial-exploration-of-ideal-line-length-for-chinese-technical-te/
28. Zhu et al. (2021). Effects of the Font Size and Line Spacing of Simplified Chinese Characters on Smartphone Readability. Interacting with Computers. DOI 10.1093/iwc/iwab020 (abstract via Crossref). https://api.crossref.org/works/10.1093/IWC/IWAB020
29. Android Developers, Make apps more accessible. https://developer.android.com/guide/topics/ui/accessibility/apps
30. Android Developers, Compose accessibility API defaults. https://developer.android.com/develop/ui/compose/accessibility/api-defaults
31. Android Developers, Compose text user interactions (LinkAnnotation). https://developer.android.com/develop/ui/compose/text/user-interactions
32. Android Developers, Android 14 features (non-linear font scaling to 200%). https://developer.android.com/about/versions/14/features
33. androidx Material 3 TypeScaleTokens.kt. https://github.com/androidx/androidx/blob/HEAD/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/TypeScaleTokens.kt
34. Readest default settings (constants.ts). https://github.com/readest/readest/blob/HEAD/apps/readest-app/src/services/constants.ts
35. Read You reading-text preferences. https://github.com/ReadYouApp/ReadYou/blob/HEAD/app/src/main/java/me/ash/reader/infrastructure/preference/ReadingTextFontSizePreference.kt
36. Firefox for Android Reader View CSS. https://github.com/mozilla-firefox/firefox/blob/HEAD/mobile/android/android-components/components/feature/readerview/src/main/assets/extensions/readerview/readerview.css
37. Material Design 2, Dark theme (search result; page did not render). https://m2.material.io/design/color/dark-theme
38. Machado, Oliveira and Fernandes (2009), CVD simulation matrices. https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html
39. W3C www-style mailing list, Sep 2011 (Lommel on CJK italics; search result). https://lists.w3.org/Archives/Public/www-style/2011Sep/0362.html
