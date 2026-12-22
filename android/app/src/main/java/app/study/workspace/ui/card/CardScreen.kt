package app.study.workspace.ui.card

import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Event
import androidx.compose.material.icons.outlined.ExpandLess
import androidx.compose.material.icons.outlined.ExpandMore
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.study.workspace.R
import app.study.workspace.data.Passage
import app.study.workspace.data.StudyRepository
import app.study.workspace.domain.Card
import app.study.workspace.domain.CardEvent
import app.study.workspace.domain.MasteryState
import app.study.workspace.domain.Reason
import app.study.workspace.ui.IconLabel
import app.study.workspace.ui.MasteryIcon
import app.study.workspace.ui.Notifier
import app.study.workspace.ui.ReadableWidth
import app.study.workspace.ui.SectionHeader
import app.study.workspace.ui.SourceNumber
import app.study.workspace.ui.StudyListItem
import app.study.workspace.ui.StudyTopBar
import app.study.workspace.ui.formatDay
import app.study.workspace.ui.labelRes
import app.study.workspace.ui.reasonText
import app.study.workspace.ui.screenInsets

/** One state change to announce. Compared by identity, so the same reason twice is two notices. */
private class Notice(val reason: Reason)

/** The card on its own screen, where the window holds one pane. */
@Composable
fun CardScreen(
    repo: StudyRepository,
    card: Card,
    notifier: Notifier,
    onBack: () -> Unit,
    onEvent: (CardEvent) -> Reason?,
) {
    val listState = rememberLazyListState()
    Scaffold(
        topBar = {
            StudyTopBar(
                title = repo.course(card.courseId)?.code.orEmpty(),
                scrolled = listState.canScrollBackward,
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = stringResource(R.string.back))
                    }
                },
            )
        },
        snackbarHost = { SnackbarHost(notifier.host) },
    ) { padding ->
        Box(Modifier.screenInsets(padding)) {
            CardDetail(
                repo, card, notifier, onEvent,
                listState = listState,
                bottomPadding = padding.calculateBottomPadding() + 24.dp,
            )
        }
    }
}

/**
 * Card: state and the reason for it, sources, history, "I don't get this" and the logged
 * override (T2, T10). The help ladder, practice, teach-back and check screens come next.
 * [showCourse]: name the course here, when no top bar does (the detail pane).
 */
@Composable
fun CardDetail(
    repo: StudyRepository,
    card: Card,
    notifier: Notifier,
    onEvent: (CardEvent) -> Reason?,
    showCourse: Boolean = false,
    listState: LazyListState? = null,
    bottomPadding: Dp = 24.dp,
) = key(card.id) { // another card in the pane starts at its own top, with its passages closed
    var notice by remember { mutableStateOf<Notice?>(null) }
    val send: (CardEvent) -> Unit = { event -> onEvent(event)?.let { notice = Notice(it) } }
    notice?.let { n ->
        val message = reasonText(n.reason)
        LaunchedEffect(n) { notifier.show(message, SnackbarDuration.Long) }
    }

    LazyColumn(
        state = listState ?: rememberLazyListState(),
        modifier = Modifier.widthIn(max = ReadableWidth).fillMaxHeight(),
        contentPadding = PaddingValues(top = if (showCourse) 16.dp else 8.dp, bottom = bottomPadding),
    ) {
        item { Head(repo, card, showCourse, send) }

        if (card.anchors.isNotEmpty()) {
            item { SectionHeader(stringResource(R.string.card_sources)) }
            // Every paragraph's sources also appear as a 48 dp list (EV item 8).
            items(card.anchors.withIndex().toList(), key = { it.value }) { (i, id) ->
                val p = repo.passage(id) ?: return@items
                SourceRow(i + 1, repo.source(p.sourceId)?.title.orEmpty(), p)
            }
        }

        if (card.history.isNotEmpty()) {
            item { SectionHeader(stringResource(R.string.card_history)) }
            items(card.history.asReversed()) { h ->
                StudyListItem(
                    headlineContent = { Text(formatDay(h.date)) },
                    supportingContent = { Text(reasonText(h.reason)) },
                    leadingContent = { MasteryIcon(h.to) },
                )
            }
        }
    }
}

@Composable
private fun Head(repo: StudyRepository, card: Card, showCourse: Boolean, send: (CardEvent) -> Unit) {
    Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (showCourse) {
            Text(
                repo.course(card.courseId)?.code.orEmpty(),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        Text(card.text, style = MaterialTheme.typography.headlineSmall, modifier = Modifier.semantics { heading() })
        // Wraps as whole items, so nothing is squeezed on small phones or at large font sizes.
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(16.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                MasteryIcon(card.state, Modifier.size(20.dp))
                Text(stringResource(card.state.labelRes()), style = MaterialTheme.typography.labelLarge)
            }
            if (card.setByStudent) IconLabel(Icons.Outlined.Edit, stringResource(R.string.flag_set_by_you))
            card.due?.let { IconLabel(Icons.Outlined.Event, stringResource(R.string.card_next_due, formatDay(it))) }
        }
        card.note?.let { Text(it, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant) }
        card.history.lastOrNull()?.let {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(stringResource(R.string.card_why), style = MaterialTheme.typography.titleSmall)
                Text(reasonText(it.reason), style = MaterialTheme.typography.bodyMedium)
            }
        }
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            OutlinedButton(onClick = { send(CardEvent.MarkConfused) }, modifier = Modifier.heightIn(min = 48.dp)) {
                Text(stringResource(R.string.card_i_dont_get_this))
            }
            ChangeState(current = card.state, onPick = { send(CardEvent.Override(it)) })
        }
        Text(
            stringResource(R.string.card_m0_note),
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

/** A cited passage: two lines, and the whole of it on tap. Opening it in place in the source comes with the reader. */
@Composable
private fun SourceRow(number: Int, title: String, passage: Passage) {
    var open by rememberSaveable { mutableStateOf(false) }
    StudyListItem(
        onClick = { open = !open },
        leadingContent = { SourceNumber(number) },
        headlineContent = { Text(stringResource(R.string.card_source_item, title, passage.anchor.page)) },
        supportingContent = {
            Text(
                passage.text,
                maxLines = if (open) Int.MAX_VALUE else 2,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.animateContentSize(),
            )
        },
        trailingContent = {
            Icon(
                if (open) Icons.Outlined.ExpandLess else Icons.Outlined.ExpandMore,
                contentDescription = stringResource(if (open) R.string.passage_collapse else R.string.passage_expand),
            )
        },
    )
}

@Composable
private fun ChangeState(current: MasteryState, onPick: (MasteryState) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        OutlinedButton(onClick = { open = true }, modifier = Modifier.heightIn(min = 48.dp)) {
            Text(stringResource(R.string.card_change_state))
        }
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
