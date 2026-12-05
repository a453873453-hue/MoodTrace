package com.moodtrace.app.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Delete
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.Upsert
import kotlinx.coroutines.flow.Flow
import java.util.UUID

/**
 * 每日记录。同一天允许存在多条记录（按 createdAt 排列）。
 * 所有字段均可为空：至少填写一项即可保存（保存规则在 UI 层校验）。
 */
@Entity(tableName = "daily_entries")
data class DailyEntry(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    /** 记录所属日期，格式 yyyy-MM-dd（支持补录历史日期） */
    val date: String,
    /** 原始创建时间（毫秒）；修改记录时不改变该字段 */
    val createdAt: Long,
    val updatedAt: Long,
    /** 情绪评分 1-5，可为空 */
    val mood: Int? = null,
    /** 精力评分 1-5，可为空 */
    val energy: Int? = null,
    /** 昨晚入睡时间（毫秒），可为空 */
    val sleepStart: Long? = null,
    /** 今日起床时间（毫秒），可为空 */
    val sleepEnd: Long? = null,
    /** 睡眠时长（分钟），可由入睡/起床时间自动计算，也允许手动调整 */
    val sleepDuration: Int? = null,
    /** 睡眠质量 1-5，可为空 */
    val sleepQuality: Int? = null,
    /** 是否存在夜间醒来 */
    val nightAwakening: Boolean? = null,
    /** 日记正文 */
    val diaryText: String? = null,
    /** 补充备注 */
    val notes: String? = null
)

/**
 * 个人信息。V1.0 不注册账号，本地单例（id 固定为 "local"）。
 */
@Entity(tableName = "profile")
data class Profile(
    @PrimaryKey val id: String = "local",
    val nickname: String = "",
    val createdAt: Long = System.currentTimeMillis(),
    /** 主题设置：system / light / dark */
    val theme: String = "system"
)

@Dao
interface DailyEntryDao {
    @Query("SELECT * FROM daily_entries ORDER BY date DESC, createdAt DESC")
    fun observeAll(): Flow<List<DailyEntry>>

    @Query("SELECT * FROM daily_entries WHERE id = :id")
    fun observeById(id: String): Flow<DailyEntry?>

    @Query("SELECT * FROM daily_entries WHERE date = :date ORDER BY createdAt ASC")
    fun observeByDate(date: String): Flow<List<DailyEntry>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(entry: DailyEntry)

    @Delete
    suspend fun delete(entry: DailyEntry)

    @Query("DELETE FROM daily_entries WHERE date = :date")
    suspend fun deleteByDate(date: String)

    @Query("DELETE FROM daily_entries")
    suspend fun deleteAll()

    @Query("SELECT COUNT(*) FROM daily_entries")
    fun observeCount(): Flow<Int>
}

@Dao
interface ProfileDao {
    @Query("SELECT * FROM profile WHERE id = 'local'")
    fun observeProfile(): Flow<Profile?>

    @Upsert
    suspend fun upsert(profile: Profile)
}

@Database(entities = [DailyEntry::class, Profile::class], version = 1, exportSchema = false)
abstract class MoodTraceDatabase : RoomDatabase() {
    abstract fun dailyEntryDao(): DailyEntryDao
    abstract fun profileDao(): ProfileDao

    companion object {
        @Volatile
        private var instance: MoodTraceDatabase? = null

        fun get(context: Context): MoodTraceDatabase =
            instance ?: synchronized(this) {
                instance ?: Room.databaseBuilder(
                    context.applicationContext,
                    MoodTraceDatabase::class.java,
                    "moodtrace.db"
                ).build().also { instance = it }
            }
    }
}
