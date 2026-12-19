import React, { useState } from 'react';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Volume2, 
  Eye, 
  Type, 
  Sliders, 
  Check, 
  Smartphone,
  Lock
} from 'lucide-react';

export function SettingsView({ onBack, onShowToast, textSize, setTextSize, speechRate, setSpeechRate, highContrast, setHighContrast, largeTargets, setLargeTargets, selectedLanguage = 'English', setSelectedLanguage }) {
  const approvedLanguages = [
    { id: 'English', label: 'English', native: 'English' },
    { id: 'Telugu', label: 'Telugu', native: 'తెలుగు' },
    { id: 'Tamil', label: 'Tamil', native: 'தமிழ்' },
    { id: 'Malayalam', label: 'Malayalam', native: 'മലയാളം' },
    { id: 'Kannada', label: 'Kannada', native: 'ಕನ್ನಡ' }
  ];
  return (
    <div className="in-canvas-page-container">
      {/* Top Header matching Image 1 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#2563eb',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px',
            borderRadius: '50%'
          }}
          title="Back to Dashboard"
        >
          <ArrowLeft size={22} strokeWidth={2.4} />
        </button>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.4px' }}>
            Settings
          </h2>
          <p style={{ fontSize: '12.5px', color: '#64748b' }}>
            Accessibility & voice preferences
          </p>
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Section: LANGUAGE PREFERENCES */}
        <div>
          <div style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '1.2px',
            textTransform: 'uppercase',
            color: '#475569',
            marginBottom: '10px'
          }}>
            LANGUAGE PREFERENCES
          </div>

          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            border: '1.5px solid #e2eaf5',
            padding: '16px 20px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>App & Translation Language</span>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase' }}>
                {selectedLanguage}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>
              {approvedLanguages.map((lang) => {
                const isSelected = selectedLanguage === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => {
                      if (setSelectedLanguage) setSelectedLanguage(lang.id);
                      onShowToast(`Language set to ${lang.label} (${lang.native})`);
                    }}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '14px',
                      border: isSelected ? '1.5px solid #2563eb' : '1.5px solid #e2eaf5',
                      background: isSelected ? '#2563eb' : '#f8fafc',
                      color: isSelected ? '#ffffff' : '#334155',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '2px'
                    }}
                  >
                    <span>{lang.label}</span>
                    <span style={{ fontSize: '11px', opacity: isSelected ? 0.9 : 0.7 }}>{lang.native}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section: ACCESSIBILITY SETTINGS */}
        <div>
          <div style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '1.2px',
            textTransform: 'uppercase',
            color: '#475569',
            marginBottom: '10px'
          }}>
            ACCESSIBILITY SETTINGS
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '12px' }}>
            {/* 1. Text Size Scale */}
            <div style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1.5px solid #e2eaf5',
              padding: '16px 20px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>Text Size Scale</span>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase' }}>
                  {textSize === 'standard' ? 'STANDARD (100%)' : textSize === 'large' ? 'LARGE (125%)' : 'MAXIMUM (150%)'}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                {['standard', 'large', 'maximum'].map((size) => {
                  const isSelected = textSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setTextSize(size);
                        onShowToast(`Text scale set to ${size}`);
                      }}
                      style={{
                        padding: '10px 0',
                        borderRadius: '14px',
                        border: 'none',
                        background: isSelected ? '#2563eb' : '#f1f5f9',
                        color: isSelected ? '#ffffff' : '#334155',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        textTransform: 'capitalize'
                      }}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. High Contrast Mode */}
            <div style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1.5px solid #e2eaf5',
              padding: '16px 20px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>High Contrast Mode</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Optimizes contours & highlights.</div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setHighContrast(!highContrast);
                  onShowToast(highContrast ? 'High contrast disabled' : 'High contrast enabled');
                }}
                style={{
                  width: '52px',
                  height: '30px',
                  borderRadius: '999px',
                  background: highContrast ? '#2563eb' : '#cbd5e1',
                  border: 'none',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <span style={{
                  position: 'absolute',
                  top: '3px',
                  left: highContrast ? '25px' : '3px',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: '#ffffff',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                  transition: 'all 0.2s ease'
                }} />
              </button>
            </div>

            {/* 3. Large Tap Targets */}
            <div style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1.5px solid #e2eaf5',
              padding: '16px 20px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>Large Tap Targets</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Tremor control for motor assist.</div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setLargeTargets(!largeTargets);
                  onShowToast(largeTargets ? 'Large targets disabled' : 'Large targets enabled');
                }}
                style={{
                  width: '52px',
                  height: '30px',
                  borderRadius: '999px',
                  background: largeTargets ? '#2563eb' : '#cbd5e1',
                  border: 'none',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <span style={{
                  position: 'absolute',
                  top: '3px',
                  left: largeTargets ? '25px' : '3px',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: '#ffffff',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                  transition: 'all 0.2s ease'
                }} />
              </button>
            </div>
          </div>
        </div>

        {/* Section: AUDIO NARRATIONS */}
        <div>
          <div style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '1.2px',
            textTransform: 'uppercase',
            color: '#475569',
            marginBottom: '10px'
          }}>
            AUDIO NARRATIONS
          </div>

          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            border: '1.5px solid #e2eaf5',
            padding: '18px 22px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>Speech speed rate</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#2563eb' }}>{speechRate.toFixed(1)}x speed</span>
            </div>

            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={speechRate}
              onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
              style={{
                width: '100%',
                accentColor: '#2563eb',
                height: '8px',
                cursor: 'pointer'
              }}
            />
          </div>
        </div>

        {/* Section: HIPAA SECURITY CARD */}
        <div style={{
          background: '#f0fdf4',
          borderRadius: '20px',
          border: '1.5px solid #bbf7d0',
          padding: '16px 20px',
          display: 'flex',
          gap: '14px',
          alignItems: 'flex-start'
        }}>
          <ShieldCheck size={24} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#166534', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '3px' }}>
              HIPAA SECURITY
            </div>
            <p style={{ fontSize: '13px', color: '#15803d', lineHeight: 1.5 }}>
              We enforce in-memory clinical purging. All prescription text data caches are destroyed immediately from local memory buffers upon logout.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
