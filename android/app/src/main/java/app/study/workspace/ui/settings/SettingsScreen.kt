package app.study.workspace.ui.settings

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Language
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.IconButton
import app.study.workspace.ui.StudyListItem
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import app.study.workspace.R
import app.study.workspace.ui.theme.AppColors
import app.study.workspace.ui.today.SectionHeader

/** Settings: app colors and language for now; provider setup and the rest follow (EXECUTION_PLAN section 2). */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(appColors: AppColors, onAppColors: (AppColors) -> Unit, onBack: () -> Unit) {
    val context = LocalContext.current
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.settings)) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = stringResource(R.string.back))
                    }
                },
            )
        },
    ) { padding ->
        Column(Modifier.padding(padding)) {
            SectionHeader(stringResource(R.string.settings_app_colors))
            Column(Modifier.selectableGroup()) {
                listOf(
                    Triple(AppColors.Neutral, R.string.settings_colors_neutral, R.string.settings_colors_neutral_desc),
                    Triple(AppColors.FollowDevice, R.string.settings_colors_device, R.string.settings_colors_device_desc),
                ).forEach { (value, label, desc) ->
                    StudyListItem(
                        modifier = Modifier.selectable(
                            selected = appColors == value,
                            role = Role.RadioButton,
                            onClick = { onAppColors(value) },
                        ),
                        headlineContent = { Text(stringResource(label)) },
                        supportingContent = { Text(stringResource(desc)) },
                        leadingContent = { RadioButton(selected = appColors == value, onClick = null) },
                    )
                }
            Text(
                stringResource(R.string.settings_colors_note),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
            )
            }
            // Per-app language is a system setting from Android 13 (res/xml/locales_config.xml).
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                StudyListItem(
                    onClick = {
                        context.startActivity(
                            Intent(Settings.ACTION_APP_LOCALE_SETTINGS, Uri.fromParts("package", context.packageName, null)),
                        )
                    },
                    headlineContent = { Text(stringResource(R.string.settings_language)) },
                    supportingContent = { Text(stringResource(R.string.settings_language_desc)) },
                    leadingContent = { Icon(Icons.Outlined.Language, contentDescription = null) },
                )
            }
        }
    }
}
