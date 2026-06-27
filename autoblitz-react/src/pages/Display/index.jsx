import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useFirebase } from '../../context/FirebaseContext';
import { useTranslation } from '../../context/I18nContext';
import { ROUTES } from '../../constants';

export default function DisplayPage() {
  const { data } = useFirebase();
  const { t, changeLanguage, currentLang } = useTranslation();
  const navigate = useNavigate();

  if (!data) return null;

  return (
    <div className="screen" style={{ background: '#111', color: '#fff', padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ color: 'var(--primary)' }}>{t('liveQueueStatus').toUpperCase()}</h1>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button className={`btn ${currentLang === 'en' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => changeLanguage('en')} style={{ padding: '4px 8px', fontSize: '0.8rem', color: currentLang === 'en' ? '#fff' : '#888' }}>EN</button>
          <button className={`btn ${currentLang === 'ta' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => changeLanguage('ta')} style={{ padding: '4px 8px', fontSize: '0.8rem', color: currentLang === 'ta' ? '#fff' : '#888' }}>TA</button>
          <button className="btn btn-ghost" style={{ color: '#fff', marginLeft: 8 }} onClick={() => navigate(ROUTES.LOGIN)}>
            <ArrowLeft size={20} /> {t('backBtn')}
          </button>
        </div>
      </div>

      <div className="card" style={{ background: '#222', border: 'none', color: '#fff' }}>
        {data.queue.length === 0 ? (
          <h2 style={{ textAlign: 'center', padding: 40, color: '#888' }}>{t('noDriversRightNow')}</h2>
        ) : (
          data.queue.map((q, i) => {
            const driver = data.drivers.find(d => d.id === q.driverId);
            if (!driver) return null;
            return (
              <div key={q.driverId} className="q-item" style={{ borderBottom: '1px solid #333' }}>
                <div className={`q-pos ${i === 0 ? 'first' : ''}`}>{i + 1}</div>
                <div>
                  <div className="q-name">{driver.name}</div>
                  <div className="q-auto" style={{ color: '#aaa' }}>{driver.auto}</div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
