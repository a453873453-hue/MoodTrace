package com.moodtrace.app.ui.entry

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.moodtrace.app.data.DailyEntry
import com.moodtrace.app.ui.MoodTraceViewModel
import com.moodtrace.app.ui.formatDateCn
import com.moodtrace.app.ui.formatDateTime
import com.moodtrace.app.ui.formatDuration
import com.moodtrace.app.ui.formatTime
import com.moodtrace.app.ui.theme.Energy
import com.moodtrace.app.ui.theme.Mood
import com.moodtrace.app.ui.theme.SleepQuality

/**
 * 记录详情页：查看、进入修改、删除记录。
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EntryDetailScreen(
    vm: MoodTraceViewModel,
    entryId: String,
    onBack: () -> Unit,
    onEdit: () -> Unit
) {
    val entry = vm.entryById(entryId)
    var showDeleteConfirm by remember { mutableStateOf(false) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("记录详情") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "返回")
                    }
                }
            )
        }
    ) { padding ->
        if (entry == null) {
            Column(modifier = Modifier.padding(padding).padding(20.dp)) {
                Text("这条记录已被删除或不存在。")
            }
            return@Scaffold
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text(formatDateCn(entry.date), style = MaterialTheme.typography.headlineSmall)
            Text(
                "创建于 ${formatDateTime(entry.createdAt)} · 更新于 ${formatDateTime(entry.updatedAt)}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            DetailItem("情绪", entry.mood?.let { "$it · ${Mood.label(it)}" })
            DetailItem("精力", entry.energy?.let { "$it · ${Energy.label(it)}" })
            DetailItem("入睡时间", entry.sleepStart?.let { formatTime(it) })
            DetailItem("起床时间", entry.sleepEnd?.let { formatTime(it) })
            DetailItem("睡眠时长", entry.sleepDuration?.let { formatDuration(it) })
            DetailItem("睡眠质量", entry.sleepQuality?.let { "$it · ${SleepQuality.label(it)}" })
            DetailItem("夜间醒来", entry.nightAwakening?.let { if (it) "是" else "否" })
            DetailItem("补充备注", entry.notes)
            DetailItem("日记", entry.diaryText)

            Spacer(Modifier.height(8.dp))
            Button(onClick = onEdit, modifier = Modifier.fillMaxWidth()) { Text("修改") }
            OutlinedButton(
                onClick = { showDeleteConfirm = true },
                modifier = Modifier.fillMaxWidth()
            ) { Text("删除这条记录") }
        }
    }

    if (showDeleteConfirm && entry != null) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            title = { Text("删除记录") },
            text = { Text("确定删除这条记录吗？删除后不可恢复。") },
            confirmButton = {
                TextButton(onClick = {
                    vm.deleteEntry(entry)
                    showDeleteConfirm = false
                    onBack()
                }) { Text("删除") }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteConfirm = false }) { Text("取消") }
            }
        )
    }
}

@Composable
private fun DetailItem(label: String, value: String?) {
    if (value == null) return
    Column {
        Text(label, style = MaterialTheme.typography.titleSmall)
        Spacer(Modifier.height(2.dp))
        Text(value, style = MaterialTheme.typography.bodyLarge)
    }
}
