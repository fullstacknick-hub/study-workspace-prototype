package app.study.workspace.domain

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.LocalDate

/** The rules of prototype/js/domain.js, case by case (report 04, section 7). */
class MasteryTest {
    private val today = LocalDate.of(2026, 12, 17)

    private fun card(state: MasteryState, checksPassed: Int = 0, step: Int = 0, setByStudent: Boolean = false) = Card(
        id = "c", courseId = "econ", type = CardType.Concept, text = "t", anchors = emptyList(),
        state = state, origin = Origin.Student, due = today, checksPassed = checksPassed, step = step,
        setByStudent = setByStudent,
    )

    @Test fun `T2 marks any card confused and pauses checks of an explained card`() {
        val t = Mastery.transition(card(MasteryState.Explained), CardEvent.MarkConfused, today)
        assertEquals(MasteryState.Confused, t.card.state)
        assertEquals(today, t.card.due)
        assertEquals(Reason.MarkedConfused(today, checksPaused = true), t.reason)

        val fromNew = Mastery.transition(card(MasteryState.New), CardEvent.MarkConfused, today)
        assertEquals(Reason.MarkedConfused(today, checksPaused = false), fromNew.reason)
    }

    @Test fun `T3 first attempt moves new and confused cards to practising only`() {
        for (s in listOf(MasteryState.New, MasteryState.Confused)) {
            val t = Mastery.transition(card(s), CardEvent.Attempt, today)
            assertEquals(MasteryState.Practicing, t.card.state)
            assertEquals(Reason.FirstAttempt(today), t.reason)
        }
        // Help never lowers a state, and an attempt on a practising card changes nothing.
        for (s in listOf(MasteryState.Practicing, MasteryState.Explained, MasteryState.Retained)) {
            val c = card(s)
            val t = Mastery.transition(c, CardEvent.Attempt, today)
            assertSame(c, t.card)
            assertNull(t.reason)
        }
    }

    @Test fun `T4 unaided teach-back pass explains the card and schedules the first check in 2 days`() {
        val t = Mastery.transition(card(MasteryState.Practicing, checksPassed = 1, step = 2), CardEvent.TeachBack(pass = true), today)
        assertEquals(MasteryState.Explained, t.card.state)
        assertEquals(0, t.card.checksPassed)
        assertEquals(0, t.card.step)
        assertEquals(today.plusDays(2), t.card.due)
        assertEquals(Reason.Explained(today.plusDays(2)), t.reason)
        assertEquals(listOf(Review(today, 3, MasteryState.Explained, EventType.TeachBack)), t.card.reviews)
    }

    @Test fun `assisted teach-back counts as practice, never as a pass`() {
        val t = Mastery.transition(card(MasteryState.Confused), CardEvent.TeachBack(pass = true, assisted = true), today)
        assertEquals(MasteryState.Practicing, t.card.state)
        assertEquals(Reason.TeachBackAssisted, t.reason)
        assertTrue(t.card.reviews.isEmpty())
    }

    @Test fun `T5 teach-back fail leaves or moves the card to practising`() {
        val still = Mastery.transition(card(MasteryState.Practicing), CardEvent.TeachBack(pass = false), today)
        assertEquals(Reason.TeachBackNotPassed(stillPracticing = true), still.reason)
        val moved = Mastery.transition(card(MasteryState.New), CardEvent.TeachBack(pass = false), today)
        assertEquals(MasteryState.Practicing, moved.card.state)
        assertEquals(Reason.TeachBackNotPassed(stillPracticing = false), moved.reason)
    }

    @Test fun `teach-back does not apply to explained or retained cards`() {
        val c = card(MasteryState.Explained)
        assertNull(Mastery.transition(c, CardEvent.TeachBack(pass = true), today).reason)
    }

    @Test fun `T6 retained only after two unaided checks, with expanding intervals`() {
        val first = Mastery.transition(card(MasteryState.Explained), CardEvent.Check(pass = true), today)
        assertEquals(MasteryState.Explained, first.card.state)
        assertEquals(1, first.card.checksPassed)
        assertEquals(today.plusDays(6), first.card.due)
        assertEquals(Reason.ChecksPassed(1, 2, today.plusDays(6)), first.reason)

        val later = today.plusDays(6)
        val second = Mastery.transition(first.card, CardEvent.Check(pass = true), later)
        assertEquals(MasteryState.Retained, second.card.state)
        assertEquals(later.plusDays(14), second.card.due)
        assertEquals(Reason.Retained(2, later.plusDays(14)), second.reason)
    }

