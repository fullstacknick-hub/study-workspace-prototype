package app.study.workspace.ui.library

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyGridState
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.grid.rememberLazyGridState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.EditNote
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.PhotoCamera
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.Slideshow
import androidx.compose.material.icons.outlined.Warning
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.layout.PaneScaffoldDirective
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import app.study.workspace.R
import app.study.workspace.data.SourceType
import app.study.workspace.data.StudyRepository
import app.study.workspace.domain.Card
import app.study.workspace.domain.Origin
import app.study.workspace.ui.CardPanes
import app.study.workspace.ui.FabClearance
import app.study.workspace.ui.IconLabel
import app.study.workspace.ui.MasteryIcon
import app.study.workspace.ui.Notifier
import app.study.workspace.ui.ReadableWidth
import app.study.workspace.ui.metaLine
import app.study.workspace.ui.StudyListItem
import app.study.workspace.ui.StudyTopBar
import app.study.workspace.ui.isTwoPane
import app.study.workspace.ui.labelRes
import app.study.workspace.ui.screenInsets

/** One column on phones; two or three where each still holds a readable row. */
private val Columns = GridCells.Adaptive(minSize = 340.dp)

private val SourceType.icon: ImageVector
    get() = when (this) {
        SourceType.Pdf -> Icons.Outlined.Description
        SourceType.Slides -> Icons.Outlined.Slideshow
        SourceType.Image -> Icons.Outlined.PhotoCamera
        SourceType.Note -> Icons.Outlined.EditNote
    }

/**
 * Library: tabs Sources · Cards · Glossary and the Capture action (PL 6.1). On wide windows the
 * cards show beside the selected card, and sources and terms fill columns.
 */
@Composable
fun LibraryScreen(
    repo: StudyRepository,
    cards: List<Card>,
    openCard: Card?,
    directive: PaneScaffoldDirective,
    notifier: Notifier,
    showCapture: Boolean,
    onCard: (String) -> Unit,
    onCloseCard: () -> Unit,
    onSettings: () -> Unit,
    detail: @Composable (Card?) -> Unit,
) {
    var tab by rememberSaveable { mutableIntStateOf(0) }
    // One state per tab: a shared one would carry the scroll position from tab to tab.
    val sourcesState = rememberLazyGridState()
    val cardsState = rememberLazyListState()
    val glossaryState = rememberLazyGridState()
    val searchSoon = stringResource(R.string.soon_search)
    val captureSoon = stringResource(R.string.soon_capture)
    // Floating, it would cover the detail pane of a wide, short window (a phone in landscape).
    val captureFloats = showCapture && !directive.isTwoPane
    Scaffold(
        topBar = {
            StudyTopBar(
                title = stringResource(R.string.nav_library),
                actions = {
                    if (showCapture && !captureFloats) {
                        IconButton(onClick = { notifier.show(captureSoon) }) {
                            Icon(Icons.Outlined.Add, contentDescription = stringResource(R.string.capture))
                        }
                    }
                    IconButton(onClick = { notifier.show(searchSoon) }) {
                        Icon(Icons.Outlined.Search, contentDescription = stringResource(R.string.library_search))
                    }
                    IconButton(onClick = onSettings) {
                        Icon(Icons.Outlined.Settings, contentDescription = stringResource(R.string.settings))
                    }
                },
            )
        },
        snackbarHost = { SnackbarHost(notifier.host) },
        floatingActionButton = {
            // Phones: the FAB menu (camera, file, note) follows with import in M1.
            if (captureFloats) {
                ExtendedFloatingActionButton(
                    onClick = { notifier.show(captureSoon) },
                    // The button hides its text from TalkBack, so the icon carries the name.
                    icon = { Icon(Icons.Outlined.Add, contentDescription = stringResource(R.string.capture)) },
                    text = { Text(stringResource(R.string.capture)) },
                )
            }
        },
    ) { padding ->
        Column(Modifier.screenInsets(padding).fillMaxSize()) {
            val tabs = listOf(R.string.library_sources, R.string.library_cards, R.string.library_glossary)
            PrimaryTabRow(selectedTabIndex = tab) {
                tabs.forEachIndexed { i, label ->
                    Tab(
                        selected = tab == i,
                        onClick = {
                            if (tab != i) onCloseCard()
                            tab = i
                        },
                        unselectedContentColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        text = { Text(stringResource(label)) },
                    )
                }
            }
            val contentPadding = PaddingValues(
                top = 8.dp,
                bottom = padding.calculateBottomPadding() + if (captureFloats) FabClearance else 24.dp,
            )
            when (tab) {
                0 -> Sources(repo, sourcesState, contentPadding, notifier)
                1 -> {
                    val beside = if (directive.isTwoPane) openCard ?: cards.firstOrNull() else null
                    val list = @Composable {
                        LazyColumn(
                            state = cardsState,
                            modifier = Modifier.widthIn(max = ReadableWidth).fillMaxHeight(),
                            contentPadding = contentPadding,
                        ) {
                            items(cards, key = { it.id }) { c ->
                                CardRow(
                                    repo, c,
                                    selected = if (directive.isTwoPane) c.id == beside?.id else null,
                                    onClick = { onCard(c.id) },
                                )
                            }
                        }
                    }
                    if (directive.isTwoPane) CardPanes(directive, list = list, detail = { detail(beside) }) else list()
                }
                else -> Glossary(repo, glossaryState, contentPadding)
            }
        }
    }
}

