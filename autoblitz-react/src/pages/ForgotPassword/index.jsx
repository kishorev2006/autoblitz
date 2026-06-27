import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFirebase } from '../../context/FirebaseContext';
import { useTranslation } from '../../context/I18nContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { hashPassword } from '../../utils/crypto';
import { generateOTP, storeOTP, verifyOTP } from '../../utils/otp';
import { ArrowLeft, Phone, ShieldCheck, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { ROUTES, OTP_LENGTH, OTP_RESEND_COOLDOWN, OTP_MAX_RESENDS } from '../../constants';

// ─── Password strength checker ───────────────────────────────────────────────
function getStrength(password) {
  const checks = {
    length:    password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number:    /[0-9]/.test(password),
  };
  const score  = Object.values(checks).filter(Boolean).length;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', '#EF4444', '#F59E0B', '#3B82F6', '#10B981'];
  return { checks, score, label: labels[score], color: colors[score] };
}

// ─── Step 1: Phone Lookup ────────────────────────────────────────────────────
function StepPhone({ onVerified }) {
  const { data } = useFirebase();
  const [phone,   setPhone]   = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const handleSubmit = async () => {
    setError('');
    if (phone.length !== 10 || !/^\d{10}$/.test(phone))
      return setError('Please enter a valid 10-digit mobile number.');
    if (!data) return setError('Database not ready. Please try again.');

    setLoading(true);
    const driver = data.drivers.find(d => d.phone === phone);
    if (!driver) { setLoading(false); return setError('No account found with this mobile number.'); }

    const otp = generateOTP();
    await storeOTP(phone, otp);
    setLoading(false);
    onVerified({ phone, driverId: driver.id, driverName: driver.name, demoOtp: otp });
  };

  return (
    <div className="fp-step">
      <div className="fp-step-icon"><Phone size={28} color="var(--primary)" /></div>
      <h2 className="fp-step-title">{t('resetPassTitle')}</h2>
      <p className="fp-step-sub">{t('resetPassDesc')}</p>
      <div className="form-group" style={{ marginTop: 24 }}>
        <label className="form-label">{t('phoneLbl')}</label>
        <input className="input" type="tel" maxLength={10} value={phone}
          onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()} placeholder="9876543210" />
      </div>
      {error && <div className="fp-error">{error}</div>}
      <button className="fp-primary-btn" onClick={handleSubmit} disabled={loading}>
        {loading ? <span className="fp-spinner" /> : t('verifyPhoneBtn')}
      </button>
    </div>
  );
}

