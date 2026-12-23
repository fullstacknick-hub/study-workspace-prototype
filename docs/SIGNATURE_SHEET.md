# Signature sheet

Date: 22 December 2026. The look is the **Swiss tile grid** (瑞士拼格), from the owner's brief of that day and inspired by the work of Slava Kornilov. It replaced the colour e-ink shelf on the same day. The whole prototype has it; pictures are in `docs/stages/stage-9/` and, for the navigation, focus, conversation, graph and serif titles of stage 10, in `docs/stages/stage-10/`; the box of the conversation, the graph and the clocks changed once more in stage 11, `docs/stages/stage-11/`. What is large and what is small on Today and in the Library is from stage 12, `docs/stages/stage-12/`.

The values are in `prototype/css/tokens.css` and the spring in `prototype/js/spring.js`. If this sheet and those files disagree, one of them is wrong: correct it. **The Android code still has an earlier look** (Material 3). "Android" at the end says how to bring this one there.

- Sizes are CSS px in the prototype, which equal dp on Android; 1 rem is 16 sp.
- Text has a contrast of 4.5:1 or more. A check computes it from the tokens and a second one measures it on the painted page.

## The idea

> **A sheet of tiles on a strict grid. The biggest tile is the next thing to do. Open one, and it grows into its page.**

**One main thing on a page (since stage 12).** The app is for reading material and remembering it. On every page the one thing that serves this is the largest text and has the one black control. What only helps is a row or a small key, always with its name, never a tile with a bare number. The name of the page is small.

Nothing of his is in this repository: no picture, icon, text or composition of a screen. What was learnt from which work is in `docs/stages/stage-9.md` and `stage-10.md`.

## Grid

| | Phone | Tablet upright | Tablet on its side |
|---|---|---|---|
| From | | 600 | 1000 |
| Columns | 4 | 8 | 12 |
| Margin | 12 | 20 | 20, and 108 for the navigation at the left; from 1508 px wide `(100vw - 1508px) / 2`, so the tiles stop growing |

Gap 8, corners of a tile 14, inside a tile 16. A tile is a multiple of one square cell (`--cell`). Its edge is only its ground: no line, shadow or gradient. A very faint grid of the page stands behind the tiles.

## Colours

| Token | Light | Dark | For |
|---|---|---|---|
| `--page` | `#EDEEF0` | `#0A0A0B` | The page |
| `--tile` | `#F8F9FA` | `#17181A` | A tile, a whole opened page |
| `--well` | `#E3E5E8` | `#202225` | A tile or field on an opened page |
| `--ink` | `#0B0B0C` | `#F2F3F4` | Text, the main action, what is chosen |
| `--sub` | `#5C6068` | `#9A9FA8` | The second line of a title, dates, counts |
| `--red` | `#C42B1C` | `#FF8A7A` | Errors and what is lost for good |
| `--glass` | tile at 62 %, blur 26 | the same | Only what floats: navigation, ruler, sheets, the bar of a form |

Courses, in the order they are made. The words on them are `#0B0B0C`, on the second one white.

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Light | `#AEB4A0` | `#1F4D2B` | `#FFD84A` | `#F6B8E0` | `#8FA8E6` | `#F25C45` | `#C9B8F0` | `#E4DFD8` |
| Dark | `#8E947F` | `#1A4325` | `#D8B63C` | `#CF96BB` | `#7389C2` | `#D04E3A` | `#A898CC` | `#BDB8B1` |

A colour means a course and nothing else. The switch "plain strips" of the frame shows Today with only the big tile in colour.

These are the set "Tiles". The student can choose another one in Settings: the class of the set (`p-signal`, `p-garden`, `p-mineral`) stands on the root and replaces `--c1` to `--c8`. In every set the second colour is the dark one with white words. A new set needs 4.5:1 in light and dark; a check computes it.

| Set, light | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Signal | `#FF8A3D` | `#1B3A9E` | `#FFE14D` | `#5FD3A6` | `#7CC4FF` | `#FF9BC2` | `#C7F04A` | `#D5DADF` |
| Garden | `#B4D184` | `#4A2545` | `#F4C95D` | `#F2A7B5` | `#7FBFB2` | `#E9835A` | `#B9A5E3` | `#E2E4DC` |
| Mineral | `#9DB2BF` | `#2F4858` | `#D9C27E` | `#D6A99A` | `#8FB3A3` | `#C98B6B` | `#B3A7C9` | `#D5D8DA` |

The dark values are in `tokens.css`.

