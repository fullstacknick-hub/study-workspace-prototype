package app.study.workspace.domain

import app.study.workspace.data.FakeStudyRepository
import app.study.workspace.data.SampleData
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class HelpTest {
    @Test fun `hint and pointer are free, one step and full explanation need a written attempt`() {
        assertEquals(LevelState.Next, HelpLadder.levelState(opened = 0, level = 0, hasAttempt = false))
        assertEquals(LevelState.Next, HelpLadder.levelState(opened = 1, level = 1, hasAttempt = false))
        assertEquals(LevelState.NeedsAttempt, HelpLadder.levelState(opened = 2, level = 2, hasAttempt = false))
        assertEquals(LevelState.Next, HelpLadder.levelState(opened = 2, level = 2, hasAttempt = true))
        assertEquals(LevelState.Open, HelpLadder.levelState(opened = 3, level = 0, hasAttempt = true))
        assertEquals(LevelState.Later, HelpLadder.levelState(opened = 1, level = 3, hasAttempt = true))
    }

    @Test fun `teach-back passes only with every essential point and no contradiction`() {
        val kp = KeyPoint("a", "p1")
        val optional = KeyPoint("b", "p2", essential = false)
        assertTrue(TeachBack.passes(TeachBackResult(listOf(kp), listOf(optional), emptyList())))
        assertFalse(TeachBack.passes(TeachBackResult(emptyList(), listOf(kp), emptyList())))
        assertFalse(TeachBack.passes(TeachBackResult(listOf(kp), emptyList(), listOf("says slope is elasticity"))))
    }

    @Test fun `midpoint elasticity of the concert ticket example matches the chapter and the prototype`() {
        val r = Calculations.midpointElasticity(40.0, 60.0, 1200.0, 900.0)
        assertEquals(-0.714, r.e, 0.0)
        assertEquals(0.714, r.abs, 0.0)
        assertEquals(ElasticityKind.Inelastic, r.kind)
        assertEquals("20 ÷ 50 = 0.4 (40%)", r.steps[2].second)
        assertEquals("−300 ÷ 1050 = −0.2857 (−28.6%)", r.steps[5].second)
        assertEquals("−0.2857 ÷ 0.4 = −0.714", r.steps[6].second)
    }

    @Test fun `the sample data gives the prototype's Today queue`() {
        val repo = FakeStudyRepository()
        val queue = Mastery.queue(repo.cards.value, SampleData.TODAY).map { it.id }
        assertEquals(listOf("c2", "c1", "c3", "c6"), queue)
    }

    @Test fun `the fake repository applies events and keeps the reason`() {
        val repo = FakeStudyRepository()
        val reason = repo.apply("c4", CardEvent.Attempt)
        assertEquals(Reason.FirstAttempt(SampleData.TODAY), reason)
        assertEquals(MasteryState.Practicing, repo.cards.value.first { it.id == "c4" }.state)
    }
}
