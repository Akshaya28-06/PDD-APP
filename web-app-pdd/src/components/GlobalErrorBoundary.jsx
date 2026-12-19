import React from 'react';
import { AlertTriangle, RefreshCw, Home, ShieldAlert } from 'lucide-react';

export class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      showDetails: false 
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('🚨 [GlobalErrorBoundary Caught Exception]:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          width: '100vw',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(circle at 50% 20%, #1e293b 0%, #0f172a 60%, #080d1a 100%)',
          color: '#ffffff',
          fontFamily: 'Inter, system-ui, sans-serif',
          padding: '20px'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '520px',
            background: 'rgba(30, 41, 59, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1.5px solid rgba(239, 68, 68, 0.35)',
            borderRadius: '28px',
            padding: '36px 30px',
            textAlign: 'center',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6), 0 0 35px rgba(239, 68, 68, 0.2)'
          }}>
            {/* Glowing Warning Emblem */}
            <div style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '2px solid rgba(239, 68, 68, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto',
              color: '#ef4444',
              boxShadow: '0 0 25px rgba(239, 68, 68, 0.4)'
            }}>
              <AlertTriangle size={36} strokeWidth={2.4} />
            </div>

            <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '8px' }}>
              Application Recovery Shield
            </h2>
            <p style={{ fontSize: '13.5px', color: '#94a3b8', lineHeight: 1.6, marginBottom: '24px' }}>
              An isolated error was caught. Your healthcare records and session state are protected.
            </p>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '20px' }}>
              <button
                type="button"
                onClick={this.handleReset}
                style={{
                  height: '44px',
                  padding: '0 20px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)'
                }}
              >
                <RefreshCw size={15} /> Try Again
              </button>

              <button
                type="button"
                onClick={this.handleReload}
                style={{
                  height: '44px',
                  padding: '0 20px',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: '#e2e8f0',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <RefreshCw size={15} /> Reload App
              </button>

              <button
                type="button"
                onClick={this.handleGoHome}
                style={{
                  height: '44px',
                  padding: '0 20px',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: '#e2e8f0',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Home size={15} /> Return Home
              </button>
            </div>

            {/* Diagnostic Details Toggle */}
            <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '14px' }}>
              <button
                type="button"
                onClick={() => this.setState(prev => ({ showDetails: !prev.showDetails }))}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  letterSpacing: '0.5px'
                }}
              >
                {this.state.showDetails ? 'Hide Diagnostics ▲' : 'View Clinical Diagnostics ▼'}
              </button>

              {this.state.showDetails && (
                <div style={{
                  marginTop: '10px',
                  padding: '12px',
                  background: 'rgba(0, 0, 0, 0.5)',
                  borderRadius: '12px',
                  textAlign: 'left',
                  fontSize: '11px',
                  color: '#f87171',
                  fontFamily: 'monospace',
                  overflowX: 'auto',
                  maxHeight: '160px'
                }}>
                  <div><strong>Error:</strong> {this.state.error?.toString()}</div>
                  {this.state.errorInfo?.componentStack && (
                    <div style={{ marginTop: '6px', color: '#94a3b8' }}>
                      <strong>Stack:</strong> {this.state.errorInfo.componentStack}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '10px',
              fontWeight: 700,
              color: '#475569',
              letterSpacing: '1px',
              marginTop: '16px',
              textTransform: 'uppercase'
            }}>
              <ShieldAlert size={12} color="#64748b" />
              <span>HIPAA FAULT TOLERANCE PROTOCOL</span>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default GlobalErrorBoundary;
