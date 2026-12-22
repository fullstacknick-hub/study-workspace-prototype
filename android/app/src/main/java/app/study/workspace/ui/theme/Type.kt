package app.study.workspace.ui.theme

import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineBreak
import androidx.compose.ui.unit.sp

/** Nothing in the interface is set smaller than this (docs/SIGNATURE_SHEET.md, "Interface type"). */
internal const val MIN_TEXT_SP = 14

private fun TextStyle.sized(size: Int, line: Int, weight: FontWeight, lineBreak: LineBreak = LineBreak.Paragraph) = copy(
    fontSize = size.sp,
    lineHeight = line.sp,
    fontWeight = weight,
    // Material's tracking (up to 0.5 sp) spreads Chinese text and makes Latin titles look loose.
    letterSpacing = 0.sp,
    lineBreak = lineBreak,
)

/**
 * The Material scale, one step larger from titles down. Stock components take their text from
 * these roles (badges and overlines labelSmall, navigation labels labelMedium, list rows
 * bodyLarge and bodyMedium), so the 14 sp floor holds without setting sizes at each call.
 */
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
internal val StudyTypography: Typography = with(Typography()) {
    val normal = FontWeight.Normal
    val medium = FontWeight.Medium
    val semibold = FontWeight.SemiBold
    copy(
        headlineMedium = headlineMedium.sized(28, 36, semibold, LineBreak.Heading),
        headlineSmall = headlineSmall.sized(24, 32, semibold, LineBreak.Heading),
        titleLarge = titleLarge.sized(22, 30, medium, LineBreak.Heading),
        titleMedium = titleMedium.sized(18, 26, semibold, LineBreak.Heading),
        titleSmall = titleSmall.sized(16, 24, medium, LineBreak.Heading),
        bodyLarge = bodyLarge.sized(18, 26, normal),
        bodyMedium = bodyMedium.sized(16, 24, normal),
        bodySmall = bodySmall.sized(15, 22, normal),
        labelLarge = labelLarge.sized(16, 24, medium),
        labelMedium = labelMedium.sized(14, 20, medium),
        labelSmall = labelSmall.sized(MIN_TEXT_SP, 18, medium),
        bodyLargeEmphasized = bodyLargeEmphasized.sized(18, 26, medium),
        bodyMediumEmphasized = bodyMediumEmphasized.sized(16, 24, medium),
        bodySmallEmphasized = bodySmallEmphasized.sized(15, 22, medium),
        labelLargeEmphasized = labelLargeEmphasized.sized(16, 24, semibold),
        labelMediumEmphasized = labelMediumEmphasized.sized(14, 20, semibold),
        labelSmallEmphasized = labelSmallEmphasized.sized(MIN_TEXT_SP, 18, semibold),
    )
}
