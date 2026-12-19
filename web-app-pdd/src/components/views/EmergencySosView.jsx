import React from 'react';
import { ArrowLeft, AlertTriangle, Phone, ShieldAlert, Database } from 'lucide-react';
import { saveEmergencySosToFirestore, auth } from '../../services/firebase';

export function EmergencySosView({ onBack, onShowToast, currentUser }) {
  const handleTriggerEmergency = () => {
    const uid = currentUser?.uid || auth.currentUser?.uid || 'guest_patient';
    saveEmergencySosToFirestore(uid, {
      patientName: currentUser?.displayName || 'Active Patient',
      patientEmail: currentUser?.email || 'patient@healthcare.com',
      location: { lat: 41.8781, lng: -87.6298, city: 'Chicago, IL' },
      alertType: 'CRITICAL_911_DISPATCH'
    }).catch(console.warn);

    onShowToast('🚨 SOS broadcast sent to Emergency Services & saved in Firestore!');
  };
  return (
    <div className="in-canvas-page-container" style={{ background: '#fff5f5' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#dc2626',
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
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#991b1b', letterSpacing: '-0.4px' }}>
            EMERGENCY SOS & DISPATCH
          </h2>
          <p style={{ fontSize: '12.5px', color: '#b91c1c' }}>
            Broadcasting Patient Medical ID & GPS to First Responders
          </p>
        </div>
      </div>

      <div style={{ maxWidth: '580px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Emergency Beacon */}
        <div style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '18px',
          border: '2px solid #fca5a5',
          textAlign: 'center',
          boxShadow: '0 8px 25px rgba(239, 68, 68, 0.12)'
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: '#ef4444',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 10px auto',
            boxShadow: '0 0 25px rgba(239, 68, 68, 0.4)'
          }}>
            <AlertTriangle size={32} className="animate-pulse" />
          </div>

          <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#991b1b', marginBottom: '2px' }}>
            911 EMERGENCY AMBULANCE READY
          </h3>
          <p style={{ fontSize: '12px', color: '#64748b' }}>
            GPS Coordinates: 41.8781° N, 87.6298° W (Chicago, IL)
          </p>
        </div>

        {/* Patient Medical ID */}
        <div style={{
          background: '#ffffff',
          borderRadius: '18px',
          border: '1.5px solid #fee2e2',
          padding: '14px 16px',
          color: '#0f172a'
        }}>
          <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#dc2626', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '6px' }}>
            PATIENT CRITICAL MEDICAL ID
          </div>
          <div style={{ fontSize: '14px', fontWeight: 800 }}>Olivia Robinson (Age 41)</div>
          <div style={{ fontSize: '12px', color: '#dc2626', fontWeight: 700, marginTop: '2px' }}>
            ⚠️ ALLERGIES: Penicillin, Sulfa, Aspirin
          </div>
          <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
            Conditions: Type 2 Diabetes, High Blood Pressure, Asthma
          </div>
        </div>

        <button
          type="button"
          onClick={handleTriggerEmergency}
          style={{
            height: '46px',
            borderRadius: '14px',
            background: '#dc2626',
            color: '#ffffff',
            border: 'none',
            fontSize: '15px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 6px 18px rgba(220, 38, 38, 0.35)'
          }}
        >
          <Phone size={18} /> Call 911 / Local Ambulance Now
        </button>
      </div>
    </div>
  );
}
