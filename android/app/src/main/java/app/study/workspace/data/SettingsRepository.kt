package app.study.workspace.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.emptyPreferences
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map
import java.io.IOException

/** "App colors" in Settings. Neutral is the default: HyperOS reports no wallpaper seed and apps get blue-purple. */
enum class AppColors { Neutral, FollowDevice }

/** The student's choices in Settings. They outlive the process, unlike the sample data. */
interface SettingsRepository {
    val appColors: Flow<AppColors>

    suspend fun setAppColors(value: AppColors)
}

private val Context.settingsStore by preferencesDataStore(name = "settings")

class DataStoreSettingsRepository(private val store: DataStore<Preferences>) : SettingsRepository {
    constructor(context: Context) : this(context.applicationContext.settingsStore)

    override val appColors: Flow<AppColors> = store.data
        // An unreadable file falls back to the defaults instead of stopping the app.
        .catch { if (it is IOException) emit(emptyPreferences()) else throw it }
        .map { prefs -> AppColors.entries.firstOrNull { it.name == prefs[APP_COLORS] } ?: AppColors.Neutral }

    override suspend fun setAppColors(value: AppColors) {
        store.edit { it[APP_COLORS] = value.name }
    }

    private companion object {
        val APP_COLORS = stringPreferencesKey("app_colors")
    }
}
