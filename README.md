# Study app: plan and web prototype

A bilingual (English and Chinese) study app for university students. This repository holds the planning documents and a clickable web prototype, and the Android app itself (step 1: the Compose front end with fake data). The prototype is the specification for the Android app and is ahead of it: it has every function (also a focus clock and a conversation with the AI) and a look of its own, a strict grid of tiles, while the Android code still has the earlier Material look. `AGENTS.md` holds the rules for anyone, person or agent, who changes this repository.

## Contents

- `docs/EXECUTION_PLAN.md`: the execution plan, with answers to the design questions, the study loop, layout by screen size, build order and open decisions.
- `docs/research/`: eight research reports (aesthetic, evidence checks, avoiding the AI look, learning science, product loop, open source, tech stack, layout).
- `docs/source/`: the aesthetic plan (its reasons; its look was replaced on 22 December 2026) and the functional specification (amended on 20 December 2026, changes marked).
- `docs/stages/`: one note in Chinese for each stage of the second round: what changed, how to walk through it, what is left.
- `prototype/`: a zero-build HTML, CSS and JS prototype. `index.html` is the frame with the device, the switches and a list of all functions; `app.html` is the app alone. `prototype/directions/` holds the three first samples of a look, and `prototype/tools/` the browser part of the checks.
- `docs/SIGNATURE_SHEET.md`: the look in one place: grid, colors, type, pieces, motion, what not to do, and how to bring it to Android.
- `docs/MICROCOPY.md`: the bilingual (English and Chinese) wording of every UI string; `node prototype/tools/words.js` writes the words of the pages into it.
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

## The prototype online

- https://fullstacknick-hub.github.io/study-workspace-prototype/: for everyone. On a phone the app fills the window; the bar above it switches the device and opens every function.
- https://fullstacknick-hub.github.io/study-workspace-prototype/app.html: the app alone, without switches. It takes the layout that fits the window.

GitHub Pages serves the branch `gh-pages`. It holds only the content of `prototype/` from one commit and is never edited by hand. A push of another branch does not change the site. To put the last commit online, in Git Bash:

```
git fetch origin gh-pages
git push origin "$(git commit-tree HEAD:prototype -p origin/gh-pages -m "Prototype from $(git rev-parse --short HEAD)")":refs/heads/gh-pages
```

## Running the prototype

The prototype is static, but browsers block local scripts on `file://`, so serve the folder over HTTP. Any static server works, for example:

```
jwebserver -b 127.0.0.1 -p 5173 -d prototype
```

(`jwebserver` ships with JDK 18+, including Android Studio's bundled JBR. If it is not found, start it from Android Studio's folder, on Windows `& "C:\Program Files\Android\Android Studio\jbr\bin\jwebserver.exe" -b 127.0.0.1 -p 5173 -d prototype` in PowerShell.) Then open http://127.0.0.1:5173/.

The bar at the top switches the device: "铺满" (the app fills the window, the first choice in a narrow one), phone, tablet upright, tablet on its side. Words are shown in their real size where the window has room, and a line above the device says how large it is shown; "看整台" makes the whole device fit. "功能和设置" opens a list of every function, and the language, light or dark, the motion, the connection, and the colors of the strips on Today. "到明天" moves the course on by a day, so that checks come due.

The app begins with a sample course. In its settings it can be put back, or begun with nothing but your own material: a Word, PowerPoint, text or Markdown file, or pasted text. Files are read on the device and only their text is kept. Everything you do stays in this browser. Accounts are simulated: they exist only in this browser, and need `localhost`, `127.0.0.1` or https.

**It is a demonstration.** The answers of the AI are prepared in advance; for another question it shows the closest passages and says so. Camera, speech and handwriting show an example. A PDF of your own cannot be read, only the example. The model provider is a form that connects to nothing.

`app.html` takes `view=today|library|projects`, `open=<page>:<id>` (such as `open=card:c2`), `lang=en`, `theme=dark`, `motion=reduced`, `net=off` and `keep=off` (nothing is saved).

## Checks

```
node prototype/js/test.js
```

It needs Node 18 or later and Chrome or Edge, and no packages. Visual Studio 2022 brings a Node of its own, in its folder under `MSBuild\Microsoft\VisualStudio\NodeJs`. It checks the learning rules, the sample course, saved data, accounts, the rules of group work, daily reading, links, the graph, the wording and the colors of text. Then it opens every page in a browser at three sizes, in both languages, light and dark, and looks for small text, low contrast, overflow, small targets, missing words and errors; goes through whole tasks with real clicks, from adding a lecture to the check of the next day, asking without a connection, group work, an account and an empty start; compares pictures of every control at rest, pointed at and pressed; and opens pages with the fonts held back, where every word must end in the same place; and opens pages in ordinary windows, narrow, low and wide, and every device in the frame. It prints a line for each logic check and for each fault of a page, and ends with exit code 1 if one fails. `--one` uses one browser, for a computer with little memory, `--logic` leaves the browser out, `--only <text>` runs the logic checks whose name contains the text. `node prototype/tools/pages.js look|more|use|loop|feel|late|fit` runs one part of the pages.

`node prototype/tools/check-articles.js` is not part of these checks. It opens every article of the daily reading on its own site and compares the title and the date. It needs the network and is run by hand, when the list is changed.

## Motion

One spring drives everything that moves, in `prototype/js/spring.js`: a tile grows into its page and shrinks back, a seam runs between two cards, a card turns over to its result, a course folds, a source is picked up and put down. It can be caught by a finger and turned round on the way. The two numbers of the spring go straight into Compose. With reduced motion there is only a short fade.