// ─── Step 2: OTP Verification ────────────────────────────────────────────────
function StepOTP({ phone, driverName, demoOtp: initialDemoOtp, onVerified }) {
  const [otp,            setOtp]            = useState(Array(OTP_LENGTH).fill(''));
  const [error,          setError]          = useState('');
  const [loading,        setLoading]        = useState(false);
  const [timer,          setTimer]          = useState(OTP_RESEND_COOLDOWN);
  const [resendCount,    setResendCount]    = useState(0);
  const [demoOtp,        setDemoOtp]        = useState(initialDemoOtp);
  const [showDemoBanner, setShowDemoBanner] = useState(true);
  const inputRefs = useRef([]);
  const { t } = useTranslation();

  useEffect(() => {
    if (timer <= 0) return;
    const id = setTimeout(() => setTimer(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timer]);

  const handleBoxChange = (idx, val) => {
    const char = val.replace(/\D/g, '').slice(-1);
    const next = [...otp]; next[idx] = char; setOtp(next);
    if (char && idx < OTP_LENGTH - 1) inputRefs.current[idx + 1]?.focus();
  };

  const handleBoxKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) inputRefs.current[idx - 1]?.focus();
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (text.length > 0) {
      const next = Array(OTP_LENGTH).fill('');
      text.split('').forEach((c, i) => { next[i] = c; });
      setOtp(next);
      inputRefs.current[Math.min(text.length, OTP_LENGTH - 1)]?.focus();
    }
    e.preventDefault();
  };

  const handleVerify = async () => {
    const entered = otp.join('');
    if (entered.length < OTP_LENGTH) return setError('Please enter all 6 digits.');
    setError(''); setLoading(true);
    const result = await verifyOTP(phone, entered);
    setLoading(false);
    if (result.ok) { onVerified(); }
    else { setError(result.reason); setOtp(Array(OTP_LENGTH).fill('')); inputRefs.current[0]?.focus(); }
  };

  const handleResend = async () => {
    if (timer > 0 || resendCount >= OTP_MAX_RESENDS) return;
    const newOtp = generateOTP();
    await storeOTP(phone, newOtp);
    setDemoOtp(newOtp); setShowDemoBanner(true);
    setResendCount(r => r + 1); setTimer(OTP_RESEND_COOLDOWN);
    setOtp(Array(OTP_LENGTH).fill('')); setError('');
    inputRefs.current[0]?.focus();
  };

  return (
    <div className="fp-step">
      <div className="fp-step-icon"><ShieldCheck size={28} color="var(--primary)" /></div>
      <h2 className="fp-step-title">{t('enterOtpTitle')}</h2>
      <p className="fp-step-sub">
        {t('enterOtpDesc')} <strong>+91 {phone.slice(0, 5)}XXXXX</strong>
        {driverName && <><br /><span style={{ color: '#6B7280', fontSize: '0.85rem' }}>Account: {driverName}</span></>}
      </p>
      {showDemoBanner && (
        <div className="fp-demo-banner">
          <span>🔑 Demo OTP: <strong style={{ letterSpacing: 4, fontSize: '1.1rem' }}>{demoOtp}</strong></span>
          <button className="fp-demo-close" onClick={() => setShowDemoBanner(false)}>✕</button>
        </div>
      )}
      <div className="fp-otp-row" onPaste={handlePaste}>
        {otp.map((digit, idx) => (
          <input key={idx} ref={el => inputRefs.current[idx] = el}
            className={`fp-otp-box ${digit ? 'filled' : ''}`} type="tel" maxLength={1}
            value={digit} onChange={e => handleBoxChange(idx, e.target.value)}
            onKeyDown={e => handleBoxKeyDown(idx, e)} inputMode="numeric" autoFocus={idx === 0} />
        ))}
      </div>
      {error && <div className="fp-error">{error}</div>}
      <button className="fp-primary-btn" onClick={handleVerify} disabled={loading}>
        {loading ? <span className="fp-spinner" /> : t('verifyCodeBtn')}
      </button>
      <div className="fp-resend-row">
        {timer > 0
          ? <span className="fp-resend-timer">{t('resendIn')} <strong>{timer}s</strong></span>
          : resendCount >= OTP_MAX_RESENDS
            ? <span className="fp-resend-timer" style={{ color: '#EF4444' }}>Maximum resend limit reached.</span>
            : <button className="fp-resend-btn" onClick={handleResend}>{t('resendCode')}</button>
        }
      </div>
    </div>
  );
}

// ─── Step 3: Reset Password ──────────────────────────────────────────────────
const CheckItem = ({ ok, label }) => (
  <div className={`fp-check-item ${ok ? 'pass' : 'fail'}`}>
    <span className="fp-check-dot">{ok ? '✓' : '○'}</span> {label}
  </div>
);

