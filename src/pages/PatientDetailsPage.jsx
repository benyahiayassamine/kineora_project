import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Bone,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  HeartPulse,
  Mail,
  MessageCircle,
  Pill,
  Phone,
  Ruler,
  ScanLine,
} from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';
import { useDoctorProfile } from '../hooks/useDoctorProfile.js';
import { downloadPdf } from '../utils/downloadPdf.js';

const EXERCISE_LOG_KEY = 'kineora-exercise-completion';
const QUESTION_LOG_KEY = 'kineora-patient-checkins';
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

function readExerciseLog() {
  try {
    const value = JSON.parse(localStorage.getItem(EXERCISE_LOG_KEY) || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

function readQuestionLog() {
  try {
    const value = JSON.parse(localStorage.getItem(QUESTION_LOG_KEY) || '{}');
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

function exerciseScheduledOn(exercise, day) {
  return exercise.scheduleByDay
    ? Boolean(exercise.scheduleByDay[day])
    : (exercise.days || dayKeys).includes(day);
}

function exerciseDetailsOn(exercise, day) {
  return exercise.scheduleByDay?.[day] || exercise;
}

function questionScheduledOnDate(question, date) {
  const day = dayKeys[(date.getDay() + 6) % 7];
  if (Array.isArray(question.days)) return question.days.includes(day);
  return question.frequency === 'daily' || day === 'mon';
}

export default function PatientDetailsPage({ patient, onBack }) {
  const { t, language } = usePreferences();
  const { doctor } = useDoctorProfile();
  const specialty = String(doctor.specialty || '').toLowerCase();
  const isPhysicalTherapist = specialty.includes('physical') || specialty.includes('kiné') || specialty.includes('kine') || specialty.includes('معالج');
  const isDoctor = !isPhysicalTherapist;
  const progress = patient.progressPercent ?? patient.progress ?? 0;
  const week = patient.currentWeek ?? patient.week ?? 1;
  const totalWeeks = patient.totalWeeks ?? patient.total ?? 1;
  const medication = patient.medication?.trim();
  const exercises = normalizeExercises(patient.exercises);
  const [weekStart, setWeekStart] = useState(() => mondayFor(new Date()));
  const [completionLog, setCompletionLog] = useState(readExerciseLog);
  const [questionLog, setQuestionLog] = useState(readQuestionLog);
  useEffect(() => {
    const refreshTracking = (event) => {
      if (!event.key || event.key === EXERCISE_LOG_KEY) setCompletionLog(readExerciseLog());
      if (!event.key || event.key === QUESTION_LOG_KEY) setQuestionLog(readQuestionLog());
    };
    window.addEventListener('storage', refreshTracking);
    return () => window.removeEventListener('storage', refreshTracking);
  }, []);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + index);
    return day;
  }), [weekStart]);
  const exercisesByDay = weekDays.map((day) => ({
    day,
    exercises: exercises.filter((exercise) => exerciseScheduledOn(exercise, dayKeys[(day.getDay() + 6) % 7])),
  }));
  const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB';
  const rangeFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
  const completedCount = exercisesByDay.reduce((total, entry) => {
    const dayLog = completionLog[patient.id]?.[dateKey(entry.day)] || {};
    return total + entry.exercises.filter((exercise) => dayLog[exerciseTrackingKey(exercise)]).length;
  }, 0);
  const plannedCount = exercisesByDay.reduce((total, entry) => total + entry.exercises.length, 0);
  const completionPercent = plannedCount ? Math.round((completedCount / plannedCount) * 100) : 0;
  const todayKey = dateKey(new Date());
  const todayQuestions = (patient.questions || []).filter((question) => questionScheduledOnDate(question, new Date()));
  const todayAnswers = questionLog[patient.id]?.[todayKey] || {};
  const viewedWeekStartKey = dateKey(weekDays[0]);
  const viewedWeekEndKey = dateKey(weekDays[6]);
  const currentTreatmentWeekStartKey = dateKey(mondayFor(new Date()));
  const currentTreatmentWeekEnd = new Date(`${currentTreatmentWeekStartKey}T12:00:00`);
  currentTreatmentWeekEnd.setDate(currentTreatmentWeekEnd.getDate() + 6);
  const currentTreatmentWeekEndKey = dateKey(currentTreatmentWeekEnd);
  const weekAnswers = Object.entries(questionLog[patient.id] || {})
    .filter(([day]) => day >= viewedWeekStartKey && day <= viewedWeekEndKey)
    .sort(([first], [second]) => first.localeCompare(second));
  const currentTreatmentWeekAnswers = Object.entries(questionLog[patient.id] || {})
    .filter(([day]) => day >= currentTreatmentWeekStartKey && day <= currentTreatmentWeekEndKey)
    .sort(([first], [second]) => first.localeCompare(second));
  const examLines = patient.exams?.length
    ? patient.exams.map((exam) => `${exam.name}: ${exam.status === 'done' ? t.examDone || 'Done' : t.examNotDone || 'Not done'}${exam.status === 'done' && exam.location ? ` — ${exam.location}` : ''}`)
    : [t.notProvided || 'Not provided'];
  const surgeryStatus = patient.fractureSurgery === 'yes'
    ? t.yes || 'Yes'
    : patient.fractureSurgery === 'no' ? t.no || 'No' : t.notSpecified || 'Not specified';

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
      const updated = { ...current, [patient.id]: { ...patientLog, [key]: updatedDay } };
      try {
        localStorage.setItem(EXERCISE_LOG_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('Could not save exercise tracking:', error);
      }
      return updated;
    });
  }

  function exportPatientPdf() {
    return downloadPdf({
      title: t.patientProfile || 'Patient medical profile',
      filename: `kineora-patient-${String(patient.name || 'profile').replace(/[^\p{L}\p{N}-]+/gu, '-')}`,
      language,
      sections: [
        { title: t.patientName || 'Patient name', lines: [patient.name, ...(patient.email ? [`${t.email}: ${patient.email}`] : []), ...(patient.phone ? [`${t.phoneNumber}: ${patient.phone}`] : []), ...(patient.guardian ? [`${t.guardianLabel || 'Guardian'}: ${patient.guardian}`] : []), `${t.conditionLabel || 'Condition'}: ${patient.conditionKey ? t[patient.conditionKey] || patient.conditionKey : patient.condition || '—'}`] },
        { title: t.patientMeasurements || 'Measurements', lines: [`${t.heightCm || 'Height (cm)'}: ${patient.height || t.notProvided || 'Not provided'}`, `${t.weightKg || 'Weight (kg)'}: ${patient.weight || t.notProvided || 'Not provided'}`, `${t.week || 'Week'}: ${week} ${t.of || 'of'} ${totalWeeks}`, `${t.progress || 'Progress'}: ${progress}%`] },
        { title: t.medicationLabel || 'Medication', lines: [
          `${t.currentMedications}: ${patient.currentMedication || t.noMedicationListed}`,
          `${t.currentMedicationDosage}: ${patient.currentMedicationDosage || t.noDosageDetails}`,
          `${t.prescribedMedication}: ${medication || t.noMedicationListed}`,
          `${t.prescribedMedicationDosage}: ${patient.medicationDosage || t.noDosageDetails}`,
        ] },
        ...(!isDoctor ? [
          { title: t.dailyProgram || 'Daily program', lines: exercises.length ? exercises.map((exercise) => `${exercise.name} · ${exercise.sets ? `${exercise.sets} ${t.sets || 'sets'} · ` : ''}${exercise.reps || t.noRepetitionInfo || 'No repetition details'}${exercise.duration ? ` · ${exercise.duration} ${t.durationMin || 'min'}` : ''} · ${(exercise.days || dayKeys).map((day) => t[day]).join(', ')}`) : [t.noExercisesInPlan || 'No exercises have been added to this patient’s plan yet.'] },
          { title: t.exerciseTracking || 'Exercise tracking', lines: [`${t.exercisesCompleted || 'Exercises completed'}: ${completedCount}/${plannedCount}`, `${t.weeklyCompletion || 'Weekly completion'}: ${completionPercent}%`] },
        ] : []),
        { title: t.patientAnswers || 'Patient check-in answers', lines: weekAnswers.length ? weekAnswers.flatMap(([day, answers]) => [day, ...Object.values(answers).map((item) => `${item.question}: ${item.answer}`)]) : [t.noAnswers || 'No answers for this week.'] },
        { title: t.medicalHistory || 'Medical history', lines: [`${t.familyHereditaryHistory || 'Hereditary diseases in the family'}: ${patient.hereditaryDiseases || t.notProvided || 'Not provided'}`, `${t.illnessHistory || 'History of the illness'}: ${patient.illnessHistory || t.notProvided || 'Not provided'}`] },
        { title: t.examinations || 'Examinations', lines: examLines },
        { title: t.diagnoses || 'Diagnoses', lines: [patient.diagnoses || t.notProvided || 'Not provided'] },
        { title: t.treatments || 'Treatments', lines: [patient.treatments || t.notProvided || 'Not provided'] },
        { title: t.fractureInformation || 'Fracture information', lines: [`${t.fractureDetails || 'Fracture details'}: ${patient.fractureDetails || t.notProvided || 'Not provided'}`, `${t.fractureSurgery || 'Was surgery performed?'}: ${surgeryStatus}`, `${t.fractureOtherCare || 'Other procedures or care'}: ${patient.fractureOtherCare || t.notProvided || 'Not provided'}`] },
      ],
    });
  }

  return (
    <section className="patient-details-page">
      <button className="back-button patient-report-back" type="button" onClick={onBack}>
        <ArrowLeft size={16} /> {t.patients}
      </button>

      <article className="patient-details-card">
        <header className="patient-report-hero">
          <div className="patient-report-hero-main">
            <span className="patient-report-avatar">{patient.avatar || '🧑'}</span>
            <div className="patient-report-identity">
              <small>{t.patientProfile || 'Patient profile'}</small>
              <h1 className="sensitive-data">{patient.name}</h1>
              {patient.guardian && <span>{t.patientLabel}: <span className="guardian-sensitive-data">{patient.guardian}</span></span>}
              {patient.email && <span className="patient-report-contact"><Mail size={13} /><bdi>{patient.email}</bdi></span>}
              {patient.phone && <span className="patient-report-contact"><Phone size={13} /><bdi>{patient.phone}</bdi></span>}
            </div>
            <span className="patient-report-condition private-health-data">
              <Activity size={15} />
              {patient.conditionKey ? t[patient.conditionKey] || patient.conditionKey : patient.condition || t.notProvided || 'Not specified'}
            </span>
          </div>
          <div className="patient-report-progress-overview">
            <div><span>{t.week} {week} {t.of} {totalWeeks}</span><strong>{progress}%</strong></div>
            <div className="patient-report-progress-track"><span style={{ width: `${progress}%` }} /></div>
          </div>
        </header>

        {!isDoctor ? <section className="detail-exercises">
          <h4 className="patient-report-heading"><span className="patient-report-heading-icon blue"><CalendarDays size={18} /></span>{t.weeklyPatientReport || 'Weekly patient report'}</h4>
          <div className="patient-report-week-picker">
            <button type="button" onClick={() => moveWeek(-1)} aria-label={t.previousWeek || 'Previous week'}><ChevronLeft size={17} /></button>
            <strong>{rangeFormat.format(weekDays[0])} – {rangeFormat.format(weekDays[6])}</strong>
            <button type="button" onClick={() => moveWeek(1)} aria-label={t.nextWeek || 'Next week'}><ChevronRight size={17} /></button>
          </div>
          <div className="patient-report-summary">
            <div><span className="patient-report-summary-icon violet"><ClipboardList size={17} /></span><strong>{exercises.length}</strong><span>{t.dailyExercises || 'Exercises in daily plan'}</span></div>
            <div><span className="patient-report-summary-icon mint"><CheckCircle2 size={17} /></span><strong>{completedCount}/{plannedCount}</strong><span>{t.exercisesCompleted || 'Exercise completions'}</span></div>
            <div><span className="patient-report-summary-icon blue"><Activity size={17} /></span><strong>{completionPercent}%</strong><span>{t.weeklyCompletion || 'Weekly completion'}</span></div>
          </div>
          <h5 className="patient-report-subheading">{t.dailyProgram || 'Daily program'}</h5>
          {exercises.length ? (
            <div className="patient-report-exercises">
              {exercises.map((exercise, index) => (
                <div className="patient-report-exercise private-health-data" key={`${exercise.name}-${index}`}>
                  <strong>{exercise.name}</strong>
                  {dayKeys.filter((day) => exerciseScheduledOn(exercise, day)).map((day) => {
                    const details = exerciseDetailsOn(exercise, day);
                    return <small className="patient-report-exercise-days" key={`${exercise.name}-${day}`}>{t[day]} · {details.time || '09:00'} · {details.sets || '—'} {t.sets || 'sets'} · {details.reps || t.noRepetitionInfo || 'No repetition details'} · {details.duration || '—'} {t.durationMin || 'min'}</small>;
                  })}
                </div>
              ))}
            </div>
          ) : <p className="patient-report-empty">{t.noExercisesInPlan || 'No exercises have been added to this patient’s plan yet.'}</p>}
          <h5 className="patient-report-subheading">{t.exerciseTracking || 'Did the patient do the exercises?'}</h5>
          {exercises.length > 0 && (
            <div className="patient-report-day-list">
              {weekDays.map((day, dayIndex) => {
                const scheduledExercises = exercisesByDay[dayIndex].exercises;
                const dayLog = completionLog[patient.id]?.[dateKey(day)] || {};
                const done = scheduledExercises.filter((exercise) => dayLog[exerciseTrackingKey(exercise)]).length;
                return (
                  <details className="patient-report-day" key={dateKey(day)} open={dayIndex === 0}>
                    <summary><span>{t[dayKeys[dayIndex]]} · {rangeFormat.format(day)}</span><strong>{done}/{scheduledExercises.length} {t.done || 'done'}</strong></summary>
                    <div className="patient-report-day-exercises">
                      {scheduledExercises.length ? scheduledExercises.map((exercise) => {
                        const trackingKey = exerciseTrackingKey(exercise);
                        const checked = Boolean(dayLog[trackingKey]);
                        const isFutureDay = dateKey(day) > dateKey(new Date());
                        const scheduledForDay = exerciseDetailsOn(exercise, dayKeys[dayIndex]);
                        return (
                          <button type="button" className={`patient-report-check ${checked ? 'is-done' : ''}`} key={`${dateKey(day)}-${trackingKey}`} onClick={() => toggleExercise(day, trackingKey)} disabled={isFutureDay}>
                            <span className="patient-report-checkbox">{checked && <Check size={13} />}</span><span className="exercise-daily-details"><strong>{exercise.name}</strong><small>{scheduledForDay.time || '09:00'} · {scheduledForDay.sets || '—'} {t.sets || 'sets'} · {scheduledForDay.reps || t.noRepetitionInfo || 'No repetition details'} · {scheduledForDay.duration || '—'} {t.durationMin || 'min'}</small></span>
                          </button>
                        );
                      }) : <p className="patient-report-empty">{t.noExercisesScheduledToday || 'No exercises are scheduled for this day.'}</p>}
                    </div>
                  </details>
                );
              })}
            </div>
          )}
          <p className="patient-report-note">{t.exerciseTrackingNote || 'Exercise completion is recorded manually here for this patient and week.'}</p>
        </section> : null}

        <section className="detail-exercises patient-checkin-section">
          <h4 className="patient-report-heading"><span className="patient-report-heading-icon rose"><MessageCircle size={18} /></span>{t.patientQuestions || 'Treatment check-ins'}</h4>
          {todayQuestions.length ? (
            <>
              <p className="patient-checkin-date">{t.today || 'Today'} · {new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(`${todayKey}T12:00:00`))}</p>
              <div className="patient-question-list">
                {todayQuestions.map((question) => {
                  const weeklyAnswer = question.frequency === 'weekly'
                    ? currentTreatmentWeekAnswers.map(([, answers]) => answers[question.id]).filter(Boolean).at(-1)
                    : null;
                  const savedAnswer = weeklyAnswer || todayAnswers[question.id];
                  return (
                    <div className="patient-question-item patient-question-answer" key={question.id}>
                      <div className="patient-question-prompt"><strong>{question.text}</strong><span>{Array.isArray(question.days) ? question.days.map((day) => t[day]).join(' · ') : question.frequency === 'weekly' ? t.weekly || 'Weekly' : t.daily || 'Daily'}</span></div>
                      {savedAnswer ? (
                        <p className="patient-question-saved-answer">{savedAnswer.answer}</p>
                      ) : (
                        <p className="patient-question-awaiting-answer">{t.waitingForPatientAnswer || 'Waiting for the patient to answer in their app.'}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : <p className="patient-report-empty">{t.noQuestions || 'No questions have been added for this patient.'}</p>}
          <h5 className="patient-report-subheading">{t.patientAnswers || 'Patient answers'} · {rangeFormat.format(weekDays[0])} – {rangeFormat.format(weekDays[6])}</h5>
          {weekAnswers.length ? (
            <div className="patient-question-history">
              {weekAnswers.flatMap(([day, answers]) => Object.entries(answers).map(([questionId, response]) => (
                <article className="patient-profile-read-block" key={`${day}-${questionId}`}>
                  <strong>{rangeFormat.format(new Date(`${day}T12:00:00`))} · {response.question}</strong>
                  <p>{response.answer}</p>
                </article>
              )))}
            </div>
          ) : <p className="patient-report-empty">{t.noAnswers || 'No answers recorded for this week yet.'}</p>}
        </section>

        <section className="patient-medication-section patient-medical-profile-section" data-section="measurements">
          <h4 className="patient-report-heading"><span className="patient-report-heading-icon blue"><Ruler size={18} /></span>{t.patientMeasurements || 'Measurements'}</h4>
          <div className="patient-profile-read-grid">
            <div><span>{t.heightCm || 'Height (cm)'}</span><strong>{patient.height ? `${patient.height} cm` : t.notProvided || 'Not provided'}</strong></div>
            <div><span>{t.weightKg || 'Weight (kg)'}</span><strong>{patient.weight ? `${patient.weight} kg` : t.notProvided || 'Not provided'}</strong></div>
          </div>
        </section>

        <section className="patient-medication-section patient-medical-profile-section" data-section="exams">
          <h4 className="patient-report-heading"><span className="patient-report-heading-icon mint"><ScanLine size={18} /></span>{t.examinations || 'Examinations'}</h4>
          {patient.exams?.length ? patient.exams.map((exam, index) => (
            <div className="patient-profile-read-block" key={`${exam.name}-${index}`}>
              <strong>{exam.name}</strong>
              <p>{exam.status === 'done' ? t.examDone || 'Done' : t.examNotDone || 'Not done'}{exam.status === 'done' && exam.location ? ` · ${exam.location}` : ''}</p>
            </div>
          )) : <p className="patient-profile-empty">{t.notProvided || 'Not provided'}</p>}
        </section>

        <section className="patient-medication-section patient-medical-profile-section" data-section="history">
          <h4 className="patient-report-heading"><span className="patient-report-heading-icon rose"><HeartPulse size={18} /></span>{t.medicalHistory || 'Medical history'}</h4>
          <div className="patient-profile-read-block"><strong>{t.familyHereditaryHistory || 'Hereditary diseases in the family'}</strong><p>{patient.hereditaryDiseases || t.notProvided || 'Not provided'}</p></div>
          <div className="patient-profile-read-block"><strong>{t.illnessHistory || 'History of the illness'}</strong><p>{patient.illnessHistory || t.notProvided || 'Not provided'}</p></div>
        </section>

        <section className="patient-medication-section patient-medical-profile-section" data-section="diagnoses">
          <h4 className="patient-report-heading"><span className="patient-report-heading-icon violet"><FileText size={18} /></span>{t.diagnoses || 'Diagnoses'}</h4>
          <p className="patient-profile-read-text">{patient.diagnoses || t.notProvided || 'Not provided'}</p>
          <h4>{t.treatments || 'Treatments'}</h4>
          <p className="patient-profile-read-text">{patient.treatments || t.notProvided || 'Not provided'}</p>
        </section>

        <section className="patient-medication-section patient-medical-profile-section" data-section="fracture">
          <h4 className="patient-report-heading"><span className="patient-report-heading-icon amber"><Bone size={18} /></span>{t.fractureInformation || 'Fracture information'}</h4>
          <div className="patient-profile-read-block"><strong>{t.fractureDetails || 'Fracture details'}</strong><p>{patient.fractureDetails || t.notProvided || 'Not provided'}</p></div>
          <div className="patient-profile-read-block"><strong>{t.fractureSurgery || 'Was surgery performed?'}</strong><p>{patient.fractureSurgery === 'yes' ? t.yes || 'Yes' : patient.fractureSurgery === 'no' ? t.no || 'No' : t.notSpecified || 'Not specified'}</p></div>
          <div className="patient-profile-read-block"><strong>{t.fractureOtherCare || 'Other procedures or care'}</strong><p>{patient.fractureOtherCare || t.notProvided || 'Not provided'}</p></div>
        </section>

        <section className="patient-medication-section patient-medical-profile-section" data-section="medication">
          <h4 className="patient-report-heading"><span className="patient-report-heading-icon green"><Pill size={18} /></span>{t.medicationLabel}</h4>
          <div className="patient-medication-categories private-health-data">
            <article className="patient-medication-category existing">
              <strong>{t.currentMedications}</strong>
              <p>{patient.currentMedication || t.noMedicationListed}</p>
              <span>{t.currentMedicationDosage}: {patient.currentMedicationDosage || t.noDosageDetails}</span>
            </article>
            <article className="patient-medication-category prescribed">
              <strong>{t.prescribedMedication}</strong>
              <p>{medication || t.noMedicationListed}</p>
              <span>{t.prescribedMedicationDosage}: {patient.medicationDosage || t.noDosageDetails}</span>
            </article>
          </div>
        </section>

        <button className="export-pdf-button patient-report-export" type="button" onClick={exportPatientPdf}>
          📄 {t.exportPdf || 'Export PDF'}
        </button>
      </article>
    </section>
  );
}
