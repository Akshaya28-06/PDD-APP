package com.example.pddapp.ui.screens

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.pddapp.localization.LocalAppStrings
import com.example.pddapp.ui.components.*
import com.example.pddapp.ui.theme.GlassColors
import com.example.pddapp.ui.theme.LocalGlassTokens
import com.example.pddapp.util.AuthInputValidator
import com.example.pddapp.util.EmergencyContactValidator
import com.example.pddapp.viewmodel.AuthState
import com.example.pddapp.viewmodel.AuthViewModel
import kotlinx.coroutines.delay

@Composable
fun GlassSplashScreen(
    onFinished: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val infinite = rememberInfiniteTransition(label = "splash")
    val pulse by infinite.animateFloat(
        initialValue = 0.94f,
        targetValue = 1.06f,
        animationSpec = infiniteRepeatable(tween(1100, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "splashPulse"
    )

    LaunchedEffect(Unit) {
        delay(1400)
        onFinished()
    }

    GlassBackground {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(32.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Box(
                modifier = Modifier
                    .size(104.dp)
                    .graphicsLayer { scaleX = pulse; scaleY = pulse }
                    .shadow(24.dp, CircleShape, spotColor = tokens.accentCyan.copy(alpha = 0.45f))
                    .clip(CircleShape)
                    .background(Brush.linearGradient(listOf(tokens.accentBlue, tokens.accentViolet)))
                    .border(2.dp, Color.White.copy(alpha = 0.4f), CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text("✚", color = Color.White, fontSize = 42.sp, fontWeight = FontWeight.ExtraBold)
            }
            Spacer(Modifier.height(24.dp))
            Text(
                text = strings.appName,
                color = tokens.textPrimary,
                fontSize = 30.sp,
                fontWeight = FontWeight.ExtraBold
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = strings.scanPrescriptionSubtitle,
                color = tokens.textSecondary,
                fontSize = 13.sp,
                textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(36.dp))
            GlassLoadingIndicator()
        }
    }
}

@Composable
fun GlassGettingStartedScreen(onStart: () -> Unit) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    GlassBackground {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Spacer(Modifier.height(20.dp))
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Box(
                    modifier = Modifier
                        .size(88.dp)
                        .clip(CircleShape)
                        .background(Brush.linearGradient(listOf(tokens.accentCyan, tokens.accentViolet)))
                        .border(1.5.dp, Color.White.copy(alpha = 0.45f), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Text("✚", color = Color.White, fontSize = 36.sp, fontWeight = FontWeight.ExtraBold)
                }
                Spacer(Modifier.height(24.dp))
                Text(
                    text = strings.appName,
                    color = tokens.textPrimary,
                    fontSize = 30.sp,
                    fontWeight = FontWeight.ExtraBold,
                    textAlign = TextAlign.Center
                )
                Spacer(Modifier.height(10.dp))
                Text(
                    text = strings.scanPrescriptionSubtitle,
                    color = tokens.textSecondary,
                    fontSize = 14.sp,
                    textAlign = TextAlign.Center,
                    lineHeight = 21.sp
                )
            }

            GlassCard(
                modifier = Modifier.fillMaxWidth(),
                elevated = true
            ) {
                FeatureBullet("📷", "OCR Prescription Scanning", "Extract medicine names, dosages, and schedules.")
                Spacer(Modifier.height(12.dp))
                FeatureBullet("🌐", "5 Regional Languages", "English, Telugu, Tamil, Malayalam & Kannada.")
                Spacer(Modifier.height(12.dp))
                FeatureBullet("🔊", "Voice Narration & SOS", "Hands-free audio guidance and 112/108 SOS.")
            }

            GlassButton(
                text = strings.getStarted,
                onClick = onStart
            )
        }
    }
}

@Composable
private fun FeatureBullet(icon: String, title: String, subtitle: String) {
    val tokens = LocalGlassTokens.current
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(tokens.accentCyan.copy(alpha = 0.16f)),
            contentAlignment = Alignment.Center
        ) {
            Text(icon, fontSize = 18.sp)
        }
        Spacer(Modifier.width(12.dp))
        Column {
            Text(title, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
            Text(subtitle, color = tokens.textSecondary, fontSize = 11.sp)
        }
    }
}

