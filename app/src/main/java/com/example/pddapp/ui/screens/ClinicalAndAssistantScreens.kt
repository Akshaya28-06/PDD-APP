package com.example.pddapp.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.pddapp.data.model.ChatMessage
import com.example.pddapp.data.model.FamilyMember
import com.example.pddapp.localization.AppLanguage
import com.example.pddapp.localization.LocalAppStrings
import com.example.pddapp.tts.VoiceNarrationManager
import com.example.pddapp.ui.components.*
import com.example.pddapp.ui.theme.GlassColors
import com.example.pddapp.ui.theme.LocalGlassTokens
import com.example.pddapp.viewmodel.AssistantViewModel
import com.example.pddapp.viewmodel.ClinicalState
import com.example.pddapp.viewmodel.ClinicalViewModel
import com.example.pddapp.viewmodel.FamilyViewModel

@Composable
fun GlassAiAssistantScreen(
    onBack: () -> Unit,
    viewModel: AssistantViewModel,
    ttsManager: VoiceNarrationManager,
    currentLanguage: AppLanguage,
    uid: String,
    listState: LazyListState = rememberLazyListState()
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val messages by viewModel.messages.collectAsState()
    val isTyping by viewModel.isTyping.collectAsState()
    val errorUi by viewModel.error.collectAsState()
    var input by remember { mutableStateOf("") }

    val imeBottom = WindowInsets.ime.getBottom(LocalDensity.current)
    val isKeyboardOpen = imeBottom > 0

    // Auto-scroll to newest message or typing indicator
    LaunchedEffect(messages.size, isTyping) {
        val targetIndex = (messages.size + if (isTyping) 1 else 0) - 1
        if (targetIndex >= 0) {
            listState.animateScrollToItem(targetIndex)
        }
    }

    fun submitMessage() {
        val trimmed = input.trim()
        if (trimmed.isNotEmpty() && !isTyping) {
            viewModel.sendMessage(uid, trimmed)
            input = ""
        }
    }

    GlassBackground {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .then(
                    if (isKeyboardOpen) {
                        Modifier.imePadding()
                    } else {
                        // Clear floating GlassNavigationBar + system nav bar without overlap
                        Modifier.navigationBarsPadding().padding(bottom = 86.dp)
                    }
                )
        ) {
            Box(Modifier.padding(horizontal = 20.dp, vertical = 10.dp)) {
                GlassHeader(
                    title = strings.aiAssistantTitle,
                    subtitle = "Medication Info",
                    onBack = onBack,
                    trailing = {
                        Text(
                            text = strings.clearLabel,
                            color = tokens.accentCyan,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .clickable { viewModel.clearHistory() }
                                .padding(horizontal = 10.dp, vertical = 6.dp)
                        )
                    }
                )
            }

            LazyColumn(
                state = listState,
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
                contentPadding = PaddingValues(vertical = 8.dp)
            ) {
                items(messages, key = { it.id }) { msg ->
                    GlassChatBubble(
                        message = msg,
                        onSpeak = { ttsManager.play(msg.text, currentLanguage) }
                    )
                }
                if (isTyping) {
                    item(key = "typing_indicator") {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.Start
                        ) {
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(18.dp))
                                    .background(tokens.surfaceColor)
                                    .border(1.dp, tokens.borderBottom, RoundedCornerShape(18.dp))
                                    .padding(horizontal = 14.dp, vertical = 10.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    CircularProgressIndicator(
                                        modifier = Modifier.size(14.dp),
                                        color = tokens.accentCyan,
                                        strokeWidth = 2.dp
                                    )
                                    Spacer(Modifier.width(8.dp))
                                    Text(
                                        text = "RxAssist is thinking...",
                                        color = tokens.textSecondary,
                                        fontSize = 12.sp
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Friendly error banner with Retry action (never exposes internal config keys)
            errorUi?.let { err ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 6.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(GlassColors.Danger.copy(alpha = 0.14f))
                        .border(1.dp, GlassColors.Danger.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = err.message,
                        color = tokens.textPrimary,
                        fontSize = 12.sp,
                        lineHeight = 16.sp,
                        modifier = Modifier.weight(1f)
                    )
                    if (err.canRetry) {
                        Spacer(Modifier.width(8.dp))
                        TextButton(
                            onClick = { viewModel.retryLastMessage() },
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = "Retry",
                                color = tokens.accentCyan,
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp
                            )
                        }
                    }
                }
            }

            // Composer
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                verticalAlignment = Alignment.Bottom,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = input,
                    onValueChange = { input = it },
                    placeholder = {
                        Text(
                            text = strings.typeQuestionHint,
                            fontSize = 13.sp,
                            color = tokens.textSecondary.copy(alpha = 0.65f)
                        )
                    },
                    maxLines = 4,
                    keyboardOptions = KeyboardOptions(
                        capitalization = KeyboardCapitalization.Sentences,
                        imeAction = ImeAction.Send
                    ),
                    keyboardActions = KeyboardActions(onSend = { submitMessage() }),
                    shape = RoundedCornerShape(18.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = tokens.textPrimary,
                        unfocusedTextColor = tokens.textPrimary,
                        focusedContainerColor = tokens.surfaceElevated,
                        unfocusedContainerColor = tokens.surfaceColor,
                        focusedBorderColor = tokens.accentCyan.copy(alpha = 0.6f),
                        unfocusedBorderColor = tokens.borderBottom,
                        cursorColor = tokens.accentCyan
                    ),
                    modifier = Modifier.weight(1f)
                )

                val canSend = input.isNotBlank() && !isTyping
                Box(
                    modifier = Modifier
                        .size(52.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(
                            if (canSend) {
                                Brush.horizontalGradient(listOf(tokens.accentBlue, tokens.accentViolet))
                            } else {
                                Brush.verticalGradient(listOf(tokens.surfaceElevated, tokens.surfaceColor))
                            }
                        )
                        .border(1.dp, tokens.borderBottom, RoundedCornerShape(16.dp))
                        .clickable(enabled = canSend, onClick = ::submitMessage),
                    contentAlignment = Alignment.Center
                ) {
                    if (isTyping) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(20.dp),
                            color = tokens.accentCyan,
                            strokeWidth = 2.dp
                        )
                    } else {
                        Text(
                            text = "➤",
                            color = if (canSend) Color.White else tokens.textSecondary.copy(alpha = 0.45f),
                            fontSize = 19.sp
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun GlassChatBubble(
    message: ChatMessage,
    onSpeak: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val bubbleShape = RoundedCornerShape(
        topStart = 18.dp,
        topEnd = 18.dp,
        bottomStart = if (message.fromUser) 18.dp else 6.dp,
        bottomEnd = if (message.fromUser) 6.dp else 18.dp
    )
    val bgColor = if (message.fromUser) {
        tokens.accentBlue.copy(alpha = if (tokens.isDark) 0.28f else 0.16f)
    } else {
        tokens.surfaceElevated
    }
    val borderColor = if (message.fromUser) {
        tokens.accentBlue.copy(alpha = 0.45f)
    } else {
        tokens.borderBottom
    }

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = if (message.fromUser) Arrangement.End else Arrangement.Start
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 290.dp)
                .clip(bubbleShape)
                .background(bgColor)
                .border(1.dp, borderColor, bubbleShape)
                .padding(horizontal = 14.dp, vertical = 10.dp)
        ) {
            Text(
                text = message.text,
                color = tokens.textPrimary,
                fontSize = 13.5.sp,
                lineHeight = 19.sp
            )
            if (!message.fromUser) {
                Spacer(Modifier.height(6.dp))
                Text(
                    text = "🔊 ${LocalAppStrings.current.listenLabel}",
                    color = tokens.accentCyan,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.clickable(onClick = onSpeak)
                )
            }
        }
    }
}

@Composable
fun GlassClinicalSymptomsScreen(
    onBack: () -> Unit,
    onAnalyze: () -> Unit,
    viewModel: ClinicalViewModel,
    uid: String
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val symptoms by viewModel.symptoms.collectAsState()
    val state by viewModel.state.collectAsState()
    var customSymptom by remember { mutableStateOf("") }

    val quickChips = listOf("Fever", "Cough", "Headache", "Fatigue", "Nausea", "Sore Throat", "Dizziness")

    LaunchedEffect(state) {
        if (state is ClinicalState.Result) {
            onAnalyze()
        }
    }

    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                GlassHeader(title = strings.clinicalTitle, subtitle = "AI-assisted symptom triage", onBack = onBack)
            }
            if (state is ClinicalState.Error) {
                item {
                    GlassStatusCard(
                        title = "Input Required",
                        message = (state as ClinicalState.Error).message,
                        type = GlassStatusType.WARNING
                    )
                }
            }
            item {
                GlassCard(elevated = true) {
                    GlassInput(
                        value = customSymptom,
                        onValueChange = { customSymptom = it },
                        label = strings.addSymptomLabel,
                        placeholder = "e.g. Fever, Cough"
                    )
                    Spacer(Modifier.height(10.dp))
                    GlassButton(
                        text = strings.addSymptomLabel,
                        primary = false,
                        onClick = {
                            if (customSymptom.isNotBlank()) {
                                viewModel.addSymptom(customSymptom)
                                customSymptom = ""
                            }
                        }
                    )
                    Spacer(Modifier.height(14.dp))
                    Text(strings.commonSymptomsLabel, color = tokens.textSecondary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(8.dp))
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        quickChips.take(4).forEach { chip ->
                            val selected = symptoms.contains(chip)
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (selected) tokens.accentCyan.copy(alpha = 0.24f) else tokens.surfaceColor)
                                    .border(1.dp, if (selected) tokens.accentCyan else tokens.borderBottom, RoundedCornerShape(12.dp))
                                    .clickable {
                                        if (selected) viewModel.removeSymptom(chip) else viewModel.addSymptom(chip)
                                    }
                                    .padding(horizontal = 10.dp, vertical = 6.dp)
                            ) {
                                Text(chip, color = tokens.textPrimary, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                    Spacer(Modifier.height(6.dp))
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        quickChips.drop(4).forEach { chip ->
                            val selected = symptoms.contains(chip)
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (selected) tokens.accentCyan.copy(alpha = 0.24f) else tokens.surfaceColor)
                                    .border(1.dp, if (selected) tokens.accentCyan else tokens.borderBottom, RoundedCornerShape(12.dp))
                                    .clickable {
                                        if (selected) viewModel.removeSymptom(chip) else viewModel.addSymptom(chip)
                                    }
                                    .padding(horizontal = 10.dp, vertical = 6.dp)
                            ) {
                                Text(chip, color = tokens.textPrimary, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }
            if (symptoms.isNotEmpty()) {
                item {
                    GlassCard {
                        Text("${strings.selectedLabel}: ${symptoms.joinToString(", ")}", color = tokens.accentCyan, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    }
                }
            }
            item {
                GlassButton(
                    text = strings.analyzeSymptoms,
                    loading = state is ClinicalState.Analyzing,
                    onClick = { viewModel.analyze(uid) }
                )
            }
        }
    }
}

@Composable
fun GlassClinicalResultScreen(
    onBack: () -> Unit,
    onDraft: () -> Unit,
    viewModel: ClinicalViewModel
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val state by viewModel.state.collectAsState()
    val result = (state as? ClinicalState.Result)?.result

    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                GlassHeader(title = strings.clinicalAssessmentTitle, subtitle = strings.clinicalAssessmentSubtitle, onBack = onBack)
            }
            if (result != null) {
                item {
                    val type = when (result.urgencyLevel.lowercase()) {
                        "high", "emergency" -> GlassStatusType.DANGER
                        "medium" -> GlassStatusType.WARNING
                        else -> GlassStatusType.INFO
                    }
                    GlassStatusCard(
                        title = "${strings.urgencyLabel}: ${result.urgencyLevel}",
                        message = result.aiSummary,
                        type = type
                    )
                }
                items(result.possibleConditions) { item ->
                    GlassCard {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(item.condition, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 15.sp, modifier = Modifier.weight(1f))
                            Text("${item.confidence}%", color = tokens.accentCyan, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                        }
                        Spacer(Modifier.height(4.dp))
                        Text(item.description, color = tokens.textSecondary, fontSize = 12.sp)
                    }
                }
                item {
                    GlassCard {
                        Text(strings.precautionsLabel, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Spacer(Modifier.height(6.dp))
                        result.precautions.forEach { p ->
                            Text("• $p", color = tokens.textSecondary, fontSize = 12.sp, modifier = Modifier.padding(vertical = 2.dp))
                        }
                    }
                }
                item {
                    GlassButton(text = strings.proceedToRxDraft, onClick = onDraft)
                }
            }
        }
    }
}

@Composable
fun GlassPrescriptionDraftScreen(onBack: () -> Unit, onGenerate: () -> Unit) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    GlassBackground {
        Column(
            modifier = Modifier.fillMaxSize().statusBarsPadding().padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            GlassHeader(title = strings.rxDraftTitle, subtitle = strings.rxDraftSubtitle, onBack = onBack)
            GlassCard(elevated = true) {
                Text("Amoxicillin · 500 mg", color = tokens.textPrimary, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                Spacer(Modifier.height(6.dp))
                Text("Every 8 hours for 10 days · Take with food and water.", color = tokens.textSecondary, fontSize = 13.sp)
            }
            GlassButton(text = strings.requestDoctorVerification, onClick = onGenerate)
        }
    }
}

@Composable
fun GlassDoctorVerificationScreen(onBack: () -> Unit, onApprove: () -> Unit) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    GlassBackground {
        Column(
            modifier = Modifier.fillMaxSize().statusBarsPadding().padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            GlassHeader(title = strings.doctorVerifyTitle, subtitle = strings.doctorVerifySubtitle, onBack = onBack)
            GlassCard(elevated = true, accentTint = GlassColors.Success) {
                Text(strings.attendingPhysicianReview, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                Spacer(Modifier.height(6.dp))
                Text(strings.rxDraftSubtitle, color = tokens.textSecondary, fontSize = 13.sp)
            }
            GlassButton(text = strings.approveAndSaveRx, onClick = onApprove)
        }
    }
}

@Composable
fun GlassQrVerificationScreen(onBack: () -> Unit, onVerified: () -> Unit) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    GlassBackground {
        Column(
            modifier = Modifier.fillMaxSize().statusBarsPadding().padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            GlassHeader(title = strings.qrVerifyTitle, subtitle = strings.qrVerifySubtitle, onBack = onBack)
            GlassCard(elevated = true) {
                Box(
                    modifier = Modifier.fillMaxWidth().height(160.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text("▣  ${strings.qrVerifyTitle.uppercase()}", color = tokens.accentCyan, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                }
            }
            GlassButton(text = strings.continueToFamilyCare, onClick = onVerified)
        }
    }
}

@Composable
fun GlassFamilyCareScreen(
    onBack: () -> Unit,
    viewModel: FamilyViewModel,
    uid: String
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val members by viewModel.members.collectAsState()
    var showAddDialog by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    var relation by remember { mutableStateOf("") }
    var age by remember { mutableStateOf("") }
    var bloodType by remember { mutableStateOf("") }

    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                GlassHeader(
                    title = strings.familyCare,
                    subtitle = strings.familyCareSubtitle,
                    onBack = onBack,
                    trailing = {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(tokens.accentCyan.copy(alpha = 0.18f))
                                .clickable { showAddDialog = true }
                                .padding(horizontal = 12.dp, vertical = 8.dp)
                        ) {
                            Text(strings.addButton, color = tokens.accentCyan, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }
                )
            }
            if (members.isEmpty()) {
                item {
                    GlassStatusCard(
                        title = strings.familyCare,
                        message = strings.noFamilyMembers,
                        type = GlassStatusType.INFO
                    )
                }
            } else {
                items(members, key = { it.id }) { member ->
                    GlassCard {
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(member.name, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                                Text("${member.relation} · ${strings.ageField} ${member.age} · ${member.bloodType}", color = tokens.textSecondary, fontSize = 12.sp)
                            }
                            Text(
                                text = strings.deleteContact,
                                color = GlassColors.Danger,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.clickable { viewModel.removeMember(uid, member.id) }
                            )
                        }
                    }
                }
            }
        }
    }

    if (showAddDialog) {
        GlassDialog(
            onDismissRequest = { showAddDialog = false },
            title = strings.addFamilyMemberTitle,
            content = {
                GlassInput(value = name, onValueChange = { name = it }, label = strings.fullNameLabel, placeholder = "Priya Sharma")
                GlassInput(value = relation, onValueChange = { relation = it }, label = strings.relationLabel, placeholder = "Mother")
                GlassInput(value = age, onValueChange = { age = it }, label = strings.ageField, placeholder = "62", keyboardType = KeyboardType.Number)
                GlassInput(value = bloodType, onValueChange = { bloodType = it }, label = strings.bloodTypeField, placeholder = "B+")
            },
            confirmButton = {
                GlassButton(
                    text = strings.saveChanges,
                    onClick = {
                        if (name.isNotBlank()) {
                            viewModel.addMember(
                                uid,
                                FamilyMember(
                                    userId = uid,
                                    name = name.trim(),
                                    relation = relation.trim().ifBlank { "Family" },
                                    age = age.toIntOrNull() ?: 0,
                                    bloodType = bloodType.trim().ifBlank { "Unknown" }
                                )
                            )
                            name = ""; relation = ""; age = ""; bloodType = ""
                            showAddDialog = false
                        }
                    }
                )
            },
            dismissButton = {
                TextButton(
                    onClick = { showAddDialog = false },
                    colors = ButtonDefaults.textButtonColors(contentColor = tokens.textSecondary)
                ) { Text(strings.cancel) }
            }
        )
    }
}
