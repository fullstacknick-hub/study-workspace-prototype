package app.study.workspace.ui

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.LibraryBooks
import androidx.compose.material.icons.automirrored.outlined.LibraryBooks
import androidx.compose.material.icons.filled.Group
import androidx.compose.material.icons.filled.Today
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Group
import androidx.compose.material.icons.outlined.Today
import androidx.compose.material3.Badge
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfoV2
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteItem
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffoldDefaults
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteType
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import app.study.workspace.R
import app.study.workspace.data.AppColors
import app.study.workspace.data.DataStoreSettingsRepository
import app.study.workspace.data.FakeStudyRepository
import app.study.workspace.data.SettingsRepository
import app.study.workspace.data.StudyRepository
import app.study.workspace.domain.Card
import app.study.workspace.domain.CardEvent
import app.study.workspace.domain.Mastery
import app.study.workspace.domain.Reason
import app.study.workspace.ui.card.CardDetail
import app.study.workspace.ui.card.CardScreen
import app.study.workspace.ui.library.LibraryScreen
import app.study.workspace.ui.projects.ProjectsScreen
import app.study.workspace.ui.settings.SettingsScreen
import app.study.workspace.ui.theme.StudyTheme
import app.study.workspace.ui.today.TodayScreen
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

/** Top-level destinations (PL 6.1). Settings sits in the top bar, not here. */
enum class Destination(val label: Int, val icon: ImageVector, val selectedIcon: ImageVector) {
    Today(R.string.nav_today, Icons.Outlined.Today, Icons.Filled.Today),
    Library(R.string.nav_library, Icons.AutoMirrored.Outlined.LibraryBooks, Icons.AutoMirrored.Filled.LibraryBooks),
    Projects(R.string.nav_projects, Icons.Outlined.Group, Icons.Filled.Group),
}

/** What fills the window. Navigation 3 replaces this when the reader and review flows arrive. */
private sealed interface Layer {
    data object Home : Layer
    data class OpenCard(val id: String) : Layer
    data object Settings : Layer
}

class StudyViewModel(val repo: StudyRepository, private val settings: SettingsRepository) : ViewModel() {
    val cards = repo.cards

    /** Null until the saved choice is read, so the app never flashes the wrong colors first. */
    val appColors: StateFlow<AppColors?> = settings.appColors.stateIn(viewModelScope, SharingStarted.Eagerly, null)

    fun setAppColors(value: AppColors) {
        viewModelScope.launch { settings.setAppColors(value) }
    }

    fun apply(cardId: String, event: CardEvent): Reason? = repo.apply(cardId, event)
}

