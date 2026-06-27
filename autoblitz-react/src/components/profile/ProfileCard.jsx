import { useState } from 'react';
import { Edit2, Check } from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';

/**
 * ProfileCard — driver profile view/edit card and language switcher.
 *
 * Props:
 *   driver        — { name, phone, auto, trips, lang }
 *   onSaveProfile — fn({ name, auto }) called when save button clicked
 *   onSetLanguage — fn(lang) called when language changes
 */
export default function ProfileCard({ driver, onSaveProfile, onSetLanguage }) {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [editName,  setEditName]  = useState('');
  const [editAuto,  setEditAuto]  = useState('');

  const startEdit = () => {
    setEditName(driver.name);
    setEditAuto(driver.auto);
    setIsEditing(true);
  };

  const saveProfile = () => {
    onSaveProfile({ name: editName, auto: editAuto });
    setIsEditing(false);
  };

  return (
    <>
      {/* Hero section */}
      <div className="db-profile-hero">
        <div className="db-profile-avatar">{driver.name.charAt(0).toUpperCase()}</div>
        <div className="db-profile-name">{driver.name}</div>
        <div className="db-profile-auto">{driver.auto}</div>
      </div>

      {/* Personal info card */}
      <div className="db-card">
        <div className="db-card-header" style={{ justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 700 }}>Personal Info</span>
          {!isEditing ? (
            <button className="db-edit-btn" onClick={startEdit}><Edit2 size={15} /> Edit</button>
          ) : (
            <button className="db-save-btn" onClick={saveProfile}><Check size={15} /> Save</button>
          )}
        </div>

        {isEditing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
            <input className="input" value={editName} onChange={e => setEditName(e.target.value)} placeholder="Full Name" />
            <input className="input" value={editAuto} onChange={e => setEditAuto(e.target.value)} placeholder="Auto Number" style={{ textTransform: 'uppercase' }} />
          </div>
        ) : (
          <div className="db-profile-info-list">
            <div className="db-profile-info-row">
              <span className="db-profile-info-label">Name</span>
              <span className="db-profile-info-value">{driver.name}</span>
            </div>
            <div className="db-profile-info-row">
              <span className="db-profile-info-label">Phone</span>
              <span className="db-profile-info-value">{driver.phone}</span>
            </div>
            <div className="db-profile-info-row">
              <span className="db-profile-info-label">Auto No.</span>
              <span className="db-profile-info-value">{driver.auto}</span>
            </div>
            <div className="db-profile-info-row" style={{ borderBottom: 'none' }}>
              <span className="db-profile-info-label">Total Trips</span>
              <span className="db-profile-info-value">{driver.trips || 0}</span>
            </div>
          </div>
        )}
      </div>

      {/* Language card */}
      <div className="db-card">
        <div className="db-card-header" style={{ marginBottom: 12 }}>
          <span style={{ fontWeight: 700 }}>{t('languageSection')}</span>
        </div>
        <div className="seg-control">
          <button className={`seg-btn ${driver.lang === 'en' ? 'active' : ''}`} onClick={() => onSetLanguage('en')}>English</button>
          <button className={`seg-btn ${driver.lang === 'ta' ? 'active' : ''}`} onClick={() => onSetLanguage('ta')}>தமிழ்</button>
        </div>
      </div>
    </>
  );
}
