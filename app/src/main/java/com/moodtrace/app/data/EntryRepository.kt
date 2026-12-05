package com.moodtrace.app.data

import kotlinx.coroutines.flow.Flow

/**
 * 仓库层：V1.0 仅本地 Room 存储，不接入任何网络与第三方 SDK。
 */
class EntryRepository(
    private val entryDao: DailyEntryDao,
    private val profileDao: ProfileDao
) {
    fun observeAll(): Flow<List<DailyEntry>> = entryDao.observeAll()

    fun observeById(id: String): Flow<DailyEntry?> = entryDao.observeById(id)

    fun observeCount(): Flow<Int> = entryDao.observeCount()

    fun observeProfile(): Flow<Profile?> = profileDao.observeProfile()

    suspend fun upsert(entry: DailyEntry) = entryDao.upsert(entry)

    suspend fun delete(entry: DailyEntry) = entryDao.delete(entry)

    suspend fun deleteByDate(date: String) = entryDao.deleteByDate(date)

    suspend fun deleteAll() = entryDao.deleteAll()

    suspend fun upsertProfile(profile: Profile) = profileDao.upsert(profile)
}
