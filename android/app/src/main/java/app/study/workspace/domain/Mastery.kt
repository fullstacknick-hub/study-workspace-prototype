package app.study.workspace.domain

import java.time.LocalDate

/*
 * Mastery state machine, ported from prototype/js/domain.js (research report 04, section 7).
 *
 *  T2  any            "I don't get this"             -> confused
 *  T3  new, confused  first attempt (practice answer,
 *                     written attempt, step check)    -> practicing
 *  T4  new/conf/prac  teach-back pass (unaided)       -> explained, first check scheduled
 *  T5  new/conf/prac  teach-back fail                 -> practicing
 *  T6  explained      check passed (unaided)          -> explained (1 of 2) or retained (2 of 2);
 *                     a second check on the same day does not count, and says so
 *  T7  retained       check passed                    -> retained
 *  T8  expl/retained  check failed                    -> practicing, the count starts again
 *  T10 any            override by the student         -> chosen state, flagged "set by you"
 *
 * Help never lowers a state. Assisted attempts can start practice (T3) but can never pass a
 * teach-back or count as a check. Every change returns its reason.
 *
 * One difference from the prototype: the reason is data ([Reason]), not an English sentence,
 * so the UI can say it in English or Chinese. The rules are otherwise line for line the same.
 *
 * Scheduling: expanding intervals 2, 6, 14, 30, 60 days. Reviews are logged in the shape FSRS
 * uses (card, date, rating 1-4, state), so java-fsrs can replace the table without a migration.
 */

enum class MasteryState { New, Confused, Practicing, Explained, Retained }

/** What the student did to a card. */
sealed interface CardEvent {
    /** T2: "I don't get this". */
    data object MarkConfused : CardEvent

    /** T3: a practice answer, a written attempt or a step check. */
    data object Attempt : CardEvent

    /** T4, T5. [assisted]: help or sources were open while the student explained. */
    data class TeachBack(val pass: Boolean, val assisted: Boolean = false) : CardEvent

    /** T6, T7, T8. [missed]: the key point the student missed, quoted in the reason. */
    data class Check(val pass: Boolean, val assisted: Boolean = false, val missed: String? = null) : CardEvent

    /** T10: the student sets the state; the change is logged. */
    data class Override(val to: MasteryState, val why: String = "") : CardEvent
}

/** Stable names for the event log (session records, FSRS review log). */
enum class EventType { MarkConfused, Attempt, TeachBack, Check, Override }

val CardEvent.type: EventType
    get() = when (this) {
        CardEvent.MarkConfused -> EventType.MarkConfused
        CardEvent.Attempt -> EventType.Attempt
        is CardEvent.TeachBack -> EventType.TeachBack
        is CardEvent.Check -> EventType.Check
        is CardEvent.Override -> EventType.Override
    }

/** Why a card's state changed, as data. The UI turns it into a sentence in the student's language. */
sealed interface Reason {
    data class MarkedConfused(val on: LocalDate, val checksPaused: Boolean) : Reason
    data class FirstAttempt(val on: LocalDate) : Reason
    data object TeachBackAssisted : Reason
    data class Explained(val firstCheck: LocalDate) : Reason
    data class TeachBackNotPassed(val stillPracticing: Boolean) : Reason
    data object CheckAssisted : Reason
    data object CheckSameDay : Reason
    data class ChecksPassed(val passed: Int, val needed: Int, val nextCheck: LocalDate) : Reason
    data class Retained(val passed: Int, val nextCheck: LocalDate) : Reason
    data class RetainedChecked(val on: LocalDate, val nextCheck: LocalDate) : Reason
    data class BackToPractising(val missed: String?) : Reason
    data class SetByYou(val from: MasteryState, val to: MasteryState) : Reason
}

/** One review in FSRS shape: rating 1 (again) to 4 (easy). */
data class Review(val date: LocalDate, val rating: Int, val state: MasteryState, val event: EventType)

/** The mastery-event log behind every visible reason. */
data class HistoryEntry(
    val date: LocalDate,
    val from: MasteryState,
    val to: MasteryState,
    val event: EventType,
    val reason: Reason,
)

data class OverrideEntry(val from: MasteryState, val to: MasteryState, val why: String, val date: LocalDate)

enum class CardType { Question, Concept, Term }

enum class Origin { Student, Ai }

data class Card(
    val id: String,
    val courseId: String,
    val type: CardType,
    val text: String,
    val anchors: List<String>,
    val state: MasteryState,
    val origin: Origin,
    val edited: Boolean = false,
    val due: LocalDate? = null,
    val checksPassed: Int = 0,
    val step: Int = 0,
    val setByStudent: Boolean = false,
    val note: String? = null,
    val ladderKey: String? = null,
    val reviews: List<Review> = emptyList(),
    val history: List<HistoryEntry> = emptyList(),
    val overrides: List<OverrideEntry> = emptyList(),
)

/** Result of [Mastery.transition]. A null [reason] means the event does not apply and [card] is unchanged. */
data class Transition(val card: Card, val reason: Reason?)

