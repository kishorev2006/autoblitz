// ─── Route paths ─────────────────────────────────────────────────────────────
export const ROUTES = {
  LOGIN:            '/',
  DASHBOARD:        '/dashboard',
  ADMIN:            '/admin',
  DISPLAY:          '/display',
  FORGOT_PASSWORD:  '/forgot-password',
  PRIVACY_POLICY:   '/privacy-policy',
  TERMS_CONDITIONS: '/terms-conditions',
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const ADMIN_PASSWORD = 'admin123';

// ─── Queue ────────────────────────────────────────────────────────────────────
export const EST_WAIT_MINS_PER_DRIVER = 8;

// ─── OTP ─────────────────────────────────────────────────────────────────────
export const OTP_LENGTH          = 6;
export const OTP_EXPIRY_MS       = 5 * 60 * 1000; // 5 minutes
export const OTP_RESEND_COOLDOWN = 60;             // seconds
export const OTP_MAX_RESENDS     = 3;
export const OTP_MAX_ATTEMPTS    = 5;

// ─── History statuses ─────────────────────────────────────────────────────────
export const STATUS = {
  DRIVER_LEFT:        'Completed (Driver Left)',
  REMOVED_BY_ADMIN:   'Completed (Removed by Admin)',
  COMPLETED_LEGACY:   'Completed',
  AUTO_REMOVED:       'Auto Removed (Left Stand Area)',
};
