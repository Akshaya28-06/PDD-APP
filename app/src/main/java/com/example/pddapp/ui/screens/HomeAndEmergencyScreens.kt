package com.example.pddapp.ui.screens

import android.content.Intent
import android.net.Uri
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.pddapp.data.model.EmergencyContact
import com.example.pddapp.data.model.MedicalId
import com.example.pddapp.data.model.Prescription
import com.example.pddapp.data.model.User
import com.example.pddapp.data.repository.SosDeliveryStatus
import com.example.pddapp.localization.AppLanguage
import com.example.pddapp.localization.LocalAppStrings
import com.example.pddapp.ui.components.*
import com.example.pddapp.ui.theme.GlassColors
import com.example.pddapp.ui.theme.LocalGlassTokens
import com.example.pddapp.viewmodel.HomeViewModel

data class MedicineRef(val name: String, val dose: String, val note: String)

private val referenceMedicines = listOf(
    MedicineRef("Amoxicillin", "500 mg", "Antibiotic · Every 8 hours with water"),
    MedicineRef("Metformin", "500 mg", "Diabetes · Twice daily after meals"),
    MedicineRef("Lisinopril", "10 mg", "Blood Pressure · Once daily morning"),
    MedicineRef("Atorvastatin", "20 mg", "Cholesterol · Once daily at bedtime"),
    MedicineRef("Paracetamol", "650 mg", "Fever / Pain · Every 6 hours as needed")
)

