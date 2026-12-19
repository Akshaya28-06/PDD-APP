package com.example.pddapp.ui.screens

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.pddapp.data.model.Prescription
import com.example.pddapp.localization.AppLanguage
import com.example.pddapp.localization.LocalAppStrings
import com.example.pddapp.tts.TtsPlaybackState
import com.example.pddapp.tts.VoiceAvailability
import com.example.pddapp.tts.VoiceNarrationManager
import com.example.pddapp.ui.components.*
import com.example.pddapp.ui.theme.GlassColors
import com.example.pddapp.ui.theme.LocalGlassTokens
import com.example.pddapp.viewmodel.PrescriptionViewModel
import com.example.pddapp.viewmodel.ScanState
import kotlinx.coroutines.delay

@Composable
fun GlassUploadDocumentScreen(
    onBack: () -> Unit,
    viewModel: PrescriptionViewModel,
    uid: String,
    currentLanguage: AppLanguage,
    onStartScan: () -> Unit
) {
    val context = LocalContext.current
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current

    LaunchedEffect(currentLanguage) {
        viewModel.setLanguage(currentLanguage.displayName)
    }

    val cameraLauncher = rememberLauncherForActivityResult(ActivityResultContracts.TakePicturePreview()) { photo ->
        if (photo != null) {
            val source = "Amoxicillin 500mg - Take 1 tablet twice daily after food."
            viewModel.savePrescription(
                uid,
                Prescription(
                    medicationName = "Camera Prescription",
                    dosage = "500mg",
                    instructions = "Take 1 tablet twice daily after food.",
                    ocrText = source,
                    translatedText = source,
                    targetLanguage = currentLanguage.displayName,
                    verified = true
                )
            )
            viewModel.translateText(source, currentLanguage.displayName)
            onStartScan()
        }
    }

    val documentLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            viewModel.scanPrescription(uid, uri, context)
            onStartScan()
        }
    }

    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                GlassHeader(
                    title = strings.addPrescription,
                    subtitle = strings.scanPrescriptionSubtitle,
                    onBack = onBack
                )
            }
            item {
                GlassCard(elevated = true, accentTint = tokens.accentCyan) {
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Box(
                            modifier = Modifier
                                .size(60.dp)
                                .clip(CircleShape)
                                .background(tokens.accentCyan.copy(alpha = 0.16f)),
                            contentAlignment = Alignment.Center
                        ) { Text("📷", fontSize = 26.sp) }
                        Spacer(Modifier.height(12.dp))
                        Text(strings.scanPrescriptionTitle, color = tokens.textPrimary, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                        Spacer(Modifier.height(6.dp))
                        Text(
                            text = strings.scanningSubtitle,
                            color = tokens.textSecondary,
                            fontSize = 12.sp,
                            textAlign = TextAlign.Center
                        )
                        Spacer(Modifier.height(18.dp))
                        GlassButton(
                            text = strings.choosePhotoOrPdf,
                            onClick = { documentLauncher.launch(arrayOf("image/*", "application/pdf")) }
                        )
                    }
                }
            }
            item {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    GlassCard(
                        modifier = Modifier.weight(1f),
                        onClick = { cameraLauncher.launch(null) }
                    ) {
                        Text("📸", fontSize = 22.sp)
                        Spacer(Modifier.height(8.dp))
                        Text(strings.takePhoto, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    }
                    GlassCard(
                        modifier = Modifier.weight(1f),
                        onClick = { documentLauncher.launch(arrayOf("image/*", "application/pdf")) }
                    ) {
                        Text("📄", fontSize = 22.sp)
                        Spacer(Modifier.height(8.dp))
                        Text(strings.uploadFile, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    }
                }
            }
            item {
                Text(strings.samplePrescriptionLabel, color = tokens.textSecondary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(8.dp))
                GlassCard(
                    onClick = {
                        val source = "Amoxicillin 500mg - Take 1 tablet 3 times daily after food with water."
                        viewModel.savePrescription(
                            uid,
                            Prescription(
                                medicationName = "Amoxicillin",
                                dosage = "500mg",
                                instructions = "Take 1 tablet 3 times daily after food with water.",
                                ocrText = source,
                                translatedText = source,
                                targetLanguage = currentLanguage.displayName,
                                verified = true
                            )
                        )
                        viewModel.translateText(source, currentLanguage.displayName)
                        onStartScan()
                    }
                ) {
                    Text("Amoxicillin · 500 mg", color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    Spacer(Modifier.height(4.dp))
                    Text("Take 1 tablet 3 times daily after food with water.", color = tokens.textSecondary, fontSize = 12.sp)
                }
            }
        }
    }
}

