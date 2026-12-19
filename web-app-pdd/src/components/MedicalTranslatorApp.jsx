import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Camera, 
  Grid, 
  MessageSquare, 
  Clock, 
  User, 
  Settings, 
  Moon, 
  Sun, 
  Sparkles, 
  Languages, 
  ChevronDown, 
  ArrowUpRight, 
  MapPin, 
  Pill, 
  CheckCircle2, 
  AlertTriangle, 
  Volume2, 
  Share2, 
  ShieldCheck,
  Activity,
  HeartPulse,
  Stethoscope,
  Download,
  Plus
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  MEDICAL_TRANSLATION_DATA, 
  TRANSLATION_LANGUAGES, 
  CLINICAL_MODES, 
  SOURCE_LANGUAGES 
} from '../data/medicalTranslationData';
import { RxAssistChatView } from './views/RxAssistChatView';
import { ScanHistoryView } from './views/ScanHistoryView';
import { MyProfileView } from './views/MyProfileView';
import { SymptomCheckerView } from './views/SymptomCheckerView';
import { DrugDirectoryView } from './views/DrugDirectoryView';
import { ScanRxWorkflowView } from './views/ScanRxWorkflowView';
import { SettingsView } from './views/SettingsView';
import { EmergencySosView } from './views/EmergencySosView';
import { SplashScreen } from './SplashScreen';
import { AuthScreen } from './AuthScreen';
import { auth, saveAdherenceLogToFirestore } from '../services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import '../styles/orizon.css';

