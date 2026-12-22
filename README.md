# Study app: plan and web prototype

A bilingual (English and Chinese) study app for university students. This repository holds the planning documents and a clickable web prototype, and the Android app itself (step 1: the Compose front end with fake data). The prototype is the specification for the Android app and is ahead of it: it has a look of its own, a textbook page with notes in its margin, while the Android code still has the earlier Material look. `AGENTS.md` holds the rules for anyone, person or agent, who changes this repository.

## Contents

- `docs/EXECUTION_PLAN.md`: the execution plan, with answers to the design questions, the study loop, layout by screen size, build order and open decisions.
- `docs/research/`: eight research reports (aesthetic, evidence checks, avoiding the AI look, learning science, product loop, open source, tech stack, layout).
- `docs/source/`: the aesthetic plan (rewritten for the look, last on 22 December 2026) and the functional specification (amended on 20 December 2026, changes marked).
- `docs/stages/`: one note in Chinese for each stage of the second round: what changed, how to walk through it, what is left.
- `prototype/`: a zero-build HTML, CSS and JS prototype of the app inside a simulated phone or tablet frame. `prototype/signature.html` draws the signature sheet, `prototype/directions/` holds the three samples the look was chosen from, and `prototype/tools/` holds the browser part of the checks.
- `docs/SIGNATURE_SHEET.md`: the look in one place: colors, lines, type, controls and their states, reading page, AI label, mastery glyphs, source number, the four motions, contrast, and what not to do.
- `docs/MICROCOPY.md`: the bilingual (English and Chinese) wording of every UI string.
- `android/`: the Android app in Kotlin and Jetpack Compose (step 1 of the plan: the front end with fake data).

## Android app

Open `android/` in Android Studio, or build from a terminal with Android Studio's bundled JDK:

```
cd android
gradlew testDebugUnitTest assembleDebug
```

Kotlin 2.5, AGP 9.5, Compose BOM 2026.12.00 (material3 1.5.0), compileSdk 37.2, minSdk 28. The layout:

- `domain/`: the learning rules ported from `prototype/js/domain.js` (mastery states T2–T10, review queue, help ladder, teach-back pass rule, midpoint elasticity), with unit tests. The prototype's rules have moved on since: two passed checks on one day count as one, a failed check starts the count again, and the first check comes after 1 day. A state change returns its reason as data, so the UI can show it in either language.
- `data/`: repository interfaces and `FakeStudyRepository`, which serves the prototype's sample course on a fixed "today" (17 Dec 2026). Step 2 replaces it one piece at a time.
- `ui/`: Today, Library, Projects, card detail and Settings, in the earlier Material look; navigation bar on phones and rail on tablets; the teal neutral scheme (with "Follow device" as an option); the drawn mastery glyphs, which both looks share.

The app follows the system language, and on Android 13 and later the per-app language setting (English or 简体中文).

## Running the prototype

The prototype is static, but browsers block local scripts on `file://`, so serve the folder over HTTP. Any static server works, for example:

```
jwebserver -b 127.0.0.1 -p 5173 -d prototype
```

(`jwebserver` ships with JDK 18+, including Android Studio's bundled JBR. If it is not found, start it from Android Studio's folder, on Windows `& "C:\Program Files\Android\Android Studio\jbr\bin\jwebserver.exe" -b 127.0.0.1 -p 5173 -d prototype` in PowerShell.) Then open http://127.0.0.1:5173/.

The first time, the app offers to look around in a sample course or to start with your own material: a PDF, Word, PowerPoint, text or Markdown file, or pasted text. Files are read on the device and only their text is kept. Reading a PDF needs a connection the first time, because its reader is loaded when it is needed. You can also create an account or sign in. Accounts are simulated: they exist only in this browser, and a page that is not on `localhost`, `127.0.0.1` or https has none, because the browser then has no encryption. Looking around works everywhere. Each account and the guest have their own learning data; signing in and out is in Settings.

The bar at the top switches the device (phone, tablet portrait, tablet landscape, this window), light or dark, the motion setting (full, reduced, or follow the system) and the interface language (English or 中文). "Fill example answer" writes an example answer on a card page, for demonstrations. "Test panel" opens three parts beside the device: the logic checks, a moderated student test, and demo controls (advance the sample course by a day, go back to 17 December, act in Projects as another member of the group or as somebody outside it, reset the sample data of whoever is using the app). A student test runs as a guest and puts your own account and data back at the end.

## Checks

```
node prototype/js/test.js
```

It needs Node 18 or later and Chrome or Edge, and no packages. Visual Studio 2022 brings a Node of its own, in its folder under `MSBuild\Microsoft\VisualStudio\NodeJs`. It checks the learning rules, the sample course, saved data, accounts, the rules of group work, the daily reading and its order, links between notes, cards, terms and sources, the layout of the graph, the wording and the colours of text, then walks through every page in a browser: three sizes, both languages, light and dark, with whole tasks done by real clicks, among them the whole loop from an empty browser to a check passed on the next day, reading and liking an article, adding it to the library, pasting and changing paragraphs, judging an answer yourself, going back to the source after a miss, writing a note with links, renaming what it links to, and moving, zooming and filtering the graph. It prints one line for each check, takes about five minutes with the two browsers it starts, and ends with exit code 1 if one fails. `--one` uses one browser, for a computer with little memory, `--logic` leaves the browser out, `--only <text>` runs the checks whose name contains the text, and `--shots <folder>` saves a picture of every page.

`node prototype/tools/check-articles.js` is not part of these checks. It opens every article of the daily reading on its own site and compares the title and the date. It needs the network and is run by hand, when the list is changed.

## Motion

The app has four motions and no others. Answer: a control changes the moment it is pressed and lets go slowly. Unfold: a page, pane, sheet or menu opens out of the control that was used and goes back the same way. Shift: an item that changes place travels along its column. Stroke: a green line is drawn under what has just changed. Every duration and curve is in `prototype/css/motion.css`. `prototype/js/motion.js` compares the page before and after each render and plays the second and the third; the others are CSS. With reduced motion nothing travels or unfolds, and a page or sheet only fades in for a moment.
