import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  AlertTriangle, 
  Volume2, 
  Languages, 
  ShieldAlert, 
  Clock, 
  CheckCircle2, 
  Info 
} from 'lucide-react';
import { LANGUAGES } from '../data/mockData';

export function DrugDetailsModal({ drug, onClose, user, onShowToast }) {
  const [selectedLang, setSelectedLang] = useState(user?.language || 'Spanish (Español)');
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!drug) return null;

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

  const userAllergies = (user?.allergies || []).map(a => a.toLowerCase());
  const isAllergic = (drug.allergyWarning && userAllergies.some(a => drug.allergyWarning.toLowerCase().includes(a))) ||
    (userAllergies.includes('penicillin') && drug.name.toLowerCase().includes('amoxicillin')) ||
    (userAllergies.includes('aspirin') && drug.name.toLowerCase().includes('ibuprofen'));

  const translatedText = drug.translations?.[selectedLang] || drug.description;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-handle-bar" />
        <button type="button" className="modal-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        {/* Drug Header */}
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '16px' }}>
          <div className="drug-plus-badge" style={{
            width: '56px',
            height: '56px',
            background: isAllergic ? '#fee2e2' : '#eef5ff',
            color: isAllergic ? '#ef4444' : '#2563eb'
          }}>
            <Plus size={30} strokeWidth={3} />
          </div>

          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f1d38' }}>
              {drug.name}
            </h2>
            <div style={{ fontSize: '13.5px', color: '#2563eb', fontWeight: 600 }}>
              {drug.category}
            </div>
          </div>
        </div>

        {/* Allergy Danger Banner */}
        {isAllergic && (
          <div style={{
            background: '#fef2f2',
            border: '1.5px solid #fecaca',
            borderRadius: '16px',
            padding: '14px',
            marginBottom: '16px',
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start',
            color: '#b91c1c'
          }}>
            <ShieldAlert size={24} color="#ef4444" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '14px', fontWeight: 800 }}>
                CRITICAL ALLERGY CONTRAINDICATION
              </div>
              <div style={{ fontSize: '12.5px', marginTop: '2px', lineHeight: 1.4 }}>
                Your medical profile lists an allergy matching this medication. Consult your physician before taking.
              </div>
            </div>
          </div>
        )}

        {/* Translation Card */}
        <div style={{
          background: '#f0f6ff',
          borderRadius: '16px',
          border: '1px solid #d0e1fd',
          padding: '16px',
          marginBottom: '16px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#2563eb' }}>
              <Languages size={14} />
              AI Clinical Translation
            </div>

            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              style={{
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '4px 8px',
                fontSize: '11px',
                fontWeight: 600,
                color: '#1e293b'
              }}
            >
              {LANGUAGES.map(l => (
                <option key={l.code} value={l.name}>{l.name}</option>
              ))}
            </select>
          </div>

          <p style={{ fontSize: '14px', color: '#1e3a8a', fontWeight: 500, lineHeight: 1.45, marginBottom: '10px' }}>
            "{translatedText}"
          </p>

          <button
            type="button"
            onClick={() => handleReadAloud(translatedText)}
            style={{
              background: '#ffffff',
              border: '1px solid #bfdbfe',
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#2563eb',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <Volume2 size={14} />
            {isSpeaking ? 'Speaking...' : 'Listen Translation'}
          </button>
        </div>

        {/* Clinical Dosage */}
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          border: '1.5px solid #e2eaf5',
          padding: '14px',
          marginBottom: '12px'
        }}>
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#64748b', marginBottom: '4px' }}>
            Standard Clinical Dosage
          </div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f1d38' }}>
            {drug.dosage}
          </div>
        </div>

        {/* Precautions */}
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          border: '1.5px solid #e2eaf5',
          padding: '14px',
          marginBottom: '16px'
        }}>
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#64748b', marginBottom: '4px' }}>
            Precautions & Warnings
          </div>
          <div style={{ fontSize: '13.5px', color: '#334155' }}>
            {drug.precautions}
          </div>
        </div>

        <button
          type="button"
          className="primary-submit-btn"
          onClick={() => {
            onShowToast(`Saved ${drug.name} to your profile references!`);
            onClose();
          }}
        >
          Save to Medication Log
        </button>
      </div>
    </div>
  );
}
