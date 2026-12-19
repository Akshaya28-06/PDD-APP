import React, { useState } from 'react';
import { 
  User, 
  ShieldCheck, 
  Globe, 
  AlertOctagon, 
  Heart, 
  LogOut, 
  Check, 
  Plus, 
  X,
  PhoneCall
} from 'lucide-react';
import { LANGUAGES } from '../data/mockData';

export function ProfileScreen({ user, onUpdateUser, onLogout, onShowToast }) {
  const [name, setName] = useState(user?.fullName || 'Olivia Chen');
  const [email, setEmail] = useState(user?.email || 'olivia.chen@healthmail.com');
  const [language, setLanguage] = useState(user?.language || 'Spanish (Español)');
  const [allergies, setAllergies] = useState(user?.allergies || ['Penicillin', 'Sulfa', 'Aspirin']);
  const [newAllergy, setNewAllergy] = useState('');

  const handleAddAllergy = () => {
    if (newAllergy.trim() && !allergies.includes(newAllergy.trim())) {
      const updated = [...allergies, newAllergy.trim()];
      setAllergies(updated);
      onUpdateUser({ ...user, allergies: updated });
      setNewAllergy('');
      onShowToast(`Added ${newAllergy.trim()} to allergy profile`);
    }
  };

  const handleRemoveAllergy = (item) => {
    const updated = allergies.filter(a => a !== item);
    setAllergies(updated);
    onUpdateUser({ ...user, allergies: updated });
    onShowToast(`Removed ${item}`);
  };

  const handleSaveSettings = () => {
    const updatedUser = {
      ...user,
      fullName: name,
      name: name.split(' ')[0],
      email,
      language,
      allergies
    };
    onUpdateUser(updatedUser);
    onShowToast('Profile settings saved successfully!');
  };

  return (
    <div style={{
      background: '#f7faff',
      minHeight: '100%',
      padding: '14px 18px 90px 18px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f1d38' }}>
          Healthcare Profile
        </h2>
        <button
          type="button"
          onClick={onLogout}
          style={{
            background: '#fee2e2',
            color: '#dc2626',
            border: 'none',
            borderRadius: '12px',
            padding: '8px 14px',
            fontSize: '12px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer'
          }}
        >
          <LogOut size={14} /> Lock App
        </button>
      </div>

      {/* User Avatar Card */}
      <div style={{
        background: '#ffffff',
        borderRadius: '20px',
        border: '1.5px solid #e2eaf5',
        padding: '18px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, #3b82f6, #1d4ed8)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '22px',
          fontWeight: 800
        }}>
          {(name || 'O').charAt(0)}
        </div>
        <div>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0f1d38' }}>{name}</h3>
          <div style={{ fontSize: '12.5px', color: '#64748b' }}>{email}</div>
          <div style={{
            fontSize: '11px',
            fontWeight: 700,
            color: '#16a34a',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            marginTop: '2px'
          }}>
            <ShieldCheck size={13} /> HIPAA Verified Patient
          </div>
        </div>
      </div>

      {/* Language Selector */}
      <div style={{
        background: '#ffffff',
        borderRadius: '20px',
        border: '1.5px solid #e2eaf5',
        padding: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#0f1d38', fontWeight: 700, fontSize: '14px' }}>
          <Globe size={18} color="#2563eb" />
          Default Translation Language
        </div>
        <select
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            onUpdateUser({ ...user, language: e.target.value });
            onShowToast(`Language set to ${e.target.value}`);
          }}
          className="form-select"
        >
          {LANGUAGES.map(l => (
            <option key={l.code} value={l.name}>{l.name}</option>
          ))}
        </select>
      </div>

      {/* Allergies Manager */}
      <div style={{
        background: '#ffffff',
        borderRadius: '20px',
        border: '1.5px solid #e2eaf5',
        padding: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: '#dc2626', fontWeight: 700, fontSize: '14px' }}>
          <AlertOctagon size={18} />
          Documented Drug Allergies
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          {allergies.map((allergy) => (
            <span
              key={allergy}
              style={{
                background: '#fee2e2',
                color: '#b91c1c',
                borderRadius: '20px',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {allergy}
              <button
                type="button"
                onClick={() => handleRemoveAllergy(allergy)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#b91c1c',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}
              >
                ✕
              </button>
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Add new allergy (e.g. Codeine)..."
            value={newAllergy}
            onChange={(e) => setNewAllergy(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddAllergy()}
            className="form-input"
            style={{ height: '42px', fontSize: '13px' }}
          />
          <button
            type="button"
            onClick={handleAddAllergy}
            style={{
              background: '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '0 14px',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            Add
          </button>
        </div>
      </div>

      {/* Emergency Contacts */}
      <div style={{
        background: '#ffffff',
        borderRadius: '20px',
        border: '1.5px solid #e2eaf5',
        padding: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#0f1d38', fontWeight: 700, fontSize: '14px' }}>
          <PhoneCall size={18} color="#10b981" />
          Emergency Contacts
        </div>
        <div style={{ fontSize: '13px', color: '#334155' }}>
          • Dr. Sarah Jenkins (Primary Physician): +1 (555) 234-5678<br />
          • Michael Chen (Emergency Contact): +1 (555) 876-5432
        </div>
      </div>

      <button
        type="button"
        className="primary-submit-btn"
        onClick={handleSaveSettings}
      >
        Save Profile Changes
      </button>
    </div>
  );
}
