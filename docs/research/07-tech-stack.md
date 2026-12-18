# Area ST: technology stack and delivery path

Researcher report, 17 December 2026. Inputs: `docs/source/aesthetic-plan.md`, `docs/source/functional-spec.md`, the owner's machine as described in the brief, and web sources checked today (numbered list at the end). Statements marked "not verified" could not be checked from here.

## 1. Answer in brief

Build natively in Kotlin with Jetpack Compose (option A), and build the front-end prototype **inside that same Android project** with fake data, Compose Previews and the emulator. Do not build a separate web prototype that later has to be converted.

Reasons, in order of weight:

1. Every component the aesthetic plan names is a standard, stable API in `androidx.compose.material3` 1.5.0 (released 18 November 2026, in Compose BOM 2026.12.00). The only Expressive pieces still experimental are `LoadingIndicator`, `MaterialShapes`, `AppBarWithSearch`, carousel parallax and the static `BottomSheet`, and the plan needs none of them [1][2][4].
2. Device dynamic color, adaptive panes, share-sheet import, WorkManager, Keystore, bundled ML Kit OCR, Jetpack Ink for the stylus, `androidx.pdf`, and Room with FTS5 are all first-party Android libraries. Every other path reaches them through plugins or bridges [5][31][42][44][47][48].
3. In a local-first app with "no server run by the team" (spec, "Not in version 1"), the owner's "back-end" is on-device code: database, import pipeline, model client. In option A that code sits under the prototype's screens and replaces the fake data one stage at a time. Step 3, "conversion into an Android app", becomes release work instead of a rewrite.
4. The machine already has what A needs: Android Studio 2026.2.3 with JBR 25, SDK platforms android-37.0 and 37.2, build-tools 36.0.0 (the default for AGP 9.5), and an API 37 system image. Nothing else has to be installed. Every other option needs Node.js, Flutter or Rust first [11][12].
5. The alternatives fall short on the plan's own terms:
   - **Compose Multiplatform web** is still Beta [13][14].
   - **Flutter's** official `material_ui` 1.14.0 covers Expressive only for buttons, FAB, LoadingIndicator and typography. ButtonGroup, FloatingToolbar, the flexible navigation bar, the wide rail, SplitButton and the FAB menu would have to be built by hand, which breaks the plan's "no custom widgets" rule [22].
   - **`@material/web`** is in maintenance mode and has no navigation bar, rail, sheets, top app bar, segmented buttons or cards [25].

One cheap hedge is worth taking: keep composables free of Android-only calls (pass plain data and lambdas in, keep `Context` out). Then the UI could later move into a Compose Multiplatform module if a browser link ever becomes a hard requirement. The package names (`androidx.compose.material3`) are the same in both.

## 2. Context that shapes the answer

- **There is no server.** The spec excludes "any account system or server run by the team" and makes the app local-first, so "back-end functionality" means on-device code: data model, import, search, model-provider client, background work. A web prototype would need that code written twice or faked twice.
- **A hand-built web prototype already exists.** `prototype/` was created today: about 1,400 lines of HTML, CSS and JS. Its `css/tokens.css` imitates dynamic color with CSS `lch()` tones, described in its own comment as "a close stand-in" for HCT. The components are hand-styled in CSS, and `index.html` loads Material Symbols and the reading fonts from `fonts.googleapis.com`. That is a reasonable throwaway for checking flows. It is not a fair stimulus for the VisAWI variant test, for three reasons:
  - it shows approximated components and approximated colors, not the ones the app will ship;
  - Google Fonts does not load in mainland China without vendoring, as its own comment notes;
  - the plan's decision rule scores the look itself.
  The judgment on the test stimulus belongs to AE and LY; the technical point is that only an Android build shows real dynamic color and real M3 Expressive components.
- **The owner's machine, checked on disk:**
  - Android Studio 2026.2.3 (build 262.10968.63), with bundled JBR `JAVA_VERSION="25.0.4.1"`.
  - SDK `platforms/android-37.0` and `android-37.2`, `build-tools/36.0.0`, `system-images/android-37.0`.
  - One AVD, `Medium_Phone_API_37.0`. No tablet or foldable AVD exists yet.
  - Node.js, Python and Flutter are not installed (confirmed for Python: the `python3` call failed).

## 3. Platform facts checked today

### 3.1 Compose versions (December 2026)

| Item | Version | Date | Source |
|---|---|---|---|
| Compose BOM, latest stable | 2026.12.00 | 2 Dec 2026 (POM Last-Modified) | [2][3] |
| Compose UI, runtime and foundation in that BOM | 1.13.1 | | [2] |
| `androidx.compose.material3:material3` in BOM | 1.5.0 | 18 Nov 2026 | [1][2] |
| `material3-adaptive-navigation-suite` in BOM | 1.5.0 | | [2] |
| `androidx.compose.material3.adaptive:adaptive*` (layout, navigation, navigation3) | 1.3.0 stable (1.4.0-alpha03 newest) | 12 Aug 2026 | [5][3] |
| material3 1.6.0 | alpha03 | 16 Dec 2026 | [1] |

`material3-adaptive` 1.3.0 introduced `adaptive-navigation3`, with `ListDetailSceneStrategy` and `SupportingPaneSceneStrategy` for Navigation 3. Its notes say `ListDetailPaneScaffold` and `SupportingPaneScaffold` "are now supporting margins and edge-to-edge" [5]. Navigation 3 runtime 1.2.2 is stable on Google Maven [60].

### 3.2 Expressive components: stable or experimental in material3 1.5.0

The 1.5.0 notes say "All components and APIs listed under New Material Design 3 Components are stable in 1.5.0, except those listed under Remaining experimental APIs" [1]. That remaining list is: LoadingIndicator (with ContainedLoadingIndicator and PullToRefreshDefaults.LoadingIndicator), MaterialShapes, AppBarWithSearch, `Modifier.carouselParallaxScrollEffect`, and the standalone static BottomSheet. The API signature file on androidx-main still carries `@ExperimentalMaterial3ExpressiveApi` only on LoadingIndicator, MaterialShapes and their helpers [4].

