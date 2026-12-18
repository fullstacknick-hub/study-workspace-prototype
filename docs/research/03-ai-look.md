# AI: avoiding the AI-generated look, in visuals and words, while labeling AI honestly

Area AI · research report for the planned Android study app · written 17 December 2026

Question: how can the app, and its web prototype, avoid looking AI-generated, both visually and in its words, while staying honest about its AI features?

Method. I read both source documents in full, then checked current sources on the web and in GitHub: the `frontend-design` skill in github.com/anthropics/skills (all four commits of its history), Anthropic's and OpenAI's public frontend guidance, Nielsen Norman Group (NN/g) articles, Google's sparkle-icon research, Microsoft's HAX guidelines, the Google PAIR Guidebook, Apple's Human Interface Guidelines (HIG) page on generative AI, the Shape of AI pattern library, peer-reviewed and preprint studies on AI labels, and the Material 3 color tokens in the androidx source. Every source in the list at the end was opened or seen in a search result. Things I could not check are marked in the text and collected under "Not verified".

---

## Short answer

1. **The plan already avoids most visual tells**: no gradients, no mascot, no decorative illustration, no custom display font, no all-caps labels, standard icons, text label instead of a sparkle. That approach (platform conventions plus the student's own material) is the most durable defense, because the specific "AI looks" change every few months (AI-2).
2. **One gap matters most: the purple fallback.** "Material's baseline scheme unchanged" means primary #6750A4 and lavender-tinted surfaces (#FEF7FF light, #141218 dark). Android's own design guide says to create a static fallback scheme "otherwise, the system uses the baseline purple color scheme". The web prototype has no dynamic color at all, so every prototype screen, screenshot and competition demo would show that purple (AI-1).
3. **The text label instead of a sparkle is well-founded**, though not for the reason usually given. Google's 2,000-person research shows users now do read the sparkle as "Google AI". The stronger reasons are that the sparkle says nothing about what the AI did, and on Android it suggests Google's AI when the app uses a third-party model (AI-3).
4. **The origin markers need two wording changes.** Replace the bare "AI" with the AI's role ("AI translation", "AI hint"), and replace "Edited" with "Edited by you" (AI-4, AI-5). Keep each label next to its source chips: students mark down feedback they know is AI-made, but source lists and visible student edits reduce that penalty (AI-6).
5. **Words give away AI faster than visuals.** Students who use LLMs a lot are very good at spotting AI text (AI-7). Banned-word lists go stale quickly. The durable rule is specificity: every string names a thing in the app or gives a number.
6. A 25-rule checklist (section 6) and a concrete sample-content set (section 7) follow.

---

## 1. Visual traits people now associate with AI-generated or "vibe-coded" interfaces

### AI-2. What counts as "the AI look", and why it keeps moving

**Evidence.**

- **Anthropic (Nov 2025).** Prompted without guidance, a model building a landing page "will almost always conform to Inter fonts, purple gradients on white backgrounds, and minimal animations." The post's explanation is "distributional convergence": sampling from the most common designs in the training data. [1]
- **The `frontend-design` skill has changed with the tells.**
  - The version committed 4 Dec 2025 said to avoid "overused font families (Inter, Roboto, Arial, system fonts)" and "purple gradients on white backgrounds". [2]
  - By the 9 Jun 2026 version, the purple line was gone. In its place were three new clusters: a warm cream background (near #F4F1EA) with a serif display and a terracotta accent; a near-black background with one acid-green or vermilion accent; and a broadsheet layout. [3]
  - The current version (3 Sep 2026) adds two more clusters: the "SaaS-card kit" (identical rounded cards, one border-radius on everything, the same soft grey shadow rgba(0,0,0,.1), gradient washes), and "template chrome" (all-caps eyebrow labels, 'A · B · C' meta strings, 'WORD — fragment' labels with an em dash, tinted near-black, a monospace face for small data labels, '→' appended to links). It also says "the brief's own words always win". [4]
- **OpenAI's GPT-5.5 frontend instructions** say to limit "dominant purple/purple-blue gradients, beige/cream/sand/tan, dark blue/slate, and brown/orange/espresso palettes". They also say: no "gradient orbs, or bokeh blobs", no cards inside cards, no landing page unless required, and follow any existing design framework. [5]
- **NN/g (Oct 2025).** AI prototyping tools produce screens that "appear flat and interchangeable": sans-serif type, minimal styling, neutral backgrounds with bright accents. NN/g attributes this to defaults from shadcn and Tailwind. [6] NN/g (Mar 2026): "if you leave design decisions up to an AI system, you tend to get generic-looking outputs." [7]
- **One automated measurement.**
  - Adrian Krebs (20 Apr 2026) scored about 1,400 to 1,590 recent Show HN landing pages. He used deterministic CSS/DOM checks for patterns that designers named. [8]
  - Patterns checked: Inter everywhere, "VibeCode Purple", gradients, glows and colored shadows, centered hero, a badge above the H1, colored top or left borders on cards, identical icon-topped feature cards, numbered 1-2-3 steps, stat banners, emoji in navigation, all-caps labels, shadcn/ui, and glassmorphism.
  - Results: 22% of sites showed 4 or more patterns, 32% showed 2 to 3, and 46% showed 0 to 1. He estimates 5 to 10% false positives.
  - GIGAZINE's summary gives per-pattern shares: gradients 28%, glass 17.1%, purple/indigo CTA 10.7%, emoji in navigation 3.8%. [9] I could not find those figures in the current version of the original post, which reports only the tiers.
- **Designer and practitioner essays list the same items**: Inter/Roboto, purple or indigo accents, a centered hero, three icon feature boxes, heavy rounding, faint uniform shadows. [10] Robots on Payroll (Jul 2026) adds emoji feature icons and colored left borders. [11]
- **Tailwind indigo.** Secondary sources report that Tailwind's co-creator Adam Wathan posted on 7 Aug 2025 a joking apology for making Tailwind UI's buttons `bg-indigo-500`, which he said turned AI-generated interfaces indigo. [12][13] I could not open the original post on X. Shape of AI also suggests that the purple-blue gradient in vibe-coded software may come from Tailwind's default palette. [14]
- **Research framing.** A March 2026 arXiv paper (Shin et al., with Reinecke and Tseng) analyses "design homogenization in web vibe coding". It proposes "productive friction" so that creators challenge default outputs. [15]

**Reasoning.**

- The tells are produced by the most common defaults. When vendors steer their models away from one default, a new one appears: purple in 2024 and 2025; cream with terracotta, and near-black with acid green, in 2026.
- A design that avoids today's list by inventing its own "distinctive" look will hit tomorrow's list.
- What does not move is a design taken from the subject and the platform. The aesthetic plan does exactly this: device color, system type, standard components, and the student's own pages as the only imagery.
- Most items on these lists come from **web landing pages**: hero, stat banner, feature grid, Inter. A native app with no landing page avoids them by construction. The prototype is where they creep in, because it will be HTML/CSS, probably written with an AI coding agent, and possibly styled with Tailwind/shadcn defaults (see NN/g [6]).

**Status in the plan.**

| Trait | In the plan? | Action |
|---|---|---|
| Purple/indigo accent, purple-tinted surfaces | **Yes, via the baseline fallback** | Fix (AI-1) |
| Gradients (backgrounds, buttons, text, borders) | Banned ("no gradients") | Extend explicitly to text, borders and loading states |
| Glassmorphism / blur panels | Not mentioned | Ban; NN/g found translucent layers reduce legibility [16] |
| Inter / Geist / Space Grotesk / Instrument Serif | Not used; system font in the UI | Keep; in the prototype load Roboto + Noto Sans SC explicitly |
| Emoji in headings, navigation, buttons | Not mentioned | Ban |
| Sparkle, wand, robot icons | AI marker is text | Keep; extend the ban to buttons that invoke AI |
| Three-card feature grid, centered hero, stat banner | Not applicable to the app | Prototype must open on the Library, not a landing page |
| Identical rounded cards with soft shadows | M3 components with default shape | Use the M3 shape scale per component and tonal surfaces; no custom shadows |
| Colored left/top border stripe on cards | Not mentioned | Ban; the AI container is a full outline |
| All-caps labels | Banned | Keep |
| Monospace for small data labels | Roboto Mono for "formulas and data" | Keep for formulas and tables only |
| Warm cream plus serif look | Sepia reading preset #F4ECD8 plus Literata | Fine as an opt-in e-reader preset; do not make sepia the showcase or the frame color |
| Tinted near-black | Dark preset #121212 | Fine: #121212 is the long-standing Material dark surface, a platform convention |
| Placeholder content | Not specified | Specify realistic content (section 7) |

### AI-8. Platform conventions win over web anti-slop rules where they conflict

- **The conflicts.**
  - Anthropic's Nov 2025 prompt listed "Never use: Inter, Roboto, Open Sans, Lato, default system fonts". [1]
  - OpenAI's guidance says cards should be "8px border radius or less" and recommends lucide icons. [5]
  - The plan uses the system font, M3 card shapes (12 dp medium, 16 dp large, 28 dp extra-large in the androidx tokens [17]) and Material Symbols.
- **Why they do not override the plan.**
  - Both vendor documents defer to an existing design system. The 2026 skill says "the brief's own words always win" [4]. OpenAI says to follow "existing conventions … consistent with the frameworks used" [5].
  - The 2026 skill no longer bans system fonts. [4]
  - NN/g's "consistency and standards" heuristic and Jakob's Law (people spend most of their time in other products) favor platform conventions. [18]
- **Conclusion.** For a native Android app, Roboto/the system font and the M3 shapes are the expected look, not a tell. Keep them.

---

## 2. Copy: traits of AI-generated interface text and how to write specific microcopy

### AI-7. Readers detect AI text well, and the tells shift

**Evidence.**

- **Detection.** Russell, Karpinska and Iyyer (ACL 2025) had annotators label 300 non-fiction articles. Annotators who often use LLMs for writing were highly accurate: a majority vote of five such "experts" misclassified 1 of 300 articles. They relied on "AI vocabulary" and also on formality, originality and clarity. [19] University students are likely to be heavy LLM users, so they are likely to notice AI-sounding strings.
- **The Wikipedia field guide** "Signs of AI writing" (WikiProject AI Cleanup; read as of December 2026) records how the tells move [20]:
  - Word lists by period: 2023 to mid-2024 "delve, tapestry, testament, pivotal"; mid-2024 to mid-2025 "align with, fostering, showcasing"; mid-2026 onward "practical, clearer, steady, quietly, matters". The last list is tagged with an unreliable-source warning.
  - The rule of three as a stock structure.
  - Title Case headings, bold overuse, and emoji at the start of headings or list items.
  - "Promotional and advertisement-like language" is now a *historical* sign (2023 to 2025).
  - "Overuse of em dashes" is listed as historical (2022 to September 2026), because newer models are tuned not to use them. The guide notes that comma- and period-heavy short sentences have become a sign in turn (this line carries a citation-needed tag).
  - The guide warns that it is descriptive, not prescriptive, and that "bland" or perfect-grammar prose is not a reliable sign.
- **Chinese.** Chinese practitioners describe "AI味" (AI flavor) the same way: signposting transitions (此外, 然而, 总而言之), empty buzzwords (赋能, 底层逻辑, 闭环), uniform paragraph lengths, and too much bold and bullets. [21] This is a practitioner source, low confidence, but consistent with the English findings.
- **Vendor writing guidance agrees on the remedy.**
  - The 2026 skill: name things by what users understand ("A user manages notifications, not webhook config"); keep one action name through a flow ("Publish" produces "Published"); "Errors don't apologize, and they are never vague"; "An empty screen is an invitation to act"; sentence case; no all-caps labels; no labels above content that do no work. [4]
  - Material's UX-writing codelab: short, scannable text, consistent terminology, present tense, no invented feature names. [22]
  - OpenAI: no in-app text that describes the app's own features. [5]
- **Empty states and progress.** NN/g's three rules for empty states: say what state the system is in, give learning cues, and give a direct path to the key task. "Totally empty states cause confusion." [23] Apple's HIG (updated 8 Jun 2026): instead of "Processing…", say "Summarizing key themes from your notes". [24]

**Reasoning.** Words like unlock, seamless, supercharge, elevate and effortless appear in many listicles, but I found no rigorous frequency data for them in UI copy. Their real problem is that they are vague and promotional, which the Wikipedia guide places in 2023 to 2025 model output. A banned-word list helps as a lint step but goes stale. The rule that lasts: every string either names an object the student can see (page, passage, card, term, source) or gives a number, and every button says what will happen.

### Rewrites for this app (English and Chinese)

| Place | AI-sounding | Specific |
|---|---|---|
| Empty library | "✨ Your learning journey starts here! Upload materials to unlock personalized insights." | "No sources yet. Import a PDF, photo or text file." [Import file] · 还没有资料。导入 PDF、照片或文本文件。[导入文件] |
| Ask my materials, nothing found (F1.2) | "Oops! I couldn't find anything 😅" | "None of your 14 sources in Microeconomics mention cross elasticity. Turn on general knowledge to answer anyway." · 你在"微观经济学"中的 14 份资料都没有提到"交叉弹性"。打开"通用知识"后可继续回答。 |
| Waiting for the model | "Thinking…" / "Working some magic…" | "Translating page 12: 4 of 9 paragraphs" · 正在翻译第 12 页：第 4/9 段 |
| Invalid key (spec: message links to settings) | "Something went wrong. Please try again." | "OpenCode Go rejected the API key. Check it in Settings › Providers." · OpenCode Go 拒绝了该 API 密钥。请在 设置 › 模型服务 中检查。 |
| Teach-back result | "Amazing job! You've mastered this concept! 🎉" | "Covered 3 of 4 key points. Missing: why the midpoint method gives the same value in both directions. No contradictions." (feedback wording is LS's area; the point here is no praise filler) |
| Help-ladder hint | "Great question! Let's dive in 🚀 …" | "Compare the sizes of the two percentage changes, not the two prices." |
| Buttons | "Generate ✨", "Ask AI" | "Translate page", "Check claims", "Start teach-back", "Lock term" → snackbar "Term locked" |
| Privacy notice (spec: before first request) | "Your data is safe with us. We take privacy seriously." | "Only the selected passages are sent to OpenCode Go with your key. Files stay on this phone." |

Note on punctuation: Chinese routinely uses "——" as normal punctuation, so the em-dash point applies to English strings only.

---

## 3. The sparkle icon and other AI iconography

### AI-3. Text label instead of a sparkle: well-founded, for specificity and accuracy

**Evidence.**

- **NN/g (Kaplan, 20 Sep 2024).**
  - Users gave "widely and wildly" varied meanings to sparkle icons.
  - In a standalone-icon survey (n=107 associations) the top readings were favorite/save and visual effects, at 16.82% each.
  - 73% of users in an earlier quantitative study read a plain star as save/favorite, so star-like sparkles can be misread as bookmarks.
  - "No one attributed the concept of 'artificial intelligence' to the icon."
  - Advice: use standard icons first, and add text labels. [25]
- **Google (Pozos and Schmidt, undated, roughly 2025).**
  - About 2,000 participants in eight countries.
  - "Users recognized that the Sparkle signifies Google AI, but they didn't have a consistent definition of what AI meant."
  - "Ubiquity leads to a lack of specificity."
  - Placement, labels and app purpose matter. [26]
- **Shape of AI (Campbell), Iconography.** Sparkles and wands are the common AI markers but have no consistent meaning. "Pair icons with text when clarity is critical." Using sparkles everywhere dilutes them. [27]
- **NN/g (Dykes, 25 Sep 2026)** recommends labels that are readable by screen readers and "specific about the role AI played". [28]

**Reasoning.**

- The two studies are not in conflict; they are two years apart and measure different things. NN/g tested sparkles mostly in non-AI apps (Lyft, Starbucks) in 2024. Google tested in its own AI products later, with users who had seen the sparkle used for AI for a year or more.
- So the case against the sparkle is not that "users won't recognize it". It is that:
  1. it says nothing about what the AI did;
  2. on Android in particular, users read it as *Google* AI, which is wrong for an app that calls a third-party model with the student's own key;
  3. a two-letter text label is readable by TalkBack and survives export to Markdown or PDF, where an icon does not.
- **Extend the rule**: buttons that call a model also carry no sparkle. They are named by the action ("Translate page"), as Shape of AI and the skill recommend.
- Material Symbols includes sparkle-style glyphs (for example `auto_awesome`). The plan's "Material Symbols only" rule should name them as excluded.

---

## 4. Honest labeling without an "AI look"

### What the guidelines ask for, and how the plan's markers measure up

| Guideline | What it asks | Plan today | Gap and fix |
|---|---|---|---|
| Microsoft G1/G2, make clear what the system can do and how well [29][30] | Set expectations; show uncertainty | Caution labels: "Lower confidence", "No evidence found", "Read from image, verify" | Good. Keep exactly three; do not add generic "AI can make mistakes" banners on every screen |
| Microsoft G9, support efficient correction; Apple: "surfacing controls like Edit, Undo, Retry, or Adjust near generated content" [24] | Correction next to the output | "Wrong translation" action; corrections kept, never overwritten | Put Edit / Wrong translation / Regenerate inside the AI container, not in an overflow menu |
| Microsoft G11, make clear why; PAIR: articulate data sources; "the best explanation is likely a partial one" [31] | Explanation on demand | Model name on tap | On tap also show task, date, passages sent (as source chips) and glossary version |
| Microsoft G16, convey consequences of user actions; Apple: "acknowledge when their corrections take effect" [24] | Tell the user what the correction changes | Corrections reused | Snackbar after a correction: "Your translation will be used wherever this paragraph appears" |
| Apple: "Clearly identify when and where you use AI"; "Never trick someone into thinking they're interacting with … a human" [24] | Disclosure; no fake persona | Outlined container + "AI" label | Good. Also no avatar, persona name, greeting or chat bubbles |
| Shape of AI, Disclosure: "Label the action, not just the feature"; distinct style for AI content, "never reuse that style for human content"; blended products should label AI material so users cannot pass it off as their own [32] | Specific, consistent, exclusive marker | Bare "AI" | Use role labels (AI-4); reserve the outlined container for AI output only; keep origin on paste and export (AI-9) |
| NN/g PACED (2026): be specific about AI's role, screen-reader readable, proactive [28] | Specific and accessible | "AI" | Role label plus a contentDescription such as "AI translation, GPT 6 Luna" |
| Toff and Simon: 78% of those who wanted disclosure wanted a note on *how* AI was used [33] | Describe the process | Model name on tap | The detail sheet describes the process in one line: "Translated by GPT 6 Luna from page 12, with your 5 locked terms" |

### AI-4. Label the AI's role, not just "AI"

**Evidence.**

- Altay and Gilardi (PNAS Nexus 2024; two preregistered experiments, 4,976 US and UK participants) found that headlines labeled "AI-generated" were believed and shared less, even when true or human-made. The effect was 2.66 percentage points, a third of the effect of a "false" label. The authors attribute it to people assuming "full AI automation" with no human supervision. [34]
- NN/g (2026): ratings fell more when AI was said to have *generated* content than when it only *edited* it. Product labels should be specific about AI's role. [28]
- Shape of AI: verb-based labels set clearer expectations than a generic "AI" tag. [32]

**Recommendation.**

- The label names the job: "AI translation", "AI hint", "AI answer", "AI explanation", "AI-proposed title", "AI-extracted table". In Chinese: "AI 翻译", "AI 提示", "AI 回答".
- Where a whole region is AI output, label it once in the region's header and mark only exceptions per paragraph ("Edited by you", "Lower confidence"). The main case is the translation column of the bilingual reader. Labeling every paragraph would be noise, and NN/g recommends matching the label format to the medium. [28] This fits the plan's rule that markers sit at the start of the item they describe, if "item" is defined as the pane for whole-pane output.
- Proposed import metadata (title, course, key terms) shows "AI-proposed" until the student confirms it. After confirmation it is the student's choice, and the origin stays visible in the details view. This is a judgment call; content outputs (answers, cards, translations) keep their label.

### AI-5. "Edited" is ambiguous; say who edited

**Evidence.** Epstein, Fang, Arechar and Rand surveyed more than 5,100 people in the US, Mexico, Brazil, India and China. "AI generated" and "generated with an AI tool" were most closely tied to AI-made content. Terms "such as 'edited,' 'synthetic,' or 'not real' were not closely associated with either AI-generated content or misleading content". [35][36] That study was about media labels, so it applies here only indirectly.

**Recommendation.** "Edited by you" (Chinese: 已由你修改), with a "Show AI original" action, as the plan already intends. A plain "Edited" could equally mean the AI edited something.

### AI-6. Disclosure costs some credibility with students; sources and visible edits reduce the cost

**Evidence.**

- **Nazaretsky et al. (J. Computer Assisted Learning, 2025/26).** 472 students. "Students perceived AI as a significantly less credible feedback provider", and disclosing the provider lowered ratings of AI feedback. [37]
- **Zhang et al. (arXiv 2025).** 91 undergraduates.
  - With the source hidden, students preferred AI and human-AI co-produced feedback over human feedback.
  - With the source shown, they were strongly biased against AI.
  - Only pure AI feedback lost perceived genuineness; "co-produced feedback maintained its positive perception". [38]
- **Toff and Simon (2023 working paper; Int. J. Press/Politics 2024).** About 1,500 US participants.
  - AI labels lowered trust in the news outlet by about 0.5 on an 11-point scale.
  - When a source list was shown, the labels "did not reduce trust".
  - More than 80% wanted disclosure. [33][39]
- **Schilke and Reimann (OBHDP 2025).** 13 experiments, more than 5,000 participants. People who disclose AI use are trusted less. Being exposed by a third party is worse. [40]
- **NN/g's 2026 review** finds the literature mixed and recommends proactive, specific disclosure. [28]
- **Citations can be misleading.** Ding et al. (AAAI 2025) found that citations raised self-reported trust "even when the citations were random", and that checking them lowered trust. [41]

**Implications.**

1. Keep labeling. The spec's principles require it, and hiding it risks the worse "exposed" outcome.
2. Always put source chips next to the label. The plan already makes source links universal; that is the best-supported mitigation.
3. Make the "Edited by you" path quick, because co-produced output keeps its credibility.
4. Never show a source chip the retrieval did not actually supply. Make the chip open the exact anchored passage (the plan's outline flash), so that checking is easy and trust stays calibrated rather than inflated. Verifying that cited passages exist overlaps with EV and LS.
5. In group projects (F4), origin travels with items in bundles as routine metadata. No member is "exposed" later, and nobody has to make a separate disclosure.

### AI-9. Keep origin through copy, paste and export

**Evidence.**

- **iA Writer's Authorship feature** marks AI text separately from the human author's and attributes only the changed words when edits are pasted. Its rationale is that AI text should be made one's own by rewriting. [42]
- **Shape of AI** says blended products should label AI material so users cannot pass it off as their own. [32]
- **China's Measures for Labeling AI-Generated Synthetic Content** took effect 1 Sep 2025.
  - Covered services must put explicit labels on AI-generated text "at an appropriate point", and the label must also appear in files when the text can be saved. [43]
  - I read only law-firm summaries, not the official text.
  - Whether a student app that uses the student's own key counts as a covered service is unclear. It matters only if the app is published in mainland China.

**Recommendation.**

- When the student copies an AI answer into a note or a project draft (F4.2), the pasted span keeps a small "AI" marker until it is edited.
- The PDF/Markdown export (F4.7) lists AI-origin paragraphs in the evidence appendix.
- This is a functional honesty rule more than a visual one. It overlaps with PL.

### Visual treatment of the marker (no "AI look")

- **Container.** A full 1 dp outline in the theme's outline-variant role, with M3 medium corner (12 dp) and the same surface as its surroundings.
- **Avoid:**
  - a tinted "AI color" background;
  - a gradient border (the Gemini-style glow);
  - a colored left stripe, which Krebs's designer source called "almost as reliable a sign of AI-generated design as em-dashes" [8];
  - a shimmer.
- **Label.** In the M3 label type style, at the start of the container, as the plan says.
- **Exclusivity.** Do not use outlined cards for anything else. Otherwise the outline stops meaning "AI" and the label alone carries the meaning, which is acceptable but weaker.
- **Arrival.** The output appears complete after the app's structure check (spec rules 3 to 5). Token-by-token "typewriter" streaming is ruled out anyway, because unchecked text cannot be shown before validation. While waiting, show a linear progress indicator with specific text (Apple [24]).

---

## 5. The Material baseline purple (#6750A4) versus the "AI purple" cliché

### AI-1. Replace "baseline scheme unchanged" with a generated non-purple fallback, and use it in the prototype

**Evidence.**

- **Android's design guide**: "Even if you're using dynamic color, we strongly recommend creating a static scheme as a fallback if dynamic color isn't available to the user's device. Otherwise, the system uses the baseline purple color scheme." It recommends Material Theme Builder to generate the static scheme. [44]
- **androidx Compose Material 3 source** (main branch, checked 17 Dec 2026) [17]:
  - Light scheme: Primary = Primary40 = #6750A4. Background and surface = Neutral98 = #FEF7FF. Surface container = #F3EDF7. Primary container = #EADDFF.
  - Dark scheme: surface = Neutral6 = #141218; primary = Primary80 = #D0BCFF.
  - `expressiveLightColorScheme()` reuses the same palette.
- **Purple as an AI tell.** Anthropic [1], OpenAI [5] and practitioners [10][11][12] name purple/indigo and purple-blue gradients as AI tells. Shape of AI: "Purple is the most dominant color by far" for marking AI features in products (Notion is one example). [14]
- **Plan inconsistency.** The plan's own decision table promises "a restrained default". The baseline is a moderately chromatic purple on every surface, not a neutral one. AE reaches the same conclusion (AE-3); this report adds the AI-look and prototype angles.

**Reasoning.**

1. **The prototype is all fallback.** Browsers have no wallpaper-derived dynamic color, so every prototype screen, every screenshot in the competition entry, and every test session in a browser would show lavender surfaces and purple buttons.
2. **Purple now means two things.** In 2026 it reads both as "untouched template / vibe-coded" and as "this is the AI part of the product". The first undercuts perceived craftsmanship (one of the VisAWI facets the plan will measure). The second blurs the plan's rule that AI origin is marked by label and outline only.
3. **One seed color is not a brand palette.** Android recommends exactly this minimum.

**Recommendation.**

- Generate one static light and dark scheme from a single seed outside the indigo-to-violet band. Use Material's default algorithm (tonal spot), or the "neutral" variant from Material Color Utilities if more restraint is wanted. [45]
  - Do not pick a terracotta-on-cream, acid-green-on-black, slate-blue or espresso scheme either; those are the current vendor-listed defaults. [4][5]
  - A muted teal or green is one candidate. The final hue is AE's call and can be checked in the student test.
- Hard-code the generated hex values once and share them between the prototype's CSS variables and the Compose `Color.kt`, so the prototype and the app match.
- In the prototype, add a demo-only switch with two or three example "device" schemes, so viewers can see that the frame follows the device.
- Leave the reading surface presets unchanged.

---

## 6. Checklist: 25 do and don't rules for the prototype and the app

Each rule gives its basis in brackets (source numbers or "rationale").

**Color**
1. **Do** generate the static fallback scheme from one non-purple seed and use the same hex values in the prototype and the app. **Don't** ship M3 baseline #6750A4 / #FEF7FF. [44][17][1][5]
2. **Don't** use gradients anywhere: backgrounds, buttons, text, borders, progress indicators, app icon. [1][5][8]
3. **Don't** give AI a color. AI origin is carried by the outline and the role label, never by a tint. Color is never the only signal (the plan's own rule). [14][32]
4. **Don't** use glass, blur or translucent panels over content. [16][8]

**Type**
5. **Do** use the platform font for the interface. In the web prototype, load Roboto and Noto Sans SC explicitly so the browser does not fall back to Segoe UI or Arial. **Don't** add Inter, Geist, Space Grotesk, Instrument Serif or Fraunces. [8][6][4]
6. **Don't** accent a single word in a heading by color, italics or a second font. **Don't** use all-caps eyebrow labels. Use sentence case throughout. [4][22]
7. **Do** keep Roboto Mono to formulas and data tables. Numbers in UI labels use the UI font. [4]

**Layout and shape**
8. **Do** use the M3 shape scale per component (4, 8, 12, 16, 28 dp …) and tonal surface roles for depth. **Don't** use one radius for everything or add custom drop shadows. [17][4]
9. **Don't** put colored top or left border stripes on cards or on the AI container. [8][11]
10. **Don't** build a landing page, hero, stat banner or three-card feature grid. The prototype opens on the Library screen inside a phone or tablet frame. [5][8][10]
11. **Don't** add numbered 01/02/03 markers unless the content is a sequence. The help ladder is a sequence; source chips are references. Both are fine. [4]

**Imagery and icons**
12. **Don't** use a sparkle, wand, robot, brain or orb for AI features, including on buttons. **Don't** use emoji in headings, navigation, buttons or empty states. [25][26][27][8]
13. **Do** make the app icon an adaptive icon with a monochrome layer for Android 13+ themed icons: a flat glyph, no gradient, no 3D, no AI-generated artwork. [46]
14. **Don't** use stock photos, AI-generated illustrations or decorative blobs. The student's material is the only imagery (already in the plan). [5]

**Copy**
15. **Do** name each control by its action and keep the name through the flow: "Lock term" leads to "Term locked". **Don't** use "Submit", "Generate" or "Ask AI" as labels. [4][22]
16. **Don't** use promotional or filler words in UI strings. English: unlock, seamless, supercharge, elevate, effortless, empower, journey, magic, delve. Chinese: 赋能, 一站式, 沉浸式, 解锁, 轻松, 助力, 开启…之旅. Treat the list as a lint pass; the real test is that every string names an object in the app or gives a number. [20][21][19]
17. **Do** write empty states as status plus one action, and errors as what happened plus what to do, with no apology. [23][4]
18. **Do** write progress text that names the work ("Translating page 12: 4 of 9 paragraphs"). **Don't** write "Thinking…" or "Generating…". [24]
19. **Don't** use em dashes or 'WORD — fragment' labels in English UI strings. **Don't** pad lists or sentences to three items; the count follows the content. [20][4]

**Presentation of AI output**
20. **Do** label each AI item with its role ("AI translation", "AI hint", "AI answer"). On tap, show model, task, date, passages sent, and the Edit / Wrong translation / Regenerate actions. Label whole-pane output once, in the pane header. [28][32][24][29]
21. **Do** say "Edited by you" with "Show AI original". **Don't** use a bare "Edited". [35][38]
22. **Do** keep the AI marker on pasted spans and list AI-origin paragraphs in exports. [42][32][43]
23. **Don't** present model output as a chat persona: no avatar, name, greeting, praise or emoji. Render the fixed output structure in the app's own type. Never render model-written Markdown headings or bold. Prompts ask for no preamble and a fixed sentence count. [24][20]
24. **Don't** animate AI output: no typewriter streaming, shimmer skeletons, pulsing orbs or sparkle bursts. Show the checked result at once, in the pane or sheet. [4][5]

**Sample content**
25. **Do** fill the prototype with one real course and real numbers, uneven counts, and at least one of each caution state (section 7). **Don't** use lorem ipsum, "Acme University", "John Doe", "Course 1", round numbers, or only happy paths. [47]

---

## 7. Choosing realistic sample content

### AI-10. Placeholder content makes prototypes look generic and weakens the test

**Evidence.** NN/g (Sunwall, May 2024): placeholder content, "especially the notorious lorem ipsum", confuses participants, makes feedback less useful and hides requirements, because "the content inspires feedback, not the container". [47] Realistic sample data also makes the honest states (caution labels, empty results, queued requests) visible. AI-made mockups usually omit them.

**A concrete set** (one example, to be replaced once the discipline and language pair are fixed; both are open decisions):

- **Course.** 微观经济学原理 / Principles of Microeconomics, spring term 2027, taught in English.
- **Source 1.** OpenStax *Principles of Economics 3e*, section 5.1 "Price Elasticity of Demand and Price Elasticity of Supply".
  - Licensed **CC BY-NC-SA 4.0** (checked on the book page). That suits a non-commercial student prototype but carries attribution and share-alike duties.
  - Its worked example: price falls from $70 to $60 and quantity rises from 2,800 to 3,000. By the midpoint method, %ΔQ = 200/2,900 = 6.9% and %ΔP = −10/65 = −15.4%, so elasticity = 0.45 (inelastic). [48] I recomputed these and they match.
  - The example exercises F3.5 (calculation shown step by step), F3.4 (the demand-curve figure) and F3.3 (glossary).
- **Source 2.** A lecture slide deck, "Lecture 6: Elasticity", 24 pages, with one slide photographed from a projector. That slide carries "Read from image, verify".
- **Glossary.** Five locked terms with standard Chinese renderings: price elasticity of demand 需求价格弹性; midpoint method 中点法; elastic 富有弹性; inelastic 缺乏弹性; unit elastic 单位弹性. A native speaker should confirm them.
- **Review.** Uneven mastery counts, for example 31 cards: 9 new, 3 confused, 11 practicing, 6 explained, 2 retained. One teach-back that misses one of four key points.
- **Project.** A two-person draft paragraph in which the claim check flags exactly one sentence "No evidence found" (matching acceptance-check step 7). Member names are realistic but fictional.
- **States.** One request queued offline, one "Lower confidence" paragraph containing a formula, and one "Edited by you" translation.

**Why this helps beyond looks.**

- The same content serves the VisAWI test tasks.
- It doubles as early evaluation-set material.
- It follows platform conventions: real file names, page numbers, dates near the present (for example "Imported 9 Dec"). This makes the prototype read as a working tool rather than a template.

---

## 8. Checking the result

- **Before each student test,** review screenshots of the three mocked screens against the checklist. Do one "cover the name" pass: could this screen belong to any AI study app? [11]
- **Add one open question to the VisAWI session:** "Did anything on these screens look or read as if an AI tool made it? What?" Students who use LLMs a lot are good detectors (AI-7). [19]
- **If an AI coding agent builds the prototype,** keep the tokens (hex values, type scale, shape scale, spacing steps) and this checklist in a design file in the repository, and have the agent re-read it during long sessions. [11] Do not start from Tailwind or shadcn defaults (NN/g [6]). The choice of prototype stack is ST's area. Note that Material Web (`@material/web`) is "in maintenance mode pending new maintainers" per its README (checked 17 Dec 2026). [49]

---

## Overlaps (left to other areas)

- **AE:** choice of the fallback seed hue and its appeal. AE-3 independently found the purple fallback conflict.
- **EV:** checking that source chips point to real passages, and numeric claims in the plan.
- **LS:** wording and content of teach-back and hint feedback; no praise filler.
- **LY:** placement of markers and panes.
- **PL:** origin tracking through paste and export as a product rule; the prototype's first screen.
- **ST:** prototype stack; Material Web maintenance status; how to share tokens between CSS and Compose.
- **OS:** none.

## Not verified

- The original Adam Wathan post on X (secondary sources only).
- m3.material.io pages: they render with JavaScript and did not load. I used developer.android.com and the androidx source instead.
- The PAIR Guidebook patterns page (JavaScript-rendered). The chapter page did load.
- Krebs's per-pattern percentages (only GIGAZINE reports them).
- The official Chinese text of the AI labeling Measures (law-firm summaries only).
- Whether Chinese OEM Android builds supply wallpaper-derived dynamic colors to third-party apps.
- The publication date of Google's sparkle article.

---

## Sources

1. Anthropic, "Improving frontend design through Skills", 12 Nov 2025. https://claude.com/blog/improving-frontend-design-through-skills
2. anthropics/skills, `skills/frontend-design/SKILL.md` at commit 00756142 (4 Dec 2025). https://github.com/anthropics/skills/blob/00756142ab04c82a447693cf373c4e0c554d1005/skills/frontend-design/SKILL.md
3. anthropics/skills, same file at commit 2235be7c (9 Jun 2026). https://github.com/anthropics/skills/blob/2235be7c60b551f5de82ade908fd3816455afcda/skills/frontend-design/SKILL.md
4. anthropics/skills, same file, current version (commit 41bbe19d, 3 Sep 2026). https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
5. OpenAI, "Frontend prompt instructions" (targets GPT-5.5), accessed 17 Dec 2026. https://developers.openai.com/api/docs/guides/frontend-prompt
6. H.-H. Wang and M. Brown, "Good from Afar, But Far from Good: AI Prototyping in Real Design Contexts", NN/g, 24 Oct 2025. https://www.nngroup.com/articles/ai-prototyping/
7. K. Moran, "GenUI vs. vibe coding", NN/g, 27 Mar 2026. https://www.nngroup.com/articles/genui-vs-vibe/
8. A. Krebs, "Scoring Show HN submissions for AI design patterns", 20 Apr 2026. https://www.adriankrebs.ch/blog/design-slop/
9. GIGAZINE, report on Krebs's analysis, 23 Apr 2026. https://gigazine.net/gsc_news/en/20260423-design-slop
10. "Why Your AI Keeps Building the Same Purple Gradient Website", prg.sh, 26 Oct 2025. https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website
11. Robots on Payroll, "how to avoid that 'vibe coded' look", 21 Jul 2026. https://robotsonpayroll.substack.com/p/how-to-avoid-that-vibe-coded-look
12. AIbase news on Adam Wathan's 7 Aug 2025 post (secondary). https://news.aibase.com/news/20365
13. DEV Community, "Why every AI-built website looks the same: blame Tailwind's indigo-500" (secondary; seen in search). https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p
14. E. Campbell, Shape of AI, "Color" identifier pattern. https://www.shapeof.ai/patterns/color
15. D. Shin, A. Gao, R. Y. Pang, J. Lee, K. Reinecke, E. Tseng, "Interrogating Design Homogenization in Web Vibe Coding", arXiv:2603.13036, 13 Mar 2026. https://arxiv.org/abs/2603.13036
16. R. Budiu, "Liquid Glass Is Cracked, and Usability Suffers in iOS 26", NN/g, 10 Oct 2025. https://www.nngroup.com/articles/liquid-glass/
17. androidx source, Compose Material 3 tokens: `PaletteTokens.kt`, `ColorLightTokens.kt`, `ColorDarkTokens.kt`, `ShapeTokens.kt`, `ColorScheme.kt` (main branch, read 17 Dec 2026). https://github.com/androidx/androidx/tree/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3
18. J. Nielsen, "10 Usability Heuristics for User Interface Design", NN/g (1994, reviewed 30 Jan 2024). https://www.nngroup.com/articles/ten-usability-heuristics/
19. J. Russell, M. Karpinska, M. Iyyer, "People who frequently use ChatGPT for writing tasks are accurate and robust detectors of AI-generated text", ACL 2025. https://aclanthology.org/2025.acl-long.267/
20. Wikipedia, "Wikipedia:Signs of AI writing" (WikiProject AI Cleanup), read 17 Dec 2026. https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
21. 人人都是产品经理 (woshipm), "3招秒去AI味！让文章像人写的" (practitioner article). https://www.woshipm.com/operate/6244919.html
22. Google, "Material's Communication Principles: Intro to UX Writing" (codelab). https://codelabs.developers.google.com/codelabs/material-communication-guidance
23. K. Kaplan, "Designing Empty States in Complex Applications: 3 Guidelines", NN/g, 19 Sep 2021. https://www.nngroup.com/articles/empty-state-interface-design/
24. Apple, Human Interface Guidelines, "Generative AI" (new 9 Jun 2025; updated 8 Jun 2026). https://developer.apple.com/design/human-interface-guidelines/generative-ai
25. K. Kaplan, "The AI Sparkles Icon Problem", NN/g, 20 Sep 2024. https://www.nngroup.com/articles/ai-sparkles-icon-problem/
26. R. Pozos and L. Schmidt, "All That Sparkles Is AI", Google Design (undated). https://design.google/library/ai-sparkle-icon-research-pozos-schmidt
27. E. Campbell, Shape of AI, "Iconography" pattern. https://www.shapeof.ai/patterns/iconography
28. T. Dykes, "When Should You Disclose AI Use? The PACED Framework", NN/g, 25 Sep 2026. https://www.nngroup.com/articles/disclose-ai-paced/
29. Microsoft HAX Toolkit, Design Library (the 18 guidelines). https://www.microsoft.com/en-us/haxtoolkit/library/
30. S. Amershi et al., "Guidelines for Human-AI Interaction", CHI 2019. https://doi.org/10.1145/3290605.3300233 (publication page: https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/)
31. Google PAIR, People + AI Guidebook, "Explainability + Trust". https://pair.withgoogle.com/chapter/explainability-trust/
32. E. Campbell, Shape of AI, "Disclosure" pattern. https://www.shapeof.ai/patterns/disclosure
33. Nieman Lab, "Most readers want publishers to label AI-generated articles — but trust outlets less when they do", Dec 2023 (on Toff and Simon). https://www.niemanlab.org/2023/12/most-readers-want-publishers-to-label-ai-generated-articles-but-trust-outlets-less-when-they-do/
34. S. Altay and F. Gilardi, "People are skeptical of headlines labeled as AI-generated, even if true or human-made, because they assume full AI automation", PNAS Nexus 3(10), 2024. https://academic.oup.com/pnasnexus/article/3/10/pgae403/7795946
35. B. Eastwood, "How should AI-generated content be labeled?", MIT Sloan, 29 Nov 2023 (on Epstein, Fang, Arechar, Rand). https://mitsloan.mit.edu/ideas-made-to-matter/how-should-ai-generated-content-be-labeled
36. MIT Media Lab news on the same study. https://www.media.mit.edu/articles/how-should-ai-generated-content-be-labeled/
37. T. Nazaretsky et al., "Who Gives Feedback Matters: Student Biases Towards Human and AI-Generated Formative Feedback", Journal of Computer Assisted Learning 42(1), published online 2 Dec 2025. https://doi.org/10.1111/JCAL.70153
38. A. Zhang, Y. Gao, W. Suraworachet, T. Nazaretsky, M. Cukurova, "Evaluating Trust in AI, Human, and Co-produced Feedback Among Undergraduate Students", arXiv:2504.10961, 2025. https://arxiv.org/abs/2504.10961
39. B. Toff and F. M. Simon, "'Or they could just not use it?': The dilemma of AI disclosure for audience trust in news", Oxford Research Archive record. https://ora.ox.ac.uk/objects/uuid:65830edf-2b12-41f6-98e3-5855de38dfdd
40. O. Schilke and M. Reimann, "The transparency dilemma: How AI disclosure erodes trust", OBHDP 188 (2025) 104405; University of Arizona news summary. https://news.arizona.edu/news/disclosing-ai-use-can-backfire-research-shows (record: https://ideas.repec.org/a/eee/jobhdp/v188y2025ics0749597825000172.html)
41. Y. Ding et al., "Citations and Trust in LLM Generated Responses", AAAI 2025, arXiv:2501.01303. https://arxiv.org/abs/2501.01303
42. iA, Writer support, "Authorship". https://ia.net/writer/support/editor/authorship
43. Covington (Inside Privacy), "China Releases New Labeling Requirements for AI-Generated Content", 2025. https://insideprivacy.com/international/china/china-releases-new-labeling-requirements-for-ai-generated-content
44. Android Developers, "Android color for mobile design". https://developer.android.com/design/ui/mobile/guides/styles/color
45. material-foundation/material-color-utilities, `Variant` enum (MONOCHROME, NEUTRAL, TONAL_SPOT, …). https://github.com/material-foundation/material-color-utilities
46. Android Developers, "Adaptive icons" (themed icons from Android 13; automatic theming from Android 16 QPR 2). https://developer.android.com/develop/ui/views/launch/icon_design_adaptive
47. E. Sunwall, "Promptframes: Evolving the Wireframe for the Age of Generative AI" (the need for quality placeholder content), NN/g, 17 May 2024. https://www.nngroup.com/articles/promptframes/
48. OpenStax, *Principles of Economics 3e*, section 5.1 (CC BY-NC-SA 4.0). https://openstax.org/books/principles-economics-3e/pages/5-1-price-elasticity-of-demand-and-price-elasticity-of-supply
49. material-components/material-web, README (maintenance-mode note), read 17 Dec 2026. https://github.com/material-components/material-web
