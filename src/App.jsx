import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  CalendarDays,
  Eye,
  EyeOff,
  Heart,
  HeartPulse,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UsersRound,
  UserRound,
  
} from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Appointments from './pages/Appointments.jsx';
import LanguageThemePicker from './components/LanguageThemePicker.jsx';
import usePreferences from './hooks/usePreferences.js';
import { followUpPatients, statsData, todayAppointments } from './data/mockData.js';
import kineoraLogo from './assets/kineora-logo.png';
import PatientsPage from './pages/PatientsPage.jsx';
import PatientsChatPage from './pages/PatientsChatPage.jsx';
import AIAssistantPage from './pages/AIAssistantPage.jsx';
import PatientDetailsPage from './pages/PatientDetailsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import { useDoctorProfile } from './hooks/useDoctorProfile.js';
import { getDashboardNotifications, readNotificationIds } from './utils/dashboardNotifications.js';

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function readStoredArray(key) {
  try {
    const value = localStorage.getItem(key);
    if (value === null) return null;
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function getHomeDashboardData() {
  const todayKey = localDateKey(new Date());
  const storedPatients = readStoredArray('kineora-patients');
  const storedAppointments = readStoredArray('kineora_appointments');
  const appointments = (storedAppointments ?? todayAppointments.map((item) => ({ ...item, date: todayKey })))
    .filter((item) => item.date === todayKey)
    .sort((first, second) => String(first.time || '').localeCompare(String(second.time || '')));
  const readIds = readNotificationIds();

  return {
    totalPatients: storedPatients === null ? statsData.totalPatients : storedPatients.length,
    todayAppointments: appointments,
    sessionsToday: appointments.length,
    completedOperations: (storedAppointments ?? []).filter((item) => item.statusKey === 'completed').length,
    alerts: getDashboardNotifications().filter((item) => !readIds.includes(item.id)).length,
  };
}

function formatHomeDate(dateString, language) {
  const date = new Date(`${dateString}T12:00:00`);
  const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB';
  const parts = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short' }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

function Dashboard({ currentPage, onNavigate, onLogout }) {
  const { t, language } = usePreferences();
  const { doctor } = useDoctorProfile();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [homeData, setHomeData] = useState(getHomeDashboardData);

  useEffect(() => {
    const refreshHomeData = () => setHomeData(getHomeDashboardData());
    refreshHomeData();
    const intervalId = window.setInterval(refreshHomeData, 10000);
    window.addEventListener('storage', refreshHomeData);
    window.addEventListener('focus', refreshHomeData);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('storage', refreshHomeData);
      window.removeEventListener('focus', refreshHomeData);
    };
  }, [currentPage]);

  return (
<main id="home" className={`dashboard ${language === 'ar' ? 'rtl' : ''}`}>
  <Sidebar
    onLogout={onLogout}
    currentPage={currentPage}
    onNavigate={(page) => {
      setSelectedPatient(null);
      onNavigate(page);
    }}
  />

      {selectedPatient ? (
  <PatientDetailsPage
    patient={selectedPatient}
    onBack={() => setSelectedPatient(null)}
  />
) : currentPage === 'profile' ? (
        <ProfilePage />
      ) : currentPage === 'notifications' ? (
        <NotificationsPage onNavigate={onNavigate} />
      ) : currentPage === 'settings' ? (
        <SettingsPage />
      ) : currentPage === 'reports' ? (
        <ReportsPage />
      ) : currentPage === 'chat' ? (
        <PatientsChatPage />
      ) : currentPage === 'assistant' ? (
        <AIAssistantPage />
      ) : currentPage === 'appointments' ? (
        <Appointments />
      ) : currentPage === 'patients' ? (
        <PatientsPage />
      ) : (
        <>
          <section className="welcome-card">
            <div>
              <h2>
                {t.greetingPrefix},{' '}
                <bdi className="entity-name">{doctor.name}</bdi>{' '}
                {t.greetingSuffix}
              </h2>
              <p>{t.summary}</p>
            </div>
            <button type="button" onClick={() => onNavigate('appointments')}
              >
             {t.start}
           </button>
          </section>

          <section id="reports" className="stats">
            <article className="stat-card">
              <span className="stat-icon"><UsersRound /></span>
              <div>
                <strong>{homeData.totalPatients}</strong>
                <small>{t.totalPatients}</small>
              </div>
            </article>

            <article className="stat-card">
              <span className="stat-icon"><CalendarDays /></span>
              <div>
                <strong>{homeData.sessionsToday}</strong>
                <small>{t.sessions}</small>
              </div>
            </article>

            <article className="stat-card">
              <span className="stat-icon"><HeartPulse /></span>
              <div>
                <strong>{homeData.completedOperations}</strong>
                <small>{t.operationsCompleted}</small>
              </div>
            </article>

            <article className="stat-card">
              <span className="stat-icon"><Bell /></span>
              <div>
                <strong>{homeData.alerts}</strong>
                <small>{t.alerts}</small>
              </div>
            </article>
          </section>

          <section id="appointments" className="today">
            <div className="section-title">
              <h3>{t.today}</h3>
              <button type="button" onClick={() => onNavigate('appointments')}
                >
               {t.seeAll}
             </button>
            </div>

            {homeData.todayAppointments.length ? homeData.todayAppointments.map((apt) => {
              const dateParts = formatHomeDate(apt.date, language);
              return (
              <article key={apt.id} className="appointment">
                <div className="date-box">
                  <strong>{dateParts.day}</strong>
                  <small>{dateParts.month}</small>
                </div>

                <div className="appointment-info">
                  <strong className="appointment-person">
                    <UserRound size={14} />
                    <bdi className="sensitive-data">{apt.patientName}</bdi>
                  </strong>
                  <small>
                    {apt.time} • {t[apt.typeKey] || apt.typeKey}
                  </small>
                </div>

                <span className={`appointment-status ${apt.statusKey}`}>
                  {t[apt.statusKey] || apt.statusKey}
                </span>
              </article>
              );
            }) : <p className="home-no-appointments">{t.noAppointmentsToday}</p>}
          </section>

          <section id="patients" className="follow-up">
            <div className="section-title">
              <h3>{t.followUp}</h3>
              <button type="button" onClick={() => onNavigate('patients')}
                  >
                 {t.seeAll}
              </button>
            </div>

            <div className="patient-list">
              {followUpPatients.slice(0, 2).map((patient) => (
                <article key={patient.id} className="patient-card">
                  <div className="patient-heading">
                    <span className="patient-avatar">{patient.avatar}</span>

                    <div>
                      <strong className="sensitive-data">{patient.name}</strong>
                      <small>
                        {t.patientLabel}: <span className="guardian-sensitive-data">{patient.guardian}</span>
                      </small>
                    </div>

                    <span className="status private-health-data">{t[patient.conditionKey]}</span>
                  </div>

                  <p>
                    <span>
                      {t.week} {patient.currentWeek} {t.of} {patient.totalWeeks}
                    </span>
                    <strong>{patient.progressPercent}%</strong>
                  </p>

                  <div className="progress">
                    <span style={{ width: `${patient.progressPercent}%` }} />
                  </div>

                  <button
  type="button"
  className="details"
  onClick={() => setSelectedPatient(patient)}
>
  {t.viewDetails}
</button>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
const DEMO_USERS_KEY = 'kineora-demo-users';
const LAST_LOGIN_IDENTIFIER_KEY = 'kineora-last-login-identifier';
const PASSWORD_HASH_ITERATIONS = 120000;

function readLastLoginIdentifier() {
  try {
    return localStorage.getItem(LAST_LOGIN_IDENTIFIER_KEY) || '';
  } catch {
    return '';
  }
}

function readDemoUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(DEMO_USERS_KEY) || '[]');
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(value) {
  if (typeof value !== 'string' || !/^(?:[0-9a-f]{2})+$/i.test(value)) return null;
  return new Uint8Array(value.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)));
}

async function hashPassword(password, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PASSWORD_HASH_ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  );
  return { salt: toHex(salt), passwordHash: toHex(new Uint8Array(bits)) };
}

async function verifyPassword(password, user) {
  const salt = fromHex(user?.salt);
  if (!salt || !user?.passwordHash) return false;
  try {
    const candidate = await hashPassword(password, salt);
    return candidate.passwordHash === user.passwordHash;
  } catch {
    return false;
  }
}

function normalizePhone(value) {
  return value.trim().replace(/[\s().-]/g, '');
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function matchesDemoIdentifier(user, identifier) {
  const value = identifier.trim();
  if (value.includes('@')) return user.email === value.toLowerCase();
  return Boolean(user.phoneNumber) && normalizePhone(user.phoneNumber) === normalizePhone(value);
}

function isStrongPassword(password) {
  return password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password);
}

async function postAuthJson(path, payload) {
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
  const response = await fetch(`${apiBase}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, data };
}

function Login({ onLogin }) {
  const { t, language } = usePreferences();
  const [mode, setMode] = useState('signin');
  const [fullName, setFullName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentEmail, setPaymentEmail] = useState('');
  const [cardholder, setCardholder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [identifier, setIdentifier] = useState(readLastLoginIdentifier);
  const [forgotStep, setForgotStep] = useState('email');
  const [resetEmail, setResetEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resetToken, setResetToken] = useState('');
  const [demoOtpCode, setDemoOtpCode] = useState('');
  const otpRefs = useRef([]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeType, setNoticeType] = useState('error');
  const [submitting, setSubmitting] = useState(false);

  function changeMode(nextMode) {
    setMode(nextMode);
    setForgotStep('email');
    setResetEmail(nextMode === 'forgot' && identifier.includes('@') ? identifier.trim() : '');
    setOtpDigits(['', '', '', '', '', '']);
    setResetToken('');
    setDemoOtpCode('');
    setNotice('');
    setNoticeType('error');
    setPassword('');
    setConfirmPassword('');
  }

  function startLocalDemoOtp() {
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
    setDemoOtpCode(code);
    setResetToken('demo');
    setOtpDigits(['', '', '', '', '', '']);
    setForgotStep('otp');
    setNoticeType('success');
    setNotice(`${t.demoOtpNotice} ${code}`);
  }

   async function handleSubmit(event) {
    event.preventDefault();
    setNotice('');
    setNoticeType('error');
    setSubmitting(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPhone = normalizePhone(phoneNumber);
      const normalizedIdentifier = identifier.trim();
      const users = readDemoUsers();

      if (mode === 'payment') {
        const digits = cardNumber.replace(/\D/g, '');
        const expiryMatch = cardExpiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
        const cvcDigits = cardCvc.replace(/\D/g, '');
        let validExpiry = false;
        if (expiryMatch) {
          const month = Number(expiryMatch[1]);
          const year = 2000 + Number(expiryMatch[2]);
          const now = new Date();
          validExpiry = year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
        }
        if (!cardholder.trim() || digits.length !== 16 || !validExpiry || !/^\d{3,4}$/.test(cvcDigits)) {
          setNotice(t.simulatedCardInvalid);
          return;
        }

        const userIndex = users.findIndex((user) => user.email === paymentEmail);
        if (userIndex < 0) {
          setMode('signin');
          setNotice(t.accountNotFound);
          return;
        }
        const expiresAt = new Date();
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);
        users[userIndex] = {
          ...users[userIndex],
          subscriptionStatus: 'active',
          subscriptionMode: 'simulation',
          subscriptionPaidAt: new Date().toISOString(),
          subscriptionExpiresAt: expiresAt.toISOString(),
        };
        localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
        setCardholder('');
        setCardNumber('');
        setCardExpiry('');
        setCardCvc('');
        onLogin(users[userIndex]);
        return;
      }

      if (mode === 'signup') {
        if (!isValidEmail(normalizedEmail)) {
          setNotice(t.invalidEmail);
          return;
        }

        if (!isStrongPassword(password)) {
          setNotice(t.passwordRequirements);
          return;
        }

        if (password !== confirmPassword) {
          setNotice(t.passwordMismatch);
          return;
        }

        const phoneDigits = normalizedPhone.replace(/\D/g, '');
        if (
          !/^\+?[\d().\s-]+$/.test(phoneNumber.trim()) ||
          phoneDigits.length < 8 ||
          phoneDigits.length > 15
        ) {
          setNotice(t.invalidPhone);
          return;
        }

        if (
          users.some(
            (user) =>
              user.email === normalizedEmail ||
              (user.phoneNumber &&
                normalizePhone(user.phoneNumber) === normalizedPhone),
          )
        ) {
          setNotice(t.accountExists);
          return;
        }

        const credentials = await hashPassword(password);
        users.push({
          fullName: fullName.trim(),
          specialty,
          email: normalizedEmail,
          phoneNumber: normalizedPhone,
          ...credentials,
        });

        localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
        setPaymentEmail(normalizedEmail);
        setIdentifier(normalizedEmail);
        setMode('payment');
        setFullName('');
        setSpecialty('');
        setEmail('');
        setPhoneNumber('');
        setPassword('');
        setConfirmPassword('');
        setNoticeType('success');
        setNotice(t.paymentSimulationIntro);
        return;
      }

      if (mode === 'forgot') {
        if (forgotStep === 'email') {
          const normalizedResetEmail = resetEmail.trim().toLowerCase();
          if (!isValidEmail(normalizedResetEmail)) {
            setNotice(t.invalidEmail);
            return;
          }
          if (!users.some((user) => user.email === normalizedResetEmail)) {
            setNotice(t.accountNotFound);
            return;
          }
          let result;
          try {
            result = await postAuthJson('/api/auth/forgot-password/send-otp', { email: normalizedResetEmail });
          } catch {
            if (import.meta.env.DEV) startLocalDemoOtp();
            else setNotice(t.emailServiceUnavailable);
            return;
          }
          if (!result.ok) {
            if (import.meta.env.DEV && ['email_not_configured', 'email_send_failed'].includes(result.data.error)) {
              startLocalDemoOtp();
              return;
            }
            setNotice(t[result.data.error] || t.emailSendFailed);
            return;
          }
          setDemoOtpCode('');
          setOtpDigits(['', '', '', '', '', '']);
          setForgotStep('otp');
          setNoticeType('success');
          setNotice(`${t.otpSentTo} ${normalizedResetEmail}`);
          return;
        }

        if (forgotStep === 'otp') {
          if (demoOtpCode) {
            if (otpDigits.join('') !== demoOtpCode) {
              setNotice(t.invalidOtp);
              return;
            }
            setForgotStep('password');
            setNoticeType('success');
            setNotice(t.otpVerified);
            return;
          }
          let result;
          try {
            result = await postAuthJson('/api/auth/forgot-password/verify-otp', {
              email: resetEmail.trim().toLowerCase(),
              code: otpDigits.join(''),
            });
          } catch {
            setNotice(t.emailServiceUnavailable);
            return;
          }
          if (!result.ok) {
            setNotice(t[result.data.error] || t.invalidOtp);
            return;
          }
          if (!result.data.resetToken) {
            setNotice(t.invalidOtp);
            return;
          }
          setResetToken(result.data.resetToken);
          setForgotStep('password');
          setNoticeType('success');
          setNotice(t.otpVerified);
          return;
        }

        if (!isStrongPassword(password)) {
          setNotice(t.passwordRequirements);
          return;
        }

        if (password !== confirmPassword) {
          setNotice(t.passwordMismatch);
          return;
        }

        const userIndex = users.findIndex((user) => user.email === resetEmail.trim().toLowerCase());

        if (userIndex < 0) {
          setNotice(t.accountNotFound);
          return;
        }

        const updatedUser = {
          ...users[userIndex],
          ...(await hashPassword(password)),
        };

        if (resetToken !== 'demo') {
          let result;
          try {
            result = await postAuthJson('/api/auth/forgot-password/complete', {
              resetToken,
              email: resetEmail.trim().toLowerCase(),
            });
          } catch {
            setNotice(t.emailServiceUnavailable);
            return;
          }
          if (!result.ok) {
            setNotice(t.resetSessionExpired);
            return;
          }
        }

        users[userIndex] = updatedUser;
        localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
        setMode('signin');
        setIdentifier(resetEmail.trim());
        setForgotStep('email');
        setResetToken('');
        setDemoOtpCode('');
        setOtpDigits(['', '', '', '', '', '']);
        setPassword('');
        setConfirmPassword('');
        setNoticeType('success');
        setNotice(t.passwordResetDone);
        return;
      }

      const matchedUser = users.find((user) => matchesDemoIdentifier(user, normalizedIdentifier));
      if (!matchedUser) {
        setNotice(t.accountNotFound);
        return;
      }
      if (!(await verifyPassword(password, matchedUser))) {
        setNotice(t.invalidCredentials);
        return;
      }
      const subscriptionExpiry = Date.parse(matchedUser.subscriptionExpiresAt || '');
      if (matchedUser.subscriptionStatus !== 'active' || !Number.isFinite(subscriptionExpiry) || subscriptionExpiry <= Date.now()) {
        setPaymentEmail(matchedUser.email);
        setCardholder('');
        setCardNumber('');
        setCardExpiry('');
        setCardCvc('');
        setMode('payment');
        setNoticeType('success');
        setNotice(t.paymentRequired);
        return;
      }
      try {
        localStorage.setItem(LAST_LOGIN_IDENTIFIER_KEY, normalizedIdentifier);
      } catch {
        // Continue if browser storage is unavailable.
      }
      onLogin(matchedUser);
      return;
    } catch {
      setNotice(t.authStorageError);
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <main className={`page ${language === 'ar' ? 'rtl' : ''}`}>
      <LanguageThemePicker className="language-picker" />

      <section className={`login-column auth-${mode}`}>
        <header className="brand">
          <img className="login-logo" src={kineoraLogo} alt="" />
          <div className="brand-name">KINEORA</div>
          <div className="tagline">{t.tagline}</div>
        </header>


        <form className={`card sign-in-card auth-form-${mode}`} onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <label className="input-wrap auth-field-name">
              <UserRound size={15} />
              <input
                type="text"
                placeholder={t.fullName}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                autoComplete="name"
                required
              />
            </label>
          )}

          {mode === 'payment' ? (
            <section className="payment-simulation-panel">
              <div className="payment-plan-head">
                <span className="payment-plan-icon"><ShieldCheck size={21} /></span>
                <div><strong>{t.annualPlanTitle}</strong><small>{t.oneYearAccess}</small></div>
                <span className="payment-demo-badge">DEMO</span>
              </div>
              <div className="payment-account-row"><Mail size={15} /><span>{paymentEmail}</span></div>
              <div className="payment-card-preview" aria-hidden="true">
                <div className="payment-card-brand"><span>KINEORA</span><span>SIMULATION</span></div>
                <div className="payment-card-number">{cardNumber || '••••  ••••  ••••  ••••'}</div>
                <div className="payment-card-bottom"><span>{cardholder || 'CARDHOLDER NAME'}</span><span>{cardExpiry || 'MM/YY'}</span></div>
              </div>
              <p className="payment-simulation-note">{t.paymentSimulationNote}</p>
              <div className="payment-fields-heading">{t.paymentDetailsTitle}</div>
              <label className="payment-field"><span>{t.cardholderName}</span><div className="input-wrap"><UserRound size={15} /><input type="text" autoComplete="off" placeholder="TEST USER" value={cardholder} onChange={(event) => setCardholder(event.target.value)} required /></div></label>
              <label className="payment-field"><span>{t.cardNumberLabel}</span><div className="input-wrap"><LockKeyhole size={15} /><input type="text" inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" value={cardNumber} onChange={(event) => setCardNumber(event.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim())} required /></div></label>
              <div className="payment-simulation-card-row">
                <label className="payment-field"><span>{t.cardExpiryLabel}</span><div className="input-wrap"><input type="text" inputMode="numeric" autoComplete="off" placeholder="12/99" value={cardExpiry} onChange={(event) => { const digits = event.target.value.replace(/\D/g, '').slice(0, 4); setCardExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits); }} required /></div></label>
                <label className="payment-field"><span>{t.cardCvcLabel}</span><div className="input-wrap"><LockKeyhole size={15} /><input type="password" inputMode="numeric" autoComplete="off" placeholder="123" value={cardCvc} onChange={(event) => setCardCvc(event.target.value.replace(/\D/g, '').slice(0, 4))} required /></div></label>
              </div>
            </section>
          ) : mode === 'signup' ? (
            <>
              <label className="input-wrap auth-field-email">
                <Mail size={15} />
                <input
                  type="email"
                  placeholder={t.email}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  onInvalid={(event) => {
                    event.preventDefault();
                    setNoticeType('error');
                    setNotice(t.invalidEmail);
                  }}
                  autoComplete="email"
                  required
                />
              </label>
              <label className="input-wrap auth-field-phone">
                <Phone size={15} />
                <input
                  type="tel"
                  placeholder={t.phoneNumber}
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  onInvalid={(event) => {
                    event.preventDefault();
                    setNoticeType('error');
                    setNotice(t.invalidPhone);
                  }}
                  autoComplete="tel"
                  required
                />
              </label>
              <label className="input-wrap auth-field-specialty">
                <Activity size={15} />
                <select value={specialty} onChange={(event) => setSpecialty(event.target.value)} required aria-label={t.specialtyLabel || 'Specialty'}>
                  <option value="">{t.selectSpecialty || 'Select specialty'}</option>
                  <option value="doctor">{t.doctorOption || 'Doctor'}</option>
                  <option value="physical-therapist">{t.physicalTherapistOption || 'Physical therapist'}</option>
                </select>
              </label>
            </>
          ) : mode === 'forgot' ? (
            forgotStep === 'email' ? (
              <label className="input-wrap auth-field-email">
                <Mail size={15} />
                <input
                  type="email"
                  placeholder={t.email}
                  value={resetEmail}
                  onChange={(event) => setResetEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </label>
            ) : forgotStep === 'otp' ? (
              <div className="otp-entry">
                <p className="otp-help">{t.enterOtp || 'Enter the 6-digit code'}</p>
                <div className="otp-inputs" dir="ltr">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(element) => { otpRefs.current[index] = element; }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      maxLength={1}
                      value={digit}
                      aria-label={`${t.otpDigit || 'Code digit'} ${index + 1}`}
                      onChange={(event) => {
                        const nextDigit = event.target.value.replace(/\D/g, '').slice(-1);
                        setOtpDigits((current) => current.map((value, digitIndex) => digitIndex === index ? nextDigit : value));
                        if (nextDigit && index < 5) otpRefs.current[index + 1]?.focus();
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Backspace' && !digit && index > 0) otpRefs.current[index - 1]?.focus();
                      }}
                      onPaste={(event) => {
                        const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                        if (!pasted) return;
                        event.preventDefault();
                        setOtpDigits(Array.from({ length: 6 }, (_, digitIndex) => pasted[digitIndex] || ''));
                        otpRefs.current[Math.min(pasted.length, 5)]?.focus();
                      }}
                      required
                    />
                  ))}
                </div>
                <button className="otp-resend" type="button" disabled={submitting} onClick={async () => {
                  setNotice('');
                  if (demoOtpCode && import.meta.env.DEV) {
                    startLocalDemoOtp();
                    return;
                  }
                  setSubmitting(true);
                  try {
                    const result = await postAuthJson('/api/auth/forgot-password/send-otp', { email: resetEmail.trim().toLowerCase() });
                    if (!result.ok) {
                      setNotice(t[result.data.error] || t.emailSendFailed);
                      return;
                    }
                    setOtpDigits(['', '', '', '', '', '']);
                    setNoticeType('success');
                    setNotice(`${t.otpSentTo} ${resetEmail.trim()}`);
                  } catch {
                    setNotice(t.emailServiceUnavailable);
                  } finally {
                    setSubmitting(false);
                  }
                }}>
                  {t.resendOtp || 'Send a new code'}
                </button>
              </div>
            ) : (
              <>
                <label className="input-wrap auth-field-password">
                  <LockKeyhole size={15} />
                  <input type={showPassword ? 'text' : 'password'} placeholder={t.newPassword} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} required />
                  <button type="button" className="eye-button" onClick={() => setShowPassword((visible) => !visible)} aria-label={t.togglePasswordVisibility}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                </label>
                <label className="input-wrap auth-field-confirm">
                  <LockKeyhole size={15} />
                  <input type={showPassword ? 'text' : 'password'} placeholder={t.confirmPassword} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength={8} required />
                </label>
              </>
            )
          ) : (
            <label className="input-wrap auth-field-email">
              <Mail size={15} />
              <input
                type="text"
                placeholder={t.emailOrPhone}
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                autoComplete="username"
                required
              />
            </label>
          )}

          {mode !== 'forgot' && mode !== 'payment' && <label className={`input-wrap ${mode === 'signup' ? 'auth-field-password' : ''}`}>
            <LockKeyhole size={15} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder={mode === 'forgot' ? t.newPassword : t.password}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onInvalid={(event) => {
                event.preventDefault();
                setNoticeType('error');
                setNotice(mode === 'signin' ? t.invalidCredentials : t.passwordRequirements);
              }}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              minLength={8}
              required
            />
            <button
              type="button"
              className="eye-button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={t.togglePasswordVisibility}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </label>}

          {mode === 'signup' && (
            <label className="input-wrap auth-field-confirm">
              <LockKeyhole size={15} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={t.confirmPassword}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                onInvalid={(event) => {
                  event.preventDefault();
                  setNoticeType('error');
                  setNotice(t.passwordRequirements);
                }}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
          )}

          {mode === 'signin' && (
            <button className="forgot" type="button" onClick={() => changeMode('forgot')}>
              {t.forgot}
            </button>
          )}

          <button className="submit-button" type="submit" disabled={submitting}>
            {submitting
              ? t.pleaseWait
              : mode === 'payment'
                ? t.confirmSimulatedPayment
                : mode === 'signup'
                ? t.createAccount
                : mode === 'forgot'
                  ? (forgotStep === 'email' ? t.sendOtp : forgotStep === 'otp' ? t.verifyOtp : t.resetPassword)
                  : t.signIn}
          </button>

          <p className="signup-line">
            {mode === 'payment' ? t.paymentBackToSignIn : mode === 'signin' ? t.noAccount : mode === 'signup' ? t.hasAccount : t.rememberPassword}{' '}
            <button
              type="button"
              onClick={() => {
                if (mode === 'payment') {
                  setMode('signin');
                  setCardholder('');
                  setCardNumber('');
                  setCardExpiry('');
                  setCardCvc('');
                  setNotice('');
                } else {
                  changeMode(mode === 'signin' ? 'signup' : 'signin');
                }
              }}
            >
              {mode === 'payment' ? t.backToSignIn : mode === 'signin' ? t.signUp : t.backToSignIn}
            </button>
          </p>

          {notice && <p className={`notice ${noticeType}`} role={noticeType === 'error' ? 'alert' : 'status'}>{notice}</p>}
        </form>

        <footer className="values">
          <span><ShieldCheck />{t.trust}</span>
          <span><Activity />{t.wellbeing}</span>
          <span><UsersRound />{t.progress}</span>
          <span><Heart />{t.humanity}</span>
          <span><Sparkles />{t.innovation}</span>
        </footer>
      </section>
    </main>
  );
}
export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const { selectDoctorAccount } = useDoctorProfile();
  const { t } = usePreferences();

  function handleLogin(user) {
    if (user) {
      selectDoctorAccount({
        name: user.fullName || user.name || '',
        specialty: user.specialty === 'doctor'
          ? t.doctorOption
          : user.specialty === 'physical-therapist'
            ? t.physicalTherapistOption
            : user.specialty || '',
        email: user.email || '',
        phone: user.phoneNumber || user.phone || '',
      });
    }
    setLoggedIn(true);
  }

  if (!loggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Dashboard
      currentPage={currentPage}
      onNavigate={setCurrentPage}
      onLogout={() => setLoggedIn(false)}
    />
  );
}
