import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays, Clock3, UserRound, Plus, Check, CheckCircle2, ClipboardList, Search, Filter,
  Pencil, Trash2, X, CalendarClock
} from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';
import { loadClinicAppointments } from '../utils/clinicAppointments.js';

const STORAGE_KEY = 'kineora_appointments';

function getDateString(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function loadAppointments() {
  return loadClinicAppointments();
}

function formatDateParts(dateString, language) {
  const date = new Date(`${dateString}T12:00:00`);
  const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB';
  const parts = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

const emptyForm = {
  patientName: '',
  date: getDateString(),
  time: '09:00',
  typeKey: 'checkup',
};

export default function Appointments() {
  const { t, language } = usePreferences();
  const [appointments, setAppointments] = useState(loadAppointments);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    } catch (error) {
      console.error('Could not save appointments:', error);
    }
  }, [appointments]);

  const today = getDateString();

  const todayAppointments = useMemo(
    () => appointments
      .filter((item) => item.date === today)
      .sort((a, b) => a.time.localeCompare(b.time)),
    [appointments, today]
  );

  const upcomingAppointments = useMemo(
    () => appointments
      .filter((item) => item.date > today)
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),
    [appointments, today]
  );

  const completedCount = useMemo(
    () => appointments.filter((item) => item.statusKey === 'completed').length,
    [appointments],
  );
  const filteredAppointments = useMemo(() => appointments
    .filter((item) => !dateFilter || item.date === dateFilter)
    .filter((item) => statusFilter === 'all' || item.statusKey === statusFilter)
    .filter((item) => (item.patientName || '').toLowerCase().includes(searchTerm.trim().toLowerCase()))
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),
  [appointments, dateFilter, searchTerm, statusFilter]);

  function openAddModal() {
    setEditingId(null);
    setFormData({ ...emptyForm, date: getDateString() });
    setModalOpen(true);
  }

  function openEditModal(appointment) {
    setEditingId(appointment.id);
    setFormData({
      patientName: appointment.patientName,
      date: appointment.date,
      time: appointment.time,
      typeKey: appointment.typeKey,
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const cleanName = formData.patientName.trim();
    if (!cleanName || !formData.date || !formData.time) return;

    if (editingId) {
      setAppointments((current) =>
        current.map((item) =>
          item.id === editingId
            ? { ...item, ...formData, patientName: cleanName }
            : item
        )
      );
    } else {
      setAppointments((current) => [
        ...current,
        {
          id: `APT-${Date.now()}`,
          ...formData,
          patientName: cleanName,
          statusKey: 'pending',
        },
      ]);
    }

    closeModal();
  }

  function confirmAppointment(id) {
    setAppointments((current) =>
      current.map((item) =>
        item.id === id ? { ...item, statusKey: 'confirmed' } : item
      )
    );
  }

  function completeAppointment(id) {
    setAppointments((current) => current.map((item) => (
      item.id === id ? { ...item, statusKey: 'completed' } : item
    )));
  }

  function deleteAppointment(id) {
    const confirmed = window.confirm(
      t.deleteAppointmentConfirm || 'Are you sure you want to delete this appointment?'
    );
    if (!confirmed) return;
    setAppointments((current) => current.filter((item) => item.id !== id));
  }

  function renderAppointment(item, canMarkComplete = false) {
    const dateParts = formatDateParts(item.date, language);
    return (
      <tr key={item.id} className={`appointment-table-row ${item.statusKey}`}>
        <td className="appointment-table-date"><span className="appointment-table-date-icon"><CalendarDays size={16} /></span><span><strong>{dateParts.day} {dateParts.month} {dateParts.year}</strong></span></td>
        <td><span className="appointment-table-patient"><span className="appointment-table-patient-icon"><UserRound size={16} /></span><span className="appointment-table-patient-copy"><bdi className="sensitive-data">{item.patientName}</bdi><small>{t[item.typeKey] || item.typeKey}</small></span></span></td>
        <td><span className="appointment-table-time"><Clock3 size={15} /><bdi>{item.time}</bdi></span></td>
        <td><span className={`appointment-card-status ${item.statusKey}`}>{t[item.statusKey] || item.statusKey}</span></td>
        <td className="appointment-table-actions-cell">
          {item.statusKey !== 'completed' && <div className="appointment-card-actions">
            {canMarkComplete && (
              <button
                type="button"
                className="appointment-confirm-btn"
                onClick={() => completeAppointment(item.id)}
              >
                <Check size={15} />
                {t.markVisitCompleted}
              </button>
            )}
            {item.statusKey === 'pending' && (
              <button
                type="button"
                className="appointment-confirm-btn"
                onClick={() => confirmAppointment(item.id)}
              >
                <Check size={15} />
                {t.confirm || 'Confirm'}
              </button>
            )}
            <button
              type="button"
              className="appointment-reschedule-btn"
              onClick={() => openEditModal(item)}
            >
              <Pencil size={14} />
              {t.reschedule || 'Reschedule'}
            </button>
            <button
              type="button"
              className="appointment-delete-btn"
              onClick={() => deleteAppointment(item.id)}
              aria-label={t.deleteAppointment || 'Delete appointment'}
              title={t.deleteAppointment || 'Delete appointment'}
            >
              <Trash2 size={16} />
            </button>
          </div>}
        </td>
      </tr>
    );
  }

  return (
    <main className={`appointments-page ${language === 'ar' ? 'rtl' : ''}`}>
      <div className="appointments-heading">
        <div>
          <h1>{t.appointments || 'Appointments'}</h1>
          <p>{t.appointmentsSubtitle || 'Manage and organize your patient appointments.'}</p>
        </div>
        <button type="button" className="add-appointment-btn" onClick={openAddModal}>
          <Plus size={18} />
          {t.addAppointment || 'Add appointment'}
        </button>
      </div>

      <section className="appointments-overview" aria-label={t.appointments || 'Appointments overview'}>
        <article className="appointments-overview-card today-stat">
          <span className="appointments-overview-icon"><CalendarDays size={20} /></span>
          <div><strong>{todayAppointments.length}</strong><span>{t.today || 'Today'}</span></div>
          <small>{t.appointments || 'Appointments'}</small>
        </article>
        <article className="appointments-overview-card upcoming">
          <span className="appointments-overview-icon"><Clock3 size={20} /></span>
          <div><strong>{upcomingAppointments.length}</strong><span>{t.upcoming || 'Upcoming'}</span></div>
          <small>{t.appointments || 'Appointments'}</small>
        </article>
        <article className="appointments-overview-card completed">
          <span className="appointments-overview-icon"><CheckCircle2 size={20} /></span>
          <div><strong>{completedCount}</strong><span>{t.completed || 'Completed'}</span></div>
          <small>{t.appointments || 'Appointments'}</small>
        </article>
        <article className="appointments-overview-card total">
          <span className="appointments-overview-icon"><ClipboardList size={20} /></span>
          <div><strong>{appointments.length}</strong><span>{t.totalAppointments || (language === 'fr' ? 'Au total' : language === 'ar' ? 'المجموع' : 'Total')}</span></div>
          <small>{t.appointments || 'Appointments'}</small>
        </article>
      </section>

      <section className="appointments-table-panel">
        <div className="appointments-table-title-row">
          <div><span className="appointments-heading-mark" /><div><h2>{t.allAppointments || (language === 'fr' ? 'Tous les rendez-vous' : language === 'ar' ? 'كل المواعيد' : 'All appointments')}</h2><p>{filteredAppointments.length} {t.appointments || 'appointments'}</p></div></div>
        </div>
        <div className="appointments-table-toolbar">
          <label className="appointments-search"><Search size={16} /><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder={t.searchPatient || 'Search patient'} /></label>
          <label className="appointments-filter appointments-date-filter"><CalendarDays size={15} /><span>{t.selectDate || (language === 'fr' ? 'Choisir une date' : language === 'ar' ? 'اختاري التاريخ' : 'Select date')}</span><input aria-label={t.selectDate || (language === 'fr' ? 'Choisir une date' : language === 'ar' ? 'اختاري التاريخ' : 'Select date')} type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} /></label>
          <label className="appointments-filter"><Filter size={15} /><select aria-label={t.status || 'Status'} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">{t.allStatuses || (language === 'fr' ? 'Tous les statuts' : language === 'ar' ? 'كل الحالات' : 'All statuses')}</option><option value="pending">{t.pending}</option><option value="confirmed">{t.confirmed}</option><option value="completed">{t.completed}</option></select></label>
          {(dateFilter || statusFilter !== 'all' || searchTerm) && <button type="button" className="appointments-clear-filters" onClick={() => { setDateFilter(''); setStatusFilter('all'); setSearchTerm(''); }}>{t.clearFilters || (language === 'fr' ? 'Effacer' : language === 'ar' ? 'مسح الفلاتر' : 'Clear filters')}</button>}
        </div>
        <div className="appointments-table-scroll">
          <table className="appointments-table">
            <thead><tr><th>{t.date || 'Date'}</th><th>{t.patientName || 'Patient'}</th><th>{t.time || 'Time'}</th><th>{t.status || 'Status'}</th><th>{t.actions || (language === 'fr' ? 'Actions' : language === 'ar' ? 'الإجراءات' : 'Actions')}</th></tr></thead>
            <tbody>{filteredAppointments.length ? filteredAppointments.map((item) => renderAppointment(item, item.date <= today)) : <tr><td className="appointments-table-empty" colSpan="5">{t.noAppointmentsFound || (language === 'fr' ? 'Aucun rendez-vous trouvé.' : language === 'ar' ? 'لم يتم العثور على مواعيد.' : 'No appointments found.')}</td></tr>}</tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className="appointment-modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeModal();
        }}>
          <section
            className="appointment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-modal-title"
          >
            <div className="appointment-modal-heading">
              <div>
                <span className="appointment-modal-icon"><CalendarClock size={21} /></span>
                <h2 id="appointment-modal-title">
                  {editingId
                    ? (t.rescheduleAppointment || 'Reschedule appointment')
                    : (t.addAppointment || 'Add appointment')}
                </h2>
              </div>
              <button type="button" className="appointment-modal-close" onClick={closeModal} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                {t.patientName || 'Patient name'}
                <input
                  type="text"
                  value={formData.patientName}
                  onChange={(event) => setFormData({ ...formData, patientName: event.target.value })}
                  placeholder={t.enterPatientName || 'Enter patient name'}
                  required
                />
              </label>

              <div className="appointment-form-row">
                <label>
                  {t.date || 'Date'}
                  <input
                    type="date"
                    value={formData.date}
                    min={getDateString()}
                    onChange={(event) => setFormData({ ...formData, date: event.target.value })}
                    required
                  />
                </label>
                <label>
                  {t.time || 'Time'}
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(event) => setFormData({ ...formData, time: event.target.value })}
                    required
                  />
                </label>
              </div>

              <label>
                {t.appointmentType || 'Appointment type'}
                <select
                  value={formData.typeKey}
                  onChange={(event) => setFormData({ ...formData, typeKey: event.target.value })}
                >
                  <option value="checkup">{t.checkup || 'Check-up'}</option>
                  <option value="xray">{t.xray || 'X-ray'}</option>
                  <option value="teleconsultation">{t.teleconsultation || 'Teleconsultation'}</option>
                </select>
              </label>

              <div className="appointment-modal-actions">
                <button type="button" className="appointment-cancel-btn" onClick={closeModal}>
                  {t.cancel || 'Cancel'}
                </button>
                <button type="submit" className="appointment-save-btn">
                  {editingId ? (t.saveChanges || 'Save changes') : (t.addAppointment || 'Add appointment')}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