Reading papers, the student's choice: plain (`#F8F9FA`, in the dark `#17181A`), warm `#F1E9D8`, green `#D9E2CE`, night `#101113`, each with its ink and four highlighters.

## Type

Two voices. **What is read slowly is in a serif:** titles, questions, the answers of the conversation and the reading text, in Source Serif 4 and Noto Serif SC (KaiTi for reading, if the student chooses it). **What is used is in a sans:** labels, facts, controls and all numbers, in Inter Tight and Noto Sans SC. The contrast of the two is the owner's wish for the type of the Claude family; its own fonts are not free, so these open ones stand for them. All but KaiTi are in `prototype/fonts/`.

| Token | Size / line | For |
|---|---|---|
| `--d56` | 56 / 1.08, 600, serif | The question on Today, on wide windows; the title of a page there |
| `--d40` | 40 / 1.18, 600, serif | The title of a page, a question; on tablets the names of Today, Library, Projects, Focus |
| `--d28` | 28 / 1.28, 600, serif | A longer question, a big heading, the name of a course; on phones the names of the four places |
| `--say` | 21 / 1.6, 500, serif | An answer of the conversation, a sentence of the clock |
| `--t40`, `--t28` | 40 / 1.14, 28 / 1.2, 700, sans | Dates and facts in a large size |
| `--t20` | 20 / 1.3, 700 | The name of a part |
| `--b16`, `--t16` | 16 / 1.3, 700; 16 / 1.4, 500 | Labels; text |
| `--num`, `--num-s` | 80 and 40, 700 | A number that is the content of its tile |

A question takes the first of 56, 40 and 28 that fits; what is longer fades out in its tile. Nothing is under 16.

## Pieces

| Piece | What it is |
|---|---|
| Two-line title | Black, then grey: the page and its fact |
| Big tile | The first card of today. At its foot a black bar, 56 high, says what happens in words and numbers: "Start: 6 cards, about 26 min". A phone gives it 5 cells, or as few as 4 when the question is long and set in 28; without a question it has 3 |
| Rows of Today | Read on, group tasks, progress: a sign, a name in 20, the fact in 16, an arrow. White, so that colour stays with the cards |
| Keys of the Library | Four small tiles with a sign and a word: Ask, Graph, Compare, Problem. A source has its title, its kind and "2 of 24 pages", 1.5 cells high |
| Navigation | A bar with the corners of a tile (14), never a capsule: Today, Library, the conversation, Projects, Focus (专注). The black block stands under the chosen one. The middle one is a field of dots without a word on screen; it is no place, so it never has the block |
| Choice of two to five | The same block in a small bar (`seg`): brightness, language, tabs of the library, courses of the graph |
| Strip | A row in a stack: round number or sign, text, thick arrow. In the colour of its course on Today |
| Round button | 56, big 72. Thick arrow without a tail end: ↗ opens, ← → turns, ↓ unfolds |
| Pill | 48 high. Black when chosen or the main action |
| Ruler | At the bottom of a card and the reader: a tick for each card or page, grey blocks for what is done or has text, a large number |
| Field of dots | One dot for each part of a course: **large is reviewed, small is not yet**, the same in the graph, where a card is a large or a small point. On the head of a course it is a button of its own that opens the graph of that course; the rest of the head folds it. Also the minutes of an article without a picture |
| Wheel | Numbers on the rim of a wheel, the chosen one in the middle and largest (74, wide 96), 15° apart on a radius of 260 (wide 280). Turned with a finger, it runs on and stops on a number; a touch on a number or an arrow key does the same. The minutes of study are bold, those of rest light |
| Dial of the clock | A tick for each minute of the session, thick when it is gone, and round them an arc of the time that is gone. Minutes heavy, seconds light, in the middle. It has the whole page in the colour of its course |
| Level of time | Phone down, on black: what is left stands as water in a tank, with two to five round numbers beside it. The wheel fills it, the clock lets it fall, and each time the phone is picked up leaves a line at that height. What stands over it is drawn as the difference, light on the ground and dark on the water. A number that the surface would cut is left out. The surface is flat; the wheel and a pick-up stir it once and it rests after about two seconds (stiffness 110, damping 0.17, the one spring that swings) |
| What the time is for | Beside the clock of Focus: the cards of the course and the text to read on, as two rows that start the clock and open the thing. With the phone down it is one question in the colour of its course, to think about without the screen |
| Box of the conversation | One block with corners of 22 and no line, not even while it is written in: then its ground is one step darker (in the dark lighter). In it the empty text, below that add, what may be read, and send |
| Graph | Lines of 1.1, a link of the student 2.2, at 42 %. A source is filled and has the letter of its course, a card is filled, a term is a ring, a note a ring with a point. Sources, terms and notes grow with what leads to them; a card has two sizes only. By night the points of the second colour are mixed with 28 % white, or they would be lost in the dark. What is not connected to the chosen point steps back to 16 % |
| Orb | The dots of the conversation. Still when nothing happens but a slow wave, faster while it looks for passages |
| Dial | The days to the exam: half a circle of ticks, turned with a finger |
| Black knob | A number of the calculation, its value in the middle |
| Strip of days | Bars for the reviews of the next four weeks |
| Folder tab | The cover and the parts of a project, with a round count |
| Bar of a form | ✕, the name, ✓ |

