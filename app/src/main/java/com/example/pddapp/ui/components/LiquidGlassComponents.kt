package com.example.pddapp.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.pddapp.ui.theme.GlassColors
import com.example.pddapp.ui.theme.LocalGlassTokens

/**
 * Ambient Liquid Glass backdrop with deep navy/dark-blue gradients and subtle cyan/violet glow orbs.
 * Avoids heavy per-frame blur on low-end devices.
 */
@Composable
fun GlassBackground(
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit
) {
    val tokens = LocalGlassTokens.current
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(tokens.bgTop, tokens.bgMid, tokens.bgBottom)
                )
            )
    ) {
        // Subtle ambient orbs (pure radial gradient, zero GPU blur cost)
        Box(
            Modifier
                .size(300.dp)
                .offset(x = (-80).dp, y = (-60).dp)
                .background(
                    Brush.radialGradient(
                        listOf(
                            tokens.accentCyan.copy(alpha = if (tokens.isDark) 0.16f else 0.18f),
                            Color.Transparent
                        )
                    ),
                    CircleShape
                )
        )
        Box(
            Modifier
                .size(320.dp)
                .align(Alignment.BottomEnd)
                .offset(x = 90.dp, y = 80.dp)
                .background(
                    Brush.radialGradient(
                        listOf(
                            tokens.accentViolet.copy(alpha = if (tokens.isDark) 0.18f else 0.14f),
                            Color.Transparent
                        )
                    ),
                    CircleShape
                )
        )
        content()
    }
}

/**
 * Frosted Liquid Glass card with layered translucency, thin reflective gradient border,
 * and optional interactive press scale.
 */
@Composable
fun GlassCard(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(LocalGlassTokens.current.cornerLg),
    elevated: Boolean = false,
    accentTint: Color? = null,
    onClick: (() -> Unit)? = null,
    contentPadding: PaddingValues = PaddingValues(18.dp),
    content: @Composable ColumnScope.() -> Unit
) {
    val tokens = LocalGlassTokens.current
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed && onClick != null) 0.98f else 1f,
        animationSpec = spring(stiffness = 500f),
        label = "glassCardScale"
    )

    val baseSurface = if (elevated) tokens.surfaceElevated else tokens.surfaceColor
    val bgBrush = if (accentTint != null) {
        Brush.linearGradient(
            listOf(
                accentTint.copy(alpha = if (tokens.isDark) 0.22f else 0.16f),
                baseSurface
            )
        )
    } else {
        Brush.verticalGradient(
            listOf(
                tokens.highlight,
                baseSurface
            )
        )
    }

    val borderBrush = Brush.verticalGradient(
        listOf(
            accentTint?.copy(alpha = 0.45f) ?: tokens.borderTop,
            tokens.borderBottom
        )
    )

    Column(
        modifier = modifier
            .graphicsLayer { scaleX = scale; scaleY = scale }
            .shadow(
                elevation = if (elevated) tokens.elevationMedium else tokens.elevationSoft,
                shape = shape,
                spotColor = (accentTint ?: tokens.accentCyan).copy(alpha = 0.18f),
                ambientColor = Color.Black.copy(alpha = 0.25f)
            )
            .clip(shape)
            .background(bgBrush)
            .border(BorderStroke(1.dp, borderBrush), shape)
            .then(
                if (onClick != null) {
                    Modifier.clickable(
                        interactionSource = interactionSource,
                        indication = null,
                        onClick = onClick
                    )
                } else Modifier
            )
            .padding(contentPadding),
        content = content
    )
}

/**
 * Liquid Glass action button with gradient fill, reflective border, loading state, and tap-target sizing.
 */
