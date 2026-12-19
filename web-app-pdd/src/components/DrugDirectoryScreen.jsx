import React, { useState, useMemo } from 'react';
import { ArrowLeft, Search, Plus, AlertCircle, Sparkles, Filter } from 'lucide-react';
import { DRUG_DIRECTORY } from '../data/mockData';

export function DrugDirectoryScreen({ onBack, onSelectDrug, user }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Antibiotic', 'Blood pressure', 'Antidiabetic', 'Painkiller', 'Cholesterol', 'Respiratory'];

  const filteredDrugs = useMemo(() => {
    return DRUG_DIRECTORY.filter((drug) => {
      const matchesSearch = 
        drug.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        drug.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        drug.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCat = 
        selectedCategory === 'All' || 
        drug.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        drug.tags.some(tag => tag.toLowerCase().includes(selectedCategory.toLowerCase()));

      return matchesSearch && matchesCat;
    });
  }, [searchTerm, selectedCategory]);

  const checkAllergyWarning = (drug) => {
    if (!user?.allergies || user.allergies.length === 0) return null;
    const userAllergies = user.allergies.map(a => a.toLowerCase());
    if (drug.allergyWarning && userAllergies.some(a => drug.allergyWarning.toLowerCase().includes(a))) {
      return `Allergy: ${drug.allergyWarning}`;
    }
    if (userAllergies.includes('penicillin') && drug.name.toLowerCase().includes('amoxicillin')) {
      return 'Allergy: Penicillin';
    }
    if (userAllergies.includes('aspirin') && drug.name.toLowerCase().includes('ibuprofen')) {
      return 'Sensitivity: NSAID/Aspirin';
    }
    return null;
  };

  return (
    <div className="directory-screen-container">
      {/* Top Search Bar matching Image 5 */}
      <div className="search-top-bar">
        <button
          type="button"
          className="back-circle-btn"
          onClick={onBack}
          aria-label="Back"
        >
          <ArrowLeft size={24} strokeWidth={2.4} />
        </button>

        <div className="search-input-pill">
          <Search size={18} color="#64748b" strokeWidth={2.2} />
          <input
            type="text"
            className="search-input-field"
            placeholder="Search drug index..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus={false}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              style={{
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '600'
              }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="category-chips-row">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Section Title matching Image 5 */}
      <div className="directory-label-title">ACTIVE MEDICAL DIRECTORY</div>

      {/* Drugs List */}
      <div className="drug-cards-list">
        {filteredDrugs.map((drug) => {
          const allergyAlert = checkAllergyWarning(drug);
          return (
            <div
              key={drug.id}
              className="drug-item-card"
              onClick={() => onSelectDrug(drug)}
            >
              {/* Medical Plus Badge */}
              <div className="drug-plus-badge" style={{
                background: allergyAlert ? '#fee2e2' : '#eef5ff',
                color: allergyAlert ? '#ef4444' : '#2563eb'
              }}>
                <Plus size={22} strokeWidth={3} />
              </div>

              {/* Drug Information */}
              <div className="drug-content-area">
                <div className="drug-name-row">
                  <h4 className="drug-name">{drug.name}</h4>
                  {allergyAlert && (
                    <span className="allergy-match-badge" title="Contraindicated based on your allergy profile">
                      <AlertCircle size={12} />
                      {allergyAlert}
                    </span>
                  )}
                </div>

                <div className="drug-category">{drug.category}</div>
                <p className="drug-desc">{drug.description}</p>
              </div>
            </div>
          );
        })}

        {filteredDrugs.length === 0 && (
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            padding: '30px 20px',
            textAlign: 'center',
            border: '1.5px dashed #cbd5e1',
            color: '#64748b'
          }}>
            <Search size={32} style={{ margin: '0 auto 10px auto', opacity: 0.5 }} />
            <p style={{ fontWeight: 600, color: '#0f172a' }}>No matching medications found</p>
            <p style={{ fontSize: '13px', marginTop: '4px' }}>
              Try searching by generic name or medical category
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
