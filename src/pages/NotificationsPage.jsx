import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ClipboardCheck,
  Clock3,
  FileText,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';
import {
  getDashboardNotifications,
  readNotificationIds,
  saveNotificationIds,
} from '../utils/dashboardNotifications.js';

const notificationIcons = {
  needsConfirmation: ClipboardCheck,
  appointmentToday: CalendarDays,
  appointmentTomorrow: Clock3,
  visitIncomplete: FileText,
  exerciseTracking: Activity,
};

const notificationTitleKeys = {
  needsConfirmation: 'notificationNeedsConfirmation',
  appointmentToday: 'notificationToday',
  appointmentTomorrow: 'notificationTomorrow',
  visitIncomplete: 'notificationVisitIncomplete',
  exerciseTracking: 'notificationExerciseTracking',
};

function formatNotificationDetail(detail, language) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(detail || '')) return detail;
  return new Date(`${detail}T12:00:00`).toLocaleDateString(
    language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB',
    { day: 'numeric', month: 'long', year: 'numeric' },
  );
}

export default function NotificationsPage({ onNavigate }) {
  const { t, language } = usePreferences();
  const [notifications, setNotifications] = useState(getDashboardNotifications);
  const [readIds, setReadIds] = useState(readNotificationIds);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const refresh = () => {
      setNotifications(getDashboardNotifications());
      setReadIds(readNotificationIds());
    };
    const intervalId = window.setInterval(refresh, 30000);
    window.addEventListener('storage', refresh);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const unreadCount = notifications.filter((item) => !readIds.includes(item.id)).length;
  const readCount = notifications.length - unreadCount;
  const visibleNotifications = useMemo(
    () => filter === 'unread'
      ? notifications.filter((item) => !readIds.includes(item.id))
      : notifications,
    [filter, notifications, readIds],
  );

  function markRead(id) {
    if (readIds.includes(id)) return;
    const nextIds = [...readIds, id];
    if (saveNotificationIds(nextIds)) setReadIds(nextIds);
  }

  function markAllRead() {
    const nextIds = [...new Set([...readIds, ...notifications.map((item) => item.id)])];
    if (saveNotificationIds(nextIds)) setReadIds(nextIds);
  }

  return (
    <section className="notification-screen" aria-labelledby="notification-screen-title">
      <header className="notification-screen-heading">
        <div>
          <span className="notification-screen-eyebrow"><Sparkles size={15} /> KINEORA</span>
          <h1 id="notification-screen-title">{t.notificationCenter}</h1>
          <p>{t.notificationSubtitle}</p>
        </div>
        <button
          className="notification-mark-all"
          type="button"
          onClick={markAllRead}
          disabled={!unreadCount}
        >
          <CheckCheck size={17} />
          {t.markAllRead}
        </button>
      </header>

      <section className="notification-overview" aria-label={t.notifications}>
        <article className="notification-overview-hero">
          <span className="notification-overview-icon"><Bell size={23} /></span>
          <div>
            <strong>{unreadCount}</strong>
            <span>{t.unreadNotifications}</span>
          </div>
          <span className="notification-hero-decoration"><Bell size={86} /></span>
        </article>
        <article className="notification-overview-card">
          <span className="notification-overview-icon all"><CalendarDays size={21} /></span>
          <div><strong>{notifications.length}</strong><span>{t.allNotifications}</span></div>
        </article>
        <article className="notification-overview-card">
          <span className="notification-overview-icon read"><Check size={21} /></span>
          <div><strong>{readCount}</strong><span>{t.readNotifications}</span></div>
        </article>
      </section>

      <section className="notification-screen-panel">
        <div className="notification-screen-toolbar">
          <div>
            <h2>{t.notifications}</h2>
            <span>{notifications.length} {t.notificationItems}</span>
          </div>
          <div className="notification-filters" role="group" aria-label={t.notificationFilters}>
            <button type="button" className={filter === 'all' ? 'active' : ''} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
              {t.allNotifications}
            </button>
            <button type="button" className={filter === 'unread' ? 'active' : ''} aria-pressed={filter === 'unread'} onClick={() => setFilter('unread')}>
              {t.unreadNotifications}
              {unreadCount > 0 && <span>{unreadCount}</span>}
            </button>
          </div>
        </div>

        {visibleNotifications.length ? (
          <div className="notification-screen-list">
            {visibleNotifications.map((item) => {
              const isRead = readIds.includes(item.id);
              const Icon = notificationIcons[item.kind] || Bell;
              return (
                <button
                  className={`notification-screen-item ${isRead ? 'is-read' : 'is-unread'}`}
                  type="button"
                  key={item.id}
                  onClick={() => {
                    markRead(item.id);
                    onNavigate(item.page);
                  }}
                >
                  <span className={`notification-screen-item-icon ${item.kind}`}><Icon size={20} /></span>
                  <span className="notification-screen-item-content">
                    <span className="notification-screen-item-title">
                      {!isRead && <i aria-label={t.unreadNotifications} />}
                      <strong>{t[notificationTitleKeys[item.kind]] || t.notifications}</strong>
                    </span>
                    <span className="notification-screen-item-description">
                      <bdi className="sensitive-data">{item.patientName || t.notificationPatient}</bdi>
                      {item.detail && <> · {formatNotificationDetail(item.detail, language)}</>}
                    </span>
                    <span className="notification-screen-item-action">{t.openNotification} <ArrowUpRight size={14} /></span>
                  </span>
                  <span className="notification-screen-item-status">{isRead ? t.readNotifications : t.unreadNotifications}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="notification-screen-empty">
            <span><Bell size={26} /></span>
            <h3>{filter === 'unread' ? t.noUnreadNotifications : t.noActiveNotifications}</h3>
            <p>{t.notificationEmptySubtitle}</p>
          </div>
        )}
      </section>
    </section>
  );
}
