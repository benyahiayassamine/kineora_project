import { useState } from 'react';
import {
  Bone,
  ClipboardList,
  HeartPulse,
  Plus,
  Pill,
  Ruler,
  Save,
  ScanLine,
  Trash2,
  X,
  UserRound,
} from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';

function SectionTitle({ icon: Icon, children, color }) {
  return (
    <div className="add-patient-section-title">
      <span className={`add-patient-section-icon ${color}`}><Icon size={18} /></span>
      <h3>{children}</h3>
    </div>
  );
}

export default function AddPatientModal({ onClose, onSave, isDoctor = false }) {
  const { t } = usePreferences();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [condition, setCondition] = useState('');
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
  const [currentMedication, setCurrentMedication] = useState('');
  const [currentMedicationDosage, setCurrentMedicationDosage] = useState('');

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
      email: email.trim().toLowerCase(),
      password,
      phone: phone.trim(),
      guardian: '',
      condition: condition.trim(),
      avatar: '🧑',
      progressPercent: Math.min(100, Math.round((Number(week) / Number(totalWeeks)) * 100)),
      week: Number(week),
      totalWeeks: Number(totalWeeks),
      exercises: !isDoctor && addExercises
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
      currentMedication: currentMedication.trim(),
      currentMedicationDosage: currentMedicationDosage.trim(),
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
            <small>{t.patientProfile || 'Patient profile'}</small>
          </div>
          <button type="button" className="close-edit" onClick={onClose} aria-label={t.close || 'Close'}>
            <X size={18} />
          </button>
        </header>

        <div className="add-patient-identity">
          <label>
            <span>{t.patientName || 'Patient name'} *</span>
            <input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" />
          </label>
          <label>
            <span>{t.conditionLabel || t.diagnoses || 'Diagnosis'} ({t.optional || 'optional'})</span>
            <input value={condition} onChange={(event) => setCondition(event.target.value)} />
          </label>
        </div>

        <section className="patient-profile-form-section add-patient-account-section">
          <SectionTitle icon={UserRound} color="blue">{t.patientAccessDetails || 'Patient account details'}</SectionTitle>
          <div className="add-patient-account-fields">
            <label>
              <span>{t.email || 'Email address'} *</span>
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="off" required />
            </label>
            <label>
              <span>{t.phoneNumber || 'Phone number'} *</span>
              <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="off" pattern="(?=(?:[^0-9]*[0-9]){8,15}[^0-9]*$)[0-9+() .-]{8,20}" title={t.invalidPhone || 'Enter a valid phone number.'} required />
            </label>
            <label className="add-patient-password-field">
              <span>{t.password || 'Password'} *</span>
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}" title={t.passwordRequirements || 'Use 8+ characters with uppercase, lowercase, number, and special character.'} required />
              <small>{t.passwordRequirements}</small>
            </label>
          </div>
        </section>

        <div className="week-inputs">
          <label>
            <span>{t.currentWeek || 'Current week'}</span>
            <input type="number" min="1" value={week} onChange={(event) => setWeek(event.target.value)} aria-label={t.currentWeek || 'Current week'} required />
          </label>
          <label>
            <span>{t.totalWeeks || 'Total treatment weeks'}</span>
            <input type="number" min="1" value={totalWeeks} onChange={(event) => setTotalWeeks(event.target.value)} aria-label={t.totalWeeks || 'Total treatment weeks'} required />
          </label>
        </div>

        {!isDoctor && <label className="auto-exercises-option">
          <input type="checkbox" checked={addExercises} onChange={(event) => setAddExercises(event.target.checked)} />
          {t.addBasicExercisesAutomatically || 'Add basic exercises automatically'}
        </label>}

        <section className="patient-profile-form-section" data-section="measurements">
          <SectionTitle icon={Ruler} color="mint">{t.patientMeasurements || 'Measurements'}</SectionTitle>
          <div className="patient-profile-two-columns">
            <label>{t.heightCm || 'Height (cm)'}<input type="number" min="0" step="0.1" value={height} onChange={(event) => setHeight(event.target.value)} /></label>
            <label>{t.weightKg || 'Weight (kg)'}<input type="number" min="0" step="0.1" value={weight} onChange={(event) => setWeight(event.target.value)} /></label>
          </div>
        </section>

        <section className="patient-profile-form-section add-patient-exams-section" data-section="exams">
          <div className="patient-profile-section-heading">
            <SectionTitle icon={ScanLine} color="blue">{t.examinations || 'Examinations'}</SectionTitle>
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

        <section className="patient-profile-form-section" data-section="history">
          <SectionTitle icon={HeartPulse} color="violet">{t.medicalHistory || 'Medical history'}</SectionTitle>
          <label>{t.familyHereditaryHistory || 'Hereditary diseases in the family'}<textarea rows="2" value={hereditaryDiseases} onChange={(event) => setHereditaryDiseases(event.target.value)} /></label>
          <label>{t.illnessHistory || 'History of the illness'}<textarea rows="3" value={illnessHistory} onChange={(event) => setIllnessHistory(event.target.value)} /></label>
        </section>

        <section className="patient-profile-form-section" data-section="treatments">
          <SectionTitle icon={ClipboardList} color="rose">{t.diagnoses || 'Diagnoses'}</SectionTitle>
          <textarea rows="2" value={diagnoses} onChange={(event) => setDiagnoses(event.target.value)} />
          <label>{t.treatments || 'Treatments'}<textarea rows="3" value={treatments} onChange={(event) => setTreatments(event.target.value)} /></label>
        </section>

        <section className="patient-profile-form-section" data-section="fracture">
          <SectionTitle icon={Bone} color="amber">{t.fractureInformation || 'Fracture information'}</SectionTitle>
          <label>{t.fractureDetails || 'Fracture details'}<textarea rows="2" value={fractureDetails} onChange={(event) => setFractureDetails(event.target.value)} /></label>
          <label>{t.fractureSurgery || 'Was surgery performed?'}<select value={fractureSurgery} onChange={(event) => setFractureSurgery(event.target.value)}><option value="unknown">{t.notSpecified || 'Not specified'}</option><option value="yes">{t.yes || 'Yes'}</option><option value="no">{t.no || 'No'}</option></select></label>
          <label>{t.fractureOtherCare || 'Other procedures or care'}<textarea rows="2" value={fractureOtherCare} onChange={(event) => setFractureOtherCare(event.target.value)} /></label>
        </section>

        <section className="patient-profile-form-section" data-section="medication">
          <SectionTitle icon={Pill} color="green">{t.medicationLabel}</SectionTitle>
          <label>{t.currentMedications}<textarea rows="2" value={currentMedication} onChange={(event) => setCurrentMedication(event.target.value)} /></label>
          <label>{t.currentMedicationDosage}<input value={currentMedicationDosage} onChange={(event) => setCurrentMedicationDosage(event.target.value)} /></label>
        </section>

        <div className="add-patient-form-actions">
          <button className="add-patient-cancel" type="button" onClick={onClose}>{t.cancel || 'Cancel'}</button>
          <button className="save-plan-button" type="submit">
            <Save size={16} /> {t.savePatient || 'Save patient'}
          </button>
        </div>
      </form>
    </div>
  );
}
