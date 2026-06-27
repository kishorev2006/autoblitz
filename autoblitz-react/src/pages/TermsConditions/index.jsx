import React from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TermsConditionsPage() {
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
          <FileText size={32} />
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Terms & Conditions</h1>
        </div>
      </div>

      <div style={{ padding: '0 20px 40px', marginTop: '-20px' }}>
        <div className="card" style={{ padding: 24, boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: 12, fontWeight: 700 }}>1. Queue Eligibility</h2>
            <p style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6' }}>
              To join the queue, drivers <strong>must be physically present</strong> at the designated auto stand. The application actively verifies your location. Attempting to join the queue from outside the designated area is prohibited.
            </p>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: 12, fontWeight: 700 }}>2. Account Responsibility</h2>
            <p style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6' }}>
              Drivers are entirely responsible for keeping their account credentials secure. You must not share your account or allow others to join the queue on your behalf.
            </p>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: 12, fontWeight: 700 }}>3. Administrative Rights</h2>
            <p style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6' }}>
              The stand administrators possess the authority to manage the queue effectively. This includes the right to:
            </p>
            <ul style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6', paddingLeft: 20, marginTop: 8 }}>
              <li>Approve or reject new driver registrations.</li>
              <li>Manually remove drivers from the queue if they are inactive or not present.</li>
              <li>Suspend accounts that violate stand rules or these terms.</li>
            </ul>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: 12, fontWeight: 700 }}>4. Acceptable Use and Misuse</h2>
            <p style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6' }}>
              The AutoBlitz application must be used solely for its intended purpose of fair queue management. Misuse of the application—such as GPS spoofing, automated scripts, or attempting to bypass verification systems—will result in immediate account suspension or permanent bans from the stand.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: 12, fontWeight: 700 }}>5. Changes to Terms</h2>
            <p style={{ color: '#4B5563', fontSize: '0.95rem', lineHeight: '1.6' }}>
              We reserve the right to update these terms at any time. Continued use of the application after changes indicates your acceptance of the updated terms.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
