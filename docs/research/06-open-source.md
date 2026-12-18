# 06 Open-source projects to study or reuse (area OS)

Research date: 17 December 2026. Question: which open-source projects should the team study or reuse, per subsystem, and what does each teach?

## Method and limits

- Every GitHub figure below (stars, last push, license, main language) was read with `gh api repos/OWNER/REPO` on 17 December 2026, and the README was read for each project that gets a recommendation. Star counts are a rough popularity signal only.
- Library versions come from the official AndroidX release pages, the ML Kit pages and the Hugging Face model API, all read on the same day.
- I did not build or run any project. Several references are Python services (PaperQA2, kotaemon, MiniCheck, DeepTutor). The team's Windows machine has no Python or Node.js, so for those "study" means reading the code and papers on GitHub.
- "License" means the license of the repository code. A model's weights and an SDK's terms are listed separately where they differ.
- Labels: **reuse** means add it as a dependency or copy code (the license allows it for a closed or permissively licensed app). **study** means read it for design ideas and write your own code. **avoid** means do not use it, with the reason given.

## Verdict

The four apps the plan names are useful only for study. All four are copyleft: Read You and Saber are GPL-3.0, Readest and KOReader are AGPL-3.0. Read You is an RSS reader, not a document reader. Saber is Flutter, which this team will not build. Readest's most useful lesson is not its font list but how it adds paragraph-level LLM translation without breaking highlight anchors.

For code the team can actually depend on, the strongest choices are Google's own Apache-2.0 libraries:

- androidx.pdf 1.0.0-beta01 for PDF viewing, text, search, selection and OCR hooks
- Room 3 with `@Fts5` on the bundled SQLite driver for keyword search
- androidx.ink 1.0.0 for the stylus, with the Cahier sample as the reference app
- ML Kit Text Recognition v2 for OCR, with PaddleOCR's new ONNX Runtime Android SDK as the fallback when Play services are missing
- small permissive libraries: java-fsrs (MIT), EvalEx (Apache-2.0), Vico (Apache-2.0), KaTeX (MIT)

The retrieval and claim-check projects (PaperQA2, kotaemon, LangExtract, MiniCheck) are Python servers. Their value is in their patterns, not their code.

## License key (read this before copying anything)

| Class | Projects in this report | What it means for this app |
|---|---|---|
| Permissive (MIT, Apache-2.0, BSD) | androidx.*, Mihon, Cahier, Readium, pdf.js, GrapheneOS PdfViewer, PaddleOCR, RapidOCR, Tesseract4Android, java-fsrs, ts-fsrs, fsrs-rs, PaperQA2, kotaemon, Open Notebook, SurfSense, LangExtract, MiniCheck, FActScore, OATutor code, DeepTutor, Vico, KaTeX, AndroidMath, EvalEx, Keval, mikepenz markdown renderer, openai-kotlin, openai-java | Code can be reused in an app under any license, with attribution |
| GPL-3.0 | Read You, Saber, Book's Story, AnkiDroid, Read Frog, kiss-translator, Librera, Notable, Symja | Copying code makes the whole app GPL. Study only, unless the team chooses GPL for its app |
| AGPL-3.0 | Readest, KOReader, MuPDF and its Android viewer, iText, Khoj, PDFMathTranslate, BabelDOC, zotero-pdf-translate | Same as GPL, plus obligations when used over a network. Study only |
| No license file | FSRS-Kotlin, equationl/paddleocr4android | All rights reserved: do not copy code |
| Source-available, paid commercial use | mXparser | Free only for non-commercial use |
| Proprietary but free SDK | ML Kit (text recognition, translation, GenAI) | Fine to use; Google terms apply; some features need Play services |
| Model terms | EmbeddingGemma (Gemma terms, gated download), multilingual-e5-small (MIT), bge-m3 (MIT), Qwen3-Embedding-0.6B (Apache-2.0), Firefox Translations models (MPL-2.0) | Check before bundling weights |

The team should decide the app's own license before anyone copies code. If the app may ever be closed-source or commercial, GPL and AGPL repositories stay study-only.

---

## 1. The four apps named in the plan, and better references

| Project | Stars | Last push | License | Stack |
|---|---|---|---|---|
| ReadYouApp/ReadYou (moved from Ashinch/ReadYou) | 7,794 | 2026-08-11 | GPL-3.0 | Kotlin, Compose |
| readest/readest | 27,423 | 2026-12-17 | AGPL-3.0 | TypeScript, Next.js 16 + Tauri v2 |
| koreader/koreader | 31,854 | 2026-12-17 | AGPL-3.0 | Lua |
| saber-notes/saber | 5,179 | 2026-12-15 | GPL-3.0 | Dart, Flutter |
| Acclorite/book-story | 1,456 | 2026-11-05 | GPL-3.0 | Kotlin, Compose |
| mihonapp/mihon | 26,264 | 2026-12-16 | Apache-2.0 | Kotlin, Compose |
| readium/kotlin-toolkit | 408 | 2026-12-11 | BSD-3-Clause | Kotlin |
| android/cahier | 365 | 2026-12-17 | Apache-2.0 | Kotlin, Compose, Ink API |

**Read You.** Its README calls it "an Android RSS reader presented in Material You style". It handles subscriptions, OPML, full-text article parsing and read-aloud. It has no PDF support, no text-selection actions and no bilingual view. It is still a fair reference for Material 3 settings screens and article typography settings in Compose. Its build uses `material3-adaptive` 1.3.0-alpha06 and Navigation 3. Activity has slowed: the last release was 0.16.2 in June 2026 and the last commit was in August 2026. Keep it only for settings screens, as the plan says, and do not copy code (GPL-3.0).

**Readest.** It is a rewrite of Foliate built on Next.js 16 and Tauri v2, so on Android it runs as a WebView inside a Rust shell. It is not a native Compose app. On the three questions:

- *Parallel reading.* Its "Parallel Read" shows two books or documents in split screen. It is not paragraph-aligned bilingual reading.
- *Bilingual view.* Translation is inserted under each source paragraph, and a toggle hides the source.
- *AI translation.* Providers include DeepL, Yandex, Azure and Google. OpenAI-compatible LLM providers, with a per-book prompt library, were merged on 3 October 2026 (PR #6582). The project's own notes say "premium gating" was added afterwards; I did not check what is gated. A glossary is listed as a planned follow-up, not a feature. AI summaries are "planned".

Two details are directly reusable as design lessons:

1. *Small batches.* The LLM translator sends at most 4 paragraphs and 3,000 characters per request. Each paragraph is marked `[n]`, and the model is told to return exactly n blocks in the same order. The translator also strips a leading `<think>` block, turns thinking off for hosts that support it, and falls back when JSON mode is refused (`src/services/translators/custom/openaiCompatible.ts`).
2. *Anchor stability.* The maintainers measured that highlight anchors (EPUB CFIs) on source text stay valid because the translation node is *appended* after the source text. The real hazard was hiding the source by blanking its text nodes: in translation-only mode, anchors into the source then fail to resolve (`.claude/memory/translation-cfi-stability.md`). This maps directly onto F3.7, where annotations must survive re-translation.

Readest's default CJK font is "LXGW WenKai GB Screen". Its fallback font MiSans uses Xiaomi's own license agreement, not the SIL OFL, which the aesthetic area should note.

**KOReader.** It is AGPL-3.0, written in Lua for e-ink devices, and shares MuPDF ancestry. It remains the most complete catalogue of reading controls (margins, contrast, reflow and so on). Treat it as a checklist, not as code.

**Saber.** Its README confirms the two points the plan cares about:

- In dark mode it inverts notes, images and PDFs, so the student writes white on black.
- Its highlighter uses canvas compositing, so overlapping strokes do not darken and do not cover the text.

Its gesture code also shows good stylus conventions (`lib/components/canvas/canvas_gesture_detector.dart`):

- The stylus draws while a finger pans.
- The inverted stylus end, or the barrel button, acts as an eraser.
- A pressure fallback covers devices that report a stylus but send no pressure.

The team cannot build it: Flutter is not installed and is not the target stack. For native stylus code, use androidx.ink and the Cahier sample (section 9). Ink 1.0's highlighter brush has a `SelfOverlap` setting that addresses the same overlap problem Saber solves.

**Better references for this app:**

- **Book's Story** (GPL-3.0, study). A Compose document reader for PDF, TXT, EPUB, FB2, HTML and MD, with reader typography settings. It is closer to this app than an RSS reader.
- **Mihon** (Apache-2.0, can be reused). A large, active Compose app. Its reader settings sheet is in `app/src/main/java/eu/kanade/presentation/reader/settings/ReaderSettingsDialog.kt`. It is the one mature Compose reading app whose code the team may legally adapt.
- **Readium kotlin-toolkit and the Readium Locator model** (BSD-3). A locator holds `href`, `type`, `locations` (progression, position, fragments) and `text` (before, highlight, after). This is a tested design for the spec's Anchor object.
- **android/cahier** (Apache-2.0). Google's own Compose notes sample, with Ink API, adaptive layouts, Room and Hilt. It is the closest native reference for tablet handwriting.

---

## 2. PDF on Android

| Option | Status on 17 Dec 2026 | License | Verdict |
|---|---|---|---|
| androidx.pdf (Jetpack PDF) | 1.0.0-beta01, 26 Aug 2026 | Apache-2.0 | **reuse** (primary) |
| Platform `PdfRenderer` | Rendering on all versions; text, search and selection APIs only on newer platform levels | Platform | **reuse** as a fallback for page bitmaps |
| GrapheneOS/PdfViewer | 1,085 stars, pushed 2026-12-14 | MIT | **study** (pdf.js in a locked-down WebView, no permissions) |
| mozilla/pdf.js | 54,292 stars, pushed 2026-12-16 | Apache-2.0 | **reuse** in the web prototype |
| DImuthuUpe/AndroidPdfViewer (formerly barteksc) | 8,473 stars, pushed 2025-11-07 | Apache-2.0 | **avoid** for new work (View-based, slow-moving); fallback only |
| barteksc/PdfiumAndroid | 557 stars, pushed 2024-03-19 | no SPDX detected | avoid |
| MuPDF / mupdf-android-viewer | 3,097 / 203 stars | AGPL-3.0 (commercial license sold) | **avoid** unless the app is AGPL |
| iText (itext-java) | 2,256 stars | AGPL or commercial | **avoid**; note that the OnDevice-RAG-Android sample depends on iTextPDF |
| PdfBox-Android | 1,211 stars, pushed 2024-03-18 | Apache-2.0 | avoid (stale) |

What androidx.pdf now provides, from its release notes:

- `PdfViewerFragment`, a `PdfView` and a Compose `PdfViewer`.
- Text selection across pages, and a selection-menu API so apps can add their own menu items (alpha11). This is where F3.2's selection actions plug in.
- Document search that streams results page by page.
- A two-page layout for large screens.
- Ink-based annotation (pen, highlighter, eraser) and form filling in `EditablePdfViewerFragment` (alpha13).
- An `OcrProvider` with a default `MlKitOcrProvider` in `pdf-ocr-play-services`, which makes scanned pages searchable and selectable (alpha19 and beta01).
- Since alpha18, reading and rendering are backported to `minSdk = 28`.

For the import pipeline, `PdfDocument.getPageContent(page)` returns a page's text and images, and `getSelectionBounds` returns selection geometry in PDF coordinates. Together they are what the spec's Anchor ("page and region") needs.

Caveats:

- `PdfViewer` (Compose), `EditablePdfViewerFragment`, `AnnotationsView` and `OcrProvider` are still `@ExperimentalPdfApi` in beta01.
- Since alpha17, using the Compose parts requires AGP 9.2.0 or later (compileSdk 37).

---

## 3. On-device OCR, including Chinese

| Option | Facts | Verdict |
|---|---|---|
| ML Kit Text Recognition v2 | Scripts: Latin, Chinese, Devanagari, Japanese, Korean. Bundled `com.google.mlkit:text-recognition-chinese:16.0.1` adds about 4 MB per script per architecture. Unbundled `play-services-mlkit-text-recognition-chinese:16.0.2` adds about 260 KB but downloads its model through Play services. minSdk 23. No handwriting claim. Proprietary SDK | **reuse** (primary) |
| PaddleOCR 3.x `deploy/ppocr-android` | Official Android SDK plus a Compose demo, running PP-OCRv6 or PP-OCRv5 ONNX models on ONNX Runtime 1.21.1, minSdk 26. PP-OCRv6 (June 2026) has tiny (1.5M), small (7.7M) and medium (34.5M) parameter tiers. One model covers Chinese, English, Japanese and 46 Latin-script languages. 94,573 stars, Apache-2.0, v3.8.0 on 2026-12-03 | **reuse** as the fallback; **study** first |
| RapidOCR | 8,841 stars, Apache-2.0. Wraps PaddleOCR models for ONNX Runtime and other runtimes | study |
| Tesseract4Android | 954 stars, Apache-2.0, pushed 2026-02-05 | **avoid** for Chinese; no clear role here |
| equationl/paddleocr4android | No license file | avoid (no license) |

Why a fallback matters: if the users are students in mainland China, many phones ship without Google Play services. Unbundled ML Kit models, ML Kit translation model downloads and androidx.pdf's default `MlKitOcrProvider` all depend on Google services. ML Kit's installation-paths page says bundled models are "statically linked to your app at build time" and work without a network after installation. I could not confirm whether bundled text recognition runs on a phone with no Play services at all. Test this on one such phone before committing. If it fails, PaddleOCR's SDK (Apache-2.0, no Google dependency) is the drop-in replacement. androidx.pdf's `OcrProvider` interface lets the team plug either engine into the viewer.

---

## 4. Search: keyword index, meaning-based search, embeddings

### Keyword search

**Room 2.x offers only `@Fts3` and `@Fts4`.**

**Room 3.0** (`androidx.room3`, stable since 1 July 2026, now 3.0.3) adds `@Fts5`. The annotation has tokenizer constants `TOKENIZER_UNICODE61`, `TOKENIZER_PORTER`, `TOKENIZER_ASCII` and `TOKENIZER_TRIGRAM`, plus external-content tables kept in sync by triggers. Its reference page warns: "For Android specifically the `BundledSQLiteDriver` supports FTS5."

The bundled driver is compiled with `-DSQLITE_ENABLE_FTS5` (`sqlite/sqlite-bundled/build.gradle`). Since androidx.sqlite 2.6.0 it has `addExtension()` for loading SQLite extensions. Room 3 is Kotlin-only, KSP-only and coroutine-only, and requires a `SQLiteDriver`.

**Chinese tokenization.** SQLite's documentation says of the trigram tokenizer: "Substrings consisting of fewer than 3 unicode characters do not match any rows when used with a full-text query." Many Chinese terms are two characters long, so trigram alone will miss them. The options:

1. *Pre-segment Chinese text in Kotlin*, then index it space-separated with `unicode61`. ICU's word break iterator uses a dictionary for Chinese and Japanese (ICU user guide), and `android.icu` is built into Android. `huaban/jieba-analysis` (Apache-2.0, last push 2024-07) is an alternative. This needs no native code and works with either driver.
2. *Use the `simple` FTS5 tokenizer* (wangfenjin/simple). It is dual-licensed MIT or GPL-3.0+, supports Chinese, pinyin and optional jieba, and has 879 stars. Its only Android example is for Flutter (SageMik/sqlite3_simple, MIT). Native use means building it with the NDK and loading it through `BundledSQLiteDriver.addExtension`. That is more work, but it brings pinyin search.
3. *Add a trigram FTS5 table* alongside option 1 for substring search on longer queries.

Recommendation: option 1 plus option 3. Test 1- and 2-character Chinese queries, mixed English and Chinese queries, and formulas in the evaluation set.

### Meaning-based search and the embeddings decision

| Option | Size and terms (checked 17 Dec 2026) | Verdict |
|---|---|---|
| Provider embeddings endpoint (OpenAI format) | No download. Passages leave the device. The spec says OpenCode Go bills it at list price | **reuse** for v1, opt-in per course |
| intfloat/multilingual-e5-small | MIT. ONNX fp32 470 MB, O4 235 MB, qint8 118 MB (that file targets x86 AVX512-VNNI) | **study** as the on-device candidate |
| EmbeddingGemma 300m | Gemma terms, gated download on Hugging Face. Community ONNX: q4 about 197 MB, int8 about 309 MB, fp16 617 MB | study |
| EmbeddingGemma 2 (Google blog, 6 Oct 2026) | 740M parameters, multimodal, 768 dimensions with truncation to 128–512. About 191 MB active RAM for text-only weights on a Pixel 11 Pro | study |
| ML Kit GenAI Embeddings (`com.google.mlkit:genai-embedding:1.0.0-alpha2`) | Preview. Needs AICore and enrolment in the AICore Developer Preview. 256-token input limit | **avoid** for v1; revisit when it leaves preview |
| BAAI/bge-m3 (MIT), Qwen3-Embedding-0.6B (Apache-2.0) | Larger models | avoid on device for v1 |
| sqlite-vec | 8,302 stars, Apache-2.0 per the API. README: "pre-v1, so expect breaking changes". Latest v0.1.10-alpha.4 (May 2026) | **avoid** for v1 |
| ObjectBox Java | 4,630 stars, Java binding Apache-2.0, V6.0.0-rc. Built-in vector search. I could not confirm from the README whether the native core is open source | avoid (a second database is not needed) |
| AI Edge RAG SDK / MediaPipe Semantic Retriever | Google on-device RAG pieces | study only |

At this app's scale, no vector database is needed. 10,000 passages × 384 dimensions × 4 bytes = 15.4 MB of vectors (30.7 MB at 768 dimensions). That fits in a SQLite BLOB column. A brute-force cosine scan of that size in Kotlin should take milliseconds to tens of milliseconds on a phone; this timing is my estimate and I did not measure it. Merge the BM25 list from FTS5 and the vector list with Reciprocal Rank Fusion (Cormack, Clarke and Büttcher, SIGIR 2009), which needs no training and is a few lines of code.

Shipping an on-device model costs a 120–310 MB download plus an ONNX Runtime or LiteRT dependency. Courses marked "never sent to a model" can still use keyword search.

**Code to study if on-device embeddings come later:**

- `shubham0204/Sentence-Embeddings-Android` (Apache-2.0): ONNX Runtime plus Rust Hugging Face tokenizers on Android.
- `shubham0204/OnDevice-RAG-Android`, formerly Android-Document-QA (Apache-2.0): ObjectBox, MiniLM, a whitespace chunker with overlap, and Gemini or MediaPipe as the generator. This sample has no page anchors and no citations, and it parses PDFs with iTextPDF (AGPL). Use it to learn the plumbing, not the retrieval design.

The ONNX Runtime repository reported 205 stars through the API on 17 December 2026, which looks like a reset count. The project is MIT-licensed and active (pushed the same day), and PaddleOCR's Android SDK depends on it.

---

## 5. Spaced repetition (FSRS) and AnkiDroid lessons

| Project | Stars | Last push | License | Notes |
|---|---|---|---|---|
| open-spaced-repetition/fsrs-rs | 481 | 2026-12-16 | BSD-3 | Reference implementation with an optimizer. v7.0.0 (2026-11-10) adds FSRS-7 |
| open-spaced-repetition/ts-fsrs | 922 | 2026-12-17 | MIT | v6 defaults to FSRS-7. Requires Node 24 or later to install |
| open-spaced-repetition/java-fsrs | 27 | 2025-07-30 | MIT | On Maven Central as `io.github.open-spaced-repetition:fsrs` v1.0.0. 21 parameters (FSRS-6). README: "does not support parameter optimization" |
| open-spaced-repetition/FSRS-Kotlin | 28 | 2025-08-07 | **none** | Claims FSRS-6. No license, so it cannot be reused |
| open-spaced-repetition/android-fsrs | 19 | 2023-10-17 | MIT | Stale |
| open-spaced-repetition/srs-benchmark | 312 | 2026-11-19 | none | Built on 10k Anki users and about 727M reviews. Explains FSRS-6 and FSRS-7 |
| ankidroid/Anki-Android | 12,488 | 2026-12-16 | GPL-3.0 | Kotlin |
| ankidroid/Anki-Android-Backend | 96 | 2026-12-14 | GPL-3.0 | JNI bridge to Anki Desktop's Rust code |

If the learning-science area recommends FSRS for spacing the delayed re-test (F2.6), **java-fsrs is the only licensed, packaged JVM option**. It is MIT, small, and works from Kotlin. It targets Java 17 and uses `java.time`, so check desugaring if minSdk is below 26. It implements FSRS-6, not FSRS-7, and has no optimizer. With few reviews per student in a trial, default parameters are what the team would use anyway.

Lessons from AnkiDroid and the FSRS ecosystem:

1. Keep an append-only review log with timestamp, card, rating and help used. Every FSRS optimizer and the SRS benchmark train on exactly this, and it is the same thing as the spec's Session record.
2. AnkiDroid avoids writing the scheduling logic twice by calling Anki's Rust core over JNI. For this team, the smaller version of that lesson is to keep mastery and scheduling rules in a pure-Kotlin module with no Android imports, so it can be unit-tested on the JVM.
3. Do not copy code: both AnkiDroid repositories are GPL-3.0.

---

## 6. Retrieval with citations: "Ask my materials" and the claim check

| Project | Stars | Last push | License | What to take |
|---|---|---|---|---|
| Future-House/paper-qa (PaperQA2) | 9,790 | 2026-12-14 | Apache-2.0 | Three phases: search, then "gather evidence", then answer. Evidence gathering ranks the top-k chunks, writes a scored summary of each chunk *for this question*, and has the model re-score and keep the best before answering ("ranking and contextual summarization") |
| Cinnamon/kotaemon | 25,975 | 2026-07-14 | Apache-2.0 | Hybrid full-text plus vector retrieval, then re-ranking. Citations open in a PDF viewer with the passage highlighted and a relevance score. A "warning when retrieval pipeline return low relevant articles" |
| google/langextract | 39,721 | 2026-12-16 | Apache-2.0 | "Maps every extraction to its exact location in the source text", so model output can be highlighted and checked |
| Liyan06/MiniCheck | 234 | 2025-08-27 | Apache-2.0 | Checks each claim against grounding documents with small models. Its LLM-AggreFact benchmark pools 11 datasets of (document, claim, supported or not) |
| shmsw25/FActScore | 464 | 2025-04-13 | MIT | Splits long text into atomic facts and checks each one |
| lfnovo/open-notebook | 42,961 | 2026-12-17 | MIT | NotebookLM-style app with citations. Useful for UX only |
| MODSetter/SurfSense | 17,514 | 2026-12-11 | Apache-2.0 | Same category; UX only |
| HKUDS/DeepTutor | 67,965 | 2026-12-17 | Apache-2.0 | Recent releases add "Immersive Reading: a document open beside the thread, cited page by page", page previews of cited PDFs and a mastery gate in "Guided Learning". A large Python server; a warning against feature sprawl |
| khoj-ai/khoj | 38,462 | 2026-08-02 | AGPL-3.0 | Avoid for code |

Patterns that fit the spec's rules ("one job per request", at most about six passages, fixed output checked by the app):

1. **One unit for everything.** Make the passage a paragraph, merging very short paragraphs and splitting long ones at sentence ends. Use that same unit for search, translation (F3.1 aligns paragraph by paragraph), anchors and the result cache key. Readest and kotaemon both work at paragraph or chunk granularity. (This overlaps area PL.)
2. **Store anchors as a quote plus a position.** Follow the W3C Web Annotation model: `TextQuoteSelector` (`exact`, `prefix`, `suffix`) together with a page plus region or character offsets. The W3C spec notes that position selectors are brittle after edits and that several selectors improve the chance that one still works. That is the F1.5 case of re-anchoring cards after a new file version.
3. **Make the citation contract checkable by code.** The model receives passages labelled `P1` to `P6`. For each answer sentence it returns the passage IDs and a short verbatim quote. Code checks that the quote occurs in the cited passage after whitespace and case normalization, and then computes the anchor from the quote's offset. This is the LangExtract idea applied to answers. A failed check triggers the spec's one retry with the error attached.
4. **Say "no evidence" by rule.** When the fused retrieval score is below a threshold tuned on the evaluation set, or the model's evidence step returns nothing, show "No evidence found" without calling the answer model (kotaemon's low-relevance warning; PaperQA2 answers only from gathered evidence).
5. **Claim check (F4.3) in two narrow steps.** First, split the draft into sentences by code, using ICU's sentence break iterator, which handles "。". Second, for each sentence, retrieve passages, and have one model call return supported, partly supported or none, with passage ID and quote. Code verifies the quote and aggregates the result. This is FActScore's decomposition combined with MiniCheck's per-claim check. LLM-AggreFact can seed part of the 30–50 test cases; check each source dataset's license first.