function StepReset({ driverId, onSuccess }) {
  const { data } = useFirebase();
  const [newPass,      setNewPass]      = useState('');
  const [confirm,      setConfirm]      = useState('');
  const [showNew,      setShowNew]      = useState(false);
  const [showConfirm,  setShowConfirm]  = useState(false);
  const [error,        setError]        = useState('');
  const [loading,      setLoading]      = useState(false);
  const { t } = useTranslation();
  const strength = getStrength(newPass);

  const handleReset = async () => {
    setError('');
    const { checks } = strength;
    if (!checks.length)    return setError('Password must be at least 8 characters.');
    if (!checks.uppercase) return setError('Password must contain at least one uppercase letter.');
    if (!checks.lowercase) return setError('Password must contain at least one lowercase letter.');
    if (!checks.number)    return setError('Password must contain at least one number.');
    if (newPass !== confirm) return setError('Passwords do not match.');
    if (!data) return setError('Database error. Please try again.');
    setLoading(true);
    try {
      const hashed = await hashPassword(newPass);
      const updatedDrivers = data.drivers.map(d => d.id === driverId ? { ...d, pass: hashed } : d);
      await setDoc(doc(db, 'proauto', 'mainDB'), { ...data, drivers: updatedDrivers });
      onSuccess();
    } catch { setError('Failed to update password. Please try again.'); }
    setLoading(false);
  };

  return (
    <div className="fp-step">
      <div className="fp-step-icon"><Lock size={28} color="var(--primary)" /></div>
      <h2 className="fp-step-title">{t('createPassTitle')}</h2>
      <p className="fp-step-sub">Choose a strong password you haven't used before.</p>
      <div className="form-group" style={{ marginTop: 24 }}>
        <label className="form-label">{t('passLbl')}</label>
        <div className="fp-pass-wrap">
          <input className="input" type={showNew ? 'text' : 'password'} value={newPass}
            onChange={e => setNewPass(e.target.value)} placeholder="Enter new password" />
          <button className="fp-eye-btn" onClick={() => setShowNew(v => !v)} type="button">
            {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {newPass.length > 0 && (
          <div style={{ marginTop: 8 }}>
            <div className="fp-strength-bar">
              {[1,2,3,4].map(n => <div key={n} className="fp-strength-seg" style={{ background: n <= strength.score ? strength.color : '#E5E7EB' }} />)}
            </div>
            <div className="fp-strength-label" style={{ color: strength.color }}>{strength.label}</div>
            <div className="fp-checks">
              <CheckItem ok={strength.checks.length}    label="At least 8 characters" />
              <CheckItem ok={strength.checks.uppercase} label="One uppercase letter" />
              <CheckItem ok={strength.checks.lowercase} label="One lowercase letter" />
              <CheckItem ok={strength.checks.number}    label="One number" />
            </div>
          </div>
        )}
      </div>
      <div className="form-group">
        <label className="form-label">{t('confirmPasswordLbl')}</label>
        <div className="fp-pass-wrap">
          <input className="input" type={showConfirm ? 'text' : 'password'} value={confirm}
            onChange={e => setConfirm(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleReset()}
            placeholder="Re-enter new password" />
          <button className="fp-eye-btn" onClick={() => setShowConfirm(v => !v)} type="button">
            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {confirm.length > 0 && newPass !== confirm && <div style={{ fontSize: '0.8rem', color: '#EF4444', marginTop: 4 }}>Passwords do not match</div>}
        {confirm.length > 0 && newPass === confirm && newPass.length > 0 && <div style={{ fontSize: '0.8rem', color: '#10B981', marginTop: 4 }}>✓ Passwords match</div>}
      </div>
      {error && <div className="fp-error">{error}</div>}
      <button className="fp-primary-btn" onClick={handleReset} disabled={loading || strength.score < 4 || newPass !== confirm}>
        {loading ? <span className="fp-spinner" /> : t('resetPassBtn')}
      </button>
    </div>
  );
}

// ─── Step 4: Success ─────────────────────────────────────────────────────────
function StepSuccess({ onGoLogin }) {
  const { t } = useTranslation();
  useEffect(() => { const id = setTimeout(onGoLogin, 3000); return () => clearTimeout(id); }, [onGoLogin]);
  return (
    <div className="fp-step" style={{ textAlign: 'center' }}>
      <div className="fp-success-circle"><CheckCircle size={48} color="#10B981" /></div>
      <h2 className="fp-step-title" style={{ color: '#10B981' }}>{t('passUpdatedSuccess')}</h2>
      <p className="fp-step-sub">{t('passUpdatedDesc')}</p>
      <div className="fp-redirect-bar"><div className="fp-redirect-fill" /></div>
      <button className="fp-primary-btn" style={{ marginTop: 24 }} onClick={onGoLogin}>{t('backToLogin')}</button>
    </div>
  );
}

// ─── Progress bar ────────────────────────────────────────────────────────────
function ProgressSteps({ step }) {
  const steps = ['Phone', 'OTP', 'Password'];
  return (
    <div className="fp-progress">
      {steps.map((label, i) => {
        const idx = i + 1; const done = step > idx; const active = step === idx;
        return (
          <React.Fragment key={i}>
            <div className="fp-prog-step">
              <div className={`fp-prog-dot ${done ? 'done' : active ? 'active' : ''}`}>{done ? '✓' : idx}</div>
              <div className={`fp-prog-label ${active ? 'active' : ''}`}>{label}</div>
            </div>
            {i < steps.length - 1 && <div className={`fp-prog-line ${done ? 'done' : ''}`} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [ctx,  setCtx]  = useState({ phone: '', driverId: '', driverName: '', demoOtp: '' });

  const handlePhoneVerified = ({ phone, driverId, driverName, demoOtp }) => {
    setCtx({ phone, driverId, driverName, demoOtp });
    setStep(2);
  };

  return (
    <div className="fp-screen">
      <div className="fp-topbar">
        {step < 4 && (
          <button className="fp-back-btn" onClick={() => step === 1 ? navigate(ROUTES.LOGIN) : setStep(s => s - 1)}>
            <ArrowLeft size={20} />
          </button>
        )}
        <span className="fp-topbar-title">Reset Password</span>
        <div style={{ width: 36 }} />
      </div>

      {step < 4 && <ProgressSteps step={step} />}

      <div className="fp-body">
        {step === 1 && <StepPhone onVerified={handlePhoneVerified} />}
        {step === 2 && <StepOTP phone={ctx.phone} driverName={ctx.driverName} demoOtp={ctx.demoOtp} onVerified={() => setStep(3)} />}
        {step === 3 && <StepReset driverId={ctx.driverId} onSuccess={() => setStep(4)} />}
        {step === 4 && <StepSuccess onGoLogin={() => navigate(ROUTES.LOGIN)} />}
      </div>
    </div>
  );
}