object Mastery {
    val STEPS = listOf(2, 6, 14, 30, 60)
    const val CHECKS_FOR_RETAINED = 2

    fun transition(card: Card, event: CardEvent, today: LocalDate): Transition {
        val from = card.state
        var c = card
        var reason: Reason? = null
        fun log(rating: Int) {
            c = c.copy(reviews = c.reviews + Review(today, rating, c.state, event.type))
        }

        when (event) {
            CardEvent.MarkConfused -> { // T2
                c = c.copy(state = MasteryState.Confused, due = today, setByStudent = false)
                reason = Reason.MarkedConfused(
                    on = today,
                    checksPaused = from == MasteryState.Explained || from == MasteryState.Retained,
                )
            }

            CardEvent.Attempt -> { // T3
                if (from == MasteryState.New || from == MasteryState.Confused) {
                    c = c.copy(state = MasteryState.Practicing)
                    reason = Reason.FirstAttempt(today)
                }
            }

            is CardEvent.TeachBack -> {
                if (from in listOf(MasteryState.New, MasteryState.Confused, MasteryState.Practicing)) {
                    if (event.assisted) { // help or sources were open: counts as practice only
                        c = c.copy(state = MasteryState.Practicing)
                        reason = Reason.TeachBackAssisted
                    } else if (event.pass) { // T4
                        c = c.copy(
                            state = MasteryState.Explained,
                            step = 0,
                            checksPassed = 0,
                            due = today.plusDays(STEPS[0].toLong()),
                        )
                        log(3)
                        reason = Reason.Explained(firstCheck = c.due!!)
                    } else { // T5
                        c = c.copy(state = MasteryState.Practicing)
                        reason = Reason.TeachBackNotPassed(stillPracticing = from == MasteryState.Practicing)
                    }
                }
            }

            is CardEvent.Check -> { // T6, T7, T8
                if (from == MasteryState.Explained || from == MasteryState.Retained) {
                    if (event.assisted) {
                        reason = Reason.CheckAssisted
                    } else if (event.pass && passedCheckOn(c, today)) {
                        reason = Reason.CheckSameDay
                    } else if (event.pass) {
                        val passed = c.checksPassed + 1
                        val step = minOf(c.step + 1, STEPS.lastIndex)
                        val due = today.plusDays(STEPS[step].toLong())
                        c = c.copy(checksPassed = passed, step = step, due = due)
                        log(3)
                        if (passed >= CHECKS_FOR_RETAINED) {
                            c = c.copy(state = MasteryState.Retained)
                            reason = if (from == MasteryState.Retained) {
                                Reason.RetainedChecked(on = today, nextCheck = due)
                            } else {
                                Reason.Retained(passed = passed, nextCheck = due)
                            }
                        } else {
                            reason = Reason.ChecksPassed(passed, CHECKS_FOR_RETAINED, due)
                        }
                    } else {
                        c = c.copy(state = MasteryState.Practicing, step = 0, checksPassed = 0, due = today.plusDays(1))
                        log(1)
                        reason = Reason.BackToPractising(event.missed)
                    }
                }
            }

            is CardEvent.Override -> { // T10
                c = c.copy(
                    state = event.to,
                    setByStudent = true,
                    overrides = c.overrides + OverrideEntry(from, event.to, event.why, today),
                )
                reason = Reason.SetByYou(from, event.to)
            }
        }

        val why = reason ?: return Transition(card, null)
        // A state the student earns later replaces the one they set: the "Set by you" mark goes.
        if (event !is CardEvent.Override) c = c.copy(setByStudent = false)
        c = c.copy(history = c.history + HistoryEntry(today, from, c.state, event.type, why))
        return Transition(c, why)
    }

    /** Only checks since the last teach-back belong to the count that a check adds to. */
    private fun passedCheckOn(card: Card, day: LocalDate): Boolean =
        card.reviews.takeLastWhile { it.event != EventType.TeachBack }
            .any { it.event == EventType.Check && it.rating > 1 && it.date == day }

    /** Cards due today, in review order: checks first, then confused (oldest first), then practice. */
    fun queue(cards: List<Card>, today: LocalDate): List<Card> {
        fun rank(s: MasteryState) = when (s) {
            MasteryState.Explained, MasteryState.Retained -> 0
            MasteryState.Confused -> 1
            MasteryState.Practicing -> 2
            MasteryState.New -> 3
        }
        return cards
            .filter { it.due != null && !it.due.isAfter(today) && it.state != MasteryState.New }
            .sortedWith(compareBy<Card> { rank(it.state) }.thenBy { it.due })
    }

    fun isCheckDue(card: Card, today: LocalDate): Boolean =
        (card.state == MasteryState.Explained || card.state == MasteryState.Retained) &&
            card.due != null && !card.due.isAfter(today)

    /** Counts per mastery state for the progress view, every state present. */
    fun stateCounts(cards: List<Card>): Map<MasteryState, Int> =
        MasteryState.entries.associateWith { s -> cards.count { it.state == s } }
}
