package app.study.workspace.ui.theme

import androidx.compose.ui.graphics.Color

/*
 * The app's own scheme, used unless the student picks "App colors: Follow device"
 * (EXECUTION_PLAN section 6.1): a neutral scheme from a muted-teal seed (hue 200), never the
 * Material baseline purple.
 *
 * Generated from the prototype's scheme (prototype/css/tokens.css with the "off" seed in
 * prototype/js/app.js: hue 200, chroma 18/9/16/3/4) by converting each CSS lch() tone to sRGB,
 * so the Compose build and the web prototype show the same colors. Before the look test,
 * regenerate these with Material Color Utilities SchemeNeutral from the same seed; this file
 * then becomes the source and the prototype's CSS mirrors it.
 */
internal object LightTokens {
    val primary = Color(0xFF366668)
    val onPrimary = Color(0xFFFFFFFF)
    val primaryContainer = Color(0xFFCAE9E9)
    val onPrimaryContainer = Color(0xFF1C4E50)
    val secondary = Color(0xFF4D6363)
    val onSecondary = Color(0xFFFFFFFF)
    val secondaryContainer = Color(0xFFCFE8E8)
    val onSecondaryContainer = Color(0xFF354B4B)
    val tertiary = Color(0xFF4D6078)
    val onTertiary = Color(0xFFFFFFFF)
    val tertiaryContainer = Color(0xFFD1E5FF)
    val onTertiaryContainer = Color(0xFF36495F)
    val error = Color(0xFFB80F30)
    val onError = Color(0xFFFFFFFF)
    val errorContainer = Color(0xFFFFD5D0)
    val onErrorContainer = Color(0xFF900021)
    val surface = Color(0xFFF3FBFB)
    val surfaceDim = Color(0xFFD4DCDC)
    val surfaceBright = Color(0xFFF3FBFB)
    val surfaceContainerLowest = Color(0xFFFFFFFF)
    val surfaceContainerLow = Color(0xFFEDF5F5)
    val surfaceContainer = Color(0xFFE7F0F0)
    val surfaceContainerHigh = Color(0xFFE2EAEA)
    val surfaceContainerHighest = Color(0xFFDCE4E4)
    val onSurface = Color(0xFF171D1D)
    val onSurfaceVariant = Color(0xFF404949)
    val outline = Color(0xFF6F7979)
    val outlineVariant = Color(0xFFBEC9C9)
    val inverseSurface = Color(0xFF2B3232)
    val inverseOnSurface = Color(0xFFEAF2F2)
    val inversePrimary = Color(0xFF9DD0D1)
}
internal object DarkTokens {
    val primary = Color(0xFF9DD0D1)
    val onPrimary = Color(0xFF003739)
    val primaryContainer = Color(0xFF1C4E50)
    val onPrimaryContainer = Color(0xFFCAE9E9)
    val secondary = Color(0xFFB3CBCC)
    val onSecondary = Color(0xFF1F3435)
    val secondaryContainer = Color(0xFF354B4B)
    val onSecondaryContainer = Color(0xFFCFE8E8)
    val tertiary = Color(0xFFB5C9E4)
    val onTertiary = Color(0xFF1F3247)
    val tertiaryContainer = Color(0xFF36495F)
    val onTertiaryContainer = Color(0xFFD1E5FF)
    val error = Color(0xFFFFACA7)
    val onError = Color(0xFF690013)
    val errorContainer = Color(0xFF900021)
    val onErrorContainer = Color(0xFFFFD5D0)
    val surface = Color(0xFF0D1515)
    val surfaceDim = Color(0xFF0D1515)
    val surfaceBright = Color(0xFF343A3A)
    val surfaceContainerLowest = Color(0xFF071010)
    val surfaceContainerLow = Color(0xFF171D1D)
    val surfaceContainer = Color(0xFF1B2121)
    val surfaceContainerHigh = Color(0xFF252B2B)
    val surfaceContainerHighest = Color(0xFF303636)
    val onSurface = Color(0xFFDCE4E4)
    val onSurfaceVariant = Color(0xFFBEC9C9)
    val outline = Color(0xFF899393)
    val outlineVariant = Color(0xFF404949)
    val inverseSurface = Color(0xFFDCE4E4)
    val inverseOnSurface = Color(0xFF2B3232)
    val inversePrimary = Color(0xFF366668)
}