@Composable
private fun Sources(repo: StudyRepository, state: LazyGridState, contentPadding: PaddingValues, notifier: Notifier) {
    val readerSoon = stringResource(R.string.soon_reader)
    LazyVerticalGrid(Columns, state = state, contentPadding = contentPadding) {
        items(repo.sources, key = { it.id }) { s ->
            StudyListItem(
                onClick = { notifier.show(readerSoon) },
                headlineContent = { Text(s.title) },
                supportingContent = {
                    val parts = buildList {
                        add(repo.course(s.courseId)?.code.orEmpty())
                        add(pluralStringResource(R.plurals.pages, s.pages, s.pages))
                        if (s.newVersion) add(stringResource(R.string.source_new_version))
                    }
                    Column {
                        Text(metaLine(parts))
                        if (s.ocrFlag) {
                            IconLabel(Icons.Outlined.Warning, stringResource(R.string.caution_image), Modifier.padding(top = 4.dp))
                        }
                    }
                },
                leadingContent = { Icon(s.type.icon, contentDescription = null) },
            )
        }
    }
}

@Composable
private fun Glossary(repo: StudyRepository, state: LazyGridState, contentPadding: PaddingValues) {
    LazyVerticalGrid(Columns, state = state, contentPadding = contentPadding) {
        items(repo.glossary, key = { it.id }) { g ->
            StudyListItem(
                headlineContent = { Text(metaLine(listOf(g.term, g.translation))) },
                supportingContent = { Text(g.definition) },
                trailingContent = {
                    if (g.locked) {
                        Icon(Icons.Outlined.Lock, contentDescription = stringResource(R.string.glossary_locked))
                    }
                },
            )
        }
    }
}

@Composable
private fun CardRow(repo: StudyRepository, card: Card, selected: Boolean?, onClick: () -> Unit) {
    StudyListItem(
        onClick = onClick,
        selected = selected,
        headlineContent = { Text(card.text) },
        supportingContent = {
            val parts = buildList {
                add(stringResource(card.state.labelRes()))
                add(repo.course(card.courseId)?.code.orEmpty())
                if (card.origin == Origin.Ai) {
                    add(stringResource(if (card.edited) R.string.origin_ai_proposed_edited else R.string.origin_ai_proposed))
                }
            }
            Text(metaLine(parts))
        },
        leadingContent = { MasteryIcon(card.state) },
    )
}