@Composable
fun GlassOnboardingScreen(
    page: Int,
    onNext: () -> Unit,
    onSkip: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val slides = listOf(
        Triple("📷", "Smart Prescription OCR", "Capture any prescription photo or PDF and extract accurate medicine instructions."),
        Triple("🌐", "Regional Language Clarity", "Translate prescriptions into Telugu, Tamil, Malayalam, Kannada, or English with voice narration."),
        Triple("🆘", "Emergency SOS & Medical ID", "Keep your verified allergies, blood type, and +91 emergency contacts ready anytime.")
    )
    val current = slides[page.coerceIn(0, 2)]

    GlassBackground {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                Text(
                    text = strings.skip,
                    color = tokens.accentCyan,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .clickable { onSkip() }
                        .padding(8.dp)
                )
            }

            GlassCard(
                modifier = Modifier.fillMaxWidth(),
                elevated = true,
                contentPadding = PaddingValues(28.dp)
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Box(
                        modifier = Modifier
                            .size(84.dp)
                            .clip(CircleShape)
                            .background(tokens.accentCyan.copy(alpha = 0.16f))
                            .border(1.dp, tokens.accentCyan.copy(alpha = 0.45f), CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(current.first, fontSize = 36.sp)
                    }
                    Spacer(Modifier.height(22.dp))
                    Text(
                        text = current.second,
                        color = tokens.textPrimary,
                        fontSize = 22.sp,
                        fontWeight = FontWeight.ExtraBold,
                        textAlign = TextAlign.Center
                    )
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = current.third,
                        color = tokens.textSecondary,
                        fontSize = 14.sp,
                        lineHeight = 21.sp,
                        textAlign = TextAlign.Center
                    )
                }
            }

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    repeat(3) { idx ->
                        Box(
                            modifier = Modifier
                                .width(if (idx == page) 22.dp else 8.dp)
                                .height(8.dp)
                                .clip(CircleShape)
                                .background(if (idx == page) tokens.accentCyan else tokens.textSecondary.copy(alpha = 0.35f))
                        )
                    }
                }
                Spacer(Modifier.height(24.dp))
                GlassButton(
                    text = if (page == 2) strings.getStarted else strings.next,
                    onClick = onNext
                )
            }
        }
    }
}

