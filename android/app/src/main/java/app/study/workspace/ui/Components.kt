package app.study.workspace.ui

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Icon
import androidx.compose.material3.ListItem
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

/** Text and lists never run wider than this, however wide the window is. */
internal val ReadableWidth = 720.dp

/** Space under a list so its last row can scroll clear of the Capture button. */
internal val FabClearance = 104.dp

/**
 * The app's one list row: the material3 1.5.0 list item (expressive ListItem, EXECUTION_PLAN
 * section 5), clickable when [onClick] is given so the whole 48 dp+ row is the target.
 * [selected] is for rows whose detail shows in the pane beside them; null means "not selectable".
 */
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun StudyListItem(
    headlineContent: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    selected: Boolean? = null,
    overlineContent: (@Composable () -> Unit)? = null,
    supportingContent: (@Composable () -> Unit)? = null,
    leadingContent: (@Composable () -> Unit)? = null,
    trailingContent: (@Composable () -> Unit)? = null,
) {
    // The row sits on whatever is behind it: the screen, or the detail pane's container.
    val colors = ListItemDefaults.colors(containerColor = Color.Transparent)
    // Stock rows centre icons on short rows and top-align them on tall ones, so icons jump
    // from row to row. Here they always sit on the first line.
    val alignment = Alignment.Top
    when {
        onClick != null && selected != null -> ListItem(
            selected = selected,
            onClick = onClick,
            modifier = modifier,
            overlineContent = overlineContent,
            supportingContent = supportingContent,
            leadingContent = leadingContent,
            trailingContent = trailingContent,
            verticalAlignment = alignment,
            colors = colors,
            content = headlineContent,
        )
        onClick != null -> ListItem(
            onClick = onClick,
            modifier = modifier,
            overlineContent = overlineContent,
            supportingContent = supportingContent,
            leadingContent = leadingContent,
            trailingContent = trailingContent,
            verticalAlignment = alignment,
            colors = colors,
            content = headlineContent,
        )
        else -> ListItem(
            modifier = modifier,
            overlineContent = overlineContent,
            supportingContent = supportingContent,
            leadingContent = leadingContent,
            trailingContent = trailingContent,
            verticalAlignment = alignment,
            colors = colors,
            content = headlineContent,
        )
    }
}

/** The top bar of every screen. It takes a tone once content has scrolled under it, so rows are not cut off in mid-air. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudyTopBar(
    title: String,
    scrolled: Boolean = false,
    navigationIcon: @Composable () -> Unit = {},
    actions: @Composable RowScope.() -> Unit = {},
) {
    // Only the step to the scrolled tone is animated: a change of scheme must not lag behind the rest of the screen.
    val lift by animateFloatAsState(if (scrolled) 1f else 0f, label = "topBar")
    val container = lerp(MaterialTheme.colorScheme.surface, MaterialTheme.colorScheme.surfaceContainer, lift)
    TopAppBar(
        title = { Text(title, maxLines = 1, overflow = TextOverflow.Ellipsis) },
        navigationIcon = navigationIcon,
        actions = actions,
        colors = TopAppBarDefaults.topAppBarColors(containerColor = container),
    )
}

@Composable
fun SectionHeader(text: String) {
    Text(
        text,
        style = MaterialTheme.typography.titleMedium,
        color = MaterialTheme.colorScheme.onSurface,
        modifier = Modifier
            .padding(start = 16.dp, end = 16.dp, top = 24.dp, bottom = 4.dp)
            .semantics { heading() },
    )
}

/** A flag or fact beside a state label: a small icon and words (SIGNATURE_SHEET section (c), Flags). */
@Composable
fun IconLabel(icon: ImageVector, text: String, modifier: Modifier = Modifier) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(20.dp))
        Text(text, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

/** The numbered source chip as a list row's leading mark (SIGNATURE_SHEET section (d)); the row is the target. */
@Composable
fun SourceNumber(n: Int) {
    val shape = MaterialTheme.shapes.extraSmall
    Box(
        Modifier
            .defaultMinSize(minWidth = 28.dp, minHeight = 26.dp)
            .border(1.dp, MaterialTheme.colorScheme.outline, shape)
            .padding(horizontal = 6.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(n.toString(), style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

/** The Scaffold insets a screen's content starts below; the bottom one goes inside the scrolling list. */
@Composable
fun Modifier.screenInsets(padding: PaddingValues): Modifier {
    val direction = LocalLayoutDirection.current
    return padding(
        start = padding.calculateStartPadding(direction),
        top = padding.calculateTopPadding(),
        end = padding.calculateEndPadding(direction),
    )
}

/**
 * Shows one message at a time. A new message replaces the one on screen, and the same message
 * shows again each time it is asked for.
 */
@Stable
class Notifier(val host: SnackbarHostState, private val scope: CoroutineScope) {
    private var job: Job? = null

    fun show(message: String, duration: SnackbarDuration = SnackbarDuration.Short) {
        job?.cancel()
        job = scope.launch { host.showSnackbar(message, duration = duration) }
    }
}
