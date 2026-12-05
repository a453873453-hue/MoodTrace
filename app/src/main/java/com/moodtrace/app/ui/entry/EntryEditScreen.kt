package com.moodtrace.app.ui.entry

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TimePicker
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.material3.rememberTimePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.moodtrace.app.data.DailyEntry
import com.moodtrace.app.ui.MoodTraceViewModel
import com.moodtrace.app.ui.dateStringOf
import com.moodtrace.app.ui.formatDateCn
import com.moodtrace.app.ui.localDateFromPickerMillis
import com.moodtrace.app.ui.localDateOf
import com.moodtrace.app.ui.pickerMillisFromLocalDate
import com.moodtrace.app.ui.theme.Energy
import com.moodtrace.app.ui.theme.Mood
import com.moodtrace.app.ui.theme.SleepQuality
import com.moodtrace.app.ui.todayString
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.util.UUID

/**
 * 新建 / 修改记录页：情绪、睡眠、精力、日记。
 * 保存规则：所有字段允许为空，至少填写一项即可保存；
 * 修改历史记录时不改变原始创建时间（createdAt 保留）。
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EntryEditScreen(
    vm: MoodTraceViewModel,
    initialDate: String?,
    entryId: String?,
    onDone: () -> Unit
) {
    val existing = entryId?.let { vm.entryById(it) }

    var date by remember { mutableStateOf(existing?.date ?: initialDate ?: todayString()) }
    var mood by remember { mutableStateOf(existing?.mood) }
    var energy by remember { mutableStateOf(existing?.energy) }
    var sleepStartMin by remember { mutableStateOf(existing?.sleepStart?.toMinutesOfDay()) }
    var sleepEndMin by remember { mutableStateOf(existing?.sleepEnd?.toMinutesOfDay()) }
    var durationText by remember {
        mutableStateOf(existing?.sleepDuration?.toString() ?: "")
    }
    var sleepQuality by remember { mutableStateOf(existing?.sleepQuality) }
    var nightAwakening by remember { mutableStateOf(existing?.nightAwakening) }
    var diary by remember { mutableStateOf(existing?.diaryText ?: "") }
    var notes by remember { mutableStateOf(existing?.notes ?: "") }

    var showDatePicker by remember { mutableStateOf(false) }
    var showDeleteConfirm by remember { mutableStateOf(false) }
    var timePickTarget by remember { mutableStateOf<TimeTarget?>(null) }

    // 入睡/起床时间变化时自动计算睡眠时长（允许手动调整）
    fun recalcDuration() {
        val s = sleepStartMin
        val e = sleepEndMin
        if (s != null && e != null) {
            var diff = e - s
            if (diff <= 0) diff += 24 * 60 // 跨夜：起床时间晚于入睡时间的次日
            durationText = diff.toString()
        }
    }

    val hasContent = mood != null || energy != null || sleepStartMin != null ||
        sleepEndMin != null || durationText.isNotBlank() || sleepQuality != null ||
        nightAwakening != null || diary.isNotBlank() || notes.isNotBlank()

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(if (existing == null) "新建记录" else "修改记录") },
                navigationIcon = {
                    TextButton(onClick = onDone) {
                        Icon(
                            Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "返回"
                        )
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // 日期（支持补录历史日期）
            Column {
                Text("记录日期", style = MaterialTheme.typography.titleSmall)
                Spacer(Modifier.height(4.dp))
                OutlinedButton(onClick = { showDatePicker = true }) {
                    Text(formatDateCn(date))
                }
            }

            // 情绪（1-5 级，仅代表主观感受，不代表临床诊断）
            RatingSection(
                title = "今日情绪",
                labels = Mood.labels,
                selected = mood,
                onSelect = { level -> mood = if (mood == level) null else level }
            )
            Text(
                text = "情绪评分仅代表当天主观感受，不代表临床诊断或疾病严重程度。",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            // 睡眠
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("睡眠", style = MaterialTheme.typography.titleSmall)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = { timePickTarget = TimeTarget.SleepStart }) {
                        Text("入睡 ${sleepStartMin?.toTimeText() ?: "--:--"}")
                    }
                    OutlinedButton(onClick = { timePickTarget = TimeTarget.SleepEnd }) {
                        Text("起床 ${sleepEndMin?.toTimeText() ?: "--:--"}")
                    }
                }
                OutlinedTextField(
                    value = durationText,
                    onValueChange = { durationText = it.filter(Char::isDigit) },
                    label = { Text("睡眠时长（分钟，可手动调整）") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                RatingSection(
                    title = "睡眠质量",
                    labels = SleepQuality.labels,
                    selected = sleepQuality,
                    onSelect = { level -> sleepQuality = if (sleepQuality == level) null else level }
                )
                Text("是否存在夜间醒来", style = MaterialTheme.typography.titleSmall)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(
                        selected = nightAwakening == true,
                        onClick = { nightAwakening = if (nightAwakening == true) null else true },
                        label = { Text("是") }
                    )
                    FilterChip(
                        selected = nightAwakening == false,
                        onClick = { nightAwakening = if (nightAwakening == false) null else false },
                        label = { Text("否") }
                    )
                }
            }

            // 精力（1-5 级；精力旺盛不应自动被解释为病理性状态）
            RatingSection(
                title = "今日精力",
                labels = Energy.labels,
                selected = energy,
                onSelect = { level -> energy = if (energy == level) null else level }
            )

            OutlinedTextField(
                value = notes,
                onValueChange = { notes = it },
                label = { Text("补充备注（选填）") },
                modifier = Modifier.fillMaxWidth(),
                minLines = 2
            )

            // 日记正文
            OutlinedTextField(
                value = diary,
                onValueChange = { diary = it },
                label = { Text("日记") },
                placeholder = { Text("今天有什么事情值得记录？可以写下你的感受，也可以什么都不写。") },
                modifier = Modifier.fillMaxWidth(),
                minLines = 4
            )

            Button(
                onClick = {
                    val now = System.currentTimeMillis()
                    val entryDate = localDateOf(date)
                    val entry = DailyEntry(
                        id = existing?.id ?: UUID.randomUUID().toString(),
                        date = date,
                        createdAt = existing?.createdAt ?: now,
                        updatedAt = now,
                        mood = mood,
                        energy = energy,
                        sleepStart = sleepStartMin?.toMillis(entryDate),
                        sleepEnd = sleepEndMin?.toMillis(entryDate),
                        sleepDuration = durationText.toIntOrNull(),
                        sleepQuality = sleepQuality,
                        nightAwakening = nightAwakening,
                        diaryText = diary.ifBlank { null },
                        notes = notes.ifBlank { null }
                    )
                    vm.saveEntry(entry)
                    onDone()
                },
                enabled = hasContent,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("保存")
            }

            if (existing != null) {
                OutlinedButton(
                    onClick = { showDeleteConfirm = true },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("删除这条记录")
                }
            }
        }
    }

    if (showDatePicker) {
        val state = rememberDatePickerState(
            initialSelectedDateMillis = pickerMillisFromLocalDate(localDateOf(date))
        )
        DatePickerDialog(
            onDismissRequest = { showDatePicker = false },
            confirmButton = {
                TextButton(onClick = {
                    state.selectedDateMillis?.let { date = dateStringOf(localDateFromPickerMillis(it)) }
                    showDatePicker = false
                }) { Text("确定") }
            },
            dismissButton = {
                TextButton(onClick = { showDatePicker = false }) { Text("取消") }
            }
        ) {
            DatePicker(state = state)
        }
    }

    timePickTarget?.let { target ->
        val initial = when (target) {
            TimeTarget.SleepStart -> sleepStartMin
            TimeTarget.SleepEnd -> sleepEndMin
        } ?: LocalTime.now().hour * 60 + LocalTime.now().minute
        val state = rememberTimePickerState(
            initialHour = initial / 60,
            initialMinute = initial % 60
        )
        AlertDialog(
            onDismissRequest = { timePickTarget = null },
            confirmButton = {
                TextButton(onClick = {
                    val minutes = state.hour * 60 + state.minute
                    when (target) {
                        TimeTarget.SleepStart -> sleepStartMin = minutes
                        TimeTarget.SleepEnd -> sleepEndMin = minutes
                    }
                    recalcDuration()
                    timePickTarget = null
                }) { Text("确定") }
            },
            dismissButton = {
                TextButton(onClick = { timePickTarget = null }) { Text("取消") }
            },
            text = { TimePicker(state = state) }
        )
    }

    if (showDeleteConfirm && existing != null) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            title = { Text("删除记录") },
            text = { Text("确定删除这条记录吗？删除后不可恢复。") },
            confirmButton = {
                TextButton(onClick = {
                    vm.deleteEntry(existing)
                    showDeleteConfirm = false
                    onDone()
                }) { Text("删除") }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteConfirm = false }) { Text("取消") }
            }
        )
    }
}

private enum class TimeTarget { SleepStart, SleepEnd }

/** 五级评分选择行；再次点击已选项可取消 */
@Composable
private fun RatingSection(
    title: String,
    labels: List<String>,
    selected: Int?,
    onSelect: (Int) -> Unit
) {
    Column {
        Text(title, style = MaterialTheme.typography.titleSmall)
        Spacer(Modifier.height(4.dp))
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            labels.forEachIndexed { index, label ->
                FilterChip(
                    selected = selected == index + 1,
                    onClick = { onSelect(index + 1) },
                    label = { Text("${index + 1} $label") }
                )
            }
        }
    }
}

private fun Long.toMinutesOfDay(): Int {
    val t = Instant.ofEpochMilli(this).atZone(ZoneId.systemDefault()).toLocalTime()
    return t.hour * 60 + t.minute
}

private fun Int.toTimeText(): String = "%02d:%02d".format(this / 60, this % 60)

private fun Int.toMillis(date: LocalDate): Long =
    date.atTime(LocalTime.of(this / 60, this % 60))
        .atZone(ZoneId.systemDefault())
        .toInstant()
        .toEpochMilli()
