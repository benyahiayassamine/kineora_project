import { useState } from 'react';
import { Plus, Trash2, X, UserRound } from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';

const avatars = ['👦', '👧', '🧑', '👨', '👩', '🧒', '👴', '👵'];

export default function AddPatientModal({ onClose, onSave }) {
  const { t } = usePreferences();
  const [name, setName] = useState('');
  const [guardian, setGuardian] = useState('');
  const [condition, setCondition] = useState('');
  const [avatar, setAvatar] = useState(avatars[0]);
  const [progress, setProgress] = useState(10);
  const [week, setWeek] = useState(1);
  const [totalWeeks, setTotalWeeks] = useState(6);
  const [addExercises, setAddExercises] = useState(true);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [hereditaryDiseases, setHereditaryDiseases] = useState('');
  const [illnessHistory, setIllnessHistory] = useState('');
  const [exams, setExams] = useState([{ name: '', status: 'not-done', location: '' }]);
  const [diagnoses, setDiagnoses] = useState('');
  const [treatments, setTreatments] = useState('');
  const [fractureDetails, setFractureDetails] = useState('');
  const [fractureSurgery, setFractureSurgery] = useState('unknown');
  const [fractureOtherCare, setFractureOtherCare] = useState('');
  const [medication, setMedication] = useState('');
  const [medicationDosage, setMedicationDosage] = useState('');

  function updateExam(index, key, value) {
    setExams((current) => current.map((exam, examIndex) => (
      examIndex === index ? { ...exam, [key]: value } : exam
    )));
  }

  function handleSubmit(event) {
    event.preventDefault();

    onSave({
      id: `PAT-${Date.now()}`,
      name: name.trim(),
      guardian: guardian.trim() || '—',
      condition,
      avatar,
      progressPercent: Number(progress),
      week: Number(week),
      totalWeeks: Number(totalWeeks),
      exercises: addExercises
        ? [
            { name: 'Knee flexion', sets: '3', reps: '12', duration: '1' },
            { name: 'Calf stretch', sets: '3', reps: '30s', duration: '1' },
          ]
        : [],
      height,
      weight,
      hereditaryDiseases: hereditaryDiseases.trim(),
      illnessHistory: illnessHistory.trim(),
      exams: exams.filter((exam) => exam.name.trim()).map((exam) => ({ ...exam, name: exam.name.trim(), location: exam.location.trim() })),
      diagnoses: diagnoses.trim(),
      treatments: treatments.trim(),
      fractureDetails: fractureDetails.trim(),
      fractureSurgery,
      fractureOtherCare: fractureOtherCare.trim(),
      medication: medication.trim(),
      medicationDosage: medicationDosage.trim(),
    });
  }

  return (
    <div className="add-patient-overlay" onMouseDown={onClose}>
      <form
        className="add-patient-modal"
        onSubmit={handleSubmit}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="add-patient-heading">
          <span className="add-patient-icon"><UserRound size={21} /></span>
          <div>
            <strong>{t.addPatient || 'Add patient'}</strong>
            <small>KINEORA</small>
          </div>
          <button type="button" className="close-edit" onClick={onClose} aria-label={t.close || 'Close'}>
            <X size={18} />
          </button>
        </header>

        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={`${t.patientName || 'Patient name'} *`}
        />
        <input
          value={guardian}
          onChange={(event) => setGuardian(event.target.value)}
          placeholder={`${t.guardianLabel || 'Parent'} (${t.optional || 'optional'})`}
        />
<input
          required
          value={condition}
          onChange={(event) => setCondition(event.target.value)}
          placeholder={`${t.diagnoses || 'Diagnosis'} *`}
        />

        <label className="avatar-label">{t.avatar || 'Avatar'}</label>
        <div className="avatar-options">
          {avatars.map((item) => (
            <button
              type="button"
              key={item}
              className={avatar === item ? 'selected' : ''}
              onClick={() => setAvatar(item)}
              aria-label={`Choose avatar ${item}`}
            >
              {item}
            </button>
          ))}
        </div>

        <label className="progress-input-label">
          <span>{t.progress || 'Progress'}</span>
          <strong>{progress}%</strong>
        </label>
        <input
          className="progress-range"
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={(event) => setProgress(event.target.value)}
        />

        <div className="week-inputs">
          <input
            type="number"
            min="1"
            value={week}
            onChange={(event) => setWeek(event.target.value)}
            aria-label="Current week"
          />
          <input
            type="number"
            min="1"
            value={totalWeeks}
            onChange={(event) => setTotalWeeks(event.target.value)}
            aria-label="Total weeks"
          />
        </div>

        <label className="auto-exercises-option">
          <input type="checkbox" checked={addExercises} onChange={(event) => setAddExercises(event.target.checked)} />
          Add basic exercises automatically
        </label>

        <section className="patient-profile-form-section">
          <h3>{t.patientMeasurements || 'Measurements'}</h3>
          <div className="patient-profile-two-columns">
            <label>{t.heightCm || 'Height (cm)'}<input type="number" min="0" step="0.1" value={height} onChange={(event) => setHeight(event.target.value)} /></label>
            <label>{t.weightKg || 'Weight (kg)'}<input type="number" min="0" step="0.1" value={weight} onChange={(event) => setWeight(event.target.value)} /></label>
          </div>
        </section>

        <section className="patient-profile-form-section">
          <h3>{t.medicalHistory || 'Medical history'}</h3>
          <label>{t.familyHereditaryHistory || 'Hereditary diseases in the family'}<textarea rows="2" value={hereditaryDiseases} onChange={(event) => setHereditaryDiseases(event.target.value)} /></label>
          <label>{t.illnessHistory || 'History of the illness'}<textarea rows="3" value={illnessHistory} onChange={(event) => setIllnessHistory(event.target.value)} /></label>
        </section>

        <section className="patient-profile-form-section add-patient-exams-section">
          <div className="patient-profile-section-heading">
            <h3>{t.examinations || 'Examinations'}</h3>
            <button type="button" className="patient-profile-add-row" onClick={() => setExams((current) => [...current, { name: '', status: 'not-done', location: '' }])}><Plus size={15} /> {t.addExamination || 'Add examination'}</button>
          </div>
          {exams.map((exam, index) => (
            <div className="patient-exam-editor-row" key={index}>
              <label>{t.examinationName || 'Examination name'}<input value={exam.name} onChange={(event) => updateExam(index, 'name', event.target.value)} /></label>
              <label>{t.examinationStatus || 'Status'}<select value={exam.status} onChange={(event) => updateExam(index, 'status', event.target.value)}><option value="done">{t.examDone || 'Done'}</option><option value="not-done">{t.examNotDone || 'Not done'}</option></select></label>
              {exam.status === 'done' && <label>{t.examLocation || 'Where was it done?'}<input value={exam.location} onChange={(event) => updateExam(index, 'location', event.target.value)} /></label>}
              <button type="button" className="patient-profile-remove-row" aria-label={t.removeExamination || 'Remove examination'} onClick={() => setExams((current) => current.length > 1 ? current.filter((_, examIndex) => examIndex !== index) : [{ name: '', status: 'not-done', location: '' }])}><Trash2 size={16} /></button>
            </div>
          ))}
        </section>

        <section className="patient-profile-form-section">
          <h3>{t.diagnoses || 'Diagnoses'}</h3>
          <textarea rows="2" value={diagnoses} onChange={(event) => setDiagnoses(event.target.value)} />
          <label>{t.treatments || 'Treatments'}<textarea rows="3" value={treatments} onChange={(event) => setTreatments(event.target.value)} /></label>
        </section>

        <section className="patient-profile-form-section">
          <h3>{t.fractureInformation || 'Fracture information'}</h3>
          <label>{t.fractureDetails || 'Fracture details'}<textarea rows="2" value={fractureDetails} onChange={(event) => setFractureDetails(event.target.value)} /></label>
          <label>{t.fractureSurgery || 'Was surgery performed?'}<select value={fractureSurgery} onChange={(event) => setFractureSurgery(event.target.value)}><option value="unknown">{t.notSpecified || 'Not specified'}</option><option value="yes">{t.yes || 'Yes'}</option><option value="no">{t.no || 'No'}</option></select></label>
          <label>{t.fractureOtherCare || 'Other procedures or care'}<textarea rows="2" value={fractureOtherCare} onChange={(event) => setFractureOtherCare(event.target.value)} /></label>
        </section>

        <section className="patient-profile-form-section">
          <h3>{t.medicationLabel || 'Medication'}</h3>
          <label>{t.medicationName || 'Medication name'}<input value={medication} onChange={(event) => setMedication(event.target.value)} /></label>
          <label>{t.dosage || 'Dosage'}<input value={medicationDosage} onChange={(event) => setMedicationDosage(event.target.value)} /></label>
        </section>

        <button className="save-plan-button" type="submit">
          💾 {t.savePatient || 'Save patient'}
        </button>
      </form>
    </div>
  );
}
