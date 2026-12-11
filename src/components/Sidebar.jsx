import { useEffect, useState } from 'react';
import usePreferences from '../hooks/usePreferences.js';
import kineoraLogo from '../assets/kineora-logo.png';
import {
  LogOut,
  Bell,
  Bot,
  MessageCircle,
  UserRound,
  Settings,
  House,
  UsersRound,
  CalendarDays,
  Clock3,
  ClipboardCheck,
  Activity,
  FileText,
} from 'lucide-react';
import { useDoctorProfile } from '../hooks/useDoctorProfile.js';

const exerciseDayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const notificationIcons = {
  needsConfirmation: ClipboardCheck,
  appointmentToday: CalendarDays,
  appointmentTomorrow: Clock3,
  visitIncomplete: FileText,
  exerciseTracking: Activity,
};

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function readLocalJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function getDashboardNotifications() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = localDateKey(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowKey = localDateKey(tomorrow);
  const monday = new Date(today);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const mondayKey = localDateKey(monday);
  const storedAppointments = readLocalJson('kineora_appointments', null);
  const appointments = Array.isArray(storedAppointments)
    ? storedAppointments
    : [
        { id: 'APT-101', patientName: 'Yacine', date: todayKey, time: '09:30', statusKey: 'confirmed' },
        { id: 'APT-102', patientName: 'Amira', date: todayKey, time: '11:00', statusKey: 'pending' },
        { id: 'APT-103', patientName: 'Mohamed', date: tomorrowKey, time: '13:45', statusKey: 'confirmed' },
      ];
  const patients = readLocalJson('kineora-patients', []);
  const exerciseLog = readLocalJson('kineora-exercise-completion', {});
  const notices = [];

  {
    appointments.forEach((item) => {
      if (!item.date || item.statusKey === 'completed') return;
      if (item.date === todayKey) {
        notices.push({
          id: `appointment-${item.id}-${todayKey}`,
          kind: item.statusKey === 'pending' ? 'needsConfirmation' : 'appointmentToday',
          patientName: item.patientName,
          detail: item.time,
          page: 'appointments',
        });
      } else if (item.date === tomorrowKey) {
        notices.push({
          id: `appointment-${item.id}-${tomorrowKey}`,
          kind: 'appointmentTomorrow',
          patientName: item.patientName,
          detail: item.time,
          page: 'appointments',
        });
      } else if (item.date >= mondayKey && item.date < todayKey) {
        notices.push({
          id: `visit-${item.id}-incomplete`,
          kind: 'visitIncomplete',
          patientName: item.patientName,
          detail: item.date,
          page: 'appointments',
        });
      }
    });
  }

  const todayDayKey = exerciseDayKeys[(today.getDay() + 6) % 7];
  if (Array.isArray(patients)) {
    patients.forEach((patient) => {
      const exercises = Array.isArray(patient.exercises) ? patient.exercises : [];
      const scheduled = exercises.filter((exercise) => (
        typeof exercise === 'string' || !exercise.days || exercise.days.includes(todayDayKey)
      ));
      if (!scheduled.length) return;
      const completed = exerciseLog[patient.id]?.[todayKey] || {};
      const remaining = scheduled.filter((exercise) => (
        !completed[typeof exercise === 'string' ? exercise : exercise.id || exercise.name]
      )).length;
      if (remaining > 0) {
        notices.push({
          id: `exercise-${patient.id}-${todayKey}`,
          kind: 'exerciseTracking',
          patientName: patient.name,
          detail: `${remaining}/${scheduled.length}`,
          page: 'patients',
        });
      }
    });
  }

  return notices;
}

function readNotificationIds() {
  const ids = readLocalJson('kineora-read-notifications', []);
  return Array.isArray(ids) ? ids : [];
}

