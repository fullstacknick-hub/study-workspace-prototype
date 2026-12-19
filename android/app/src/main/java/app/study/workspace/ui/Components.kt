package app.study.workspace.ui

import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.ListItem
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

/**
 * The app's one list row: the material3 1.5.0 list item (expressive ListItem, EXECUTION_PLAN
 * section 5), clickable when [onClick] is given so the whole 48 dp+ row is the target.
 */
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun StudyListItem(
    headlineContent: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    overlineContent: (@Composable () -> Unit)? = null,
    supportingContent: (@Composable () -> Unit)? = null,
    leadingContent: (@Composable () -> Unit)? = null,
    trailingContent: (@Composable () -> Unit)? = null,
) {
    if (onClick != null) {
        ListItem(
            onClick = onClick,
            modifier = modifier,
            overlineContent = overlineContent,
            supportingContent = supportingContent,
            leadingContent = leadingContent,
            trailingContent = trailingContent,
            content = headlineContent,
        )
    } else {
        ListItem(
            modifier = modifier,
            overlineContent = overlineContent,
            supportingContent = supportingContent,
            leadingContent = leadingContent,
            trailingContent = trailingContent,
            content = headlineContent,
        )
    }
}
