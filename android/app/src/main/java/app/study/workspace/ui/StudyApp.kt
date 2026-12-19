package app.study.workspace.ui

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.LibraryBooks
import androidx.compose.material.icons.automirrored.outlined.LibraryBooks
import androidx.compose.material.icons.filled.Group
import androidx.compose.material.icons.filled.Today
import androidx.compose.material.icons.outlined.Group
import androidx.compose.material.icons.outlined.Today
import androidx.compose.material3.Badge
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteItem
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import app.study.workspace.R
import app.study.workspace.data.FakeStudyRepository
import app.study.workspace.data.StudyRepository
import app.study.workspace.domain.CardEvent
import app.study.workspace.domain.Mastery
import app.study.workspace.domain.Reason
import app.study.workspace.ui.card.CardScreen
import app.study.workspace.ui.library.LibraryScreen
import app.study.workspace.ui.projects.ProjectsScreen
import app.study.workspace.ui.settings.SettingsScreen
import app.study.workspace.ui.theme.AppColors
import app.study.workspace.ui.theme.StudyTheme
import app.study.workspace.ui.today.TodayScreen

/** Top-level destinations (PL 6.1). Settings sits in the top bar, not here. */
enum class Destination(val label: Int, val icon: ImageVector, val selectedIcon: ImageVector) {
    Today(R.string.nav_today, Icons.Outlined.Today, Icons.Filled.Today),
    Library(R.string.nav_library, Icons.AutoMirrored.Outlined.LibraryBooks, Icons.AutoMirrored.Filled.LibraryBooks),
    Projects(R.string.nav_projects, Icons.Outlined.Group, Icons.Filled.Group),
}

/** Screens above a destination. Navigation 3 replaces this list when the reader and review flows arrive. */
sealed interface Route {
    data class CardDetail(val id: String) : Route
    data object Settings : Route
}

class StudyViewModel(val repo: StudyRepository) : ViewModel() {
    val cards = repo.cards
    var appColors by mutableStateOf(AppColors.Neutral)

    fun apply(cardId: String, event: CardEvent): Reason? = repo.apply(cardId, event)
}

@Composable
fun StudyApp(
    vm: StudyViewModel = viewModel { StudyViewModel(FakeStudyRepository()) },
) {
    StudyTheme(appColors = vm.appColors) {
        var destination by remember { mutableStateOf(Destination.Today) }
        val stack = remember { mutableStateListOf<Route>() }
        val cards by vm.cards.collectAsStateWithLifecycle()
        val due = Mastery.queue(cards, vm.repo.today()).size

        BackHandler(enabled = stack.isNotEmpty()) { stack.removeAt(stack.lastIndex) }

        val top = stack.lastOrNull()
        AnimatedContent(targetState = top, transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "route") { route ->
            when (route) {
                // The reader, review, teach-back and settings have no navigation (LY table 3).
                is Route.CardDetail -> CardScreen(
                    repo = vm.repo,
                    cardId = route.id,
                    onBack = { stack.removeAt(stack.lastIndex) },
                    onEvent = { event -> vm.apply(route.id, event) },
                )
                Route.Settings -> SettingsScreen(
                    appColors = vm.appColors,
                    onAppColors = { vm.appColors = it },
                    onBack = { stack.removeAt(stack.lastIndex) },
                )
                null -> Shell(
                    destination = destination,
                    dueCount = due,
                    onDestination = { destination = it },
                ) {
                    val openCard: (String) -> Unit = { stack.add(Route.CardDetail(it)) }
                    val openSettings: () -> Unit = { stack.add(Route.Settings) }
                    when (destination) {
                        Destination.Today -> TodayScreen(vm.repo, cards, onCard = openCard, onSettings = openSettings)
                        Destination.Library -> LibraryScreen(vm.repo, cards, onCard = openCard, onSettings = openSettings)
                        Destination.Projects -> ProjectsScreen(vm.repo, onSettings = openSettings)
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
    content: @Composable () -> Unit,
) {
    NavigationSuiteScaffold(
        navigationItems = {
            Destination.entries.forEach { d ->
                val selected = d == destination
                NavigationSuiteItem(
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
        content = content,
    )
}
