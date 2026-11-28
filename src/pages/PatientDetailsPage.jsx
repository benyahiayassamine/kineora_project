import { useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Pill } from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';

const LOG_KEY = 'kineora-exercise-completion';
const dayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function mondayFor(date) {
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

function readLog() {
  try {
    const value = JSON.parse(localStorage.getItem(LOG_KEY) || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

function normalizeExercises(items) {
  if (!items?.length) return [];
  return items.map((item) => typeof item === 'string'
    ? { name: item, sets: '', reps: '', duration: '', days: dayKeys }
    : { ...item, days: item.days || dayKeys });
}

function exerciseTrackingKey(exercise) {
  return exercise.id || exercise.name;
}

export default function PatientDetailsPage({ patient, onBack }) {
  const { t, language } = usePreferences();
  const progress = patient.progressPercent ?? patient.progress ?? 0;
  const week = patient.currentWeek ?? patient.week ?? 1;
  const totalWeeks = patient.totalWeeks ?? patient.total ?? 1;
  const adherence = patient.adherencePercent ?? progress;
  const exercises = normalizeExercises(patient.exercises);
  const [weekStart, setWeekStart] = useState(() => mondayFor(new Date()));
  const [completionLog, setCompletionLog] = useState(readLog);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + index);
    return day;
  }), [weekStart]);
  const exercisesByDay = weekDays.map((day) => ({
    day,
    exercises: exercises.filter((exercise) => (exercise.days || dayKeys).includes(dayKeys[(day.getDay() + 6) % 7])),
  }));
  const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB';
  const completedCount = exercisesByDay.reduce((total, entry) => {
    const day = entry.day;
    const dayLog = completionLog[patient.id]?.[dateKey(day)] || {};
    return total + entry.exercises.filter((exercise) => dayLog[exerciseTrackingKey(exercise)]).length;
  }, 0);
  const plannedCount = exercisesByDay.reduce((total, entry) => total + entry.exercises.length, 0);
  const completionPercent = plannedCount ? Math.round((completedCount / plannedCount) * 100) : 0;

  function moveWeek(offset) {
    setWeekStart((current) => {
      const next = new Date(current);
      next.setDate(next.getDate() + offset * 7);
      return next;
    });
  }

  function toggleExercise(day, exerciseKey) {
    const key = dateKey(day);
    setCompletionLog((current) => {
      const patientLog = current[patient.id] || {};
      const dayLog = patientLog[key] || {};
      const updatedDay = { ...dayLog, [exerciseKey]: !dayLog[exerciseKey] };
      if (!updatedDay[exerciseKey]) delete updatedDay[exerciseKey];
      const updated = {
        ...current,
        [patient.id]: { ...patientLog, [key]: updatedDay },
      };
      try {
        localStorage.setItem(LOG_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('Could not save exercise tracking:', error);
      }
      return updated;
    });
  }

  const rangeFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
  const medication = patient.medication?.trim();

  return (
    <section className="patient-details-page">
      <button className="back-button" type="button" onClick={onBack}>
        <ArrowLeft size={16} /> {t.patients}
      </button>

      <article className="patient-details-card">
        <div className="patient-modal-heading">
          <span className="patient-avatar">{patient.avatar}</span>
          <div>
            <strong className="sensitive-data">{patient.name}</strong>
            <small>{t.patientLabel}: <span className="guardian-sensitive-data">{patient.guardian}</span></small>
          </div>
        </div>

        <span className="status private-health-data">
          {patient.conditionKey ? t[patient.conditionKey] || patient.conditionKey : patient.condition}
        </span>

        <p className="modal-progress-label">
          <span>{t.week} {week} {t.of} {totalWeeks}</span>
          <strong>{progress}%</strong>
        </p>
        <div className="progress"><span style={{ width: `${progress}%` }} /></div>

        <p className="modal-progress-label">
          <span>{t.adherence}</span>
          <strong>{adherence}%</strong>
        </p>
        <div className="progress"><span style={{ width: `${adherence}%` }} /></div>

        <section className="detail-exercises">
          <h4>{t.weeklyPatientReport || 'Weekly patient report'}</h4>
          <div className="patient-report-week-picker">
            <button type="button" onClick={() => moveWeek(-1)} aria-label={t.previousWeek || 'Previous week'}>
              <ChevronLeft size={17} />
            </button>
            <strong>{rangeFormat.format(weekDays[0])} – {rangeFormat.format(weekDays[6])}</strong>
            <button type="button" onClick={() => moveWeek(1)} aria-label={t.nextWeek || 'Next week'}>
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="patient-report-summary">
            <div><strong>{exercises.length}</strong><span>{t.dailyExercises || 'Daily exercises'}</span></div>
            <div><strong>{completedCount}/{plannedCount}</strong><span>{t.exercisesCompleted || 'Exercises completed'}</span></div>
            <div><strong>{completionPercent}%</strong><span>{t.weeklyCompletion || 'Weekly completion'}</span></div>
          </div>

          <h5 className="patient-report-subheading">{t.dailyProgram || 'Daily program'}</h5>
          {exercises.length ? (
            <div className="patient-report-exercises">
              {exercises.map((exercise, index) => (
                <div className="patient-report-exercise private-health-data" key={`${exercise.name}-${index}`}>
                  <strong>{exercise.name}</strong>
                  <span>
                    {exercise.sets ? `${exercise.sets} ${t.sets || 'sets'} · ` : ''}
                    {exercise.reps ? `${exercise.reps} ${t.reps || 'reps'}` : t.noRepetitionInfo || 'No repetition details'}
                    {exercise.duration ? ` · ${exercise.duration} ${t.durationMin || 'min'}` : ''}
                  </span>
                  <small className="patient-report-exercise-days">
                    {(exercise.days || dayKeys).map((day) => t[day]).join(' · ')}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <p className="patient-report-empty">{t.noExercisesInPlan || 'No exercises have been added to this patient’s plan yet.'}</p>
          )}

          <h5 className="patient-report-subheading">{t.exerciseTracking || 'Exercise tracking'}</h5>
          {exercises.length ? (
            <div className="patient-report-day-list">
              {weekDays.map((day, dayIndex) => {
                const scheduledExercises = exercisesByDay[dayIndex].exercises;
                const dayLog = completionLog[patient.id]?.[dateKey(day)] || {};
                const done = scheduledExercises.filter((exercise) => dayLog[exerciseTrackingKey(exercise)]).length;
                return (
                  <details className="patient-report-day" key={dateKey(day)} open={dayIndex === 0}>
                    <summary>
                      <span>{t[dayKeys[dayIndex]]} · {rangeFormat.format(day)}</span>
                      <strong>{done}/{scheduledExercises.length} {t.done || 'done'}</strong>
                    </summary>
                    <div className="patient-report-day-exercises">
                      {scheduledExercises.length ? scheduledExercises.map((exercise) => {
                        const trackingKey = exerciseTrackingKey(exercise);
                        const checked = Boolean(dayLog[trackingKey]);
                        const isFutureDay = dateKey(day) > dateKey(new Date());
                        return (
                          <button
                            type="button"
                            className={`patient-report-check ${checked ? 'is-done' : ''}`}
                            key={`${dateKey(day)}-${trackingKey}`}
                            onClick={() => toggleExercise(day, trackingKey)}
                            disabled={isFutureDay}
                          >
                            <span className="patient-report-checkbox">{checked && <Check size={13} />}</span>
                            <span>{exercise.name}</span>
                          </button>
                        );
                      }) : <p className="patient-report-empty">{t.noExercisesScheduledToday || 'No exercises are scheduled for this day.'}</p>}
                    </div>
                  </details>
                );
              })}
            </div>
          ) : null}

          <h5 className="patient-report-subheading">{t.medicationLabel || 'Medication'}</h5>
          <div className="patient-report-medication private-health-data">
            <Pill size={18} />
            {medication ? (
              <div><strong>{medication}</strong><span>{patient.medicationDosage || t.noDosageDetails || 'Dosage not specified'}</span></div>
            ) : <span>{t.noMedicationListed || 'No medication listed in the patient plan.'}</span>}
          </div>
          <p className="patient-report-note">{t.exerciseTrackingNote || 'Exercise completion is recorded manually here for this patient and week.'}</p>
        </section>

        <button className="export-pdf-button" type="button" onClick={() => window.print()}>
          📄 {t.exportPdf || 'Export PDF'}
        </button>
      </article>
    </section>
  );
}
