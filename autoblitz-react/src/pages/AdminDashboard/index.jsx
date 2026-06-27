import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, MapPin, Users, Trash2, ArrowLeft, CheckCircle, Clock, History, XCircle, UserPlus } from 'lucide-react';
import { Circle, MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

import { useFirebase } from '../../context/FirebaseContext';
import { useTranslation } from '../../context/I18nContext';
import { useConsent } from '../../context/ConsentContext';
import { completeTripByAdmin, removeFromQueue, clearQueue, updateStand, clearStand } from '../../services/queueService';
import { deleteDriver, approveDriver, rejectDriver } from '../../services/driverService';
import { loginAdmin } from '../../services/authService';
import { formatShortDate, formatTime, formatWait } from '../../utils/formatters';
import { ROUTES } from '../../constants';

const DefaultIcon = L.icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

function ManualStandPin({ selectedPosition, onSelect, disabled }) {
  useMapEvents({
    click(event) {
      if (disabled) return;
      onSelect(event.latlng);
    },
  });

  if (!selectedPosition) return null;

  return (
    <>
      <Circle
        center={selectedPosition}
        radius={120}
        pathOptions={{ color: '#F59E0B', fillColor: '#FBBF24', fillOpacity: 0.18, weight: 2 }}
      />
      <Marker
        position={selectedPosition}
        eventHandlers={{
          click: () => {
            if (disabled) return;
            onSelect(null);
          },
        }}
      />
    </>
  );
}

export default function AdminDashboardPage() {
  const { data, refreshData, setSession } = useFirebase();
  const { t, changeLanguage, currentLang } = useTranslation();
  const { requestLocationConsent } = useConsent();
  const navigate = useNavigate();

  const [username,   setUsername]   = useState('admin');
  const [pass,       setPass]       = useState('');
  const [isAuth,     setIsAuth]     = useState(false);
  const [locMsg,     setLocMsg]     = useState('');
  const [historyTab, setHistoryTab] = useState('today');
  const [standName,  setStandName]  = useState('');
  const [standLat,   setStandLat]   = useState('');
  const [standLng,   setStandLng]   = useState('');
  const [standRadius, setStandRadius] = useState('200');
  const [standMethod, setStandMethod] = useState('map');
  const [manualPin, setManualPin] = useState(null);
  const [hasLocalStandDraft, setHasLocalStandDraft] = useState(false);

  const [now, setNow] = useState(() => Date.now());
  React.useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (hasLocalStandDraft && (!data?.stand || !data.stand?.isLocked)) {
      return;
    }

    if (!data?.stand) {
      setStandName('');
      setStandLat('');
      setStandLng('');
      setStandRadius('200');
      setManualPin(null);
      setHasLocalStandDraft(false);
      return;
    }

    setStandName(data.stand.name || '');
    setStandLat(data.stand.lat != null ? String(data.stand.lat) : '');
    setStandLng(data.stand.lng != null ? String(data.stand.lng) : '');
    setStandRadius(data.stand.radius != null ? String(data.stand.radius) : '200');
    setStandMethod(data.stand.setupMethod || 'map');
    if (data.stand.lat != null && data.stand.lng != null) {
      setManualPin({ lat: data.stand.lat, lng: data.stand.lng });
    } else {
      setManualPin(null);
    }
    setHasLocalStandDraft(false);
  }, [data?.stand, hasLocalStandDraft]);

  if (!data) return null;
  const standLocked = Boolean(data.stand?.isLocked);
  const mapCenter = manualPin
    ? [manualPin.lat, manualPin.lng]
    : (data.stand?.lat != null && data.stand?.lng != null ? [data.stand.lat, data.stand.lng] : [11.0168, 76.9558]);

  const handleLogin = async () => {
    try {
      const admin = await loginAdmin(username, pass);
      setSession({ id: admin.id, role: 'admin', token: admin.token });
      setIsAuth(true);
    } catch (err) {
      alert(err.message || 'Incorrect Admin Credentials');
    }
  };

  const saveStand = async ({ lat, lng, radius, name, successMessage, setupMethod }) => {
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    const parsedRadius = Number(radius);

    if (standLocked) {
      setLocMsg('Stand location is already locked and cannot be changed.');
      return;
    }

    if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
      setLocMsg('Please enter a valid latitude between -90 and 90.');
      return;
    }

    if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
      setLocMsg('Please enter a valid longitude between -180 and 180.');
      return;
    }

    if (!Number.isFinite(parsedRadius) || parsedRadius <= 0) {
      setLocMsg('Please enter a stand radius greater than 0.');
      return;
    }

    try {
      await updateStand({
        name: (name || 'Main Stand').trim(),
        lat: parsedLat,
        lng: parsedLng,
        radius: parsedRadius,
        setupMethod,
      });
      setHasLocalStandDraft(false);
      await refreshData();
      setLocMsg(successMessage || 'Stand location updated successfully!');
      setTimeout(() => setLocMsg(''), 4000);
    } catch (err) {
      setLocMsg(err.message || 'Failed to update stand on server.');
    }
  };

  const setStandLocation = async () => {
    if (standLocked) {
      setLocMsg('Stand location is already locked and cannot be changed.');
      return;
    }

    if (!navigator.geolocation) {
      setLocMsg('Geolocation not supported by browser.');
      return;
    }

    const hasConsent = await requestLocationConsent();
    if (!hasConsent) {
      setLocMsg('Location access is required to set the stand location.');
      return;
    }

    setLocMsg('Finding the most accurate admin GPS location...');

    let resolved = false;
    let bestReading = null;
    const finish = async () => {
      if (resolved) return;
      resolved = true;
      navigator.geolocation.clearWatch(watchId);

      if (!bestReading) {
        setLocMsg('Failed to get location. Please enable GPS and try again.');
        return;
      }

      setStandLat(String(bestReading.latitude));
      setStandLng(String(bestReading.longitude));
      setManualPin({ lat: bestReading.latitude, lng: bestReading.longitude });
      setStandMethod('gps');
      setHasLocalStandDraft(true);

      await saveStand({
        name: standName,
        lat: bestReading.latitude,
        lng: bestReading.longitude,
        radius: standRadius,
        setupMethod: 'gps',
        successMessage: `Stand location updated from admin GPS${bestReading.accuracy ? ` (accuracy ~${Math.round(bestReading.accuracy)}m)` : ''}.`,
      });
    };

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const reading = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };

        if (!bestReading || reading.accuracy < bestReading.accuracy) {
          bestReading = reading;
          setLocMsg(`GPS fix received. Best accuracy so far: ${Math.round(reading.accuracy)}m...`);
        }

        if (reading.accuracy <= 25) {
          finish();
        }
      },
      () => {
        if (!resolved) {
          resolved = true;
          navigator.geolocation.clearWatch(watchId);
          setLocMsg('Failed to get location. Please enable GPS and grant location access.');
        }
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );

    window.setTimeout(() => {
      finish();
    }, 12000);
  };

  const handleManualStandSave = async () => {
    if (!manualPin) {
      setLocMsg('Please pin the stand location on the map first.');
      return;
    }

    setStandLat(String(manualPin.lat));
    setStandLng(String(manualPin.lng));
    setStandMethod('map');
    setLocMsg('Saving stand location...');
    await saveStand({
      name: standName,
      lat: manualPin.lat,
      lng: manualPin.lng,
      radius: standRadius,
      setupMethod: 'map',
      successMessage: 'Stand details saved successfully.',
    });
  };

  const handleManualPinChange = (latlng) => {
    if (!latlng) {
      setHasLocalStandDraft(true);
      setManualPin(null);
      setStandLat('');
      setStandLng('');
      setLocMsg('Manual pin removed. Tap the map to place a new stand pin.');
      return;
    }

    setHasLocalStandDraft(true);
    setManualPin(latlng);
    setStandLat(String(latlng.lat));
    setStandLng(String(latlng.lng));
    setStandMethod('map');
    setLocMsg('Manual pin selected. Save to lock this stand location.');
  };

  const resetStandDraft = () => {
    setHasLocalStandDraft(true);
    setManualPin(null);
    setStandLat('');
    setStandLng('');
    setStandName('');
    setStandRadius('200');
    setStandMethod('map');
  };

  const handleClearStand = async () => {
    if (!data.stand && !manualPin) {
      resetStandDraft();
      setLocMsg('Stand location cleared successfully.');
      return;
    }

    resetStandDraft();

    if (!data.stand) {
      setLocMsg('Stand location cleared successfully.');
      return;
    }

    try {
      await clearStand();
      setHasLocalStandDraft(false);
      await refreshData();
      setLocMsg('Stand location cleared successfully.');
      setTimeout(() => setLocMsg(''), 4000);
    } catch (err) {
      setLocMsg(err.message || 'Failed to clear stand location.');
    }
  };

  const handleCompleteTrip = async (driverId) => {
    if (!window.confirm('Mark as completed and remove from queue?\n\nThis records "Completed (Removed by Admin)".')) return;
    try {
      await completeTripByAdmin(null, driverId);
      await refreshData();
    } catch (err) { alert(err.message); }
  };

  const handleRemove = async (driverId) => {
    if (!window.confirm('Remove without saving history?')) return;
    try {
      await removeFromQueue(null, driverId);
      await refreshData();
    } catch (err) { alert(err.message); }
  };

  const handleClearQueue = async () => {
    if (!window.confirm('Clear the entire queue? This will NOT save history for each driver.')) return;
    try {
      await clearQueue(null);
      await refreshData();
    } catch (err) { alert(err.message); }
  };

  const handleDeleteDriver = async (driverId) => {
    if (!window.confirm('PERMANENTLY delete this driver account?')) return;
    try {
      await deleteDriver(null, driverId);
      await refreshData();
    } catch (err) { alert(err.message); }
  };

  const handleApproveDriver = async (driverId) => {
    if (!window.confirm('Approve this driver?')) return;
    try {
      await approveDriver(driverId);
      await refreshData();
    } catch (err) { alert(err.message); }
  };

  const handleRejectDriver = async (driverId) => {
    if (!window.confirm('Reject this registration request?')) return;
    try {
      await rejectDriver(driverId);
      await refreshData();
    } catch (err) { alert(err.message); }
  };

  const pendingDrivers = (data.drivers || []).filter(d => d.status === 'Pending');
  const approvedDrivers = (data.drivers || []).filter(d => d.status === 'Approved' || !d.status);

  // History helpers
  const allHistory     = (data.queueHistory || []).slice().reverse();
  const todayStr       = new Date(now).toDateString();
  const todayHistory   = allHistory.filter(h => new Date(h.leaveTime).toDateString() === todayStr);
  const displayHistory = historyTab === 'today' ? todayHistory : allHistory;

  /* ─── Admin Login Screen ─────────────────────────────── */
  if (!isAuth) {
    return (
      <div className="screen" style={{ justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <div className="card" style={{ width: '100%', maxWidth: 400, textAlign: 'center' }}>
          <ShieldAlert size={48} color="var(--danger)" style={{ marginBottom: 16 }} />
          <h2 style={{ marginBottom: 20 }}>Admin Access</h2>
          <input
            className="input"
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Admin Username"
            style={{ marginBottom: 10 }}
            autoComplete="off"
          />
          <input
            className="input"
            type="password"
            value={pass}
            onChange={e => setPass(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            placeholder="Admin Password"
            style={{ marginBottom: 16 }}
            autoComplete="new-password"
          />
          <button className="btn btn-danger btn-hero" onClick={handleLogin}>Verify</button>
          <button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => navigate(ROUTES.LOGIN)}>
            Back to Driver Login
          </button>
        </div>
      </div>
    );
  }

  /* ─── Admin Dashboard ────────────────────────────────── */
  return (
    <div className="screen" style={{ padding: 20, background: '#F9FAFB', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>{t('adminDashboard')}</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className={`btn ${currentLang === 'en' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => changeLanguage('en')} style={{ padding: '4px 8px', fontSize: '0.8rem' }}>EN</button>
          <button className={`btn ${currentLang === 'ta' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => changeLanguage('ta')} style={{ padding: '4px 8px', fontSize: '0.8rem' }}>TA</button>
        </div>
        <button className="btn btn-ghost" onClick={() => { setIsAuth(false); setSession(null); }}>
          <ArrowLeft size={20} /> {t('logoutBtn')}
        </button>
      </div>

      {/* Stand Configuration */}
      <div className="card" style={{ borderLeft: '4px solid var(--primary)', marginBottom: 16 }}>
        <h3><MapPin size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Stand Configuration</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 12 }}>
          {data.stand
            ? `Current: ${data.stand?.lat?.toFixed(4)}, ${data.stand?.lng?.toFixed(4)} (Radius: ${data.stand?.radius}m)`
            : 'Stand location is not set yet. Admin must configure it once.'}
        </p>
        {data.stand && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 12 }}>
            Setup method: {data.stand.setupMethod === 'gps' ? 'Admin GPS' : 'Manual map pin'} • Status: {data.stand.isLocked ? 'Locked' : 'Open'}
          </p>
        )}
        {standLocked ? (
          <div style={{ padding: 12, borderRadius: 10, background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', marginBottom: 12, fontWeight: 600 }}>
            This stand location is locked. Only admin could set it, and it cannot be changed now.
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <button
              className={`btn ${standMethod === 'map' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: '8px 12px' }}
              onClick={() => setStandMethod('map')}
            >
              Manual Map Pin
            </button>
            <button
              className={`btn ${standMethod === 'gps' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: '8px 12px' }}
              onClick={() => setStandMethod('gps')}
            >
              Admin GPS
            </button>
          </div>
        )}
        <div style={{ display: 'grid', gap: 12, marginBottom: 12 }}>
          <input
            className="input"
            type="text"
            value={standName}
            onChange={e => {
              setHasLocalStandDraft(true);
              setStandName(e.target.value);
            }}
            placeholder="Stand name"
            disabled={standLocked}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
            <input
              className="input"
              value={standLat}
              placeholder="Latitude"
              readOnly
              disabled
            />
            <input
              className="input"
              value={standLng}
              placeholder="Longitude"
              readOnly
              disabled
            />
            <input
              className="input"
              type="number"
              min="1"
              value={standRadius}
              onChange={e => {
                setHasLocalStandDraft(true);
                setStandRadius(e.target.value);
              }}
              placeholder="Radius (m)"
              disabled={standLocked}
            />
          </div>
        </div>
        <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border)', marginBottom: 12 }}>
          <MapContainer center={mapCenter} zoom={15} style={{ height: 280, width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <ManualStandPin
              selectedPosition={manualPin}
              onSelect={handleManualPinChange}
              disabled={standLocked}
            />
          </MapContainer>
        </div>
        {!standLocked && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 12 }}>
            {standMethod === 'map'
              ? 'Tap the map to drop the stand pin. Tap the pin again or use Clear Pin to unpin it before saving.'
              : 'Use the admin device GPS to capture the stand and lock it automatically.'}
          </p>
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={setStandLocation} disabled={standLocked}>Use Admin GPS</button>
          <button className="btn btn-ghost" onClick={handleManualStandSave} disabled={standLocked}>Save Pinned Stand</button>
          <button
            className="btn btn-ghost"
            onClick={handleClearStand}
            disabled={!data.stand && !manualPin}
          >
            Clear Pin
          </button>
        </div>
        {locMsg && (
          <p style={{
            marginTop: 8,
            color: locMsg.toLowerCase().includes('failed') || locMsg.toLowerCase().includes('valid') || locMsg.toLowerCase().includes('cannot') ? 'var(--danger)' : 'var(--success)',
            fontWeight: 'bold'
          }}>
            {locMsg}
          </p>
        )}
      </div>

      {/* Current Queue */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3><Clock size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />{t('queueManagement')} ({data.queue.length})</h3>
          <button className="btn btn-danger" onClick={handleClearQueue} disabled={data.queue.length === 0} style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
            {t('emptyQueue')}
          </button>
        </div>

        {data.queue.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>{t('emptyQueue')}</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.queue.map((q, i) => {
              const d = data.drivers.find(dr => dr.id === q.driverId);
              if (!d) return null;
              const waitMins = Math.round((now - new Date(q.joinTime).getTime()) / 60000);
              return (
                <div
                  key={q.driverId}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 12px', borderRadius: 10,
                    background: i === 0 ? 'rgba(34,197,94,0.08)' : '#F3F4F6',
                    border: i === 0 ? '1px solid rgba(34,197,94,0.3)' : '1px solid transparent',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{
                        width: 26, height: 26, borderRadius: '50%',
                        background: i === 0 ? 'var(--success)' : 'var(--primary)',
                        color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.8rem', fontWeight: '700', flexShrink: 0,
                      }}>{i + 1}</span>
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{d.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {d.auto} &bull; Waiting {waitMins} min
                        </div>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      onClick={() => handleCompleteTrip(d.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        padding: '6px 10px', borderRadius: 8, border: 'none',
                        background: 'var(--success)', color: '#fff',
                        fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer',
                      }}
                    >
                      <CheckCircle size={14} /> {t('completedLegacy')}
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ color: 'var(--danger)', padding: '6px 8px' }}
                      onClick={() => handleRemove(d.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Queue History */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3><History size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />{t('queueHistory')}</h3>
          <div style={{ display: 'flex', gap: 6 }}>
            {['today', 'all'].map(tab => (
              <button
                key={tab}
                onClick={() => setHistoryTab(tab)}
                style={{
                  padding: '4px 12px', borderRadius: 20, border: '1px solid var(--border)',
                  background: historyTab === tab ? 'var(--primary)' : 'transparent',
                  color: historyTab === tab ? '#fff' : 'var(--text-muted)',
                  fontSize: '0.8rem', cursor: 'pointer', fontWeight: '600',
                }}
              >
                {tab === 'today' ? 'Today' : 'All Time'}
              </button>
            ))}
          </div>
        </div>

        {displayHistory.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>
            {historyTab === 'today' ? 'No completed trips today.' : 'No history recorded yet.'}
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {displayHistory.map((h, i) => {
              const d = data.drivers.find(dr => dr.id === h.driverId);
              const isAdminRemoved = h.status === 'Completed (Removed by Admin)';
              return (
                <div key={i} style={{ padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{formatShortDate(new Date(h.joinTime).getTime())}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {d ? d.name : 'Unknown'} {d?.auto ? `· ${d.auto}` : ''}
                      </div>
                    </div>
                    <span style={{
                      fontSize: '0.72rem',
                      background: isAdminRemoved ? '#F59E0B' : 'var(--success)',
                      color: '#fff', padding: '3px 8px', borderRadius: 12,
                      fontWeight: '600', whiteSpace: 'nowrap', marginLeft: 8, flexShrink: 0,
                    }}>{h.status}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.85rem', color: 'var(--text-muted)', paddingLeft: 2 }}>
                    <div><span style={{ display: 'inline-block', width: 48, fontWeight: '600', color: 'var(--text-main)' }}>Joined</span>: {formatTime(new Date(h.joinTime).getTime())}</div>
                    <div><span style={{ display: 'inline-block', width: 48, fontWeight: '600', color: 'var(--text-main)' }}>Left</span>: {formatTime(new Date(h.leaveTime).getTime())}</div>
                    <div style={{ marginTop: 4 }}>Waiting Time : <strong style={{ color: 'var(--text-main)' }}>{formatWait(new Date(h.leaveTime).getTime() - new Date(h.joinTime).getTime())}</strong></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pending Registrations */}
      {pendingDrivers.length > 0 && (
        <div className="card" style={{ marginBottom: 16, borderLeft: '4px solid #F59E0B' }}>
          <h3 style={{ marginBottom: 16 }}>
            <UserPlus size={20} style={{ verticalAlign: 'middle', marginRight: 8, color: '#F59E0B' }} />
            {t('pendingRequests')} ({pendingDrivers.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {pendingDrivers.map(d => (
              <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, border: '1px solid var(--border)', borderRadius: 8, background: '#FFFBEB' }}>
                <div>
                  <div style={{ fontWeight: 'bold' }}>{d.name}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{d.phone} | {d.auto}</div>
                  <div style={{ fontSize: '0.75rem', color: '#F59E0B', marginTop: 4, fontWeight: '600' }}>Waiting for Approval</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem', background: 'var(--success)', border: 'none', display: 'flex', alignItems: 'center' }} onClick={() => handleApproveDriver(d.id)}>
                    <CheckCircle size={14} style={{ marginRight: 4 }} /> {t('approve')}
                  </button>
                  <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center' }} onClick={() => handleRejectDriver(d.id)}>
                    <XCircle size={14} style={{ marginRight: 4 }} /> {t('reject')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Registered Drivers */}
      <div className="card">
        <h3 style={{ marginBottom: 16 }}>
          <Users size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          {t('regDrivers')} ({approvedDrivers.length})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {approvedDrivers.map(d => (
            <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, border: '1px solid var(--border)', borderRadius: 8 }}>
              <div>
                <div style={{ fontWeight: 'bold' }}>{d.name}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{d.phone} | {d.auto}</div>
              </div>
              <button className="btn btn-ghost" style={{ color: 'var(--danger)', padding: 8 }} onClick={() => handleDeleteDriver(d.id)}>
                {t('remove')}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