export default function Topbar({
  onLogout,
  currentPage = 'home',
  onNavigate = () => {},
}) {
  const { doctor } = useDoctorProfile();
  const { t, language } = usePreferences();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState(getDashboardNotifications);
  const [readIds, setReadIds] = useState(readNotificationIds);

  useEffect(() => {
    const refreshNotifications = () => {
      setNotifications(getDashboardNotifications());
      setReadIds(readNotificationIds());
    };
    const intervalId = window.setInterval(refreshNotifications, 30000);
    window.addEventListener('storage', refreshNotifications);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('storage', refreshNotifications);
    };
  }, []);

  const unreadCount = notifications.filter((item) => !readIds.includes(item.id)).length;

  function saveReadIds(nextIds) {
    setReadIds(nextIds);
    try {
      localStorage.setItem('kineora-read-notifications', JSON.stringify(nextIds));
    } catch (error) {
      console.error('Could not save notification state:', error);
    }
  }

  function markNotificationRead(id) {
    if (!readIds.includes(id)) saveReadIds([...readIds, id]);
  }

  function markAllNotificationsRead() {
    saveReadIds([...new Set([...readIds, ...notifications.map((item) => item.id)])]);
  }

  function notificationTitle(item) {
    const keys = {
      needsConfirmation: 'notificationNeedsConfirmation',
      appointmentToday: 'notificationToday',
      appointmentTomorrow: 'notificationTomorrow',
      visitIncomplete: 'notificationVisitIncomplete',
      exerciseTracking: 'notificationExerciseTracking',
    };
    return t[keys[item.kind]];
  }

  function notificationDetail(item) {
    const date = /^\d{4}-\d{2}-\d{2}$/.test(item.detail || '')
      ? new Date(`${item.detail}T12:00:00`).toLocaleDateString(
          language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB',
          { day: 'numeric', month: 'short' },
        )
      : item.detail;
    return date;
  }

  const labels = {
    en: { profile: 'Profile', settings: 'Settings', logout: 'Logout' },
    fr: { profile: 'Profil', settings: 'Paramètres', logout: 'Déconnexion' },
    ar: { profile: 'الملف الشخصي', settings: 'الإعدادات', logout: 'تسجيل الخروج' },
  };

  const menuLabels = labels[language] || labels.en;

  return (
    <aside className="topbar dashboard-sidebar">
      <div className="topbar-brand">
        <img className="topbar-logo" src={kineoraLogo} alt="" />
        <strong>KINEORA</strong>
      </div>

      <nav className="topbar-nav">
        <button
          type="button"
          title={t.home}
          className={currentPage === 'home' ? 'active' : ''}
          onClick={() => onNavigate('home')}
        >
          <House size={17} />
          {t.home}
        </button>

        <button
          type="button"
          title={t.patients}
          className={currentPage === 'patients' ? 'active' : ''}
          onClick={() => onNavigate('patients')}
        >
          <UsersRound size={17} />
          {t.patients}
        </button>

        <button
          type="button"
          title={t.appointments}
          className={currentPage === 'appointments' ? 'active' : ''}
          onClick={() => onNavigate('appointments')}
        >
          <CalendarDays size={17} />
          {t.appointments}
        </button>

        <button
          type="button"
          title={t.patientsChat}
          className={`topbar-chat-link ${currentPage === 'chat' ? 'active' : ''}`}
          onClick={() => onNavigate('chat')}
        >
          <MessageCircle size={17} />
          <span>{t.patientsChat}</span>
        </button>

        <button
          type="button"
          title={t.aiAssistant}
          className={`topbar-static-item ${currentPage === 'assistant' ? 'active' : ''}`}
          onClick={() => onNavigate('assistant')}
        >
          <Bot size={17} />
          <span>{t.aiAssistant}</span>
        </button>

        <button
          type="button"
          title={t.reports}
          className={currentPage === 'reports' ? 'active' : ''}
          onClick={() => onNavigate('reports')}
        >
          <FileText size={17} />
          {t.reports}
        </button>

        <button
          type="button"
          title={menuLabels.settings}
          className={currentPage === 'settings' ? 'active' : ''}
          onClick={() => onNavigate('settings')}
        >
          <Settings size={17} />
          {menuLabels.settings}
        </button>
      </nav>

      <button
        type="button"
        className="sidebar-logout"
        title={menuLabels.logout}
        onClick={onLogout}
      >
        <LogOut size={17} />
        <span>{menuLabels.logout}</span>
      </button>

      <div className="topbar-actions">
        <div className="topbar-notification-wrap">
          <button
            className="topbar-notifications"
            type="button"
            aria-label={`${t.notifications} (${unreadCount})`}
            aria-expanded={notificationsOpen}
            aria-haspopup="true"
            onClick={() => {
              setNotifications(getDashboardNotifications());
              setNotificationsOpen((open) => !open);
            }}
          >
            <Bell size={18} />
            {unreadCount > 0 && <span>{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </button>
          {notificationsOpen && (
            <section className="topbar-notification-panel" aria-label={t.notifications}>
              <header className="notification-panel-header">
                <div><h2>{t.notifications}</h2><small>{unreadCount} {t.unreadNotifications}</small></div>
                <button type="button" onClick={markAllNotificationsRead} disabled={!unreadCount}>{t.markAllRead}</button>
              </header>
              {notifications.length ? (
                <div className="notification-list">
                  {notifications.map((item) => {
                    const isRead = readIds.includes(item.id);
                    const NotificationIcon = notificationIcons[item.kind] || Bell;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        className={`notification-item ${isRead ? 'is-read' : 'is-unread'}`}
                        onClick={() => {
                          markNotificationRead(item.id);
                          setNotificationsOpen(false);
                          onNavigate(item.page);
                        }}
                      >
                        <span className={`notification-item-icon ${item.kind}`}><NotificationIcon size={17} /></span>
                        <span className="notification-item-copy">
                          <strong>{notificationTitle(item)}</strong>
                          <span><bdi className="sensitive-data">{item.patientName}</bdi> · {notificationDetail(item)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="notification-empty"><span><Bell size={20} /></span><strong>{t.noActiveNotifications}</strong></div>
              )}
            </section>
          )}
        </div>

        <div className="topbar-profile">
          <button
            type="button"
            className="topbar-profile-trigger"
            onClick={() => onNavigate('profile')}
            aria-label={menuLabels.profile}
          >
            <UserRound size={18} />
            <bdi>{doctor.name}</bdi>
          </button>
        </div>

      </div>
    </aside>
  );
}
