/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useFirebase } from './FirebaseContext';

const T = {
  en: {
    // Auth & Navigation
    loginTab: 'Login',           regTab: 'Register',
    phoneLbl: 'Phone Number',    passLbl: 'Password',
    passPh:   'Enter password',  loginBtn: 'Login',
    adminLink: 'Admin Login →',  displayBtn: 'Queue Display Screen →',
    nameLbl:  'Full Name',       nameHint: 'Letters and spaces, min 3 characters',
    phoneHint: '10 digits starting with 6, 7, 8, or 9',
    autoLbl:  'Auto Number (TN Plate)', autoHint: 'Format: TN00 XX 0000',
    passMinPh: 'Min 6 characters',      passHint: 'At least 6 chars with 1 number',
    regBtn:   'Create Account',  navHome: 'Home',  navHistory: 'History',
    navProfile: 'Profile',       profileTitle: 'Profile',
    totalTrips: 'Total Trips',   languageLbl: 'Language',
    languageSection: 'LANGUAGE', logoutBtn: 'Logout', backBtn: 'Back',
    tagline: 'Smart Queue Management',
    forgotPasswordLink: 'Forgot Password?',
    confirmPasswordLbl: 'Confirm Password',
    registrationSubmitted: 'Registration Submitted',
    registrationPendingMsg: 'Your registration request has been sent to the administrator. Please wait until your account is approved before logging in.',
    backToLogin: 'Back to Login',
    passMismatch: 'Passwords do not match',
    dbNotLoaded: 'Database not loaded',

    // Dashboard & Queue Status
    myQueueStatus: 'MY QUEUE STATUS',
    position: 'POSITION',
    ahead: 'AHEAD',
    total: 'TOTAL',
    estWait: 'EST. WAIT',
    now: 'Now',
    mins: 'min',
    youAreNotNext: 'You are not next.',
    pleaseStayNear: 'You are next! Please stay near the stand.',
    notInQueue: 'You are not in the queue. Tap "Join Queue" to join the stand queue.',
    
    // First Driver
    currentFirstDriver: 'CURRENT FIRST DRIVER',
    takingNextPassenger: 'Taking Next Passenger',
    upNext: 'Up Next',
    noDriversInQueue: 'No drivers are currently in the queue.',
    
    // Live Queue
    driversInQueue: 'Drivers in Queue',
    noDriversRightNow: 'No drivers in the stand right now.',
    
    // Actions
    joinQueue: 'Join Queue',
    leaveQueue: 'Leave Queue',

    // History
    passengersServed: 'Passengers\nServed',
    todaysSessions: 'Today\'s\nSessions',
    currentPosition: 'Current\nPosition',
    queueHistory: 'Queue History',
    noHistoryYet: 'No history recorded yet.',
    joinToTrack: 'Join the queue to start tracking.',
    joined: 'Joined',
    left: 'Left',
    waited: 'Waited',
    completedLegacy: 'Completed',
    completedDriverLeft: 'Driver Left',
    completedRemovedAdmin: 'Removed by Admin',
    
    // Forgot Password
    resetPassTitle: 'Reset Password',
    resetPassDesc: 'Enter your registered phone number',
    verifyPhoneBtn: 'Verify Phone Number',
    enterOtpTitle: 'Enter Verification Code',
    enterOtpDesc: 'We sent a 6-digit code to',
    verifyCodeBtn: 'Verify Code',
    resendIn: 'Resend code in',
    resendCode: 'Resend Code',
    createPassTitle: 'Create New Password',
    resetPassBtn: 'Reset Password',
    passUpdatedSuccess: 'Password Updated!',
    passUpdatedDesc: 'You can now log in with your new password.',

    // Admin
    adminDashboard: 'Admin Dashboard',
    standStatus: 'Stand Status',
    regDrivers: 'Registered Drivers',
    pendingRequests: 'Registration Requests',
    queueManagement: 'Queue Management',
    emptyQueue: 'Empty Queue',
    noRegDrivers: 'No registered drivers.',
    noPendingRequests: 'No pending registration requests.',
    approve: 'Approve',
    reject: 'Reject',
    remove: 'Remove',
    password: 'Password',
    vehicleNo: 'Vehicle No.',
    status: 'Status',
    actions: 'Actions',

    // Display
    liveQueueStatus: 'Live Queue Status',
    nextAvailableAuto: 'Next Available Auto',
  },
  ta: {
    // Auth & Navigation
    loginTab: 'உள்நுழைவு',      regTab: 'பதிவு செய்',
    phoneLbl: 'தொலைபேசி எண்',   passLbl: 'கடவுச்சொல்',
    passPh:   'கடவுச்சொல்லை உள்ளிடுக', loginBtn: 'உள்நுழை',
    adminLink: 'நிர்வாகி உள்நுழைவு →', displayBtn: 'வரிசை காட்சி திரை →',
    nameLbl:  'முழு பெயர்',     nameHint: 'எழுத்துக்கள் மற்றும் இடைவெளிகள், குறைந்தது 3',
    phoneHint: '6, 7, 8 அல்லது 9 இல் தொடங்கும் 10 எண்கள்',
    autoLbl:  'ஆட்டோ எண்',     autoHint: 'வடிவம்: TN00 XX 0000',
    passMinPh: 'குறைந்தது 6 எழுத்துக்கள்', passHint: '1 எண்ணுடன் குறைந்தது 6 எழுத்துக்கள்',
    regBtn:   'கணக்கை உருவாக்கு', navHome: 'முகப்பு', navHistory: 'வரலாறு',
    navProfile: 'சுயவிவரம்',    profileTitle: 'சுயவிவரம்',
    totalTrips: 'மொத்த பயணங்கள்', languageLbl: 'மொழி',
    languageSection: 'மொழி',    logoutBtn: 'வெளியேறு', backBtn: 'பின்செல்க',
    tagline: 'ஸ்மார்ட் வரிசை மேலாண்மை',
    forgotPasswordLink: 'கடவுச்சொல்லை மறந்துவிட்டீர்களா?',
    confirmPasswordLbl: 'கடவுச்சொல்லை உறுதிப்படுத்துக',
    registrationSubmitted: 'பதிவு சமர்ப்பிக்கப்பட்டது',
    registrationPendingMsg: 'உங்கள் பதிவு கோரிக்கை நிர்வாகிக்கு அனுப்பப்பட்டுள்ளது. உங்கள் கணக்கு அங்கீகரிக்கப்படும் வரை காத்திருக்கவும்.',
    backToLogin: 'உள்நுழைவுக்குத் திரும்பு',
    passMismatch: 'கடவுச்சொற்கள் பொருந்தவில்லை',
    dbNotLoaded: 'தரவுத்தளம் ஏற்றப்படவில்லை',

    // Dashboard & Queue Status
    myQueueStatus: 'என் வரிசை நிலை',
    position: 'இடம்',
    ahead: 'முன்னே',
    total: 'மொத்தம்',
    estWait: 'காத்திருப்பு',
    now: 'இப்போது',
    mins: 'நிமி',
    youAreNotNext: 'நீங்கள் அடுத்தவர் இல்லை.',
    pleaseStayNear: 'நீங்கள்தான் அடுத்தவர்! தயவுசெய்து அருகில் இருங்கள்.',
    notInQueue: 'நீங்கள் வரிசையில் இல்லை. வரிசையில் சேர "வரிசையில் சேர்" என்பதை அழுத்தவும்.',
    
    // First Driver
    currentFirstDriver: 'தற்போதைய முதல் ஓட்டுநர்',
    takingNextPassenger: 'அடுத்த பயணிக்காக',
    upNext: 'அடுத்ததாக',
    noDriversInQueue: 'தற்போது வரிசையில் ஓட்டுநர்கள் இல்லை.',
    
    // Live Queue
    driversInQueue: 'வரிசையில் உள்ள ஓட்டுநர்கள்',
    noDriversRightNow: 'தற்போது வரிசையில் யாரும் இல்லை.',
    
    // Actions
    joinQueue: 'வரிசையில் சேர்',
    leaveQueue: 'வரிசையிலிருந்து வெளியேறு',

    // History
    passengersServed: 'பயணிகள்\nபயணம்',
    todaysSessions: 'இன்றைய\nபயணங்கள்',
    currentPosition: 'தற்போதைய\nஇடம்',
    queueHistory: 'வரிசை வரலாறு',
    noHistoryYet: 'வரலாறு எதுவும் இல்லை.',
    joinToTrack: 'கண்காணிக்க வரிசையில் சேரவும்.',
    joined: 'சேர்ந்த நேரம்',
    left: 'வெளியேறிய நேரம்',
    waited: 'காத்திருந்த நேரம்',
    completedLegacy: 'முடிந்தது',
    completedDriverLeft: 'ஓட்டுநர் வெளியேறினார்',
    completedRemovedAdmin: 'நிர்வாகியால் நீக்கப்பட்டது',
    
    // Forgot Password
    resetPassTitle: 'கடவுச்சொல்லை மீட்டமை',
    resetPassDesc: 'உங்கள் பதிவு செய்யப்பட்ட தொலைபேசி எண்ணை உள்ளிடவும்',
    verifyPhoneBtn: 'தொலைபேசி எண்ணை சரிபார்',
    enterOtpTitle: 'சரிபார்ப்புக் குறியீட்டை உள்ளிடவும்',
    enterOtpDesc: 'நாங்கள் 6 இலக்க குறியீட்டை அனுப்பியுள்ளோம்',
    verifyCodeBtn: 'குறியீட்டை சரிபார்',
    resendIn: 'குறியீட்டை மீண்டும் அனுப்ப',
    resendCode: 'குறியீட்டை மீண்டும் அனுப்பு',
    createPassTitle: 'புதிய கடவுச்சொல்லை உருவாக்கு',
    resetPassBtn: 'கடவுச்சொல்லை மாற்று',
    passUpdatedSuccess: 'கடவுச்சொல் புதுப்பிக்கப்பட்டது!',
    passUpdatedDesc: 'இப்போது உங்கள் புதிய கடவுச்சொல்லுடன் உள்நுழையலாம்.',

    // Admin
    adminDashboard: 'நிர்வாகி டேஷ்போர்டு',
    standStatus: 'நிலைய நிலை',
    regDrivers: 'பதிவுசெய்யப்பட்ட ஓட்டுநர்கள்',
    pendingRequests: 'பதிவு கோரிக்கைகள்',
    queueManagement: 'வரிசை மேலாண்மை',
    emptyQueue: 'வரிசையை காலி செய்',
    noRegDrivers: 'பதிவு செய்யப்பட்ட ஓட்டுநர்கள் இல்லை.',
    noPendingRequests: 'நிலுவையில் உள்ள பதிவு கோரிக்கைகள் இல்லை.',
    approve: 'ஏற்றுக்கொள்',
    reject: 'நிராகரி',
    remove: 'நீக்கு',
    password: 'கடவுச்சொல்',
    vehicleNo: 'வாகன எண்',
    status: 'நிலை',
    actions: 'செயல்கள்',

    // Display
    liveQueueStatus: 'நேரடி வரிசை நிலை',
    nextAvailableAuto: 'அடுத்த ஆட்டோ',
  },
};

const I18nContext = createContext();

export function I18nProvider({ children }) {
  const { session, data } = useFirebase();
  
  // 1. Initialize from localStorage
  const [currentLang, setCurrentLang] = useState(() => {
    return localStorage.getItem('proauto_lang') || 'en';
  });

  // 2. Sync if driver logs in and has a different language in DB, but only on initial mount/login
  useEffect(() => {
    if (session && session.role !== 'admin' && data) {
      const driver = data.drivers.find(d => d.id === session.id);
      if (driver && driver.lang && driver.lang !== currentLang) {
        // If DB has a different language, we might want to respect it upon login
        // But to avoid overwriting a fresh local change, we should be careful.
        // For a global system, we just set the local storage and state when they log in.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCurrentLang(driver.lang);
        localStorage.setItem('proauto_lang', driver.lang);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.id, data === null]); // only run when session ID changes or data first loads

  // 3. Global change function
  const changeLanguage = useCallback((lang) => {
    setCurrentLang(lang);
    localStorage.setItem('proauto_lang', lang);
  }, []);

  const t = (key) => T[currentLang]?.[key] || T['en'][key] || key;

  return (
    <I18nContext.Provider value={{ t, currentLang, changeLanguage }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useTranslation = () => useContext(I18nContext);
