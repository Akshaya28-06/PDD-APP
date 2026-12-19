package com.example.pddapp.ui.screens

import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.pddapp.data.model.EmergencyContact
import com.example.pddapp.data.model.MedicalId
import com.example.pddapp.data.model.User
import com.example.pddapp.localization.AppLanguage
import com.example.pddapp.localization.LocalAppStrings
import com.example.pddapp.ui.components.*
import com.example.pddapp.ui.theme.GlassColors
import com.example.pddapp.ui.theme.LocalGlassTokens
import com.example.pddapp.viewmodel.AuthViewModel
import com.example.pddapp.viewmodel.MedicalIdViewModel

@Composable
fun GlassMedicalIdTab(
    user: User?,
    authVM: AuthViewModel,
    medicalIdVM: MedicalIdViewModel,
    uid: String,
    onSettings: () -> Unit,
    onLogout: () -> Unit
) {
    val context = LocalContext.current
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    val medicalId by medicalIdVM.medicalId.collectAsState()

    val displayName = user?.name?.takeIf { it.isNotBlank() }
        ?: medicalId?.fullName?.takeIf { it.isNotBlank() }
        ?: user?.email?.substringBefore("@")
        ?: "Patient"
    val email = user?.email.orEmpty()
    val phone = user?.phone.orEmpty()
    val blood = user?.bloodType?.ifBlank { medicalId?.bloodType ?: "" }.orEmpty().ifBlank { "Not set" }
    val hipaa = user?.hipaaId?.ifBlank { medicalId?.hipaaId ?: "" }.orEmpty().ifBlank { "RX-${uid.take(8).uppercase()}" }
    val allergies = user?.allergies?.ifEmpty { medicalId?.allergies ?: emptyList() } ?: emptyList()
    val conditions = user?.conditions?.ifEmpty { medicalId?.conditions ?: emptyList() } ?: emptyList()
    val contacts = medicalId?.emergencyContacts ?: emptyList()

    // Edit Profile Dialog state
    var showEditProfile by remember { mutableStateOf(false) }
    var editName by remember(user, medicalId) { mutableStateOf(displayName) }
    var editPhone by remember(user) { mutableStateOf(phone) }
    var editBlood by remember(user, medicalId) { mutableStateOf(if (blood == "Not set") "" else blood) }
    var editDob by remember(user, medicalId) { mutableStateOf(user?.dateOfBirth?.ifBlank { medicalId?.dateOfBirth ?: "" }.orEmpty()) }
    var editAddress by remember(user) { mutableStateOf(user?.address.orEmpty()) }
    var editAllergies by remember(user, medicalId) { mutableStateOf(allergies.joinToString(", ")) }
    var editConditions by remember(user, medicalId) { mutableStateOf(conditions.joinToString(", ")) }

    // Emergency Contact Add / Edit Dialog state
    var showContactDialog by remember { mutableStateOf(false) }
    var editingContactIndex by remember { mutableIntStateOf(-1) }
    var contactName by remember { mutableStateOf("") }
    var contactRelation by remember { mutableStateOf("") }
    var contactPhone by remember { mutableStateOf("+91 ") }
    var contactError by remember { mutableStateOf<String?>(null) }

    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                GlassHeader(
                    title = strings.myProfile,
                    subtitle = email.ifBlank { "Firebase Cloud Synced" },
                    trailing = {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Box(
                                modifier = Modifier
                                    .size(40.dp)
                                    .clip(CircleShape)
                                    .background(tokens.surfaceElevated)
                                    .border(1.dp, tokens.borderTop, CircleShape)
                                    .clickable { showEditProfile = true },
                                contentAlignment = Alignment.Center
                            ) { Text("✏️", fontSize = 15.sp) }
                            Box(
                                modifier = Modifier
                                    .size(40.dp)
                                    .clip(CircleShape)
                                    .background(tokens.surfaceElevated)
                                    .border(1.dp, tokens.borderTop, CircleShape)
                                    .clickable(onClick = onSettings),
                                contentAlignment = Alignment.Center
                            ) { Text("⚙", fontSize = 18.sp, color = tokens.textPrimary) }
                        }
                    }
                )
            }

            // Profile Hero Card
            item {
                GlassCard(elevated = true, accentTint = tokens.accentBlue) {
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Box(
                            modifier = Modifier
                                .size(74.dp)
                                .clip(CircleShape)
                                .background(Brush.linearGradient(listOf(tokens.accentCyan, tokens.accentViolet))),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = displayName.firstOrNull()?.uppercase() ?: "P",
                                color = Color.White,
                                fontSize = 30.sp,
                                fontWeight = FontWeight.ExtraBold
                            )
                        }
                        Spacer(Modifier.height(10.dp))
                        Text(displayName, color = tokens.textPrimary, fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
                        Spacer(Modifier.height(6.dp))
                        Text("Blood: $blood  ·  ID: $hipaa", color = tokens.accentCyan, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        Spacer(Modifier.height(14.dp))
                        GlassButton(
                            text = strings.editProfile,
                            primary = false,
                            onClick = { showEditProfile = true }
                        )
                    }
                }
            }

            // Contact & Clinical Summary
            item {
                GlassCard {
                    Text(strings.clinicalDetailsLabel, color = tokens.textSecondary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(8.dp))
                    Text("${strings.phoneLabel}: ${phone.ifBlank { strings.notSetLabel }}", color = tokens.textPrimary, fontSize = 13.sp)
                    Spacer(Modifier.height(4.dp))
                    Text("${strings.dobLabel}: ${user?.dateOfBirth?.ifBlank { medicalId?.dateOfBirth ?: strings.notSetLabel } ?: strings.notSetLabel}", color = tokens.textPrimary, fontSize = 13.sp)
                    Spacer(Modifier.height(4.dp))
                    Text("${strings.allergiesLabel}: ${if (allergies.isEmpty()) strings.noneLabel else allergies.joinToString(", ")}", color = GlassColors.Warning, fontSize = 13.sp)
                    Spacer(Modifier.height(4.dp))
                    Text("${strings.conditionsLabel}: ${if (conditions.isEmpty()) strings.noneLabel else conditions.joinToString(", ")}", color = tokens.textPrimary, fontSize = 13.sp)
                }
            }

            // Emergency Contacts Manager (+91 Indian Mobile Validation + CRUD)
            item {
                GlassCard(elevated = true, accentTint = GlassColors.Danger) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = strings.emergencyContactsTitle,
                            color = tokens.textPrimary,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 15.sp
                        )
                        Text(
                            text = "+ ${strings.addContact}",
                            color = tokens.accentCyan,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .clickable {
                                    editingContactIndex = -1
                                    contactName = ""
                                    contactRelation = ""
                                    contactPhone = "+91 "
                                    contactError = null
                                    showContactDialog = true
                                }
                                .padding(6.dp)
                        )
                    }
                    Spacer(Modifier.height(10.dp))

                    if (contacts.isEmpty()) {
                        Text(strings.noEmergencyContacts, color = tokens.textSecondary, fontSize = 12.sp)
                    } else {
                        contacts.forEachIndexed { index, contact ->
                            ContactItemRow(
                                contact = contact,
                                onCall = {
                                    val sanitized = contact.phone.replace(Regex("[^+0-9]"), "")
                                    context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:$sanitized")))
                                },
                                onEdit = {
                                    editingContactIndex = index
                                    contactName = contact.name
                                    contactRelation = contact.relation
                                    contactPhone = contact.phone
                                    contactError = null
                                    showContactDialog = true
                                },
                                onDelete = {
                                    medicalIdVM.deleteEmergencyContact(uid, index) { ok, err ->
                                        if (!ok) {
                                            Toast.makeText(context, err ?: "Delete failed", Toast.LENGTH_SHORT).show()
                                        }
                                    }
                                }
                            )
                            if (index < contacts.lastIndex) Spacer(Modifier.height(8.dp))
                        }
                    }
                }
            }

            // Logout
            item {
                GlassButton(
                    text = strings.logoutButton,
                    danger = true,
                    onClick = onLogout
                )
            }
        }
    }

    // Edit Profile Dialog (preserves emergencyContacts, insuranceProvider, policyNumber!)
    if (showEditProfile) {
        GlassDialog(
            onDismissRequest = { showEditProfile = false },
            title = strings.editProfile,
            content = {
                GlassInput(value = editName, onValueChange = { editName = it }, label = strings.fullNameLabel)
                GlassInput(value = editPhone, onValueChange = { editPhone = it }, label = strings.phoneLabel, keyboardType = KeyboardType.Phone)
                GlassInput(value = editBlood, onValueChange = { editBlood = it }, label = "Blood Type")
                GlassInput(value = editDob, onValueChange = { editDob = it }, label = "Date of Birth")
                GlassInput(value = editAddress, onValueChange = { editAddress = it }, label = "Address")
                GlassInput(value = editAllergies, onValueChange = { editAllergies = it }, label = strings.allergiesLabel)
                GlassInput(value = editConditions, onValueChange = { editConditions = it }, label = strings.conditionsLabel)
            },
            confirmButton = {
                GlassButton(
                    text = strings.saveChanges,
                    onClick = {
                        val allergyList = editAllergies.split(",").map { it.trim() }.filter { it.isNotEmpty() }
                        val conditionList = editConditions.split(",").map { it.trim() }.filter { it.isNotEmpty() }
                        val updatedUser = (user ?: User(uid = uid)).copy(
                            uid = uid,
                            name = editName.trim().ifBlank { displayName },
                            phone = editPhone.trim(),
                            bloodType = editBlood.trim().ifBlank { "O+" },
                            dateOfBirth = editDob.trim(),
                            address = editAddress.trim(),
                            allergies = allergyList,
                            conditions = conditionList
                        )
                        authVM.updateUser(updatedUser) { ok, err ->
                            if (!ok) {
                                Toast.makeText(context, err ?: "Profile save failed", Toast.LENGTH_SHORT).show()
                            }
                        }
                        val baseMedId = medicalId ?: MedicalId(userId = uid)
                        medicalIdVM.save(
                            uid,
                            baseMedId.copy(
                                userId = uid,
                                fullName = updatedUser.name,
                                bloodType = updatedUser.bloodType,
                                dateOfBirth = updatedUser.dateOfBirth,
                                allergies = updatedUser.allergies,
                                conditions = updatedUser.conditions,
                                hipaaId = updatedUser.hipaaId
                            )
                        ) { ok, err ->
                            val msg = if (ok) "Profile updated" else (err ?: "Failed to save Medical ID")
                            Toast.makeText(context, msg, Toast.LENGTH_SHORT).show()
                        }
                        showEditProfile = false
                    }
                )
            },
            dismissButton = {
                TextButton(
                    onClick = { showEditProfile = false },
                    colors = ButtonDefaults.textButtonColors(contentColor = tokens.textSecondary)
                ) { Text(strings.cancel) }
            }
        )
    }

    // Add / Edit Emergency Contact Dialog
    if (showContactDialog) {
        GlassDialog(
            onDismissRequest = { showContactDialog = false },
            title = if (editingContactIndex >= 0) strings.editContact else strings.addContact,
            content = {
                if (contactError != null) {
                    GlassStatusCard(
                        title = "Validation Error",
                        message = contactError ?: "",
                        type = GlassStatusType.DANGER
                    )
                }
                GlassInput(
                    value = contactName,
                    onValueChange = { contactName = it; contactError = null },
                    label = strings.contactNameLabel,
                    placeholder = "Rohan Verma"
                )
                GlassInput(
                    value = contactRelation,
                    onValueChange = { contactRelation = it; contactError = null },
                    label = strings.relationLabel,
                    placeholder = "Spouse"
                )
                GlassInput(
                    value = contactPhone,
                    onValueChange = { contactPhone = it; contactError = null },
                    label = strings.phoneLabel,
                    placeholder = strings.indianPhoneHint,
                    keyboardType = KeyboardType.Phone
                )
            },
            confirmButton = {
                GlassButton(
                    text = strings.saveChanges,
                    onClick = {
                        val callback: (Boolean, String?) -> Unit = { ok, err ->
                            if (ok) {
                                showContactDialog = false
                            } else {
                                contactError = err
                            }
                        }
                        if (editingContactIndex >= 0) {
                            medicalIdVM.editEmergencyContact(uid, editingContactIndex, contactName, contactRelation, contactPhone, callback)
                        } else {
                            medicalIdVM.addEmergencyContact(uid, contactName, contactRelation, contactPhone, callback)
                        }
                    }
                )
            },
            dismissButton = {
                TextButton(
                    onClick = { showContactDialog = false },
                    colors = ButtonDefaults.textButtonColors(contentColor = tokens.textSecondary)
                ) { Text(strings.cancel) }
            }
        )
    }
}

