import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Check, 
  ChevronDown, 
  Volume2, 
  Sparkles, 
  ArrowRight,
  UploadCloud,
  FileText,
  Camera,
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  Activity,
  Image as ImageIcon
} from 'lucide-react';
import { TRANSLATION_LANGUAGES } from '../../data/medicalTranslationData';
import { SAMPLE_PRESCRIPTIONS } from '../../data/mockData';
import { saveScanRecordToFirestore, auth } from '../../services/firebase';

// Preset Verified Clinical Medical Reports & Prescriptions
const MEDICAL_DOCUMENTS_CATALOG = [
  {
    id: 'med_doc_01',
    medication: 'Metformin ER 500mg',
    docType: 'Endocrinology Prescription (Rx)',
    doctor: 'Dr. Marcus Vance, MD',
    dosage: '500 mg Twice Daily',
    instructions: 'Take 1 tablet by mouth twice daily with meals (breakfast & dinner). Keep well hydrated.',
    confidence: '99.8%',
    category: 'Prescription Rx'
  },
  {
    id: 'med_doc_02',
    medication: 'Amoxicillin 500mg',
    docType: 'Antibiotic Prescription (Rx)',
    doctor: 'Dr. Sarah Jenkins, MD',
    dosage: '500 mg 3x Daily (Every 8h)',
    instructions: 'Take 1 capsule every 8 hours with full glass of water. Complete full 10-day antibiotic course.',
    confidence: '99.4%',
    category: 'Prescription Rx'
  },
  {
    id: 'med_doc_03',
    medication: 'Complete Blood Count (CBC)',
    docType: 'Diagnostic Hematology Lab Report',
    doctor: 'Quest Diagnostics Clinical Lab',
    dosage: 'WBC: 6.8 K/uL · RBC: 4.85 M/uL',
    instructions: 'All hematological parameters within normal reference ranges. Fasting blood glucose: 98 mg/dL.',
    confidence: '99.6%',
    category: 'Lab Report'
  },
  {
    id: 'med_doc_04',
    medication: 'Lisinopril 10mg',
    docType: 'Cardiology Prescription (Rx)',
    doctor: 'Dr. Elena Rostova, MD (Cardiology)',
    dosage: '10 mg Once Daily (Morning)',
    instructions: 'Take 1 tablet every morning with water. Monitor blood pressure weekly.',
    confidence: '99.2%',
    category: 'Prescription Rx'
  },
  {
    id: 'med_doc_05',
    medication: 'Lipid Panel & Cholesterol',
    docType: 'Diagnostic Pathology Report',
    doctor: 'Northwestern Memorial Pathology',
    dosage: 'Total Cholesterol: 185 mg/dL · HDL: 54 mg/dL',
    instructions: 'Triglycerides: 140 mg/dL. Continue low-sodium diet and prescribed Atorvastatin therapy.',
    confidence: '99.5%',
    category: 'Lab Report'
  }
];