@Composable
fun StudyApp(
    vm: StudyViewModel = viewModel {
        StudyViewModel(FakeStudyRepository(), DataStoreSettingsRepository(checkNotNull(this[APPLICATION_KEY])))
    },
) {
    val savedColors by vm.appColors.collectAsStateWithLifecycle()
    val appColors = savedColors ?: return
    StudyTheme(appColors = appColors) {
        // Saveable: rotation, split screen, unfolding and process death all come back here.
        var destination by rememberSaveable { mutableStateOf(Destination.Today) }
        var openCardId by rememberSaveable { mutableStateOf<String?>(null) }
        var settingsOpen by rememberSaveable { mutableStateOf(false) }
        // Keeps each destination's tab and scroll position while a card, Settings or another destination is shown.
        val destinationState = rememberSaveableStateHolder()

        val cards by vm.cards.collectAsStateWithLifecycle()
        val due = Mastery.queue(cards, vm.repo.today()).size
        val directive = paneDirective()
        val scope = rememberCoroutineScope()
        val notifier = remember { Notifier(SnackbarHostState(), scope) }

        // With room for two panes the open card sits beside its list; otherwise it covers the window.
        val openCard = cards.firstOrNull { it.id == openCardId }
        val layer = when {
            settingsOpen -> Layer.Settings
            openCard != null && !directive.isTwoPane -> Layer.OpenCard(openCard.id)
            else -> Layer.Home
        }
        val closeLayer = { if (settingsOpen) settingsOpen = false else openCardId = null }
        BackHandler(enabled = layer != Layer.Home, onBack = closeLayer)

        AnimatedContent(targetState = layer, transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "layer") { shown ->
            when (shown) {
                // The reader, review, teach-back and settings have no navigation (LY table 3).
                is Layer.OpenCard -> cards.firstOrNull { it.id == shown.id }?.let { card ->
                    CardScreen(vm.repo, card, notifier, onBack = closeLayer, onEvent = { vm.apply(card.id, it) })
                }
                Layer.Settings -> SettingsScreen(appColors, onAppColors = vm::setAppColors, onBack = closeLayer)
                Layer.Home -> Shell(
                    destination = destination,
                    dueCount = due,
                    onDestination = {
                        if (it != destination) openCardId = null
                        destination = it
                    },
                    notifier = notifier,
                ) { captureInRail ->
                    val onCard: (String) -> Unit = { openCardId = it }
                    val onSettings = { settingsOpen = true }
                    val detail: @Composable (Card?) -> Unit = { card ->
                        if (card == null) {
                            EmptyDetail()
                        } else {
                            CardDetail(
                                repo = vm.repo,
                                card = card,
                                notifier = notifier,
                                showCourse = true,
                                onEvent = { event ->
                                    // Keep showing this card even if the event moves it in the queue.
                                    openCardId = card.id
                                    vm.apply(card.id, event)
                                },
                            )
                        }
                    }
                    // Keyed by name: an enum's hash differs in a new process, and the saved state would not be found.
                    destinationState.SaveableStateProvider(destination.name) {
                        when (destination) {
                            Destination.Today -> TodayScreen(vm.repo, cards, openCard, directive, notifier, onCard, onSettings, detail)
                            Destination.Library -> LibraryScreen(
                                vm.repo, cards, openCard, directive, notifier,
                                showCapture = !captureInRail,
                                onCard = onCard,
                                onCloseCard = { openCardId = null },
                                onSettings = onSettings,
                                detail = detail,
                            )
                            Destination.Projects -> ProjectsScreen(vm.repo, notifier, onSettings)
                        }
                    }
                }
            }
        }
    }
}

/** Flexible navigation bar on phones, collapsed rail on tablets: the scaffold picks by window size (LY-6). */
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
private fun Shell(
    destination: Destination,
    dueCount: Int,
    onDestination: (Destination) -> Unit,
    notifier: Notifier,
    content: @Composable (captureInRail: Boolean) -> Unit,
) {
    val type = NavigationSuiteScaffoldDefaults.navigationSuiteType(currentWindowAdaptiveInfoV2())
    val rail = type == NavigationSuiteType.WideNavigationRailCollapsed || type == NavigationSuiteType.WideNavigationRailExpanded
    val captureSoon = stringResource(R.string.soon_capture)
    NavigationSuiteScaffold(
        navigationSuiteType = type,
        // Beside a rail, Capture is the rail's button (LY-6); on phones it floats over the Library.
        primaryActionContent = {
            if (rail) {
                FloatingActionButton(
                    onClick = { notifier.show(captureSoon) },
                    // Centers the 56 dp button in the 96 dp rail, over the items below it.
                    modifier = Modifier.padding(start = 20.dp),
                ) {
                    Icon(Icons.Outlined.Add, contentDescription = stringResource(R.string.capture))
                }
            }
        },
        navigationItems = {
            Destination.entries.forEach { d ->
                val selected = d == destination
                NavigationSuiteItem(
                    navigationSuiteType = type,
                    selected = selected,
                    onClick = { onDestination(d) },
                    icon = { Icon(if (selected) d.selectedIcon else d.icon, contentDescription = null) },
                    label = { Text(stringResource(d.label)) },
                    badge = if (d == Destination.Today && dueCount > 0) {
                        { Badge { Text(dueCount.toString()) } }
                    } else {
                        null
                    },
                )
            }
        },
        content = { content(rail) },
    )
}
