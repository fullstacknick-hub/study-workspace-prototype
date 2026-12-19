package app.study.workspace.ui.card

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material3.AssistChip
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import app.study.workspace.ui.StudyListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import app.study.workspace.R
import app.study.workspace.data.StudyRepository
import app.study.workspace.domain.CardEvent
import app.study.workspace.domain.MasteryState
import app.study.workspace.domain.Reason
import app.study.workspace.ui.MasteryIcon
import app.study.workspace.ui.formatDay
import app.study.workspace.ui.labelRes
import app.study.workspace.ui.reasonText
import app.study.workspace.ui.today.SectionHeader

/**
 * Card: state and the reason for it, sources, history, "I don't get this" and the logged
 * override (T2, T10). The help ladder, practice, teach-back and check screens come next.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CardScreen(
    repo: StudyRepository,
    cardId: String,
    onBack: () -> Unit,
    onEvent: (CardEvent) -> Reason?,
) {
    val cards by repo.cards.collectAsState()
    val card = cards.firstOrNull { it.id == cardId } ?: return
    val snackbar = remember { SnackbarHostState() }
    var lastReason by remember { mutableStateOf<Reason?>(null) }
    val reasonMessage = lastReason?.let { reasonText(it) }
    LaunchedEffect(reasonMessage) {
        if (reasonMessage != null) snackbar.showSnackbar(reasonMessage)
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(repo.course(card.courseId)?.code.orEmpty()) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = stringResource(R.string.back))
                    }
                },
            )
        },
        snackbarHost = { SnackbarHost(snackbar) },
    ) { padding ->
        LazyColumn(
            Modifier.fillMaxSize(),
            contentPadding = PaddingValues(top = padding.calculateTopPadding(), bottom = 24.dp),
        ) {
            item {
                Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        MasteryIcon(card.state, Modifier.size(20.dp))
                        Text(stringResource(card.state.labelRes()), style = MaterialTheme.typography.labelLarge)
                        if (card.setByStudent) {
                            Text("· " + stringResource(R.string.flag_set_by_you), style = MaterialTheme.typography.labelLarge)
                        }
                        card.due?.let {
                            Text(
                                "· " + stringResource(R.string.card_next_due, formatDay(it)),
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                    Text(card.text, style = MaterialTheme.typography.titleLarge, modifier = Modifier.semantics { heading() })
                    card.note?.let { Text(it, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant) }
                    card.history.lastOrNull()?.let {
                        Text(stringResource(R.string.card_why), style = MaterialTheme.typography.titleSmall)
                        Text(reasonText(it.reason), style = MaterialTheme.typography.bodyMedium)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = { lastReason = onEvent(CardEvent.MarkConfused) }) {
                            Text(stringResource(R.string.card_i_dont_get_this))
                        }
                        ChangeState(current = card.state, onPick = { lastReason = onEvent(CardEvent.Override(it)) })
                    }
                    Text(
                        stringResource(R.string.card_m0_note),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }

            if (card.anchors.isNotEmpty()) {
                item { SectionHeader(stringResource(R.string.card_sources)) }
                // Every paragraph's sources also appear as a 48 dp list (EV item 8).
                items(card.anchors.withIndex().toList(), key = { it.value }) { (i, id) ->
                    val p = repo.passage(id) ?: return@items
                    val title = repo.source(p.sourceId)?.title.orEmpty()
                    StudyListItem(
                        leadingContent = { AssistChip(onClick = {}, label = { Text("${i + 1}") }) },
                        headlineContent = { Text(stringResource(R.string.card_source_item, title, p.anchor.page)) },
                        supportingContent = { Text(p.text, maxLines = 2) },
                        trailingContent = { Icon(Icons.Outlined.Description, contentDescription = null) },
                    )
                }
            }

            if (card.history.isNotEmpty()) {
                item { SectionHeader(stringResource(R.string.card_history)) }
                items(card.history.asReversed()) { h ->
                    StudyListItem(
                        overlineContent = { Text(formatDay(h.date)) },
                        headlineContent = { Text(reasonText(h.reason)) },
                        leadingContent = { MasteryIcon(h.to) },
                    )
                }
            }
        }
    }
}

@Composable
private fun ChangeState(current: MasteryState, onPick: (MasteryState) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        OutlinedButton(onClick = { open = true }) { Text(stringResource(R.string.card_change_state)) }
        DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
            MasteryState.entries.filter { it != current }.forEach { s ->
                DropdownMenuItem(
                    text = { Text(stringResource(s.labelRes())) },
                    leadingIcon = { MasteryIcon(s) },
                    onClick = { open = false; onPick(s) },
                )
            }
        }
    }
}
