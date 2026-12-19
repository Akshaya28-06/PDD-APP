import React, { useState, useEffect } from 'react';
import { 
  X, 
  PhoneCall, 
  MapPin, 
  ShieldAlert, 
  HeartHandshake, 
  AlertOctagon,
  Users,
  Activity
} from 'lucide-react';

export function EmergencySosModal({ onClose, user, onShowToast }) {
  const [countdown, setCountdown] = useState(5);
  const [isCalling, setIsCalling] = useState(false);
  const [dispatched, setDispatched] = useState(false);

  useEffect(() => {
    let timer;
    if (countdown > 0 && !dispatched && !isCalling) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    } else if (countdown === 0 && !dispatched) {
      setDispatched(true);
      onShowToast('Emergency SOS signal broadcasted to local emergency services!');
    }
    return () => clearTimeout(timer);
  }, [countdown, dispatched, isCalling]);

  const handleInstantCall = () => {
    setIsCalling(true);
    setDispatched(true);
    onShowToast('Connecting to 911 / Local Emergency Dispatcher...');
  };

  const handleCancel = () => {
    onShowToast('Emergency SOS canceled.');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ background: '#fff5f5' }}>
        <div className="modal-handle-bar" style={{ background: '#fca5a5' }} />
        <button type="button" className="modal-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        {/* SOS Header */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{
            width: '74px',
            height: '74px',
            borderRadius: '50%',
            background: '#ef4444',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px auto',
            boxShadow: '0 0 30px rgba(239, 68, 68, 0.5)'
          }}>
            <AlertOctagon size={42} strokeWidth={2.5} className="animate-pulse" />
          </div>

          <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#991b1b' }}>
            EMERGENCY SOS ACTIVE
          </h2>
          <p style={{ fontSize: '13.5px', color: '#b91c1c', marginTop: '4px' }}>
            Broadcasting medical profile & coordinates to first responders
          </p>
        </div>

        {/* Auto Dispatch Counter */}
        {!dispatched ? (
          <div style={{
            background: '#ffffff',
            border: '2px solid #f87171',
            borderRadius: '18px',
            padding: '16px',
            textAlign: 'center',
            marginBottom: '18px'
          }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#dc2626', letterSpacing: '1px' }}>
              AUTO-DISPATCHING IN
            </div>
            <div style={{ fontSize: '42px', fontWeight: 900, color: '#dc2626', lineHeight: 1.2 }}>
              {countdown}s
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>
              Tap below to call immediately or cancel
            </div>
          </div>
        ) : (
          <div style={{
            background: '#dcfce7',
            border: '2px solid #86efac',
            borderRadius: '18px',
            padding: '16px',
            textAlign: 'center',
            marginBottom: '18px',
            color: '#166534'
          }}>
            <div style={{ fontSize: '14px', fontWeight: 800 }}>DISPATCH BEACON TRANSMITTED</div>
            <div style={{ fontSize: '12px', marginTop: '4px' }}>
              GPS: 37.7749° N, 122.4194° W • Critical Medical ID shared
            </div>
          </div>
        )}

        {/* Patient Medical ID Preview */}
        <div style={{
          background: '#ffffff',
          borderRadius: '18px',
          border: '1.5px solid #fee2e2',
          padding: '16px',
          marginBottom: '18px'
        }}>
          <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: '#dc2626', marginBottom: '8px' }}>
            PATIENT EMERGENCY MEDICAL ID
          </div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
            {user?.fullName || 'Olivia Chen'} (Age 34)
          </div>
          <div style={{ fontSize: '12.5px', color: '#dc2626', fontWeight: 600, marginTop: '4px' }}>
            ⚠️ Known Allergies: {(user?.allergies || ['Penicillin', 'Aspirin']).join(', ')}
          </div>
          <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '2px' }}>
            Conditions: {(user?.conditions || ['Diabetes Type 2', 'Hypertension']).join(', ')}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            type="button"
            className="primary-submit-btn"
            style={{
              background: '#dc2626',
              boxShadow: '0 8px 24px rgba(220, 38, 38, 0.4)'
            }}
            onClick={handleInstantCall}
          >
            <PhoneCall size={20} />
            {isCalling ? 'Dialing 911...' : 'Call 911 / Local Ambulance Now'}
          </button>

          <button
            type="button"
            onClick={handleCancel}
            style={{
              height: '48px',
              borderRadius: '16px',
              background: '#ffffff',
              border: '1.5px solid #cbd5e1',
              color: '#475569',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Cancel SOS Call
          </button>
        </div>
      </div>
    </div>
  );
}
