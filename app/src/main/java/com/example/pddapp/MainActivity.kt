package com.example.pddapp

import android.app.Activity
import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Density
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.pddapp.data.model.Prescription
import com.example.pddapp.localization.LanguageManager
import com.example.pddapp.localization.LocalAppStrings
import com.example.pddapp.localization.stringsFor
import com.example.pddapp.tts.VoiceNarrationManager
import com.example.pddapp.ui.components.GlassNavItem
import com.example.pddapp.ui.components.GlassNavigationBar
import com.example.pddapp.ui.screens.*
import com.example.pddapp.ui.theme.PddAppTheme
import com.example.pddapp.viewmodel.*

private enum class Screen {
    SPLASH, GETTING_STARTED, ONBOARDING, LOGIN, REGISTER, RECOVER,
    HOME, SEARCH, NOTIFICATIONS, UPLOAD, SCANNING, VERIFIED, TRANSLATION, LANGUAGES,
    ASSISTANT, CLINICAL_SYMPTOMS, CLINICAL_RESULT, RX_DRAFT, DOCTOR_VERIFY, QR_VERIFY,
    FAMILY_CARE, SETTINGS, LOGOUT_CONFIRM
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            RxTranslateApp()
        }
    }
}

@Composable
fun RxTranslateApp() {
    val context = LocalContext.current
    val activity = context as Activity
    val prefs = remember { context.getSharedPreferences("pdd_app_prefs", Context.MODE_PRIVATE) }

    // ── Managers (Localization & Voice Narration) ────────────────────────────
    val languageManager = remember { LanguageManager(context) }
    val currentLanguage by languageManager.currentLanguage.collectAsState()
    val appStrings = remember(currentLanguage) { stringsFor(currentLanguage) }

    val ttsManager = remember { VoiceNarrationManager(context) }
    DisposableEffect(Unit) {
        onDispose { ttsManager.shutdown() }
    }

    // ── Persisted Settings ───────────────────────────────────────────────────
    var darkTheme by remember { mutableStateOf(prefs.getBoolean("pref_dark_theme", true)) }
    var fontScale by remember { mutableFloatStateOf(prefs.getFloat("pref_font_scale", 1.0f)) }
    var highContrast by remember { mutableStateOf(prefs.getBoolean("pref_high_contrast", false)) }
    var largeTapTargets by remember { mutableStateOf(prefs.getBoolean("pref_large_tap_targets", false)) }
    var speechSpeed by remember { mutableFloatStateOf(prefs.getFloat("pref_speech_speed", 1.0f)) }

    LaunchedEffect(speechSpeed) {
        ttsManager.setSpeechRate(speechSpeed)
    }

    val hasCompletedOnboarding = remember { mutableStateOf(prefs.getBoolean("has_completed_onboarding", false)) }
    var screen by remember { mutableStateOf(Screen.SPLASH) }
    var onboardingPage by remember { mutableIntStateOf(0) }
    var selectedTab by remember { mutableIntStateOf(0) }

    // ── ViewModels ───────────────────────────────────────────────────────────
    val authVM: AuthViewModel = viewModel()
    val assistantVM: AssistantViewModel = viewModel()
    val clinicalVM: ClinicalViewModel = viewModel()
    val medicalIdVM: MedicalIdViewModel = viewModel()
    val familyVM: FamilyViewModel = viewModel()
    val homeVM: HomeViewModel = viewModel()
    val prescriptionVM: PrescriptionViewModel = viewModel()

    val currentUserState by authVM.currentUser.collectAsState()
    val authState by authVM.state.collectAsState()
    val medicalIdState by medicalIdVM.medicalId.collectAsState()
    val recentPrescriptions by homeVM.recentPrescriptions.collectAsState()
    val sosStatus by homeVM.sosStatus.collectAsState()

    val activeUid = currentUserState?.uid ?: authVM.currentUserId()

    // Sync user-scoped Firestore data whenever authenticated UID changes
    LaunchedEffect(activeUid) {
        if (activeUid.isNotBlank()) {
            homeVM.loadDashboard(activeUid)
            prescriptionVM.loadHistory(activeUid)
            medicalIdVM.load(activeUid, currentUserState?.name ?: "")
            familyVM.load(activeUid)
        } else {
            homeVM.clear()
            prescriptionVM.clear()
            medicalIdVM.clear()
            familyVM.clear()
        }
    }

    // Redirect to Login if session expires mid-use
    LaunchedEffect(authState) {
        if (authState is AuthState.SessionExpired && screen !in setOf(Screen.SPLASH, Screen.LOGIN)) {
            screen = Screen.LOGIN
        }
    }

    fun onAuthenticated() {
        prefs.edit().putBoolean("has_completed_onboarding", true).apply()
        hasCompletedOnboarding.value = true
        val uid = authVM.currentUserId()
        if (uid.isNotBlank()) {
            homeVM.loadDashboard(uid)
            prescriptionVM.loadHistory(uid)
            medicalIdVM.load(uid, currentUserState?.name ?: "")
            familyVM.load(uid)
        }
        selectedTab = 0
        screen = Screen.HOME
    }

    BackHandler {
        when (screen) {
            Screen.HOME -> {
                if (selectedTab != 0) selectedTab = 0 else activity.moveTaskToBack(true)
            }
            Screen.ASSISTANT, Screen.CLINICAL_SYMPTOMS, Screen.SEARCH, Screen.NOTIFICATIONS,
            Screen.UPLOAD, Screen.FAMILY_CARE, Screen.SETTINGS, Screen.LOGOUT_CONFIRM -> {
                selectedTab = 0
                screen = Screen.HOME
            }
            Screen.CLINICAL_RESULT -> screen = Screen.CLINICAL_SYMPTOMS
            Screen.RX_DRAFT -> screen = Screen.CLINICAL_RESULT
            Screen.DOCTOR_VERIFY -> screen = Screen.RX_DRAFT
            Screen.QR_VERIFY -> screen = Screen.DOCTOR_VERIFY
            Screen.TRANSLATION -> screen = Screen.VERIFIED
            Screen.LANGUAGES -> screen = Screen.HOME
            Screen.SCANNING -> screen = Screen.UPLOAD
            Screen.VERIFIED -> screen = Screen.UPLOAD
            Screen.REGISTER, Screen.RECOVER -> screen = Screen.LOGIN
            Screen.ONBOARDING -> {
                if (onboardingPage > 0) onboardingPage-- else screen = Screen.GETTING_STARTED
            }
            else -> activity.moveTaskToBack(true)
        }
    }

    val showNav = screen !in setOf(
        Screen.SPLASH, Screen.GETTING_STARTED, Screen.ONBOARDING,
        Screen.LOGIN, Screen.REGISTER, Screen.RECOVER, Screen.LOGOUT_CONFIRM
    )
    val activeTab = when (screen) {
        Screen.CLINICAL_SYMPTOMS, Screen.CLINICAL_RESULT,
        Screen.RX_DRAFT, Screen.DOCTOR_VERIFY, Screen.QR_VERIFY -> 2
        Screen.ASSISTANT -> 3
        else -> selectedTab
    }
    val assistantListState = rememberLazyListState()
    val isImeVisible = WindowInsets.ime.getBottom(LocalDensity.current) > 0

    val baseDensity = LocalDensity.current
    val scaledDensity = remember(baseDensity, fontScale) {
        Density(density = baseDensity.density, fontScale = baseDensity.fontScale * fontScale)
    }

    CompositionLocalProvider(
        LocalAppStrings provides appStrings,
        LocalDensity provides scaledDensity
    ) {
        PddAppTheme(
            darkTheme = darkTheme,
            highContrast = highContrast,
            largeTapTargets = largeTapTargets
        ) {
            Box(Modifier.fillMaxSize()) {
                when (screen) {
                    Screen.SPLASH -> GlassSplashScreen {
                        if (authVM.isLoggedIn) {
                            authVM.verifySession { valid ->
                                screen = if (valid) Screen.HOME else Screen.LOGIN
                            }
                        } else if (hasCompletedOnboarding.value) {
                            screen = Screen.LOGIN
                        } else {
                            screen = Screen.GETTING_STARTED
                        }
                    }
                    Screen.GETTING_STARTED -> GlassGettingStartedScreen {
                        screen = Screen.ONBOARDING
                    }
                    Screen.ONBOARDING -> GlassOnboardingScreen(
                        page = onboardingPage,
                        onNext = { if (onboardingPage == 2) screen = Screen.LOGIN else onboardingPage++ },
                        onSkip = { screen = Screen.LOGIN }
                    )
                    Screen.LOGIN -> GlassLoginScreen(
                        authVM = authVM,
                        onLoginSuccess = { onAuthenticated() },
                        onRegister = { authVM.resetState(); screen = Screen.REGISTER },
                        onRecover = { authVM.resetState(); screen = Screen.RECOVER }
                    )
                    Screen.REGISTER -> GlassRegisterScreen(
                        authVM = authVM,
                        onBack = { authVM.resetState(); screen = Screen.LOGIN },
                        onSuccess = { onAuthenticated() }
                    )
                    Screen.RECOVER -> GlassRecoverScreen(
                        authVM = authVM,
                        onBack = { screen = Screen.LOGIN }
                    )
                    Screen.HOME -> {
                        when (selectedTab) {
                            1 -> GlassScanHistoryTab(
                                viewModel = prescriptionVM,
                                uid = activeUid,
                                ttsManager = ttsManager,
                                currentLanguage = currentLanguage,
                                onBackToHome = { selectedTab = 0 }
                            )
                            4 -> GlassMedicalIdTab(
                                user = currentUserState,
                                authVM = authVM,
                                medicalIdVM = medicalIdVM,
                                uid = activeUid,
                                onSettings = { screen = Screen.SETTINGS },
                                onLogout = { screen = Screen.LOGOUT_CONFIRM }
                            )
                            else -> GlassHomeDashboard(
                                currentUser = currentUserState,
                                medicalId = medicalIdState,
                                recentPrescriptions = recentPrescriptions,
                                currentLanguage = currentLanguage,
                                homeVM = homeVM,
                                activeUid = activeUid,
                                onScan = { screen = Screen.UPLOAD },
                                onSearch = { screen = Screen.SEARCH },
                                onAssistant = { screen = Screen.ASSISTANT },
                                onClinical = { clinicalVM.reset(); screen = Screen.CLINICAL_SYMPTOMS },
                                onFamily = { screen = Screen.FAMILY_CARE },
                                onLanguages = { screen = Screen.LANGUAGES },
                                onNotifications = { screen = Screen.NOTIFICATIONS },
                                onSettings = { screen = Screen.SETTINGS }
                            )
                        }
                    }
                    Screen.SEARCH -> GlassMedicineSearchScreen { screen = Screen.HOME }
                    Screen.NOTIFICATIONS -> GlassNotificationsScreen(
                        sosStatus = sosStatus,
                        recentPrescriptions = recentPrescriptions,
                        onBack = { screen = Screen.HOME }
                    )
                    Screen.UPLOAD -> GlassUploadDocumentScreen(
                        onBack = { screen = Screen.HOME },
                        viewModel = prescriptionVM,
                        uid = activeUid,
                        currentLanguage = currentLanguage,
                        onStartScan = { screen = Screen.SCANNING }
                    )
                    Screen.SCANNING -> GlassScanningScreen(
                        viewModel = prescriptionVM,
                        onDone = { screen = Screen.VERIFIED }
                    )
                    Screen.VERIFIED -> GlassVerifiedScreen(
                        viewModel = prescriptionVM,
                        currentLanguage = currentLanguage,
                        onProceed = { screen = Screen.TRANSLATION }
                    )
                    Screen.TRANSLATION -> GlassTranslationScreen(
                        viewModel = prescriptionVM,
                        ttsManager = ttsManager,
                        currentLanguage = currentLanguage,
                        onBack = { screen = Screen.VERIFIED },
                        onOpenLanguages = { screen = Screen.LANGUAGES }
                    )
                    Screen.LANGUAGES -> GlassLanguagesScreen(
                        currentLanguage = currentLanguage,
                        onSelectLanguage = { lang ->
                            languageManager.setLanguage(lang)
                            prescriptionVM.setLanguage(lang.displayName)
                        },
                        onBack = { screen = Screen.HOME }
                    )
                    Screen.ASSISTANT -> GlassAiAssistantScreen(
                        onBack = { selectedTab = 0; screen = Screen.HOME },
                        viewModel = assistantVM,
                        ttsManager = ttsManager,
                        currentLanguage = currentLanguage,
                        uid = activeUid,
                        listState = assistantListState
                    )
                    Screen.CLINICAL_SYMPTOMS -> GlassClinicalSymptomsScreen(
                        onBack = { selectedTab = 0; screen = Screen.HOME },
                        onAnalyze = { screen = Screen.CLINICAL_RESULT },
                        viewModel = clinicalVM,
                        uid = activeUid
                    )
                    Screen.CLINICAL_RESULT -> GlassClinicalResultScreen(
                        onBack = { screen = Screen.CLINICAL_SYMPTOMS },
                        onDraft = { screen = Screen.RX_DRAFT },
                        viewModel = clinicalVM
                    )
                    Screen.RX_DRAFT -> GlassPrescriptionDraftScreen(
                        onBack = { screen = Screen.CLINICAL_RESULT },
                        onGenerate = { screen = Screen.DOCTOR_VERIFY }
                    )
                    Screen.DOCTOR_VERIFY -> GlassDoctorVerificationScreen(
                        onBack = { screen = Screen.RX_DRAFT },
                        onApprove = {
                            prescriptionVM.savePrescription(
                                activeUid,
                                Prescription(
                                    medicationName = "Amoxicillin",
                                    dosage = "500mg",
                                    instructions = "Every 8 Hours for 10 days - Take with food and water.",
                                    doctorName = "Attending Physician",
                                    verified = true,
                                    targetLanguage = currentLanguage.displayName
                                )
                            )
                            screen = Screen.QR_VERIFY
                        }
                    )
                    Screen.QR_VERIFY -> GlassQrVerificationScreen(
                        onBack = { screen = Screen.DOCTOR_VERIFY },
                        onVerified = { screen = Screen.FAMILY_CARE }
                    )
                    Screen.FAMILY_CARE -> GlassFamilyCareScreen(
                        onBack = { screen = Screen.HOME },
                        viewModel = familyVM,
                        uid = activeUid
                    )
                    Screen.SETTINGS -> GlassSettingsScreen(
                        currentLanguage = currentLanguage,
                        onSelectLanguage = { lang ->
                            languageManager.setLanguage(lang)
                            prescriptionVM.setLanguage(lang.displayName)
                        },
                        darkTheme = darkTheme,
                        onDarkThemeChange = {
                            darkTheme = it
                            prefs.edit().putBoolean("pref_dark_theme", it).apply()
                        },
                        fontScale = fontScale,
                        onFontScaleChange = {
                            fontScale = it
                            prefs.edit().putFloat("pref_font_scale", it).apply()
                        },
                        highContrast = highContrast,
                        onHighContrastChange = {
                            highContrast = it
                            prefs.edit().putBoolean("pref_high_contrast", it).apply()
                        },
                        largeTapTargets = largeTapTargets,
                        onLargeTapTargetsChange = {
                            largeTapTargets = it
                            prefs.edit().putBoolean("pref_large_tap_targets", it).apply()
                        },
                        speechSpeed = speechSpeed,
                        onSpeechSpeedChange = {
                            speechSpeed = it
                            prefs.edit().putFloat("pref_speech_speed", it).apply()
                        },
                        onBack = { screen = Screen.HOME }
                    )
                    Screen.LOGOUT_CONFIRM -> GlassLogoutConfirmScreen(
                        onConfirm = {
                            ttsManager.stop()
                            authVM.logout()
                            homeVM.clear()
                            prescriptionVM.clear()
                            medicalIdVM.clear()
                            familyVM.clear()
                            assistantVM.clearHistory()
                            clinicalVM.reset()
                            selectedTab = 0
                            screen = Screen.LOGIN
                        },
                        onCancel = { selectedTab = 4; screen = Screen.HOME }
                    )
                }

                if (showNav && !isImeVisible) {
                    GlassNavigationBar(
                        modifier = Modifier.align(Alignment.BottomCenter),
                        selectedIndex = activeTab,
                        items = listOf(
                            GlassNavItem(0, appStrings.navHome, "🏠"),
                            GlassNavItem(1, appStrings.navHistory, "📋"),
                            GlassNavItem(2, appStrings.navClinical, "🩺"),
                            GlassNavItem(3, appStrings.navAssistant, "🤖"),
                            GlassNavItem(4, appStrings.navProfile, "🪪")
                        ),
                        onSelect = { tab ->
                            selectedTab = tab
                            when (tab) {
                                0, 1, 4 -> screen = Screen.HOME
                                2 -> { clinicalVM.reset(); screen = Screen.CLINICAL_SYMPTOMS }
                                3 -> screen = Screen.ASSISTANT
                            }
                        }
                    )
                }
            }
        }
    }
}
