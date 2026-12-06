import { useMemo, useCallback } from 'react';
import { useFirebase } from '../context/FirebaseContext';
import { updateProfile, updateLanguage } from '../services/driverService';
import { useTranslation } from '../context/I18nContext';

export function useDriver() {
  const { session, data, refreshData } = useFirebase();
  const { changeLanguage } = useTranslation();

  const driver = useMemo(
    () => {
      if (!session || session.role !== 'driver') return null;
      const fromData = data ? data.drivers?.find(d => d.id === session.id) : null;
      return fromData || session; // Fallback to session to prevent premature logout
    },
    [session, data]
  );

  const handleUpdateProfile = useCallback(
    async ({ name, auto }) => {
      if (!data || !session) return;
      try {
        await updateProfile(null, session.id, { name, auto });
        await refreshData();
      } catch (err) {
        alert(err.message || 'Failed to update profile');
      }
    },
    [data, session, refreshData]
  );

  const handleUpdateLanguage = useCallback(
    async (lang) => {
      changeLanguage(lang); // Instantly update global UI
      if (!data || !session) return;
      try {
        await updateLanguage(null, session.id, lang);
        await refreshData();
      } catch (err) {
        alert(err.message || 'Failed to update language');
      }
    },
    [data, session, refreshData, changeLanguage]
  );

  return { driver, updateProfile: handleUpdateProfile, updateLanguage: handleUpdateLanguage };
}