| Component the plan needs or the brief asks about | Status | Evidence |
|---|---|---|
| ButtonGroup (help-ladder levels as connected buttons) | Stable in 1.5.0 | 1.5.0-alpha22: "Promote ButtonGroup APIs to stable" [1] |
| HorizontalFloatingToolbar / FloatingToolbar (actions on selected text) | Stable in 1.5.0 | alpha22: "Graduate Expressive FloatingToolbar APIs to non-experimental" [1] |
| ShortNavigationBar (flexible navigation bar) | Stable since 1.4.0 | 1.4.0-alpha18: "Graduate experimental WideNavigationRail, ShortNavigationBar and NavigationItem APIs" [1] |
| WideNavigationRail, ModalWideNavigationRail | Stable since 1.4.0 | same [1] |
| MaterialExpressiveTheme | Not experimental | 1.5.0 notes: expressive theming graduated. No opt-in annotation in current.txt [1][4] |
| SplitButton | Stable in 1.5.0 | "Graduate SplitButton APIs to non-experimental" [1] |
| FAB menu (FloatingActionButtonMenu, ToggleFloatingActionButton) | Stable in 1.5.0 | "Graduate FAB and FAB Menu APIs from Experimental Expressive" [1] |
| ToggleButton family | Stable in 1.5.0 | "Promote ToggleButtons to stable" [1] |
| Flexible top app bars, FlexibleBottomAppBar | Stable in 1.5.0 | [1] |
| MotionScheme | Stable in 1.5.0 | "Graduate motion scheme from experimental"; `LocalMotionScheme` deprecated in favour of `MaterialTheme.motionScheme` [1] |
| LoadingIndicator, ContainedLoadingIndicator | **Still experimental** | "Revert MaterialShapes and LoadingIndicator promotions to stable" [1] |

On androidx-main, `NavigationSuiteScaffold` (adaptive navigation suite) has the layout types `ShortNavigationBarCompact`, `ShortNavigationBarMedium`, `WideNavigationRailCollapsed` and `WideNavigationRailExpanded` [4b]. One scaffold therefore gives the plan's "navigation bar on phone, rail on tablet" with the Expressive components.

Two source-breaking changes in 1.5.0 matter for the reading-settings sheet:

- Stateless `Slider` and `RangeSlider` overloads are deprecated in favour of `SliderState`, and `onValueChange` is now required [1].
- `ModalBottomSheet` no longer removes the `PartiallyExpanded` anchor by itself [1].

Tutorials written before November 2026 will show the old Slider form.

### 3.3 Build tooling on this machine

- AGP 9.5 is the current line (9.5.3 on Google Maven). Its notes give: maximum supported API level 37; Gradle 9.6.0 minimum and default; SDK Build Tools 36.0.0 minimum and default; JDK 17 minimum [11]. The owner's build-tools 36.0.0 and JBR 25 meet this. AGP 9.4.1 notes record a warning in `generateReleaseRFile` under JDK 25 [11]; this is minor.
- The SDK repository now also offers `platforms;android-37.1` and `build-tools;37.0.0` [12]. Only the experimental `material3-a2ui` artifact asks for compileSdk 37.1. Core material3 1.5.0 removed its compileSdk 37 requirement in alpha23 [1]. compileSdk 37 with the installed android-37.0 platform is enough.
- Compose's default minSdk is 23 [61]. Dynamic color needs API 31 (Android 12), and the plan already falls back to the baseline scheme below that.
- Compose Preview has `@PreviewScreenSizes`, `@PreviewFontScales`, `@PreviewLightDark` and `@PreviewDynamicColors`, a `wallpaper` parameter for simulated dynamic color, and an interactive mode [49]. That covers most visual prototype checks without the emulator.

### 3.4 What Android 16 and 17 (API 36 and 37) change for an app targeting them

| Change | Applies to | Effect on this app | Source |
|---|---|---|---|
| Edge-to-edge opt-out (`windowOptOutEdgeToEdgeEnforcement`) is deprecated and disabled | Target 36+ on Android 16 devices | Draw behind the system bars and handle insets. Compose `Scaffold` and the adaptive scaffolds do this. | [6] |
| Predictive back on by default. `onBackPressed` is not called and `KEYCODE_BACK` is not dispatched | Target 36+ on Android 16+ | Use `BackHandler` or `PredictiveBackHandler` and Navigation 3. Never override `onBackPressed`. Temporary opt-out: `android:enableOnBackInvokedCallback="false"`. | [6] |
| Orientation, resizability and aspect-ratio requests are ignored on displays with smallest width 600 dp or more | Target 36+ | Tablets and unfolded foldables always get a resizable, rotatable window. The 600–839 dp and 840 dp+ layouts must work in both orientations and in split screen. Exceptions: games, sw < 600 dp, and the user's own aspect-ratio setting. | [6] |
| The opt-out from the row above (`PROPERTY_COMPAT_ALLOW_RESTRICTED_RESIZABILITY`) is no longer available | Target 37+ | No escape hatch: the adaptive layout is mandatory. | [8] |
| New runtime permission `ACCESS_LOCAL_NETWORK` | Target 37+ | Affects the open sync decision. "Direct transfer on a local network" would need this permission or a system device picker. | [8] |
| Static final fields cannot be changed by reflection | Target 37+ | Avoid old reflection-based libraries. | [8] |
| JobScheduler runtime quotas now also apply to jobs started while the app is visible and to jobs running alongside a foreground service. This affects WorkManager. | All apps on Android 16 | Background import must checkpoint per page and resume. | [7] |
| `dataSync` foreground services capped at 6 hours per 24 hours | Target 35+ | Do not run import as one long foreground service. | [9] |

Android 17 (API 37) reached stable on 16 June 2026, according to Google's announcement as it appears in search results [10]. With compileSdk and targetSdk 37, the layout plan in the aesthetic document (width classes, panes, no orientation lock) is a platform requirement, not an option.

## 4. The five paths compared

Ratings are mine, based on the facts in sections 3, 5 and 6.

