import React from 'react';
import { 
  FileText, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  ChevronRight,
  PlusCircle
} from 'lucide-react';
import { SAMPLE_PRESCRIPTIONS } from '../data/mockData';

export function HistoryScreen({ prescriptions, onOpenScan, onSelectPrescription }) {
  const list = prescriptions.length > 0 ? prescriptions : SAMPLE_PRESCRIPTIONS;

  return (
    <div style={{
      background: '#f7faff',
      minHeight: '100%',
      padding: '14px 18px 90px 18px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f1d38' }}>
            Prescription History
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b' }}>
            Archived scans & active medication schedules
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenScan}
          style={{
            background: '#2563eb',
            color: '#ffffff',
            border: 'none',
            borderRadius: '12px',
            padding: '8px 14px',
            fontSize: '12.5px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer'
          }}
        >
          <PlusCircle size={15} />
          New Scan
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {list.map((item, idx) => (
          <div
            key={item.id || idx}
            onClick={() => onSelectPrescription(item)}
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1.5px solid #e2eaf5',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: item.safetyAlert ? '#fee2e2' : '#edf4ff',
                  color: item.safetyAlert ? '#ef4444' : '#2563eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {item.safetyAlert ? <AlertTriangle size={20} /> : <FileText size={20} />}
                </div>

                <div>
                  <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: '#0f1d38' }}>
                    {item.medication || item.title}
                  </h4>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {item.dosage} • {item.refills || 'Active'}
                  </div>
                </div>
              </div>

              <span style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '6px',
                background: item.safetyAlert ? '#fee2e2' : '#ecfdf5',
                color: item.safetyAlert ? '#dc2626' : '#16a34a'
              }}>
                {item.status || 'Active'}
              </span>
            </div>

            <div style={{
              fontSize: '12.5px',
              color: '#475569',
              background: '#f8fafc',
              padding: '10px 12px',
              borderRadius: '10px',
              border: '1px solid #e2e8f0'
            }}>
              {item.instructions}
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '11.5px',
              color: '#94a3b8',
              borderTop: '1px solid #f1f5f9',
              paddingTop: '8px'
            }}>
              <span>Prescriber: {item.doctor || 'Dr. Clinic'}</span>
              <span style={{ color: '#2563eb', fontWeight: 600 }}>{item.nextDue || 'Daily'}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
