import { useState } from 'react';
import { ArrowLeft, Pill, Plus, Trash2 } from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';

const emptyExam = () => ({ name: '', status: 'not-done', location: '' });

export default function EditPatientProfilePage({ patient, onBack, onSave }) {
  const { t } = usePreferences();
  const [form, setForm] = useState({
    height: patient.height ?? '',
    weight: patient.weight ?? '',
    hereditaryDiseases: patient.hereditaryDiseases ?? '',
    illnessHistory: patient.illnessHistory ?? '',
    exams: Array.isArray(patient.exams) && patient.exams.length ? patient.exams : [emptyExam()],
    diagnoses: patient.diagnoses ?? '',
    treatments: patient.treatments ?? '',
    fractureDetails: patient.fractureDetails ?? '',
    fractureSurgery: patient.fractureSurgery ?? 'unknown',
    fractureOtherCare: patient.fractureOtherCare ?? '',
    medication: patient.medication ?? '',
    medicationDosage: patient.medicationDosage ?? '',
  });

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const updateExam = (index, key, value) => setForm((current) => ({
    ...current,
    exams: current.exams.map((exam, examIndex) => examIndex === index ? { ...exam, [key]: value } : exam),
  }));

  return (
    <section className="edit-medication-screen patient-profile-editor-screen">
      <button className="back-button" type="button" onClick={onBack}>
        <ArrowLeft size={16} /> {t.cancel || 'Cancel'}
      </button>
      <form className="edit-medication-card patient-profile-editor" onSubmit={(event) => { event.preventDefault(); onSave({ ...form, exams: form.exams.filter((exam) => exam.name.trim()) }); }}>
        <header className="edit-medication-heading">
          <span className="patient-avatar">{patient.avatar}</span>
          <div>
            <strong>{t.patientProfile || 'Patient profile'}</strong>
            <small>{patient.name} · {patient.conditionKey ? t[patient.conditionKey] || patient.conditionKey : patient.condition}</small>
          </div>
        </header>

        <section className="patient-profile-form-section">
          <h3>{t.patientMeasurements || 'Measurements'}</h3>
          <div className="patient-profile-two-columns">
            <label>{t.heightCm || 'Height (cm)'}<input type="number" min="0" step="0.1" value={form.height} onChange={(event) => update('height', event.target.value)} /></label>
            <label>{t.weightKg || 'Weight (kg)'}<input type="number" min="0" step="0.1" value={form.weight} onChange={(event) => update('weight', event.target.value)} /></label>
          </div>
        </section>

        <section className="patient-profile-form-section">
          <h3>{t.medicalHistory || 'Medical history'}</h3>
          <label>{t.familyHereditaryHistory || 'Hereditary diseases in the family'}<textarea rows="3" value={form.hereditaryDiseases} onChange={(event) => update('hereditaryDiseases', event.target.value)} /></label>
          <label>{t.illnessHistory || 'History of the illness'}<textarea rows="4" value={form.illnessHistory} onChange={(event) => update('illnessHistory', event.target.value)} /></label>
        </section>

        <section className="patient-profile-form-section">
          <div className="patient-profile-section-heading"><h3>{t.examinations || 'Examinations'}</h3><button type="button" className="patient-profile-add-row" onClick={() => update('exams', [...form.exams, emptyExam()])}><Plus size={15} /> {t.addExamination || 'Add examination'}</button></div>
          {form.exams.map((exam, index) => (
            <div className="patient-exam-editor-row" key={index}>
              <label>{t.examinationName || 'Examination name'}<input value={exam.name} onChange={(event) => updateExam(index, 'name', event.target.value)} /></label>
              <label>{t.examinationStatus || 'Status'}<select value={exam.status} onChange={(event) => updateExam(index, 'status', event.target.value)}><option value="done">{t.examDone || 'Done'}</option><option value="not-done">{t.examNotDone || 'Not done'}</option></select></label>
              {exam.status === 'done' && <label>{t.examLocation || 'Where was it done?'}<input value={exam.location} onChange={(event) => updateExam(index, 'location', event.target.value)} /></label>}
              <button type="button" className="patient-profile-remove-row" aria-label={t.removeExamination || 'Remove examination'} onClick={() => update('exams', form.exams.length > 1 ? form.exams.filter((_, examIndex) => examIndex !== index) : [emptyExam()])}><Trash2 size={16} /></button>
            </div>
          ))}
        </section>

        <section className="patient-profile-form-section">
          <h3>{t.diagnoses || 'Diagnoses'}</h3>
          <textarea rows="3" value={form.diagnoses} onChange={(event) => update('diagnoses', event.target.value)} />
          <label>{t.treatments || 'Treatments'}<textarea rows="3" value={form.treatments} onChange={(event) => update('treatments', event.target.value)} /></label>
        </section>

        <section className="patient-profile-form-section">
          <h3>{t.fractureInformation || 'Fracture information'}</h3>
          <label>{t.fractureDetails || 'Fracture details'}<textarea rows="2" value={form.fractureDetails} onChange={(event) => update('fractureDetails', event.target.value)} /></label>
          <label>{t.fractureSurgery || 'Was surgery performed?'}<select value={form.fractureSurgery} onChange={(event) => update('fractureSurgery', event.target.value)}><option value="unknown">{t.notSpecified || 'Not specified'}</option><option value="yes">{t.yes || 'Yes'}</option><option value="no">{t.no || 'No'}</option></select></label>
          <label>{t.fractureOtherCare || 'Other procedures or care'}<textarea rows="2" value={form.fractureOtherCare} onChange={(event) => update('fractureOtherCare', event.target.value)} /></label>
        </section>

        <section className="patient-profile-form-section">
          <h3><Pill size={17} /> {t.medicationLabel || 'Medication'}</h3>
          <label>{t.medicationName || 'Medication name'}<input value={form.medication} onChange={(event) => update('medication', event.target.value)} /></label>
          <label>{t.dosage || 'Dosage'}<input value={form.medicationDosage} onChange={(event) => update('medicationDosage', event.target.value)} /></label>
        </section>

        <div className="medication-editor-actions">
          <button type="button" className="appointment-cancel-btn" onClick={onBack}>{t.cancel || 'Cancel'}</button>
          <button type="submit" className="save-plan-button">{t.saveChanges || 'Save changes'}</button>
        </div>
      </form>
    </section>
  );
}
