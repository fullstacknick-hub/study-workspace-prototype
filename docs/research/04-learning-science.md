# 04 Learning science of the feedback loop (area LS)

Reviewer area: LS. Question: is Function 2 (learning feedback) and its mastery-state model grounded in learning science, does it form a sound loop, and what should change?

Date of review: 17 December 2026. Sources were checked on the web on this date where possible; anything I could not open is marked. Source numbers in square brackets refer to the numbered list at the end.

## Summary

Function 2 is built from the right ingredients. Marking confusion, graded help, retrieval practice, explaining, and a delayed test without help are all supported by experiments and meta-analyses. The weak parts are the rules that join these ingredients. The specific problems:

1. A single re-test after two days is weak evidence that something is "retained". The research on spacing and on successive relearning shows that memory keeps decaying and that durable learning comes from several spaced, unaided retrievals. A higher mastery bar slows forgetting, but its advantage shrinks over time [3][8][9][10][11].
2. The state machine is under-specified. Nothing moves a card into "practicing" except a failed re-test. Nothing says how a card leaves "new" or "confused". Help use has no defined effect. "Retained" never decays.
3. The evidence on AI tutors in 2024-2026 supports guardrails that the spec already partly has: no full answer by default, a final test without help, and short, graded steps. It also supports two guardrails the spec lacks: an attempt before the most revealing help levels, and grounding plus automatic checks on every hint [24][26][27][10].
4. Teach-back is a sound learning activity. It is a weaker proof of understanding, because automatic grading of free explanations is only moderately reliable and gets worse as the rubric gets finer [35][36]. A pass also does not prove understanding if the student could read the source while explaining. The pass rule ("all key points, no contradictions") needs evidence quotes, a closed-book condition, one transfer question, and a measured false-pass rate before it gates anything.
5. Disputes should be settled by the student's logged override, not by arguing with the model. Models tend to move toward the answer a student suggests, and small models move the most [38].

A precise state machine and a scheduling rule are proposed in section 7. They keep the five states and the spec's two principles: no silent state change, and the student can override.

## 1. Retrieval practice and spacing: is one re-test after two days enough?

**What the evidence says**

- Testing beats restudying at a delay, not immediately. In Roediger and Karpicke (2006), repeated restudy won on a 5-minute test. Repeated testing won at 2 days and 1 week. Restudy also made students more confident, even though it produced worse long-term recall [1].
- Spacing works, and the best gap grows with the retention interval. Cepeda et al. (2006) synthesised 839 assessments from 317 experiments and found that the gap giving the best retention increased as the retention interval increased [2]. In Cepeda et al. (2008, more than 1,350 participants), the best gap was about 20-40% of a 1-week retention interval and fell to about 5-10% of a 1-year interval [3].
- Dunlosky et al. (2013) rated practice testing and distributed practice the two highest-utility techniques. They rated self-explanation, elaborative interrogation and interleaving as moderate. Their practical advice is to keep testing until each concept is recalled correctly, and then to recall it correctly "on more than one occasion", for example on another day [4].
- Practice tests beat restudying and the other comparison conditions in Adesope, Trevisan and Sundararajan (2017; 272 effect sizes as reported by secondary summaries) [5]. A summary of that paper reports three more findings: mixed-format tests were most effective, feedback added only a little, and the advantage was larger when the final test came more than one day later [5]. I could not open the full text, so I do not quote its pooled effect size. The classroom meta-analysis by Yang et al. (2021; 222 studies, 48,478 students) found g = 0.499 for quizzing [6].
- Successive relearning means retrieving each item to a criterion in a first session and then relearning it in two or more later sessions, each at least a day apart. Dunlosky, Wissman, Greve, Rawson and Badali (2023) describe Rawson et al. (2013). In that study, concepts learned this way scored more than 10% higher on course exams. Students recalled over 60% of them 24 days after the exam, against under 20% for concepts studied as usual. For problem solving the effect was small (d = .28), and performance stayed around 50% [8][11].
- A mastery criterion reached within one session does not guarantee delayed learning. Tutoring systems commonly use "N correct in a row" as a mastery rule; one study found three in a row adequate for immediate transfer, but it did not test retention [49]. In a 2026 randomised trial with more than 6,000 middle-school students, "Mastery increased three-correct-in-a-row attainment but did not by itself improve delayed learning" [10]. In a 2025 randomised A/B experiment on a commercial platform, a higher mastery threshold reduced forgetting, but "that advantage shrinks over time" [9].

**Verdict.** One unaided re-test two or more days after a teach-back is a reasonable first check. It is not enough to call a card retained. It shows the knowledge survived about two days. A card that passes once and is never seen again will continue to decay. The spec's acceptance path (step 5) treats a single two-day re-test as the end point, and this is the part least supported by evidence.

**Modern schedulers (FSRS) and Anki**

- FSRS models each card with difficulty, stability and retrievability. In FSRS-6, retrievability is R(t,S) = (1 + factor * t/S)^(-w20), with factor chosen so that R(S,S) = 90% [50e]. Solving that equation for t gives the interval for a desired retention r: I = S * (r^(-1/w20) - 1) / factor (my algebra).
- Benchmark. The open srs-benchmark uses about 727 million reviews from 10,000 Anki users. Without same-day reviews, the reported log loss is 0.3401 for FSRS-7, 0.3460 for FSRS-6 and 0.3561 for FSRS-5 (lower is better). FSRS-7 with default parameters (no per-user fitting) scores 0.3620 [50g]. Every number comes from flashcard reviews. None comes from checks on conceptual explanations, so their transfer to this app is an assumption.
- Anki. Anki integrated FSRS in 23.10 (released 1 November 2023) as an option the user turns on in deck options, alongside the older SM-2 scheduler [51a][51b]. The manual gives 90% desired retention as the default. It warns that workload "increases drastically" as desired retention approaches 100%, and it lists "Low number of reviews (less than a few hundred)" as a common reason FSRS performs poorly [51b]. On 17 December 2026, Anki's main branch depends on fsrs-rs 6.6.2, which is FSRS-6 [51c]. The newest Anki releases are 26.11 and 26.12 beta 1 [51d]. A forum thread closed in July 2026 said FSRS-7 had not reached Anki [51e]. Since then fsrs-rs v7.0.0 (10 November 2026) and ts-fsrs v6.0.0 (28 October 2026) have shipped FSRS-7 [50c][50f].

