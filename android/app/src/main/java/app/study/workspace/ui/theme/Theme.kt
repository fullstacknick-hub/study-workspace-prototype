package app.study.workspace.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext

/** "App colors" in Settings. Neutral is the default: HyperOS reports no wallpaper seed and apps get blue-purple. */
enum class AppColors { Neutral, FollowDevice }

internal val NeutralLight: ColorScheme = with(LightTokens) {
    lightColorScheme(
        primary = primary, onPrimary = onPrimary, primaryContainer = primaryContainer, onPrimaryContainer = onPrimaryContainer,
        inversePrimary = inversePrimary,
        secondary = secondary, onSecondary = onSecondary, secondaryContainer = secondaryContainer, onSecondaryContainer = onSecondaryContainer,
        tertiary = tertiary, onTertiary = onTertiary, tertiaryContainer = tertiaryContainer, onTertiaryContainer = onTertiaryContainer,
        error = error, onError = onError, errorContainer = errorContainer, onErrorContainer = onErrorContainer,
        background = surface, onBackground = onSurface,
        surface = surface, onSurface = onSurface, surfaceVariant = surfaceContainerHighest, onSurfaceVariant = onSurfaceVariant,
        surfaceTint = primary, inverseSurface = inverseSurface, inverseOnSurface = inverseOnSurface,
        outline = outline, outlineVariant = outlineVariant,
        surfaceBright = surfaceBright, surfaceDim = surfaceDim,
        surfaceContainerLowest = surfaceContainerLowest, surfaceContainerLow = surfaceContainerLow,
        surfaceContainer = surfaceContainer, surfaceContainerHigh = surfaceContainerHigh,
        surfaceContainerHighest = surfaceContainerHighest,
    )
}

internal val NeutralDark: ColorScheme = with(DarkTokens) {
    darkColorScheme(
        primary = primary, onPrimary = onPrimary, primaryContainer = primaryContainer, onPrimaryContainer = onPrimaryContainer,
        inversePrimary = inversePrimary,
        secondary = secondary, onSecondary = onSecondary, secondaryContainer = secondaryContainer, onSecondaryContainer = onSecondaryContainer,
        tertiary = tertiary, onTertiary = onTertiary, tertiaryContainer = tertiaryContainer, onTertiaryContainer = onTertiaryContainer,
        error = error, onError = onError, errorContainer = errorContainer, onErrorContainer = onErrorContainer,
        background = surface, onBackground = onSurface,
        surface = surface, onSurface = onSurface, surfaceVariant = surfaceContainerHighest, onSurfaceVariant = onSurfaceVariant,
        surfaceTint = primary, inverseSurface = inverseSurface, inverseOnSurface = inverseOnSurface,
        outline = outline, outlineVariant = outlineVariant,
        surfaceBright = surfaceBright, surfaceDim = surfaceDim,
        surfaceContainerLowest = surfaceContainerLowest, surfaceContainerLow = surfaceContainerLow,
        surfaceContainer = surfaceContainer, surfaceContainerHigh = surfaceContainerHigh,
        surfaceContainerHighest = surfaceContainerHighest,
    )
}

/**
 * The app theme. Expressive styling is limited to navigation and the one primary action per
 * screen (Variant B); reading and review surfaces stay plain (EXECUTION_PLAN section 6.4).
 */
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun StudyTheme(
    appColors: AppColors = AppColors.Neutral,
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    val context = LocalContext.current
    val scheme = when {
        appColors == AppColors.FollowDevice && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ->
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        darkTheme -> NeutralDark
        else -> NeutralLight
    }
    MaterialExpressiveTheme(
        colorScheme = scheme,
        motionScheme = MotionScheme.standard(),
        content = content,
    )
}
