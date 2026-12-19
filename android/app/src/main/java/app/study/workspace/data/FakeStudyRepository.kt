package app.study.workspace.data

import app.study.workspace.domain.Card
import app.study.workspace.domain.CardEvent
import app.study.workspace.domain.Mastery
import app.study.workspace.domain.Reason
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import java.time.LocalDate

/** In-memory repository over [SampleData]. Its clock is fixed to the sample's "today", 17 Dec 2026. */
class FakeStudyRepository(
    private val clock: StudyClock = StudyClock { SampleData.TODAY },
) : StudyRepository {
    override val courses = SampleData.courses
    override val sources = SampleData.sources
    override val passages = SampleData.passages
    override val glossary = SampleData.glossary
    override val projects = SampleData.projects
    override val deviceStates = SampleData.deviceStates
    override val offlineQueue = SampleData.offlineQueue

    private val _cards = MutableStateFlow(SampleData.cards)
    override val cards: StateFlow<List<Card>> = _cards.asStateFlow()

    override fun apply(cardId: String, event: CardEvent): Reason? {
        var reason: Reason? = null
        _cards.update { list ->
            list.map { card ->
                if (card.id != cardId) return@map card
                val t = Mastery.transition(card, event, clock.today())
                reason = t.reason
                t.card
            }
        }
        return reason
    }

    override fun today(): LocalDate = clock.today()
}
