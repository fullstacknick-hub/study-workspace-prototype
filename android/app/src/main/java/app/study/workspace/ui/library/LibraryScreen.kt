package app.study.workspace.ui.library

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import app.study.workspace.ui.StudyListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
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
import app.study.workspace.ui.MasteryIcon
import app.study.workspace.ui.labelRes

private const val SEP = " · "

private val SourceType.icon: ImageVector
    get() = when (this) {
        SourceType.Pdf -> Icons.Outlined.Description
        SourceType.Slides -> Icons.Outlined.Slideshow
        SourceType.Image -> Icons.Outlined.PhotoCamera
        SourceType.Note -> Icons.Outlined.EditNote
    }

/** Library: tabs Sources · Cards · Glossary and the Capture action (PL 6.1). */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LibraryScreen(
    repo: StudyRepository,
    cards: List<Card>,
    onCard: (String) -> Unit,
    onSettings: () -> Unit,
) {
    var tab by rememberSaveable { mutableIntStateOf(0) }
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.nav_library)) },
                actions = {
                    IconButton(onClick = {}) {
                        Icon(Icons.Outlined.Search, contentDescription = stringResource(R.string.library_search))
                    }
                    IconButton(onClick = onSettings) {
                        Icon(Icons.Outlined.Settings, contentDescription = stringResource(R.string.settings))
                    }
                },
            )
        },
        floatingActionButton = {
            // Phones: the FAB menu (camera, file, note) follows with import in M1.
            ExtendedFloatingActionButton(
                onClick = {},
                icon = { Icon(Icons.Outlined.Add, contentDescription = null) },
                text = { Text(stringResource(R.string.capture)) },
            )
        },
    ) { padding ->
        Column(Modifier.padding(top = padding.calculateTopPadding()).fillMaxSize()) {
            val tabs = listOf(R.string.library_sources, R.string.library_cards, R.string.library_glossary)
            PrimaryTabRow(selectedTabIndex = tab) {
                tabs.forEachIndexed { i, label ->
                    Tab(selected = tab == i, onClick = { tab = i }, text = { Text(stringResource(label)) })
                }
            }
            LazyColumn(Modifier.fillMaxWidth()) {
                when (tab) {
                    0 -> items(repo.sources, key = { it.id }) { s ->
                        StudyListItem(
                            headlineContent = { Text(s.title) },
                            supportingContent = {
                                val parts = buildList {
                                    add(repo.course(s.courseId)?.code.orEmpty())
                                    add(pluralStringResource(R.plurals.pages, s.pages, s.pages))
                                    if (s.newVersion) add(stringResource(R.string.source_new_version))
                                }
                                Column {
                                    Text(parts.joinToString(SEP))
                                    if (s.ocrFlag) CautionLine(stringResource(R.string.caution_image))
                                }
                            },
                            leadingContent = { Icon(s.type.icon, contentDescription = null) },
                        )
                    }
                    1 -> items(cards, key = { it.id }) { c ->
                        StudyListItem(
                            onClick = { onCard(c.id) },
                            headlineContent = { Text(c.text) },
                            supportingContent = {
                                val parts = buildList {
                                    add(stringResource(c.state.labelRes()))
                                    add(repo.course(c.courseId)?.code.orEmpty())
                                    if (c.origin == Origin.Ai) {
                                        add(stringResource(if (c.edited) R.string.origin_ai_proposed_edited else R.string.origin_ai_proposed))
                                    }
                                }
                                Text(parts.joinToString(SEP))
                            },
                            leadingContent = { MasteryIcon(c.state) },
                        )
                    }
                    else -> items(repo.glossary, key = { it.id }) { g ->
                        StudyListItem(
                            headlineContent = { Text("${g.term} · ${g.translation}") },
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
        }
    }
}

@Composable
private fun CautionLine(text: String) {
    androidx.compose.foundation.layout.Row(
        verticalAlignment = androidx.compose.ui.Alignment.CenterVertically,
        modifier = Modifier.padding(top = 4.dp),
    ) {
        Icon(Icons.Outlined.Warning, contentDescription = null, modifier = Modifier.padding(end = 4.dp).size(16.dp))
        Text(text, style = MaterialTheme.typography.bodySmall)
    }
}
