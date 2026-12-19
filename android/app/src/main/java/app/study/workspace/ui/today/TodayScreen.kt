package app.study.workspace.ui.today

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.outlined.CloudOff
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import app.study.workspace.ui.StudyListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import app.study.workspace.R
import app.study.workspace.data.StudyRepository
import app.study.workspace.domain.Card
import app.study.workspace.domain.Mastery
import app.study.workspace.domain.MasteryState
import app.study.workspace.ui.MasteryIcon
import app.study.workspace.ui.formatDay
import app.study.workspace.ui.labelRes

private const val SEP = " · "

/** The first screen (PL 6.1-6.2): due cards in review order, then reading, waiting requests and progress. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TodayScreen(
    repo: StudyRepository,
    cards: List<Card>,
    onCard: (String) -> Unit,
    onSettings: () -> Unit,
) {
    val today = repo.today()
    val queue = Mastery.queue(cards, today)
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.nav_today)) },
                actions = {
                    IconButton(onClick = onSettings) {
                        Icon(Icons.Outlined.Settings, contentDescription = stringResource(R.string.settings))
                    }
                },
            )
        },
    ) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(top = padding.calculateTopPadding(), bottom = 24.dp),
        ) {
            item { Lede(queue, cards, today, onStart = { queue.firstOrNull()?.let { onCard(it.id) } }) }

            if (queue.isNotEmpty()) {
                item { SectionHeader(stringResource(R.string.today_due_now)) }
                items(queue, key = { it.id }) { card -> DueItem(repo, card, onClick = { onCard(card.id) }) }
            }

            repo.deviceStates.firstOrNull()?.let { ds ->
                val source = repo.source(ds.sourceId) ?: return@let
                item { SectionHeader(stringResource(R.string.today_continue_reading)) }
                item {
                    val device = stringResource(if (ds.device == "tablet") R.string.device_tablet else R.string.device_phone)
                    StudyListItem(
                        headlineContent = { Text(source.title) },
                        supportingContent = { Text(stringResource(R.string.today_last_read, ds.page, device, formatDay(ds.date))) },
                        leadingContent = { Icon(Icons.Outlined.Description, contentDescription = null) },
                        trailingContent = { Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = null) },
                    )
                }
            }

            if (repo.offlineQueue.isNotEmpty()) {
                item { SectionHeader(stringResource(R.string.today_waiting)) }
                items(repo.offlineQueue, key = { it.id }) { r ->
                    StudyListItem(
                        headlineContent = {
                            Text(stringResource(R.string.today_offline_task, r.page, repo.source(r.sourceId)?.title.orEmpty()))
                        },
                        leadingContent = { Icon(Icons.Outlined.CloudOff, contentDescription = null) },
                    )
                }
            }

            item { SectionHeader(stringResource(R.string.today_progress)) }
            items(repo.courses, key = { it.id }) { course ->
                val mine = cards.filter { it.courseId == course.id }
                if (mine.isEmpty()) return@items
                val done = mine.count { it.state == MasteryState.Explained || it.state == MasteryState.Retained }
                StudyListItem(
                    headlineContent = { Text(course.code) },
                    supportingContent = {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(stringResource(R.string.today_progress_line, done, mine.size))
                            // A plain linear indicator on study screens, never the wavy one (EXECUTION_PLAN section 5).
                            LinearProgressIndicator(progress = { done.toFloat() / mine.size })
                        }
                    },
                )
            }
        }
    }
}

@Composable
private fun Lede(queue: List<Card>, cards: List<Card>, today: java.time.LocalDate, onStart: () -> Unit) {
    Column(Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
        if (queue.isEmpty()) {
            Text(
                stringResource(R.string.today_nothing_due),
                style = MaterialTheme.typography.headlineSmall,
                modifier = Modifier.semantics { heading() },
            )
            // Nothing due: say when the next review is, not how cards are made.
            val next = cards.filter { it.due != null && it.due.isAfter(today) && it.state != MasteryState.New }
                .minOfOrNull { it.due!! }
            Text(
                if (next != null) stringResource(R.string.today_next_review, formatDay(next)) else stringResource(R.string.today_no_reviews),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            return@Column
        }
        Text(
            pluralStringResource(R.plurals.today_cards_to_review, queue.size, queue.size),
            style = MaterialTheme.typography.headlineSmall,
            modifier = Modifier.semantics { heading() },
        )
        val checks = queue.count { it.state == MasteryState.Explained || it.state == MasteryState.Retained }
        val confused = queue.count { it.state == MasteryState.Confused }
        val practise = queue.count { it.state == MasteryState.Practicing }
        val parts = buildList {
            if (checks > 0) add(pluralStringResource(R.plurals.today_checks, checks, checks))
            if (confused > 0) add(stringResource(R.string.today_confused, confused))
            if (practise > 0) add(stringResource(R.string.today_to_practise, practise))
        }
        Text(
            parts.joinToString(SEP),
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Spacer(Modifier.height(16.dp))
        Button(onClick = onStart) {
            Icon(Icons.Outlined.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
            Spacer(Modifier.size(8.dp))
            Text(stringResource(R.string.today_start_review))
        }
    }
}

@Composable
private fun DueItem(repo: StudyRepository, card: Card, onClick: () -> Unit) {
    val action = when (card.state) {
        MasteryState.Explained, MasteryState.Retained -> R.string.action_check_without_help
        MasteryState.Confused -> R.string.action_work_through
        else -> R.string.action_practise
    }
    StudyListItem(
        onClick = onClick,
        headlineContent = { Text(card.text) },
        supportingContent = {
            Text(
                listOf(
                    stringResource(card.state.labelRes()),
                    stringResource(action),
                    repo.course(card.courseId)?.code.orEmpty(),
                ).joinToString(SEP),
            )
        },
        leadingContent = { MasteryIcon(card.state) },
    )
}

@Composable
internal fun SectionHeader(text: String) {
    Text(
        text,
        style = MaterialTheme.typography.titleSmall,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        modifier = Modifier
            .padding(start = 16.dp, end = 16.dp, top = 24.dp, bottom = 8.dp)
            .semantics { heading() },
    )
}