**FSRS implementations relevant to this project (checked with the GitHub API on 17 December 2026)**

| Library | Language | Licence | Latest version | Algorithm | Notes |
|---|---|---|---|---|---|
| java-fsrs [50a] | Java | MIT | 1.0.0 (30 Jul 2025), on Maven Central as io.github.open-spaced-repetition:fsrs [50h] | FSRS-6 (21 default parameters in Scheduler.java) | Java 17 source level; depends on Jackson; uses java.time. Usable from Kotlin. |
| ts-fsrs [50b] | TypeScript | MIT | 6.0.1 (22 Nov 2026; same on npm [50i]) | FSRS-7 is the default in the new DefaultScheduler; FSRS-3 to FSRS-6 are selectable | v6.0.0 release notes list "Require Node.js 24 or later" under breaking changes [50c]. |
| FSRS-Kotlin [50d] | Kotlin | **No licence file** (the GitHub licence API returns 404) | no releases | FSRS-6 | Without a licence, the code cannot legally be reused. Study it only. |
| android-fsrs [50j] | Kotlin | MIT | no releases; last push Oct 2023 | FSRS-4 (per awesome-fsrs) | Stale. |
| fsrs-rs [50f] | Rust | BSD-3-Clause | 7.0.0 (10 Nov 2026) | FSRS-6 and FSRS-7, with optimizer | What Anki uses (at 6.6.2). |
| rs-fsrs-java | Rust binding for Java | MIT | no releases | FSRS-5 (per awesome-fsrs) | Native code; not needed. |

Implication. For the Android build, java-fsrs (FSRS-6, MIT) is the safest scheduler. For a browser prototype, ts-fsrs is the reference implementation. A hand-written expanding-interval function (section 7) is also adequate, because a single student will have tens of concept cards, not thousands of flashcards. The choice between these is the ST area's decision. From the learning-science side, the important points are to store a review log in FSRS's shape from day one, and not to run a per-student optimizer.

## 2. Self-explanation and learning by teaching: is a teach-back a sound gate for "explained"?

**What the evidence says**

- Self-explanation. Chi et al. (1989) found that better learners explained worked examples to themselves more [12a]. Chi et al. (1994) showed that prompting students to self-explain while reading an expository text improved understanding [12b]. The Bisra et al. (2018) meta-analysis of 69 effect sizes from 64 reports found g = .55 for inducing self-explanation. The authors caution that part of the older evidence is correlational [13].
- Teaching. Fiorella and Mayer (2013) found that preparing to teach helped on an immediate test (d = .55). Actually teaching, which in that study meant explaining on video, helped on a delayed test (d = .56). These figures are from the abstract as quoted in search results [14]. Kobayashi's meta-analysis (28 studies) found g = 0.35 for preparing to teach and g = 0.56 for teaching after preparing, with larger effects for interactive teaching [15]. Lachner, Hoogerheide, van Gog and Renkl (2022) reviewed 25 studies of explaining to an absent or fictitious audience. They report that some studies found null or even negative effects, so the benefit depends on conditions [16]. Search summaries of related work by the same group report that explaining orally on video beat writing explanations. I did not open those papers.
- The protégé effect. Students worked harder to learn for a teachable agent than for themselves, and lower achievers benefited most (Chase et al., 2009) [17].
- Explaining exposes shallow understanding. After trying to explain how something works, people lower their ratings of their own understanding (the "illusion of explanatory depth", Rozenblit and Keil 2002, as reviewed in [46]).
- ICAP. Chi and Wylie (2014) rank engagement modes: passive, then active, then constructive, then interactive [43a]. On that scale, a teach-back with follow-up questions is constructive to interactive, while reading an AI full explanation is passive to active. ICAP has published critiques and at least one contrary experiment [43b], so treat it as a design heuristic, not a law.

**Risks of using the teach-back as a gate**

1. **Open-book parroting.** If the source passage or an AI explanation is visible while the student explains, the teach-back becomes reading aloud. That is "active", not "constructive", and its result says little about understanding. The spec does not say whether the source is hidden during the teach-back.
2. **Fluent talk without understanding.** A fluent, well-structured explanation can cover every key point by naming it without being able to use it. Follow-up questions help only if at least one asks the student to apply the idea to a new case or explain why, rather than to restate it.
3. **Grader error** (section 6). The rule "all key points and no contradictions" multiplies the grader's per-point error rate across every point.
4. **Language.** If the source is in English and the student explains in English as a second language, automated scoring may confound language with content. Several 2025 studies report larger scoring error or disparities for English-language learners [40a][40b]. This depends on the open language-pair decision.

**Verdict.** Keep the teach-back as the main learning activity of the loop. Use it as the gate into "explained" only with four conditions: closed book, per-point evidence quotes, one apply-or-why follow-up, and a measured grader error rate. Make "retained" depend on later unaided checks, not on the teach-back.

## 3. Help seeking and hint design

**What the evidence says**

