import { useState } from 'react';
import { ChevronLeft, ChevronRight, Pill, X } from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';
import { useDoctorProfile } from '../hooks/useDoctorProfile.js';

const planDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const allPlanDays = [...planDays];

function exerciseDetailsForDay(exercise, day) {
  return exercise.scheduleByDay?.[day] || {
    time: exercise.time || '09:00',
    sets: exercise.sets || '',
    reps: exercise.reps || '',
    duration: exercise.duration || '',
  };
}

function exerciseIsScheduled(exercise, day) {
  return exercise.scheduleByDay
    ? Boolean(exercise.scheduleByDay[day])
    : (exercise.days || allPlanDays).includes(day);
}

function calendarDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function questionScheduledOn(question, day) {
  if (Array.isArray(question.days)) return question.days.includes(day);
  return question.frequency === 'daily' || day === 'mon';
}

const defaultExercises = [
  { name: '🏋️ Knee flexion', sets: '3', reps: '12', duration: '1' },
  { name: '🦵 Calf stretch', sets: '3', reps: '30s', duration: '1' },
  { name: '🛏️ Glute bridge', sets: '3', reps: '15', duration: '2' },
  { name: '〽️ Leg raise', sets: '3', reps: '12', duration: '1' },
  { name: '🚶 Light walking', sets: '1', reps: '10', duration: '10' },
];
const defaultExerciseNames = new Set(defaultExercises.map((exercise) => exercise.name));

function prepareExercises(items) {
  if (!items?.length) return [];

  // يحوّل التمارين القديمة، إذا كانت محفوظة كنص، للشكل الجديد
  return items.map((item) => {
    if (typeof item === 'string') return { name: item, sets: '', reps: '', duration: '', days: allPlanDays };
    const wasAutoSeeded = defaultExerciseNames.has(item.name) && !item.days && !item.scheduleByDay;
    return { ...item, days: item.days || (wasAutoSeeded ? [] : allPlanDays) };
  });
}

