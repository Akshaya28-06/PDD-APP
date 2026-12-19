package com.example.pddapp.ui.theme

import android.app.Activity
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

private val LightColors = lightColorScheme(
    primary = GlassColors.RoyalBlue,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFDBEAFE),
    onPrimaryContainer = GlassColors.IceInk,
    secondary = GlassColors.CyanDeep,
    tertiary = GlassColors.SubtleViolet,
    background = GlassColors.IceBgTop,
    surface = Color.White,
    onBackground = GlassColors.IceInk,
    onSurface = GlassColors.IceInk
)

private val DarkColors = darkColorScheme(
    primary = GlassColors.CyanGlow,
    onPrimary = GlassColors.DeepNavy,
    primaryContainer = GlassColors.DarkBlue,
    onPrimaryContainer = GlassColors.SoftWhite,
    secondary = GlassColors.SubtleViolet,
    tertiary = Color(0xFF3B82F6),
    background = GlassColors.DeepNavy,
    surface = GlassColors.MidnightNavy,
    onBackground = GlassColors.SoftWhite,
    onSurface = GlassColors.SoftWhite
)

@Composable
fun PddAppTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    highContrast: Boolean = false,
    largeTapTargets: Boolean = false,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as? Activity)?.window
            if (window != null) {
                val controller = WindowCompat.getInsetsController(window, view)
                controller.isAppearanceLightStatusBars = !darkTheme
                controller.isAppearanceLightNavigationBars = !darkTheme
            }
        }
    }
    val supportsBlur = remember(context) { deviceSupportsBlur(context) }
    val glassTokens = remember(darkTheme, highContrast, largeTapTargets, supportsBlur) {
        createGlassTokens(
            isDark = darkTheme,
            highContrast = highContrast,
            largeTapTargets = largeTapTargets,
            supportsBlur = supportsBlur
        )
    }

    CompositionLocalProvider(LocalGlassTokens provides glassTokens) {
        MaterialTheme(
            colorScheme = if (darkTheme) DarkColors else LightColors,
            typography = Typography,
            content = content
        )
    }
}
