import React from 'react';
import { ArrowLeft, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PrivacyPolicyPage() {
  const navigate = useNavigate();

  return (
    <div className="screen" style={{ overflowY: 'auto', background: '#F9FAFB' }}>
      <div style={{
        background: 'var(--primary)', color: '#fff', padding: '20px 20px 40px',
        borderBottomLeftRadius: '24px', borderBottomRightRadius: '24px',
        position: 'relative'
      }}>
        <button 
          onClick={() => navigate(-1)} 
          style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: '8px 0', display: 'flex', alignItems: 'center', marginBottom: 16 }}
        >
          <ArrowLeft size={24} style={{ marginRight: 8 }} />
          Back
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Shield size={32} />
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Privacy Policy</h1>
        </div>
      </div>

      <div style={{ padding: '0 20px 40px', marginTop: '-20px' }}>
        <div className="card" style={{ padding: 24, boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: 12, fontWeight: 700 }}>1. Location Data Collection</h2>
            <p style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6' }}>
              AutoBlitz collects your location data primarily to verify your physical presence at the registered auto stand. 
              This is a mandatory requirement to join and maintain your position in the queue.
            </p>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: 12, fontWeight: 700 }}>2. How We Use Your Data</h2>
            <p style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6' }}>
              Your location data is used strictly for:
            </p>
            <ul style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6', paddingLeft: 20, marginTop: 8 }}>
              <li>Verifying that you are within the allowed radius of the auto stand.</li>
              <li>Managing the queue order based on your presence.</li>
              <li>Automatically removing you from the queue if you leave the stand area.</li>
            </ul>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: 12, fontWeight: 700 }}>3. Data Security</h2>
            <p style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6' }}>
              We take data security seriously. Your location information is transmitted securely and is stored only for the duration of your active session in the queue. We employ industry-standard security measures to protect your account and personal information.
            </p>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: 12, fontWeight: 700 }}>4. Third-Party Sharing</h2>
            <p style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6' }}>
              AutoBlitz does <strong>not</strong> share, sell, or rent your personal data or location history with third parties for marketing or any other purposes without your explicit permission. Your data is used exclusively within the AutoBlitz ecosystem for queue management.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: 12, fontWeight: 700 }}>5. Cookies and Local Storage</h2>
            <p style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6' }}>
              We use local storage mechanisms to keep you logged in securely, remember your language preferences, and store essential application settings. This ensures a seamless and personalized user experience every time you open the app.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
