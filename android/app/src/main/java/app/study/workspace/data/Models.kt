package app.study.workspace.data

import java.time.LocalDate

/*
 * Records from the functional spec's shared data model, in the shapes prototype/js/data.js uses,
 * so the same records can seed the real back end later (EXECUTION_PLAN section 3).
 */

data class Course(val id: String, val name: String, val code: String, val term: String, val language: String)

enum class SourceType { Pdf, Slides, Image, Note }

data class Source(
    val id: String,
    val courseId: String,
    val type: SourceType,
    val title: String,
    val detail: String,
    val pages: Int,
    val language: String,
    val imported: LocalDate,
    val lastOpened: LocalDate,
    /** 0 to 1. */
    val progress: Float,
    val newVersion: Boolean = false,
    /** Text was read from photos and needs checking. */
    val ocrFlag: Boolean = false,
)

/** Anchor = page + paragraph. Every card, hint and citation points back to one. */
data class Anchor(val page: Int, val para: Int)

data class Passage(
    val id: String,
    val sourceId: String,
    val anchor: Anchor,
    val text: String,
    /** The AI translation, or the student's corrected one when [zhEdited]. */
    val zh: String? = null,
    val heading: String? = null,
    val zhEdited: Boolean = false,
    /** The AI original, kept viewable after the student edits the translation. */
    val zhOriginal: String? = null,
    val terms: List<String> = emptyList(),
    val formula: Boolean = false,
    val lowConfidence: String? = null,
)

data class GlossaryEntry(
    val id: String,
    val term: String,
    val translation: String,
    val definition: String,
    val field: String,
    val anchors: List<String>,
    val locked: Boolean,
)

enum class ClaimStatus { Supported, Partly, None }

data class Claim(val text: String, val status: ClaimStatus, val evidence: List<String>)

data class DraftSection(val id: String, val section: String, val claims: List<Claim>)

enum class QuestionStatus { Open, Checking, Resolved }

data class OpenQuestion(
    val id: String,
    val text: String,
    val owner: String,
    val status: QuestionStatus,
    val evidence: List<String> = emptyList(),
)

data class Member(val id: String, val name: String)

data class Project(
    val id: String,
    val courseId: String,
    val name: String,
    val due: LocalDate,
    val members: List<Member>,
    val draft: List<DraftSection>,
    val questions: List<OpenQuestion>,
)

/** Last reading position per device, for "continue on this device". */
data class DeviceState(val device: String, val sourceId: String, val page: Int, val date: LocalDate)

/** A page translation requested offline; it runs when the connection returns. */
data class QueuedRequest(val id: String, val page: Int, val sourceId: String, val made: String)
