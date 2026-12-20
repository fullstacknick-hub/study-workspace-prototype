# Study app: plan and web prototype

A bilingual (English and Chinese) study app for university students. This repository holds the planning documents and a clickable web prototype, and the Android app itself (step 1: the Compose front end with fake data). The prototype is the specification for the Android app and is ahead of it: since 19 December 2026 it has a new look, Broadsheet, while the Android code still has the earlier Material look.

## Contents

- `docs/EXECUTION_PLAN.md`: the execution plan, with answers to the design questions, the study loop, layout by screen size, build order and open decisions.
- `docs/research/`: eight research reports (aesthetic, evidence checks, avoiding the AI look, learning science, product loop, open source, tech stack, layout).
- `docs/source/`: the aesthetic plan (rewritten on 19 December 2026 for the new look) and the functional specification as it came with the brief.
- `prototype/`: a zero-build HTML, CSS and JS prototype of the app inside a simulated phone or tablet frame. `prototype/signature.html` draws the signature sheet, `prototype/directions/` holds the three samples the look was chosen from, and `prototype/tools/browser.js` drives a browser for checks.
- `docs/SIGNATURE_SHEET.md`: the look in one place: colors, rules, type, reading page, AI marker, mastery glyphs, source chip, the three motions, contrast, and what not to do.
- `docs/MICROCOPY.md`: the bilingual (English and Chinese) wording of every UI string.
- `android/`: the Android app in Kotlin and Jetpack Compose (step 1 of the plan: the front end with fake data).

## Android app

Open `android/` in Android Studio, or build from a terminal with Android Studio's bundled JDK:

```
cd android
gradlew testDebugUnitTest assembleDebug
```

Kotlin 2.5, AGP 9.5, Compose BOM 2026.12.00 (material3 1.5.0), compileSdk 37.2, minSdk 28. The layout:

- `domain/`: the learning rules ported from `prototype/js/domain.js` (mastery states T2–T10, review queue, help ladder, teach-back pass rule, midpoint elasticity), with unit tests. A state change returns its reason as data, so the UI can show it in either language.
- `data/`: repository interfaces and `FakeStudyRepository`, which serves the prototype's sample course on a fixed "today" (17 Dec 2026). Step 2 replaces it one piece at a time.
- `ui/`: Today, Library, Projects, card detail and Settings, in the earlier Material look; navigation bar on phones and rail on tablets; the teal neutral scheme (with "Follow device" as an option); the drawn mastery glyphs, which both looks share.

The app follows the system language, and on Android 13 and later the per-app language setting (English or 简体中文).

## Running the prototype

The prototype is static, but browsers block local scripts on `file://`, so serve the folder over HTTP. Any static server works, for example:

```
jwebserver -b 127.0.0.1 -p 5173 -d prototype
```

(`jwebserver` ships with JDK 18+, including Android Studio's bundled JBR.) Then open http://127.0.0.1:5173/.

The bar at the top switches the device (phone, tablet portrait, tablet landscape, this window), light or dark, the motion setting (full, reduced, or follow the system) and the interface language (English or 中文). "Fill example answer" writes an example answer on a card page, for demonstrations. "Student test" opens the panel for a moderated test session.

## Motion

The app has three fixed motions and no others. Position: an item that changes place travels along its column. Level: a page, pane, sheet or menu unfolds from the control that opened it and folds back. State: a rule is drawn under what changed. Every duration and curve is in `prototype/css/motion.css`. `prototype/js/motion.js` compares the page before and after each render and plays the first two; the third is CSS. With reduced motion nothing travels or unfolds, and a page or sheet only fades for a moment.
