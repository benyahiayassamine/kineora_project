import { useMemo, useState } from 'react';
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  UsersRound,
} from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';
import { downloadPdf } from '../utils/downloadPdf.js';
import { loadClinicAppointments } from '../utils/clinicAppointments.js';

const serviceKeys = ['checkup', 'xray', 'teleconsultation'];

function toDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getWeekDates() {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
}

function formatWeekRange(dates, language) {
  const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB';
  const format = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
  return `${format.format(dates[0])} – ${format.format(dates[6])}`;
}

export default function ReportsPage() {
  const { t, language } = usePreferences();
  const [appointments] = useState(loadClinicAppointments);
  const weekDates = useMemo(() => getWeekDates(), []);
  const weekStart = toDateKey(weekDates[0]);
  const weekEnd = toDateKey(weekDates[6]);

  const weeklyAppointments = appointments.filter(
    (item) => item.date >= weekStart && item.date <= weekEnd,
  );
  const completedVisits = weeklyAppointments
    .filter((item) => item.statusKey === 'completed')
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  const uniquePatients = new Set(
    completedVisits.map((item) => item.patientName.trim().toLocaleLowerCase()),
  );
  const serviceCounts = serviceKeys.map((key) => ({
    key,
    label: t[key],
    count: completedVisits.filter((item) => item.typeKey === key).length,
  }));
  const dailyVisits = weekDates.map((date) => {
    const dateKey = toDateKey(date);
    return {
      dateKey,
      day: t[['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][date.getDay() === 0 ? 6 : date.getDay() - 1]],
      count: completedVisits.filter((item) => item.date === dateKey).length,
    };
  });
  const maxDailyVisits = Math.max(1, ...dailyVisits.map((item) => item.count));

  function exportClinicPdf() {
    return downloadPdf({
      title: t.weeklyClinicReport,
      filename: 'kineora-weekly-clinic-report',
      language,
      sections: [
        { title: t.clinicActivityReport, lines: [`${t.clinicReportPeriod || t.thisWeek}: ${formatWeekRange(weekDates, language)}`, `${t.patientsReceived}: ${uniquePatients.size}`, `${t.completedVisits}: ${completedVisits.length}`, `${t.appointmentsBooked}: ${weeklyAppointments.length}`] },
        { title: t.weeklyVisits, lines: dailyVisits.map((item) => `${item.day}: ${item.count} ${t.visits}`) },
        { title: t.servicesPerformed, lines: serviceCounts.map((service) => `${service.label}: ${service.count}`) },
        { title: t.weeklyVisitLog, lines: completedVisits.length
          ? completedVisits.map((visit) => `${new Intl.DateTimeFormat(language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB', { day: '2-digit', month: 'short' }).format(new Date(`${visit.date}T12:00:00`))} · ${visit.patientName} · ${t[visit.typeKey] || visit.typeKey} · ${visit.time}`)
          : [t.noCompletedVisits] },
      ],
    });
  }

  return (
    <section className="clinic-report-page">
      <header className="clinic-report-heading">
        <div>
          <span className="clinic-report-eyebrow"><CalendarDays size={15} /> {t.weeklyClinicReport}</span>
          <h1>{t.clinicActivityReport}</h1>
          <p>{t.clinicActivitySubtitle}</p>
        </div>
        <div className="clinic-report-heading-actions">
          <span className="clinic-report-period">{formatWeekRange(weekDates, language)}</span>
          <button type="button" className="clinic-report-export" onClick={exportClinicPdf}>
            <Download size={16} /> {t.exportPdf}
          </button>
        </div>
      </header>

      <div className="clinic-report-stats">
        <article className="clinic-report-stat">
          <span className="clinic-report-stat-icon"><UsersRound size={19} /></span>
          <div><small>{t.patientsReceived}</small><strong>{uniquePatients.size}</strong></div>
          <span className="clinic-report-stat-note">{t.uniquePatients}</span>
        </article>
        <article className="clinic-report-stat">
          <span className="clinic-report-stat-icon violet"><CheckCircle2 size={19} /></span>
          <div><small>{t.completedVisits}</small><strong>{completedVisits.length}</strong></div>
          <span className="clinic-report-stat-note">{t.thisWeek}</span>
        </article>
        <article className="clinic-report-stat">
          <span className="clinic-report-stat-icon green"><ClipboardList size={19} /></span>
          <div><small>{t.appointmentsBooked}</small><strong>{weeklyAppointments.length}</strong></div>
          <span className="clinic-report-stat-note">{t.thisWeek}</span>
        </article>
      </div>

      <div className="clinic-report-grid">
        <article className="clinic-report-panel clinic-report-weekly-panel">
          <div className="clinic-report-panel-heading">
            <div>
              <span className="clinic-report-panel-icon"><Activity size={17} /></span>
              <div><h2>{t.weeklyVisits}</h2><p>{t.completedVisitsByDay}</p></div>
            </div>
            <strong>{completedVisits.length} <small>{t.visits}</small></strong>
          </div>

          <div className="clinic-report-chart" aria-label={t.weeklyVisits}>
            {dailyVisits.map((item) => (
              <div className="clinic-report-chart-day" key={item.dateKey}>
                <strong>{item.count}</strong>
                <div className="clinic-report-chart-track">
                  <span style={{ height: `${Math.max(item.count ? 12 : 4, (item.count / maxDailyVisits) * 100)}%` }} />
                </div>
                <small>{item.day}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="clinic-report-panel clinic-report-services-panel">
          <div className="clinic-report-panel-heading">
            <div>
              <span className="clinic-report-panel-icon violet"><ClipboardList size={17} /></span>
              <div><h2>{t.servicesPerformed}</h2><p>{t.completedServicesThisWeek}</p></div>
            </div>
          </div>
          <div className="clinic-report-services">
            {serviceCounts.map((service) => (
              <div className="clinic-report-service-row" key={service.key}>
                <span>{service.label}</span>
                <strong>{service.count}</strong>
              </div>
            ))}
          </div>
        </article>
      </div>

      <article className="clinic-report-panel clinic-report-visits-panel">
        <div className="clinic-report-panel-heading">
          <div>
            <span className="clinic-report-panel-icon green"><CheckCircle2 size={17} /></span>
            <div><h2>{t.weeklyVisitLog}</h2><p>{t.completedVisitLogSubtitle}</p></div>
          </div>
          <strong>{completedVisits.length}</strong>
        </div>

        {completedVisits.length ? (
          <div className="clinic-report-visit-list">
            {completedVisits.map((visit) => (
              <div className="clinic-report-visit-row" key={visit.id}>
                <span className="clinic-report-visit-date">
                  {new Intl.DateTimeFormat(language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB', { day: '2-digit', month: 'short' }).format(new Date(`${visit.date}T12:00:00`))}
                </span>
                <strong><bdi className="sensitive-data">{visit.patientName}</bdi></strong>
                <span>{t[visit.typeKey] || visit.typeKey}</span>
                <time>{visit.time}</time>
              </div>
            ))}
          </div>
        ) : (
          <p className="clinic-report-empty">{t.noCompletedVisits}</p>
        )}
      </article>
    </section>
  );
}