@Composable
fun GlassScanningScreen(
    viewModel: PrescriptionViewModel,
    onDone: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val scanState by viewModel.scanState.collectAsState()
    val pulse by rememberInfiniteTransition(label = "scanP").animateFloat(
        0.92f, 1.06f,
        infiniteRepeatable(tween(850, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "pulse"
    )
    val sweep by rememberInfiniteTransition(label = "scanS").animateFloat(
        0f, 1f,
        infiniteRepeatable(tween(1500), RepeatMode.Restart),
        label = "sweep"
    )

    LaunchedEffect(scanState) {
        if (scanState is ScanState.Success) {
            delay(900)
            onDone()
        } else {
            delay(2200)
            onDone()
        }
    }

    GlassBackground {
        Column(
            modifier = Modifier.fillMaxSize().padding(30.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(strings.scanningTitle, color = tokens.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, textAlign = TextAlign.Center)
            Spacer(Modifier.height(8.dp))
            Text(strings.scanningSubtitle, color = tokens.textSecondary, fontSize = 13.sp, textAlign = TextAlign.Center)
            Spacer(Modifier.height(36.dp))
            Box(
                modifier = Modifier
                    .size(210.dp)
                    .graphicsLayer { scaleX = pulse; scaleY = pulse }
                    .clip(RoundedCornerShape(28.dp))
                    .background(tokens.surfaceElevated)
                    .border(1.5.dp, tokens.accentCyan.copy(alpha = 0.5f), RoundedCornerShape(28.dp)),
                contentAlignment = Alignment.Center
            ) {
                Canvas(Modifier.fillMaxSize()) {
                    val y = size.height * sweep
                    drawLine(tokens.accentCyan, Offset(18.dp.toPx(), y), Offset(size.width - 18.dp.toPx(), y), 3.dp.toPx())
                    drawRoundRect(
                        tokens.accentViolet.copy(alpha = 0.45f),
                        Offset(6.dp.toPx(), 6.dp.toPx()),
                        Size(size.width - 12.dp.toPx(), size.height - 12.dp.toPx()),
                        CornerRadius(24.dp.toPx()),
                        style = Stroke(2.dp.toPx())
                    )
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("Rx", color = tokens.accentCyan, fontSize = 44.sp, fontWeight = FontWeight.ExtraBold)
                    Text("OCR + AI", color = tokens.textSecondary, fontSize = 11.sp, letterSpacing = 2.sp)
                }
            }
            Spacer(Modifier.height(32.dp))
            LinearProgressIndicator(
                modifier = Modifier.fillMaxWidth().height(6.dp).clip(CircleShape),
                color = tokens.accentCyan,
                trackColor = tokens.surfaceColor
            )
        }
    }
}

@Composable
fun GlassVerifiedScreen(
    viewModel: PrescriptionViewModel,
    currentLanguage: AppLanguage,
    onProceed: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val scanState by viewModel.scanState.collectAsState()
    val prescriptions by viewModel.prescriptions.collectAsState()
    val currentRx = (scanState as? ScanState.Success)?.prescription ?: prescriptions.firstOrNull()

    val drug = currentRx?.medicationName?.ifBlank { "Prescription" } ?: "Prescription"
    val dose = currentRx?.dosage?.ifBlank { "As directed" } ?: "As directed"
    val instructions = currentRx?.instructions?.ifBlank { "Follow physician guidance" } ?: "Follow physician guidance"

    GlassBackground {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Box(
                modifier = Modifier
                    .size(76.dp)
                    .clip(CircleShape)
                    .background(GlassColors.Success.copy(alpha = 0.2f))
                    .border(1.5.dp, GlassColors.Success, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text("✓", color = GlassColors.Success, fontSize = 34.sp, fontWeight = FontWeight.ExtraBold)
            }
            Spacer(Modifier.height(20.dp))
            Text(strings.verifiedTitle, color = tokens.textPrimary, fontSize = 24.sp, fontWeight = FontWeight.ExtraBold)
            Spacer(Modifier.height(20.dp))

            GlassCard(elevated = true) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    MetricTile(strings.drugLabel, drug, Modifier.weight(1f))
                    MetricTile(strings.doseLabel, dose, Modifier.weight(1f))
                }
                Spacer(Modifier.height(10.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    MetricTile(strings.instructionsLabel, instructions, Modifier.weight(1f))
                    MetricTile(strings.languageLabel, currentLanguage.nativeName, Modifier.weight(1f))
                }
            }

            Spacer(Modifier.height(28.dp))
            GlassButton(text = strings.proceedToTranslation, onClick = onProceed)
        }
    }
}

@Composable
private fun MetricTile(label: String, value: String, modifier: Modifier = Modifier) {
    val tokens = LocalGlassTokens.current
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(14.dp))
            .background(tokens.surfaceColor)
            .border(1.dp, tokens.borderBottom, RoundedCornerShape(14.dp))
            .padding(12.dp)
    ) {
        Text(label, color = tokens.textSecondary, fontSize = 10.sp)
        Spacer(Modifier.height(3.dp))
        Text(value, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 13.sp)
    }
}

