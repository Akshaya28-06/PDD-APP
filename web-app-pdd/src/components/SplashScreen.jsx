import React, { useEffect, useState } from 'react';
import { Plus, ShieldCheck, Activity, Brain } from 'lucide-react';

export function SplashScreen({ onFinish }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState(0); // 0=logo, 1=title, 2=loading

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400);
    const t2 = setTimeout(() => setPhase(2), 900);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    if (phase < 2) return;
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onFinish, 350);
          return 100;
        }
        return prev + 4;
      });
    }, 55);
    return () => clearInterval(interval);
  }, [phase, onFinish]);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'radial-gradient(circle at 45% 30%, #173b75 0%, #0d1e40 45%, #050c1e 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      fontFamily: "'Plus Jakarta Sans', 'Outfit', system-ui, sans-serif",
      color: '#ffffff',
      overflow: 'hidden'
    }}>
      {/* Ambient blue glow blobs */}
      <div style={{
        position: 'absolute', width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(37,99,235,0.22) 0%, transparent 70%)',
        top: '-100px', right: '-100px', filter: 'blur(50px)'
      }} />
      <div style={{
        position: 'absolute', width: 350, height: 350, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)',
        bottom: '-80px', left: '-80px', filter: 'blur(40px)'
      }} />

      {/* Central logo + title */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24,
        opacity: phase >= 1 ? 1 : 0,
        transform: phase >= 1 ? 'translateY(0)' : 'translateY(20px)',
        transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        {/* Animated glow emblem */}
        <div style={{ position: 'relative' }}>
          <div style={{
            position: 'absolute', inset: -18, borderRadius: '50%',
            border: '1.5px solid rgba(96,165,250,0.4)',
            animation: 'ringPulse 2.5s ease-out infinite'
          }} />
          <div style={{
            position: 'absolute', inset: -8, borderRadius: '50%',
            border: '1px solid rgba(147,197,253,0.55)',
            animation: 'ringPulse 2.5s ease-out infinite 0.5s'
          }} />
          <div style={{
            width: 96, height: 96, borderRadius: '50%',
            background: 'linear-gradient(135deg, #60a5fa 0%, #2563eb 55%, #1d4ed8 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 50px rgba(59,130,246,0.75), 0 0 18px rgba(255,255,255,0.45)',
            border: '2px solid rgba(255,255,255,0.4)'
          }}>
            <Plus size={56} strokeWidth={3.8} color="#ffffff" />
          </div>
        </div>

        {/* Brand text */}
        <div style={{ textAlign: 'center' }}>
          <h1 style={{
            fontSize: 38, fontWeight: 900, letterSpacing: '-0.8px', margin: '0 0 8px 0',
            background: 'linear-gradient(180deg, #ffffff 0%, #bfdbfe 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>
            AI RxTranslate
          </h1>
          <p style={{ fontSize: 14, color: '#93c5fd', fontWeight: 500, letterSpacing: '0.3px', margin: 0 }}>
            Clinical Prescription & Healthcare Intelligence Portal
          </p>
        </div>

        {/* Feature pills */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', opacity: phase >= 2 ? 1 : 0, transition: 'opacity 0.5s ease 0.3s' }}>
          {[
            { icon: <Activity size={11} />, label: 'Prescription OCR' },
            { icon: <Brain size={11} />, label: 'AI Drug Assistant' },
            { icon: <ShieldCheck size={11} />, label: 'HIPAA Secure' }
          ].map(f => (
            <span key={f.label} style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)',
              padding: '5px 13px', borderRadius: 999, fontSize: 11, fontWeight: 600, color: '#cbd5e1'
            }}>
              {f.icon} {f.label}
            </span>
          ))}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{
        position: 'absolute', bottom: 48, display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: 12,
        opacity: phase >= 2 ? 1 : 0, transition: 'opacity 0.5s ease'
      }}>
        <div style={{
          width: 200, height: 4, background: 'rgba(255,255,255,0.12)',
          borderRadius: 999, overflow: 'hidden'
        }}>
          <div style={{
            width: `${progress}%`, height: '100%',
            background: 'linear-gradient(90deg, #60a5fa, #38bdf8)',
            borderRadius: 999, transition: 'width 0.1s ease',
            boxShadow: '0 0 10px #38bdf8'
          }} />
        </div>
        <div style={{ fontSize: 10.5, fontWeight: 700, color: '#475569', letterSpacing: '1px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6 }}>
          <ShieldCheck size={12} color="#3b82f6" /> HIPAA SECURE ENCRYPTION
        </div>
      </div>

      <style>{`
        @keyframes ringPulse {
          0%   { transform: scale(0.95); opacity: 0.8; }
          100% { transform: scale(1.4);  opacity: 0; }
        }
      `}</style>
    </div>
  );
}
