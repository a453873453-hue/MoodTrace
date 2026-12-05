package com.moodtrace.app.ui.stats

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.moodtrace.app.ui.MoodTraceViewModel

/**
 * 统计页：P0 提供基础概览；7/30/90 天趋势分析、
 * 情绪/睡眠/精力统计图与复诊报告将在 V1.1 提供。
 */
@Composable
fun StatsScreen(vm: MoodTraceViewModel) {
    val entries by vm.entries.collectAsStateWithLifecycle()
    val recordDays = entries.map { it.date }.toSet().size

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("统计", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)

        Card(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                StatRow("记录总天数", "${recordDays} 天")
                StatRow("记录总条数", "${entries.size} 条")
                StatRow(
                    "最近一次记录",
                    entries.maxByOrNull { it.createdAt }?.date?.replace('-', '/') ?: "暂无"
                )
            }
        }

        Text(
            text = "情绪趋势图、睡眠统计、精力统计与复诊报告将在 V1.1 提供。统计仅使用实际填写的数据，未记录的日期不被视为正常状态。",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
private fun StatRow(label: String, value: String) {
    androidx.compose.foundation.layout.Row(
        modifier = androidx.compose.ui.Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, style = MaterialTheme.typography.bodyMedium)
        Text(value, style = MaterialTheme.typography.bodyMedium)
    }
}