@Composable
fun GlassLoginScreen(
    authVM: AuthViewModel,
    onLoginSuccess: () -> Unit,
    onRegister: () -> Unit,
    onRecover: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val authState by authVM.state.collectAsState()

    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var emailError by remember { mutableStateOf<String?>(null) }
    var passwordError by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(authState) {
        if (authState is AuthState.Success) {
            authVM.resetState()
            onLoginSuccess()
        }
    }

    GlassBackground {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .imePadding(),
            contentPadding = PaddingValues(horizontal = 24.dp, vertical = 28.dp),
            verticalArrangement = Arrangement.Center
        ) {
            item {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Box(
                        modifier = Modifier
                            .size(72.dp)
                            .shadow(18.dp, CircleShape, spotColor = tokens.accentCyan.copy(alpha = 0.4f))
                            .clip(CircleShape)
                            .background(Brush.linearGradient(listOf(tokens.accentBlue, tokens.accentViolet)))
                            .border(1.5.dp, Color.White.copy(alpha = 0.4f), CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("✚", color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.ExtraBold)
                    }
                    Spacer(Modifier.height(16.dp))
                    Text(
                        text = strings.signInTitle,
                        color = tokens.textPrimary,
                        fontSize = 26.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = strings.signInSubtitle,
                        color = tokens.textSecondary,
                        fontSize = 13.sp,
                        textAlign = TextAlign.Center
                    )
                    Spacer(Modifier.height(24.dp))
                }

                if (authState is AuthState.SessionExpired) {
                    GlassStatusCard(
                        title = "Session Expired",
                        message = (authState as AuthState.SessionExpired).message,
                        type = GlassStatusType.WARNING
                    )
                    Spacer(Modifier.height(14.dp))
                }

                if (authState is AuthState.Error) {
                    GlassStatusCard(
                        title = "Authentication Failed",
                        message = (authState as AuthState.Error).message,
                        type = GlassStatusType.DANGER
                    )
                    Spacer(Modifier.height(14.dp))
                }

                GlassCard(elevated = true) {
                    GlassInput(
                        value = email,
                        onValueChange = {
                            email = it
                            emailError = null
                        },
                        label = strings.emailLabel,
                        placeholder = "patient@example.com",
                        keyboardType = KeyboardType.Email,
                        errorText = emailError
                    )
                    Spacer(Modifier.height(14.dp))
                    GlassInput(
                        value = password,
                        onValueChange = {
                            password = it
                            passwordError = null
                        },
                        label = strings.passwordLabel,
                        placeholder = "••••••••",
                        isPassword = true,
                        errorText = passwordError
                    )
                    Spacer(Modifier.height(20.dp))
                    GlassButton(
                        text = strings.signInButton,
                        loading = authState is AuthState.Loading,
                        onClick = {
                            val eErr = AuthInputValidator.validateEmail(email)
                            val pErr = if (password.isBlank()) "Password is required" else null
                            emailError = eErr
                            passwordError = pErr
                            if (eErr == null && pErr == null) {
                                authVM.login(email, password)
                            }
                        }
                    )
                }

                Spacer(Modifier.height(18.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = strings.forgotPassword,
                        color = tokens.accentCyan,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .clickable { onRecover() }
                            .padding(6.dp)
                    )
                    Text(
                        text = strings.createAccount,
                        color = tokens.accentCyan,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .clickable { onRegister() }
                            .padding(6.dp)
                    )
                }
            }
        }
    }
}

