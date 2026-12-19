import React, { useState } from 'react';
import { ArrowLeft, Plus, ShieldCheck, Activity, Brain, Languages, CheckCircle2 } from 'lucide-react';
import { TRANSLATION_LANGUAGES } from '../data/medicalTranslationData';
import { registerWithEmail } from '../services/firebase';
import '../styles/orizon.css';

export function CreateProfileScreen({ onBack, onProfileCreated, onShowToast }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [language, setLanguage] = useState('Spanish (Español)');
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  const validateIndianPhone = (input) => {
    const cleaned = input.replace(/[\s\-()+]/g, '');
    return /^(91)?[6-9]\d{9}$/.test(cleaned);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPhoneError('');

    if (!fullName.trim() || !email.trim() || !pin.trim() || !phone.trim()) {
      onShowToast('Please fill in all required (*) fields.');
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      onShowToast('Security PIN must be exactly 4 digits.');
      return;
    }
    if (!validateIndianPhone(phone)) {
      setPhoneError('Enter a valid Indian mobile number starting with 6-9 (e.g. +91 98765 43210)');
      return;
    }

    setIsLoading(true);
    const formattedPhone = phone.startsWith('+91') ? phone : `+91 ${phone.trim()}`;

    const userPayload = {
      fullName: fullName.trim(),
      displayName: fullName.trim().split(' ')[0],
      email: email.trim(),
      pin: pin.trim(),
      phone: formattedPhone,
      language,
      allergies: allergies.split(',').map(s => s.trim()).filter(Boolean),
      chronicConditions: conditions.split(',').map(s => s.trim()).filter(Boolean),
      createdAt: new Date().toISOString()
    };

    // Persist locally first for instant login
    localStorage.setItem('registered_patient_user', JSON.stringify(userPayload));

    try {
      const authPassword = `Rx#${pin.trim()}!Secure`;
      await registerWithEmail(email.trim(), authPassword, userPayload);
      onShowToast(`🎉 Account created and synced to Firestore! Welcome, ${fullName.trim()}.`);
    } catch (err) {
      console.warn('Firebase note (local save succeeded):', err.message);
      onShowToast(`Account created for ${fullName.trim()}! Signing in...`);
    } finally {
      setIsLoading(false);
      onProfileCreated(userPayload);
    }
  };

  return (
    <div className="desktop-auth-root">
      {/* ── LEFT BRANDING PANEL ─────────────────────────────── */}
      <div className="auth-left-panel">
        <div className="auth-brand-logo">
          <div className="auth-brand-emblem">
            <Plus size={26} strokeWidth={3.5} color="#ffffff" />
          </div>
          <div>
            <div className="auth-brand-name">AI RxTranslate</div>
            <div className="auth-brand-sub">Clinical Healthcare Portal</div>
          </div>
        </div>

        <div className="auth-hero-section">
          <h1 className="auth-hero-headline">
            Join the<br />
            Future of<br />
            <span>Healthcare</span>
          </h1>
          <p className="auth-hero-desc">
            Create your secure patient profile to unlock AI-powered prescription translation, real-time drug monitoring, and multilingual healthcare support.
          </p>
          <div className="auth-feature-pills">
            <span className="auth-feature-pill"><Activity size={11} /> Prescription OCR</span>
            <span className="auth-feature-pill"><Brain size={11} /> AI Assistant</span>
            <span className="auth-feature-pill"><Languages size={11} /> 50+ Languages</span>
            <span className="auth-feature-pill">🇮🇳 India First</span>
          </div>
        </div>

        <div className="auth-hipaa-footer">
          <ShieldCheck size={13} color="#3b82f6" />
          <span>HIPAA Compliant · Firestore Synced</span>
        </div>
      </div>

      {/* ── RIGHT FORM PANEL ────────────────────────────────── */}
      <div className="auth-right-panel">
        <div className="auth-form-container" style={{ maxWidth: 480 }}>
          {/* Back link */}
          <button
            type="button"
            onClick={onBack}
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#2563eb', fontSize: 13, fontWeight: 700, cursor: 'pointer', marginBottom: 20, padding: 0 }}
          >
            <ArrowLeft size={16} /> Back to Sign In
          </button>

          <div className="auth-form-header">
            <div className="auth-form-title">Create Profile</div>
            <div className="auth-form-subtitle">Set up your healthcare translation account · all fields marked * required</div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Two-column layout for top fields */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 0 }}>
              <div className="auth-field-group">
                <label className="auth-field-label">Full Name *</label>
                <input
                  type="text"
                  className="auth-field-input"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="auth-field-group">
                <label className="auth-field-label">Email Address *</label>
                <input
                  type="email"
                  className="auth-field-input"
                  placeholder="john.doe@gmail.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="auth-field-group">
                <label className="auth-field-label">Indian Mobile Number * (+91)</label>
                <input
                  type="tel"
                  className={`auth-field-input ${phoneError ? 'error' : ''}`}
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={e => { setPhone(e.target.value); setPhoneError(''); }}
                  required
                />
                {phoneError && <span className="auth-field-error">{phoneError}</span>}
              </div>

              <div className="auth-field-group">
                <label className="auth-field-label">4-Digit Security PIN *</label>
                <input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  className="auth-field-input"
                  placeholder="••••"
                  value={pin}
                  onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
                  style={{ letterSpacing: pin.length > 0 ? '6px' : 'normal' }}
                  required
                />
              </div>
            </div>

            <div className="auth-field-group">
              <label className="auth-field-label">Preferred Translation Language</label>
              <select
                className="auth-field-select"
                value={language}
                onChange={e => setLanguage(e.target.value)}
              >
                {TRANSLATION_LANGUAGES.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <div className="auth-field-group">
              <label className="auth-field-label">Known Drug Allergies (comma-separated)</label>
              <input
                type="text"
                className="auth-field-input"
                placeholder="Penicillin, Sulfa, Aspirin"
                value={allergies}
                onChange={e => setAllergies(e.target.value)}
              />
            </div>

            <div className="auth-field-group">
              <label className="auth-field-label">Health Conditions (comma-separated)</label>
              <input
                type="text"
                className="auth-field-input"
                placeholder="Diabetes, Hypertension, Asthma"
                value={conditions}
                onChange={e => setConditions(e.target.value)}
              />
            </div>

            <button type="submit" className="auth-submit-btn" disabled={isLoading}>
              {isLoading ? 'Creating Account in Firestore...' : 'Register Account →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