- Help seeking is related to learning, but students misuse help often. Aleven et al. (2003) reviewed help seeking in interactive learning environments. Effective help seeking goes with better learning, and students both avoid help they need and abuse it [18]. Razzaq and Heffernan (2010) cite Aleven et al.'s finding that unproductive help-seeking made up 72% of observed student actions [22].
- Gaming the system. This includes clicking through hints until the system gives the answer. Baker et al. (2004) found it was associated with reduced learning more strongly than any other off-task behaviour they observed [20].
- On demand beats proactive. In a randomised comparison, "students learned reliably more with hints-on-demand than proactive hints". The effect was strongest for students who ask for many hints (Razzaq and Heffernan 2010) [22]. This supports principle 3 of the spec ("Student controls the help").
- Contingent tutoring. Wood and Wood (1999) studied the rule of giving more specific help after a failure and less after a success [21]. The spec's "starting at the lowest by default" is consistent with this, provided the ladder resets to level 1 for each new attempt or item.
- The assistance dilemma. Koedinger and Aleven (2007) frame the choice between giving and withholding information as a trade-off whose best setting depends on the learner and the goal [23].
- Unproductive hint use predicts lower gains, even with prior knowledge controlled. An, Mehrvarz, Stamper and McLaren (LAK 2026; 999 students over three semesters) found consistent negative associations with learning gains for two behaviours: requesting a hint before any attempt, and reading hints superficially (faster than about four words per second). The associations were stronger for students with lower prior knowledge. The study is correlational. The authors propose "requiring a minimum duration of engagement or number of solution attempts" before the bottom-out hint. They also note, citing Aleven et al. (2016) [19], that earlier interventions which regulated help seeking improved help-seeking behaviour but not domain learning. Their conclusion is that delayed access alone is "unlikely to be sufficient", and they suggest self-explanation as a complement [24].
- The open-source OATutor shows how help can count toward mastery without hiding it. Its code has three help-penalty modes: Never, AnswerReveal (only the bottom-out hint costs credit) and OnOpen (any hint makes the next graded attempt earn no mastery credit). OnOpen is the default for authored hints and Never for the AI tutor. A badge tells the student in advance, for example "Won't affect your mastery score" or "Affects mastery only if the final answer hint is opened" [25b]. OATutor is MIT-licensed, has 292 stars, was last pushed 16 December 2026, and uses Bayesian Knowledge Tracing [25a]. Whether to reuse it is the OS area's decision.

**Answers to the three design questions**

- *Require an attempt before escalating?* Yes, for levels 3 (one step) and 4 (full explanation) only. Before unlocking them, ask for one short attempt: an answer, or a sentence on where the student is stuck. Levels 1 and 2 stay free. This targets the behaviour An et al. found harmful (help before any attempt) and keeps help on demand, which Razzaq and Heffernan found better than proactive help.
- *Add friction?* Only the attempt requirement and a one-line consequence note. Do not add timers. The evidence that timing gates improve learning is weak [24]. After level 4, ask the student to explain one step in their own words, so the full explanation works as a worked example followed by self-explanation [13][24].
- *Count help against mastery?* Never lower a state because help was used. Penalising help encourages students to avoid help they need [18][22]. Instead, assisted performance does not count as evidence: a teach-back with help open cannot pass, and delayed checks run with help off, as the spec already says. State this rule on the ladder before the student uses it, as OATutor does. Log help levels and time spent on each hint in the session record for research, not to judge the student.

## 4. Generative-AI tutoring evidence, 2024-2026: which guardrails are supported?

| Study | Design | Finding relevant here |
|---|---|---|
| Bastani et al., PNAS 2025 [27] | Field experiment, nearly 1,000 high-school maths students, Turkey; GPT-4 "GPT Base" (ChatGPT-like) vs "GPT Tutor" (prompts designed to protect learning) vs control | Practice performance rose 48% (Base) and 127% (Tutor). On the later exam without AI, Base scored about 17% below control and Tutor was not significantly different from control. Most Base users asked for the answer. |
| Kestin et al., Scientific Reports 2025 [28] | Crossover RCT, Harvard physics course, about 194 students | A research-based, pre-vetted AI tutor led to more learning in less time than in-class active learning. I could not confirm whether there was a delayed test without the tool. The prompt details are described only in secondary sources. |
| Oreopoulos, Liut, Sungu and Low, EdWorkingPaper 26-1552, Aug 2026 [10] | Randomised trial, more than 6,000 middle-school students; AI vs computer practice only, crossed with mastery vs no mastery; delayed test one week later | AI helped most after mistakes, by raising correctness on the next attempt. The tutor "never reveals the final answer" and gives one or two short replies. Its "Help me get started" button is "withheld for the next two attempts". A critic model checks every reply for correctness. Mastery alone did not improve delayed learning, and the best delayed result came when AI sat inside the mastery workflow (marginally significant). |
| Pardos and Bhandari, PLOS ONE 2024 [26] | 274 online learners, 3 hint conditions | 32% of ChatGPT-generated hints failed quality checks before mitigation. Generating 10 hints and keeping the majority answer cut errors to 0-13% depending on subject. After that, learning gains matched human-authored hints (17% vs 11.6%; not statistically different). |
| Lehmann, Cornelius and Sting, arXiv 2024-25 [29] | Pre-registered lab experiments plus field data | Using an LLM as a substitute (generating solutions) covered more topics with less understanding. Using it as a complement (asking for explanations) improved understanding. There was no overall effect, and the gap between low and high prior knowledge widened. |
| Ahtisham et al., arXiv Sep 2026, accepted at LAK 2027 [33] | 20,462 student turns with a guided chemistry LLM tutor plus simulated conditions | A baseline tutor gave the answer directly in 50.7% of responses. Each extra turn at an impasse lowered the odds of recovery by 12.7%. Addressing the specific error worked better than repeating a scripted question (39.8% vs 28.1% recovery). |
| Steiss et al., Learning and Instruction 2024 [34] | 200 history essays (grades 6-12); ChatGPT vs trained human feedback | Humans were better on 4 of 5 feedback criteria, including accuracy. The overall gap was modest (3.6 vs 4.0 on a 5-point scale). |
| Kosmyna et al., arXiv 2025 ("Your Brain on ChatGPT") [30] | 54 participants writing essays (18 in session 4), with EEG | The LLM group showed the weakest neural connectivity and the lowest sense of ownership of their essays. This is a preprint: v2 was posted 31 Dec 2025 with no journal reference on arXiv, and the MIT page says to treat its conclusions as preliminary. |
| Lee et al., CHI 2025 [31] | Survey of 319 knowledge workers | Higher confidence in generative AI was associated with less self-reported critical thinking. The data are self-reported. |
| Fan et al., BJET 2025 [32] | Comparative study: AI vs human expert vs checklist vs no support | AI improved essay scores but not motivation or knowledge transfer. AI users did fewer metacognitive activities ("metacognitive laziness"). |

