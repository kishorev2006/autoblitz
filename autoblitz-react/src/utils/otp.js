import { db } from '../services/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

/** Generate a cryptographically random 6-digit OTP */
export function generateOTP() {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return String(array[0] % 1000000).padStart(6, '0');
}

/** Store OTP in Firestore under otpRequests/{phone} */
export async function storeOTP(phone, otp) {
  await setDoc(doc(db, 'otpRequests', phone), {
    otp,
    expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    used: false,
    attempts: 0,
  });
}

/**
 * Verify entered OTP.
 * Returns: { ok: true } or { ok: false, reason: string }
 */
export async function verifyOTP(phone, enteredOtp) {
  const snap = await getDoc(doc(db, 'otpRequests', phone));
  if (!snap.exists()) return { ok: false, reason: 'No OTP request found. Please request a new OTP.' };

  const { otp, expiresAt, used, attempts } = snap.data();

  if (used)            return { ok: false, reason: 'This OTP has already been used. Please request a new one.' };
  if (Date.now() > expiresAt) return { ok: false, reason: 'OTP has expired. Please request a new one.' };
  if (attempts >= 5)   return { ok: false, reason: 'Too many invalid attempts. Please request a new OTP.' };

  if (enteredOtp !== otp) {
    // Increment attempt counter
    await setDoc(doc(db, 'otpRequests', phone), { otp, expiresAt, used, attempts: attempts + 1 });
    return { ok: false, reason: 'Invalid OTP. Please try again.' };
  }

  // Mark as used
  await setDoc(doc(db, 'otpRequests', phone), { otp, expiresAt, used: true, attempts });
  return { ok: true };
}