@Composable
fun GlassRegisterScreen(
    authVM: AuthViewModel,
    onBack: () -> Unit,
    onSuccess: () -> Unit
) {
    val strings = LocalAppStrings.current
    val authState by authVM.state.collectAsState()

    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("+91 ") }
    var allergies by remember { mutableStateOf("") }
    var conditions by remember { mutableStateOf("") }

    var nameError by remember { mutableStateOf<String?>(null) }
    var emailError by remember { mutableStateOf<String?>(null) }
    var passwordError by remember { mutableStateOf<String?>(null) }
    var phoneError by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(authState) {
        if (authState is AuthState.Success) {
            authVM.resetState()
            onSuccess()
        }
    }

    GlassBackground {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .imePadding(),
            contentPadding = PaddingValues(horizontal = 24.dp, vertical = 20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                GlassHeader(
                    title = strings.createAccount,
                    subtitle = strings.signInSubtitle,
                    onBack = onBack
                )
            }

            if (authState is AuthState.Error) {
                item {
                    GlassStatusCard(
                        title = "Registration Error",
                        message = (authState as AuthState.Error).message,
                        type = GlassStatusType.DANGER
                    )
                }
            }

            item {
                GlassCard(elevated = true) {
                    GlassInput(
                        value = name,
                        onValueChange = { name = it; nameError = null },
                        label = "${strings.fullNameLabel} *",
                        placeholder = "Aarav Sharma",
                        errorText = nameError
                    )
                    Spacer(Modifier.height(12.dp))
                    GlassInput(
                        value = email,
                        onValueChange = { email = it; emailError = null },
                        label = "${strings.emailLabel} *",
                        placeholder = "aarav@example.com",
                        keyboardType = KeyboardType.Email,
                        errorText = emailError
                    )
                    Spacer(Modifier.height(12.dp))
                    GlassInput(
                        value = password,
                        onValueChange = { password = it; passwordError = null },
                        label = "${strings.passwordLabel} * (min 6 chars)",
                        placeholder = "••••••",
                        isPassword = true,
                        errorText = passwordError
                    )
                    Spacer(Modifier.height(12.dp))
                    GlassInput(
                        value = phone,
                        onValueChange = { phone = it; phoneError = null },
                        label = strings.phoneLabel,
                        placeholder = "+91 98765 43210",
                        keyboardType = KeyboardType.Phone,
                        errorText = phoneError
                    )
                    Spacer(Modifier.height(12.dp))
                    GlassInput(
                        value = allergies,
                        onValueChange = { allergies = it },
                        label = strings.allergiesLabel,
                        placeholder = "Penicillin, Sulfa"
                    )
                    Spacer(Modifier.height(12.dp))
                    GlassInput(
                        value = conditions,
                        onValueChange = { conditions = it },
                        label = strings.conditionsLabel,
                        placeholder = "Diabetes, Hypertension"
                    )
                    Spacer(Modifier.height(20.dp))
                    GlassButton(
                        text = strings.registerButton,
                        loading = authState is AuthState.Loading,
                        onClick = {
                            val nErr = if (name.trim().length < 2) "Full name must be at least 2 characters" else null
                            val eErr = AuthInputValidator.validateEmail(email)
                            val pErr = AuthInputValidator.validatePassword(password)
                            val trimmedPhone = phone.trim()
                            val phErr = if (trimmedPhone.isNotEmpty() && trimmedPhone != "+91") {
                                if (!EmergencyContactValidator.isValidIndianMobile(trimmedPhone)) {
                                    "Enter a valid 10-digit Indian mobile number (+91)"
                                } else null
                            } else null

                            nameError = nErr
                            emailError = eErr
                            passwordError = pErr
                            phoneError = phErr

                            if (nErr == null && eErr == null && pErr == null && phErr == null) {
                                val formattedPhone = if (trimmedPhone.isNotEmpty() && trimmedPhone != "+91") {
                                    EmergencyContactValidator.formatIndianMobile(trimmedPhone) ?: trimmedPhone
                                } else ""
                                authVM.register(
                                    name = name.trim(),
                                    email = email.trim(),
                                    password = password,
                                    allergies = allergies.split(",").map { it.trim() }.filter { it.isNotEmpty() },
                                    conditions = conditions.split(",").map { it.trim() }.filter { it.isNotEmpty() },
                                    phone = formattedPhone
                                )
                            }
                        }
                    )
                }
            }
        }
    }
}

@Composable
fun GlassRecoverScreen(
    authVM: AuthViewModel,
    onBack: () -> Unit
) {
    val strings = LocalAppStrings.current
    var email by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(false) }
    var statusMessage by remember { mutableStateOf<String?>(null) }
    var isSuccess by remember { mutableStateOf(false) }

    GlassBackground {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(horizontal = 24.dp, vertical = 24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            GlassHeader(
                title = strings.recoverTitle,
                subtitle = strings.signInSubtitle,
                onBack = onBack
            )

            if (statusMessage != null) {
                GlassStatusCard(
                    title = if (isSuccess) "Email Sent" else "Error",
                    message = statusMessage ?: "",
                    type = if (isSuccess) GlassStatusType.SUCCESS else GlassStatusType.DANGER
                )
            }

            GlassCard(elevated = true) {
                GlassInput(
                    value = email,
                    onValueChange = { email = it; statusMessage = null },
                    label = strings.emailLabel,
                    placeholder = "patient@example.com",
                    keyboardType = KeyboardType.Email
                )
                Spacer(Modifier.height(16.dp))
                GlassButton(
                    text = if (isSuccess) strings.back else strings.sendResetEmail,
                    loading = isLoading,
                    onClick = {
                        if (isSuccess) {
                            onBack()
                        } else {
                            val err = AuthInputValidator.validateEmail(email)
                            if (err != null) {
                                isSuccess = false
                                statusMessage = err
                            } else {
                                isLoading = true
                                authVM.sendPasswordResetEmail(email.trim()) { ok, msg ->
                                    isLoading = false
                                    isSuccess = ok
                                    statusMessage = msg
                                }
                            }
                        }
                    }
                )
            }
        }
    }
}