**Guardrails the evidence supports (in order of strength)**

1. **Test without AI at a delay, and do not trust performance during practice.** Bastani shows practice gains can turn into exam losses [27]. The spec's help-off re-test is right. It should recur (section 1).
2. **No full answer by default; graded help the student asks for.** Supported by [27][10][22]. The spec already has this.
3. **Ground every hint and check it automatically.** Give the model the student's source passages and, where one exists, the reference answer or key points. Then check the output with code: a level-1 hint must not contain the answer or key-point phrases. Allow one retry, as the spec's model rules already say. Without grounding, error rates near one in three are plausible [26].
4. **Help after an attempt or a mistake, and short replies.** Supported by [10][24][33].
5. **Keep the student producing.** Use confusion notes, attempts, teach-backs and closed-book checks. The cognitive-offloading evidence [30][31][32] points the same way but is weaker: a preprint, a self-report survey and one comparative study. Cite it as supporting, not as proof.
6. **Do not let a student argue the model into a verdict** (section 6, [38]).

## 5. Confusion, metacognitive monitoring and illusions of competence

- Confusion helps only when it is resolved. D'Mello et al. (2014) induced confusion with agents that contradicted each other and found more learning and transfer. The benefit depended on confusion being "properly induced, effectively regulated and ultimately resolved". The authors advise against confusing struggling students [42]. **Implication:** "confused" should be a short-lived state that the app helps the student leave. It should not be a label that accumulates. The progress view should list unresolved confusions with their age.
- Learners judge their own learning by current fluency, so restudying and having just seen an answer feel like learning (Bjork, Dunlosky and Kornell 2013) [44]. Restudy raised confidence while lowering delayed recall [1]. **Implication:** do not promote a card on the student's feeling alone. The student can still override, as the spec says, but the override is labelled as such. Ask for a confidence rating at the delayed check, not right after studying, and show the student how their confidence compared with the result. Judgments made after a delay are generally more accurate than immediate ones; this is the "delayed-JOL effect" reported in secondary sources around Rhodes and Tauber 2011 [45], which I could not open.
- The note "what exactly is unclear" in F2.1 is a useful metacognitive act. Make it a single prompted sentence ("I don't see why ...") and give it to the hint model as the target.

## 6. Grading teach-backs automatically with small models

**What the evidence says**

- Carpenter et al. (BEA 2024) classified undergraduate computer-science explanations as correct, partially correct or incorrect. Two human annotators reached Cohen's kappa 0.702 after refining the rubric. Answering "correct" every time (the majority baseline) scored 0.730 accuracy. The best GPT-4 prompt reached 0.775 accuracy and the highest macro-F1 (0.664). A fine-tuned 250M-parameter FLAN-T5 reached 0.824 accuracy. Only 5% of explanations were incorrect, which is exactly the class a gate must catch [35].
- Deng et al. (arXiv, Dec 2025) evaluated Qwen 2.5-72B on SciEntsBank. Agreement with experts "is strong for binary tasks but degrades with increased rubric granularity". The grader was "sensitive to synonym substitutions". Deferring low-confidence cases improved accuracy on the rest [36].
- Contradiction detection is a textual-entailment problem. The SemEval-2013 student-response task included a separate "contradictory" label alongside correct, partially correct, irrelevant and non-domain [37]. Splitting the job into "does sentence S contradict passage P?" fits the spec's rule of one job per request.
- Pushback shifts model judgements. When a simulated student mentioned an incorrect answer, accuracy dropped by up to 15 percentage points. The shift reached about 30% for GPT-4.1-nano against 8% for GPT-4o (Arvin 2025) [38].
- Finding the error in a student's reasoning is hard for current models. This matters most for step check, F2.3 (Daheim et al., EMNLP 2024) [39].

**Recommendations that keep grading fair**

1. **3-5 key points per card,** generated once from the card's anchored passages, stored, and editable by the student after the first result. Each is marked essential or optional. The pass rule applies to essential points.
2. **Per-point judgement with a quote.** For "covered", the model must return the student's sentence. The app checks in code that the quote appears in the transcript, after normalising whitespace and punctuation. A judgement without a valid quote becomes "not found", never "missing", and the student can point to the sentence.
3. **Contradiction = a quoted pair.** Return the student sentence and the source sentence. The app checks both quotes and shows them side by side, with a source link. Without a verified pair there is no contradiction.
4. **One apply-or-why follow-up must be answered acceptably,** out of the up to three follow-ups.
5. **Show the transcript first.** For voice teach-backs, show the speech-to-text transcript and let the student fix recognition errors before grading.
6. **Dispute = student override, logged.** Do not send the student's objection back to the same model. If a second opinion is wanted, run a blind re-grade without the dispute text, ideally on the "strong" model when one is configured.
7. **Evaluation-set metric.** Among the spec's 30-50 cases for "grade teach-back", label each key-point decision with two human raters and report their kappa. Enable the gate only if the grader's false-pass rate on cases humans marked as failing is at or below a chosen threshold. I suggest 10% as a starting point; it is a judgement call, not taken from a source. Report false fails as well.
8. **Language (conditional on the open language-pair decision).** Let the student choose the language of the teach-back. Grading content in the student's first language avoids mixing language skill with understanding [40a][40b]. Production in the target language is already practised in F3.8.

## 7. Critique of the state machine, and a precise replacement

**Gaps in the spec (Shared data model, F2.1-F2.7)**

| Gap | Where |
|---|---|
| The only way into "practicing" is a failed re-test. Practice questions (F2.5) and the help ladder (F2.2) have no effect on state. | Mastery states list |
| No rule moves a card out of "new" or out of "confused". F2.1 creates cards directly in "confused", so "new" applies only to imported or AI-proposed cards. | F2.1, mastery states |
| Teach-back pass is defined, teach-back failure is not. | F2.4 |
| Help use is logged but has no defined effect on state or on eligibility. | F2.2, session record |
| "Retained" is terminal: no further checks, no decay. The progress view (F2.7) and "Who can explain what" (F4.6) will therefore overstate what students know as time passes. | F2.6, F2.7, F4.6 |
| What the re-test asks is not defined. If it repeats the teach-back prompt or the same practice item, it may test memory of that item rather than understanding. | F2.6 |
| Effect of a source version change (F1.5) on a card's state is not defined. | F1.5 |
| Override: what happens to scheduling after an override is not defined. | Rules |

