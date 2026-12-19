package app.study.workspace.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.study.workspace.domain.MasteryState

/*
 * The mastery glyph series from docs/SIGNATURE_SHEET.md, section (c): one ring that fills as
 * the card is learnt. Drawn on a 24-unit grid with a 2-unit stroke, in one color for every
 * state (never red). Paths are copied from the sheet; change them there first.
 */

private val QUESTION = PathParser()
    .parsePathString("M9.6 9.7C9.6 8.4 10.7 7.4 12 7.4S14.4 8.3 14.4 9.6C14.4 10.8 13.5 11.3 12.8 11.7 12.2 12.1 12 12.6 12 13.4")
    .toPath()

private val CHECK = PathParser().parsePathString("M7.4 12.4 10.5 15.4 16.6 9.3").toPath()

private val DOUBLE_CHECK = PathParser()
    .parsePathString("M5.4 12.6 8.3 15.5 13.9 9.9 M12 14.8 12.7 15.5 18.3 9.9")
    .toPath()

private val CENTER = Offset(12f, 12f)

/**
 * Decorative: the state's label always sits beside it or in the row's text, so it has no
 * content description. Sizes: 18 dp beside labelMedium, 20 dp beside labelLarge, 24 dp as a
 * list item's leading icon.
 */
@Composable
fun MasteryGlyph(
    state: MasteryState,
    modifier: Modifier = Modifier,
    size: Dp = 24.dp,
    tint: Color = LocalContentColor.current,
) {
    Canvas(
        modifier
            .size(size)
            // The checks are knocked out of the disc, which needs an offscreen layer.
            .graphicsLayer(compositingStrategy = CompositingStrategy.Offscreen),
    ) {
        scale(this.size.minDimension / 24f, pivot = Offset.Zero) {
            val ring = Stroke(2f)
            when (state) {
                MasteryState.New -> drawCircle(
                    tint, 9f, CENTER,
                    style = Stroke(2f, pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.2f, 2.869f), 2.1f)),
                )
                MasteryState.Confused -> {
                    drawCircle(tint, 9f, CENTER, style = ring)
                    drawPath(QUESTION, tint, style = Stroke(1.8f, cap = StrokeCap.Round))
                    drawCircle(tint, 1.1f, Offset(12f, 16.5f))
                }
                MasteryState.Practicing -> {
                    // Lower half filled, like a level rising (the sheet's Compose sketch).
                    drawCircle(tint, 9f, CENTER, style = ring)
                    drawArc(tint, 0f, 180f, useCenter = true, topLeft = Offset(3f, 3f), size = Size(18f, 18f))
                }
                MasteryState.Explained, MasteryState.Retained -> {
                    drawCircle(tint, 10f, CENTER)
                    drawPath(
                        if (state == MasteryState.Explained) CHECK else DOUBLE_CHECK,
                        Color.Black,
                        style = Stroke(2f, cap = StrokeCap.Round, join = StrokeJoin.Round),
                        blendMode = BlendMode.Clear,
                    )
                }
            }
        }
    }
}