@Composable
private fun ContactItemRow(
    contact: EmergencyContact,
    onCall: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(tokens.surfaceColor)
            .border(1.dp, tokens.borderBottom, RoundedCornerShape(14.dp))
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(Modifier.weight(1f)) {
            Text("${contact.name} (${contact.relation})", color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 13.sp)
            Text(contact.phone, color = tokens.textSecondary, fontSize = 12.sp)
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("📞", fontSize = 16.sp, modifier = Modifier.clickable(onClick = onCall))
            Text("✏️", fontSize = 15.sp, modifier = Modifier.clickable(onClick = onEdit))
            Text("🗑", fontSize = 15.sp, modifier = Modifier.clickable(onClick = onDelete))
        }
    }
}

@Composable
fun GlassSettingsScreen(
    currentLanguage: AppLanguage,
    onSelectLanguage: (AppLanguage) -> Unit,
    darkTheme: Boolean,
    onDarkThemeChange: (Boolean) -> Unit,
    fontScale: Float,
    onFontScaleChange: (Float) -> Unit,
    highContrast: Boolean,
    onHighContrastChange: (Boolean) -> Unit,
    largeTapTargets: Boolean,
    onLargeTapTargetsChange: (Boolean) -> Unit,
    speechSpeed: Float,
    onSpeechSpeedChange: (Float) -> Unit,
    onBack: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current

    GlassBackground {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                GlassHeader(title = strings.settingsTitle, onBack = onBack)
            }
            item {
                GlassCard {
                    Text(strings.languageSettings, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Spacer(Modifier.height(10.dp))
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        AppLanguage.entries.forEach { lang ->
                            val selected = lang == currentLanguage
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (selected) tokens.accentCyan else tokens.surfaceColor)
                                    .clickable { onSelectLanguage(lang) }
                                    .padding(vertical = 8.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = lang.code.uppercase(),
                                    color = if (selected) GlassColors.DeepNavy else tokens.textPrimary,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp
                                )
                            }
                        }
                    }
                }
            }
            item {
                GlassToggleCard(strings.darkThemeTitle, strings.darkThemeSubtitle, darkTheme, onDarkThemeChange)
            }
            item {
                GlassCard {
                    Text("${strings.textSize} (${String.format("%.0f%%", fontScale * 100)})", color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Spacer(Modifier.height(10.dp))
                    val scales = listOf("Standard" to 1.0f, "Large" to 1.15f, "Max" to 1.3f)
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        scales.forEach { (label, value) ->
                            val selected = kotlin.math.abs(fontScale - value) < 0.05f
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (selected) tokens.accentBlue else tokens.surfaceColor)
                                    .clickable { onFontScaleChange(value) }
                                    .padding(vertical = 10.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(label, color = if (selected) Color.White else tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
            item {
                GlassToggleCard(strings.highContrast, "Boosts text and border contrast", highContrast, onHighContrastChange)
            }
            item {
                GlassToggleCard(strings.largeTapTargets, "Increases button height for motor assist", largeTapTargets, onLargeTapTargetsChange)
            }
            item {
                GlassCard {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(strings.speechSpeed, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Text(String.format("%.1fx", speechSpeed), color = tokens.accentCyan, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    }
                    Slider(
                        value = speechSpeed,
                        onValueChange = onSpeechSpeedChange,
                        valueRange = 0.5f..2.0f,
                        colors = SliderDefaults.colors(
                            activeTrackColor = tokens.accentCyan,
                            thumbColor = tokens.accentCyan
                        )
                    )
                }
            }
        }
    }
}

@Composable
private fun GlassToggleCard(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    val tokens = LocalGlassTokens.current
    GlassCard {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(title, color = tokens.textPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                Text(subtitle, color = tokens.textSecondary, fontSize = 11.sp)
            }
            Switch(
                checked = checked,
                onCheckedChange = onCheckedChange,
                colors = SwitchDefaults.colors(
                    checkedThumbColor = Color.White,
                    checkedTrackColor = tokens.accentCyan
                )
            )
        }
    }
}

@Composable
fun GlassLogoutConfirmScreen(
    onConfirm: () -> Unit,
    onCancel: () -> Unit
) {
    val tokens = LocalGlassTokens.current
    val strings = LocalAppStrings.current
    GlassBackground {
        Column(
            modifier = Modifier.fillMaxSize().statusBarsPadding().padding(28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            GlassCard(elevated = true, accentTint = GlassColors.Danger) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("🚪", fontSize = 36.sp)
                    Spacer(Modifier.height(14.dp))
                    Text(strings.logoutConfirmTitle, color = tokens.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, textAlign = TextAlign.Center)
                    Spacer(Modifier.height(8.dp))
                    Text(strings.logoutConfirmMessage, color = tokens.textSecondary, fontSize = 13.sp, textAlign = TextAlign.Center)
                    Spacer(Modifier.height(24.dp))
                    GlassButton(text = strings.confirmLogout, danger = true, onClick = onConfirm)
                    Spacer(Modifier.height(10.dp))
                    GlassButton(text = strings.cancel, primary = false, onClick = onCancel)
                }
            }
        }
    }
}