---

## 7. Tutoring and hint ladders

| Project | Stars | Last push | License | Notes |
|---|---|---|---|---|
| CAHLR/OATutor | 292 | 2026-12-16 | MIT (code) | React + Firebase. Uses Bayesian Knowledge Tracing. CHI '23 paper. The README also cites a PLOS ONE paper on learning gains with LLM-generated hints |
| CAHLR/OATutor-Content | 10 | 2026-12-09 | CC BY 4.0 per README | Problems from OpenStax, each with hints and scaffolds |
| CMUCTAT/CTAT | 126 | 2026-06-05 | no SPDX detected | Cognitive Tutor Authoring Tools |
| eth-nlped/mathdial | 103 | 2026-11-09 | none in API | Tutoring dialogue dataset |
| zijinz456/OpenTutor | 211 | 2026-12-15 | MIT | Small local-first tutor workspace (Python, Next.js) |

**OATutor is the one to study.** Each problem step has a "pathway" JSON array. Every element has an `id`, a `type` (`hint` or `scaffold`, where a scaffold is a sub-question with its own answer), `dependencies` that set the unlock order, a `title` and `text`, and license and attribution fields. Every hint request is logged.

This is a ready-made data model for F2.2. The spec's levels map to it as follows:

- Hint becomes a `hint`.
- One step becomes a `scaffold`.
- Pointer (the student's own passages) and Full explanation are this app's additions.

Whether the ladder is pedagogically right belongs to area LS. MathDial may help build test cases where a hint must not reveal the answer; check its license first, because the API reported none.

---

## 8. Bilingual reading and translation

| Project | Stars | Last push | License | Verdict and lesson |
|---|---|---|---|---|
| mengxi-ream/read-frog | 10,732 | 2026-12-17 | GPL-3.0 (README mentions a separate commercial license grant) | **study**. Custom AI actions on the selection toolbar, each with its own prompt *and structured output fields*, whose results can be saved as notes (compare F3.2). "Context-aware translation" sends the page title and a short Markdown version of the page with each request. Bilingual and translation-only modes. FSRS flashcards from saved words |
| fishjar/kiss-translator | 13,799 | 2026-12-16 | GPL-3.0 | **study**. A personal terminology library (个人专业术语库), batch aggregated translation, per-capability model settings (translate, dictionary, OCR, TTS), result caching, and an OpenAI-compatible plugin |
| Immersive Translate | closed | — | Proprietary (its Firefox add-on EULA keeps all ownership with the company; its docs list only third-party open libraries) | Use as a UX benchmark only |
| Readest (see section 1) | — | — | AGPL-3.0 | **study** batching and anchor stability |
| mozilla/translations (Firefox Translations models) | 392 | 2026-11-27 | MPL-2.0 (code and models) | **study** as an optional offline fallback. The model registry (generated 17 Dec 2026) lists en→zh and zh→en models, including a "Release Android" entry. The en→zh base model has about 43M parameters and a 43 MB model file. Needs bergamot-translator (C++, MPL-2.0, browsermt repo last pushed 2024-05) built with the NDK |
| ML Kit on-device translation | — | — | Proprietary SDK | Its own page says it "is intended for casual and simple translations". Model packs download on demand from Google. Use only as an offline "gist" |
| PDFMathTranslate / BabelDOC / zotero-pdf-translate | 39,103 / 9,995 / 12,460 | Dec 2026 | AGPL-3.0 | Study how they keep formulas untranslated and keep the layout. Do not copy |
| niedev/RTranslator | 10,806 | 2026-12-14 | Apache-2.0 | Android offline speech translation. Relevant only to F3.8 voice input |

Lessons to carry into F3.1–F3.3:

1. Send paragraphs in small numbered batches; Readest uses 4 paragraphs and 3,000 characters.
2. Insert glossary terms into the request and check afterwards, in code, that every locked term's chosen translation appears in the output. Flag the paragraph if it does not.
3. Cache by paragraph, model and glossary version, as the spec already says.
4. Append translations; never blank or replace the source text, so anchors survive.

---

## 9. Android UI, stylus, charts, math, expressions, Markdown

**Layout and architecture references (all Apache-2.0).** Area LY owns the layout decisions; these are only the code references.

- `android/nowinandroid` (22,210 stars): offline-first architecture and modularization guides. Its current build uses Room 2.8.3 and adaptive 1.1.0-rc01.
- `android/compose-samples` (23,614 stars): JetNews for article reading, Reply for list-detail email, and Jetcaster, which uses `SupportingPaneScaffold` in `Home.kt`.
- `android/adaptive-apps-samples`: canonical `list-detail-compose` and `supporting-pane-compose` samples.
- `android/snippets`: `SampleListDetailPaneScaffold.kt` and `SampleSupportingPaneScaffold.kt`.
- Current versions: `compose-material3-adaptive` is 1.3.0 stable and 1.4.0-alpha03. `material3` is 1.5.0, stable since 18 Nov 2026, in which most Expressive components, including `FloatingToolbar` and `ButtonGroup`, are stable; `LoadingIndicator` is still experimental.

**Stylus.**

- **Reuse** `androidx.ink` (1.0.0 stable since 17 Dec 2025; 1.1.0-alpha14 on 16 Dec 2026). It provides low-latency in-progress strokes, a highlighter with `SelfOverlap`, stroke serialization and Compose modules.
- **Study** `android/cahier`, which uses ink 1.1.0-alpha14, for how to wire it up.
- **Study** Saber for the UX rules: stylus draws while a finger pans, the eraser end erases, and handwriting inverts in dark mode.
- Ethran/notable (GPL-3.0, for Boox e-ink tablets) only matters if an e-ink tablet is the test device.

**Charts.** **Reuse** `patrykandpatrick/vico` (3,217 stars, Apache-2.0, v3.4.0 on 2026-11-28, Compose Multiplatform).

**Math display.**

- **Reuse** KaTeX (MIT, 20,614 stars) in a WebView for formulas in answers and cards. It renders LaTeX most faithfully and is the same code the web prototype would use.
- `gregcockroft/AndroidMath` (MIT, native View, port of iosMath) is the native option, with a smaller LaTeX subset.
- **Avoid** `noties/jlatexmath-android` (archived, last push 2020) and `jianzhongli/MathView` (last push 2022). Upstream JLaTeXMath is now dual-licensed GPL-2.0-with-Classpath-exception or MIT, but it targets Java AWT.

**Expression evaluation (F3.5).**

- **Reuse** `ezylang/EvalEx`: Apache-2.0, v3.8.0 on 2026-10-17, uses BigDecimal, has variables and custom functions. Exact decimals matter when showing each step.
- `notKamui/Keval` (MIT, Kotlin) is a small alternative.
- **Avoid** `mXparser`. Its license says "IN CASE YOU WANT TO USE THE PRODUCT COMMERCIALLY, YOU MUST PURCHASE THE APPROPRIATE LICENSE".
- **Avoid** `exp4j`, which was archived in January 2024.
- **Avoid** Symja (GPL-3.0) unless the app is GPL.
- Units: `unitsofmeasurement/indriya` is BSD-3 but heavy. A small table of conversion factors kept in code is probably enough for v1.
- Step check (F2.3) cannot be done by code in general. For algebraic lines, a cheap code check is to evaluate both sides of consecutive lines at a few random variable values with EvalEx and compare. That catches many errors before the vision model is called. This is my suggestion and has not been tested.

**Markdown.**

- **Reuse** `mikepenz/multiplatform-markdown-renderer` (Apache-2.0, pushed 2026-12-12, Compose).
- `jeziellago/compose-markdown` (MIT) wraps Markwon.
- **Avoid** building new code on `noties/Markwon` (last push April 2024).

**Coding agents.** If the team uses AI coding agents, `android/skills` (Apache-2.0, 11,055 stars) has Google's official skill files, including `jetpack-compose/adaptive`, `device-ai/litert` and `device-ai/ml-kit-genai-embedding`.

---

## 10. Kotlin clients for OpenAI-compatible APIs and structured-output checks

| Project | Stars | Last push | License | Notes |
|---|---|---|---|---|
| aallam/openai-kotlin | 1,851 | 2026-10-31 | MIT | v4.2.0. Kotlin Multiplatform with coroutines, on Ktor engines, configurable host. Has `ChatResponseFormat` with JSON schema |
| openai/openai-java | 1,581 | 2026-12-16 | Apache-2.0 | Official client, written in Kotlin, v5.7.0. Turns Java classes into JSON Schema for structured outputs via Jackson annotations. `baseUrl` is configurable |
| JetBrains/koog | 4,689 | 2026-12-16 | Apache-2.0 | Agent framework. The README's "Supported targets" lists JVM, JS, WasmJS and iOS, not Android. **avoid** |
| langchain4j/langchain4j | 13,521 | 2026-12-17 | Apache-2.0 | Framework; heavier than needed. **avoid** |
| OptimumCode/json-schema-validator | 66 | 2026-12-14 | MIT | JSON Schema validation on kotlinx.serialization, Multiplatform |
| networknt/json-schema-validator | 1,093 | 2026-12-16 | Apache-2.0 | Jackson-based |

The spec says the base URL is always editable. It also says OpenCode Go serves models through several API formats, with paths per model, and does not say which ones honour `response_format`. Do not rely on the server to enforce a schema. Recommendation:

- Write a thin client of a few hundred lines on OkHttp or Ktor with `kotlinx.serialization`, covering `GET /models`, chat completions with SSE streaming, and embeddings.
- Copy the patterns, not the dependency, from openai-kotlin (streaming, retry on 429) and from Readest (fall back when JSON mode is refused, turn thinking off, strip `<think>`).
- Validate every response in three layers: (1) strict `kotlinx.serialization` decoding into a data class; (2) semantic checks in code, such as cited IDs existing, quotes matching their passages and enums being in range; (3) the spec's one retry with the error message attached.

Adding a JSON Schema validator is optional once layer 1 exists. openai-java is a reasonable choice only if the team wants the official SDK and accepts Jackson's size on Android.

---

## Ranked shortlist per subsystem

| Subsystem | Rank and label |
|---|---|
| Reader shell and settings | 1 Mihon (reuse, Apache) · 2 Book's Story (study, GPL) · 3 Read You (study, settings screens only, GPL) · 4 KOReader (study, control checklist, AGPL) · avoid copying any GPL or AGPL code |
| Anchors | 1 W3C TextQuoteSelector + position (reuse the format) · 2 Readium Locator (study or reuse, BSD) · 3 Readest's anchor-stability notes (study) |
| PDF | 1 androidx.pdf 1.0.0-beta01 (reuse) · 2 platform PdfRenderer (reuse as fallback) · 3 pdf.js and GrapheneOS PdfViewer (reuse for the web prototype; study) · avoid MuPDF, iText, PdfBox-Android, AndroidPdfViewer |
| OCR | 1 ML Kit Text Recognition v2 Latin + Chinese (reuse) · 2 PaddleOCR ppocr-android SDK (reuse as fallback) · 3 RapidOCR (study) · avoid Tesseract for Chinese |
| Keyword search | 1 Room 3 `@Fts5` + BundledSQLiteDriver + ICU pre-segmentation (reuse) · 2 trigram table for substrings (reuse) · 3 `simple` tokenizer via `addExtension` (study, NDK work) · 4 jieba-analysis (reuse if ICU segmentation is poor) |
| Meaning search | 1 provider embeddings + brute-force cosine + RRF (reuse pattern) · 2 multilingual-e5-small / EmbeddingGemma on ONNX Runtime (study for later) · avoid sqlite-vec and ObjectBox in v1 · avoid ML Kit GenAI Embeddings while in preview |
| Spaced repetition | 1 java-fsrs (reuse, MIT) · 2 fsrs-rs / ts-fsrs and srs-benchmark (study) · 3 AnkiDroid (study, GPL) · avoid FSRS-Kotlin (no license) |
| Citations and claim check | 1 kotaemon (study) · 2 PaperQA2 (study) · 3 LangExtract (study) · 4 MiniCheck + LLM-AggreFact, FActScore (study; eval data) · avoid Khoj code (AGPL) |
| Hints | 1 OATutor pathway format and logging (study; content CC BY) · 2 DeepTutor guided learning (study) · 3 MathDial (study, check license) |
| Bilingual and translation | 1 Readest translator code (study) · 2 Read Frog (study) · 3 kiss-translator (study) · 4 Firefox Translations models (study as offline fallback) · ML Kit Translate for gist only · Immersive Translate is closed |
| Stylus | 1 androidx.ink (reuse) · 2 Cahier (study or reuse, Apache) · 3 Saber (study UX, GPL) |
| Charts, math, Markdown | Vico (reuse) · KaTeX in WebView (reuse) · AndroidMath (reuse if native) · mikepenz markdown renderer (reuse) · avoid Markwon for new code and jlatexmath-android |
| Calculations | 1 EvalEx (reuse) · 2 Keval (reuse) · avoid mXparser (paid commercial use), exp4j (archived), Symja (GPL) |
| Model client | 1 own thin client + kotlinx.serialization (reuse pattern) · 2 openai-kotlin (study or reuse) · 3 openai-java (reuse if Jackson is acceptable) · avoid Koog and LangChain4j for v1 |

## Recommendations

1. **(must) Choose the app's license first, and keep GPL and AGPL code study-only.** Add a license column to the aesthetic plan's "Apps to study" table. Saber is GPL like Read You, and Readest and KOReader are AGPL.
2. **(must) Revise the "Apps to study before mockups" list.** Keep Read You for settings screens only. Add Book's Story (a Compose document reader), Mihon (Apache-2.0, reusable reader settings code) and Cahier with androidx.ink (native stylus). Study Readest for translation and anchors, not only fonts.
3. **(must) Build PDF on androidx.pdf 1.0.0-beta01, with PdfRenderer as a fallback.** This sets minSdk to at least 28, an input to the open "minimum Android version" decision. Use pdf.js in the web prototype.
4. **(must) Build keyword search on Room 3 `@Fts5` with `BundledSQLiteDriver`.** Pre-segment Chinese with ICU and keep a trigram table for substrings. Put 1- and 2-character Chinese queries in the evaluation set.
5. **(must) Use ML Kit Text Recognition v2 (bundled, Chinese + Latin) for OCR, with PaddleOCR's ONNX SDK as the fallback.** Test on one phone without Play services before freezing the choice.
6. **(must) Use EvalEx for calculations.** Do not use mXparser or exp4j.
7. **(should) Resolve the open embeddings decision as: provider endpoint, opt-in per course, for v1.** Store vectors in SQLite and fuse with BM25 by RRF. Revisit on-device embeddings (multilingual-e5-small or EmbeddingGemma) after v1.
8. **(should) Adopt the verifiable citation contract:** passage IDs plus a verbatim quote, checked and anchored by code. Apply it to Ask my materials, the claim check, practice questions and cards.
9. **(should) Build the claim check as code sentence-splitting followed by one verification call per claim.** Seed some test cases from LLM-AggreFact after checking dataset licenses.
10. **(should) Use java-fsrs if LS adopts FSRS for re-test spacing,** and log every review attempt append-only from day one.
11. **(should) Translate in small numbered paragraph batches; append translations, never replace source text.** Check locked glossary terms in code.
12. **(should) Write a thin OpenAI-compatible client with strict `kotlinx.serialization` decoding and semantic checks.** Avoid agent frameworks.
13. **(could) Display formulas with KaTeX in a WebView, Markdown with mikepenz's renderer, and charts with Vico.**
14. **(could) Consider Firefox Translations models (MPL-2.0, en↔zh) only if offline translation becomes a requirement.** Treat ML Kit Translate as gist only.

## Open questions and things I could not check

- Whether bundled ML Kit text recognition runs on a phone with no Google Play services. Docs do not say; needs a device test.
- Whether the target students' phones have Play services, which decides how much depends on Google SDKs (ML Kit, androidx.pdf's default OCR provider, ML Kit translation downloads).
- Whether OpenCode Go honours `response_format: json_schema` for the chosen models.
- What exactly is "premium gated" in Readest's LLM translation, and the precise SQLite version inside `sqlite-bundled`.
- Whether ObjectBox's native core is open source.
- Brute-force vector scan timings and the APK size added by `BundledSQLiteDriver` and ONNX Runtime; neither was measured.
- The license of the MathDial data and of each dataset inside LLM-AggreFact.

