import React from 'react';
import { MapPin } from 'lucide-react';

export default function LocationConsentModal({ onResult }) {
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)', zIndex: 10000,
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      padding: 20,
      backdropFilter: 'blur(4px)',
      animation: 'fadeIn 0.2s ease-out'
    }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleUp {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
      <div className="card" style={{ 
        maxWidth: 400, width: '100%', padding: 24, textAlign: 'center',
        animation: 'scaleUp 0.3s ease-out',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
          color: 'var(--primary)'
        }}>
          <MapPin size={32} />
        </div>
        <h2 style={{ marginBottom: 12, fontSize: '1.25rem', color: '#111827', fontWeight: 700 }}>Location Access Required</h2>
        <p style={{ fontSize: '0.9rem', color: '#4B5563', lineHeight: '1.5', marginBottom: 24, textAlign: 'left' }}>
          AutoBlitz requires your location to verify that you are physically present at the registered auto stand before allowing you to join the queue. 
          <br /><br />
          Your location is <strong>only used for stand verification and queue management</strong>. It is not continuously tracked or shared with third parties.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            onClick={() => onResult(true)}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', fontSize: '0.95rem', fontWeight: 600 }}
          >
            Allow Location Access
          </button>
          <button
            onClick={() => onResult(false)}
            className="btn btn-ghost"
            style={{ width: '100%', padding: '12px', fontSize: '0.95rem', color: '#6B7280', fontWeight: 600 }}
          >
            Not Now
          </button>
        </div>
      </div>
    </div>
  );
}