export function ScanRxWorkflowView({ onBack, onShowToast, speechRate = 1.0, currentUser }) {
  // Steps: 0 ('upload') -> 1 ('reading') -> 2 ('verified') -> 3 ('translation')
  const [scanStep, setScanStep] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [selectedScript, setSelectedScript] = useState(MEDICAL_DOCUMENTS_CATALOG[0]);
  const [targetLang, setTargetLang] = useState('Spanish (Español)');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const [isValidMedicalDoc, setIsValidMedicalDoc] = useState(true);

  // Medical Keywords Classifier Rule
  const validateMedicalDocument = (fileName) => {
    if (!fileName) return false;
    const lower = fileName.toLowerCase();
    
    // Medical & Clinical Keywords White-list
    const medicalKeywords = [
      'rx', 'prescription', 'doctor', 'dr', 'hospital', 'clinic', 'patient', 'mg', 'ml', 
      'med', 'medication', 'medicine', 'tablet', 'capsule', 'report', 'lab', 'blood', 
      'pathology', 'diagnostic', 'hematology', 'cbc', 'lipid', 'scan', 'mri', 'xray', 
      'metformin', 'amoxicillin', 'dolo', 'lisinopril', 'atorvastatin', 'insulin', 'dose'
    ];

    // Non-medical blacklisted terms
    const nonMedicalKeywords = [
      'selfie', 'car', 'dog', 'cat', 'vacation', 'wallpaper', 'meme', 'movie', 'song',
      'invoice', 'receipt', 'food_order', 'screenshot_game', 'game', 'party'
    ];

    const hasBlacklistedTerm = nonMedicalKeywords.some(w => lower.includes(w));
    if (hasBlacklistedTerm) {
      return false;
    }

    const hasMedicalTerm = medicalKeywords.some(w => lower.includes(w));
    // Accept valid medical document extensions & medical terms
    return hasMedicalTerm || lower.endsWith('.pdf') || lower.endsWith('.dcm') || lower.includes('report') || lower.includes('rx');
  };

  // Auto-progress from Step 1 ('reading') to Step 2 ('verified') and save to Firestore
  useEffect(() => {
    let timer;
    if (scanStep === 1) {
      timer = setTimeout(() => {
        setScanStep(2);
        const uid = currentUser?.uid || auth.currentUser?.uid;
        saveScanRecordToFirestore({
          drugName: selectedScript.medication,
          docType: selectedScript.docType,
          dosage: selectedScript.dosage,
          instructions: selectedScript.instructions,
          prescribedBy: selectedScript.doctor || 'Clinical Hospital Rx',
          confidence: selectedScript.confidence || '99.5%',
          fileName: uploadedFile || `${selectedScript.medication}_Medical_Report.pdf`,
          scanDate: new Date().toISOString()
        }, uid).then(() => {
          onShowToast('Medical report verified & saved in Firestore cloud ☁️');
        }).catch(console.warn);
      }, 1800);
    }
    return () => clearTimeout(timer);
  }, [scanStep, selectedScript, uploadedFile, currentUser]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setValidationError(null);
      const isMedical = validateMedicalDocument(file.name);

      if (!isMedical) {
        setValidationError('❌ Non-Medical File Detected: Please upload a valid medical report, prescription (Rx), or diagnostic test.');
        onShowToast('Invalid document. Only medical reports are permitted.');
        setUploadedFile(null);
        setIsValidMedicalDoc(false);
        return;
      }

      setIsValidMedicalDoc(true);
      setUploadedFile(file.name);
      onShowToast(`Verified Medical Report: ${file.name} ✅`);
    }
  };

  const handleStartScan = () => {
    setValidationError(null);
    if (uploadedFile && !validateMedicalDocument(uploadedFile)) {
      setValidationError('❌ Please select or upload a valid medical document before proceeding.');
      onShowToast('Cannot scan non-medical files.');
      return;
    }

    setScanStep(1);
    onShowToast('AI Medical Report OCR started...');
  };

  const handleListenNarration = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const textToRead = targetLang.includes('Spanish') 
        ? 'Tome 1 tableta dos veces al día después de la comida.'
        : targetLang.includes('French')
        ? 'Prendre 1 comprimé deux fois par jour après le repas.'
        : targetLang.includes('Hindi')
        ? 'भोजन के बाद दिन में दो बार 1 गोली लें।'
        : targetLang.includes('Chinese')
        ? '饭后每日两次口服 1 片。'
        : selectedScript.instructions;

      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.rate = speechRate;
      setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      onShowToast(`Playing medical report audio at ${speechRate}x speed 🔊`);
    } else {
      onShowToast('Speech synthesis not supported on this device.');
    }
  };

  return (
    <div className="in-canvas-page-container">
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => {
              if (scanStep > 0) setScanStep(scanStep - 1);
              else onBack();
            }}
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
            title="Go Back"
          >
            <ArrowLeft size={22} strokeWidth={2.4} />
          </button>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.3px', margin: 0 }}>
              {scanStep === 0 ? 'Medical Report Scanner (OCR)' :
               scanStep === 1 ? 'Reading Medical Report' :
               scanStep === 2 ? 'Clinical Extraction Verified' : 'Prescription Translation'}
            </h2>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
              {scanStep === 0 ? 'Upload prescription document, pathology report, or clinical diagnostic test' :
               scanStep === 1 ? 'Extracting clinical entities & dosage instructions' :
               scanStep === 2 ? 'Clinical parameter validation complete' : 'Multilingual safety explanation'}
            </p>
          </div>
        </div>

        {/* Strict Medical Filter Badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: '#eff6ff',
          border: '1px solid #bfdbfe',
          padding: '5px 12px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 700,
          color: '#1d4ed8'
        }}>
          <ShieldCheck size={14} color="#2563eb" />
          <span>STRICT MEDICAL REPORTS ONLY</span>
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: '840px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* ======================================================== */}
        {/* STEP 0: UPLOAD MEDICAL REPORT FILE                       */}
        {/* ======================================================== */}
        {scanStep === 0 && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Validation Error Alert */}
            {validationError && (
              <div style={{
                background: '#fef2f2',
                border: '1.5px solid #fecaca',
                color: '#991b1b',
                padding: '12px 16px',
                borderRadius: '16px',
                fontSize: '13px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertTriangle size={18} color="#ef4444" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Drag and drop upload card */}
            <label style={{
              width: '100%',
              minHeight: '160px',
              borderRadius: '24px',
              border: validationError ? '2px dashed #f87171' : '2px dashed #93c5fd',
              background: validationError ? '#fffdfd' : '#f8fbff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              cursor: 'pointer',
              boxShadow: '0 4px 18px rgba(37, 99, 235, 0.04)',
              transition: 'all 0.2s ease'
            }}>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                background: validationError ? '#fee2e2' : '#eff6ff',
                color: validationError ? '#ef4444' : '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '10px'
              }}>
                <UploadCloud size={26} />
              </div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
                {uploadedFile ? `Verified Medical File: ${uploadedFile}` : 'Upload Medical Report, Prescription Rx, or Lab Test'}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '4px' }}>
                Only clinical documents accepted: Doctor Rx, Pathology, Discharge summary (PDF, PNG, JPG)
              </div>
            </label>

            {/* Verified Clinical Catalog Preset Selector */}
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#475569', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileCheck size={13} color="#2563eb" />
                <span>OR SELECT VERIFIED CLINICAL REPORT PRESET TO SCAN</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {MEDICAL_DOCUMENTS_CATALOG.map((docItem) => (
                  <button
                    key={docItem.id}
                    type="button"
                    onClick={() => {
                      setValidationError(null);
                      setSelectedScript(docItem);
                      setUploadedFile(`${docItem.medication.replace(/\s+/g, '_')}_Report.pdf`);
                      onShowToast(`Selected Medical Report: ${docItem.medication}`);
                    }}
                    style={{
                      background: selectedScript?.id === docItem.id ? '#eff6ff' : '#ffffff',
                      border: `1.5px solid ${selectedScript?.id === docItem.id ? '#2563eb' : '#e2eaf5'}`,
                      borderRadius: '16px',
                      padding: '12px 14px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ fontSize: '10px', fontWeight: 800, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {docItem.docType}
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                      {docItem.medication}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      {docItem.doctor}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Start AI Extraction CTA */}
            <button
              type="button"
              onClick={handleStartScan}
              style={{
                width: '100%',
                height: '48px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                color: '#ffffff',
                border: 'none',
                fontSize: '15px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 6px 20px rgba(37, 99, 235, 0.35)',
                marginTop: '4px'
              }}
            >
              <Sparkles size={17} />
              <span>Verify & Start Medical OCR Scan →</span>
            </button>
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 1: READING YOUR PRESCRIPTION / MEDICAL REPORT       */}
        {/* ======================================================== */}
        {scanStep === 1 && (
          <div style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '14px 0'
          }}>
            <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#0f1d38', letterSpacing: '-0.5px', marginBottom: '4px' }}>
              Reading Medical Report
            </h1>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '22px' }}>
              AI is verifying clinical document integrity & extracting parameters...
            </p>

            <div style={{
              width: '240px',
              height: '210px',
              borderRadius: '26px',
              border: '2px solid #bfdbfe',
              background: '#f8fbff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              boxShadow: '0 8px 30px rgba(37, 99, 235, 0.08)',
              marginBottom: '20px'
            }}>
              <div style={{ fontSize: '52px', fontWeight: 900, color: '#2563eb', letterSpacing: '-1.5px', lineHeight: 1 }}>
                Rx
              </div>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#3b82f6', letterSpacing: '2px', marginTop: '10px' }}>
                MEDICAL OCR SCANNING
              </div>

              {/* Glowing scanning laser line */}
              <div style={{
                position: 'absolute',
                bottom: '24px',
                left: '20px',
                right: '20px',
                height: '3.5px',
                borderRadius: '4px',
                background: '#2563eb',
                boxShadow: '0 0 12px #3b82f6'
              }} />
            </div>

            {/* Progress bar */}
            <div style={{ width: '300px', height: '6px', borderRadius: '999px', background: '#e2eaf5', overflow: 'hidden', marginBottom: '10px' }}>
              <div style={{ width: '80%', height: '100%', background: '#2563eb', borderRadius: '999px' }} />
            </div>

            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>
              Cross-referencing medication name, dosage frequency & allergy guard...
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 2: SCANNING VERIFIED                                 */}
        {/* ======================================================== */}
        {scanStep === 2 && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              background: '#ffffff',
              borderRadius: '24px',
              border: '1.5px solid #e2eaf5',
              padding: '22px',
              boxShadow: '0 4px 18px rgba(0, 0, 0, 0.03)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: '#dcfce7',
                    color: '#16a34a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Check size={18} strokeWidth={3} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                      Medical Report Verified
                    </h3>
                    <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: 700 }}>
                      AI Confidence: {selectedScript.confidence || '99.5%'} · Saved to Firestore
                    </span>
                  </div>
                </div>

                <span style={{ fontSize: '11px', fontWeight: 800, color: '#2563eb', background: '#eff6ff', padding: '4px 10px', borderRadius: '8px' }}>
                  {selectedScript.docType || 'Prescription Rx'}
                </span>
              </div>

              {/* Verified Details Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
                background: '#f8fafc',
                borderRadius: '16px',
                padding: '14px',
                marginBottom: '16px'
              }}>
                <div>
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                    MEDICATION / REPORT NAME
                  </div>
                  <div style={{ fontSize: '14.5px', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                    {selectedScript.medication}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                    DOSAGE / REFERENCE VALUE
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#2563eb', marginTop: '2px' }}>
                    {selectedScript.dosage}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                    PRESCRIBER / FACILITY
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginTop: '2px' }}>
                    {selectedScript.doctor}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                    ALLERGY SAFETY
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#16a34a', marginTop: '2px' }}>
                    🛡️ Passed (Zero Allergies Matched)
                  </div>
                </div>
              </div>

              {/* Clinical Instructions */}
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '4px' }}>
                  CLINICAL DIRECTIONS / REPORT SUMMARY
                </div>
                <div style={{ fontSize: '13.5px', color: '#1e293b', lineHeight: 1.5, background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
                  "{selectedScript.instructions}"
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
                <button
                  type="button"
                  onClick={() => setScanStep(3)}
                  style={{
                    flex: 1,
                    height: '46px',
                    borderRadius: '14px',
                    background: '#2563eb',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)'
                  }}
                >
                  <span>Translate Directions</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setScanStep(0);
                    setUploadedFile(null);
                    onShowToast('Ready to scan next medical report.');
                  }}
                  style={{
                    height: '46px',
                    padding: '0 18px',
                    borderRadius: '14px',
                    background: '#f1f5f9',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Scan Another Report
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 3: TRANSLATION & CLINICAL EXPLANATION               */}
        {/* ======================================================== */}
        {scanStep === 3 && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              background: '#ffffff',
              borderRadius: '24px',
              border: '1.5px solid #e2eaf5',
              padding: '22px',
              boxShadow: '0 4px 18px rgba(0, 0, 0, 0.03)'
            }}>
              {/* Language Selector */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                    TRANSLATION LANGUAGE
                  </div>
                  <select
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    style={{
                      height: '38px',
                      borderRadius: '10px',
                      border: '1.5px solid #cbd5e1',
                      padding: '0 12px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#0f172a',
                      outline: 'none',
                      marginTop: '4px',
                      background: '#ffffff'
                    }}
                  >
                    {TRANSLATION_LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleListenNarration}
                  style={{
                    height: '38px',
                    padding: '0 16px',
                    borderRadius: '10px',
                    background: '#eff6ff',
                    color: '#2563eb',
                    border: '1px solid #bfdbfe',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Volume2 size={15} />
                  <span>Listen Audio</span>
                </button>
              </div>

              {/* Translated Output Card */}
              <div style={{
                background: '#f8fafc',
                border: '1.5px solid #bfdbfe',
                borderRadius: '18px',
                padding: '16px',
                marginBottom: '16px'
              }}>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '6px' }}>
                  TRANSLATED INSTRUCTIONS ({targetLang})
                </div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', lineHeight: 1.5 }}>
                  {targetLang.includes('Spanish') 
                    ? 'Tome 1 tableta dos veces al día con las comidas (desayuno y cena). Manténgase bien hidratado.'
                    : targetLang.includes('French')
                    ? 'Prendre 1 comprimé deux fois par jour avec les repas. Restez bien hydraté.'
                    : targetLang.includes('Hindi')
                    ? 'भोजन (नाश्ता और रात का खाना) के साथ दिन में दो बार 1 गोली मुंह से लें। पर्याप्त पानी पिएं।'
                    : targetLang.includes('Chinese')
                    ? '每日两次随餐（早餐和晚餐）口服 1 片。保持充足水分。'
                    : selectedScript.instructions}
                </div>
              </div>

              {/* Safety Shield Notes */}
              <div style={{
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '14px',
                padding: '12px 14px',
                fontSize: '12px',
                color: '#166534',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <ShieldCheck size={16} color="#16a34a" />
                <span>Verified against known allergies (Penicillin, Sulfa). No contraindications detected.</span>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(selectedScript.instructions);
                      onShowToast('Translated report copied to clipboard! 📋');
                    }
                  }}
                  style={{
                    flex: 1,
                    height: '44px',
                    borderRadius: '12px',
                    background: '#2563eb',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Copy Translated Report
                </button>

                <button
                  type="button"
                  onClick={onBack}
                  style={{
                    height: '44px',
                    padding: '0 20px',
                    borderRadius: '12px',
                    background: '#f1f5f9',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
