package app.study.workspace.ui

import org.junit.Assert.assertEquals
import org.junit.Test

class FormatTest {
    @Test
    fun metaLineBreaksOnlyBetweenItems() {
        // The one plain space per separator is the only place a line can break.
        assertEquals("ECON\u00A01101\u00A0· AI\u00A0\u2060建\u2060议", metaLine(listOf("ECON 1101", "AI 建议")))
        assertEquals("New\u00A0· AI-proposed,\u00A0edited\u00A0by\u00A0you", metaLine(listOf("New", "AI-proposed, edited by you")))
    }

    @Test
    fun metaLineSkipsEmptyItems() {
        assertEquals("New", metaLine(listOf("New", "")))
    }
}
