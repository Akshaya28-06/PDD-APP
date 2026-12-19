package com.example.pddapp.ui.theme

import android.app.ActivityManager
import android.content.Context
import android.os.Build
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * Cohesive design-token system for the Liquid Glass visual language.
 */
object GlassColors {
    // Core Palette: Deep Navy, Dark Blue, Cyan, Soft White, Subtle Violet
    val DeepNavy = Color(0xFF050D1E)
    val MidnightNavy = Color(0xFF0A1733)
    val DarkBlue = Color(0xFF0F2552)
    val RoyalBlue = Color(0xFF1D4ED8)
    val CyanGlow = Color(0xFF22D3EE)
    val CyanDeep = Color(0xFF06B6D4)
    val SubtleViolet = Color(0xFF8B5CF6)
    val IndigoAccent = Color(0xFF6366F1)
    val SoftWhite = Color(0xFFF8FAFC)
    val MutedSlate = Color(0xFF94A3B8)

    // Light Theme Equivalents
    val IceBgTop = Color(0xFFF0F6FF)
    val IceBgBottom = Color(0xFFE0ECFF)
    val IceInk = Color(0xFF0A1733)
    val IceSlate = Color(0xFF475569)

    // Semantic
    val Success = Color(0xFF10B981)
    val Warning = Color(0xFFF59E0B)
    val Danger = Color(0xFFEF4444)
    val DangerDeep = Color(0xFFB91C1C)
}

@Immutable
data class GlassTokens(
    val isDark: Boolean,
    val highContrast: Boolean,
    val supportsBlur: Boolean,
    val largeTapTargets: Boolean,
    val bgTop: Color,
    val bgMid: Color,
    val bgBottom: Color,
    val surfaceColor: Color,
    val surfaceElevated: Color,
    val borderTop: Color,
    val borderBottom: Color,
    val highlight: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val accentCyan: Color,
    val accentViolet: Color,
    val accentBlue: Color,
    val blurRadius: Dp,
    val cornerXs: Dp = 10.dp,
    val cornerSm: Dp = 14.dp,
    val cornerMd: Dp = 20.dp,
    val cornerLg: Dp = 26.dp,
    val cornerXl: Dp = 32.dp,
    val spaceXs: Dp = 4.dp,
    val spaceSm: Dp = 8.dp,
    val spaceMd: Dp = 12.dp,
    val spaceLg: Dp = 16.dp,
    val spaceXl: Dp = 24.dp,
    val elevationSoft: Dp = 8.dp,
    val elevationMedium: Dp = 14.dp,
    val elevationFloating: Dp = 20.dp,
    val animFastMs: Int = 160,
    val animNormalMs: Int = 280,
    val animSlowMs: Int = 450,
    val minButtonHeight: Dp = if (largeTapTargets) 58.dp else 50.dp
)

fun createGlassTokens(
    isDark: Boolean = true,
    highContrast: Boolean = false,
    largeTapTargets: Boolean = false,
    supportsBlur: Boolean = true
): GlassTokens {
    return if (isDark) {
        GlassTokens(
            isDark = true,
            highContrast = highContrast,
            supportsBlur = supportsBlur && !highContrast,
            largeTapTargets = largeTapTargets,
            bgTop = GlassColors.DeepNavy,
            bgMid = GlassColors.MidnightNavy,
            bgBottom = GlassColors.DarkBlue,
            surfaceColor = if (highContrast) Color(0xFF0E1D3D).copy(alpha = 0.94f) else Color.White.copy(alpha = 0.09f),
            surfaceElevated = if (highContrast) Color(0xFF152954).copy(alpha = 0.98f) else Color.White.copy(alpha = 0.14f),
            borderTop = if (highContrast) GlassColors.CyanGlow.copy(alpha = 0.7f) else Color.White.copy(alpha = 0.28f),
            borderBottom = if (highContrast) Color.White.copy(alpha = 0.45f) else Color.White.copy(alpha = 0.07f),
            highlight = Color.White.copy(alpha = if (highContrast) 0.22f else 0.14f),
            textPrimary = GlassColors.SoftWhite,
            textSecondary = if (highContrast) Color(0xFFCBD5E1) else GlassColors.MutedSlate,
            accentCyan = GlassColors.CyanGlow,
            accentViolet = GlassColors.SubtleViolet,
            accentBlue = Color(0xFF3B82F6),
            blurRadius = if (supportsBlur && !highContrast) 16.dp else 0.dp
        )
    } else {
        GlassTokens(
            isDark = false,
            highContrast = highContrast,
            supportsBlur = supportsBlur && !highContrast,
            largeTapTargets = largeTapTargets,
            bgTop = GlassColors.IceBgTop,
            bgMid = Color(0xFFE8F1FF),
            bgBottom = GlassColors.IceBgBottom,
            surfaceColor = if (highContrast) Color.White else Color.White.copy(alpha = 0.72f),
            surfaceElevated = if (highContrast) Color.White else Color.White.copy(alpha = 0.88f),
            borderTop = if (highContrast) GlassColors.IceInk.copy(alpha = 0.55f) else Color.White.copy(alpha = 0.92f),
            borderBottom = if (highContrast) GlassColors.IceInk.copy(alpha = 0.3f) else Color(0xFFBFDBFE).copy(alpha = 0.65f),
            highlight = Color.White.copy(alpha = 0.55f),
            textPrimary = GlassColors.IceInk,
            textSecondary = if (highContrast) GlassColors.IceInk.copy(alpha = 0.85f) else GlassColors.IceSlate,
            accentCyan = GlassColors.CyanDeep,
            accentViolet = GlassColors.SubtleViolet,
            accentBlue = GlassColors.RoyalBlue,
            blurRadius = if (supportsBlur && !highContrast) 14.dp else 0.dp
        )
    }
}

fun deviceSupportsBlur(context: Context): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return false
    val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
    return am?.isLowRamDevice != true
}

val LocalGlassTokens = staticCompositionLocalOf { createGlassTokens(isDark = true) }
