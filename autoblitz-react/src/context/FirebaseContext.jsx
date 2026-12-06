import { createContext, useContext, useEffect, useState } from 'react';
import { fetchDrivers, fetchMe } from '../services/driverService';
import { fetchQueue, fetchStand, fetchQueueHistory } from '../services/queueService';

const FirebaseContext = createContext();

export function FirebaseProvider({ children }) {
  const [data, setData] = useState(null);
  const [session, setSession] = useState(
    JSON.parse(localStorage.getItem('proauto_session') || 'null')
  );

  // Persist session to localStorage
  useEffect(() => {
    localStorage.setItem('proauto_session', JSON.stringify(session));
  }, [session]);

  const loadData = async () => {
    try {
      const standData = await fetchStand();
      
      let driversData = [];
      let historyData = [];

      // Only fetch drivers and full history if we are admin
      if (session && session.role === 'admin') {
        const rawDrivers = await fetchDrivers();
        driversData = rawDrivers.map(d => ({ ...d, id: d._id }));
        const rawHistory = await fetchQueueHistory();
        historyData = rawHistory.map(h => ({ ...h, id: h._id, driverId: h.driverId?._id || h.driverId }));
      } else if (session && session.role === 'driver') {
        const rawHistory = await fetchQueueHistory();
        historyData = rawHistory.map(h => ({ ...h, id: h._id, driverId: h.driverId?._id || h.driverId }));
      }

      const rawQueue = await fetchQueue();
      const queueData = rawQueue.map(q => ({
        ...q,
        id: q._id,
        driverId: q.driverId?._id || q.driverId,
      }));

      if (session && session.role === 'driver') {
         // Populate drivers in queue
         const queueDrivers = rawQueue.filter(q => q.driverId).map(q => ({
            ...q.driverId,
            id: q.driverId._id
         }));
         
         // Fetch the currently logged-in driver's details
         const me = await fetchMe();
         if (me) {
           const myDriver = { ...me, id: me._id };
           // Merge me into queueDrivers if not already there
           const exist = queueDrivers.find(d => d.id === myDriver.id);
           if (!exist) queueDrivers.push(myDriver);
         }
         driversData = queueDrivers;
      }

      setData({
        drivers: driversData,
        queue: queueData,
        stand: standData,
        queueHistory: historyData,
        trips: [],
        activeTrips: {}
      });
    } catch (err) {
      console.error('Failed to sync data with backend:', err);
      if (err.message === 'No token, authorization denied' || err.message === 'Token is not valid' || err.message.includes('401')) {
        setSession(null);
        localStorage.removeItem('proauto_session');
      }
      
      // Initialize empty data so the app can render the login screen
      setData({
        drivers: [],
        queue: [],
        stand: null,
        queueHistory: [],
        trips: [],
        activeTrips: {}
      });
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, [session]);

  const saveDB = async () => {
    await loadData();
  };

  return (
    <FirebaseContext.Provider value={{ data, session, setSession, saveDB, refreshData: loadData }}>
      {data ? children : <div style={{ padding: 20 }}>Loading backend...</div>}
    </FirebaseContext.Provider>
  );
}

export const useFirebase = () => useContext(FirebaseContext);
