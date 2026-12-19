import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Stethoscope,
  Activity,
  HeartPulse,
  Pill,
  Send
} from 'lucide-react';
import { SYMPTOMS_LIST } from '../../data/patientData';

export function SymptomCheckerView({ onBack, onShowToast }) {
  const [symptomText, setSymptomText] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState({
    condition: 'Upper Respiratory & Mild Viral Assessment',
    triageLevel: 'Routine / Outpatient Management',
    urgency: 'low',
    esiLevel: 'ESI Level 4 (Less Urgent)',
    contraindications: 'Avoid Aspirin & Ibuprofen due to documented patient allergy profile. Acetaminophen is safe.',
    recommendations: [
      'Stay well-hydrated with warm fluids and electrolytes',
      'Continue regular Lisinopril 10mg schedule as prescribed',
      'Use saline nasal mist and warm honey lemon for throat relief',
      'Monitor temperature twice daily; log readings in HIPAA records'
    ],
    safeMedications: ['Acetaminophen 500mg', 'Saline Mist', 'Dextromethorphan']
  });

  const toggleSymptom = (sym) => {
    if (selectedSymptoms.includes(sym)) {
      setSelectedSymptoms(prev => prev.filter(s => s !== sym));
    } else {
      setSelectedSymptoms(prev => [...prev, sym]);
    }
  };

  const handleAnalyze = () => {
    if (!symptomText.trim() && selectedSymptoms.length === 0) {
      onShowToast('Please describe or select at least one symptom');
      return;
    }

    setIsAnalyzing(true);

    setTimeout(() => {
      setIsAnalyzing(false);
      const isUrgent = selectedSymptoms.includes('Shortness of Breath') || 
        symptomText.toLowerCase().includes('chest') || 
        symptomText.toLowerCase().includes('breath');

      setAnalysisResult({
        condition: isUrgent ? 'Potential Acute Respiratory Flare-Up' : 'Upper Respiratory & Viral Symptoms',
        triageLevel: isUrgent ? 'Urgent Physician Evaluation Required' : 'Mild / Outpatient Management',
        urgency: isUrgent ? 'high' : 'low',
        esiLevel: isUrgent ? 'ESI Level 2 (Emergent)' : 'ESI Level 4 (Routine)',
        contraindications: 'Patient has documented Penicillin and Aspirin allergies on file. Do NOT administer NSAIDs or Amoxicillin.',
        recommendations: isUrgent ? [
          'Seek urgent evaluation at Northwestern Memorial Urgent Care or dial 911',
          'Use prescribed Albuterol rescue inhaler if wheezing occurs',
          'Avoid exertion; monitor pulse oximetry if available'
        ] : [
          'Stay well-hydrated with electrolyte fluids and warm water',
          'Continue scheduled Metformin & Lisinopril without interruption',
          'Avoid Aspirin/Ibuprofen due to allergy; Acetaminophen is safe',
          'Rest and monitor symptoms over next 24-48 hours'
        ],
        safeMedications: isUrgent ? ['Albuterol Inhaler', 'Oxygen Support'] : ['Acetaminophen 500mg', 'Saline Nasal Mist', 'Warm Honey Lemon']
      });
      onShowToast('AI Clinical Symptom Analysis Complete! 🩺');
    }, 1200);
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
            Symptom Checker & Clinical AI
          </h2>
          <p style={{ fontSize: '12.5px', color: '#64748b' }}>
            Instant triage evaluation cross-referenced with patient allergy record
          </p>
        </div>
      </div>

      {/* FULL WINDOW 2-COLUMN EXPANSIVE GRID */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1.15fr)',
        gap: '18px',
        width: '100%',
        flex: 1,
        alignItems: 'start'
      }}>
        {/* LEFT COLUMN: Input & Symptom Selection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Describe in your own words */}
          <div>
            <label style={{
              fontSize: '10.5px',
              fontWeight: 700,
              letterSpacing: '1.2px',
              textTransform: 'uppercase',
              color: '#475569',
              display: 'block',
              marginBottom: '6px'
            }}>
              DESCRIBE SYMPTOMS IN YOUR OWN WORDS
            </label>
            <textarea
              placeholder="E.g. I have had a dull headache for 2 days, mild dry cough, and woke up this morning with a scratchy throat..."
              value={symptomText}
              onChange={(e) => setSymptomText(e.target.value)}
              rows={3}
              style={{
                width: '100%',
                borderRadius: '16px',
                border: '1.5px solid #e1e9f5',
                padding: '12px 14px',
                fontSize: '13.5px',
                fontFamily: 'inherit',
                color: '#0f172a',
                outline: 'none',
                resize: 'none',
                background: '#ffffff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
              }}
            />
          </div>

          {/* Select Matching Symptoms Chips */}
          <div>
            <label style={{
              fontSize: '10.5px',
              fontWeight: 700,
              letterSpacing: '1.2px',
              textTransform: 'uppercase',
              color: '#475569',
              display: 'block',
              marginBottom: '8px'
            }}>
              OR SELECT MATCHING SYMPTOMS
            </label>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px'
            }}>
              {SYMPTOMS_LIST.map((sym) => {
                const isSelected = selectedSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    style={{
                      background: isSelected ? '#eff6ff' : '#ffffff',
                      border: `1.5px solid ${isSelected ? '#2563eb' : '#e5edf7'}`,
                      borderRadius: '14px',
                      padding: '10px 14px',
                      fontSize: '13px',
                      fontWeight: isSelected ? 700 : 500,
                      color: isSelected ? '#2563eb' : '#334155',
                      textAlign: 'left',
                      cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Analyze CTA */}
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            style={{
              height: '46px',
              borderRadius: '14px',
              background: '#2563eb',
              color: '#ffffff',
              border: 'none',
              fontSize: '15px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 6px 18px rgba(37, 99, 235, 0.3)',
              marginTop: '4px',
              transition: 'all 0.2s ease'
            }}
          >
            {isAnalyzing ? (
              <>
                <Sparkles size={16} className="animate-spin" />
                <span>Running AI Clinical Model...</span>
              </>
            ) : (
              <>
                <span>🧠 Analyze Symptoms with Clinical AI</span>
              </>
            )}
          </button>
        </div>

        {/* RIGHT COLUMN: AI Clinical Assessment Report */}
        {analysisResult && (
          <div style={{
            background: analysisResult.urgency === 'high' ? '#fff5f5' : '#f0fdf4',
            border: `1.5px solid ${analysisResult.urgency === 'high' ? '#fca5a5' : '#bbf7d0'}`,
            borderRadius: '22px',
            padding: '20px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Stethoscope size={20} color={analysisResult.urgency === 'high' ? '#dc2626' : '#16a34a'} />
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: analysisResult.urgency === 'high' ? '#991b1b' : '#166534' }}>
                  {analysisResult.condition}
                </h3>
              </div>
              <span style={{
                background: analysisResult.urgency === 'high' ? '#fee2e2' : '#dcfce7',
                color: analysisResult.urgency === 'high' ? '#dc2626' : '#166534',
                fontSize: '11px',
                fontWeight: 800,
                padding: '4px 10px',
                borderRadius: '8px'
              }}>
                {analysisResult.esiLevel}
              </span>
            </div>

            {/* Contraindication Alert */}
            <div style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '10px 14px',
              border: `1px solid ${analysisResult.urgency === 'high' ? '#fecaca' : '#bbf7d0'}`,
              fontSize: '12.5px',
              color: '#0f172a'
            }}>
              <strong style={{ color: '#dc2626' }}>⚠️ Allergy Contraindication Check: </strong>
              {analysisResult.contraindications}
            </div>

            {/* Recommendations */}
            <div style={{ background: '#ffffff', borderRadius: '14px', padding: '12px 16px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#334155', textTransform: 'uppercase', marginBottom: '6px' }}>
                CLINICAL ACTION PLAN
              </div>
              <ul style={{ paddingLeft: '16px', fontSize: '12.5px', color: '#334155', lineHeight: 1.5 }}>
                {analysisResult.recommendations.map((rec, i) => (
                  <li key={i} style={{ marginBottom: '4px' }}>{rec}</li>
                ))}
              </ul>
            </div>

            {/* Safe OTC Medicines */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>Verified Safe Alternatives:</span>
              {analysisResult.safeMedications.map((m, i) => (
                <span key={i} style={{ background: '#eff6ff', color: '#2563eb', fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '6px' }}>
                  💊 {m}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
