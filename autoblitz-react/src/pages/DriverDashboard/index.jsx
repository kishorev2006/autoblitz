import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, LogOut } from 'lucide-react';

import { useFirebase } from '../../context/FirebaseContext';
import { useTranslation } from '../../context/I18nContext';
import { useAuth } from '../../hooks/useAuth';
import { useQueue } from '../../hooks/useQueue';
import { useDriver } from '../../hooks/useDriver';

import DashboardHeader    from '../../components/layout/DashboardHeader';
import BottomNavigation   from '../../components/layout/BottomNavigation';
import MyQueueStatus      from '../../components/dashboard/MyQueueStatus';
import CurrentFirstDriver from '../../components/dashboard/CurrentFirstDriver';
import LiveQueueList      from '../../components/dashboard/LiveQueueList';
import ProfileCard        from '../../components/profile/ProfileCard';
import HistoryCard        from '../../components/queue/HistoryCard';
import DriverMap          from '../../components/dashboard/DriverMap';
import Alert              from '../../components/common/Alert';
import { ROUTES }         from '../../constants';
import { isCompletedStatus } from '../../utils/formatters';

export default function DriverDashboardPage() {
  const [tab, setTab] = useState('home');
  const { t } = useTranslation();
  const { session, setSession } = useFirebase();
  const { logout } = useAuth();
  const { driver, updateProfile, updateLanguage } = useDriver();
  const navigate = useNavigate();

  // Guard: redirect if no session or driver
  useEffect(() => {
    if (!session || !driver) {
      setSession(null);
      navigate(ROUTES.LOGIN);
    }
  }, [session, driver, navigate, setSession]);

  const { data } = useFirebase();
  const {
    queue, queuePos, inQueue, driversAhead, estWaitMins,
    joinQueue, leaveQueue, joinError, clearJoinError,
    queueWarning, queueWarningTime, autoRemoved, clearAutoRemoved,
  } = useQueue(driver?.id);

  // Derived data for the history tab
  const driverHistory = useMemo(() => {
    if (!data || !driver) return [];
    return (data.queueHistory || []).filter(h => h.driverId === driver.id);
  }, [data, driver]);

  const todayStr = new Date().toDateString();
  const todayHistory = useMemo(
    () => driverHistory.filter(h => new Date(h.leaveTime).toDateString() === todayStr),
    [driverHistory, todayStr]
  );

  const passengersServed    = todayHistory.filter(h => isCompletedStatus(h.status)).length;
  const todaySessionsCount  = todayHistory.length + (inQueue ? 1 : 0);

  // First/second driver for the Current First Driver card
  const firstDriver  = useMemo(() => {
    const entry = queue[0];
    return entry && data ? data.drivers.find(d => d.id === entry.driverId) ?? null : null;
  }, [queue, data]);

  const secondDriver = useMemo(() => {
    const entry = queue[1];
    return entry && data ? data.drivers.find(d => d.id === entry.driverId) ?? null : null;
  }, [queue, data]);

  if (!driver || !data) return null;

  return (
    <div className="db-screen">
      <DashboardHeader driver={driver} inQueue={inQueue} onLogout={logout} />

      <div className="db-content">

        {/* ════ HOME TAB ════ */}
        {tab === 'home' && (
          <div className="db-tab-content">
            {joinError && (
              <Alert
                variant="warning"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 4,
                }}
              >
                <span>{joinError}</span>
                <button
                  onClick={clearJoinError}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    padding: 0,
                  }}
                >
                  Close
                </button>
              </Alert>
            )}
            
            {autoRemoved && (
              <Alert
                variant="error"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 4,
                }}
              >
                <span>You have been automatically removed from the queue because you left the stand area.</span>
                <button
                  onClick={clearAutoRemoved}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    padding: 0,
                  }}
                >
                  Close
                </button>
              </Alert>
            )}

            {queueWarning && (
              <Alert variant="warning" style={{ marginBottom: 4 }}>
                <strong>Warning:</strong> You have moved outside the stand area. If you remain more than 1 km away, you will be automatically removed from the queue in <strong>{queueWarningTime}s</strong>.
              </Alert>
            )}

            <MyQueueStatus
              inQueue={inQueue}
              queuePos={queuePos}
              totalInQueue={queue.length}
              driversAhead={driversAhead}
              estWaitMins={estWaitMins}
            />

            <CurrentFirstDriver
              firstDriver={firstDriver}
              secondDriver={secondDriver}
              currentDriverId={driver.id}
            />

            <LiveQueueList
              queue={queue}
              drivers={data.drivers}
              currentDriverId={driver.id}
            />

            {/* Join / Leave action */}
            {inQueue ? (
              <button className="db-action-btn leave" onClick={leaveQueue}>
                🔴 {t('leaveQueue')}
              </button>
            ) : (
              <button className="db-action-btn join" onClick={joinQueue}>
                🟢 {t('joinQueue')}
              </button>
            )}
          </div>
        )}

        {/* ════ MAP TAB ════ */}
        {tab === 'map' && (
          <div className="db-tab-content" style={{ padding: '10px' }}>
            <DriverMap standData={data.stand} />
          </div>
        )}

        {/* ════ HISTORY TAB ════ */}
        {tab === 'history' && (
          <div className="db-tab-content">
            <div className="db-activity-strip">
              <div className="db-activity-item">
                <div className="db-activity-value">{passengersServed}</div>
                <div className="db-activity-label" style={{ whiteSpace: 'pre-line' }}>{t('passengersServed')}</div>
              </div>
              <div className="db-activity-divider" />
              <div className="db-activity-item">
                <div className="db-activity-value">{todaySessionsCount}</div>
                <div className="db-activity-label" style={{ whiteSpace: 'pre-line' }}>{t('todaysSessions')}</div>
              </div>
              <div className="db-activity-divider" />
              <div className="db-activity-item">
                <div className="db-activity-value">{inQueue ? `#${queuePos + 1}` : '—'}</div>
                <div className="db-activity-label" style={{ whiteSpace: 'pre-line' }}>{t('currentPosition')}</div>
              </div>
            </div>

            <div className="db-section-title">{t('queueHistory')}</div>

            {driverHistory.length === 0 ? (
              <div className="db-history-empty">
                <ClipboardList size={40} style={{ opacity: 0.3, marginBottom: 10 }} />
                <div>{t('noHistoryYet')}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>{t('joinToTrack')}</div>
              </div>
            ) : (
              <div className="db-history-list">
                {driverHistory.slice().reverse().map((h, i) => (
                  <HistoryCard key={i} entry={h} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ════ PROFILE TAB ════ */}
        {tab === 'profile' && (
          <div className="db-tab-content">
            <ProfileCard
              driver={driver}
              onSaveProfile={updateProfile}
              onSetLanguage={updateLanguage}
            />
            <button className="db-action-btn leave" onClick={logout}>
              <LogOut size={18} style={{ marginRight: 8 }} /> {t('logoutBtn')}
            </button>
          </div>
        )}
      </div>

      <BottomNavigation activeTab={tab} onTabChange={setTab} />
    </div>
  );
}