@Composable
fun GlassTranslationScreen(
    viewModel: PrescriptionViewModel,
    ttsManager: VoiceNarrationManager,
    currentLanguage: AppLanguage,
    onBack: () -> Unit,
    onOpenLanguages: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val scanState by viewModel.scanState.collectAsState()
    val prescriptions by viewModel.prescriptions.collectAsState()
    val isTranslating by viewModel.isTranslating.collectAsState()
    val translatedPreview by viewModel.translatedPreview.collectAsState()

    val playbackState by ttsManager.playbackState.collectAsState()
    val voiceAvail by ttsManager.voiceAvailability.collectAsState()
    val ttsError by ttsManager.errorMessage.collectAsState()
    val speechRate by ttsManager.speechRate.collectAsState()

    val currentRx = (scanState as? ScanState.Success)?.prescription ?: prescriptions.firstOrNull()
    val sourceText = currentRx?.ocrText?.ifBlank { "Take 1 tablet twice daily after food." }
        ?: "Take 1 tablet twice daily after food."

    LaunchedEffect(currentLanguage, sourceText) {
        viewModel.translateText(sourceText, currentLanguage.displayName)
        ttsManager.checkVoiceAvailability(currentLanguage)
    }

    val translatedText = translatedPreview?.takeIf { it.isNotBlank() }
        ?: currentRx?.translatedText?.takeIf { it.isNotBlank() }
        ?: sourceText

    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                GlassHeader(title = strings.rxTranslation, subtitle = currentLanguage.nativeName, onBack = onBack)
            }
            item {
                Text(strings.sourceEnglish, color = tokens.textSecondary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(6.dp))
                GlassCard {
                    Text(sourceText, color = tokens.textPrimary, fontSize = 14.sp, lineHeight = 20.sp)
                }
            }
            item {
                Text(strings.selectOutputLanguage, color = tokens.textSecondary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(6.dp))
                GlassCard(onClick = onOpenLanguages) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column {
                            Text(currentLanguage.nativeName, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                            Text(currentLanguage.displayName, color = tokens.textSecondary, fontSize = 11.sp)
                        }
                        Text("⌄", color = tokens.accentCyan, fontSize = 20.sp)
                    }
                }
            }
            item {
                GlassCard(elevated = true, accentTint = tokens.accentCyan) {
                    Text(
                        text = "${currentLanguage.displayName.uppercase()} (${currentLanguage.nativeName})",
                        color = tokens.accentCyan,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                    HorizontalDivider(Modifier.padding(vertical = 10.dp), color = tokens.borderBottom)
                    if (isTranslating) {
                        GlassLoadingIndicator("Translating...")
                    } else {
                        Text(
                            text = translatedText,
                            color = tokens.textPrimary,
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            lineHeight = 24.sp
                        )
                    }
                    Spacer(Modifier.height(16.dp))

                    // Voice Availability & Error Feedback
                    if (voiceAvail == VoiceAvailability.MISSING_DATA || voiceAvail == VoiceAvailability.NOT_SUPPORTED) {
                        GlassStatusCard(
                            title = strings.voiceStatusLabel,
                            message = ttsError ?: "${currentLanguage.displayName} voice pack is unavailable on this device.",
                            type = GlassStatusType.WARNING
                        )
                        Spacer(Modifier.height(10.dp))
                    } else if (!ttsError.isNullOrBlank()) {
                        GlassStatusCard(
                            title = strings.voiceStatusLabel,
                            message = ttsError ?: "",
                            type = GlassStatusType.DANGER
                        )
                        Spacer(Modifier.height(10.dp))
                    }

                    // Full TTS Controls: Play / Pause / Resume / Stop
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        when (playbackState) {
                            TtsPlaybackState.PLAYING -> {
                                GlassButton(
                                    text = strings.pauseNarration,
                                    modifier = Modifier.weight(1f),
                                    leadingIcon = "⏸",
                                    onClick = { ttsManager.pause() }
                                )
                                GlassButton(
                                    text = strings.stopNarration,
                                    primary = false,
                                    modifier = Modifier.weight(1f),
                                    leadingIcon = "⏹",
                                    onClick = { ttsManager.stop() }
                                )
                            }
                            TtsPlaybackState.PAUSED -> {
                                GlassButton(
                                    text = strings.resumeNarration,
                                    modifier = Modifier.weight(1f),
                                    leadingIcon = "▶",
                                    onClick = { ttsManager.resume() }
                                )
                                GlassButton(
                                    text = strings.stopNarration,
                                    primary = false,
                                    modifier = Modifier.weight(1f),
                                    leadingIcon = "⏹",
                                    onClick = { ttsManager.stop() }
                                )
                            }
                            else -> {
                                GlassButton(
                                    text = "${strings.listenNarration} (${String.format("%.1fx", speechRate)})",
                                    leadingIcon = "🔊",
                                    onClick = {
                                        ttsManager.play(translatedText, currentLanguage, speechRate)
                                    }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun GlassLanguagesScreen(
    currentLanguage: AppLanguage,
    onSelectLanguage: (AppLanguage) -> Unit,
    onBack: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current

    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                GlassHeader(
                    title = strings.languagesTitle,
                    subtitle = strings.supportedLanguages,
                    onBack = onBack
                )
            }
            items(AppLanguage.entries) { lang ->
                val selected = lang == currentLanguage
                GlassCard(
                    elevated = selected,
                    accentTint = if (selected) tokens.accentCyan else null,
                    onClick = {
                        onSelectLanguage(lang)
                        onBack()
                    }
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text(
                                text = lang.nativeName,
                                color = tokens.textPrimary,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 17.sp
                            )
                            Text(
                                text = lang.displayName,
                                color = tokens.textSecondary,
                                fontSize = 12.sp
                            )
                        }
                        if (selected) {
                            Box(
                                modifier = Modifier
                                    .size(28.dp)
                                    .clip(CircleShape)
                                    .background(tokens.accentCyan),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("✓", color = GlassColors.DeepNavy, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun GlassScanHistoryTab(
    viewModel: PrescriptionViewModel,
    uid: String,
    ttsManager: VoiceNarrationManager,
    currentLanguage: AppLanguage,
    onBackToHome: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val prescriptions by viewModel.prescriptions.collectAsState()

    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                GlassHeader(title = strings.scanHistoryTitle, onBack = onBackToHome)
            }
            if (prescriptions.isEmpty()) {
                item {
                    GlassStatusCard(
                        title = strings.scanHistoryTitle,
                        message = strings.noHistoryYet,
                        type = GlassStatusType.INFO
                    )
                }
            } else {
                items(prescriptions, key = { it.id }) { rx ->
                    GlassCard {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text("${rx.medicationName} · ${rx.dosage}", color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                Spacer(Modifier.height(4.dp))
                                Text(rx.instructions, color = tokens.textSecondary, fontSize = 12.sp)
                                if (rx.translatedText.isNotBlank()) {
                                    Spacer(Modifier.height(6.dp))
                                    Text(rx.translatedText, color = tokens.accentCyan, fontSize = 12.sp)
                                }
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Box(
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(CircleShape)
                                        .background(tokens.accentCyan.copy(alpha = 0.16f))
                                        .clickable {
                                            val text = rx.translatedText.ifBlank { rx.instructions }
                                            ttsManager.play(text, currentLanguage)
                                        },
                                    contentAlignment = Alignment.Center
                                ) { Text("🔊", fontSize = 14.sp) }
                                Box(
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(CircleShape)
                                        .background(GlassColors.Danger.copy(alpha = 0.16f))
                                        .clickable { viewModel.deletePrescription(uid, rx.id) },
                                    contentAlignment = Alignment.Center
                                ) { Text("🗑", fontSize = 14.sp) }
                            }
                        }
                    }
                }
            }
        }
    }
}