    @Test fun `two checks on one day count as one, and the card says so`() {
        val first = Mastery.transition(card(MasteryState.Explained), CardEvent.Check(pass = true), today).card
        val again = Mastery.transition(first, CardEvent.Check(pass = true), today)
        assertEquals(Reason.CheckSameDay, again.reason)
        assertEquals(listOf(MasteryState.Explained, 1, first.due, first.reviews), with(again.card) { listOf(state, checksPassed, due, reviews) })
        // A new teach-back starts a new count, so its first check counts, also on the same day.
        val taught = first.copy(reviews = first.reviews + Review(today, 3, MasteryState.Explained, EventType.TeachBack), checksPassed = 0)
        assertEquals(1, Mastery.transition(taught, CardEvent.Check(pass = true), today).card.checksPassed)
    }

    @Test fun `T7 a retained card stays retained and the interval stops growing at 60 days`() {
        val t = Mastery.transition(card(MasteryState.Retained, checksPassed = 5, step = 4), CardEvent.Check(pass = true), today)
        assertEquals(MasteryState.Retained, t.card.state)
        assertEquals(4, t.card.step)
        assertEquals(today.plusDays(60), t.card.due)
        assertEquals(Reason.RetainedChecked(today, today.plusDays(60)), t.reason)
    }

    @Test fun `T8 failed check goes back to practising, due tomorrow, rated 1`() {
        val t = Mastery.transition(card(MasteryState.Retained, checksPassed = 3, step = 3), CardEvent.Check(pass = false, missed = "the midpoint"), today)
        assertEquals(MasteryState.Practicing, t.card.state)
        assertEquals(0, t.card.step)
        assertEquals(0, t.card.checksPassed)
        assertEquals(today.plusDays(1), t.card.due)
        assertEquals(Reason.BackToPractising("the midpoint"), t.reason)
        assertEquals(1, t.card.reviews.single().rating)
    }

    @Test fun `an assisted check is logged but does not count`() {
        val c = card(MasteryState.Explained)
        val t = Mastery.transition(c, CardEvent.Check(pass = true, assisted = true), today)
        assertEquals(Reason.CheckAssisted, t.reason)
        assertEquals(MasteryState.Explained, t.card.state)
        assertEquals(0, t.card.checksPassed)
        assertEquals(c.due, t.card.due)
        assertEquals(1, t.card.history.size)
    }

    @Test fun `T10 override sets the state, flags it and logs it, a later earned state clears the flag`() {
        val t = Mastery.transition(card(MasteryState.Practicing), CardEvent.Override(MasteryState.Explained, "I know this"), today)
        assertEquals(MasteryState.Explained, t.card.state)
        assertTrue(t.card.setByStudent)
        assertEquals(OverrideEntry(MasteryState.Practicing, MasteryState.Explained, "I know this", today), t.card.overrides.single())
        assertEquals(Reason.SetByYou(MasteryState.Practicing, MasteryState.Explained), t.reason)

        val earned = Mastery.transition(t.card, CardEvent.Check(pass = true), today)
        assertFalse(earned.card.setByStudent)
    }

    @Test fun `every applied event is in the history with its reason`() {
        val t = Mastery.transition(card(MasteryState.New), CardEvent.Attempt, today)
        val h = t.card.history.single()
        assertEquals(HistoryEntry(today, MasteryState.New, MasteryState.Practicing, EventType.Attempt, Reason.FirstAttempt(today)), h)
    }

    @Test fun `queue puts checks first, then confused oldest first, then practice, and skips new and future cards`() {
        fun c(id: String, s: MasteryState, due: LocalDate?) = card(s).copy(id = id, due = due)
        val cards = listOf(
            c("prac", MasteryState.Practicing, today),
            c("conf-new", MasteryState.Confused, today),
            c("new", MasteryState.New, today),
            c("check", MasteryState.Explained, today),
            c("conf-old", MasteryState.Confused, today.minusDays(3)),
            c("future", MasteryState.Retained, today.plusDays(1)),
            c("none", MasteryState.Practicing, null),
        )
        assertEquals(listOf("check", "conf-old", "conf-new", "prac"), Mastery.queue(cards, today).map { it.id })
    }

    @Test fun `state counts include every state`() {
        val counts = Mastery.stateCounts(listOf(card(MasteryState.New), card(MasteryState.New), card(MasteryState.Retained)))
        assertEquals(mapOf(MasteryState.New to 2, MasteryState.Confused to 0, MasteryState.Practicing to 0, MasteryState.Explained to 0, MasteryState.Retained to 1), counts)
    }
}