export default function EditPlanPage({
  patient,
  onBack,
  initialExercises = [],
  initialTab,
  questionsOnly = false,
  onSave,
}) {
  const { t, language } = usePreferences();
  const { doctor } = useDoctorProfile();
  const specialty = String(doctor.specialty || '').toLowerCase();
  const isPhysicalTherapist = specialty.includes('physical') || specialty.includes('kiné') || specialty.includes('kine') || specialty.includes('معالج');
  const isDoctor = !isPhysicalTherapist;

  const [tab, setTab] = useState(initialTab || (isDoctor ? 'medication' : 'exercises'));
  const [selectedDay, setSelectedDay] = useState(() => planDays[(new Date().getDay() + 6) % 7]);
  const [currentMonth, setCurrentMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [showExerciseList, setShowExerciseList] = useState(false);
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [exercises, setExercises] = useState(() =>
    isDoctor || questionsOnly ? (initialExercises || []) : prepareExercises(initialExercises)
  );
  const exerciseOptions = [...new Map([...defaultExercises, ...exercises].map((exercise) => [exercise.name, exercise])).values()];
  const [newExercise, setNewExercise] = useState({
    name: '',
    sets: '',
    reps: '',
    duration: '',
    time: '09:00',
    days: [selectedDay],
  });
  const [medication, setMedication] = useState(patient.medication || '');
  const [medicationDosage, setMedicationDosage] = useState(patient.medicationDosage || '');
  const [questions, setQuestions] = useState(() => patient.questions || []);
  const [selectedQuestionDay, setSelectedQuestionDay] = useState(() => planDays[(new Date().getDay() + 6) % 7]);
  const [showQuestionList, setShowQuestionList] = useState(false);
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [newQuestion, setNewQuestion] = useState({ text: '' });
  const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB';
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(currentMonth);
  const selectedDateLabel = selectedDate ? new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(selectedDate) : '';
  const firstOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const monthOffset = (firstOfMonth.getDay() + 6) % 7;
  const monthLength = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const monthCellCount = Math.ceil((monthOffset + monthLength) / 7) * 7;
  const monthDates = Array.from({ length: monthCellCount }, (_, index) => {
    const dateNumber = index - monthOffset + 1;
    return dateNumber >= 1 && dateNumber <= monthLength
      ? new Date(currentMonth.getFullYear(), currentMonth.getMonth(), dateNumber)
      : null;
  });

  function updateNewExercise(field, value) {
    setNewExercise((current) => ({ ...current, [field]: value }));
  }

  function addExercise() {
    if (!newExercise.name.trim()) return;

    setExercises((current) => [
      ...current,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ...newExercise,
        name: newExercise.name.trim(),
        days: [selectedDay],
        scheduleByDay: { [selectedDay]: { time: newExercise.time || '09:00', sets: newExercise.sets, reps: newExercise.reps, duration: newExercise.duration } },
      },
    ]);

    setNewExercise({ name: '', sets: '', reps: '', duration: '', time: '09:00', days: [selectedDay] });
    setShowAddExercise(false);
  }

  function selectExerciseDate(date) {
    const day = planDays[(date.getDay() + 6) % 7];
    setSelectedDate(date);
    setSelectedDay(day);
    setNewExercise((current) => ({ ...current, days: [day] }));
    setShowExerciseList(true);
    setShowAddExercise(false);
  }

  function changeMonth(offset) {
    setCurrentMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
    setSelectedDate(null);
    setShowExerciseList(false);
    setShowAddExercise(false);
  }

  function removeExercise(indexToRemove) {
    setExercises((current) =>
      current.filter((_, index) => index !== indexToRemove)
    );
  }

  function toggleExerciseDay(exerciseIndex, day) {
    setExercises((current) => current.map((exercise, index) => {
      if (index !== exerciseIndex) return exercise;
      const scheduleByDay = exercise.scheduleByDay
        ? { ...exercise.scheduleByDay }
        : Object.fromEntries((exercise.days || allPlanDays).map((scheduledDay) => [scheduledDay, exerciseDetailsForDay(exercise, scheduledDay)]));
      if (scheduleByDay[day]) delete scheduleByDay[day];
      else scheduleByDay[day] = exerciseDetailsForDay(exercise, day);
      return { ...exercise, scheduleByDay, days: planDays.filter((item) => scheduleByDay[item]) };
    }));
  }

  function updateExerciseSchedule(exerciseIndex, field, value) {
    setExercises((current) => current.map((exercise, index) => {
      if (index !== exerciseIndex) return exercise;
      const scheduleByDay = exercise.scheduleByDay
        ? { ...exercise.scheduleByDay }
        : Object.fromEntries((exercise.days || allPlanDays).map((scheduledDay) => [scheduledDay, exerciseDetailsForDay(exercise, scheduledDay)]));
      scheduleByDay[selectedDay] = { ...exerciseDetailsForDay(exercise, selectedDay), ...scheduleByDay[selectedDay], [field]: value };
      return { ...exercise, scheduleByDay };
    }));
  }

  function toggleCatalogExercise(exercise) {
    const existingIndex = exercises.findIndex((item) => item.name === exercise.name);
    if (existingIndex >= 0) {
      toggleExerciseDay(existingIndex, selectedDay);
      return;
    }

    const details = exerciseDetailsForDay(exercise, selectedDay);
    setExercises((current) => [...current, {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...exercise,
      days: [selectedDay],
      scheduleByDay: { [selectedDay]: details },
    }]);
  }

  function savePlan() {
    onSave({ exercises, medication: medication.trim(), medicationDosage: medicationDosage.trim(), questions });
  }

  function addQuestion() {
    const text = newQuestion.text.trim();
    if (!text) return;
    setQuestions((current) => [...current, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, text, frequency: 'weekly', days: [selectedQuestionDay] }]);
    setNewQuestion({ text: '' });
    setShowAddQuestion(false);
  }

  function toggleQuestionDay(questionId) {
    setQuestions((current) => current.map((question) => {
      if (question.id !== questionId) return question;
      const days = question.days || (question.frequency === 'daily' ? allPlanDays : ['mon']);
      const nextDays = days.includes(selectedQuestionDay)
        ? days.filter((day) => day !== selectedQuestionDay)
        : [...days, selectedQuestionDay];
      return { ...question, days: planDays.filter((day) => nextDays.includes(day)) };
    }));
  }

  return (
    <section className={`edit-plan-screen ${questionsOnly ? 'questions-only-screen' : ''}`}>
      <article className={`edit-plan-card ${questionsOnly ? 'questions-edit-card' : 'plan-edit-card'}`}>
        <header className="edit-plan-heading">
          <span className="patient-avatar">{patient.avatar}</span>

          <div>
            <strong>
                <span className="sensitive-data">{patient.name}</span> — {questionsOnly ? t.patientQuestions || 'Questions' : tab === 'medication' ? t.medicationLabel || 'Medication' : t.editPlan || 'Edit plan'}
            </strong>
            <small>
              {patient.conditionKey
              ? <span className="private-health-data">{t[patient.conditionKey]}</span>
                : <span className="private-health-data">{patient.condition}</span>}
            </small>
          </div>

          <button
            type="button"
            className="close-edit"
            onClick={onBack}
            aria-label={t.close || 'Close'}
          >
            <X size={18} />
          </button>
        </header>

        {!questionsOnly && !isDoctor && <nav className="edit-plan-tabs">
          <button
            type="button"
            className={tab === 'exercises' ? 'active' : ''}
            onClick={() => setTab('exercises')}
          >
            🏋️ {t.exercises || 'Exercises'}
          </button>
        </nav>}

        {!isDoctor && tab === 'exercises' && (
          <>
            <section className="exercise-calendar-editor">
              <div className="exercise-calendar-heading"><span>🗓️</span><div><strong>{t.exerciseCalendar || 'Weekly exercise calendar'}</strong><small>{t.exerciseCalendarHelp || 'Exercises are shown on their scheduled days.'}</small></div></div>
              <div className="exercise-calendar-month-header">
                <button type="button" onClick={() => changeMonth(-1)} aria-label={t.previousMonth || 'Previous month'}><ChevronLeft size={17} /></button>
                <strong>{monthLabel}</strong>
                <button type="button" onClick={() => changeMonth(1)} aria-label={t.nextMonth || 'Next month'}><ChevronRight size={17} /></button>
              </div>
              <div className="exercise-calendar-grid exercise-calendar-month-grid">
                {planDays.map((day) => <strong className="exercise-calendar-weekday" key={`weekday-${day}`}>{t[day]}</strong>)}
                {monthDates.map((date, index) => {
                  if (!date) return <span className="exercise-calendar-empty-cell" key={`empty-${index}`} />;
                  const day = planDays[(date.getDay() + 6) % 7];
                  const scheduled = exercises.filter((exercise) => exerciseIsScheduled(exercise, day));
                  const selected = selectedDate && calendarDateKey(selectedDate) === calendarDateKey(date);
                  const isToday = calendarDateKey(new Date()) === calendarDateKey(date);
                  return <button className={`exercise-calendar-day ${selected ? 'selected' : ''} ${isToday ? 'calendar-today' : ''}`} type="button" key={calendarDateKey(date)} onClick={() => selectExerciseDate(date)} aria-pressed={Boolean(selected)}>
                    <strong>{date.getDate()}</strong>
                    {scheduled.slice(0, 3).map((exercise, exerciseIndex) => <span key={`${exercise.name}-${exerciseIndex}`}>{exercise.name}</span>)}
                    {scheduled.length > 3 && <small>+{scheduled.length - 3}</small>}
                  </button>;
                })}
              </div>
            </section>
            {showExerciseList && <section className="edit-exercise-list">
              <h4 className="exercise-day-list-title">{t.exercisesForDay || 'Choose exercises for'} {selectedDateLabel}</h4>
              {exerciseOptions.length ? exerciseOptions.map((exercise) => {
                const exerciseIndex = exercises.findIndex((item) => item.name === exercise.name);
                const plannedExercise = exerciseIndex >= 0 ? exercises[exerciseIndex] : exercise;
                const scheduledForDay = exerciseIndex >= 0 && exerciseIsScheduled(plannedExercise, selectedDay);
                return (
                <div className="edit-exercise-row exercise-plan-row" key={exercise.name}>
                  <label className="edit-exercise-details exercise-choice">
                    <input
                      type="checkbox"
                      checked={scheduledForDay}
                      onChange={() => toggleCatalogExercise(exercise)}
                    />
                    <span>
                      {exercise.name}
                    </span>
                  </label>

                  {exerciseIndex >= 0 && <button
                    type="button"
                    onClick={() => removeExercise(exerciseIndex)}
                    aria-label={t.removeExercise || 'Remove exercise'}
                  >
                    <X size={15} />
                  </button>}
                  {scheduledForDay && <div className="exercise-schedule-fields">
                    <label>{t.time || 'Time'}<input type="time" value={exerciseDetailsForDay(plannedExercise, selectedDay).time || '09:00'} onChange={(event) => updateExerciseSchedule(exerciseIndex, 'time', event.target.value)} /></label>
                    <label>{t.sets || 'Sets'}<input type="number" min="1" value={exerciseDetailsForDay(plannedExercise, selectedDay).sets || ''} onChange={(event) => updateExerciseSchedule(exerciseIndex, 'sets', event.target.value)} /></label>
                    <label>{t.reps || 'Repetitions'}<input value={exerciseDetailsForDay(plannedExercise, selectedDay).reps || ''} onChange={(event) => updateExerciseSchedule(exerciseIndex, 'reps', event.target.value)} /></label>
                    <label>{t.durationMin || 'Duration (min)'}<input type="number" min="1" value={exerciseDetailsForDay(plannedExercise, selectedDay).duration || ''} onChange={(event) => updateExerciseSchedule(exerciseIndex, 'duration', event.target.value)} /></label>
                  </div>}
                </div>
              ); }) : <p className="patient-report-empty">{t.noExercisesToChoose || 'Add exercises below, then choose which days they appear.'}</p>}
            </section>}

            {showExerciseList && <section className="exercise-add-panel">
              {!showAddExercise && <button className="add-exercise-button exercise-add-open" type="button" onClick={() => setShowAddExercise(true)}>+ {t.addExercise || 'Add exercise'}</button>}
              {showAddExercise && <>
              <h4 className="exercise-day-list-title">{t.addNewExercise || 'Add a new exercise'}</h4>
              <div className="new-exercise-fields">
              <input
                value={newExercise.name}
                onChange={(event) => updateNewExercise('name', event.target.value)}
                placeholder={t.exerciseName || 'Exercise name'}
              />
              <input
                type="time"
                value={newExercise.time}
                onChange={(event) => updateNewExercise('time', event.target.value)}
                aria-label={t.time || 'Time'}
              />
              <input
                value={newExercise.sets}
                onChange={(event) => updateNewExercise('sets', event.target.value)}
                placeholder={t.sets || 'Sets'}
              />
              <input
                value={newExercise.reps}
                onChange={(event) => updateNewExercise('reps', event.target.value)}
                placeholder={t.reps || 'Reps'}
              />
              <input
                value={newExercise.duration}
                onChange={(event) =>
                  updateNewExercise('duration', event.target.value)
                }
                placeholder={t.durationMin || 'Duration (min)'}
              />
              </div>

              <div className="exercise-form-actions">
                <button className="exercise-add-cancel" type="button" onClick={() => setShowAddExercise(false)}>{t.cancel || 'Cancel'}</button>
                <button className="add-exercise-button" type="button" onClick={addExercise}>{t.save || 'Save exercise'}</button>
              </div>
              </>}
            </section>}
          </>
        )}

        {isDoctor && !questionsOnly && tab === 'medication' && (
          <section className="edit-plan-placeholder medication-editor-card">
            <header className="medication-editor-title">
              <span><Pill size={19} /></span>
              <div><strong>{t.medicationLabel || t.medication || 'Medication'}</strong></div>
            </header>
            <div className="medication-editor-fields">
              <label><span>{t.medicationName || 'Medication name'}</span>
                <input value={medication} onChange={(event) => setMedication(event.target.value)} placeholder={t.medicationName || 'Medication name'} />
              </label>
              <label><span>{t.dosage || 'Dosage'}</span>
                <input value={medicationDosage} onChange={(event) => setMedicationDosage(event.target.value)} placeholder={t.dosageExample || 'Example: 500 mg, twice a day'} />
              </label>
            </div>
          </section>
        )}

        {tab === 'questions' && (
          <section className="patient-question-editor">
            <p>{t.patientQuestionsHelp || 'Add check-in questions for this patient during the treatment.'}</p>
            <div className="question-weekly-calendar">
              {planDays.map((day) => {
                const scheduledCount = questions.filter((question) => questionScheduledOn(question, day)).length;
                return <button className={`question-week-day ${selectedQuestionDay === day ? 'selected' : ''}`} type="button" key={day} onClick={() => { setSelectedQuestionDay(day); setShowQuestionList(true); setShowAddQuestion(false); }} aria-pressed={selectedQuestionDay === day}>
                  <strong>{t[day]}</strong>
                  <span>{scheduledCount} {t.patientQuestions || 'Questions'}</span>
                </button>;
              })}
            </div>
            {showQuestionList && <>
              <h4 className="exercise-day-list-title">{t.patientQuestions || 'Questions'} · {t[selectedQuestionDay]}</h4>
              {questions.length ? (
                <div className="patient-question-list">
                  {questions.map((question) => (
                    <div className="patient-question-item" key={question.id}>
                      <label className="question-day-choice"><input type="checkbox" checked={questionScheduledOn(question, selectedQuestionDay)} onChange={() => toggleQuestionDay(question.id)} /><span>{question.text}</span></label>
                      <button type="button" aria-label={t.removeQuestion || 'Remove question'} onClick={() => setQuestions((current) => current.filter((item) => item.id !== question.id))}><X size={15} /></button>
                    </div>
                  ))}
                </div>
              ) : <p className="patient-report-empty">{t.noQuestions || 'No questions yet.'}</p>}
              <section className="question-add-panel">
                {!showAddQuestion && <button className="add-exercise-button" type="button" onClick={() => setShowAddQuestion(true)}>+ {t.addQuestion || 'Add question'}</button>}
                {showAddQuestion && <>
                  <label>{t.questionForPatient || 'Question for the patient'}
                    <textarea rows="3" value={newQuestion.text} onChange={(event) => setNewQuestion({ text: event.target.value })} placeholder={t.questionPlaceholder || 'For example: How was your pain today?'} />
                  </label>
                  <div className="exercise-form-actions">
                    <button className="exercise-add-cancel" type="button" onClick={() => setShowAddQuestion(false)}>{t.cancel || 'Cancel'}</button>
                    <button className="add-exercise-button" type="button" onClick={addQuestion}>{t.save || 'Save question'}</button>
                  </div>
                </>}
              </section>
            </>}
          </section>
        )}

        <button
          className="save-plan-button"
          type="button"
          onClick={savePlan}
        >
          💾 {questionsOnly ? t.saveQuestions || 'Save questions' : t.savePlan || 'Save plan'}
        </button>
      </article>
    </section>
  );
}
