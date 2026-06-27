import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/I18nContext';
import { useFirebase } from '../../context/FirebaseContext';
import { loginDriver, registerDriver } from '../../services/authService';
import { ROUTES } from '../../constants';
import { LogIn, UserPlus, Phone, Lock, User, Hash, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CityBackground from '../../components/common/CityBackground';
import logoUrl from '../../assets/autoblitz_logo.png';

function AnimatedInput({ icon: Icon, type, value, onChange, label, hint, isPassword, errorShake, uppercase }) {
  const [focused, setFocused] = useState(false);
  const [showPass, setShowPass] = useState(false);
  
  const isPassType = isPassword && !showPass;
  
  return (
    <div style={{ marginBottom: hint ? 8 : 20 }}>
      <motion.div 
        className={`auth-input-group ${focused ? 'focused' : ''} ${value ? 'has-value' : ''}`}
        animate={errorShake ? { x: [-8, 8, -8, 8, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        <Icon size={20} className="auth-input-icon" />
        <input
          className="auth-input"
          type={isPassType ? 'password' : (isPassword ? 'text' : type)}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder=" "
          style={{ textTransform: uppercase ? 'uppercase' : 'none' }}
          autoComplete={isPassword ? 'new-password' : 'off'}
        />
        <label className="auth-floating-label">{label}</label>
        
        {isPassword && (
          <button 
            type="button"
            onClick={() => setShowPass(!showPass)}
            style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
          >
            {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </motion.div>
      {hint && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 4, marginBottom: 12 }}>{hint}</div>}
    </div>
  );
}

export default function LoginPage() {
  const [tab, setTab] = useState('login');
  const { t, currentLang, changeLanguage } = useTranslation();
  const { data, setSession } = useFirebase();
  const navigate = useNavigate();

  // Login state
  const [phone, setPhone] = useState('');
  const [pass, setPass] = useState('');
  
  // Register state
  const [name, setName] = useState('');
  const [auto, setAuto] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  
  // App state
  const [error, setError] = useState('');
  const [shake, setShake] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const triggerShake = (msg) => {
    setError(msg);
    setShake(prev => prev + 1);
  };

  const handleLogin = async () => {
    setError('');
    if (!data) return triggerShake('Database not loaded');
    setIsLoading(true);
    try {
      const driver = await loginDriver(data, phone, pass);
      setSession({ id: driver.id, role: 'driver', token: driver.token });
      // Short delay for animation smoothness
      setTimeout(() => navigate(ROUTES.DASHBOARD), 300);
    } catch (e) {
      triggerShake(e.message);
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    setError('');
    if (pass !== confirmPass) return triggerShake('Passwords do not match');
    if (!data) return triggerShake('Database not loaded');
    setIsLoading(true);
    try {
      await registerDriver(data, { name, phone, auto, pass, lang: currentLang });
      setRegistrationSuccess(true);
    } catch (e) {
      triggerShake(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <div className="auth-wrapper">
      <CityBackground />
      
      <motion.div 
        className="login-container" style={{ position: 'relative', zIndex: 10 }}
        variants={containerVariants} initial="hidden" animate="visible"
      >
        <motion.div className="auth-brand" variants={itemVariants}>
          <motion.div 
            initial={{ scale: 0.5, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            transition={{ type: 'spring', bounce: 0.5, duration: 0.8 }}
          >
            <img src={logoUrl} alt="AutoBlitz Logo" style={{ width: 80, height: 80, objectFit: 'contain' }} />
          </motion.div>
          <h1>AutoBlitz</h1>
          <p>{t('tagline') || 'Smart Queue Management'}</p>
        </motion.div>

        <motion.div className="auth-glass-card" variants={itemVariants}>
          
          <div className="auth-seg-control">
            <div className={`auth-seg-btn ${tab === 'login' ? 'active' : ''}`} onClick={() => {setTab('login'); setError('');}}>
              {t('loginTab')}
              {tab === 'login' && <motion.div layoutId="authTab" className="auth-seg-indicator" />}
            </div>
            <div className={`auth-seg-btn ${tab === 'register' ? 'active' : ''}`} onClick={() => {setTab('register'); setError('');}}>
              {t('regTab')}
              {tab === 'register' && <motion.div layoutId="authTab" className="auth-seg-indicator" />}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                key="errorMsg"
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 10 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                className="auth-error"
                style={{ overflow: 'hidden' }}
              >
                <AlertCircle size={16} /> {error}
              </motion.div>
            )}
          </AnimatePresence>

          <div style={{ position: 'relative', marginTop: 16 }}>
            <AnimatePresence mode="wait">
              {tab === 'login' ? (
                <motion.div 
                  key="loginForm"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                >
                  <AnimatedInput icon={Phone} type="tel" value={phone} onChange={e => setPhone(e.target.value)} label={t('phoneLbl')} errorShake={shake} />
                  <AnimatedInput icon={Lock} isPassword value={pass} onChange={e => setPass(e.target.value)} label={t('passLbl')} errorShake={shake} />
                  
                  <div style={{ textAlign: 'right', marginBottom: 20, marginTop: -10 }}>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="button" onClick={() => navigate(ROUTES.FORGOT_PASSWORD)} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' }}>
                      Forgot Password?
                    </motion.button>
                  </div>

                  <motion.button 
                    className="auth-btn-primary" 
                    onClick={handleLogin}
                    disabled={isLoading}
                    whileHover={{ scale: isLoading ? 1 : 1.02 }}
                    whileTap={{ scale: isLoading ? 1 : 0.98 }}
                  >
                    {isLoading ? <div className="auth-spinner" /> : <><LogIn size={20} /> {t('loginBtn')}</>}
                  </motion.button>

                  <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
                    <motion.button whileHover={{ color: 'var(--primary)' }} style={{ fontSize: '0.85rem', padding: '8px', cursor: 'pointer', border: 'none', background: 'none', color: 'var(--text-muted)', fontWeight: 600 }} onClick={() => navigate(ROUTES.ADMIN)}>
                      {t('adminLink')}
                    </motion.button>
                    <motion.button whileHover={{ color: 'var(--primary)' }} style={{ fontSize: '0.85rem', padding: '8px', cursor: 'pointer', border: 'none', background: 'none', color: 'var(--text-muted)', fontWeight: 600 }} onClick={() => navigate(ROUTES.DISPLAY)}>
                      {t('displayBtn')}
                    </motion.button>
                  </div>

                </motion.div>
              ) : (
                <motion.div 
                  key="registerForm"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {registrationSuccess ? (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '20px 0' }}>
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                        <CheckCircle size={32} color="var(--success)" />
                      </motion.div>
                      <h2 style={{ marginBottom: 12, color: 'var(--success)' }}>Registration Submitted</h2>
                      <p style={{ color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: 24, fontSize: '0.95rem' }}>
                        Your registration request has been sent to the administrator.<br/><br/>
                        Please wait until your account is approved before logging in.
                      </p>
                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="auth-btn-primary" onClick={() => { setTab('login'); setRegistrationSuccess(false); setPhone(''); setPass(''); setConfirmPass(''); }}>
                        Back to Login
                      </motion.button>
                    </motion.div>
                  ) : (
                    <>
                      <AnimatedInput icon={User} type="text" value={name} onChange={e => setName(e.target.value)} label={t('nameLbl')} hint={t('nameHint')} errorShake={shake} />
                      <AnimatedInput icon={Phone} type="tel" value={phone} onChange={e => setPhone(e.target.value)} label={t('phoneLbl')} hint={t('phoneHint')} errorShake={shake} />
                      <AnimatedInput icon={Hash} type="text" value={auto} onChange={e => setAuto(e.target.value)} label={t('autoLbl')} hint={t('autoHint')} errorShake={shake} uppercase={true} />
                      <AnimatedInput icon={Lock} isPassword value={pass} onChange={e => setPass(e.target.value)} label={t('passLbl')} hint={t('passHint')} errorShake={shake} />
                      <AnimatedInput icon={Lock} isPassword value={confirmPass} onChange={e => setConfirmPass(e.target.value)} label="Confirm Password" errorShake={shake} />
                      
                      <motion.button 
                        className="auth-btn-primary" 
                        onClick={handleRegister}
                        disabled={isLoading}
                        whileHover={{ scale: isLoading ? 1 : 1.02 }}
                        whileTap={{ scale: isLoading ? 1 : 0.98 }}
                        style={{ marginTop: 16 }}
                      >
                        {isLoading ? <div className="auth-spinner" /> : <><UserPlus size={20} /> {t('regBtn')}</>}
                      </motion.button>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'center', gap: 8 }}>
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} className={`seg-btn ${currentLang === 'en' ? 'active' : ''}`} style={{ background: currentLang === 'en' ? '#fff' : 'transparent', boxShadow: currentLang === 'en' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }} onClick={() => changeLanguage('en')}>English</motion.button>
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} className={`seg-btn ${currentLang === 'ta' ? 'active' : ''}`} style={{ background: currentLang === 'ta' ? '#fff' : 'transparent', boxShadow: currentLang === 'ta' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }} onClick={() => changeLanguage('ta')}>தமிழ்</motion.button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
