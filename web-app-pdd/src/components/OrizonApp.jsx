import React, { useState } from 'react';
import { 
  Home, 
  Search, 
  Grid, 
  MessageSquare, 
  Bell, 
  Settings, 
  Moon, 
  Sun, 
  Heart, 
  Bookmark, 
  Share2, 
  ArrowUpRight, 
  MapPin, 
  ChevronDown, 
  Maximize2, 
  SlidersHorizontal,
  Compass,
  Calendar,
  Sparkles,
  CheckCircle2,
  X,
  Phone,
  Layers,
  Flame
} from 'lucide-react';
import { PROPERTIES_DATA, FILTER_OPTIONS } from '../data/realEstateData';
import '../styles/orizon.css';

export function OrizonApp() {
  const [propertyIndex, setPropertyIndex] = useState(0);
  const currentProperty = PROPERTIES_DATA[propertyIndex];

  // Filters State
  const [dealType, setDealType] = useState('Buy'); // 'Buy' | 'Rent'
  const [selectedLocation, setSelectedLocation] = useState('Arizona');
  const [selectedType, setSelectedType] = useState('Villa');
  const [selectedMaxPrice, setSelectedMaxPrice] = useState('$300,000');

  // Open Dropdowns
  const [openDropdown, setOpenDropdown] = useState(null); // 'location' | 'type' | 'price' | null

  // Social state
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(currentProperty.likes);
  const [isSaved, setIsSaved] = useState(false);
  const [saveCount, setSaveCount] = useState(currentProperty.bookmarks);

  // Theme State: 'mist' | 'sunset' | 'midnight'
  const [activeTheme, setActiveTheme] = useState('mist');

  // Modals
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [tourModalOpen, setTourModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => prev === msg ? null : prev);
    }, 3200);
  };

  const handleNextProperty = () => {
    const nextIdx = (propertyIndex + 1) % PROPERTIES_DATA.length;
    setPropertyIndex(nextIdx);
    setIsLiked(false);
    setIsSaved(false);
    setLikeCount(PROPERTIES_DATA[nextIdx].likes);
    setSaveCount(PROPERTIES_DATA[nextIdx].bookmarks);
    showToast(`Swiped to ${PROPERTIES_DATA[nextIdx].title}`);
  };

  const toggleLike = () => {
    if (!isLiked) {
      setLikeCount(prev => prev + 1);
      setIsLiked(true);
      showToast('Added to your favorite architectural designs ❤️');
    } else {
      setLikeCount(prev => prev - 1);
      setIsLiked(false);
    }
  };

  const toggleSave = () => {
    if (!isSaved) {
      setSaveCount(prev => prev + 1);
      setIsSaved(true);
      showToast('Property saved to your Private Portfolio 🔖');
    } else {
      setSaveCount(prev => prev - 1);
      setIsSaved(false);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Listing link copied to clipboard! 📋');
    } else {
      showToast('Shared Lunar Oasis Villa listing');
    }
  };

  return (
    <div className={`orizon-viewport-container theme-${activeTheme}`}>
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(15, 23, 42, 0.92)',
          backdropFilter: 'blur(16px)',
          color: '#ffffff',
          padding: '12px 24px',
          borderRadius: '999px',
          fontSize: '13.5px',
          fontWeight: 600,
          zIndex: 200,
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Sparkles size={16} color="#38bdf8" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. OUTER TOP NAVIGATION BAR */}
      <header className="outer-top-bar">
        <div className="outer-brand-title">ORIZON DESIGN</div>
        <div className="outer-badge-title">BEST SHOTS</div>
      </header>

      {/* 2. MAIN LUXURY CANVAS CARD */}
      <main className="main-canvas-card">
        {/* Background Architectural Villa Imagery */}
        <div
          className="villa-hero-backdrop"
          style={{ backgroundImage: `url(${currentProperty.heroImage})` }}
        />

        {/* Ambient lighting & curved canopy overlay */}
        <div className="villa-curve-canopy-overlay" />

        {/* Top Floating Search & Filter Capsule Bar matching Reference UI */}
        <nav className="top-filter-capsule-bar" aria-label="Property Search Filters">
          {/* Buy Button */}
          <button
            type="button"
            className={`filter-pill-action-btn ${dealType === 'Buy' ? 'active-buy' : ''}`}
            onClick={() => {
              setDealType('Buy');
              showToast('Filtered for Purchase listings');
            }}
          >
            Buy
          </button>

          {/* Location Dropdown */}
          <div
            className="filter-dropdown-trigger"
            onClick={() => setOpenDropdown(openDropdown === 'location' ? null : 'location')}
          >
            <span className="filter-dropdown-label">
              <MapPin size={11} /> Location
            </span>
            <span className="filter-dropdown-val">
              {selectedLocation} <ChevronDown size={13} strokeWidth={2.5} />
            </span>

            {openDropdown === 'location' && (
              <div className="filter-options-popup">
                {FILTER_OPTIONS.locations.map((loc) => (
                  <div
                    key={loc}
                    className="filter-option-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLocation(loc);
                      setOpenDropdown(null);
                      showToast(`Location set to ${loc}`);
                    }}
                  >
                    📍 {loc}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Property Type Dropdown */}
          <div
            className="filter-dropdown-trigger"
            onClick={() => setOpenDropdown(openDropdown === 'type' ? null : 'type')}
          >
            <span className="filter-dropdown-label">Property Type</span>
            <span className="filter-dropdown-val">
              {selectedType} <ChevronDown size={13} strokeWidth={2.5} />
            </span>

            {openDropdown === 'type' && (
              <div className="filter-options-popup">
                {FILTER_OPTIONS.propertyTypes.map((t) => (
                  <div
                    key={t}
                    className="filter-option-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedType(t);
                      setOpenDropdown(null);
                      showToast(`Type set to ${t}`);
                    }}
                  >
                    🏢 {t}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Max Price Dropdown */}
          <div
            className="filter-dropdown-trigger"
            onClick={() => setOpenDropdown(openDropdown === 'price' ? null : 'price')}
          >
            <span className="filter-dropdown-label">Max Price</span>
            <span className="filter-dropdown-val">
              {selectedMaxPrice} <ChevronDown size={13} strokeWidth={2.5} />
            </span>

            {openDropdown === 'price' && (
              <div className="filter-options-popup">
                {FILTER_OPTIONS.maxPrices.map((p) => (
                  <div
                    key={p}
                    className="filter-option-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMaxPrice(p);
                      setOpenDropdown(null);
                      showToast(`Max price capped at ${p}`);
                    }}
                  >
                    💵 {p}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rent Button */}
          <button
            type="button"
            className={`filter-pill-action-btn rent-btn ${dealType === 'Rent' ? 'active-buy' : ''}`}
            onClick={() => {
              setDealType('Rent');
              showToast('Filtered for Long-term Luxury Rentals');
            }}
          >
            Rent <ArrowUpRight size={14} strokeWidth={2.5} />
          </button>
        </nav>

        {/* Left Vertical Navigation Dock matching Reference UI */}
        <aside className="left-dock-nav-pill">
          {/* Home */}
          <button
            type="button"
            className="sidebar-icon-btn active"
            title="Home Horizon"
            onClick={() => showToast('Home view active')}
          >
            <Home size={18} strokeWidth={2.2} />
          </button>

          {/* Search / Explore */}
          <button
            type="button"
            className="sidebar-icon-btn"
            title="Search Catalog"
            onClick={() => setGalleryModalOpen(true)}
          >
            <Search size={18} strokeWidth={2.2} />
          </button>

          {/* Grid / Categories */}
          <button
            type="button"
            className="sidebar-icon-btn"
            title="Explore All Estates"
            onClick={() => setGalleryModalOpen(true)}
          >
            <Grid size={18} strokeWidth={2.2} />
          </button>

          {/* Chat Concierge */}
          <button
            type="button"
            className="sidebar-icon-btn"
            title="AI Architectural Concierge"
            onClick={() => setChatModalOpen(true)}
          >
            <MessageSquare size={18} strokeWidth={2.2} />
          </button>

          {/* User Profile Avatar */}
          <button
            type="button"
            className="sidebar-icon-btn"
            title="VIP Profile"
            onClick={() => showToast('VIP Membership: Emerald Tier')}
          >
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
              alt="VIP Profile"
              className="sidebar-avatar-img"
            />
          </button>

          {/* Notifications Bell */}
          <button
            type="button"
            className="sidebar-icon-btn"
            title="Notifications"
            onClick={() => showToast('3 New Private Off-Market Villas added in Aspen!')}
          >
            <Bell size={18} strokeWidth={2.2} />
          </button>

          {/* Settings */}
          <button
            type="button"
            className="sidebar-icon-btn"
            title="Settings & Currencies"
            onClick={() => setBookingModalOpen(true)}
          >
            <Settings size={18} strokeWidth={2.2} />
          </button>

          {/* Moon / Night theme toggle */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeTheme === 'midnight' ? 'active' : ''}`}
            title="Midnight Luxury Atmosphere"
            onClick={() => {
              setActiveTheme(activeTheme === 'midnight' ? 'mist' : 'midnight');
              showToast(activeTheme === 'midnight' ? 'Atmosphere: Alpine Mist' : 'Atmosphere: Midnight Luxury');
            }}
          >
            <Moon size={17} strokeWidth={2.2} />
          </button>

          {/* Sun / Sunset theme toggle */}
          <button
            type="button"
            className={`sidebar-icon-btn ${activeTheme === 'sunset' ? 'active' : ''}`}
            title="Golden Hour Sunset Atmosphere"
            onClick={() => {
              setActiveTheme(activeTheme === 'sunset' ? 'mist' : 'sunset');
              showToast(activeTheme === 'sunset' ? 'Atmosphere: Alpine Mist' : 'Atmosphere: Golden Hour Sunset');
            }}
          >
            <Sun size={17} strokeWidth={2.2} />
          </button>
        </aside>

        {/* Hero Typography & Subtext */}
        <section className="hero-center-typography">
          <h1 className="hero-main-title">
            {currentProperty.subtitle}
          </h1>

          <p className="hero-subtext-para">
            {currentProperty.tagline}
          </p>
        </section>

        {/* Bottom-Left Integrated White Card ("Find The Perfect Place") */}
        <div className="bottom-left-white-card">
          <h2 className="find-perfect-title">Find The Perfect Place</h2>
          <p className="find-perfect-desc">
            Our platform connects you with extraordinary homes in the most sought-after locations. Start your journey to discovering the perfect match for your lifestyle.
          </p>

          <div className="properties-stat-row">
            <div className="stat-number-box">
              <span className="stat-10k-number">10K+</span>
              <span className="stat-properties-label">Properties</span>
            </div>

            <div className="stacked-avatars-group">
              <div className="overlapping-imgs">
                <img
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=150&q=80"
                  alt="Property 1"
                  className="stacked-thumb"
                />
                <img
                  src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=150&q=80"
                  alt="Property 2"
                  className="stacked-thumb"
                />
                <img
                  src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=150&q=80"
                  alt="Property 3"
                  className="stacked-thumb"
                />
              </div>

              <button
                type="button"
                className="circle-arrow-btn"
                onClick={() => setGalleryModalOpen(true)}
                title="Explore 10,000+ Estates"
              >
                <ArrowUpRight size={20} strokeWidth={2.4} />
              </button>
            </div>
          </div>
        </div>

        {/* Center Brand Logo Badge ("U") */}
        <div
          className="center-brand-badge"
          onClick={handleNextProperty}
          title="Orizon Architecture Studio - Click to explore next villa"
        >
          <svg className="brand-logo-u" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12 10V22C12 26.4183 15.5817 30 20 30C24.4183 30 28 26.4183 28 22V10"
              stroke="white"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="28" cy="10" r="3.5" fill="#38bdf8" />
          </svg>
        </div>

        {/* Bottom-Right Frosted Glass Card ("Lunar Oasis Villa") */}
        <div className="bottom-right-glass-card">
          <div className="glass-card-header">
            <div>
              <h3 className="villa-card-title">{currentProperty.title}</h3>
              <div className="villa-card-location">
                <MapPin size={13} color="#2563eb" /> {currentProperty.location}
              </div>
            </div>

            <button
              type="button"
              className="glass-action-circle"
              onClick={() => setTourModalOpen(true)}
              title="Open 3D Virtual Tour & Architectural Specs"
            >
              <ArrowUpRight size={18} strokeWidth={2.5} />
            </button>
          </div>

          <p className="villa-card-description">
            {currentProperty.description}
          </p>

          {/* Specs 2x2 Grid */}
          <div className="villa-specs-grid">
            <div className="spec-item">
              <Maximize2 size={14} color="#64748b" />
              <span>{currentProperty.specs.area}</span>
            </div>

            <div className="spec-item">
              <Compass size={14} color="#64748b" />
              <span>{currentProperty.specs.yard}</span>
            </div>

            <div className="spec-item">
              <Layers size={14} color="#64748b" />
              <span>{currentProperty.specs.bedrooms}</span>
            </div>

            <div className="spec-item">
              <Sparkles size={14} color="#64748b" />
              <span>{currentProperty.specs.baths}</span>
            </div>
          </div>

          {/* Social Proof Actions */}
          <div className="glass-social-bar">
            <button
              type="button"
              className={`social-action-btn ${isLiked ? 'liked' : ''}`}
              onClick={toggleLike}
            >
              <Heart size={16} fill={isLiked ? '#ef4444' : 'none'} />
              <span>{(likeCount / 1000).toFixed(1)}K</span>
            </button>

            <button
              type="button"
              className={`social-action-btn ${isSaved ? 'saved' : ''}`}
              onClick={toggleSave}
            >
              <Bookmark size={16} fill={isSaved ? '#2563eb' : 'none'} />
              <span>{saveCount}</span>
            </button>

            <button
              type="button"
              className="social-action-btn"
              onClick={handleShare}
              title="Share listing"
            >
              <Share2 size={16} />
            </button>
          </div>
        </div>
      </main>

      {/* 3. OUTER BOTTOM BAR */}
      <footer className="outer-bottom-bar">
        <button
          type="button"
          className="like-follow-btn"
          onClick={toggleLike}
        >
          Like & Follow {isLiked ? '❤️' : '♡'}
        </button>

        <button
          type="button"
          className="swipe-next-pill-btn"
          onClick={handleNextProperty}
        >
          Swipe »
        </button>
      </footer>

      {/* ======================================================== */}
      {/* 4. MODALS & POPUPS                                       */}
      {/* ======================================================== */}

      {/* Modal 1: Explore All 10K+ Properties Gallery */}
      {galleryModalOpen && (
        <div className="orizon-modal-backdrop" onClick={() => setGalleryModalOpen(false)}>
          <div className="orizon-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="orizon-modal-close"
              onClick={() => setGalleryModalOpen(false)}
            >
              <X size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <Grid size={24} color="#2563eb" />
              <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a' }}>
                Curated Luxury Directory (10,480 Homes)
              </h2>
            </div>
            <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '24px' }}>
              Handcrafted architectural masterpieces available for acquisition and seasonal residence.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '18px' }}>
              {PROPERTIES_DATA.map((p, idx) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setPropertyIndex(idx);
                    setGalleryModalOpen(false);
                    showToast(`Selected ${p.title}`);
                  }}
                  style={{
                    background: '#f8fafc',
                    borderRadius: '20px',
                    overflow: 'hidden',
                    border: '1.5px solid #e2e8f0',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <img
                    src={p.heroImage}
                    alt={p.title}
                    style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                  />
                  <div style={{ padding: '14px' }}>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>{p.title}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>📍 {p.location}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#2563eb' }}>{p.price}</span>
                      <span style={{ fontSize: '11px', background: '#e2e8f0', padding: '2px 8px', borderRadius: '10px', fontWeight: 600 }}>{p.type}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: 3D Virtual Tour & Specs */}
      {tourModalOpen && (
        <div className="orizon-modal-backdrop" onClick={() => setTourModalOpen(false)}>
          <div className="orizon-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="orizon-modal-close"
              onClick={() => setTourModalOpen(false)}
            >
              <X size={20} />
            </button>

            <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
              {currentProperty.title} — Architectural Blueprint
            </h2>
            <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '18px' }}>
              Designed by {currentProperty.architect} • Completed in {currentProperty.specs.builtYear}
            </p>

            <img
              src={currentProperty.interiorImage}
              alt="Interior Panorama"
              style={{ width: '100%', height: '300px', objectFit: 'cover', borderRadius: '20px', marginBottom: '18px' }}
            />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '22px' }}>
              {currentProperty.features.map((feat, i) => (
                <span
                  key={i}
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    color: '#1e40af',
                    padding: '6px 12px',
                    borderRadius: '12px',
                    fontSize: '12.5px',
                    fontWeight: 600
                  }}
                >
                  ✓ {feat}
                </span>
              ))}
            </div>

            <button
              type="button"
              className="swipe-next-pill-btn"
              style={{ width: '100%', justifyContent: 'center', background: '#0f172a', color: '#ffffff' }}
              onClick={() => {
                setTourModalOpen(false);
                setBookingModalOpen(true);
              }}
            >
              Schedule Private Viewing & Helipad Transit
            </button>
          </div>
        </div>
      )}

      {/* Modal 3: Schedule Viewing */}
      {bookingModalOpen && (
        <div className="orizon-modal-backdrop" onClick={() => setBookingModalOpen(false)}>
          <div className="orizon-modal-card" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="orizon-modal-close"
              onClick={() => setBookingModalOpen(false)}
            >
              <X size={20} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <Calendar size={36} color="#2563eb" style={{ margin: '0 auto 8px auto' }} />
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a' }}>
                Schedule Private Viewing
              </h2>
              <p style={{ fontSize: '13px', color: '#64748b' }}>
                Experience {currentProperty.title} in person with a personal architectural guide.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setBookingModalOpen(false);
                showToast('Viewing request submitted! Our private concierge will call you within 15 minutes.');
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#475569' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Lord / Lady / Investor Name"
                  required
                  style={{
                    width: '100%',
                    height: '46px',
                    borderRadius: '12px',
                    border: '1.5px solid #e2e8f0',
                    padding: '0 14px',
                    marginTop: '4px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#475569' }}>
                  Direct Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  placeholder="+1 (555) 019-2834"
                  required
                  style={{
                    width: '100%',
                    height: '46px',
                    borderRadius: '12px',
                    border: '1.5px solid #e2e8f0',
                    padding: '0 14px',
                    marginTop: '4px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>

              <button
                type="submit"
                className="swipe-next-pill-btn"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  background: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  marginTop: '10px'
                }}
              >
                Confirm VIP Viewing Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: AI Concierge Chat */}
      {chatModalOpen && (
        <div className="orizon-modal-backdrop" onClick={() => setChatModalOpen(false)}>
          <div className="orizon-modal-card" style={{ maxWidth: '560px' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="orizon-modal-close"
              onClick={() => setChatModalOpen(false)}
            >
              <X size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <Sparkles size={24} color="#2563eb" />
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                  Orizon Architectural Concierge AI
                </h3>
                <div style={{ fontSize: '12px', color: '#16a34a', fontWeight: 600 }}>
                  ● Online • Custom Portfolio Advisory
                </div>
              </div>
            </div>

            <div style={{
              background: '#f8fafc',
              borderRadius: '16px',
              padding: '16px',
              border: '1px solid #e2e8f0',
              marginBottom: '16px',
              fontSize: '13.5px',
              color: '#334155',
              lineHeight: 1.5
            }}>
              "Greetings. I specialize in organic curved architecture, high-altitude alpine residences, and off-market private estates. What region or architectural specification are you seeking today?"
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="Ask about heliports, solar skins, or pricing..."
                style={{
                  flex: 1,
                  height: '46px',
                  borderRadius: '12px',
                  border: '1.5px solid #e2e8f0',
                  padding: '0 14px',
                  fontSize: '14px',
                  outline: 'none'
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    showToast('Our Senior Estate Partner is preparing your tailored briefing.');
                    setChatModalOpen(false);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => {
                  showToast('Tailored architectural briefing dispatched to your inbox.');
                  setChatModalOpen(false);
                }}
                style={{
                  background: '#0f172a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '0 18px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
