package com.moodtrace.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

/**
 * 情绪等级（1-5）。评分仅代表用户的主观感受，
 * 不代表临床诊断或疾病严重程度。
 */
object Mood {
    val labels = listOf("非常低落", "有些低落", "平静", "比较愉快", "非常愉快")
    val descriptions = listOf(
        "明显的负面情绪或低落感",
        "情绪偏低，但仍能正常活动",
        "情绪相对稳定",
        "心情较好，积极感受较多",
        "明显愉悦或兴奋"
    )
    /** 日历着色建议：深蓝灰 / 浅蓝 / 浅灰 / 浅绿 / 浅黄 */
    val colors = listOf(
        Color(0xFF5B6B7C), // 1 非常低落：深蓝灰
        Color(0xFFA8C6DF), // 2 有些低落：浅蓝
        Color(0xFFC9CBCF), // 3 平静：浅灰
        Color(0xFFA5D6A7), // 4 比较愉快：浅绿
        Color(0xFFF6DC8F)  // 5 非常愉快：浅黄
    )

    fun label(level: Int): String = labels.getOrElse(level - 1) { "" }
    fun color(level: Int): Color = colors.getOrElse(level - 1) { Color.Transparent }
}

/**
 * 精力评分（1-5）。精力旺盛不应自动被解释为病理性状态。
 */
object Energy {
    val labels = listOf("非常疲惫", "比较疲惫", "一般", "精力充足", "精力异常旺盛")
    fun label(level: Int): String = labels.getOrElse(level - 1) { "" }
}

/** 睡眠质量（1-5） */
object SleepQuality {
    val labels = listOf("很差", "较差", "一般", "较好", "很好")
    fun label(level: Int): String = labels.getOrElse(level - 1) { "" }
}

enum class ThemeMode { SYSTEM, LIGHT, DARK }

fun themeModeFromString(value: String): ThemeMode = when (value) {
    "light" -> ThemeMode.LIGHT
    "dark" -> ThemeMode.DARK
    else -> ThemeMode.SYSTEM
}

fun ThemeMode.toStorage(): String = when (this) {
    ThemeMode.SYSTEM -> "system"
    ThemeMode.LIGHT -> "light"
    ThemeMode.DARK -> "dark"
}

private val LightColors = lightColorScheme(
    primary = Color(0xFF5E7A6E),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFE3EFE7),
    onPrimaryContainer = Color(0xFF234034),
    secondary = Color(0xFF8A9B8E),
    onSecondary = Color(0xFFFFFFFF),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF2C2F2D),
    surfaceVariant = Color(0xFFF0EFEA),
    onSurfaceVariant = Color(0xFF5A5C58),
    background = Color(0xFFFBFAF7),
    onBackground = Color(0xFF2C2F2D),
    outline = Color(0xFFC4C6C0)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFFA9C4B4),
    onPrimary = Color(0xFF234034),
    primaryContainer = Color(0xFF3A5549),
    onPrimaryContainer = Color(0xFFC5E0D1),
    secondary = Color(0xFFB0BBAF),
    onSecondary = Color(0xFF222723),
    surface = Color(0xFF222522),
    onSurface = Color(0xFFE1E3DF),
    surfaceVariant = Color(0xFF303330),
    onSurfaceVariant = Color(0xFFC1C3BD),
    background = Color(0xFF191B19),
    onBackground = Color(0xFFE1E3DF),
    outline = Color(0xFF5A5C58)
)

private val AppTypography = Typography()

@Composable
fun MoodTraceTheme(mode: ThemeMode, content: @Composable () -> Unit) {
    val dark = when (mode) {
        ThemeMode.SYSTEM -> isSystemInDarkTheme()
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
    }
    MaterialTheme(
        colorScheme = if (dark) DarkColors else LightColors,
        typography = AppTypography,
        content = content
    )
}
