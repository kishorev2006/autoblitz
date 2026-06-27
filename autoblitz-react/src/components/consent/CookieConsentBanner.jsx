import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants';

export default function CookieConsentBanner({ onAccept }) {
  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      background: '#ffffff', borderTop: '1px solid #E5E7EB',
      padding: '16px 20px', zIndex: 9999,
      display: 'flex', flexDirection: 'column', gap: 12,
      boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
      animation: 'slideUp 0.3s ease-out'
    }}>
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
      <div style={{ flex: 1, maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <h4 style={{ margin: '0 0 6px 0', fontSize: '1rem', color: '#111827', fontWeight: 600 }}>We value your privacy</h4>
        <p style={{ margin: 0, fontSize: '0.85rem', color: '#4B5563', lineHeight: '1.5' }}>
          This application uses local storage to keep you logged in, save your language preferences, and store essential application settings to improve your experience. 
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'flex-start', alignItems: 'center', marginTop: 12 }}>
          <button
            onClick={onAccept}
            className="btn btn-primary"
            style={{ padding: '8px 20px', fontSize: '0.9rem', margin: 0 }}
          >
            Accept
          </button>
          <Link to={ROUTES.PRIVACY_POLICY} style={{ fontSize: '0.9rem', color: 'var(--primary)', textDecoration: 'underline', fontWeight: 500 }}>
            Learn More
          </Link>
        </div>
      </div>
    </div>
  );
}
