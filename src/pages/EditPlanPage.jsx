import { useState } from 'react';
import { X } from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';

const planDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const allPlanDays = [...planDays];

const defaultExercises = [
  { name: '🏋️ Knee flexion', sets: '3', reps: '12', duration: '1' },
  { name: '🦵 Calf stretch', sets: '3', reps: '30s', duration: '1' },
  { name: '🛏️ Glute bridge', sets: '3', reps: '15', duration: '2' },
  { name: '〽️ Leg raise', sets: '3', reps: '12', duration: '1' },
  { name: '🚶 Light walking', sets: '1', reps: '10', duration: '10' },
];

function prepareExercises(items) {
  if (!items?.length) return defaultExercises;

  // يحوّل التمارين القديمة، إذا كانت محفوظة كنص، للشكل الجديد
  return items.map((item) =>
    typeof item === 'string'
      ? { name: item, sets: '', reps: '', duration: '', days: allPlanDays }
      : { ...item, days: item.days || allPlanDays }
  );
}

export default function EditPlanPage({
  patient,
  onBack,
  initialExercises = [],
  onSave,
}) {
  const { t } = usePreferences();

  const [tab, setTab] = useState('exercises');
  const [exercises, setExercises] = useState(() =>
    prepareExercises(initialExercises)
  );
  const [newExercise, setNewExercise] = useState({
    name: '',
    sets: '',
    reps: '',
    duration: '',
    days: allPlanDays,
  });
  const [medication, setMedication] = useState(patient.medication || '');
  const [medicationDosage, setMedicationDosage] = useState(patient.medicationDosage || '');

  function updateNewExercise(field, value) {
    setNewExercise((current) => ({ ...current, [field]: value }));
  }

  function addExercise() {
    if (!newExercise.name.trim()) return;

    setExercises((current) => [
      ...current,
      { ...newExercise, name: newExercise.name.trim() },
    ]);

    setNewExercise({ name: '', sets: '', reps: '', duration: '', days: allPlanDays });
  }

  function removeExercise(indexToRemove) {
    setExercises((current) =>
      current.filter((_, index) => index !== indexToRemove)
    );
  }

  function toggleExerciseDay(exerciseIndex, day) {
    setExercises((current) => current.map((exercise, index) => {
      if (index !== exerciseIndex) return exercise;
      const selectedDays = exercise.days || allPlanDays;
      const days = selectedDays.includes(day)
        ? selectedDays.filter((item) => item !== day)
        : [...selectedDays, day];
      return { ...exercise, days: planDays.filter((item) => days.includes(item)) };
    }));
  }

  function toggleNewExerciseDay(day) {
    setNewExercise((current) => {
      const days = current.days.includes(day)
        ? current.days.filter((item) => item !== day)
        : [...current.days, day];
      return { ...current, days: planDays.filter((item) => days.includes(item)) };
    });
  }

  function savePlan() {
    onSave({ exercises, medication: medication.trim(), medicationDosage: medicationDosage.trim() });
  }

  return (
    <section className="edit-plan-screen">
      <article className="edit-plan-card">
        <header className="edit-plan-heading">
          <span className="patient-avatar">{patient.avatar}</span>

          <div>
            <strong>
              <span className="sensitive-data">{patient.name}</span> — {t.editPlan || 'Edit plan'}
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

        <nav className="edit-plan-tabs">
          <button
            type="button"
            className={tab === 'exercises' ? 'active' : ''}
            onClick={() => setTab('exercises')}
          >
            🏋️ {t.exercises || 'Exercises'}
          </button>
          <button
            type="button"
            className={tab === 'medication' ? 'active' : ''}
            onClick={() => setTab('medication')}
          >
            💊 {t.medicationLabel || t.medication || 'Medication'}
          </button>
          <button
            type="button"
            className={tab === 'versions' ? 'active' : ''}
            onClick={() => setTab('versions')}
          >
            📁 {t.previousVersions || 'Previous versions'}
          </button>
        </nav>

        {tab === 'exercises' && (
          <>
            <div className="edit-exercise-list">
              {exercises.map((exercise, index) => (
                <div className="edit-exercise-row" key={`${exercise.name}-${index}`}>
                  <div className="edit-exercise-details">
                    <span>
                      {exercise.name}{' '}
                      {exercise.sets && `${exercise.sets}×`}
                      {exercise.reps}
                      {exercise.duration && ` • ${exercise.duration} min`}
                    </span>
                    <div className="plan-day-picker" aria-label={t.exerciseDays || 'Exercise days'}>
                      {planDays.map((day) => (
                        <button
                          type="button"
                          key={day}
                          className={(exercise.days || allPlanDays).includes(day) ? 'selected' : ''}
                          onClick={() => toggleExerciseDay(index, day)}
                          aria-pressed={(exercise.days || allPlanDays).includes(day)}
                        >{t[day]}</button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeExercise(index)}
                    aria-label={t.removeExercise || 'Remove exercise'}
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className="new-exercise-fields">
              <input
                value={newExercise.name}
                onChange={(event) => updateNewExercise('name', event.target.value)}
                placeholder={t.exerciseName || 'Exercise name'}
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

            <div className="plan-day-picker plan-day-picker-new" aria-label={t.exerciseDays || 'Exercise days'}>
              {planDays.map((day) => (
                <button
                  type="button"
                  key={day}
                  className={newExercise.days.includes(day) ? 'selected' : ''}
                  onClick={() => toggleNewExerciseDay(day)}
                  aria-pressed={newExercise.days.includes(day)}
                >{t[day]}</button>
              ))}
            </div>

            <button
              className="add-exercise-button"
              type="button"
              onClick={addExercise}
            >
              + {t.addExercise || 'Add exercise'}
            </button>
          </>
        )}

        {tab === 'medication' && (
          <div className="edit-plan-placeholder">
            <label>{t.medicationLabel || t.medication || 'Medication'}</label>
            <input
              value={medication}
              onChange={(event) => setMedication(event.target.value)}
              placeholder={t.medicationName || 'Medication name'}
            />
            <label>{t.dosage || 'Dosage'}</label>
            <input
              value={medicationDosage}
              onChange={(event) => setMedicationDosage(event.target.value)}
              placeholder={t.dosageExample || 'Example: 500 mg, twice a day'}
            />
          </div>
        )}

        {tab === 'versions' && (
          <p className="edit-plan-placeholder">
            {t.noPreviousVersions || 'No previous versions yet.'}
          </p>
        )}

        <button
          className="save-plan-button"
          type="button"
          onClick={savePlan}
        >
          💾 {t.savePlan || 'Save plan'}
        </button>
      </article>
    </section>
  );
}
