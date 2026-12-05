package com.moodtrace.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import androidx.navigation.NavType
import com.moodtrace.app.ui.MoodTraceViewModel
import com.moodtrace.app.ui.calendar.CalendarScreen
import com.moodtrace.app.ui.entry.EntryDetailScreen
import com.moodtrace.app.ui.entry.EntryEditScreen
import com.moodtrace.app.ui.home.HomeScreen
import com.moodtrace.app.ui.profile.ProfileScreen
import com.moodtrace.app.ui.stats.StatsScreen
import com.moodtrace.app.ui.theme.MoodTraceTheme
import com.moodtrace.app.ui.theme.themeModeFromString
import com.moodtrace.app.ui.todayString

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val vm: MoodTraceViewModel = viewModel()
            val profile by vm.profile.collectAsStateWithLifecycle()
            MoodTraceTheme(mode = themeModeFromString(profile?.theme ?: "system")) {
                AppRoot(vm)
            }
        }
    }
}

private data class NavItem(
    val route: String,
    val label: String,
    val icon: androidx.compose.ui.graphics.vector.ImageVector
)

private val topLevelItems = listOf(
    NavItem("home", "今日", Icons.Default.Home),
    NavItem("calendar", "日历", Icons.Default.DateRange),
    NavItem("stats", "统计", Icons.Default.List),
    NavItem("profile", "我的", Icons.Default.Person)
)

@Composable
fun AppRoot(vm: MoodTraceViewModel) {
    val nav = rememberNavController()
    val backStackEntry by nav.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination?.route
    val showBottomBar = currentRoute in topLevelItems.map { it.route }

    Scaffold(
        bottomBar = {
            if (showBottomBar) {
                NavigationBar {
                    topLevelItems.forEach { item ->
                        NavigationBarItem(
                            selected = currentRoute == item.route,
                            onClick = {
                                nav.navigate(item.route) {
                                    popUpTo("home") { saveState = true }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = { Icon(item.icon, contentDescription = item.label) },
                            label = { Text(item.label) }
                        )
                    }
                }
            }
        }
    ) { padding ->
        AppNavHost(nav = nav, vm = vm, modifier = Modifier.fillMaxSize().padding(padding))
    }
}

@Composable
private fun AppNavHost(nav: NavHostController, vm: MoodTraceViewModel, modifier: Modifier) {
    NavHost(navController = nav, startDestination = "home", modifier = modifier) {
        composable("home") {
            HomeScreen(
                vm = vm,
                onNewEntry = { nav.navigate("edit?date=${todayString()}") },
                onOpenEntry = { id -> nav.navigate("detail/$id") }
            )
        }
        composable("calendar") {
            CalendarScreen(
                vm = vm,
                onBackfill = { date -> nav.navigate("edit?date=$date") },
                onOpenEntry = { id -> nav.navigate("detail/$id") }
            )
        }
        composable("stats") {
            StatsScreen(vm = vm)
        }
        composable("profile") {
            ProfileScreen(vm = vm)
        }
        composable(
            route = "edit?date={date}&id={id}",
            arguments = listOf(
                navArgument("date") {
                    type = NavType.StringType
                    nullable = true
                    defaultValue = null
                },
                navArgument("id") {
                    type = NavType.StringType
                    nullable = true
                    defaultValue = null
                }
            )
        ) { entry ->
            val date = entry.arguments?.getString("date")
            val id = entry.arguments?.getString("id")
            EntryEditScreen(
                vm = vm,
                initialDate = date,
                entryId = id,
                onDone = { nav.popBackStack() }
            )
        }
        composable(
            route = "detail/{id}",
            arguments = listOf(navArgument("id") { type = NavType.StringType })
        ) { entry ->
            val id = entry.arguments?.getString("id") ?: return@composable
            EntryDetailScreen(
                vm = vm,
                entryId = id,
                onBack = { nav.popBackStack() },
                onEdit = { nav.navigate("edit?id=$id") }
            )
        }
    }
}