| | A. Native Kotlin + Compose | B. Compose Multiplatform (Wasm web + Android) | C. Flutter (web + Android) | D. TypeScript web + Capacitor | E. Tauri 2 mobile / React Native-Expo |
|---|---|---|---|---|---|
| **Fit to the aesthetic plan** | Full. All named M3 Expressive components are stable. Real device dynamic color. NavigationSuiteScaffold and the adaptive scaffolds are standard. | Good on Android, where the same components come from JetBrains' fork of material3, matching androidx 1.5.0 [15][17]. On web: no device dynamic color, and adaptive is 1.4.0-alpha01 [14]. | Partial. Official `material_ui` 1.14.0 lacks ButtonGroup, FloatingToolbar, flexible nav bar, wide rail, SplitButton and FAB menu [22]. These would need custom widgets or third-party packages. `dynamic_color` 2.1.0 works [23]. | Poor. Look is hand-built: `@material/web` is in maintenance mode and lacks nav bar, rail, sheets, top app bar, segmented buttons and cards [25]. No Capacitor dynamic-color plugin found on npm [26]. | Tauri: same as D (WebView). Expo: `@expo/ui` wraps real Compose components and has Material 3 dynamic colors, but Expo adds components "based on demand" [29]. |
| **Fit to features** (OCR, STT, Keystore, share sheet, background, stylus, SQLite FTS, PDF) | All first-party or bundled native libraries (section 5). | Android parts must sit in `androidMain` behind interfaces. Web prototype must fake them. Room 3 has Wasm support [44]. | Plugins exist for most. Stylus works (Saber is Flutter [64]), but without Jetpack Ink's low-latency path. | WebView: stylus via Pointer Events with higher latency than native front-buffered ink. Long PDFs via pdf.js in a WebView are memory-bound. Every native feature needs a plugin. | Same as D for Tauri. Expo needs native modules for ML Kit, Ink and PDF. |
| **Prototype work that survives into the app** | Nearly all UI code. Fake repositories are replaced by real ones. | Most UI code. Web-only glue is thrown away. | Most UI code, except custom-built Expressive widgets, which stay as maintenance debt. | UI survives only if the app stays a WebView app. | As D, or as Expo. |
| **Learning curve** (student team) | Kotlin + Compose. One language, one IDE, the most official samples. | A + KMP source sets, expect/actual, Gradle module split under AGP 9 [18]. | Dart + Flutter. Different IDE plugin and toolchain. | Lowest if the team already knows web. | Two languages (TS + Rust or Kotlin) and a bridge. |
| **Tooling on this machine today** | Ready now. | Ready (KMP plugin supports Android Studio on Windows from Otter 2025.2.1 [20]). Gradle downloads Node for the Wasm run task [19]. | Install the Flutter SDK (3.50.3 current [24]). | Install Node. Capacitor 9.2.0 [26]. | Install Node and Rust (Tauri 2.13.1 [27]), or Node (Expo). |
| **Main risk** | Android-only: no browser link for remote testers, no HarmonyOS 5+ (section 6.5). | Web target is Beta [13]. CJK IME and text selection in a canvas-rendered web UI not verified. AGP 9 + KMP restructuring. | "No custom widgets" cannot be met until Flutter ships the missing components. No date is given [21]. | The look the plan specifies cannot be reproduced from standard parts. | Highest integration effort, least aligned with the plan. |

### Notes per option

**A. Native Compose.** Two ways to make the prototype:

- **(a) A separate disposable web mock**, like the one now in `prototype/`. It is quick for flows, but every screen gets built twice. It cannot show real dynamic color or real M3 components, so the VisAWI test would score a stand-in.
- **(b) Compose with fake data.** This is the recommended way:
  - one `:app` module;
  - repository interfaces with `Fake*` implementations backed by Kotlin fixture objects (the texts in `prototype/js/data.js` can be ported);
  - Previews for each width class;
  - the emulator, with phone, tablet and resizable AVDs.

  Variant A and Variant B of the plan become one debug setting: `MaterialTheme` with compact density versus `MaterialExpressiveTheme` with default density. The same build then runs both arms of the student test on real devices.

**B. Compose Multiplatform.**

- CMP 1.13.0 (1 December 2026) is current stable [16].
- The Kotlin Multiplatform stability table still lists "Web based on Kotlin/Wasm" as Beta [13]. JetBrains' definition of Beta is "you can use it, and we'll do our best to minimize migration issues for you" [13].
- CMP 1.13.0 pins material3 to androidx Material3 1.5.0 and adaptive to 1.4.0-alpha01 (alpha) [14]. ButtonGroup, FloatingToolbar, ShortNavigationBar, WideNavigationRail, SplitButton, FloatingActionButtonMenu and LoadingIndicator are present in `commonMain` of `compose-multiplatform-core` [17].
- `dynamicLightColorScheme(context)` is Android-only. The web build would show a fixed seed scheme.
- Under AGP 9, the KMP Gradle plugin no longer works with `com.android.application`. The app entry point must move to a separate `androidApp` module, and the shared module must use `com.android.kotlin.multiplatform.library` [18].
- For a student team, B buys a browser link at the cost of a second build target, an alpha adaptive library on web, and extra Gradle structure.

**C. Flutter.**

- Flutter froze Material and Cupertino in the framework in August 2026 and republished them as `material_ui` and `cupertino_ui` on pub.dev. Its post says "work is already underway on official implementations of Liquid Glass and Material 3 Expressive", with no timeline [21].
- The `material_ui` changelog up to 1.14.0 (14 December 2026) adds Expressive support only to IconButton, ElevatedButton, FilledButton, OutlinedButton, TextButton and FloatingActionButton, plus LoadingIndicator, springs and `Typography.material2025` [22].
- The components the plan relies on for navigation and selection actions are missing: ButtonGroup, FloatingToolbar, the flexible navigation bar, the wide rail, SplitButton and the FAB menu.
- The machine has no Flutter SDK.

**D. TypeScript + Capacitor.**

- The `@material/web` README says: "MWC is in maintenance mode pending new maintainers". The roadmap lists navigation bar, navigation drawer, navigation rail, bottom sheet, top app bar, segmented button, card, snackbar and tooltip as "components we have not built yet", and "No future work is planned" [25].
- Last release: v2.5.0, July 2026 [25].
- An npm registry search for Capacitor dynamic-color or Material You plugins returned none [26]. A small custom Android plugin that reads `system_accent1_*` resources would be needed.
- Capacitor itself is current (9.2.0, 11 December 2026) [26] but needs Node.js.

**E. Tauri 2 / React Native-Expo.**

- Tauri 2 (2.13.1; 3.0 in alpha) puts a web UI in the system WebView, with the same Material problem as D. It needs Rust, Node and the NDK [27]. Readest, one of the plan's reference apps, is built on Next.js and Tauri v2 [28]; that shows a reader is feasible, not that M3 Expressive is.
- Expo's `@expo/ui` has been stable since SDK 56 (26 May 2026). It renders real Jetpack Compose components on Android and exposes Material 3 dynamic colors through `useMaterialColors`. Expo says its web components are "experimental" [29].
- `react-native-paper` has open issues for Material 3 Expressive and for the loading indicator [30].
- Either route adds a JS layer on top of the native work this app needs anyway.

## 5. Feature-by-feature stack for option A

