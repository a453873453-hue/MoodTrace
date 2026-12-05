package com.moodtrace.app.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.moodtrace.app.data.DailyEntry
import com.moodtrace.app.data.MoodTraceDatabase
import com.moodtrace.app.data.EntryRepository
import com.moodtrace.app.data.Profile
import com.moodtrace.app.ui.theme.ThemeMode
import com.moodtrace.app.ui.theme.toStorage
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class MoodTraceViewModel(application: Application) : AndroidViewModel(application) {

    private val repository = EntryRepository(
        MoodTraceDatabase.get(application).dailyEntryDao(),
        MoodTraceDatabase.get(application).profileDao()
    )

    /** 全部记录，按日期倒序、同日按创建时间倒序 */
    val entries: StateFlow<List<DailyEntry>> = repository.observeAll()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val totalCount: StateFlow<Int> = repository.observeCount()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    val profile: StateFlow<Profile?> = repository.observeProfile()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    /** 某一天的全部记录（按创建时间升序排列） */
    fun entriesOn(date: String): List<DailyEntry> =
        entries.value.filter { it.date == date }.sortedBy { it.createdAt }

    /** 日历与首页展示规则：多条记录时展示最后一次（createdAt 最新） */
    fun latestEntryOn(date: String): DailyEntry? =
        entriesOn(date).maxByOrNull { it.createdAt }

    fun entryById(id: String): DailyEntry? = entries.value.firstOrNull { it.id == id }

    fun saveEntry(entry: DailyEntry) {
        viewModelScope.launch { repository.upsert(entry) }
    }

    fun deleteEntry(entry: DailyEntry) {
        viewModelScope.launch { repository.delete(entry) }
    }

    fun deleteByDate(date: String) {
        viewModelScope.launch { repository.deleteByDate(date) }
    }

    fun deleteAll() {
        viewModelScope.launch { repository.deleteAll() }
    }

    fun updateNickname(nickname: String) {
        viewModelScope.launch {
            repository.upsertProfile(
                (profile.value ?: Profile()).copy(nickname = nickname.trim())
            )
        }
    }

    fun updateTheme(mode: ThemeMode) {
        viewModelScope.launch {
            repository.upsertProfile(
                (profile.value ?: Profile()).copy(theme = mode.toStorage())
            )
        }
    }
}
