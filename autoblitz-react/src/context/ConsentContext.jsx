import React, { createContext, useContext, useState, useCallback } from 'react';
import CookieConsentBanner from '../components/consent/CookieConsentBanner';
import LocationConsentModal from '../components/consent/LocationConsentModal';

const ConsentContext = createContext();

export function useConsent() {
  return useContext(ConsentContext);
}

export function ConsentProvider({ children }) {
  const [hasCookieConsent, setHasCookieConsent] = useState(() => localStorage.getItem('cookieConsent') === 'true');
  const [hasLocationConsent, setHasLocationConsent] = useState(() => localStorage.getItem('locationConsent') === 'true');

  const [locationConsentResolver, setLocationConsentResolver] = useState(null);

  const acceptCookieConsent = useCallback(() => {
    localStorage.setItem('cookieConsent', 'true');
    setHasCookieConsent(true);
  }, []);

  const requestLocationConsent = useCallback(() => {
    if (localStorage.getItem('locationConsent') === 'true') {
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      setLocationConsentResolver(() => resolve);
    });
  }, []);

  const handleLocationConsentResult = useCallback((accepted) => {
    if (accepted) {
      localStorage.setItem('locationConsent', 'true');
      setHasLocationConsent(true);
    }
    if (locationConsentResolver) {
      locationConsentResolver(accepted);
      setLocationConsentResolver(null);
    }
  }, [locationConsentResolver]);

  return (
    <ConsentContext.Provider value={{
      hasCookieConsent,
      hasLocationConsent,
      acceptCookieConsent,
      requestLocationConsent
    }}>
      {children}
      {!hasCookieConsent && <CookieConsentBanner onAccept={acceptCookieConsent} />}
      {locationConsentResolver && <LocationConsentModal onResult={handleLocationConsentResult} />}
    </ConsentContext.Provider>
  );
}