export function MedicalTranslatorApp() {
  // Splash Screen State
  const [showSplash, setShowSplash] = useState(true);

  // Authentication View State: 'pin' | 'recover-pin' | 'create-profile'
  const [authView, setAuthView] = useState('pin');
  const [currentUser, setCurrentUser] = useState(null);

  // Master Canvas View Navigation:
  // 'dashboard' | 'assistant' | 'history' | 'profile' | 'clinical-ai' | 'directory' | 'scan' | 'settings' | 'emergency'
  const [activeCanvasView, setActiveCanvasView] = useState('dashboard');

  const [currentMedIndex, setCurrentMedIndex] = useState(0);
  const currentMed = MEDICAL_TRANSLATION_DATA[currentMedIndex];

  // Preferred Language (persisted)
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    try {
      return localStorage.getItem('sara_preferred_language') || 'English';
    } catch {
      return 'English';
    }
  });
  const [selectedClinicalMode, setSelectedClinicalMode] = useState('Patient Simplified');
  const [selectedSafetyStatus, setSelectedSafetyStatus] = useState('Allergy Safe (Verified)');
  const [openDropdown, setOpenDropdown] = useState(null); // 'lang' | 'mode' | 'safety' | null

  // Action states
  const [doseTaken, setDoseTaken] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Themes: 'mist' | 'sunset' | 'midnight'
  const [activeTheme, setActiveTheme] = useState('mist');
  const [toastMessage, setToastMessage] = useState(null);

  // Accessibility & Settings States
  const [textSize, setTextSize] = useState('standard');
  const [speechRate, setSpeechRate] = useState(1.0);
  const [highContrast, setHighContrast] = useState(false);
  const [largeTargets, setLargeTargets] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user || null);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('sara_preferred_language', selectedLanguage);
    } catch {
      // ignore storage errors
    }
  }, [selectedLanguage]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => prev === msg ? null : prev);
    }, 3000);
  };

  const handleNextMedication = () => {
    const nextIdx = (currentMedIndex + 1) % MEDICAL_TRANSLATION_DATA.length;
    setCurrentMedIndex(nextIdx);
    setDoseTaken(false);
    showToast(`Swiped to ${MEDICAL_TRANSLATION_DATA[nextIdx].title}`);
  };

  const handleReadAloud = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate;
      setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      showToast(`Playing audio narration at ${speechRate}x speed 🔊`);
    } else {
      showToast('Speech synthesis not supported on this device.');
    }
  };

  const handleTakeDose = () => {
    if (!doseTaken) {
      confetti({ particleCount: 65, spread: 55, origin: { y: 0.8, x: 0.8 } });
      setDoseTaken(true);
      showToast(`Dose recorded for ${currentMed.medication}! 🎉 (Saved to Firestore)`);
      if (currentUser?.uid) {
        saveAdherenceLogToFirestore(currentUser.uid, {
          medication: currentMed.medication,
          dosage: currentMed.dosage,
          timestamp: new Date().toISOString()
        }).catch(console.warn);
      }
    } else {
      setDoseTaken(false);
      showToast('Dose status reset.');
    }
  };

  const translatedText = currentMed.translations[selectedLanguage] || currentMed.originalText;

  // 1. Splash Screen
  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  // 2. Authentication Flow (Standard Firebase Account Login)
  if (!currentUser) {
    return (
      <AuthScreen
        onAuthenticated={(user) => {
          setCurrentUser(user);
          setActiveCanvasView('dashboard');
        }}
        onShowToast={showToast}
      />
    );
  }

  return (
    <div className={`orizon-viewport-container theme-${activeTheme} ${highContrast ? 'high-contrast' : ''}`}>
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '18px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(15, 23, 42, 0.94)',
          backdropFilter: 'blur(16px)',
          color: '#ffffff',
          padding: '9px 20px',
          borderRadius: '999px',
          fontSize: '12.5px',
          fontWeight: 700,
          zIndex: 250,
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Sparkles size={14} color="#38bdf8" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── 1. OUTER TOP BAR (AI RXTRANSLATE | CLINICAL AI PORTAL) ── */}
      <header className="outer-top-bar">
        <div className="outer-brand-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 35%, #4f8bf9, #2563eb)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 10px rgba(37, 99, 235, 0.6)'
          }}>
            <Plus size={14} strokeWidth={3.8} color="#ffffff" />
          </div>
          <span className="outer-brand-title">AI RXTRANSLATE</span>
        </div>
        <div className="outer-badge-title">
          CLINICAL AI PORTAL
        </div>
      </header>

      {/* ── 2. MAIN CURVED CANVAS CARD ── */}
      <main className="main-canvas-card">
        {/* Left Vertical Navigation Pill Dock */}
        <aside className="left-dock-nav-pill" aria-label="Quick Dock Navigation">
          {/* 1. Home Button (Active Dark Circle Indicator) */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeCanvasView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveCanvasView('dashboard')}
            title="Dashboard Overview"
          >
            <Home size={17} />
          </button>

          {/* 2. Scan Rx Prescription (Camera Icon) */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeCanvasView === 'scan' ? 'active' : ''}`}
            onClick={() => setActiveCanvasView('scan')}
            title="Scan Rx Prescription (OCR)"
          >
            <Camera size={17} strokeWidth={2.2} />
          </button>

          {/* 3. Symptom Checker / Clinical AI (Activity Pulse Icon from Image) */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeCanvasView === 'clinical-ai' ? 'active' : ''}`}
            onClick={() => setActiveCanvasView('clinical-ai')}
            title="Symptom Checker & Clinical AI"
          >
            <Activity size={17} strokeWidth={2.4} />
          </button>

          {/* 4. Drug Directory */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeCanvasView === 'directory' ? 'active' : ''}`}
            onClick={() => setActiveCanvasView('directory')}
            title="Medical Directory & Monographs"
          >
            <Grid size={17} />
          </button>

          {/* 5. Chat Message / RxAssist AI */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeCanvasView === 'assistant' ? 'active' : ''}`}
            onClick={() => setActiveCanvasView('assistant')}
            title="RxAssist Clinical AI Companion"
          >
            <MessageSquare size={17} />
          </button>

          {/* 6. User Avatar (Profile) */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeCanvasView === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveCanvasView('profile')}
            title="Patient Profile & Records"
            style={{ padding: 0 }}
          >
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" 
              alt="User Avatar" 
              className="sidebar-avatar-img"
            />
          </button>

          {/* 7. Settings Gear */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeCanvasView === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveCanvasView('settings')}
            title="Settings & Accessibility"
          >
            <Settings size={16} />
          </button>

          {/* 8. Moon (Dark theme toggle) */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeTheme === 'midnight' ? 'active' : ''}`}
            onClick={() => {
              setActiveTheme('midnight');
              showToast('Switched to Midnight theme 🌙');
            }}
            title="Midnight Dark Theme"
          >
            <Moon size={15} />
          </button>

          {/* 9. Sun (Light theme toggle) */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeTheme === 'mist' ? 'active' : ''}`}
            onClick={() => {
              setActiveTheme('mist');
              showToast('Switched to Mist Light theme ☀️');
            }}
            title="Mist Light Theme"
          >
            <Sun size={15} />
          </button>
        </aside>

        {/* ── SUB-VIEWS RENDERED INSIDE CANVAS (ZERO POPUPS) ── */}
        {activeCanvasView === 'scan' && (
          <ScanRxWorkflowView
            onBack={() => setActiveCanvasView('dashboard')}
            onShowToast={showToast}
            speechRate={speechRate}
            currentUser={currentUser}
          />
        )}

        {activeCanvasView === 'clinical-ai' && (
          <SymptomCheckerView
            onBack={() => setActiveCanvasView('dashboard')}
            onShowToast={showToast}
          />
        )}

        {activeCanvasView === 'assistant' && (
          <RxAssistChatView
            onBack={() => setActiveCanvasView('dashboard')}
            onShowToast={showToast}
            currentUser={currentUser}
          />
        )}

        {activeCanvasView === 'history' && (
          <ScanHistoryView
            onBack={() => setActiveCanvasView('dashboard')}
            onShowToast={showToast}
          />
        )}

        {activeCanvasView === 'profile' && (
          <MyProfileView
            onBack={() => setActiveCanvasView('dashboard')}
            onOpenSettings={() => setActiveCanvasView('settings')}
            onInstallPwa={() => showToast('PWA Installed!')}
            onShowToast={showToast}
            currentUser={currentUser}
            onLogout={() => {
              setCurrentUser(null);
              setAuthView('pin');
            }}
          />
        )}

        {activeCanvasView === 'directory' && (
          <DrugDirectoryView
            onBack={() => setActiveCanvasView('dashboard')}
            onSelectDrug={(drug) => {
              const matchIdx = MEDICAL_TRANSLATION_DATA.findIndex(m => m.medication.toLowerCase() === drug.name.toLowerCase());
              if (matchIdx !== -1) setCurrentMedIndex(matchIdx);
              setActiveCanvasView('dashboard');
              showToast(`Loaded ${drug.name} to Workbench`);
            }}
            onShowToast={showToast}
          />
        )}

        {activeCanvasView === 'settings' && (
          <SettingsView
            onBack={() => setActiveCanvasView('dashboard')}
            onShowToast={showToast}
            textSize={textSize}
            setTextSize={setTextSize}
            speechRate={speechRate}
            setSpeechRate={setSpeechRate}
            highContrast={highContrast}
            setHighContrast={setHighContrast}
            largeTargets={largeTargets}
            setLargeTargets={setLargeTargets}
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
          />
        )}

        {activeCanvasView === 'emergency' && (
          <EmergencySosView
            onBack={() => setActiveCanvasView('dashboard')}
            onShowToast={showToast}
            currentUser={currentUser}
          />
        )}

        {/* ── DEFAULT DASHBOARD VIEW (AI RXTRANSLATE CLINICAL INFORMATION) ── */}
        {activeCanvasView === 'dashboard' && (
          <>
            {/* Backdrop Architectural Nature Photography */}
            <div
              className="villa-hero-backdrop"
              style={{ backgroundImage: `url(${currentMed.heroImage || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=2400&q=85'})` }}
            />

            <div className="villa-curve-canopy-overlay" />

            {/* HERO CENTER TYPOGRAPHY (ABOUT AI RXTRANSLATE) */}
            <div className="hero-center-typography">
              <h1 className="hero-main-title">
                New Way Of<br />Healing
              </h1>
              <p className="hero-subtext-para">
                Advanced AI-powered prescription deciphering, multilingual pharmaceutical translation in 50+ languages, drug-to-drug interaction safety, and real-time clinical triage.
              </p>
            </div>

            {/* BOTTOM-LEFT INTEGRATED WHITE CARD (PRESCRIPTION INTELLIGENCE INFO) */}
            <div className="bottom-left-white-card">
              <h2 className="find-perfect-title">Precision Rx Translation</h2>
              <p className="find-perfect-desc">
                Our clinical engine transforms complex physician handwriting and pharmaceutical instructions into clear, safe, patient-friendly guidance across 50+ languages.
              </p>
              <div className="properties-stat-row">
                <div className="stat-number-box">
                  <span className="stat-10k-number">10K+</span>
                  <span className="stat-properties-label">Prescriptions Scanned</span>
                </div>
                <div className="stacked-avatars-group">
                  <div className="overlapping-imgs">
                    <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=100&q=80" alt="Doctor 1" className="stacked-thumb" />
                    <img src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=100&q=80" alt="Doctor 2" className="stacked-thumb" />
                    <img src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=100&q=80" alt="Doctor 3" className="stacked-thumb" />
                  </div>
                  <button 
                    type="button" 
                    className="circle-arrow-btn"
                    onClick={() => setActiveCanvasView('directory')}
                    title="Browse Medical Directory"
                  >
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* CENTER FLOATING BRAND BADGE (GLOWING BLUE MEDICAL PLUS) */}
            <div 
              className="center-brand-badge"
              onClick={handleNextMedication}
              title="Click to switch to next prescription"
              style={{
                background: 'radial-gradient(circle at 35% 35%, #3b82f6 0%, #1d4ed8 100%)',
                boxShadow: '0 12px 30px rgba(37, 99, 235, 0.6), 0 0 0 3px rgba(255, 255, 255, 0.9)'
              }}
            >
              <Plus size={30} strokeWidth={3.8} color="#ffffff" />
            </div>

            {/* BOTTOM-RIGHT FROSTED GLASS CARD (ACTIVE PRESCRIPTION MONOGRAPH) */}
            <div className="bottom-right-glass-card">
              <div className="glass-card-header">
                <div>
                  <h3 className="villa-card-title">{currentMed.title}</h3>
                  <div className="villa-card-location">
                    <MapPin size={12} color="#2563eb" />
                    <span>{currentMed.clinic}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="glass-action-circle"
                  onClick={() => setActiveCanvasView('assistant')}
                  title="Ask RxAssist Clinical AI"
                >
                  <ArrowUpRight size={16} />
                </button>
              </div>

              {/* Real-time Translated Instructions */}
              <p style={{ fontSize: '11px', lineHeight: 1.4, color: '#1e293b', fontWeight: 600, fontStyle: 'italic' }}>
                "{translatedText}"
              </p>

              <div className="villa-specs-grid">
                <div className="spec-item">
                  <span>💊 {currentMed.dosage}</span>
                  <span>•</span>
                  <span>⏰ {currentMed.schedule}</span>
                </div>
                <div className="spec-item">
                  <span>🔄 {currentMed.refills}</span>
                  <span>•</span>
                  <span style={{ color: '#16a34a' }}>🛡️ {currentMed.allergyStatus}</span>
                </div>
              </div>

              {/* Action buttons: Read Aloud, Dose Record, Share */}
              <div className="glass-social-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '4px' }}>
                <button
                  type="button"
                  className="social-action-btn"
                  onClick={() => handleReadAloud(translatedText)}
                  title="Audio Pronunciation in Target Language"
                >
                  <Volume2 size={15} color={isSpeaking ? '#2563eb' : '#1e293b'} />
                  <span>Audio</span>
                </button>

                <button
                  type="button"
                  className={`social-action-btn ${doseTaken ? 'saved' : ''}`}
                  onClick={handleTakeDose}
                  title="Record Daily Dose"
                >
                  <CheckCircle2 size={15} color={doseTaken ? '#16a34a' : '#1e293b'} />
                  <span>{doseTaken ? 'Taken (Logged)' : 'Take Dose'}</span>
                </button>

                <button
                  type="button"
                  className="social-action-btn"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(translatedText);
                      showToast('Prescription instructions copied! 📋');
                    }
                  }}
                  title="Copy Translated Rx"
                >
                  <Share2 size={15} />
                  <span>Copy</span>
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      {/* ── 3. OUTER BOTTOM BAR (CLEAN HIPAA FOOTER & NEXT RX BUTTON) ── */}
      <footer className="outer-bottom-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.8px', color: 'rgba(20, 23, 31, 0.85)', textTransform: 'uppercase' }}>
          <ShieldCheck size={14} color="#2563eb" />
          <span>HIPAA ENCRYPTED HEALTHCARE NETWORK</span>
        </div>

        <button
          type="button"
          className="swipe-next-pill-btn"
          onClick={handleNextMedication}
          title="Switch to next prescription monograph"
        >
          <span>Next Rx</span>
          <span>»</span>
        </button>
      </footer>
    </div>
  );
}
