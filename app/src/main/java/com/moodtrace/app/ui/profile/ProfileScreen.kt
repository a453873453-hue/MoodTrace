package com.moodtrace.app.ui.profile

import android.content.Intent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.moodtrace.app.BuildConfig
import com.moodtrace.app.ui.MoodTraceViewModel
import com.moodtrace.app.ui.dateStringOf
import com.moodtrace.app.ui.formatTime
import com.moodtrace.app.ui.localDateFromPickerMillis
import com.moodtrace.app.ui.localDateOf
import com.moodtrace.app.ui.pickerMillisFromLocalDate
import com.moodtrace.app.ui.theme.Energy
import com.moodtrace.app.ui.theme.Mood
import com.moodtrace.app.ui.theme.SleepQuality
import com.moodtrace.app.ui.theme.ThemeMode
import com.moodtrace.app.ui.theme.themeModeFromString
import com.moodtrace.app.ui.todayString

/**
 * 我的：昵称、主题、数据管理与隐私说明。
 * 数据操作（删除全部 / 清除指定日期）均需二次确认。
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileScreen(vm: MoodTraceViewModel) {
    val profile by vm.profile.collectAsStateWithLifecycle()
    val entries by vm.entries.collectAsStateWithLifecycle()
    val context = LocalContext.current

    var nickname by remember(profile?.nickname) { mutableStateOf(profile?.nickname ?: "") }
    var showDeleteAllConfirm by remember { mutableStateOf(false) }
    var showDateClearPicker by remember { mutableStateOf(false) }
    var clearDate by remember { mutableStateOf<String?>(null) }
    var showClearConfirm by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        Text("我的", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)

        // 昵称
        Section(title = "昵称") {
            OutlinedTextField(
                value = nickname,
                onValueChange = { nickname = it },
                label = { Text("昵称") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            TextButton(onClick = { vm.updateNickname(nickname) }) { Text("保存昵称") }
        }

        // 主题
        Section(title = "主题") {
            val current = themeModeFromString(profile?.theme ?: "system")
            ThemeMode.entries.forEach { mode ->
                val label = when (mode) {
                    ThemeMode.SYSTEM -> "跟随系统"
                    ThemeMode.LIGHT -> "浅色"
                    ThemeMode.DARK -> "深色"
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    RadioButton(
                        selected = current == mode,
                        onClick = { vm.updateTheme(mode) }
                    )
                    Text(label, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }

        // 数据管理
        Section(title = "数据管理") {
            Text("记录总条数：${entries.size} 条", style = MaterialTheme.typography.bodyMedium)
            OutlinedButton(onClick = {
                val csv = buildCsv(entries)
                val intent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_SUBJECT, "MoodTrace 记录导出")
                    putExtra(Intent.EXTRA_TEXT, csv)
                }
                context.startActivity(Intent.createChooser(intent, "导出记录"))
            }, modifier = Modifier.fillMaxWidth()) { Text("导出全部记录（CSV）") }

            OutlinedButton(onClick = { showDateClearPicker = true }, modifier = Modifier.fillMaxWidth()) {
                Text("清除指定日期的记录")
            }
            OutlinedButton(onClick = { showDeleteAllConfirm = true }, modifier = Modifier.fillMaxWidth()) {
                Text("删除全部数据", color = MaterialTheme.colorScheme.error)
            }
        }

        // 隐私说明
        Section(title = "隐私说明") {
            Text(
                "所有记录仅保存在本设备本地，不上传至任何服务器；本应用不接入广告追踪或行为分析 SDK。\n\n" +
                    "本应用仅提供个人状态记录与数据整理功能，不构成医学诊断或治疗建议；具体诊断和治疗请由专业医疗人员完成。",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }

        // 关于
        Section(title = "关于") {
            Text("MoodTrace ${BuildConfig.VERSION_NAME}", style = MaterialTheme.typography.bodyMedium)
            Text(
                "个人状态记录与复诊辅助工具 · 个人编程练习项目",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }

    // 删除全部：二次确认
    if (showDeleteAllConfirm) {
        AlertDialog(
            onDismissRequest = { showDeleteAllConfirm = false },
            title = { Text("删除全部数据") },
            text = { Text("将删除全部 ${entries.size} 条记录，且不可恢复。确定继续吗？") },
            confirmButton = {
                TextButton(onClick = {
                    vm.deleteAll()
                    showDeleteAllConfirm = false
                }) { Text("全部删除", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteAllConfirm = false }) { Text("取消") }
            }
        )
    }

    // 清除指定日期：先选日期，再二次确认
    if (showDateClearPicker) {
        val state = rememberDatePickerState(
            initialSelectedDateMillis = pickerMillisFromLocalDate(localDateOf(todayString()))
        )
        DatePickerDialog(
            onDismissRequest = { showDateClearPicker = false },
            confirmButton = {
                TextButton(onClick = {
                    state.selectedDateMillis?.let {
                        clearDate = dateStringOf(localDateFromPickerMillis(it))
                    }
                    showDateClearPicker = false
                    if (clearDate != null) showClearConfirm = true
                }) { Text("确定") }
            },
            dismissButton = {
                TextButton(onClick = { showDateClearPicker = false }) { Text("取消") }
            }
        ) {
            DatePicker(state = state)
        }
    }

    if (showClearConfirm && clearDate != null) {
        val target = clearDate!!
        AlertDialog(
            onDismissRequest = { showClearConfirm = false },
            title = { Text("清除记录") },
            text = { Text("将删除 $target 的全部记录，且不可恢复。确定继续吗？") },
            confirmButton = {
                TextButton(onClick = {
                    vm.deleteByDate(target)
                    showClearConfirm = false
                    clearDate = null
                }) { Text("清除", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = {
                TextButton(onClick = { showClearConfirm = false; clearDate = null }) { Text("取消") }
            }
        )
    }
}

@Composable
private fun Section(title: String, content: @Composable () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
        content()
    }
}

/** 导出为 CSV 文本（UTF-8）。 */
private fun buildCsv(entries: List<com.moodtrace.app.data.DailyEntry>): String {
    val sb = StringBuilder()
    sb.appendLine("日期,创建时间,情绪,精力,入睡时间,起床时间,睡眠分钟,睡眠质量,夜间醒来,备注,日记")
    entries.forEach { e ->
        val mood = e.mood?.let { "${it}-${Mood.label(it)}" } ?: ""
        val energy = e.energy?.let { "${it}-${Energy.label(it)}" } ?: ""
        val quality = e.sleepQuality?.let { "${it}-${SleepQuality.label(it)}" } ?: ""
        val awakening = e.nightAwakening?.let { if (it) "是" else "否" } ?: ""
        listOf(
            e.date,
            formatTime(e.createdAt),
            mood, energy,
            e.sleepStart?.let { formatTime(it) } ?: "",
            e.sleepEnd?.let { formatTime(it) } ?: "",
            e.sleepDuration?.toString() ?: "",
            quality,
            awakening,
            e.notes.orEmpty().csvEscape(),
            e.diaryText.orEmpty().csvEscape()
        ).joinToString(",").let { sb.appendLine(it) }
    }
    return sb.toString()
}

private fun String.csvEscape(): String =
    if (contains(',') || contains('"') || contains('\n')) "\"${replace("\"", "\"\"")}\"" else this
