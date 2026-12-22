package app.study.workspace.ui.projects

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Group
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import app.study.workspace.R
import app.study.workspace.data.ClaimStatus
import app.study.workspace.data.QuestionStatus
import app.study.workspace.data.StudyRepository
import app.study.workspace.ui.Notifier
import app.study.workspace.ui.ReadableWidth
import app.study.workspace.ui.metaLine
import app.study.workspace.ui.StudyListItem
import app.study.workspace.ui.StudyTopBar
import app.study.workspace.ui.formatDay
import app.study.workspace.ui.screenInsets

/** Projects: the list. Draft · Board · Members follow with M3 (EXECUTION_PLAN section 8). */
@Composable
fun ProjectsScreen(repo: StudyRepository, notifier: Notifier, onSettings: () -> Unit) {
    val listState = rememberLazyListState()
    val projectSoon = stringResource(R.string.soon_project)
    Scaffold(
        topBar = {
            StudyTopBar(
                title = stringResource(R.string.nav_projects),
                scrolled = listState.canScrollBackward,
                actions = {
                    IconButton(onClick = onSettings) {
                        Icon(Icons.Outlined.Settings, contentDescription = stringResource(R.string.settings))
                    }
                },
            )
        },
        snackbarHost = { SnackbarHost(notifier.host) },
    ) { padding ->
        LazyColumn(
            state = listState,
            modifier = Modifier.screenInsets(padding).widthIn(max = ReadableWidth).fillMaxHeight(),
            contentPadding = PaddingValues(bottom = padding.calculateBottomPadding() + 24.dp),
        ) {
            items(repo.projects, key = { it.id }) { p ->
                val open = p.questions.count { it.status != QuestionStatus.Resolved }
                val unsupported = p.draft.sumOf { s -> s.claims.count { it.status == ClaimStatus.None } }
                StudyListItem(
                    onClick = { notifier.show(projectSoon) },
                    headlineContent = { Text(p.name) },
                    supportingContent = {
                        Text(
                            metaLine(
                                buildList {
                                    add(repo.course(p.courseId)?.code.orEmpty())
                                    add(stringResource(R.string.project_due, formatDay(p.due)))
                                    add(pluralStringResource(R.plurals.project_members, p.members.size, p.members.size))
                                    if (open > 0) add(pluralStringResource(R.plurals.project_open_questions, open, open))
                                    if (unsupported > 0) add(pluralStringResource(R.plurals.project_unsupported, unsupported, unsupported))
                                },
                            ),
                        )
                    },
                    leadingContent = { Icon(Icons.Outlined.Group, contentDescription = null) },
                )
            }
        }
    }
}