**Proposed state machine**

States stay the same: NEW, CONFUSED, PRACTICING, EXPLAINED, RETAINED. Three flags are added. They never change the state, and each is shown as a label: `checkDue` (worked out from the schedule), `sourceChanged` (from F1.5) and `setByStudent` (the last transition was an override). "Unaided" means the source text, AI help and earlier AI answers were hidden for that attempt. The app enforces this by hiding them on the attempt screen. If the student reopens them, the attempt is marked assisted.

| # | From | Event | Guard | To | What the student sees |
|---|---|---|---|---|---|
| T1 | (none) | Card created by import, AI proposal, or by hand | none | NEW | "New" |
| T2 | (none) or any state | "I don't get this" (F2.1) | none | CONFUSED | "Confused, marked by you on <date>", with the note. For an EXPLAINED or RETAINED card, the check schedule pauses. |
| T3 | NEW, CONFUSED | First attempt submitted (a practice answer, a step-check submission, or a written "my attempt" sentence), or the student taps "Practise now" | none | PRACTICING | "Practicing since <date>: you made a first attempt" |
| T4 | NEW, CONFUSED, PRACTICING | Teach-back graded as pass | Unaided; all essential key points covered with verified quotes; no verified contradiction; at least one apply-or-why follow-up acceptable | EXPLAINED | The result lists covered points, missing points and contradictions, each with quotes, then "Explained. First check on <date>". |
| T5 | NEW, CONFUSED, PRACTICING | Teach-back graded as fail | none | PRACTICING | Missing points with source links. If there is a contradiction: "Mark as confused?" (the student chooses). |
| T6 | EXPLAINED | Scheduled check passed | Unaided (help is off by construction); the prompt differs from the last one practised | EXPLAINED if this is the first passed check, otherwise RETAINED | "1 of 2 checks passed. Next check <date>" or "Retained. Next check <date>" |
| T7 | RETAINED | Scheduled check passed | Same as T6 | RETAINED | "Retained. Checked <date>. Next check <date>" |
| T8 | EXPLAINED, RETAINED | Scheduled check failed | none | PRACTICING | "Back to practicing: you missed <point>". A short re-teach covering only the missed points can restore EXPLAINED through T4. |
| T9 | RETAINED, EXPLAINED | Check becomes due | time is at or past the due date | same state, `checkDue` set | A "Check due" label, not red (as the aesthetic plan already says) |
| T10 | Any | Override to state X | Reason optional; logged | X, `setByStudent` set | A "Set by you" marker. The override adds no review to the schedule; the next check goes ahead as planned. |
| T11 | Any graded result | Student disputes one item | Points to a sentence, or rejects a contradiction | Result recomputed from the edited items | A "Changed by you" marker on the item; logged |
| T12 | EXPLAINED, RETAINED | Anchor text changed in a new source version (F1.5) | none | same state, `sourceChanged` set; check due within 1 day | "Source changed. Check scheduled." |

**Rule for help used.** Help never lowers a state. An attempt is assisted if help or the source was open during it. Assisted attempts can move a card to PRACTICING (T3), but they cannot pass a teach-back or count as a check. The rule is shown on the help ladder before use.

**Definition of RETAINED.** At least two passed unaided checks on different days after the card reached EXPLAINED, and the most recent check is not overdue. Counting the teach-back session, that makes three or more sessions at least a day apart. This matches the successive-relearning procedure in Rawson et al. (2013) as described in [8], and the advice in [4] to recall correctly on more than one occasion. *Consequence:* acceptance-check step 5 would then show "first check passed (1 of 2)" after two days. If the team must keep step 5 as written, fall back to RETAINED after one check, but keep scheduling further checks and keep the `checkDue` flag so the label stays honest. The PL area should decide which.

**Scheduling rule**

Option A, recommended once the scheduler can be a library. Use FSRS-6 with default parameters, desired retention 0.90, and no same-day learning steps.

```
on teach-back pass (T4):
    fsrsCard = new card; review(fsrsCard, GOOD, now)   // the pass counts as the first successful retrieval
    due = max(now + 2 days, fsrsCard.due)               // keeps the spec's two-day floor
on check result (T6-T8):
    rating = AGAIN if failed
             HARD  if passed with an optional point missing or after a long hesitation
             EASY  if passed and the student rates it easy (optional self-rating)
             GOOD  otherwise
    review(fsrsCard, rating, now); due = fsrsCard.due
on T8 (failed check): keep the FSRS lapse, so the next interval after the re-teach is short
on T2 for an EXPLAINED/RETAINED card: pause; resume with AGAIN when the card returns to EXPLAINED
```

With java-fsrs's FSRS-6 defaults, the initial stability for a first "Good" rating is w[2] = 3.2602 days. That puts the first check about 3 days out at 90% desired retention, which agrees with the spec's "two or more days". This assumes the initial-stability rule S0(G) = w[G-1] published for earlier FSRS versions still holds for FSRS-6; I could not confirm that on the algorithm page [50e]. Do not run the per-student optimizer: a student will have too few reviews [51b].

Option B, acceptable for the prototype. Use expanding intervals of 2, 6, 14, 30 and 60 days. A pass moves the card one step up, "Hard" keeps it on the same step, and a fail returns it to step 0 and the card to PRACTICING. If the course has an exam date, the interval is capped so that a check falls before the exam (Cepeda 2008 places the best gap at roughly 10-40% of the remaining time for short horizons [3]). Store each review in the same shape FSRS uses (card id, time, rating 1-4, state), so Option A can replace Option B without migrating data.

