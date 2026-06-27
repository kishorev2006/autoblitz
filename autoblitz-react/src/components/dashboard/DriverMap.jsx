import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useConsent } from '../../context/ConsentContext';

// Fix for default marker icons in React Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const liveLocationIcon = L.divIcon({
  className: 'live-location-marker',
  html: `
    <div style="position: relative; width: 22px; height: 22px;">
      <span style="position:absolute; inset:-9px; border-radius:999px; background:rgba(16,185,129,0.22); animation: livePulse 1.8s ease-out infinite;"></span>
      <span style="position:absolute; inset:0; border-radius:999px; background:linear-gradient(135deg,#34D399,#059669); border:3px solid #ffffff; box-shadow:0 4px 14px rgba(5,150,105,0.35);"></span>
    </div>
  `,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const animatedStandIcon = L.divIcon({
  className: 'stand-location-marker',
  html: `
    <div style="position: relative; width: 26px; height: 32px; display:flex; align-items:flex-start; justify-content:center;">
      <span style="position:absolute; bottom:-2px; width:14px; height:14px; border-radius:999px; background:rgba(239,68,68,0.24); animation: standGlow 2.2s ease-in-out infinite;"></span>
      <span style="font-size:28px; line-height:1; filter:drop-shadow(0 6px 10px rgba(239,68,68,0.28)); animation: standBob 1.8s ease-in-out infinite;">📍</span>
    </div>
  `,
  iconSize: [26, 32],
  iconAnchor: [13, 30],
  popupAnchor: [0, -28],
});

// Component to dynamically update map center
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export default function DriverMap({ standData }) {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const { requestLocationConsent } = useConsent();

  useEffect(() => {
    let watchId;
    let isMounted = true;

    const startWatching = async () => {
      if (!navigator.geolocation) {
        if (isMounted) setError('Geolocation is not supported by your browser');
        return;
      }

      const hasConsent = await requestLocationConsent();
      if (!hasConsent) {
        if (isMounted) setError('Location access denied. Enable it to view your live location.');
        return;
      }

      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          if (isMounted) setPosition([pos.coords.latitude, pos.coords.longitude]);
        },
        (err) => {
          if (!position && isMounted) {
            setError('Waiting for GPS signal... Please ensure location is enabled.');
          }
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
      );
    };

    startWatching();

    return () => {
      isMounted = false;
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [position, requestLocationConsent]);

  const defaultCenter = [11.0168, 76.9558]; // Coimbatore
  const center = position || (standData && standData.lat ? [standData.lat, standData.lng] : defaultCenter);
  const standPosition = standData && standData.lat && standData.lng
    ? [standData.lat, standData.lng]
    : null;

  return (
    <div style={{ height: 'calc(100vh - 140px)', width: '100%', position: 'relative' }}>
      <style>{`
        @keyframes livePulse {
          0% { transform: scale(0.65); opacity: 0.95; }
          70% { transform: scale(1.9); opacity: 0; }
          100% { transform: scale(1.9); opacity: 0; }
        }

        @keyframes standBob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }

        @keyframes standGlow {
          0%, 100% { transform: scale(0.95); opacity: 0.45; }
          50% { transform: scale(1.35); opacity: 0.12; }
        }
      `}</style>
      {error && !position && (
        <div style={{ position: 'absolute', top: 10, left: '10%', right: '10%', background: 'var(--card-bg)', color: 'var(--text)', border: '1px solid var(--danger)', padding: '10px', borderRadius: '8px', zIndex: 1000, textAlign: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          {error}
        </div>
      )}
      <div style={{
        position: 'absolute',
        top: 14,
        left: 14,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        background: 'rgba(255,255,255,0.96)',
        border: '1px solid #E5E7EB',
        borderRadius: '12px',
        padding: '10px 12px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        fontSize: '0.85rem',
        fontWeight: 600,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span aria-hidden="true">🟢</span>
          <span>Your live location</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span aria-hidden="true">📍</span>
          <span>Admin stand location</span>
        </div>
      </div>
      <MapContainer center={center} zoom={15} style={{ height: '100%', width: '100%', zIndex: 0, borderRadius: '8px' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {position && (
          <>
            <Circle
              center={position}
              radius={22}
              pathOptions={{ color: '#10B981', fillColor: '#34D399', fillOpacity: 0.18, weight: 1.5 }}
            />
            <Marker position={position} icon={liveLocationIcon}>
              <Popup>🟢 Your live location</Popup>
            </Marker>
          </>
        )}
        {standPosition && (
          <>
            <Circle
              center={standPosition}
              radius={Math.max(Number(standData?.radius) || 0, 20)}
              pathOptions={{ color: '#EF4444', fillColor: '#F87171', fillOpacity: 0.08, weight: 2, dashArray: '6 8' }}
            />
            <Marker position={standPosition} icon={animatedStandIcon}>
              <Popup>📍 Admin stand location</Popup>
            </Marker>
          </>
        )}
        {position && <MapUpdater center={position} />}
      </MapContainer>
    </div>
  );
}