| Spec need | Library or approach (version checked) | Works without Google Play services? | Notes |
|---|---|---|---|
| UI | Compose BOM 2026.12.00; material3 1.5.0; adaptive 1.3.0; adaptive-navigation-suite 1.5.0; navigation3 1.2.2 + adaptive-navigation3 1.3.0 [2][5][60] | Yes | Avoid the experimental LoadingIndicator; use the stable wavy progress indicators [1]. |
| Icons | Material Symbols, outlined, imported as vector XML. Google calls `material-icons-extended` "no longer maintained or recommended" [38] | Yes (bundled) | Matches the plan's "Material Symbols only". |
| Reading fonts | Bundle the font files in `res/font`. Compose downloadable fonts only support the provider `com.google.android.gms.fonts`; "custom providers" are "not currently available" [35] | Yes if bundled | Sizes: Noto Sans SC variable 16.9 MB, Noto Serif SC 23.9 MB, LXGW WenKai Regular 24 MB [36][37]. All three CJK options add about 65 MB. Decision belongs to AE/LY: bundle the default and fetch the rest on demand from a host reachable in China, or subset. |
| On-device OCR | ML Kit Text Recognition v2, **bundled** `com.google.mlkit:text-recognition:16.0.1` and `text-recognition-chinese:16.0.1`, about 4 MB per script per architecture [31] | Bundled: expected yes (model statically linked [31][34]); not tested on a GMS-less device | Unbundled `play-services-mlkit-*` downloads through Play services: do not use. Fallback with no Google code: RapidOCR / PaddleOCR (Apache-2.0) [63]. |
| Language detection | ML Kit Language ID, bundled `com.google.mlkit:language-id:17.0.6` [32] | Expected yes | Same caveat. |
| On-device translation (optional fallback only) | ML Kit Translation `com.google.mlkit:translate:17.0.3`, models downloaded on demand [33] | Download host is Google; reachability from mainland China **not verified** | The spec routes translation to the cloud model. Treat ML Kit Translation as optional. |
| Speech-to-text | `SpeechRecognizer.isOnDeviceRecognitionAvailable()` then `createOnDeviceSpeechRecognizer()` (API 31+). Creation throws if no on-device service exists [39]. Bundled fallback: Vosk (`small-cn-0.22` 42 MB, `small-en-us-0.15` 40 MB) [41] or sherpa-onnx streaming zh-en Zipformer, Apache-2.0 [40] | Platform recognizer: depends on the OEM's service. Vosk and sherpa-onnx: yes | The platform reference currently shows "Deprecated in API level 10000" (a preview marker) on both methods, with no explanation [39]. Recheck when Android 18 previews are documented. |
| Protected key storage | Android Keystore AES-256-GCM key (non-exportable) encrypting the API key, ciphertext in DataStore 1.3.0. Optionally Tink 1.24.0 [43] | Yes | `androidx.security:security-crypto` 1.1.0 (July 2025) "Deprecated all APIs in favour of existing platform APIs and direct use of Android Keystore" [42]. Do not start on EncryptedSharedPreferences. Exclude the key store from Auto Backup. |
| Share-sheet import | `ACTION_SEND` / `ACTION_SEND_MULTIPLE` intent filters on the main activity, for `application/pdf`, `image/*`, `text/plain` and `text/markdown` | Yes | Standard platform API. Copy the stream into app storage at once; the granted URI permission is temporary. |
| Background import | WorkManager 2.12.0 [60]. One unique work chain per source; one unit per page or batch of pages; progress via `setProgress`; result written per page | Yes | Android 16 job quotas [7] and the Android 15 `dataSync` cap [9] make checkpointing necessary. The spec already wants "finished pages usable at once". Chinese OEM battery managers stop background work more aggressively (not verified per OEM). |
| PDF render and text | `androidx.pdf` 1.0.0-beta01 (26 Aug 2026): `pdf-compose`, `pdf-viewer`, and `pdf-core`'s `PdfDocument.getPageContent()`. Rendering backported to API 28 [47] | Core: yes. `pdf-ocr-play-services` uses Play services ML Kit: skip it and run bundled ML Kit yourself [47] | Still beta, and some APIs need `@ExperimentalPdfApi`. Fallback for rendering: framework `PdfRenderer`. PdfBox-Android was last pushed in March 2024 [64]. |
| Stylus | Jetpack Ink 1.0.0 stable (17 Dec 2025; 1.1.0 in alpha) [48]. `pdf-ink` exists for PDF annotation [47] | Yes | Test on a real tablet with a pen. |
| Database and keyword search | Room 3.0.x (`androidx.room3`, 3.0.0 on 1 July 2026; 3.0.3 current) with `@Fts5` [44], on `BundledSQLiteDriver` (bundled SQLite compiled with `SQLITE_ENABLE_FTS5` [45]) | Yes | Bundling SQLite gives the same FTS5 on every device and OEM. Room 3 is KSP-only and coroutine-only [44]. |
| Chinese keyword search | Do not rely on the FTS5 `trigram` tokenizer alone: "Substrings consisting of fewer than 3 unicode characters do not match any rows" [46], and most Chinese words are two characters. Index a second column with CJK text split into overlapping character bigrams (also at query time), and use `unicode61` for Latin text. | Yes | Small amount of code, done once in the passage indexer. |
| Meaning-based search (open decision) | Provider embeddings: OpenCode Go `qwen3-embedding-8b`, `gemini-embedding-2`, `text-embedding-3-small` [50], or a domestic provider. On-device alternative: ONNX Runtime Android 1.32.0 [61] with a small multilingual embedding model. Store vectors as BLOBs and score by brute-force cosine in Kotlin | Yes | My estimate: 50,000 passages at 384 dimensions is about 19 M multiply-adds per query, fast on a phone. `sqlite-vec` is still pre-1.0 (v0.1.10-alpha.4) [62]. |
| HTTP model client | OkHttp or Ktor client with kotlinx.serialization. The provider config stores base URL, extra headers and API style (section 7) | Yes | |

## 6. If the users are in mainland China

1. **No Google Play services on most devices.**
   - Use only bundled ML Kit artifacts (`com.google.mlkit:*`), never `com.google.android.gms:play-services-mlkit-*` [31][32].
   - Bundle all fonts and icons; downloadable fonts go through GMS [35].
   - Avoid Firebase, Play Integrity and Play Asset Delivery.
   - ML Kit Translation model downloads come from Google infrastructure. I could not verify whether they work from mainland China.
2. **Dynamic color on Chinese OEM skins** (HyperOS, ColorOS, OriginOS, MagicOS) was not verified. Compose reads the platform `system_accent*` and `system_neutral*` palette on API 31+. Whether each skin fills it from the wallpaper has to be tested on real devices before the VisAWI test.
3. **Distribution.**
   - For the competition and the student test, sign a release APK and sideload it.
   - Publishing in Chinese app stores requires an app filing (APP 备案) under the MIIT notice of August 2023 [57]. Stores commonly also ask for a software copyright certificate and a privacy-policy review; I did not check each store's rules.
   - An app that sends user text to generative-AI providers may face extra review. Not researched here; flag it for the team if store release becomes a goal.
