import { useMemo, useCallback, useState, useEffect } from 'react';
import { useFirebase } from '../context/FirebaseContext';
import { useConsent } from '../context/ConsentContext';
import { joinQueue, leaveQueue, pingQueueLocation } from '../services/queueService';
import { EST_WAIT_MINS_PER_DRIVER } from '../constants';

async function getCurrentDriverPosition(requestLocationConsent) {
  const hasConsent = await requestLocationConsent();
  if (!hasConsent) {
    throw new Error('Location access is required to join the queue.');
  }

  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location access is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      }),
      () => reject(new Error('Please enable location access and try joining the queue again.')),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );
  });
}

export function useQueue(driverId) {
  const { data, refreshData } = useFirebase();
  const { requestLocationConsent } = useConsent();
  const [loading, setLoading] = useState(false);
  const [joinError, setJoinError] = useState('');

  const [queueWarning, setQueueWarning] = useState(false);
  const [queueWarningTime, setQueueWarningTime] = useState(120);
  const [autoRemoved, setAutoRemoved] = useState(false);

  const queue = useMemo(() => data?.queue ?? [], [data?.queue]);

  const queuePos = useMemo(
    () => queue.findIndex(q => q.driverId === driverId),
    [queue, driverId]
  );

  const inQueue      = queuePos !== -1;
  const driversAhead = inQueue ? queuePos : 0;
  const estWaitMins  = driversAhead * EST_WAIT_MINS_PER_DRIVER;

  // Background ping interval
  useEffect(() => {
    if (!inQueue) {
      setQueueWarning(false);
      return;
    }

    let intervalId;

    const ping = async () => {
      try {
        const hasConsent = await requestLocationConsent();
        if (!hasConsent) return; // Wait for consent or ignore if denied

        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            try {
              const res = await pingQueueLocation(pos.coords.latitude, pos.coords.longitude);
              if (res.status === 'warning') {
                setQueueWarning(true);
                setQueueWarningTime(res.timeRemaining);
              } else if (res.status === 'removed') {
                setQueueWarning(false);
                setAutoRemoved(true);
                refreshData(); // Refresh queue data immediately
              } else {
                setQueueWarning(false);
              }
            } catch (err) {
              console.error('Failed to ping queue location', err);
            }
          },
          (err) => console.error('Failed to get location for ping', err),
          { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
        );
      } catch (err) {
        console.error('Error during ping request', err);
      }
    };

    // Ping immediately upon joining or remounting while in queue, then every 30s
    ping();
    intervalId = setInterval(ping, 30000);

    return () => clearInterval(intervalId);
  }, [inQueue, requestLocationConsent, refreshData]);

  const handleJoin = useCallback(async () => {
    setLoading(true);
    setJoinError('');
    setAutoRemoved(false);
    try {
      const location = await getCurrentDriverPosition(requestLocationConsent);
      await joinQueue(location, driverId);
      await refreshData();
    } catch (err) {
      setJoinError(err.message || 'Failed to join queue.');
    } finally {
      setLoading(false);
    }
  }, [driverId, refreshData, requestLocationConsent]);

  const handleLeave = useCallback(async () => {
    setLoading(true);
    try {
      await leaveQueue(null, driverId);
      await refreshData();
    } catch (err) {
      alert(err.message || 'Failed to leave queue.');
    } finally {
      setLoading(false);
    }
  }, [driverId, refreshData]);

  return {
    queue,
    queuePos,
    inQueue,
    driversAhead,
    estWaitMins,
    joinQueue:  handleJoin,
    leaveQueue: handleLeave,
    joinError,
    clearJoinError: () => setJoinError(''),
    loading,
    queueWarning,
    queueWarningTime,
    autoRemoved,
    clearAutoRemoved: () => setAutoRemoved(false)
  };
}
