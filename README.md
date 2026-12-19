# Study app: plan and web prototype

A bilingual (English and Chinese) study app for university students. This repository holds the planning documents and a clickable web prototype that serves as the M0 flow specification for the Android app, and the Android app itself (step 1: the Compose front end with fake data).

## Contents

- `docs/EXECUTION_PLAN.md`: the execution plan, with answers to the design questions, the study loop, layout by screen size, build order and open decisions.
- `docs/research/`: eight research reports (aesthetic, evidence checks, avoiding the AI look, learning science, product loop, open source, tech stack, layout).
- `docs/source/`: the original aesthetic plan and functional specification.
- `prototype/`: a zero-build HTML, CSS and JS prototype of the app inside a simulated phone or tablet frame. `prototype/signature.html` renders the signature sheet.
- `docs/SIGNATURE_SHEET.md`: the app's own visual elements (reading page, AI marker, mastery glyphs, source chip, source-link outline, app icon); everything else is stock Material.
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
- `ui/`: Today, Library, Projects, card detail and Settings; navigation bar on phones and rail on tablets; the teal neutral scheme (with "Follow device" as an option); the drawn mastery glyphs from the signature sheet.

The app follows the system language, and on Android 13 and later the per-app language setting (English or 简体中文).

## Running the prototype

The prototype is static, but browsers block local scripts on `file://`, so serve the folder over HTTP. Any static server works, for example:

```
jwebserver -b 127.0.0.1 -p 5173 -d prototype
```

(`jwebserver` ships with JDK 18+, including Android Studio's bundled JBR.) Then open http://127.0.0.1:5173/.

The bar at the top switches the device (phone, tablet portrait, tablet landscape, window), Variant A (Material 3) or B (Material 3 Expressive), light or dark, the motion setting (full, reduced, or follow the system), the interface language (English or 中文; course content stays as written), the wallpaper color, and a student test panel.

## Motion

`prototype/js/motion.js` is a small WAAPI motion engine. Each render is diffed: new keyed elements enter, changed values pulse, leaving overlays exit as inert ghosts, shared elements morph (FLIP), and route changes use shared-axis or fade-through transitions. Durations and easings come from the Material 3 motion tokens in `prototype/css/motion.css`. Reduced motion turns every enter and exit into a short fade.