**AI label.** A round black badge "AI", what it did, and round numbers that open the passages. A text the student corrected says "Edited by you" / 你已修改.

**Mastery glyphs,** always with their word: dotted ring (New), ring with a question mark (Confused), half-filled ring (Practising), filled with a tick (Explained), filled with two ticks (Retained). They are the `<symbol>`s in `prototype/app.html`. No colour takes part.

## Motion

One spring for everything, so it can be caught by a finger, turned round and let go with the speed it has.

| What moves | Damping ratio | Stiffness | What it says |
|---|---|---|---|
| A tile grows into its page and back; ruler; digits | 0.86 | 340 | Where this page came from and goes back to |
| The seam between two cards or pages; the pull at the end of a list | 0.9 | 300 | Another one, before or after |
| A sheet from below | 0.88 | 360 | Something for a moment |
| Picking up and putting down a source | 0.8 | 380 | What is moved, and where it can go |
| The block of the navigation or a choice | `--spring`, its far edge 70 ms earlier than the near one | From what to what; the page comes from the same side |

Another brightness or another set of colours spreads as a circle from the point that was touched. The points of a graph fly out from the middle once. A point that is pulled takes its neighbours along and stays where it is put; the rest comes to rest in about two seconds. The words of an answer arrive one by one.

A card turns over to its result: the same card. A course folds: these belong to it. An arrow slides out of its button: pressed, and where to. Tiles take their places once, when the app starts. Nothing moves while the student reads. **Reduced motion:** a fade of 150 ms instead of all of it.

## Do not

Shadows, outlines, gradients, lines round a tile; brown or cream grounds; a colour that is not a course; red for a learning state; text under 16; glass on anything that does not float; decoration, mascots, sparkle or robot icons; scores or ranks of people.

## Android

1. **Values first.** The tables above are the theme: colours, type, `spring(dampingRatio, stiffness)`.
2. **Pages and routes.** A page is `{ kind, id }`, one layer over another. Back takes the last one away: the menu of a selection, a sheet, a side pane, a page.

| Page of the prototype | Route |
|---|---|
| Today, Library, Projects, Focus | The four starts of the navigation: at the bottom, on wide windows at the left |
| The conversation, the running clock | `chat`, `running`: whole pages over everything, without the navigation |
| Card, quiz | `card/{id}`, `quiz/{id}` |
| Reader, article | `source/{id}`, `article/{id}` |
| Calculation, figure, chart, working, own words | `calc`, `figure`, `chart`, `steps`, `express`, each with a passage |
| Details, form | `item/{type}/{id}`, `edit/{type}/{id}` |
| Add, camera | `add`, `camera` |
| Compare, problem, graph, daily reading | `compare`, `problem`, `graph` or `graph/{course}`, `daily` |
| Project, task, discussion, merge | `project/{id}`, `task/{project}/{task}`, `talk/{id}`, `merge/{id}` |
| Progress, course, settings, account, provider | `progress`, `course/{id}`, `me`, `account`, `provider` |

3. **Rules that port line by line,** because they never touch a page: `domain.js` (states, intervals), `plan.js` (the day), `grade.js`, `finder.js`, `links.js`, `tasks.js`, `layout.js` (graph), `import.js`, `focus.js` (the clock), `talk.js` (what a sentence asks for). Their checks in `prototype/js/checks*.js` can become unit tests.
4. **What becomes real there:** camera and text recognition, speech, handwriting, PDF, the answers of a model, a server for accounts, safe storage of the key. For focus: a foreground service with a notification that keeps the clock, Do Not Disturb if the student allows it, and the sensors that say whether the phone lies face down; the prototype only counts touches and leaving the page.
5. The app icon still has the teal of the first look; new colours are not decided.
