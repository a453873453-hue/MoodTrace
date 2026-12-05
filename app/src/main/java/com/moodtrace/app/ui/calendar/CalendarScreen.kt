package com.moodtrace.app.ui.calendar

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.moodtrace.app.data.DailyEntry
import com.moodtrace.app.ui.MoodTraceViewModel
import com.moodtrace.app.ui.dateStringOf
import com.moodtrace.app.ui.formatTime
import com.moodtrace.app.ui.localDateOf
import com.moodtrace.app.ui.theme.Mood
import com.moodtrace.app.ui.todayString
import java.time.LocalDate
import java.time.YearMonth

private val weekdays = listOf("一", "二", "三", "四", "五", "六", "日")

/**
 * 日历页：月历形式回顾历史状态。
 * 日期格子按当日最后一次记录的情绪等级着色；无记录日期不着色。
 * 多条记录时展示全部，并支持补录。
 */
@Composable
fun CalendarScreen(
    vm: MoodTraceViewModel,
    onBackfill: (String) -> Unit,
    onOpenEntry: (String) -> Unit
) {
    val entries by vm.entries.collectAsStateWithLifecycle()
    var month by remember { mutableStateOf(YearMonth.now()) }
    var selectedDate by remember { mutableStateOf(todayString()) }

    val latestByDate: Map<String, DailyEntry> = remember(entries) {
        entries.groupBy { it.date }
            .mapValues { (_, list) -> list.maxByOrNull { it.createdAt }!! }
    }
    val selectedEntries = entries.filter { it.date == selectedDate }.sortedBy { it.createdAt }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 月份切换
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = { month = month.minusMonths(1) }) {
                Icon(Icons.AutoMirrored.Filled.KeyboardArrowLeft, contentDescription = "上一月")
            }
            Text(
                "${month.year}年${month.monthValue}月",
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Bold
            )
            IconButton(onClick = { month = month.plusMonths(1) }) {
                Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = "下一月")
            }
        }

        // 星期表头（周一开头）
        Row(modifier = Modifier.fillMaxWidth()) {
            weekdays.forEach { day ->
                Text(
                    text = day,
                    modifier = Modifier.weight(1f),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center
                )
            }
        }

        // 月历格子：周一对齐的首日偏移 + 当月天数
        val firstOfMonth = month.atDay(1)
        val offset = firstOfMonth.dayOfWeek.value - 1 // 周一 = 0
        val cells: List<LocalDate?> = buildList {
            repeat(offset) { add(null) }
            repeat(month.lengthOfMonth()) { add(firstOfMonth.plusDays(it.toLong())) }
        }

        LazyVerticalGrid(
            columns = GridCells.Fixed(7),
            modifier = Modifier.fillMaxWidth().aspectRatio(7f / (kotlin.math.ceil(cells.size / 7f)).coerceAtLeast(1f)),
            verticalArrangement = Arrangement.spacedBy(4.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            items(cells) { day ->
                DayCell(
                    day = day,
                    latest = day?.let { latestByDate[dateStringOf(it)] },
                    isSelected = day?.toString() == selectedDate,
                    onClick = {
                        day?.let { selectedDate = dateStringOf(it) }
                    }
                )
            }
        }

        Spacer(Modifier.height(4.dp))
        Text(
            text = "${selectedDate.replace('-', '/')} 的记录",
            style = MaterialTheme.typography.titleSmall
        )

        Column(modifier = Modifier.verticalScroll(rememberScrollState()).weight(1f)) {
            if (selectedEntries.isEmpty()) {
                Text(
                    text = "这一天还没有记录。",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            } else {
                selectedEntries.forEach { entry ->
                    Card(
                        onClick = { onOpenEntry(entry.id) },
                        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            val moodColor = entry.mood?.let { Mood.color(it) } ?: Color.LightGray
                            Box(
                                modifier = Modifier
                                    .height(12.dp)
                                    .aspectRatio(1f)
                                    .background(moodColor, androidx.compose.foundation.shape.CircleShape)
                            )
                            Column {
                                Text(formatTime(entry.createdAt), style = MaterialTheme.typography.bodySmall)
                                Text(
                                    entry.mood?.let { Mood.label(it) } ?: "未选择情绪",
                                    style = MaterialTheme.typography.bodyMedium
                                )
                            }
                        }
                    }
                }
            }
            // 无记录日期允许补录；有记录也可继续补录
            TextButton(onClick = { onBackfill(selectedDate) }) {
                Text(if (selectedEntries.isEmpty()) "补录这一天" else "再补录一条")
            }
        }
    }
}

@Composable
private fun DayCell(
    day: LocalDate?,
    latest: DailyEntry?,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    if (day == null) {
        Box(modifier = Modifier.aspectRatio(1f))
        return
    }
    val moodColor = latest?.mood?.let { Mood.color(it) } ?: Color.Transparent
    val background = when {
        isSelected -> MaterialTheme.colorScheme.primary
        latest != null -> moodColor
        else -> MaterialTheme.colorScheme.surfaceVariant
    }
    val textColor = when {
        isSelected -> MaterialTheme.colorScheme.onPrimary
        else -> MaterialTheme.colorScheme.onSurface
    }
    Card(
        onClick = onClick,
        modifier = Modifier.aspectRatio(1f),
        colors = androidx.compose.material3.CardDefaults.cardColors(containerColor = background)
    ) {
        Box(
            modifier = Modifier.fillMaxSize(),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = day.dayOfMonth.toString(),
                style = MaterialTheme.typography.bodyMedium,
                color = textColor
            )
        }
    }
}
