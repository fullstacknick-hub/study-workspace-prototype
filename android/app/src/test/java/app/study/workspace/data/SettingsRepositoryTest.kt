package app.study.workspace.data

import androidx.datastore.preferences.core.PreferenceDataStoreFactory
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File

class SettingsRepositoryTest {
    @get:Rule
    val folder = TemporaryFolder()

    /** Opens the store as one app process would, then closes it. */
    private fun <T> process(file: File, block: suspend (SettingsRepository) -> T): T = runBlocking {
        val job = Job()
        val store = PreferenceDataStoreFactory.create(scope = CoroutineScope(Dispatchers.IO + job)) { file }
        try {
            block(DataStoreSettingsRepository(store))
        } finally {
            job.cancelAndJoin()
        }
    }

    @Test
    fun neutralByDefault() {
        val file = File(folder.root, "settings.preferences_pb")
        assertEquals(AppColors.Neutral, process(file) { it.appColors.first() })
    }

    @Test
    fun choiceSurvivesANewProcess() {
        val file = File(folder.root, "settings.preferences_pb")
        process(file) { it.setAppColors(AppColors.FollowDevice) }
        assertEquals(AppColors.FollowDevice, process(file) { it.appColors.first() })
    }
}