**What each check asks.** Rotate among three kinds of prompt: a short closed-book explanation of one key point, an apply-to-a-new-case question generated from the card's anchors, and a short-answer question. Repeated testing with varied and inferential questions improved transfer to new questions (Butler 2010 [7]), and mixed formats did best in Adesope et al. [5].

## 8. Sequencing: does the order match the evidence, and where do F2.5 and F2.3 go?

The spec's order is: mark confusion, help ladder, practice, teach-back, delayed test, retained, reuse in projects. This is broadly sound. It goes from generation and feedback, to retrieval, to explanation, to spaced retrieval. Four changes:

1. **Attempt first, then the more revealing help.** Solving a problem before instruction beat instruction first in Sinha and Kapur's meta-analysis (53 studies, g = 0.36). Instruction first was better for young children and for domain-general skills [47]. University students are in the favourable range, but the ladder must still let a lost student get level 2 (their own passages) without an attempt.
2. **Practice questions (F2.5) belong in two places.** They are the main activity in PRACTICING, between help and teach-back, and they supply the material for delayed checks. Optionally, one or two questions can be asked before a student reads a new section: prequestions and pretests often improve later learning, though by varying amounts [48]. Studies of LLM-generated question quality disagree; some find parity with human items and some find weaker items (search summary [41], not opened). Keep the spec's "flag a bad question" action, and track how often students use it in the evaluation set.
3. **Step check (F2.3) is feedback after an attempt.** It belongs inside PRACTICING and never changes state. Because finding the error in a step is hard for current models [39], show its verdict with the spec's "Lower confidence" caution label and keep "show the correction" behind a second tap, as the spec already does.
4. **Reuse in projects (Function 4) is application, not proof of retention.** Do not move states automatically when a card is used in a draft. A "used in project" label is enough. F4.6 should count only EXPLAINED and RETAINED cards whose check is not overdue, and should show the date of the last check (overlap with PL and with F4).

The resulting loop:

```
(optional) prequestion -> read -> "I don't get this" + one-line note [CONFUSED]
-> L1 hint / L2 pointer (free) -> attempt -> L3 step / L4 full (after an attempt; self-explain after L4)
-> practice questions + step check [PRACTICING]
-> closed-book teach-back with an apply follow-up [EXPLAINED]
-> unaided checks at expanding intervals, varied prompts [EXPLAINED -> RETAINED, decays to "check due"]
-> failed check -> short re-teach on the missed point
-> reuse in project (label only)
```

## 9. What to measure in the student trial

The spec exports session records so trial results can be measured. The records should include: card id, event (T1-T12), state before and after, highest help level used and time on each hint, whether each attempt was unaided or assisted, the grader's model and prompt version, each key-point decision with its quote, any dispute or override, and each check's prompt type and result. That allows three validity checks:

- Grader false-pass and false-fail rates against two human raters (section 6).
- Predictive validity of "retained": the share of RETAINED cards that pass a surprise unaided check 2-4 weeks later.
- Help-use patterns: hint requests before any attempt and hints read in under about 0.25 s per word [24]. These are for research, not for grading students.

## Overlaps (left to other areas)

- PL: the state machine touches information architecture and the progress view, and the acceptance-path change in section 7 is a product decision.
- ST: whether to use ts-fsrs (Node 24 tooling) in the prototype or a hand-written scheduler, and java-fsrs in Kotlin.
- OS: whether to reuse OATutor's help-penalty and hint-pathway code, and studying FSRS-based apps.
- EV: checking the numbers quoted here.

## Sources

Every source below was opened, or seen as a search result with the URL given. Where only an abstract or a secondary summary was available, this is stated.

1. Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning. *Psychological Science* 17(3). PubMed abstract: https://pubmed.ncbi.nlm.nih.gov/16507066/
2. Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks. *Psychological Bulletin* 132(3). https://pubmed.ncbi.nlm.nih.gov/16719566/
3. Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in learning: a temporal ridgeline of optimal retention. *Psychological Science* 19(11). https://pubmed.ncbi.nlm.nih.gov/19076480/
4. Dunlosky, J., et al. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest* 14(1). Author summary (opened): https://www.aft.org/ae/fall2013/dunlosky ; record: https://scholars.duke.edu/publication/954654
5. Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). Rethinking the use of tests: a meta-analysis of practice testing. *Review of Educational Research* 87(3). Abstract: https://rex.libraries.wsu.edu/esploro/outputs/journalArticle/Rethinking-the-Use-of-Tests-A/99900601154801842 ; summary (opened): https://www.learningscientists.org/blog/2017/2/9-1 (full text not opened; pooled effect size not verified)
6. Yang, C., Luo, L., Vadillo, M. A., Yu, R., & Shanks, D. R. (2021). Testing (quizzing) boosts classroom learning. *Psychological Bulletin* 147(4). https://scholars.hkbu.edu.hk/en/publications/testing-quizzing-boosts-classroom-learning-a-systematic-and-meta-/
7. Butler, A. C. (2010). Repeated testing produces superior transfer of learning relative to repeated studying. *JEP: LMC* 36(5). https://profiles.wustl.edu/en/publications/repeated-testing-produces-superior-transfer-of-learning-relative-/
8. Dunlosky, J., Wissman, K. T., Greve, M., Rawson, K. A., & Badali, S. (2023). Successive relearning: an introduction and guide for educators. In *In Their Own Words* (APA Division 2 e-book). Opened: https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-successive-relearning-dunlosky-greve-badali-wissman-rawson.pdf
9. Matayoshi, J., Cosyn, E., Uzun, H., & Kurd-Misto, E. (2025). Using a randomized experiment to compare mastery learning thresholds. *Journal of Educational Data Mining* 17(1). https://jedm.educationaldatamining.org/index.php/JEDM/article/view/900
10. Oreopoulos, P., Liut, M., Sungu, A., & Low, N. (2026). Making AI tutoring productive: evidence from a mastery-based math practice experiment. EdWorkingPaper 26-1552 (August 2026). Opened: https://edworkingpapers.com/sites/default/files/ai26-1552.pdf
11. Rawson, K. A., Dunlosky, J., & Sciartelli, S. M. (2013). The power of successive relearning. *Educational Psychology Review* 25(4). Seen via search; described in [8]. https://www.retrievalpractice.org/archive/2018/successive-relearning
12. (a) Chi, M. T. H., Bassok, M., Lewis, M., Reimann, P., & Glaser, R. (1989). Self-explanations. *Cognitive Science* 13. https://education.asu.edu/lcl/publications/chi-m-t-h-bassok-m-lewis-m-reimann-p-glaser-r-1989-self-explanations-how-students ; (b) Chi, M. T. H., De Leeuw, N., Chiu, M.-H., & LaVancher, C. (1994). Eliciting self-explanations improves understanding. *Cognitive Science* 18(3). https://serc.carleton.edu/resources/36607.html
13. Bisra, K., Liu, Q., Nesbit, J. C., Salimi, F., & Winne, P. H. (2018). Inducing self-explanation: a meta-analysis. *Educational Psychology Review* 30. https://summit.sfu.ca/item/34322
14. Fiorella, L., & Mayer, R. E. (2013). The relative benefits of learning by teaching and teaching expectancy. Record (effect sizes as quoted in search results): https://alexandria.ucsb.edu/lib/ark:/48907/f3ms3qvb
15. Kobayashi, K. (2019). Learning by preparing-to-teach and teaching: a meta-analysis. *Japanese Psychological Research* 61(3). https://www.scinapse.io/papers/2886178087
16. Lachner, A., Hoogerheide, V., van Gog, T., & Renkl, A. (2022). Learning-by-teaching without audience presence or interaction. *Educational Psychology Review* 34. https://link.springer.com/article/10.1007/s10648-021-09643-4 (abstract-level)
17. Chase, C. C., Chin, D. B., Oppezzo, M. A., & Schwartz, D. L. (2009). Teachable agents and the protégé effect. *J. Science Education and Technology* 18(4). https://link.springer.com/doi/10.1007/s10956-009-9180-4
18. Aleven, V., Stahl, E., Schworm, S., Fischer, F., & Wallace, R. (2003). Help seeking and help design in interactive learning environments. *Review of Educational Research* 73(3). https://journals.sagepub.com/doi/abs/10.3102/00346543073003277
19. Aleven, V., Roll, I., McLaren, B. M., & Koedinger, K. R. (2016). Help helps, but only so much: research on help seeking with intelligent tutoring systems. *IJAIED* 26. Record seen in search: https://cris.iucc.ac.il/en/publications/help-helps-but-only-so-much-research-on-help-seeking-with-intelli/ (full text not opened; its conclusions are cited as reported in [24])
20. Baker, R. S., Corbett, A. T., Koedinger, K. R., & Wagner, A. Z. (2004). Off-task behavior in the cognitive tutor classroom: when students "game the system". CHI 2004. https://hci.rwth-aachen.de/materials/conferences/CHI2004/1p383.pdf
21. Wood, H., & Wood, D. (1999). Help seeking, learning and contingent tutoring. *Computers & Education* 33(2-3). https://learntechlib.org/p/88204
22. Razzaq, L., & Heffernan, N. T. (2010). Hints: is it better to give or wait to be asked? ITS 2010, LNCS 6094. Opened: https://web.cs.wpi.edu/~nth/pubs_and_grants/papers/2010/ITS/Razzaq%20Hints%20Is%20It%20Better%20to%20Give%20or%20Wait.pdf
23. Koedinger, K. R., & Aleven, V. (2007). Exploring the assistance dilemma in experiments with cognitive tutors. *Educational Psychology Review* 19(3). https://pslcdatashop.web.cmu.edu/KDDCup/FAQ/Koedinger-Aleven-EPR-07.pdf
24. An, M., Mehrvarz, M., Stamper, J., & McLaren, B. M. (2026). Revisiting the hint button: consistent negative associations between unproductive hint use and learning outcomes in intelligent tutoring systems. LAK 2026. Opened: https://www.cs.cmu.edu/afs/cs.cmu.edu/Web/People/bmclaren/pubs/AnEtAl-RevisitingTheHintButton-LAK2026.pdf
25. (a) OATutor repository (MIT): https://github.com/CAHLR/OATutor ; Pardos et al. (2023), CHI '23: https://doi.org/10.1145/3544548.3581574 ; (b) help-penalty modes, read via the GitHub API: https://github.com/CAHLR/OATutor/blob/HEAD/src/util/helpPenaltyMode.js
26. Pardos, Z. A., & Bhandari, S. (2024). ChatGPT-generated help produces learning gains equivalent to human tutor-authored help on mathematics skills. *PLOS ONE*. https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0304013
27. Bastani, H., Bastani, O., Sungu, A., Ge, H., Kabakcı, Ö., & Mariman, R. (2025). Generative AI without guardrails can harm learning. *PNAS* 122(26) e2422633122. https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html ; preprint: https://papers.ssrn.com/abstract=4895486
28. Kestin, G., Miller, K., Klales, A., Milbourne, T., & Ponti, G. (2025). AI tutoring outperforms in-class active learning. *Scientific Reports*. https://scale.stanford.edu/ai/repository/ai-tutoring-outperforms-class-active-learning-rct-introducing-novel-research-based ; https://news.harvard.edu/gazette/story/2024/09/professor-tailored-ai-tutor-to-physics-course-engagement-doubled/
29. Lehmann, M., Cornelius, P. B., & Sting, F. J. AI meets the classroom: when do large language models harm learning? arXiv 2409.09047. https://arxiv.org/abs/2409.09047
30. Kosmyna, N., et al. (2025). Your brain on ChatGPT. arXiv 2506.08872 (v2, 31 Dec 2025). https://arxiv.org/abs/2506.08872
31. Lee, H.-P., Sarkar, A., Tankelevitch, L., et al. (2025). The impact of generative AI on critical thinking. CHI '25. https://doi.org/10.1145/3706598.3713778
32. Fan, Y., Tang, L., Le, H., et al. (2025). Beware of metacognitive laziness. *BJET* 56(2). https://arxiv.org/abs/2412.09315
33. Ahtisham, B., Vanacore, K., et al. (2026). Examining variation in how guided AI tutors resolve student impasses. arXiv 2609.38346 (accepted, LAK 2027). https://arxiv.org/abs/2609.38346
34. Steiss, J., Tate, T., Graham, S., et al. (2024). Comparing the quality of human and ChatGPT feedback of students' writing. *Learning and Instruction* 91. https://escholarship.org/uc/item/6k61v37f
35. Carpenter, D., Min, W., Lee, S., Ozogul, G., Zheng, X., & Lester, J. (2024). Assessing student explanations with large language models using fine-tuning and few-shot learning. BEA 2024. Opened: https://aclanthology.org/2024.bea-1.33/
36. Deng, H., Farber, C., Lee, J., & Tang, D. (2025). Rubric-conditioned LLM grading: alignment, uncertainty, and robustness. arXiv 2601.08843. https://arxiv.org/abs/2601.08843
37. Dzikovska, M., et al. (2013). SemEval-2013 Task 7: The Joint Student Response Analysis and 8th Recognizing Textual Entailment Challenge. https://aclanthology.org/S13-2045/
38. Arvin, C. (2025). "Check my work?": measuring sycophancy in a simulated educational context. arXiv 2506.10297. https://arxiv.org/abs/2506.10297
39. Daheim, N., Macina, J., Kapur, M., Gurevych, I., & Sachan, M. (2024). Stepwise verification and remediation of student reasoning errors with large language model tutors. EMNLP 2024. https://aclanthology.org/2024.emnlp-main.478
40. (a) Artificial intelligence bias on English language learners in automatic scoring (2025). arXiv 2505.10643. https://arxiv.org/abs/2505.10643 ; (b) GPT-4o essay scoring and inferred first language (Monash, 2025). arXiv 2504.21330. https://arxiv.org/html/2504.21330v1 (both seen in search results; abstracts only)
41. LLM-generated question quality: search results only, mixed findings, e.g. "Assessing the quality of AI-generated exams: a large-scale field study", arXiv 2508.08314. https://arxiv.org/html/2508.08314v1 (not opened; low confidence)
42. D'Mello, S., Lehman, B., Pekrun, R., & Graesser, A. (2014). Confusion can be beneficial for learning. *Learning and Instruction*. https://experts.colorado.edu/display/pubid_164503 ; press summary (opened): https://www.sciencedaily.com/releases/2012/06/120620103233.htm
43. (a) Chi, M. T. H., & Wylie, R. (2014). The ICAP framework. *Educational Psychologist* 49(4). https://education.asu.edu/lcl/publications/chi-m-t-h-wylie-r-2014-icap-framework-linking-cognitive-engagement-active-learning ; (b) critique: https://pmc.ncbi.nlm.nih.gov/articles/PMC10652002/
44. Bjork, R. A., Dunlosky, J., & Kornell, N. (2013). Self-regulated learning: beliefs, techniques, and illusions. *Annual Review of Psychology* 64. https://pubmed.ncbi.nlm.nih.gov/23020639/
45. Rhodes, M. G., & Tauber, S. K. (2011). The influence of delaying judgments of learning on metacognitive accuracy. *Psychological Bulletin*. Seen only through a citing article: https://link.springer.com/article/10.3758/s13421-020-01025-5 (low confidence on details)
46. Review covering Rozenblit and Keil (2002), illusion of explanatory depth: https://pmc.ncbi.nlm.nih.gov/articles/PMC11276545
47. Sinha, T., & Kapur, M. (2021). When problem solving followed by instruction works: evidence for productive failure. *Review of Educational Research*. https://www.x-mol.com/paper/1406031499744456704
48. Pan, S. C., & Carpenter, S. K. (2023). Prequestioning and pretesting effects: a review. *Educational Psychology Review* 35. https://link.springer.com/10.1007/s10648-023-09814-5
49. Kelly, K., Wang, Y., Thompson, T., & Heffernan, N. (2015). Defining mastery: knowledge tracing versus N-consecutive correct responses. EDM 2015 poster. https://www.educationaldatamining.org/EDM2015/proceedings/poster630-631.pdf
50. FSRS (all checked via GitHub API or registries on 17 Dec 2026): (a) java-fsrs https://github.com/open-spaced-repetition/java-fsrs ; (b) ts-fsrs https://github.com/open-spaced-repetition/ts-fsrs ; (c) ts-fsrs v6.0.0 release notes https://github.com/open-spaced-repetition/ts-fsrs/releases/tag/v6.0.0 ; (d) FSRS-Kotlin https://github.com/open-spaced-repetition/FSRS-Kotlin ; (e) algorithm description https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm ; (f) fsrs-rs and its v7.0.0 release https://github.com/open-spaced-repetition/fsrs-rs/releases ; (g) srs-benchmark https://github.com/open-spaced-repetition/srs-benchmark ; (h) Maven Central metadata https://repo1.maven.org/maven2/io/github/open-spaced-repetition/fsrs/maven-metadata.xml ; (i) npm https://registry.npmjs.org/ts-fsrs/latest ; (j) android-fsrs https://github.com/open-spaced-repetition/android-fsrs ; library list https://github.com/open-spaced-repetition/awesome-fsrs
51. Anki: (a) 23.10 changes https://docs.ankiweb.net/releases/changes/changes/23.10.md ; (b) deck options manual (FSRS section) https://docs.ankiweb.net/deck-options.html ; (c) Cargo.toml on main https://github.com/ankitects/anki/blob/main/Cargo.toml ; (d) releases https://github.com/ankitects/anki/releases ; (e) forum thread on FSRS-7 https://forums.ankiweb.net/t/when-will-anki-integrate-fsrs-7/69997

Not checked: the full texts of Adesope et al. 2017 (pooled g), Rhodes and Tauber 2011, Aleven et al. 2016 ("Help helps, but only so much"; cited here via [24]), and the Kestin et al. prompt details. The PDF download of [5] was blocked in this environment.
