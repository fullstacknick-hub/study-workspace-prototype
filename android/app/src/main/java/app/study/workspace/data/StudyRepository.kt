package app.study.workspace.data

import app.study.workspace.domain.Card
import app.study.workspace.domain.CardEvent
import app.study.workspace.domain.Reason
import kotlinx.coroutines.flow.StateFlow
import java.time.LocalDate

/**
 * The app's data, behind one interface. Step 1 (front end in Compose) uses [FakeStudyRepository],
 * which serves the prototype's sample course; step 2 replaces it piece by piece with Room,
 * the import pipeline and the model layer while the app keeps running (EXECUTION_PLAN section 7).
 */
interface StudyRepository {
    val courses: List<Course>
    val sources: List<Source>
    val passages: List<Passage>
    val glossary: List<GlossaryEntry>
    val projects: List<Project>
    val deviceStates: List<DeviceState>
    val offlineQueue: List<QueuedRequest>
    val cards: StateFlow<List<Card>>

    /** The study day: what is due, and the date every event is logged on. */
    fun today(): LocalDate

    /** Applies a study event to a card and returns the reason shown to the student, or null if it did not apply. */
    fun apply(cardId: String, event: CardEvent): Reason?

    fun course(id: String): Course? = courses.firstOrNull { it.id == id }
    fun source(id: String): Source? = sources.firstOrNull { it.id == id }
    fun passage(id: String): Passage? = passages.firstOrNull { it.id == id }
}

/** "Today" comes from here, so demos and tests can fix the date. */
fun interface StudyClock {
    fun today(): LocalDate

    companion object {
        val System = StudyClock { LocalDate.now() }
    }
}
