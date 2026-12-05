package com.moodtrace.app.ui

import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter

private val timeFormatter: DateTimeFormatter = DateTimeFormatter.ofPattern("HH:mm")
private val dateTimeFormatter: DateTimeFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")

/** yyyy-MM-dd <-> LocalDate */
fun localDateOf(date: String): LocalDate = LocalDate.parse(date)
fun dateStringOf(date: LocalDate): String = date.toString()

fun todayString(): String = LocalDate.now().toString()

/** DatePickerDialog 返回的是 UTC 当天 0 点的毫秒 */
fun localDateFromPickerMillis(millis: Long): LocalDate =
    Instant.ofEpochMilli(millis).atZone(ZoneOffset.UTC).toLocalDate()

fun pickerMillisFromLocalDate(date: LocalDate): Long =
    date.atStartOfDay(ZoneOffset.UTC).toInstant().toEpochMilli()

/** 毫秒 -> HH:mm */
fun formatTime(millis: Long): String =
    Instant.ofEpochMilli(millis).atZone(ZoneId.systemDefault()).format(timeFormatter)

/** 毫秒 -> yyyy-MM-dd HH:mm */
fun formatDateTime(millis: Long): String =
    Instant.ofEpochMilli(millis).atZone(ZoneId.systemDefault()).format(dateTimeFormatter)

/** "2026-12-05" -> "2026年12月5日 星期五" */
fun formatDateCn(date: String): String {
    val d = localDateOf(date)
    val weekday = when (d.dayOfWeek.value) {
        1 -> "星期一"; 2 -> "星期二"; 3 -> "星期三"; 4 -> "星期四"
        5 -> "星期五"; 6 -> "星期六"; else -> "星期日"
    }
    return "${d.year}年${d.monthValue}月${d.dayOfMonth}日 $weekday"
}

/** 分钟 -> "7小时30分钟" */
fun formatDuration(minutes: Int): String {
    val h = minutes / 60
    val m = minutes % 60
    return if (m == 0) "${h}小时" else "${h}小时${m}分钟"
}
