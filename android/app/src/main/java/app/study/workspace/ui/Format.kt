package app.study.workspace.ui

import androidx.annotation.StringRes
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.res.stringResource
import app.study.workspace.R
import app.study.workspace.domain.MasteryState
import app.study.workspace.domain.Reason
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

/*
 * Text the student reads, in their language. Stored keys (state names, ISO dates) never reach
 * the screen: states by their label, dates as "17 Dec" or "12月17日".
 */

private val DAY_EN = DateTimeFormatter.ofPattern("d MMM", Locale.UK)
private val DAY_ZH = DateTimeFormatter.ofPattern("M月d日", Locale.SIMPLIFIED_CHINESE)

@Composable
fun formatDay(date: LocalDate): String {
    val locale = LocalConfiguration.current.locales[0]
    return date.format(if (locale.language == "zh") DAY_ZH else DAY_EN)
}

@StringRes
fun MasteryState.labelRes(): Int = when (this) {
    MasteryState.New -> R.string.state_new
    MasteryState.Confused -> R.string.state_confused
    MasteryState.Practicing -> R.string.state_practising
    MasteryState.Explained -> R.string.state_explained
    MasteryState.Retained -> R.string.state_retained
}

/** The drawn glyph series (MasteryGlyph.kt). Decorative: the label beside it carries the state for TalkBack. */
@Composable
fun MasteryIcon(state: MasteryState, modifier: Modifier = Modifier) {
    MasteryGlyph(state, modifier)
}

@Composable
fun reasonText(reason: Reason): String = when (reason) {
    is Reason.MarkedConfused -> stringResource(
        if (reason.checksPaused) R.string.reason_marked_confused_paused else R.string.reason_marked_confused,
        formatDay(reason.on),
    )
    is Reason.FirstAttempt -> stringResource(R.string.reason_first_attempt, formatDay(reason.on))
    Reason.TeachBackAssisted -> stringResource(R.string.reason_teachback_assisted)
    is Reason.Explained -> stringResource(R.string.reason_explained, formatDay(reason.firstCheck))
    is Reason.TeachBackNotPassed -> stringResource(
        if (reason.stillPracticing) R.string.reason_not_passed_still else R.string.reason_not_passed_moved,
    )
    Reason.CheckAssisted -> stringResource(R.string.reason_check_assisted)
    is Reason.ChecksPassed -> stringResource(R.string.reason_checks_passed, reason.passed, reason.needed, formatDay(reason.nextCheck))
    is Reason.Retained -> stringResource(R.string.reason_retained, reason.passed, formatDay(reason.nextCheck))
    is Reason.RetainedChecked -> stringResource(R.string.reason_retained_checked, formatDay(reason.on), formatDay(reason.nextCheck))
    // A whole sentence for each case: word order differs, so rows are never joined (MICROCOPY rules).
    is Reason.BackToPractising -> reason.missed
        ?.let { stringResource(R.string.reason_back_to_practising, it) }
        ?: stringResource(R.string.reason_back_to_practising_any)
    is Reason.SetByYou -> stringResource(R.string.reason_set_by_you, stringResource(reason.from.labelRes()), stringResource(reason.to.labelRes()))
}
