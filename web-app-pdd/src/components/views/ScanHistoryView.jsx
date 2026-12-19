import React from 'react';
import { ArrowLeft, Volume2, ShieldCheck, Share2 } from 'lucide-react';
import { SCAN_HISTORY_DATA } from '../../data/patientData';

export function ScanHistoryView({ onBack, onShowToast }) {
  const handleSpeak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(u);
      onShowToast('Reading log entry aloud 🔊');
    }
  };

  return (
    <div className="in-canvas-page-container">
      {/* Top Header matching Image 2 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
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
            Scan History
          </h2>
          <p style={{ fontSize: '12.5px', color: '#64748b' }}>
            HIPAA Secure historical translation logs
          </p>
        </div>
      </div>

      {/* Section Title */}
      <div style={{
        fontSize: '10.5px',
        fontWeight: 700,
        letterSpacing: '1.2px',
        textTransform: 'uppercase',
        color: '#475569',
        marginBottom: '10px'
      }}>
        ARCHIVE RECORDS
      </div>

      {/* History Cards List matching Image 2 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '780px' }}>
        {SCAN_HISTORY_DATA.map((item) => (
          <div
            key={item.id}
            style={{
              background: '#ffffff',
              borderRadius: '18px',
              border: '1.5px solid #e5edf7',
              padding: '14px 16px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}
          >
            {/* Top row: Language Tag + Timestamp */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{
                background: '#eff6ff',
                color: '#2563eb',
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: '6px'
              }}>
                {item.targetLang}
              </span>
              <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 500 }}>
                {item.timestamp}
              </span>
            </div>

            {/* Source Text */}
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a', marginTop: '1px' }}>
              {item.medication}
            </div>

            {/* Translated Text (Italicized matching screenshot) */}
            <div style={{
              fontSize: '12.5px',
              color: '#5b6b82',
              fontStyle: 'italic',
              lineHeight: 1.45
            }}>
              {item.translated}
            </div>

            {/* Action Bar */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              borderTop: '1px solid #f1f5f9',
              paddingTop: '6px',
              marginTop: '2px'
            }}>
              <button
                type="button"
                onClick={() => handleSpeak(item.translated)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                  cursor: 'pointer'
                }}
              >
                <Volume2 size={13} /> Listen
              </button>

              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(`${item.medication} -> ${item.translated}`);
                    onShowToast('Log copied to clipboard! 📋');
                  }
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                  cursor: 'pointer'
                }}
              >
                <Share2 size={13} /> Share
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