@Composable
fun GlassHomeDashboard(
    currentUser: User?,
    medicalId: MedicalId?,
    recentPrescriptions: List<Prescription>,
    currentLanguage: AppLanguage,
    homeVM: HomeViewModel,
    activeUid: String,
    onScan: () -> Unit,
    onSearch: () -> Unit,
    onAssistant: () -> Unit,
    onClinical: () -> Unit,
    onFamily: () -> Unit,
    onLanguages: () -> Unit,
    onNotifications: () -> Unit,
    onSettings: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val sosStatus by homeVM.sosStatus.collectAsState()

    val firstName = currentUser?.name?.trim()
        ?.takeIf { it.isNotEmpty() }
        ?.split(" ")
        ?.firstOrNull()
        ?: currentUser?.email?.substringBefore("@")?.takeIf { it.isNotBlank() }
        ?: "Patient"

    GlassBackground {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
        // Top Header
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(Modifier.weight(1f)) {
                    Text(strings.greeting, color = tokens.textSecondary, fontSize = 13.sp)
                    Text(
                        text = firstName,
                        color = tokens.textPrimary,
                        fontSize = 26.sp,
                        fontWeight = FontWeight.ExtraBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    GlassIconPill("🌐 ${currentLanguage.code.uppercase()}", onClick = onLanguages)
                    GlassCircleIcon("🔍", onClick = onSearch)
                    GlassCircleIcon("🔔", onClick = onNotifications)
                    GlassCircleIcon("⚙", onClick = onSettings)
                }
            }
        }

        // Hero Scan Card
        item {
            GlassCard(
                elevated = true,
                accentTint = tokens.accentCyan,
                onClick = onScan
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(
                            text = strings.scanPrescriptionTitle,
                            color = tokens.textPrimary,
                            fontSize = 20.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = strings.scanPrescriptionSubtitle,
                            color = tokens.textSecondary,
                            fontSize = 12.sp,
                            lineHeight = 17.sp
                        )
                        Spacer(Modifier.height(14.dp))
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(Brush.horizontalGradient(listOf(tokens.accentBlue, tokens.accentCyan)))
                                .padding(horizontal = 16.dp, vertical = 9.dp)
                        ) {
                            Text(
                                text = strings.scanNow,
                                color = Color.White,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                    Spacer(Modifier.width(12.dp))
                    Box(
                        modifier = Modifier
                            .size(64.dp)
                            .clip(RoundedCornerShape(18.dp))
                            .background(tokens.accentCyan.copy(alpha = 0.16f))
                            .border(1.dp, tokens.accentCyan.copy(alpha = 0.4f), RoundedCornerShape(18.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("📷", fontSize = 28.sp)
                    }
                }
            }
        }

        // Recent Prescription Card (real data from Firestore, no fake Metformin if none)
        recentPrescriptions.firstOrNull()?.let { latest ->
            item {
                GlassCard(contentPadding = PaddingValues(14.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(CircleShape)
                                .background(tokens.accentViolet.copy(alpha = 0.18f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("💊", fontSize = 18.sp)
                        }
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Text(strings.nextMedicine, color = tokens.textSecondary, fontSize = 11.sp)
                            Text(
                                text = "${latest.medicationName} · ${latest.dosage}",
                                color = tokens.textPrimary,
                                fontWeight = FontWeight.Bold,
                                fontSize = 14.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }
            }
        }

        // Quick Actions Grid
        item {
            Text(
                text = strings.quickActions,
                color = tokens.textPrimary,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold
            )
            Spacer(Modifier.height(10.dp))
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                QuickActionTile("📷", strings.scanMedicine, tokens.accentCyan, Modifier.weight(1f), onScan)
                QuickActionTile("🤖", strings.askAi, GlassColors.Success, Modifier.weight(1f), onAssistant)
            }
            Spacer(Modifier.height(10.dp))
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                QuickActionTile("🩺", strings.symptomCheck, tokens.accentViolet, Modifier.weight(1f), onClinical)
                QuickActionTile("👨‍👩‍👧", strings.familyCare, tokens.accentBlue, Modifier.weight(1f), onFamily)
            }
        }

        // Emergency SOS Card
        item {
            GlassEmergencySosCard(
                currentUser = currentUser,
                medicalId = medicalId,
                sosStatus = sosStatus,
                onTriggerSos = {
                    homeVM.triggerSos(
                        uid = activeUid,
                        patientName = currentUser?.name?.ifBlank { medicalId?.fullName ?: "" } ?: "",
                        bloodType = currentUser?.bloodType ?: medicalId?.bloodType ?: "",
                        allergies = currentUser?.allergies?.ifEmpty { medicalId?.allergies ?: emptyList() } ?: emptyList(),
                        contacts = medicalId?.emergencyContacts ?: emptyList()
                    )
                },
                onResetSos = { homeVM.resetSosStatus() }
            )
        }
        }
    }
}

@Composable
private fun GlassCircleIcon(icon: String, onClick: () -> Unit) {
    val tokens = LocalGlassTokens.current
    Box(
        modifier = Modifier
            .size(40.dp)
            .clip(CircleShape)
            .background(tokens.surfaceElevated)
            .border(1.dp, tokens.borderTop, CircleShape)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Text(icon, fontSize = 16.sp, color = tokens.textPrimary)
    }
}

@Composable
private fun GlassIconPill(text: String, onClick: () -> Unit) {
    val tokens = LocalGlassTokens.current
    Box(
        modifier = Modifier
            .height(40.dp)
            .clip(RoundedCornerShape(20.dp))
            .background(tokens.surfaceElevated)
            .border(1.dp, tokens.borderTop, RoundedCornerShape(20.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(text, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = tokens.accentCyan)
    }
}

@Composable
private fun QuickActionTile(
    icon: String,
    title: String,
    tint: Color,
    modifier: Modifier,
    onClick: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    GlassCard(
        modifier = modifier,
        accentTint = tint,
        onClick = onClick,
        contentPadding = PaddingValues(14.dp)
    ) {
        Box(
            modifier = Modifier
                .size(36.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(tint.copy(alpha = 0.2f)),
            contentAlignment = Alignment.Center
        ) {
            Text(icon, fontSize = 18.sp)
        }
        Spacer(Modifier.height(10.dp))
        Text(
            text = title,
            color = tokens.textPrimary,
            fontWeight = FontWeight.Bold,
            fontSize = 14.sp,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
fun GlassEmergencySosCard(
    currentUser: User?,
    medicalId: MedicalId?,
    sosStatus: SosDeliveryStatus,
    onTriggerSos: () -> Unit,
    onResetSos: () -> Unit
) {
    val context = LocalContext.current
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    var showConfirmDialog by remember { mutableStateOf(false) }

    val patientName = currentUser?.name?.takeIf { it.isNotBlank() }
        ?: medicalId?.fullName?.takeIf { it.isNotBlank() }
        ?: currentUser?.email?.substringBefore("@")
        ?: "Authenticated Patient"
    val allergies = (currentUser?.allergies?.ifEmpty { medicalId?.allergies ?: emptyList() } ?: emptyList())
    val contacts = medicalId?.emergencyContacts ?: emptyList()

    val infinite = rememberInfiniteTransition(label = "sosPulse")
    val pulseScale by infinite.animateFloat(
        initialValue = 1f,
        targetValue = 1.25f,
        animationSpec = infiniteRepeatable(tween(1200, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "sosScale"
    )

    GlassCard(
        elevated = true,
        accentTint = GlassColors.Danger
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = strings.emergencySos,
                color = GlassColors.Danger,
                fontSize = 12.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = 1.2.sp
            )
            Spacer(Modifier.height(2.dp))
            Text(
                text = strings.sosSubtitle,
                color = tokens.textSecondary,
                fontSize = 11.sp
            )
            Spacer(Modifier.height(18.dp))

            Box(contentAlignment = Alignment.Center, modifier = Modifier.size(116.dp)) {
                Box(
                    modifier = Modifier
                        .size(116.dp)
                        .graphicsLayer { scaleX = pulseScale; scaleY = pulseScale }
                        .clip(CircleShape)
                        .background(GlassColors.Danger.copy(alpha = 0.22f))
                )
                Box(
                    modifier = Modifier
                        .size(92.dp)
                        .clip(CircleShape)
                        .background(Brush.radialGradient(listOf(GlassColors.Danger, GlassColors.DangerDeep)))
                        .border(2.dp, Color.White.copy(alpha = 0.45f), CircleShape)
                        .clickable(enabled = sosStatus !is SosDeliveryStatus.Sending) {
                            showConfirmDialog = true
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = if (sosStatus is SosDeliveryStatus.Sending) "…" else "SOS",
                        color = Color.White,
                        fontSize = 24.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                }
            }

            Spacer(Modifier.height(10.dp))
            Text(
                text = strings.tapForSos,
                color = GlassColors.Danger,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold
            )

            // Actual Server Delivery Status
            when (sosStatus) {
                is SosDeliveryStatus.Sending -> {
                    Spacer(Modifier.height(12.dp))
                    GlassStatusCard(
                        title = strings.sosSending,
                        message = "",
                        type = GlassStatusType.WARNING
                    )
                }
                is SosDeliveryStatus.Delivered -> {
                    Spacer(Modifier.height(12.dp))
                    GlassStatusCard(
                        title = strings.sosDelivered,
                        message = "Alert ID: ${sosStatus.alertId.take(10)}",
                        type = GlassStatusType.SUCCESS
                    )
                }
                is SosDeliveryStatus.Failed -> {
                    Spacer(Modifier.height(12.dp))
                    GlassStatusCard(
                        title = strings.sosFailed,
                        message = sosStatus.reason,
                        type = GlassStatusType.DANGER
                    )
                }
                SosDeliveryStatus.Idle -> Unit
            }

            Spacer(Modifier.height(14.dp))

            // Real Patient Medical ID summary
            GlassCard(
                contentPadding = PaddingValues(12.dp),
                shape = RoundedCornerShape(16.dp)
            ) {
                Text("PATIENT: $patientName", color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Spacer(Modifier.height(3.dp))
                Text(
                    text = if (allergies.isEmpty()) "Allergies: None recorded" else "Allergies: ${allergies.joinToString(", ")}",
                    color = if (allergies.isEmpty()) tokens.textSecondary else GlassColors.Danger,
                    fontSize = 11.sp
                )
                Spacer(Modifier.height(3.dp))
                Text(
                    text = "Blood Type: ${currentUser?.bloodType?.ifBlank { medicalId?.bloodType } ?: "Not set"}",
                    color = tokens.textSecondary,
                    fontSize = 11.sp
                )
            }

            Spacer(Modifier.height(12.dp))

            // India Emergency Dial buttons (112 & 108)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                GlassButton(
                    text = "112",
                    danger = true,
                    modifier = Modifier.weight(1f),
                    leadingIcon = "📞",
                    onClick = {
                        context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:112")))
                    }
                )
                GlassButton(
                    text = "108",
                    primary = false,
                    modifier = Modifier.weight(1f),
                    leadingIcon = "🚑",
                    onClick = {
                        context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:108")))
                    }
                )
            }

            if (contacts.isNotEmpty()) {
                Spacer(Modifier.height(10.dp))
                contacts.take(2).forEach { contact ->
                    Spacer(Modifier.height(6.dp))
                    DialContactRow(contact) {
                        val sanitized = contact.phone.replace(Regex("[^+0-9]"), "")
                        context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:$sanitized")))
                    }
                }
            }
        }
    }

    if (showConfirmDialog) {
        GlassDialog(
            onDismissRequest = { showConfirmDialog = false },
            title = strings.sosConfirmTitle,
            content = {
                Text(strings.sosConfirmMessage, fontSize = 13.sp, lineHeight = 19.sp)
            },
            confirmButton = {
                GlassButton(
                    text = strings.confirmSendSos,
                    danger = true,
                    onClick = {
                        showConfirmDialog = false
                        onResetSos()
                        onTriggerSos()
                    }
                )
            },
            dismissButton = {
                TextButton(
                    onClick = { showConfirmDialog = false },
                    colors = ButtonDefaults.textButtonColors(contentColor = tokens.textSecondary)
                ) {
                    Text(strings.cancel)
                }
            }
        )
    }
}

@Composable
private fun DialContactRow(contact: EmergencyContact, onDial: () -> Unit) {
    val tokens = LocalGlassTokens.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(tokens.surfaceElevated)
            .border(1.dp, tokens.borderTop, RoundedCornerShape(14.dp))
            .clickable(onClick = onDial)
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text("📞", fontSize = 15.sp)
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            Text("${contact.name} (${contact.relation})", color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 12.sp)
            Text(contact.phone, color = tokens.textSecondary, fontSize = 11.sp)
        }
        Text("Call", color = tokens.accentCyan, fontWeight = FontWeight.Bold, fontSize = 12.sp)
    }
}

@Composable
fun GlassMedicineSearchScreen(onBack: () -> Unit) {
    val tokens = LocalGlassTokens.current
    var query by remember { mutableStateOf("") }
    val filtered = remember(query) {
        if (query.isBlank()) referenceMedicines
        else referenceMedicines.filter {
            it.name.contains(query, ignoreCase = true) || it.note.contains(query, ignoreCase = true)
        }
    }

    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(horizontal = 20.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                GlassHeader(title = "Medicine Reference", subtitle = "Search common medications", onBack = onBack)
            }
            item {
                GlassInput(
                    value = query,
                    onValueChange = { query = it },
                    label = "Search",
                    placeholder = "e.g. Amoxicillin, Metformin..."
                )
            }
            items(filtered) { med ->
                GlassCard {
                    Text("${med.name} · ${med.dose}", color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    Spacer(Modifier.height(4.dp))
                    Text(med.note, color = tokens.textSecondary, fontSize = 12.sp)
                }
            }
        }
    }
}

@Composable
fun GlassNotificationsScreen(
    sosStatus: SosDeliveryStatus,
    recentPrescriptions: List<Prescription>,
    onBack: () -> Unit
) {
    val strings = LocalAppStrings.current
    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(horizontal = 20.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                GlassHeader(title = strings.notificationsTitle, onBack = onBack)
            }
            if (sosStatus is SosDeliveryStatus.Delivered) {
                item {
                    GlassStatusCard(
                        title = strings.sosDelivered,
                        message = "Alert ID: ${sosStatus.alertId}",
                        type = GlassStatusType.SUCCESS
                    )
                }
            }
            if (recentPrescriptions.isEmpty() && sosStatus !is SosDeliveryStatus.Delivered) {
                item {
                    GlassStatusCard(
                        title = strings.notificationsTitle,
                        message = strings.noNotifications,
                        type = GlassStatusType.INFO
                    )
                }
            } else {
                items(recentPrescriptions) { rx ->
                    GlassStatusCard(
                        title = "${rx.medicationName} (${rx.dosage})",
                        message = "${rx.targetLanguage}: ${rx.instructions}",
                        type = GlassStatusType.INFO
                    )
                }
            }
        }
    }
}
