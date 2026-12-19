import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Camera, 
  Sparkles, 
  CheckCircle2, 
  Volume2
} from 'lucide-react';
import { SAMPLE_PRESCRIPTIONS } from '../../data/mockData';

export function ScanRxView({ onBack, onShowToast }) {
  const [selectedSample, setSelectedSample] = useState(SAMPLE_PRESCRIPTIONS[0]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [targetLang] = useState('Spanish (Español)');

  const startScan = (sample) => {
    setSelectedSample(sample);
    setIsScanning(true);
    setScanResult(null);

    setTimeout(() => {
      setIsScanning(false);
      setScanResult({
        ...sample,
        translatedInstructions: targetLang.includes('Spanish') 
          ? 'Tome 1 tableta por vía oral dos veces al día con las comidas (desayuno y cena). Manténgase bien hidratado.'
          : sample.instructions
      });
      onShowToast(`OCR Analysis Complete: ${sample.medication} identified!`);
    }, 1400);
  };

  const handleSpeak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(u);
      onShowToast('Reading translation aloud 🔊');
    }
  };

  return (
    <div className="in-canvas-page-container">
      {/* Top Header */}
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
            AI Prescription Scanner
          </h2>
          <p style={{ fontSize: '12.5px', color: '#64748b' }}>
            Optical Character Recognition & Multilingual Clinical Translation
          </p>
        </div>
      </div>

      <div style={{ maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Viewfinder simulation */}
        <div className="scanner-viewfinder" style={{ height: '180px' }}>
          {isScanning && <div className="laser-scan-line" />}
          <div style={{ textAlign: 'center', color: '#ffffff', zIndex: 2 }}>
            {isScanning ? (
              <div>
                <Sparkles size={32} color="#38bdf8" className="animate-spin" style={{ margin: '0 auto 6px auto' }} />
                <div style={{ fontSize: '14px', fontWeight: 800 }}>Scanning Prescription Label...</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                  Extracting active chemical entity & dosage frequency
                </div>
              </div>
            ) : (
              <div>
                <Camera size={32} color="#93c5fd" style={{ margin: '0 auto 6px auto' }} />
                <div style={{ fontSize: '14px', fontWeight: 700 }}>Prescription Scanner Active</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                  Select a prescription script below to analyze
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Script selector */}
        <div>
          <div style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#64748b', marginBottom: '6px' }}>
            SELECT SAMPLE SCRIPT TO OCR SCAN
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            {SAMPLE_PRESCRIPTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => startScan(s)}
                style={{
                  background: selectedSample?.id === s.id ? '#eff6ff' : '#ffffff',
                  border: `1.5px solid ${selectedSample?.id === s.id ? '#2563eb' : '#e2eaf5'}`,
                  borderRadius: '14px',
                  padding: '10px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>{s.medication}</div>
                <div style={{ fontSize: '10.5px', color: '#64748b' }}>{s.dosage}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Scan Results Output */}
        {scanResult && (
          <div style={{
            background: '#ffffff',
            borderRadius: '18px',
            border: '1.5px solid #e2eaf5',
            padding: '14px 16px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.03)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>{scanResult.title}</h3>
                <div style={{ fontSize: '11px', color: '#64748b' }}>{scanResult.doctor}</div>
              </div>
              <button
                type="button"
                onClick={() => handleSpeak(scanResult.translatedInstructions)}
                style={{
                  background: '#eff6ff',
                  border: 'none',
                  color: '#2563eb',
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <Volume2 size={16} />
              </button>
            </div>

            <div style={{
              background: '#f8fafc',
              borderRadius: '12px',
              padding: '10px 12px',
              border: '1px solid #e2e8f0',
              marginBottom: '10px'
            }}>
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', marginBottom: '2px' }}>
                Translated Dosage ({targetLang})
              </div>
              <p style={{ fontSize: '13px', color: '#1e3a8a', fontWeight: 700 }}>
                "{scanResult.translatedInstructions}"
              </p>
            </div>

            <button
              type="button"
              onClick={() => onShowToast('Prescription logged into active patient regimen!')}
              style={{
                width: '100%',
                height: '42px',
                borderRadius: '12px',
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                fontSize: '13.5px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Add to Active Regimen
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
