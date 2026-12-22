package app.study.workspace.ui.theme

import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import org.junit.Assert.assertTrue
import org.junit.Test

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
class TypeTest {
    @Test
    fun noInterfaceTextIsSmallerThanTheFloor() {
        val small = with(StudyTypography) {
            mapOf(
                "titleMedium" to titleMedium, "titleSmall" to titleSmall,
                "titleMediumEmphasized" to titleMediumEmphasized, "titleSmallEmphasized" to titleSmallEmphasized,
                "bodyLarge" to bodyLarge, "bodyMedium" to bodyMedium, "bodySmall" to bodySmall,
                "bodyLargeEmphasized" to bodyLargeEmphasized, "bodyMediumEmphasized" to bodyMediumEmphasized,
                "bodySmallEmphasized" to bodySmallEmphasized,
                "labelLarge" to labelLarge, "labelMedium" to labelMedium, "labelSmall" to labelSmall,
                "labelLargeEmphasized" to labelLargeEmphasized, "labelMediumEmphasized" to labelMediumEmphasized,
                "labelSmallEmphasized" to labelSmallEmphasized,
            )
        }
        small.forEach { (name, style) ->
            assertTrue("$name is ${style.fontSize}", style.fontSize.value >= MIN_TEXT_SP)
        }
    }
}