## Risks

- androidx.pdf is beta, and its Compose viewer and OCR hooks are experimental. API changes before 1.0 may cost rework.
- Room 3 is five months old. Fewer community answers exist, and the bundled driver adds native libraries.
- On-device models add 120–310 MB downloads; provider embeddings send passages off the device.
- Copying "just a snippet" from a GPL or AGPL reference app silently changes the app's license obligations.
- Star counts and push dates are weak proxies for quality. For example, the ONNX Runtime API star count looks reset.

## Overlaps (left to other areas)

- **AE:** Readest's font list includes MiSans, which uses Xiaomi's own license rather than the SIL OFL.
- **LY:** adaptive scaffold choice and Material 3 Expressive status.
- **LS:** whether FSRS should replace the fixed two-day re-test, and the hint ladder pedagogy.
- **PL:** using the paragraph as the single unit for passage, anchor, translation and cache.
- **ST:** a web prototype could use pdf.js, KaTeX and ts-fsrs; Room 3 and androidx.sqlite now have JS and Wasm targets; no Node.js or Python is installed.
- **EV:** the numbers here were checked against their sources, not re-measured.

## Sources

1. Read You repository and README: https://github.com/ReadYouApp/ReadYou (dependency versions in https://github.com/ReadYouApp/ReadYou/blob/main/gradle/libs.versions.toml)
2. Readest repository and README: https://github.com/readest/readest
3. Readest translation-provider notes: https://github.com/readest/readest/blob/main/apps/readest-app/.claude/memory/custom-translation-providers.md
4. Readest anchor-stability notes: https://github.com/readest/readest/blob/main/apps/readest-app/.claude/memory/translation-cfi-stability.md
5. Readest LLM translator source: https://github.com/readest/readest/blob/main/apps/readest-app/src/services/translators/custom/openaiCompatible.ts
6. Readest font constants: https://github.com/readest/readest/blob/main/apps/readest-app/src/services/constants.ts
7. KOReader: https://github.com/koreader/koreader
8. Saber README: https://github.com/saber-notes/saber
9. Saber stylus handling: https://github.com/saber-notes/saber/blob/main/lib/components/canvas/canvas_gesture_detector.dart
10. Book's Story: https://github.com/Acclorite/book-story
11. Mihon: https://github.com/mihonapp/mihon (reader settings: https://github.com/mihonapp/mihon/blob/main/app/src/main/java/eu/kanade/presentation/reader/settings/ReaderSettingsDialog.kt)
12. Readium kotlin-toolkit: https://github.com/readium/kotlin-toolkit
13. Readium Locator model: https://github.com/readium/architecture/blob/master/models/locators/README.md
14. Cahier sample: https://github.com/android/cahier
15. Jetpack Ink release notes: https://developer.android.com/jetpack/androidx/releases/ink
16. Jetpack PDF release notes: https://developer.android.com/jetpack/androidx/releases/pdf
17. androidx.pdf PdfDocument reference: https://developer.android.com/reference/kotlin/androidx/pdf/PdfDocument
18. PdfRenderer.Page reference: https://developer.android.com/reference/android/graphics/pdf/PdfRenderer.Page
19. GrapheneOS PdfViewer: https://github.com/GrapheneOS/PdfViewer
20. pdf.js: https://github.com/mozilla/pdf.js
21. MuPDF Android viewer: https://github.com/ArtifexSoftware/mupdf-android-viewer and MuPDF: https://github.com/ArtifexSoftware/mupdf
22. AndroidPdfViewer (formerly barteksc): https://github.com/DImuthuUpe/AndroidPdfViewer ; PdfiumAndroid: https://github.com/barteksc/PdfiumAndroid ; pdfium-binaries: https://github.com/bblanchon/pdfium-binaries
23. iText (AGPL or commercial): https://github.com/itext/itext-java ; PdfBox-Android: https://github.com/TomRoush/PdfBox-Android
24. Librera Reader: https://github.com/foobnix/LibreraReader
25. ML Kit Text Recognition v2 for Android: https://developers.google.com/ml-kit/vision/text-recognition/v2/android
26. ML Kit installation paths (search result): https://developers.google.cn/ml-kit/tips/installation-paths
27. ML Kit samples: https://github.com/googlesamples/mlkit
28. PaddleOCR README: https://github.com/PaddlePaddle/PaddleOCR
29. PaddleOCR Android deployment guide: https://github.com/PaddlePaddle/PaddleOCR/blob/main/docs/version3.x/inference_deployment/cross_platform/android_deployment.en.md
30. RapidOCR: https://github.com/RapidAI/RapidOCR ; Tesseract4Android: https://github.com/adaptech-cz/Tesseract4Android ; paddleocr4android: https://github.com/equationl/paddleocr4android
31. androidx.sqlite release notes: https://developer.android.com/jetpack/androidx/releases/sqlite
32. Bundled SQLite compile flags: https://github.com/androidx/androidx/blob/androidx-main/sqlite/sqlite-bundled/build.gradle
33. Room 3 release notes: https://developer.android.com/jetpack/androidx/releases/room3
34. Room 3 `@Fts5` reference: https://developer.android.com/reference/kotlin/androidx/room3/Fts5
35. Kotlin Slack thread "Room 3 with FTS5" (search result): https://slack-chats.kotlinlang.org/t/34195444/room-3-with-fts5
36. SQLite FTS5 documentation (trigram tokenizer): https://www.sqlite.org/fts5.html
37. ICU break rules user guide (search result): https://unicode-org.github.io/icu/userguide/boundaryanalysis/break-rules
38. simple FTS5 tokenizer: https://github.com/wangfenjin/simple ; Flutter wrapper: https://github.com/SageMik/sqlite3_simple
39. jieba-analysis: https://github.com/huaban/jieba-analysis ; cppjieba: https://github.com/yanyiwu/cppjieba ; HanLP: https://github.com/hankcs/HanLP
40. sqlite-vec: https://github.com/asg017/sqlite-vec
41. ObjectBox Java: https://github.com/objectbox/objectbox-java
42. requery sqlite-android: https://github.com/requery/sqlite-android
43. multilingual-e5-small: https://huggingface.co/intfloat/multilingual-e5-small
44. EmbeddingGemma: https://huggingface.co/google/embeddinggemma-300m ; ONNX build: https://huggingface.co/onnx-community/embeddinggemma-300m-ONNX ; LiteRT build: https://huggingface.co/litert-community/embeddinggemma-300m
45. bge-m3: https://huggingface.co/BAAI/bge-m3 ; Qwen3-Embedding-0.6B: https://huggingface.co/Qwen/Qwen3-Embedding-0.6B
46. EmbeddingGemma 2 announcement (6 Oct 2026): https://developers.googleblog.com/en/google-ai-edge-with-embeddinggemma-2/
47. ML Kit GenAI Embeddings for Android: https://developers.google.com/ml-kit/genai/embedding/android
48. Android skills repository: https://github.com/android/skills (embedding skill: https://github.com/android/skills/blob/main/device-ai/ml-kit-genai-embedding/SKILL.md)
49. AI Edge RAG guide for Android (search result): https://developers.google.com/edge/mediapipe/solutions/genai/rag/android
50. OnDevice-RAG-Android (formerly Android-Document-QA): https://github.com/shubham0204/OnDevice-RAG-Android
51. Sentence-Embeddings-Android: https://github.com/shubham0204/Sentence-Embeddings-Android
52. ONNX Runtime: https://github.com/microsoft/onnxruntime ; LiteRT: https://github.com/google-ai-edge/LiteRT ; MediaPipe: https://github.com/google-ai-edge/mediapipe ; AI Edge Gallery: https://github.com/google-ai-edge/gallery
53. Reciprocal Rank Fusion paper (search result): https://research.google/pubs/pub36196/ and https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf
54. fsrs-rs: https://github.com/open-spaced-repetition/fsrs-rs (v7.0.0 release: https://github.com/open-spaced-repetition/fsrs-rs/releases/tag/v7.0.0)
55. ts-fsrs: https://github.com/open-spaced-repetition/ts-fsrs
56. java-fsrs: https://github.com/open-spaced-repetition/java-fsrs
57. FSRS-Kotlin: https://github.com/open-spaced-repetition/FSRS-Kotlin ; android-fsrs: https://github.com/open-spaced-repetition/android-fsrs
58. SRS benchmark: https://github.com/open-spaced-repetition/srs-benchmark
59. AnkiDroid: https://github.com/ankidroid/Anki-Android ; AnkiDroid backend: https://github.com/ankidroid/Anki-Android-Backend
60. PaperQA2: https://github.com/Future-House/paper-qa
61. kotaemon: https://github.com/Cinnamon/kotaemon
62. Open Notebook: https://github.com/lfnovo/open-notebook
63. Khoj: https://github.com/khoj-ai/khoj
64. SurfSense: https://github.com/MODSetter/SurfSense
65. LangExtract: https://github.com/google/langextract
66. MiniCheck and LLM-AggreFact: https://github.com/Liyan06/MiniCheck
67. FActScore: https://github.com/shmsw25/FActScore
68. W3C Web Annotation Data Model (Recommendation, 23 Feb 2017): https://www.w3.org/TR/annotation-model/
69. Hypothesis annotation server: https://github.com/hypothesis/h
70. OATutor: https://github.com/CAHLR/OATutor ; content: https://github.com/CAHLR/OATutor-Content (example pathway: https://github.com/CAHLR/OATutor-Content/blob/main/content-pool/a005bd5real1/steps/a005bd5real1a/tutoring/a005bd5real1aDefaultPathway.json)
71. CTAT: https://github.com/CMUCTAT/CTAT ; MathDial: https://github.com/eth-nlped/mathdial ; OpenTutor: https://github.com/zijinz456/OpenTutor
72. DeepTutor: https://github.com/HKUDS/DeepTutor
73. Read Frog: https://github.com/mengxi-ream/read-frog
74. kiss-translator: https://github.com/fishjar/kiss-translator
75. Immersive Translate EULA (search result): https://addons.mozilla.org/cs/firefox/addon/immersive-translate/eula ; its dependency list (search result): https://immersivetranslate.com/docs/dependences
76. Firefox Translations: https://github.com/mozilla/translations ; model registry JSON: https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/db/models.json ; bergamot-translator: https://github.com/browsermt/bergamot-translator ; archived model repository: https://github.com/mozilla/firefox-translations-models
77. ML Kit translation overview: https://developers.google.com/ml-kit/language/translation
78. PDFMathTranslate: https://github.com/PDFMathTranslate/PDFMathTranslate ; BabelDOC: https://github.com/funstory-ai/BabelDOC ; zotero-pdf-translate: https://github.com/windingwind/zotero-pdf-translate
79. RTranslator: https://github.com/niedev/RTranslator
80. Now in Android: https://github.com/android/nowinandroid
81. Compose samples: https://github.com/android/compose-samples ; adaptive samples: https://github.com/android/adaptive-apps-samples ; snippets: https://github.com/android/snippets
82. Compose Material 3 Adaptive release notes: https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive
83. Compose Material 3 release notes: https://developer.android.com/jetpack/androidx/releases/compose-material3
84. Vico: https://github.com/patrykandpatrick/vico
85. KaTeX: https://github.com/KaTeX/KaTeX ; AndroidMath: https://github.com/gregcockroft/AndroidMath ; JLaTeXMath: https://github.com/opencollab/jlatexmath ; jlatexmath-android: https://github.com/noties/jlatexmath-android ; MathView: https://github.com/jianzhongli/MathView
86. EvalEx: https://github.com/ezylang/EvalEx ; Keval: https://github.com/notKamui/Keval ; exp4j: https://github.com/fasseg/exp4j
87. mXparser and its license: https://github.com/mariuszgromada/MathParser.org-mXparser
88. Indriya: https://github.com/unitsofmeasurement/indriya ; Symja: https://github.com/axkr/symja_android_library
89. Markwon: https://github.com/noties/Markwon ; compose-markdown: https://github.com/jeziellago/compose-markdown ; multiplatform-markdown-renderer: https://github.com/mikepenz/multiplatform-markdown-renderer
90. openai-kotlin: https://github.com/aallam/openai-kotlin ; openai-java: https://github.com/openai/openai-java
91. Koog: https://github.com/JetBrains/koog ; LangChain4j: https://github.com/langchain4j/langchain4j
92. JSON Schema validators: https://github.com/OptimumCode/json-schema-validator and https://github.com/networknt/json-schema-validator
93. Notable (Boox): https://github.com/Ethran/notable
94. AndroidX source mirror: https://github.com/androidx/androidx
95. MiSans FAQ (search result, for its custom license): https://hyperos.mi.com/font/en/faq/ ; MiSans npm README quoting the license agreement (search result): https://cdn.jsdelivr.net/npm/misans@5.0.0/README.md