4. **Model providers reachable from China.**
   - OpenAI's and Anthropic's supported-country lists include Taiwan but not mainland China or Hong Kong [56].
   - The domestic OpenAI-compatible endpoints below were read from each provider's own documentation today. Reachability was not tested from inside China.

   | Provider | OpenAI-compatible base URL | Notes |
   |---|---|---|
   | DeepSeek | `https://api.deepseek.com` (Anthropic format at `/anthropic`) | Model name `deepseek-flash`, served by DeepSeek-V4.1-Flash-1214, with vision. Per 1M tokens: $0.15 input / $0.60 output off-peak, $0.30 / $1.20 peak. Pro model `deepseek-v4-pro` has no vision [51]. |
   | Alibaba Model Studio (DashScope / Qwen) | `https://dashscope.aliyuncs.com/compatible-mode/v1` still works. The docs now recommend the workspace domain `https://{WorkspaceId}.cn-beijing.maas.aliyuncs.com/compatible-mode/v1` [52] | Supports the spec's "base URL always editable" rule. |
   | Moonshot (Kimi) | `https://api.moonshot.cn/v1` [53] | |
   | Zhipu (GLM) | `https://open.bigmodel.cn/api/paas/v4` [54] | |
   | SiliconFlow | `https://api.siliconflow.cn/v1` [55] | Hosts many open models, including Qwen and DeepSeek. |

   Model names and prices change monthly. Read them from each console when the evaluation set (spec stage 1) is run, not from this report.
