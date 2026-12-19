import React, { useState } from 'react';
import { 
  X, 
  Camera, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Languages, 
  Volume2,
  FileText,
  Plus
} from 'lucide-react';
import { SAMPLE_PRESCRIPTIONS, LANGUAGES } from '../data/mockData';

export function ScanPrescriptionModal({ onClose, user, onSavePrescription, onShowToast }) {
  const [selectedSample, setSelectedSample] = useState(SAMPLE_PRESCRIPTIONS[0]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [targetLang, setTargetLang] = useState(user?.language || 'Spanish (Español)');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const startScan = (sample) => {
    setSelectedSample(sample);
    setIsScanning(true);
    setScanResult(null);

    setTimeout(() => {
      setIsScanning(false);
      
      // Determine if there is an allergy conflict with user profile
      const userAllergies = (user?.allergies || []).map(a => a.toLowerCase());
      let allergyAlert = null;
      if (sample.medication.toLowerCase().includes('amoxicillin') && userAllergies.includes('penicillin')) {
        allergyAlert = 'CRITICAL ALLERGY CONFLICT: You are allergic to Penicillin. Do not take this medication without consulting your doctor!';
      } else if (sample.medication.toLowerCase().includes('ibuprofen') && userAllergies.includes('aspirin')) {
        allergyAlert = 'ALLERGY WARNING: NSAID sensitivity detected based on your Aspirin allergy.';
      }

      setScanResult({
        ...sample,
        allergyAlert
      });
      onShowToast(`OCR Analysis Complete: ${sample.medication} identified!`);
    }, 1600);
  };

  const handleReadAloud = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } else {
      onShowToast('Voice readout not supported in this browser environment');
    }
  };

  const handleAddToSchedule = () => {
    if (scanResult) {
      onSavePrescription(scanResult);
      onShowToast(`Added ${scanResult.medication} to your active medication schedule!`);
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-handle-bar" />
        <button type="button" className="modal-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <Sparkles size={22} color="#2563eb" />
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f1d38' }}>
            AI Prescription Scanner
          </h2>
        </div>
        <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '18px' }}>
          Instant Optical Character Recognition & Multilingual Clinical Translation
        </p>

        {/* Viewfinder simulation */}
        <div className="scanner-viewfinder">
          {isScanning && <div className="laser-scan-line" />}
          
          <div style={{
            textAlign: 'center',
            color: '#ffffff',
            padding: '16px',
            zIndex: 2
          }}>
            {isScanning ? (
              <div>
                <Sparkles size={36} color="#38bdf8" className="animate-spin" style={{ margin: '0 auto 10px auto' }} />
                <div style={{ fontSize: '15px', fontWeight: 700 }}>Scanning Prescription...</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                  Extracting dosage, active ingredients & checking allergies
                </div>
              </div>
            ) : (
              <div>
                <Camera size={34} color="#93c5fd" style={{ margin: '0 auto 8px auto' }} />
                <div style={{ fontSize: '14px', fontWeight: 600 }}>Camera Ready</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                  Select a sample prescription below or upload an image
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Prescription Sample Selector */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#475569', marginBottom: '8px' }}>
            SELECT RX PRESCRIPTION TO SCAN
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            {SAMPLE_PRESCRIPTIONS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => startScan(sample)}
                disabled={isScanning}
                style={{
                  background: selectedSample?.id === sample.id ? '#edf4ff' : '#f8fafc',
                  border: `1.5px solid ${selectedSample?.id === sample.id ? '#2563eb' : '#e2eaf5'}`,
                  borderRadius: '12px',
                  padding: '10px 8px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f1d38' }}>
                  {sample.medication}
                </div>
                <div style={{ fontSize: '10px', color: '#64748b' }}>
                  {sample.dosage}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Scan Results */}
        {scanResult && (
          <div style={{
            background: '#ffffff',
            border: '1.5px solid #e2eaf5',
            borderRadius: '20px',
            padding: '18px',
            marginBottom: '16px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.04)'
          }}>
            {/* Allergy Alert Warning */}
            {scanResult.allergyAlert && (
              <div style={{
                background: '#fef2f2',
                border: '1.5px solid #fecaca',
                borderRadius: '14px',
                padding: '12px 14px',
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-start',
                marginBottom: '14px',
                color: '#b91c1c'
              }}>
                <AlertTriangle size={20} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800 }}>SAFETY WARNING</div>
                  <div style={{ fontSize: '12px', lineHeight: 1.4 }}>{scanResult.allergyAlert}</div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0f1d38' }}>
                  {scanResult.title}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {scanResult.doctor} • {scanResult.clinic}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleReadAloud(`${scanResult.medication}. ${scanResult.instructions}`)}
                style={{
                  background: '#edf4ff',
                  border: 'none',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563eb',
                  cursor: 'pointer'
                }}
                title="Read instructions aloud"
              >
                <Volume2 size={18} />
              </button>
            </div>

            {/* Dosage & Instructions */}
            <div style={{
              background: '#f8fafc',
              borderRadius: '12px',
              padding: '12px 14px',
              margin: '10px 0',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '4px' }}>
                Instructions (English)
              </div>
              <div style={{ fontSize: '13.5px', color: '#0f172a', fontWeight: 600 }}>
                {scanResult.instructions}
              </div>
            </div>

            {/* Translation in User Language */}
            <div style={{
              background: '#edf4ff',
              borderRadius: '12px',
              padding: '12px 14px',
              border: '1px solid #bfdbfe'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Languages size={13} />
                  Translation ({targetLang})
                </div>
              </div>
              <div style={{ fontSize: '13.5px', color: '#1e3a8a', fontWeight: 600 }}>
                {targetLang.includes('Spanish') && 'Tome 1 tableta por vía oral dos veces al día con las comidas (desayuno y cena).'}
                {targetLang.includes('French') && 'Prendre 1 comprimé par voie orale deux fois par jour avec les repas.'}
                {targetLang.includes('Hindi') && 'भोजन (नाश्ता और रात का खाना) के साथ दिन में दो बार 1 गोली मुंह से लें।'}
                {targetLang.includes('Chinese') && '每日两次随餐（早餐和晚餐）口服 1 片。'}
                {!targetLang.includes('Spanish') && !targetLang.includes('French') && !targetLang.includes('Hindi') && !targetLang.includes('Chinese') && scanResult.instructions}
              </div>
            </div>

            <button
              type="button"
              className="primary-submit-btn"
              onClick={handleAddToSchedule}
              style={{ marginTop: '16px' }}
            >
              <Plus size={18} strokeWidth={2.5} />
              Add to Medication Schedule
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
