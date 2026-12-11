import {
  Users, UserCheck, CreditCard, Headset, Watch,
  TrendingUp, Clock3, CircleCheck, AlertCircle
} from 'lucide-react';
import {
  dashboardStats,
  usageStatistics,
  supportRequests,
  subscriptions,
} from './data/mockData.js';
import usePreferences from '../hooks/usePreferences.js';

const translations = {
  en: {
    overview: 'Platform overview',
    totalUsers: 'Total users',
    activeUsers: 'Active users',
    subscriptions: 'Active subscriptions',
    support: 'Pending requests',
    devices: 'Connected devices',
    activity: 'Platform activity',
    sessions: 'Sessions',
    recentSupport: 'Recent support requests',
    recentSubs: 'Recent subscriptions',
    viewAll: 'View all',
    noRequests: 'No support requests',
    open: 'Open',
    progress: 'In progress',
    resolved: 'Resolved',
    active: 'Active',
    expired: 'Expired',
    renewal: 'Renewal',
    priority: 'Priority',
  },
  fr: {
    overview: 'Vue générale de la plateforme',
    totalUsers: 'Utilisateurs totaux',
    activeUsers: 'Utilisateurs actifs',
    subscriptions: 'Abonnements actifs',
    support: 'Demandes en attente',
    devices: 'Appareils connectés',
    activity: 'Activité de la plateforme',
    sessions: 'Sessions',
    recentSupport: 'Demandes de support récentes',
    recentSubs: 'Abonnements récents',
    viewAll: 'Voir tout',
    noRequests: 'Aucune demande de support',
    open: 'Ouvert',
    progress: 'En cours',
    resolved: 'Résolu',
    active: 'Actif',
    expired: 'Expiré',
    renewal: 'Renouvellement',
    priority: 'Priorité',
  },
  ar: {
    overview: 'نظرة عامة على المنصة',
    totalUsers: 'إجمالي المستخدمين',
    activeUsers: 'المستخدمون النشطون',
    subscriptions: 'الاشتراكات النشطة',
    support: 'الطلبات المعلقة',
    devices: 'الأجهزة المتصلة',
    activity: 'نشاط المنصة',
    sessions: 'الجلسات',
    recentSupport: 'طلبات الدعم الأخيرة',
    recentSubs: 'الاشتراكات الأخيرة',
    viewAll: 'عرض الكل',
    noRequests: 'لا توجد طلبات دعم',
    open: 'مفتوح',
    progress: 'قيد المعالجة',
    resolved: 'تم الحل',
    active: 'نشط',
    expired: 'منتهي',
    renewal: 'التجديد',
    priority: 'الأولوية',
  },
};

const formatNumber = (value) => new Intl.NumberFormat().format(value);

export default function DashboardPage({ onNavigate }) {
  const { language } = usePreferences();
  const t = translations[language] || translations.en;

  const cards = [
    { label: t.totalUsers, value: dashboardStats.totalUsers, icon: Users, color: 'blue' },
    { label: t.activeUsers, value: dashboardStats.activeUsers, icon: UserCheck, color: 'green' },
    { label: t.subscriptions, value: dashboardStats.activeSubscriptions, icon: CreditCard, color: 'purple' },
    { label: t.support, value: dashboardStats.pendingSupportRequests, icon: Headset, color: 'orange' },
    { label: t.devices, value: dashboardStats.connectedDevices, icon: Watch, color: 'cyan' },
  ];

  const latestRequests = [...supportRequests].slice(0, 4);
  const latestSubscriptions = [...subscriptions].slice(0, 4);

  const statusLabel = (status) => {
    if (status === 'in-progress') return t.progress;
    return t[status] || status;
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-intro">
        <div>
          <span className="admin-dashboard-kicker">{t.overview}</span>
          <p>KINEORA Super Admin</p>
        </div>
        <div className="admin-dashboard-date">
          <Clock3 size={16} />
          {new Date().toLocaleDateString(language === 'fr' ? 'fr-FR' : language === 'ar' ? 'ar' : 'en-GB', {
            day: 'numeric', month: 'long', year: 'numeric'
          })}
        </div>
      </div>

      <section className="admin-dashboard-stats">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article className="admin-dashboard-stat" key={card.label}>
              <div className={`admin-dashboard-stat-icon ${card.color}`}>
                <Icon size={21} />
              </div>
              <div className="admin-dashboard-stat-info">
                <span>{card.label}</span>
                <strong>{formatNumber(card.value)}</strong>
              </div>
              <TrendingUp className="admin-dashboard-trend" size={18} />
            </article>
          );
        })}
      </section>

      <section className="admin-dashboard-panel admin-dashboard-chart">
        <div className="admin-dashboard-panel-heading">
          <div>
            <h2>{t.activity}</h2>
            <p>{t.sessions} · July – December</p>
          </div>
          <span className="admin-dashboard-chart-legend">
            <i /> {t.sessions}
          </span>
        </div>

        <div className="admin-dashboard-bars">
          {usageStatistics.map((item) => (
            <div className="admin-dashboard-bar-column" key={item.month}>
              <strong>{formatNumber(item.sessions)}</strong>
              <div className="admin-dashboard-bar-track">
                <div
                  className="admin-dashboard-bar"
                  style={{ height: `${(item.sessions / 4500) * 100}%` }}
                />
              </div>
              <span>{item.month}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="admin-dashboard-bottom">
        <section className="admin-dashboard-panel">
          <div className="admin-dashboard-panel-heading">
            <div>
              <h2>{t.recentSupport}</h2>
              <p>{dashboardStats.pendingSupportRequests} {t.support.toLowerCase()}</p>
            </div>
            <button onClick={() => onNavigate('support')}>{t.viewAll}</button>
          </div>

          <div className="admin-dashboard-list">
            {latestRequests.map((request) => (
              <div className="admin-dashboard-list-row" key={request.id}>
                <div className="admin-dashboard-list-icon support">
                  <Headset size={17} />
                </div>
                <div className="admin-dashboard-list-main">
                  <strong>{request.subject}</strong>
                  <span>{request.requester} · {request.createdAt}</span>
                </div>
                <span className={`admin-dashboard-status ${request.status}`}>
                  {statusLabel(request.status)}
                </span>
              </div>
            ))}
            {latestRequests.length === 0 && <p className="admin-dashboard-empty">{t.noRequests}</p>}
          </div>
        </section>

        <section className="admin-dashboard-panel">
          <div className="admin-dashboard-panel-heading">
            <div>
              <h2>{t.recentSubs}</h2>
              <p>{dashboardStats.activeSubscriptions} {t.active.toLowerCase()}</p>
            </div>
            <button onClick={() => onNavigate('subscriptions')}>{t.viewAll}</button>
          </div>

          <div className="admin-dashboard-list">
            {latestSubscriptions.map((subscription) => (
              <div className="admin-dashboard-list-row" key={subscription.id}>
                <div className="admin-dashboard-list-icon subscription">
                  <CreditCard size={17} />
                </div>
                <div className="admin-dashboard-list-main">
                  <strong>{subscription.user}</strong>
                  <span>{subscription.plan} · {t.renewal}: {subscription.renewalDate}</span>
                </div>
                <span className={`admin-dashboard-status ${subscription.status}`}>
                  {statusLabel(subscription.status)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
