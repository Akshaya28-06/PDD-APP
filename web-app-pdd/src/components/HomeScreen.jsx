import React from 'react';
import { 
  Search, 
  Scan, 
  MessageSquare, 
  Clock, 
  Plus, 
  CheckCircle2, 
  Sparkles,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export function HomeScreen({ 
  user, 
  onOpenScan, 
  onOpenAskAi, 
  onOpenSos, 
  onOpenSearch, 
  onOpenProfile,
  onMedDoseTaken,
  doseTaken
}) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning,';
    if (hour < 17) return 'Good afternoon,';
    return 'Good evening,';
  };

  const handleTakeDoseClick = (e) => {
    e.stopPropagation();
    if (!doseTaken) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
      onMedDoseTaken();
    }
  };

  return (
    <div className="home-screen-container">
      {/* Top Bar Header */}
      <div className="home-top-bar">
        <div>
          <div className="greeting-lead">{getGreeting()}</div>
          <h1 className="greeting-name">{user?.name || 'Olivia'}</h1>
        </div>

        <div className="top-bar-actions">
          {/* Search Drug Directory Button */}
          <button
            type="button"
            className="icon-action-btn"
            onClick={onOpenSearch}
            aria-label="Search drug index"
            title="Search drug directory"
          >
            <Search size={20} color="#0f1d38" strokeWidth={2.2} />
          </button>

          {/* User Profile / Status Button */}
          <button
            type="button"
            className="icon-action-btn"
            onClick={onOpenProfile}
            aria-label="User Profile"
            title="View Profile & Settings"
          >
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              border: '2px solid #2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: '700',
              color: '#2563eb'
            }}>
              {(user?.name || 'O').charAt(0)}
            </div>
            <span className="online-dot" />
          </button>
        </div>
      </div>

      {/* Main Banner Card: Your medicines, made simple */}
      <div className="rx-banner-card">
        <div className="rx-banner-text">
          <h2 className="rx-banner-title">Your medicines, made simple.</h2>
          <p className="rx-banner-desc">
            Scan, understand and translate any prescription with AI.
          </p>
          <button
            type="button"
            className="scan-rx-btn"
            onClick={onOpenScan}
          >
            Scan prescription
          </button>
        </div>

        {/* 3D Glowing Rx Badge matching Image 4 */}
        <div className="rx-3d-badge" onClick={onOpenScan} style={{ cursor: 'pointer' }}>
          <div className="rx-inner-pill">
            Rx
          </div>
        </div>
      </div>

      {/* Next Medicine Reminder Card */}
      <div className="next-med-card" onClick={handleTakeDoseClick}>
        <div className="next-med-left">
          <div className="clock-icon-badge" style={{
            background: doseTaken ? '#dcfce7' : '#ffffff',
            color: doseTaken ? '#16a34a' : '#2563eb'
          }}>
            {doseTaken ? (
              <CheckCircle2 size={22} strokeWidth={2.5} />
            ) : (
              <Clock size={20} strokeWidth={2.2} />
            )}
          </div>
          <div>
            <div className="next-med-label">
              {doseTaken ? 'Dose completed for today' : 'Next medicine'}
            </div>
            <div className="next-med-name" style={{
              textDecoration: doseTaken ? 'line-through' : 'none',
              color: doseTaken ? '#64748b' : '#0f1d38'
            }}>
              Metformin · 500 mg
            </div>
          </div>
        </div>

        <div className="next-med-right">
          <div className="next-med-time" style={{
            color: doseTaken ? '#16a34a' : '#2563eb'
          }}>
            {doseTaken ? 'Completed' : '8:00 PM'}
          </div>
          <div className="next-med-day">
            {doseTaken ? 'Tap to toggle' : 'Today'}
          </div>
        </div>
      </div>

      {/* Section: What would you like to do? */}
      <h3 className="section-title">What would you like to do?</h3>

      {/* 2-Column Action Tiles matching Image 4 */}
      <div className="action-grid-2col">
        {/* Tile 1: Scan Medicine */}
        <div className="action-tile-card" onClick={onOpenScan}>
          <div className="tile-icon-box purple">
            <Scan size={26} strokeWidth={2.2} />
          </div>
          <div className="tile-title">Scan</div>
          <div className="tile-subtitle">Medicine</div>
        </div>

        {/* Tile 2: Ask AI Assistant */}
        <div className="action-tile-card" onClick={onOpenAskAi}>
          <div className="tile-icon-box green">
            <MessageSquare size={26} strokeWidth={2.2} />
          </div>
          <div className="tile-title">Ask AI</div>
          <div className="tile-subtitle">Assistant</div>
        </div>
      </div>

      {/* Emergency SOS Banner Card matching Image 4 */}
      <div className="sos-banner-card">
        <div className="sos-title">EMERGENCY SOS</div>
        <div className="sos-subtitle">Instant support & local ambulance dial</div>

        <div className="sos-arch-container">
          <div className="sos-pulse-ring" />
          <button
            type="button"
            className="sos-arch-btn"
            onClick={onOpenSos}
            aria-label="Emergency SOS trigger"
            title="Press for Emergency Assistance"
          >
            <Plus size={36} strokeWidth={3.8} color="#ffffff" />
          </button>
        </div>
      </div>
    </div>
  );
}
