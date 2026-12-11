import { useMemo } from 'react';
import { usageStatistics } from './data/mockData.js';
import usePreferences from '../hooks/usePreferences.js';

const translations = {
  en: {
    title: 'Usage Statistics',
    subtitle: 'Track user growth and platform activity over time.',
    totalUsers: 'Total Users',
    totalSessions: 'Total Sessions',
    userGrowth: 'User Growth',
    avgSessions: 'Average Sessions / Month',
    usersTrend: 'User Growth',
    sessionsTrend: 'Platform Sessions',
    usersDescription: 'Number of registered users per month.',
    sessionsDescription: 'Number of sessions per month.',
    users: 'Users',
    sessions: 'Sessions',
    from: 'from July to December',
    months: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
  fr: {
    title: "Statistiques d'utilisation",
    subtitle: "Suivez l'évolution des utilisateurs et l'activité de la plateforme.",
    totalUsers: 'Utilisateurs totaux',
    totalSessions: 'Sessions totales',
    userGrowth: 'Croissance des utilisateurs',
    avgSessions: 'Moyenne des sessions / mois',
    usersTrend: 'Évolution des utilisateurs',
    sessionsTrend: 'Sessions de la plateforme',
    usersDescription: "Nombre d'utilisateurs inscrits chaque mois.",
    sessionsDescription: 'Nombre de sessions chaque mois.',
    users: 'Utilisateurs',
    sessions: 'Sessions',
    from: 'de juillet à décembre',
    months: ['Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
  },
  ar: {
    title: 'إحصائيات الاستخدام',
    subtitle: 'تابع نمو المستخدمين ونشاط المنصة مع مرور الوقت.',
    totalUsers: 'إجمالي المستخدمين',
    totalSessions: 'إجمالي الجلسات',
    userGrowth: 'نمو المستخدمين',
    avgSessions: 'متوسط الجلسات / الشهر',
    usersTrend: 'تطور عدد المستخدمين',
    sessionsTrend: 'جلسات المنصة',
    usersDescription: 'عدد المستخدمين المسجلين في كل شهر.',
    sessionsDescription: 'عدد الجلسات في كل شهر.',
    users: 'المستخدمون',
    sessions: 'الجلسات',
    from: 'من جويلية إلى ديسمبر',
    months: ['جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  },
};

function formatNumber(value, language) {
  return new Intl.NumberFormat(
    language === 'fr' ? 'fr-FR' : language === 'ar' ? 'ar-DZ' : 'en-US'
  ).format(value);
}

function TrendChart({ data, dataKey, label, colorClass, months, language }) {
  const maxValue = Math.max(...data.map((item) => item[dataKey]));

  return (
    <div className="admin-stat-chart">
      <div className="admin-stat-chart-bars">
        {data.map((item, index) => {
          const value = item[dataKey];
          const height = Math.max((value / maxValue) * 100, 4);

          return (
            <div className="admin-stat-chart-column" key={item.month}>
              <strong className="admin-stat-bar-value">
                {formatNumber(value, language)}
              </strong>
              <div className="admin-stat-bar-area">
                <div
                  className={`admin-stat-bar ${colorClass}`}
                  style={{ height: `${height}%` }}
                  title={`${label}: ${formatNumber(value, language)}`}
                />
              </div>
              <span className="admin-stat-month">{months[index]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function StatisticsPage() {
  const { language } = usePreferences();
  const t = translations[language] || translations.en;

  const summary = useMemo(() => {
    const first = usageStatistics[0];
    const latest = usageStatistics[usageStatistics.length - 1];
    const totalSessions = usageStatistics.reduce(
      (sum, item) => sum + item.sessions,
      0
    );
    const growth = first.users
      ? ((latest.users - first.users) / first.users) * 100
      : 0;

    return {
      users: latest.users,
      sessions: totalSessions,
      growth: growth.toFixed(1),
      average: Math.round(totalSessions / usageStatistics.length),
    };
  }, []);

  return (
    <div className="admin-statistics-page">
      <header className="admin-statistics-heading">
        <div>
          <span className="admin-eyebrow">KINEORA / SUPER ADMIN</span>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <span className="admin-statistics-period">{t.from}</span>
      </header>

      <section className="admin-statistics-cards">
        <article className="admin-statistics-card">
          <div className="admin-statistics-card-icon users">U</div>
          <div>
            <span>{t.totalUsers}</span>
            <strong>{formatNumber(summary.users, language)}</strong>
          </div>
        </article>

        <article className="admin-statistics-card">
          <div className="admin-statistics-card-icon sessions">S</div>
          <div>
            <span>{t.totalSessions}</span>
            <strong>{formatNumber(summary.sessions, language)}</strong>
          </div>
        </article>

        <article className="admin-statistics-card">
          <div className="admin-statistics-card-icon growth">↗</div>
          <div>
            <span>{t.userGrowth}</span>
            <strong>+{summary.growth}%</strong>
          </div>
        </article>

        <article className="admin-statistics-card">
          <div className="admin-statistics-card-icon average">A</div>
          <div>
            <span>{t.avgSessions}</span>
            <strong>{formatNumber(summary.average, language)}</strong>
          </div>
        </article>
      </section>

      <section className="admin-statistics-charts">
        <article className="admin-statistics-panel">
          <div className="admin-statistics-panel-heading">
            <div>
              <h3>{t.usersTrend}</h3>
              <p>{t.usersDescription}</p>
            </div>
            <span className="admin-statistics-legend users">
              <i /> {t.users}
            </span>
          </div>
          <TrendChart
            data={usageStatistics}
            dataKey="users"
            label={t.users}
            colorClass="users"
            months={t.months}
            language={language}
          />
        </article>

        <article className="admin-statistics-panel">
          <div className="admin-statistics-panel-heading">
            <div>
              <h3>{t.sessionsTrend}</h3>
              <p>{t.sessionsDescription}</p>
            </div>
            <span className="admin-statistics-legend sessions">
              <i /> {t.sessions}
            </span>
          </div>
          <TrendChart
            data={usageStatistics}
            dataKey="sessions"
            label={t.sessions}
            colorClass="sessions"
            months={t.months}
            language={language}
          />
        </article>
      </section>
    </div>
  );
}