5. **HarmonyOS 5 and later.** Huawei reported more than 100 million devices on HarmonyOS 5, 6 or 7 in November 2026 [58]. Those devices do not run Android APKs natively. Huawei MatePads are common among Chinese students, so a share of the target users could not install an Android-only app.
   - This is a risk to record, not a reason to drop the owner's stated target.
   - If it matters, Compose has an unofficial path to HarmonyOS (Tencent's ovCompose [59]). It is not stable ground for a student team.
6. **Build-time downloads.** Gradle, Google Maven, Maven Central and (for option B) the Node.js download all come from servers outside China. If the team builds from inside China, a mirror may be needed. Not tested.

## 7. OpenCode Go: what the spec says versus what I found

Checked against the Go documentation page and the live models endpoint, read on 17 December 2026 [50]:

| Spec statement | Finding | Status |
|---|---|---|
| Base URL `https://opencode.ai/inference/go`, key as bearer token | Same base. Requests without a key get HTTP 401 "OpenCode Go requires an API key". Keys without Go get 403 `EntitlementError` [50] | Confirmed |
| Model list: `GET /v1/models` | `https://opencode.ai/inference/go/v1/models` returned HTTP 200 **without a key**. Each entry carries `modalities.input`, `capabilities.structured_output`, `limit.context`, and per-API `base_url`. `/openai/v1/models` also answers 200 | Confirmed, and richer than the spec assumed |
| GPT 6 Luna named | `gpt-6-luna` is listed. Recommended API: `responses`. Input: text, images, PDF | Confirmed |
| Embeddings at `/openai/v1/embeddings`, list price | `https://opencode.ai/inference/go/openai/v1/embeddings`. The docs state "Decision and embedding models come at list price, with no Go discount". Models: `text-embedding-3-small` (region-limited), `qwen3-embedding-8b`, `gemini-embedding-2` | Confirmed |
| Confirm the chat path before coding it | OpenAI-style chat: `https://opencode.ai/inference/go/openai/v1/chat/completions`. Anthropic-style: `/anthropic/v1/messages`. Google: `/google/v1beta`. The docs say "every text model also works through the other APIs" | Resolved |
| Usage caps 20% per five hours, 50% per week | "5-hour limit is 20% of your monthly allowance"; "weekly limit is 50% … It resets on Monday at 00:00 UTC". Plans: Go $10/month, Go Plus $40/month, Go Teams $20/member/month | Confirmed |
| Page does not say which models accept images | The models endpoint does. Image input is listed for, among others: `deepseek-v4.1-flash`, `glm-5.3-flash`, `glm-5.4`, `kimi-k3`, `kimi-k3.1-pro`, `qwen3.8-flash`, `qwen3.7-plus`, `minimax-m3.1-flash`, `hy4-flash`, `gpt-6-luna`, `claude-haiku-5-5`. Text-only: `deepseek-v4-pro`, `glm-5.3`, `iceman-contributor-free`, `beam-contributor` | Resolved. Capability flags can be filled from this endpoint, then confirmed by the evaluation set |
| (not in spec) | A chat request without the header `x-opencode-session` is rejected: `{"type":"MissingSessionID", ...}`. Tested today with no key, so the header check runs before authentication. The docs also ask clients to send their own User-Agent. Embedding and decision requests do not need the session header | **New requirement**: the provider layer must support per-provider custom headers |
| (not in spec) | The docs say Go "is designed for OpenCode and other coding agents that produce similar types of requests. Traffic is monitored for abuse." | **Risk**: a study app's traffic is not coding-agent traffic. Do not make Go the default or only provider |
| (not in spec) | Some models are region-limited (`limited_regions: true`). "Beam Contributor" is "Not available in … China". "LongCat 2.5" is "Hosted in China" | Whether opencode.ai itself is reachable from mainland China was not verified |

**Design consequence for the model layer.** One "base URL" field is not enough. Store per provider:

- an API style (OpenAI chat-completions, OpenAI responses or Anthropic messages);
- the base URL for that style;
- an optional models-list URL;
- extra headers, such as `x-opencode-session` set to a per-conversation UUID;
- the key, held in Keystore.

## 8. Recommended delivery plan

The spec's eight build stages and PL's M0 to M3 sequence (report 05) both fit inside these three steps.

### Step 1: front-end prototype, all in Compose, fake data (owner's step 1; PL's M0)

Do this today on this machine; no installs are needed.

1. In Android Studio, create a new project from the Compose "Empty Activity" template.
   - Kotlin DSL and a version catalog.
   - compileSdk 37 and targetSdk 37, using the installed android-37.0 platform.
   - minSdk 28 as a provisional floor (the `androidx.pdf` rendering backport reaches API 28 [47]). The final minimum is the spec's open decision.
2. Dependencies: Compose BOM `2026.12.00`; `material3` and `material3-adaptive-navigation-suite` from the BOM; `androidx.compose.material3.adaptive:adaptive`, `adaptive-layout`, `adaptive-navigation` and `adaptive-navigation3` at `1.3.0`; `androidx.navigation3` runtime and UI at `1.2.2`.
3. Theme:
   - `MaterialExpressiveTheme`, with `dynamicLightColorScheme` / `dynamicDarkColorScheme` on API 31+ and the baseline scheme otherwise.
   - A debug setting switches Variant A (`MaterialTheme`, compact density) and Variant B (Expressive, default density).
   - The reading surface takes its colors from the three fixed presets, never from `colorScheme`.
4. Structure:
   - `ui/` holds the composables; they take plain state and callbacks, with no `Context` inside them.
   - `data/` holds interfaces (`SourceRepository`, `CardRepository`, `ModelGateway`, and so on) with `Fake*` implementations returning canned text.
   - Canned model outputs follow the spec's fixed output structure, so the real gateway can replace them later without changing the UI.
5. Screens first: the plan's three test screens on phone and tablet.
   - Bilingual reader with a selection action open: `HorizontalFloatingToolbar`, results in a sheet or second pane.
   - Card review with the help ladder: `ButtonGroup`.
   - Library by course: list-detail via `ListDetailSceneStrategy`.

   Then PL's loop screens.
6. Previews: `@PreviewScreenSizes`, `@PreviewLightDark`, `@PreviewDynamicColors` and `@PreviewFontScales` on every screen [49].
7. AVDs: create a tablet AVD (for example the "Medium Tablet" profile) and a resizable or foldable AVD on the installed API 37.0 image. The current phone AVD alone cannot show the 600–839 dp and 840 dp+ classes.
8. Hand the student test a signed debug APK on the team's Android phones and tablets. Check dynamic color on at least one Chinese-OEM phone first.

The existing `prototype/` web mock can stay as a sketchpad for flows. It should not receive more work and should not be the stimulus for the VisAWI test.

### Step 2: add on-device "back-end" stage by stage (owner's step 2; spec stages 1–8; PL's M1–M3)

Replace one fake at a time, in the spec's order. Each stage keeps the app runnable.

| Spec stage | Real implementation replaces the fake |
|---|---|
| 1. Model layer and evaluation set | OkHttp or Ktor client; provider config as in section 7; Keystore-encrypted keys in DataStore; per-task routing; output-structure checker with one retry; result cache table; usage counter. The evaluation set runs as instrumented tests or a debug screen. |
| 2. Import, passages, search | SAF file picker and share-sheet intents; WorkManager per-page pipeline; `androidx.pdf` text and render; bundled ML Kit OCR and language ID; Room 3 with FTS5 (bigram column for CJK) on `BundledSQLiteDriver`; embeddings if chosen. |
| 3. Reader and glossary | Real passage anchors; locked-term substitution done in code before display. |
| 4. Feedback loop | Session records; re-test scheduling with WorkManager or a query on app open. |
| 5. Calculations, charts, figures, step check | Expression evaluation in Kotlin; charts drawn with Compose Canvas; Jetpack Ink for stylus derivations. |
| 6–8 | Compare, versions, projects, bundles as zip files; sync after the open decision. Note Android 17's local-network permission [8]. |

### Step 3: "conversion into an Android app" becomes release hardening (owner's step 3)

- Release build with R8, a signing key kept outside the repository, and a versioning scheme.
- Device matrix: at least one phone without Google Play services, one Chinese-OEM phone, one tablet with a stylus, and a foldable or resizable emulator.
- Accessibility pass: TalkBack, font scale and the remove-animations setting.
- Data export and import for the trial.
- If store release is wanted: the app filing and store requirements in section 6.

### Hedge: if a browser link becomes a hard requirement

Move `ui/` and `data/` interfaces into a Compose Multiplatform `shared` module with a `wasmJs` target, add an `androidApp` module (AGP 9 layout [18]), and keep Android services in `androidMain`. This works only if step 1 kept composables free of Android-only calls. Expect Beta-level web issues and the alpha adaptive library on web [13][14].

## 9. Findings

- **ST-1 (load-bearing).** Compose BOM 2026.12.00 (2 Dec 2026) contains material3 1.5.0 (18 Nov 2026) and material3-adaptive 1.3.0 (12 Aug 2026).
  - Stable in 1.5.0: ButtonGroup, FloatingToolbar, SplitButton, ToggleButton, FAB and FAB menu, and Expressive theming. ShortNavigationBar and WideNavigationRail have been stable since 1.4.0.
  - Still experimental: LoadingIndicator, MaterialShapes, AppBarWithSearch, carousel parallax, static BottomSheet.
  - Sources [1][2][4][5]. Confidence high.
- **ST-2 (load-bearing).** The Compose Multiplatform web (Kotlin/Wasm) target is still Beta as of CMP 1.13.0 (1 Dec 2026).
  - CMP ships material3 matching androidx 1.5.0 (Expressive components are in `commonMain`), but adaptive 1.4.0-alpha01 (alpha).
  - Device dynamic color is Android-only.
  - Under AGP 9, KMP needs a separate `androidApp` module.
  - Sources [13][14][17][18]. Confidence high.
- **ST-3 (load-bearing).** Flutter's official Material library (`material_ui` 1.14.0, 14 Dec 2026) adds Expressive only to the button family, FAB, LoadingIndicator, springs and typography. ButtonGroup, FloatingToolbar, flexible navigation bar, wide rail, SplitButton and FAB menu are absent, and the official M3 Expressive work has no timeline. Sources [21][22]. Confidence high.
- **ST-4 (load-bearing).** `@material/web` is in maintenance mode, with no planned work. It has never shipped nav bar, rail, sheets, top app bar, segmented button or card. No Capacitor dynamic-color plugin appears on npm. The web paths (D and E) would have to hand-build the look. Sources [25][26]. Confidence high for MWC, medium for the npm search.
- **ST-5 (load-bearing).** Targeting API 36 disables the edge-to-edge opt-out, turns on predictive back (`onBackPressed` is no longer called), and ignores orientation and resizability locks on displays of 600 dp and wider. Targeting API 37 removes the temporary opt-out and adds the `ACCESS_LOCAL_NETWORK` permission. Sources [6][8]. Confidence high.
- **ST-6 (load-bearing).** OpenCode Go details mostly match the spec, with three additions:
  - Chat requests are rejected without an `x-opencode-session` header.
  - The models endpoint lists input modalities per model.
  - The service is "designed for … coding agents" and monitored for abuse.

  Chat paths are `/openai/v1/chat/completions` and `/anthropic/v1/messages`. Source [50]. Confidence high.
- **ST-7 (load-bearing).** Without Google Play services:
  - Bundled ML Kit text recognition (Latin and Chinese, about 4 MB per script per architecture) and bundled language ID are available. Expected to work; not device-tested.
  - ML Kit Translation downloads models on demand.
  - Compose downloadable fonts only support the GMS provider, so fonts must be bundled. CJK reading fonts are 17–24 MB each.
  - Sources [31][32][33][35][36][37]. Confidence medium-high.
- **ST-8 (load-bearing).** `androidx.security:security-crypto` 1.1.0 deprecated all its APIs, EncryptedSharedPreferences included, "in favour of existing platform APIs and direct use of Android Keystore". Store keys as Keystore-AES-GCM ciphertext in DataStore. Source [42]. Confidence high.
- **ST-9.** Room 3.0 adds `@Fts5`, and the bundled SQLite driver compiles FTS5 in. The trigram tokenizer cannot match queries shorter than 3 characters, so Chinese search needs a bigram column. Sources [44][45][46]. Confidence high.
- **ST-10.** On-device speech recognition depends on an OEM-provided service (`isOnDeviceRecognitionAvailable`). Plan a bundled fallback: Vosk small models of about 40 MB each, or sherpa-onnx, both Apache-2.0. Sources [39][40][41]. Confidence medium.
- **ST-11.** HarmonyOS 5+ passed 100 million devices in November 2026 and does not run APKs natively. Part of a Chinese student audience may be unreachable by any Android-only build. Sources [58][59]. Confidence medium.
- **ST-12.** The owner's machine already matches AGP 9.5 defaults: build-tools 36.0.0, JDK 17+ (JBR 25), API 37 support. It has only a phone AVD. Sources [11][12]. Confidence high.
- **ST-13.** WorkManager-based import must checkpoint per page. Android 16 applies job runtime quotas to jobs started in the foreground and to jobs running beside a foreground service, and Android 15 caps `dataSync` foreground services at 6 hours per 24 hours. Sources [7][9]. Confidence high.
- **ST-14.** Expo UI (stable since SDK 56) renders real Compose components with Material 3 dynamic colors. This makes React Native the least weak non-native option, but it adds Node and a JS layer for no gain the plan needs. Source [29]. Confidence medium.

## 10. Risks

1. **Android-only reach.** No browser link for remote reviewers, no iPhone testers, no HarmonyOS 5+ users. The hedge is in section 8.
2. **Pre-stable pieces in the recommended stack.** `androidx.pdf` (beta), Room 3 (new major version; fewer tutorials than Room 2.8), Navigation 3 (stable, but newer than Navigation 2). Lock versions in the catalog and keep a spike per library before stage 2.
3. **Student learning curve with Kotlin, Compose and coroutines,** if the team comes from web or Java. Use Google's official samples and keep the architecture to the plain UI / data split.
4. **OpenCode Go terms and traffic monitoring.** Keep at least one domestic OpenAI-compatible provider tested in the evaluation set.
5. **Unverified behaviour in China:** ML Kit bundled models on GMS-less phones, dynamic color on OEM skins, ML Kit Translation downloads, reachability of opencode.ai. Each needs one real-device check early.
6. **APK size if every CJK font is bundled** (about 65 MB for three CJK families before Latin fonts and speech models).

## 11. Open questions for the owner

1. Does anyone outside the team need to try the prototype from a browser link, for example competition judges? If yes, plan the section 8 hedge from the start.
2. Which devices will the student test use, and how many run HarmonyOS 5+ or lack Google Play services?
3. What does the team already know: Java or Kotlin, web, or Dart?
4. Will the app go to Chinese app stores, or stay a sideloaded APK for the competition?
5. Minimum Android version (spec open decision). A provisional floor of API 28 is suggested above.

## 12. Overlaps left to other areas

- AE: whether the variant test may use the existing web mock. Technically, only an Android build shows real dynamic color and components.
- LY: CJK font list versus APK size.
- PL: the M0–M3 sequence; mapped above to tools only.
- OS: reuse of Read You, Saber and Readest code. All are GPL or AGPL (Read You and Saber GPL-3.0; Readest and KOReader AGPL-3.0) [64].
- EV: the brute-force vector search estimate in section 5 is mine and unmeasured.

## Sources

1. Android Developers, Compose Material 3 release notes (1.4.0, 1.5.0, 1.6.0-alpha). https://developer.android.com/jetpack/androidx/releases/compose-material3
2. Google Maven, Compose BOM 2026.12.00 POM. https://dl.google.com/android/maven2/androidx/compose/compose-bom/2026.12.00/compose-bom-2026.12.00.pom
3. Google Maven, androidx.compose and material3.adaptive group indexes. https://dl.google.com/android/maven2/androidx/compose/group-index.xml and https://dl.google.com/android/maven2/androidx/compose/material3/adaptive/group-index.xml
4. androidx (GitHub mirror), material3 API signature file. https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/api/current.txt
   4b. Same, adaptive navigation suite. https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3-adaptive-navigation-suite/api/current.txt
5. Android Developers, Compose Material 3 Adaptive release notes. https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive
6. Android Developers, Behavior changes: apps targeting Android 16. https://developer.android.com/about/versions/16/behavior-changes-16
7. Android Developers, Behavior changes: all apps (Android 16). https://developer.android.com/about/versions/16/behavior-changes-all
8. Android Developers, Behavior changes: apps targeting Android 17. https://developer.android.com/about/versions/17/behavior-changes-17
9. Android Developers, Behavior changes: apps targeting Android 15. https://developer.android.com/about/versions/15/behavior-changes-15
10. Android Developers Blog, "Android 17 is here" (seen in search results; stable date 16 June 2026). https://developer.android.com/blog/posts/android-17-is-here
11. Android Developers, Android Gradle plugin release notes (AGP 9.5 compatibility). https://developer.android.com/build/releases/gradle-plugin
12. Android SDK repository manifest (platforms and build-tools). https://dl.google.com/android/repository/repository2-3.xml
13. Kotlin docs, Stability of supported platforms. https://kotlinlang.org/docs/multiplatform/supported-platforms.html
14. Kotlin docs, What's new in Compose Multiplatform 1.13.0. https://kotlinlang.org/docs/multiplatform/whats-new-compose-113.html
15. Kotlin docs, Compose Multiplatform compatibility and versions. https://kotlinlang.org/docs/multiplatform/compose-compatibility-and-versioning.html
16. GitHub, JetBrains/compose-multiplatform releases. https://github.com/JetBrains/compose-multiplatform/releases
17. GitHub, JetBrains/compose-multiplatform-core, material3 commonMain sources. https://github.com/JetBrains/compose-multiplatform-core/tree/jb-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3
18. Kotlin docs, Migrating a KMP project to AGP 9 (seen in search results). https://kotlinlang.org/docs/multiplatform/multiplatform-project-agp-9-migration.html
19. Kotlin docs, Set up a Kotlin/JS project (Node.js auto-download). https://kotlinlang.org/docs/js-project-setup.html
20. Kotlin docs, Recommended IDEs (KMP plugin on Windows; seen in search results). https://kotlinlang.org/docs/multiplatform/recommended-ides.html
21. Flutter blog, "Material and Cupertino decoupling are here" (9 Sep 2026). https://flutter.dev/blog/decoupling-material-cupertino
22. pub.dev, material_ui 1.14.0, and its changelog. https://pub.dev/packages/material_ui and https://github.com/flutter/packages/blob/main/packages/material_ui/CHANGELOG.md
23. pub.dev, dynamic_color 2.1.0. https://pub.dev/packages/dynamic_color
24. Flutter release manifest (stable 3.50.3, 10 Dec 2026). https://storage.googleapis.com/flutter_infra_release/releases/releases_windows.json
25. GitHub, material-components/material-web README and roadmap; maintenance-mode announcement. https://github.com/material-components/material-web , https://github.com/material-components/material-web/blob/main/docs/roadmap.md , https://github.com/material-components/material-web/discussions/5642
26. GitHub, ionic-team/capacitor releases (9.2.0); npm registry search. https://github.com/ionic-team/capacitor/releases , https://registry.npmjs.org/-/v1/search?text=capacitor%20dynamic%20color
27. GitHub, tauri-apps/tauri releases. https://github.com/tauri-apps/tauri/releases
28. GitHub, readest/readest README (Next.js 16 and Tauri v2). https://github.com/readest/readest
29. Expo blog, "Expo UI is now stable: SwiftUI and Jetpack Compose from a single import" (26 May 2026). https://expo.dev/blog/expo-ui-stable-sdk-56
30. GitHub, callstack/react-native-paper (issue "Material 3 expressive"). https://github.com/callstack/react-native-paper
31. Google ML Kit, Text recognition v2 on Android (bundled vs unbundled; updated 14 Dec 2026). https://developers.google.com/ml-kit/vision/text-recognition/v2/android
32. Google ML Kit, Language identification on Android. https://developers.google.com/ml-kit/language/identification/android
33. Google ML Kit, Translation on Android. https://developers.google.com/ml-kit/language/translation/android
34. Android Developers Blog, "ML Kit: on-device machine learning solutions" (June 2020; standalone and bundled SDK). https://android-developers.googleblog.com/2020/06/mlkit-on-device-machine-learning-solutions.html
35. Android Developers, Work with fonts in Compose (downloadable fonts provider). https://developer.android.com/develop/ui/compose/text/fonts
36. GitHub, google/fonts: ofl/notosanssc and ofl/notoserifsc. https://github.com/google/fonts/tree/main/ofl/notosanssc , https://github.com/google/fonts/tree/main/ofl/notoserifsc
37. GitHub, lxgw/LxgwWenKai release v1.530. https://github.com/lxgw/LxgwWenKai/releases
38. Android Developers, Material icons in Compose. https://developer.android.com/develop/ui/compose/graphics/images/material
39. Android Developers, SpeechRecognizer reference. https://developer.android.com/reference/android/speech/SpeechRecognizer
40. GitHub, k2-fsa/sherpa-onnx; Android build guide. https://github.com/k2-fsa/sherpa-onnx , https://k2-fsa.github.io/sherpa/onnx/android/build-sherpa-onnx.html
41. Vosk, model list (small-cn-0.22 42M; small-en-us-0.15 40M). https://alphacephei.com/vosk/models
42. Android Developers, androidx.security release notes (security-crypto 1.1.0). https://developer.android.com/jetpack/androidx/releases/security
43. Maven Central, tink-android metadata (1.24.0). https://repo1.maven.org/maven2/com/google/crypto/tink/tink-android/maven-metadata.xml
44. Android Developers, Room 3 release notes (3.0.0, 1 July 2026; @Fts5). https://developer.android.com/jetpack/androidx/releases/room3
45. GitHub, androidx sqlite-bundled build file (SQLITE_ENABLE_FTS5). https://github.com/androidx/androidx/blob/androidx-main/sqlite/sqlite-bundled/build.gradle
46. SQLite, FTS5 documentation (trigram tokenizer notes). https://www.sqlite.org/fts5.html
47. Android Developers, androidx.pdf release notes (1.0.0-beta01, 26 Aug 2026); pdf-core API file. https://developer.android.com/jetpack/androidx/releases/pdf , https://github.com/androidx/androidx/blob/androidx-main/pdf/pdf-core/api/current.txt
48. Android Developers, androidx.ink release notes (1.0.0, 17 Dec 2025). https://developer.android.com/jetpack/androidx/releases/ink
49. Android Developers, Preview your UI with composable previews. https://developer.android.com/develop/ui/compose/tooling/previews
50. OpenCode docs, Go; and the live models endpoint (fetched 17 Dec 2026). https://opencode.ai/docs/go/ , https://opencode.ai/inference/go/v1/models
51. DeepSeek API docs and pricing. https://api-docs.deepseek.com/ , https://api-docs.deepseek.com/quick_start/pricing
52. Alibaba Cloud Model Studio, OpenAI compatibility (DashScope). https://help.aliyun.com/zh/model-studio/compatibility-of-openai-with-dashscope
53. Moonshot AI, Start using the Kimi API. https://platform.moonshot.cn/docs/guide/start-using-kimi-api
54. Zhipu BigModel, OpenAI compatibility. https://docs.bigmodel.cn/cn/guide/develop/openai/introduction
55. SiliconFlow, Quickstart. https://docs.siliconflow.cn/cn/userguide/quickstart
56. OpenAI, Supported countries and territories; Anthropic, Supported countries. https://platform.openai.com/docs/supported-countries , https://www.anthropic.com/supported-countries
57. State Council policy library, MIIT notice on app filing (August 2023; seen in search results). https://www.gov.cn/zhengce/zhengceku/202308/content_6897341.htm
58. TechNode, "Huawei's native HarmonyOS tops 100 million installations" (16 Nov 2026; seen in search results); SCMP report of the same milestone. https://technode.com/2026/11/16/huaweis-native-harmonyos-tops-100-million-installations-third-party-tracker-estimates/ , https://www.scmp.com/tech/big-tech/article/3375680/huaweis-home-grown-harmonyos-passes-100-million-device-mark-landmark-moment
59. GitHub, Tencent-TDS/ovCompose-sample. https://github.com/Tencent-TDS/ovCompose-sample
60. Google Maven group indexes: androidx.work (2.12.0), androidx.navigation3 (1.2.2), androidx.datastore (1.3.0), androidx.ink, androidx.pdf, androidx.room3, androidx.sqlite. https://dl.google.com/android/maven2/androidx/work/group-index.xml (same pattern for the other groups)
61. Android Developers, Compose UI release notes (default minSdk 23); Maven Central onnxruntime-android (1.32.0). https://developer.android.com/jetpack/androidx/releases/compose-ui , https://repo1.maven.org/maven2/com/microsoft/onnxruntime/onnxruntime-android/maven-metadata.xml
62. GitHub, asg017/sqlite-vec (v0.1.10-alpha.4). https://github.com/asg017/sqlite-vec
63. GitHub, RapidAI/RapidOCR and PaddlePaddle/PaddleOCR (Apache-2.0). https://github.com/RapidAI/RapidOCR , https://github.com/PaddlePaddle/PaddleOCR
64. GitHub, reference apps and PDF library: saber-notes/saber (Dart, GPL-3.0), ReadYouApp/ReadYou (Kotlin, GPL-3.0), readest/readest (AGPL-3.0), koreader/koreader (AGPL-3.0), TomRoush/PdfBox-Android (last push Mar 2024). https://github.com/saber-notes/saber , https://github.com/ReadYouApp/ReadYou , https://github.com/readest/readest , https://github.com/koreader/koreader , https://github.com/TomRoush/PdfBox-Android
