package app.study.workspace.ui

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.ExperimentalMaterial3AdaptiveApi
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfoV2
import androidx.compose.material3.adaptive.layout.AnimatedPane
import androidx.compose.material3.adaptive.layout.ListDetailPaneScaffold
import androidx.compose.material3.adaptive.layout.PaneAdaptedValue
import androidx.compose.material3.adaptive.layout.PaneScaffoldDirective
import androidx.compose.material3.adaptive.layout.ThreePaneScaffoldValue
import androidx.compose.material3.adaptive.layout.calculatePaneScaffoldDirective
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import app.study.workspace.R

/** Two panes from 840 dp of window width, one below that, by window and never by device (LY-1). */
@OptIn(ExperimentalMaterial3AdaptiveApi::class)
@Composable
fun paneDirective(): PaneScaffoldDirective = calculatePaneScaffoldDirective(currentWindowAdaptiveInfoV2())

val PaneScaffoldDirective.isTwoPane: Boolean get() = maxHorizontalPartitions > 1

/** A card list beside the card it selects. Only used when [PaneScaffoldDirective.isTwoPane]; the scaffold keeps both clear of a hinge. */
@OptIn(ExperimentalMaterial3AdaptiveApi::class)
@Composable
fun CardPanes(directive: PaneScaffoldDirective, list: @Composable () -> Unit, detail: @Composable () -> Unit) {
    ListDetailPaneScaffold(
        directive = directive,
        value = ThreePaneScaffoldValue(
            primary = PaneAdaptedValue.Expanded,
            secondary = PaneAdaptedValue.Expanded,
            tertiary = PaneAdaptedValue.Hidden,
        ),
        listPane = { AnimatedPane { list() } },
        detailPane = {
            AnimatedPane {
                Surface(
                    color = MaterialTheme.colorScheme.surfaceContainerLow,
                    shape = MaterialTheme.shapes.large,
                    modifier = Modifier.fillMaxSize().padding(top = 8.dp, end = 16.dp, bottom = 16.dp),
                ) { detail() }
            }
        },
    )
}

/** The detail pane when no card is selected. */
@Composable
fun EmptyDetail() {
    Box(Modifier.fillMaxSize().padding(24.dp), contentAlignment = Alignment.Center) {
        Text(
            stringResource(R.string.pane_pick_card),
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
        )
    }
}
