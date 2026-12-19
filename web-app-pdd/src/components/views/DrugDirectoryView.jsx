import React, { useState, useMemo } from 'react';
import { ArrowLeft, Search, Plus, AlertCircle, Pill, Volume2, ShieldCheck, Check } from 'lucide-react';
import { DRUG_DIRECTORY } from '../../data/mockData';

export function DrugDirectoryView({ onBack, onSelectDrug, onShowToast }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [activeDrug, setActiveDrug] = useState(DRUG_DIRECTORY[0]);

  const categories = ['All', 'Antibiotic', 'Blood pressure', 'Antidiabetic', 'Painkiller', 'Cholesterol', 'Respiratory'];

  const filtered = useMemo(() => {
    return DRUG_DIRECTORY.filter(d => {
      const matchesText = d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCat = selectedCat === 'All' || d.category.toLowerCase().includes(selectedCat.toLowerCase());
      return matchesText && matchesCat;
    });
  }, [searchTerm, selectedCat]);

  const handleSpeakDrug = (drug) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(`${drug.name}. ${drug.description}. Standard dosage: ${drug.dosage}`);
      window.speechSynthesis.speak(u);
      onShowToast(`Reading ${drug.name} profile 🔊`);
    }
  };

  return (
    <div className="in-canvas-page-container">
      {/* Top Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '14px',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
              Active Medical Directory
            </h2>
            <p style={{ fontSize: '12px', color: '#64748b' }}>
              Comprehensive drug database & real-time allergy cross-referencing
            </p>
          </div>
        </div>

        {/* Search Bar - Expansive and Sleek */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          background: '#f1f5f9',
          borderRadius: '999px',
          padding: '0 16px',
          height: '42px',
          width: '320px',
          border: '1.5px solid #e2e8f0'
        }}>
          <Search size={16} color="#64748b" />
          <input
            type="text"
            placeholder="Search active drug index..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '13px',
              marginLeft: '8px',
              color: '#0f172a',
              fontFamily: 'inherit'
            }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontWeight: 700 }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Chips */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px', marginBottom: '14px' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            style={{
              padding: '6px 14px',
              borderRadius: '999px',
              border: `1.5px solid ${selectedCat === cat ? '#2563eb' : '#e2e8f0'}`,
              background: selectedCat === cat ? '#2563eb' : '#ffffff',
              color: selectedCat === cat ? '#ffffff' : '#475569',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Full-Window Grid: 2-Column Responsive Layout (Directory Grid on Left, Selected Drug Inspector on Right) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
        gap: '16px',
        width: '100%',
        flex: 1,
        alignItems: 'start'
      }}>
        {/* Left Side: Full Drugs Directory Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '10px',
          overflowY: 'auto',
          maxHeight: 'calc(100vh - 230px)',
          paddingRight: '6px'
        }}>
          {filtered.map((drug) => {
            const isAllergic = drug.name.toLowerCase().includes('amoxicillin');
            const isSelected = activeDrug?.id === drug.id;
            return (
              <div
                key={drug.id}
                onClick={() => setActiveDrug(drug)}
                style={{
                  background: isSelected ? '#eff6ff' : '#ffffff',
                  borderRadius: '16px',
                  border: `1.5px solid ${isSelected ? '#2563eb' : isAllergic ? '#fecaca' : '#e2eaf5'}`,
                  padding: '12px 14px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                  display: 'flex',
                  gap: '10px',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
              >
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: isAllergic ? '#fee2e2' : isSelected ? '#2563eb' : '#eff6ff',
                  color: isAllergic ? '#ef4444' : isSelected ? '#ffffff' : '#2563eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Plus size={18} strokeWidth={3} />
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>{drug.name}</h4>
                    {isAllergic && (
                      <span style={{ background: '#fee2e2', color: '#dc2626', fontSize: '9px', fontWeight: 800, padding: '1px 5px', borderRadius: '4px' }}>
                        ⚠️ Allergy
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '11px', color: '#2563eb', fontWeight: 600, marginTop: '1px' }}>{drug.category}</div>
                  <p style={{ fontSize: '11px', color: '#475569', lineHeight: 1.35, marginTop: '2px' }}>{drug.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Side: Clinical Drug Inspector & Action Card */}
        {activeDrug && (
          <div style={{
            background: '#ffffff',
            borderRadius: '22px',
            border: '1.5px solid #e2eaf5',
            padding: '20px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: 900, color: '#0f1d38' }}>{activeDrug.name}</h3>
                <div style={{ fontSize: '12.5px', color: '#2563eb', fontWeight: 700, marginTop: '2px' }}>{activeDrug.category}</div>
              </div>

              <button
                type="button"
                onClick={() => handleSpeakDrug(activeDrug)}
                style={{
                  background: '#eff6ff',
                  border: 'none',
                  color: '#2563eb',
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                title="Read clinical guide aloud"
              >
                <Volume2 size={18} />
              </button>
            </div>

            {/* Allergy Warning if applicable */}
            {activeDrug.name.toLowerCase().includes('amoxicillin') && (
              <div style={{
                background: '#fee2e2',
                border: '1.5px solid #fecaca',
                borderRadius: '12px',
                padding: '10px 12px',
                color: '#b91c1c',
                fontSize: '12px',
                fontWeight: 700
              }}>
                ⚠️ CONTRAINDICATION: Matches Olivia's Penicillin Allergy Profile!
              </div>
            )}

            {/* Clinical Details */}
            <div style={{ background: '#f8fafc', borderRadius: '14px', padding: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '2px' }}>
                Standard Dosage
              </div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{activeDrug.dosage}</div>
            </div>

            <div style={{ background: '#f8fafc', borderRadius: '14px', padding: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '2px' }}>
                Precautions
              </div>
              <div style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.4 }}>{activeDrug.precautions}</div>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectDrug(activeDrug);
                onShowToast(`Loaded ${activeDrug.name} to Translation Workbench`);
              }}
              style={{
                height: '44px',
                borderRadius: '14px',
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
                marginTop: '4px'
              }}
            >
              Open in Translation Workbench →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
