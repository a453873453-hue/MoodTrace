package com.moodtrace.app.ui.home

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.moodtrace.app.data.DailyEntry
import com.moodtrace.app.ui.MoodTraceViewModel
import com.moodtrace.app.ui.formatDateCn
import com.moodtrace.app.ui.formatDateTime
import com.moodtrace.app.ui.formatDuration
import com.moodtrace.app.ui.formatTime
import com.moodtrace.app.ui.theme.Energy
import com.moodtrace.app.ui.theme.Mood
import com.moodtrace.app.ui.theme.SleepQuality
import com.moodtrace.app.ui.todayString

/**
 * 首页：每日状态记录入口。
 * 展示当前日期、今日记录状态、情绪/睡眠/精力摘要、日记入口与最近一次记录提示。
 */
@Composable
fun HomeScreen(
    vm: MoodTraceViewModel,
    onNewEntry: () -> Unit,
    onOpenEntry: (String) -> Unit
) {
    val entries by vm.entries.collectAsStateWithLifecycle()
    val profile by vm.profile.collectAsStateWithLifecycle()
    val today = todayString()
    val todayEntries = entries.filter { it.date == today }.sortedBy { it.createdAt }
    val latest = todayEntries.maxByOrNull { it.createdAt }
    val lastRecord = entries.maxByOrNull { it.createdAt }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        val nickname = profile?.nickname.orEmpty()
        Text(
            text = if (nickname.isBlank()) "今日" else "今日 · $nickname",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = formatDateCn(today),
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )

        // 今日记录状态
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = if (todayEntries.isEmpty()) "今天还没有记录"
                    else "今天已记录 ${todayEntries.size} 次",
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onPrimaryContainer
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = if (todayEntries.isEmpty()) "花一分钟，记录今天的状态吧。"
                    else "可以继续补充记录或查看详情。",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onPrimaryContainer
                )
            }
        }

        // 首页展示当日最新一次记录
        latest?.let { entry ->
            EntrySummaryCard(entry = entry, onClick = { onOpenEntry(entry.id) })
        }

        Button(onClick = onNewEntry, modifier = Modifier.fillMaxWidth()) {
            Text(if (todayEntries.isEmpty()) "记录今日状态" else "再记录一次")
        }

        // 同一天的多条记录按时间排列，可查看全部
        if (todayEntries.size > 1) {
            Text("今日全部记录", style = MaterialTheme.typography.titleSmall)
            todayEntries.forEach { entry ->
                TextButton(onClick = { onOpenEntry(entry.id) }) {
                    Text("${formatTime(entry.createdAt)} · ${entry.mood?.let { Mood.label(it) } ?: "未选择情绪"}")
                }
            }
        }

        // 最近一次记录提示
        if (lastRecord != null) {
            Text(
                text = "最近一次记录：${formatDateTime(lastRecord.createdAt)}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

/** 单条记录摘要卡：情绪 / 睡眠 / 精力 */
@Composable
fun EntrySummaryCard(entry: DailyEntry, onClick: () -> Unit) {
    Card(onClick = onClick, modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("记录 · ${formatTime(entry.createdAt)}", style = MaterialTheme.typography.titleSmall)
                entry.mood?.let {
                    Text(
                        text = Mood.label(it),
                        style = MaterialTheme.typography.bodyMedium,
                        color = androidx.compose.ui.graphics.Color.Unspecified
                    )
                }
            }
            entry.sleepDuration?.let {
                Text("睡眠 ${formatDuration(it)}", style = MaterialTheme.typography.bodyMedium)
            }
            entry.sleepQuality?.let {
                Text("睡眠质量：${SleepQuality.label(it)}", style = MaterialTheme.typography.bodyMedium)
            }
            entry.energy?.let {
                Text("精力：${Energy.label(it)}", style = MaterialTheme.typography.bodyMedium)
            }
            entry.diaryText?.takeIf { it.isNotBlank() }?.let {
                Text(
                    text = it,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2
                )
            }
        }
    }
}