@Composable
fun GlassButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    primary: Boolean = true,
    danger: Boolean = false,
    enabled: Boolean = true,
    loading: Boolean = false,
    leadingIcon: String? = null
) {
    val tokens = LocalGlassTokens.current
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed && enabled && !loading) 0.97f else 1f,
        animationSpec = spring(stiffness = 600f),
        label = "glassBtnScale"
    )

    val shape = RoundedCornerShape(tokens.cornerMd)
    val bgBrush = when {
        danger -> Brush.horizontalGradient(listOf(GlassColors.Danger, GlassColors.DangerDeep))
        primary -> Brush.horizontalGradient(listOf(tokens.accentBlue, tokens.accentViolet))
        else -> Brush.verticalGradient(listOf(tokens.surfaceElevated, tokens.surfaceColor))
    }
    val contentColor = when {
        danger || primary -> Color.White
        else -> tokens.textPrimary
    }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = tokens.minButtonHeight)
            .graphicsLayer {
                scaleX = scale
                scaleY = scale
                alpha = if (enabled) 1f else 0.5f
            }
            .shadow(
                elevation = if (primary || danger) tokens.elevationSoft else 0.dp,
                shape = shape,
                spotColor = (if (danger) GlassColors.Danger else tokens.accentCyan).copy(alpha = 0.35f)
            )
            .clip(shape)
            .background(bgBrush)
            .border(
                1.dp,
                Brush.verticalGradient(listOf(Color.White.copy(alpha = 0.35f), Color.White.copy(alpha = 0.08f))),
                shape
            )
            .clickable(enabled = enabled && !loading, interactionSource = interactionSource, indication = null, onClick = onClick)
            .padding(horizontal = 20.dp, vertical = 14.dp),
        contentAlignment = Alignment.Center
    ) {
        if (loading) {
            CircularProgressIndicator(
                modifier = Modifier.size(22.dp),
                color = contentColor,
                strokeWidth = 2.5.dp
            )
        } else {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                if (leadingIcon != null) {
                    Text(leadingIcon, fontSize = 16.sp, color = contentColor)
                    Spacer(Modifier.width(8.dp))
                }
                Text(
                    text = text,
                    color = contentColor,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}

/**
 * Floating Liquid Glass header with back button, title, subtitle, and optional trailing action.
 */
@Composable
fun GlassHeader(
    title: String,
    subtitle: String? = null,
    onBack: (() -> Unit)? = null,
    trailing: (@Composable () -> Unit)? = null
) {
    val tokens = LocalGlassTokens.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (onBack != null) {
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(tokens.surfaceElevated)
                    .border(1.dp, tokens.borderTop, CircleShape)
                    .clickable(onClick = onBack),
                contentAlignment = Alignment.Center
            ) {
                Text("←", color = tokens.textPrimary, fontSize = 19.sp, fontWeight = FontWeight.Bold)
            }
            Spacer(Modifier.width(12.dp))
        }
        Column(Modifier.weight(1f)) {
            Text(
                text = title,
                color = tokens.textPrimary,
                fontSize = 22.sp,
                fontWeight = FontWeight.ExtraBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            if (!subtitle.isNullOrBlank()) {
                Text(
                    text = subtitle,
                    color = tokens.textSecondary,
                    fontSize = 12.sp,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
        if (trailing != null) {
            Spacer(Modifier.width(8.dp))
            trailing()
        }
    }
}

data class GlassNavItem(
    val index: Int,
    val label: String,
    val icon: String
)

/**
 * Floating Liquid Glass bottom navigation bar.
 */
@Composable
fun GlassNavigationBar(
    items: List<GlassNavItem>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier
) {
    val tokens = LocalGlassTokens.current
    val shape = RoundedCornerShape(28.dp)
    Box(
        modifier = modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(horizontal = 16.dp, vertical = 12.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(tokens.elevationFloating, shape, spotColor = tokens.accentCyan.copy(alpha = 0.25f))
                .clip(shape)
                .background(
                    Brush.verticalGradient(
                        listOf(
                            if (tokens.isDark) Color(0xFF12264F).copy(alpha = 0.92f) else Color.White.copy(alpha = 0.92f),
                            if (tokens.isDark) Color(0xFF0A1733).copy(alpha = 0.96f) else Color(0xFFF0F6FF).copy(alpha = 0.96f)
                        )
                    )
                )
                .border(1.dp, tokens.borderTop, shape)
                .padding(horizontal = 8.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            items.forEach { item ->
                val selected = item.index == selectedIndex
                val pillColor by animateColorAsState(
                    targetValue = if (selected) tokens.accentCyan.copy(alpha = if (tokens.isDark) 0.22f else 0.16f) else Color.Transparent,
                    animationSpec = tween(tokens.animFastMs),
                    label = "navPill"
                )
                val textColor by animateColorAsState(
                    targetValue = if (selected) tokens.accentCyan else tokens.textSecondary,
                    animationSpec = tween(tokens.animFastMs),
                    label = "navText"
                )
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(20.dp))
                        .background(pillColor)
                        .clickable { onSelect(item.index) }
                        .padding(vertical = 8.dp, horizontal = 4.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(item.icon, fontSize = 18.sp, color = textColor)
                    Spacer(Modifier.height(2.dp))
                    Text(
                        text = item.label,
                        fontSize = 10.sp,
                        fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                        color = textColor,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}

/**
 * Liquid Glass text input field with focus glow, error display, and optional password toggle.
 */
@Composable
fun GlassInput(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    placeholder: String = "",
    modifier: Modifier = Modifier,
    isPassword: Boolean = false,
    keyboardType: KeyboardType = KeyboardType.Text,
    singleLine: Boolean = true,
    errorText: String? = null
) {
    val tokens = LocalGlassTokens.current
    var passwordVisible by remember { mutableStateOf(false) }

    Column(modifier = modifier.fillMaxWidth()) {
        Text(
            text = label,
            fontSize = 11.sp,
            fontWeight = FontWeight.SemiBold,
            color = tokens.textSecondary,
            modifier = Modifier.padding(bottom = 6.dp, start = 4.dp)
        )
        OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            placeholder = {
                Text(
                    placeholder,
                    fontSize = 13.sp,
                    color = tokens.textSecondary.copy(alpha = 0.6f)
                )
            },
            visualTransformation = if (isPassword && !passwordVisible) PasswordVisualTransformation() else VisualTransformation.None,
            trailingIcon = if (isPassword) {
                {
                    TextButton(onClick = { passwordVisible = !passwordVisible }) {
                        Text(
                            if (passwordVisible) "Hide" else "Show",
                            fontSize = 11.sp,
                            color = tokens.accentCyan
                        )
                    }
                }
            } else null,
            keyboardOptions = KeyboardOptions(
                keyboardType = if (isPassword) KeyboardType.Password else keyboardType
            ),
            singleLine = singleLine,
            isError = errorText != null,
            shape = RoundedCornerShape(tokens.cornerSm),
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = tokens.textPrimary,
                unfocusedTextColor = tokens.textPrimary,
                focusedContainerColor = tokens.surfaceElevated,
                unfocusedContainerColor = tokens.surfaceColor,
                focusedBorderColor = tokens.accentCyan,
                unfocusedBorderColor = tokens.borderTop,
                errorBorderColor = GlassColors.Danger,
                cursorColor = tokens.accentCyan
            ),
            modifier = Modifier.fillMaxWidth()
        )
        if (!errorText.isNullOrBlank()) {
            Text(
                text = errorText,
                color = GlassColors.Danger,
                fontSize = 11.sp,
                modifier = Modifier.padding(top = 4.dp, start = 4.dp)
            )
        }
    }
}

/**
 * Liquid Glass segmented tab bar.
 */
@Composable
fun GlassTabBar(
    tabs: List<String>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier
) {
    val tokens = LocalGlassTokens.current
    val shape = RoundedCornerShape(tokens.cornerMd)
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(tokens.surfaceColor)
            .border(1.dp, tokens.borderTop, shape)
            .padding(4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        tabs.forEachIndexed { index, title ->
            val selected = index == selectedIndex
            Box(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(tokens.cornerSm))
                    .background(
                        if (selected) Brush.horizontalGradient(listOf(tokens.accentBlue, tokens.accentViolet))
                        else Brush.verticalGradient(listOf(Color.Transparent, Color.Transparent))
                    )
                    .clickable { onSelect(index) }
                    .padding(vertical = 10.dp, horizontal = 8.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = title,
                    color = if (selected) Color.White else tokens.textSecondary,
                    fontSize = 12.sp,
                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}

enum class GlassStatusType { INFO, SUCCESS, WARNING, DANGER }

/**
 * Liquid Glass status banner/card for semantic alerts, SOS status, or validation feedback.
 */
@Composable
fun GlassStatusCard(
    title: String,
    message: String,
    type: GlassStatusType = GlassStatusType.INFO,
    modifier: Modifier = Modifier,
    icon: String? = null
) {
    val accent = when (type) {
        GlassStatusType.INFO -> LocalGlassTokens.current.accentCyan
        GlassStatusType.SUCCESS -> GlassColors.Success
        GlassStatusType.WARNING -> GlassColors.Warning
        GlassStatusType.DANGER -> GlassColors.Danger
    }
    val defaultIcon = when (type) {
        GlassStatusType.INFO -> "ℹ"
        GlassStatusType.SUCCESS -> "✓"
        GlassStatusType.WARNING -> "⚠"
        GlassStatusType.DANGER -> "!"
    }
    GlassCard(
        modifier = modifier.fillMaxWidth(),
        accentTint = accent,
        contentPadding = PaddingValues(14.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(32.dp)
                    .clip(CircleShape)
                    .background(accent.copy(alpha = 0.22f)),
                contentAlignment = Alignment.Center
            ) {
                Text(icon ?: defaultIcon, color = accent, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(title, color = LocalGlassTokens.current.textPrimary, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                if (message.isNotBlank()) {
                    Spacer(Modifier.height(2.dp))
                    Text(message, color = LocalGlassTokens.current.textSecondary, fontSize = 12.sp, lineHeight = 17.sp)
                }
            }
        }
    }
}

/**
 * Liquid Glass modal dialog.
 */
@Composable
fun GlassDialog(
    onDismissRequest: () -> Unit,
    title: String,
    content: @Composable ColumnScope.() -> Unit,
    confirmButton: @Composable () -> Unit,
    dismissButton: (@Composable () -> Unit)? = null
) {
    val tokens = LocalGlassTokens.current
    AlertDialog(
        onDismissRequest = onDismissRequest,
        containerColor = if (tokens.isDark) Color(0xFF0C1B3B) else Color(0xFFF8FBFF),
        titleContentColor = tokens.textPrimary,
        textContentColor = tokens.textSecondary,
        shape = RoundedCornerShape(tokens.cornerLg),
        title = {
            Text(title, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = tokens.textPrimary)
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp), content = content)
        },
        confirmButton = confirmButton,
        dismissButton = dismissButton
    )
}

/**
 * Liquid Glass modal bottom sheet.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GlassBottomSheet(
    onDismissRequest: () -> Unit,
    content: @Composable ColumnScope.() -> Unit
) {
    val tokens = LocalGlassTokens.current
    ModalBottomSheet(
        onDismissRequest = onDismissRequest,
        containerColor = if (tokens.isDark) Color(0xFF0C1B3B) else Color(0xFFF8FBFF),
        contentColor = tokens.textPrimary,
        shape = RoundedCornerShape(topStart = tokens.cornerXl, topEnd = tokens.cornerXl),
        content = content
    )
}

/**
 * Liquid Glass pulsing loading indicator.
 */
@Composable
fun GlassLoadingIndicator(
    label: String? = null,
    modifier: Modifier = Modifier
) {
    val tokens = LocalGlassTokens.current
    val infinite = rememberInfiniteTransition(label = "glassLoad")
    val pulse by infinite.animateFloat(
        initialValue = 0.88f,
        targetValue = 1.08f,
        animationSpec = infiniteRepeatable(tween(900, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "glassLoadPulse"
    )
    Column(
        modifier = modifier,
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Box(
            modifier = Modifier
                .size(52.dp)
                .graphicsLayer { scaleX = pulse; scaleY = pulse }
                .clip(CircleShape)
                .background(tokens.accentCyan.copy(alpha = 0.16f))
                .border(1.5.dp, tokens.accentCyan.copy(alpha = 0.5f), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            CircularProgressIndicator(
                modifier = Modifier.size(28.dp),
                color = tokens.accentCyan,
                strokeWidth = 2.5.dp
            )
        }
        if (!label.isNullOrBlank()) {
            Spacer(Modifier.height(10.dp))
            Text(label, color = tokens.textSecondary, fontSize = 12.sp)
        }
    }
}
