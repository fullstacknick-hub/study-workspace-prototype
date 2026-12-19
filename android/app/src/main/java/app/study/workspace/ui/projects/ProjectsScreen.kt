package app.study.workspace.ui.projects

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Group
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import app.study.workspace.ui.StudyListItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import app.study.workspace.R
import app.study.workspace.data.ClaimStatus
import app.study.workspace.data.QuestionStatus
import app.study.workspace.data.StudyRepository
import app.study.workspace.ui.formatDay

private const val SEP = " · "

/** Projects: the list. Draft · Board · Members follow with M3 (EXECUTION_PLAN section 8). */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProjectsScreen(repo: StudyRepository, onSettings: () -> Unit) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.nav_projects)) },
                actions = {
                    IconButton(onClick = onSettings) {
                        Icon(Icons.Outlined.Settings, contentDescription = stringResource(R.string.settings))
                    }
                },
            )
        },
    ) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(top = padding.calculateTopPadding())) {
            items(repo.projects, key = { it.id }) { p ->
                val open = p.questions.count { it.status != QuestionStatus.Resolved }
                val unsupported = p.draft.sumOf { s -> s.claims.count { it.status == ClaimStatus.None } }
                StudyListItem(
                    headlineContent = { Text(p.name) },
                    supportingContent = {
                        Text(
                            buildList {
                                add(repo.course(p.courseId)?.code.orEmpty())
                                add(stringResource(R.string.project_due, formatDay(p.due)))
                                add(pluralStringResource(R.plurals.project_members, p.members.size, p.members.size))
                                if (open > 0) add(pluralStringResource(R.plurals.project_open_questions, open, open))
                                if (unsupported > 0) add(pluralStringResource(R.plurals.project_unsupported, unsupported, unsupported))
                            }.joinToString(SEP),
                        )
                    },
                    leadingContent = { Icon(Icons.Outlined.Group, contentDescription = null) },
                )
            }
        }
    }
}
