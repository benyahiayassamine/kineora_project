import { Dumbbell, Pencil, Pill, MessageCircle, Plus, Search } from 'lucide-react';
import usePreferences from '../hooks/usePreferences.js';
import { useEffect, useState } from 'react';
import PatientDetailsPage from './PatientDetailsPage.jsx';
import EditPatientProfilePage from './EditPatientProfilePage.jsx';
import EditPlanPage from './EditPlanPage.jsx';
import AddPatientModal from './AddPatientModal.jsx';
import { useDoctorProfile } from '../hooks/useDoctorProfile.js';

const sampleMedicalProfilePatient = {
  id: 'demo-complete-medical-profile',
  name: 'Nadia',
  guardian: 'Samira',
  conditionKey: 'wristFracture',
  week: 2,
  totalWeeks: 8,
  progressPercent: 25,
  avatar: '👩',
  height: '164',
  weight: '58',
  hereditaryDiseases: 'No known hereditary diseases in the family.',
  illnessHistory: 'Wrist pain and swelling after a fall. First evaluated on 12 May 2026.',
  exams: [
    { name: 'Wrist X-ray', status: 'done', location: 'City Medical Imaging Center' },
    { name: 'Follow-up X-ray', status: 'not-done', location: '' },
  ],
  diagnoses: 'Distal radius fracture, left wrist.',
  treatments: 'Wrist immobilization with a cast; follow-up appointment scheduled.',
  fractureDetails: 'Left wrist fracture; non-displaced.',
  fractureSurgery: 'no',
  fractureOtherCare: 'Cast applied at the initial visit.',
  medication: 'Paracetamol',
  medicationDosage: 'As prescribed by the doctor',
  exercises: [
    { name: 'Knee flexion', sets: '3', reps: '12', duration: '1', days: ['mon', 'wed', 'fri'] },
    { name: 'Calf stretch', sets: '3', reps: '30s', duration: '1', days: ['tue', 'thu', 'sat'] },
  ],
};

const sampleMedicalProfiles = {
  1: {
    height: '142', weight: '36', hereditaryDiseases: 'No known hereditary diseases in the family.',
    illnessHistory: 'Forearm pain after a fall during sports. Assessed at the clinic on 8 April 2026.',
    exams: [{ name: 'Forearm X-ray', status: 'done', location: 'Central Imaging Clinic' }, { name: 'Follow-up X-ray', status: 'not-done', location: '' }],
    diagnoses: 'Forearm fracture.', treatments: 'Arm splint and scheduled follow-up.',
    fractureDetails: 'Right forearm fracture.', fractureSurgery: 'no', fractureOtherCare: 'Splint applied at the clinic.',
    medication: 'Paracetamol', medicationDosage: 'As prescribed by the doctor',
  },
  2: {
    height: '150', weight: '43', hereditaryDiseases: 'No known hereditary diseases in the family.',
    illnessHistory: 'Shoulder pain after a fall. Evaluated at the emergency department on 2 May 2026.',
    exams: [{ name: 'Clavicle X-ray', status: 'done', location: 'Northside Hospital' }, { name: 'Orthopedic follow-up', status: 'not-done', location: '' }],
    diagnoses: 'Clavicle fracture.', treatments: 'Sling and follow-up with the orthopedic doctor.',
    fractureDetails: 'Left clavicle fracture.', fractureSurgery: 'no', fractureOtherCare: 'Sling provided at the hospital.',
    medication: 'Paracetamol', medicationDosage: 'As prescribed by the doctor',
  },
  3: {
    height: '158', weight: '52', hereditaryDiseases: 'No known hereditary diseases in the family.',
    illnessHistory: 'Hip pain after a fall at home. Assessed at the hospital on 16 March 2026.',
    exams: [{ name: 'Pelvis X-ray', status: 'done', location: 'University Hospital Imaging Unit' }, { name: 'Follow-up scan', status: 'not-done', location: '' }],
    diagnoses: 'Hip fracture.', treatments: 'Mobility support and regular orthopedic follow-up.',
    fractureDetails: 'Right hip fracture.', fractureSurgery: 'yes', fractureOtherCare: 'Post-operative review is scheduled.',
    medication: 'Paracetamol', medicationDosage: 'As prescribed by the doctor',
  },
  4: {
    height: '171', weight: '69', hereditaryDiseases: 'No known hereditary diseases in the family.',
    illnessHistory: 'Wrist pain following a fall. Initial consultation completed on 21 June 2026.',
    exams: [{ name: 'Wrist X-ray', status: 'done', location: 'Downtown Imaging Center' }, { name: 'Control X-ray', status: 'not-done', location: '' }],
    diagnoses: 'Wrist fracture.', treatments: 'Wrist brace and follow-up appointment.',
    fractureDetails: 'Wrist fracture.', fractureSurgery: 'no', fractureOtherCare: 'Brace fitted during the initial visit.',
    medication: 'Paracetamol', medicationDosage: 'As prescribed by the doctor',
  },
};

function completeSampleProfiles(patientList) {
  return patientList.map((patient) => {
    const sampleProfile = sampleMedicalProfiles[patient.id];
    if (!sampleProfile) return patient;
    const completedPatient = { ...sampleProfile, ...patient };
    Object.entries(sampleProfile).forEach(([key, value]) => {
      if (patient[key] == null || patient[key] === '') completedPatient[key] = value;
    });
    return completedPatient;
  });
}



export default function PatientsPage() {
  const { t, language } = usePreferences();
  const { doctor } = useDoctorProfile();
  const specialty = String(doctor.specialty || '').toLowerCase();
  const isPhysicalTherapist = specialty.includes('physical') || specialty.includes('kiné') || specialty.includes('kine') || specialty.includes('معالج');
  const isDoctor = !isPhysicalTherapist;
  const [search, setSearch] = useState('');
  const [editingPatient, setEditingPatient] = useState(null);
  const [editingPlanPatient, setEditingPlanPatient] = useState(null);
  const [editingPlanTab, setEditingPlanTab] = useState('exercises');
  const [questionsOnly, setQuestionsOnly] = useState(false);
 const [patients, setPatients] = useState(() => {
  try {
    const savedPatients = localStorage.getItem('kineora-patients');
    const existingPatients = savedPatients ? JSON.parse(savedPatients) : null;
    const initialPatients = Array.isArray(existingPatients) && existingPatients.length
      ? existingPatients
      : [
          { id: 1, name: 'Yacine', guardian: 'Fatima', conditionKey: 'forearmFracture', week: 4, totalWeeks: 6, progressPercent: 66, avatar: '👦' },
          { id: 2, name: 'Amira', guardian: 'Karim', conditionKey: 'clavicleFracture', week: 3, totalWeeks: 8, progressPercent: 38, avatar: '👧' },
          { id: 3, name: 'Mohamed', guardian: 'Rachid', conditionKey: 'hipFracture', week: 2, totalWeeks: 12, progressPercent: 18, avatar: '👦' },
          { id: 4, name: 'Salim', guardian: 'Personal patient', conditionKey: 'wristFracture', week: 5, totalWeeks: 6, progressPercent: 84, avatar: '🧑' },
        ];
    const completedProfiles = completeSampleProfiles(initialPatients);
    return completedProfiles.some((patient) => patient.id === sampleMedicalProfilePatient.id)
      ? completedProfiles
      : [...completedProfiles, sampleMedicalProfilePatient];
  } catch {
    return [];
  }
});
useEffect(() => {
  localStorage.setItem('kineora-patients', JSON.stringify(patients));
}, [patients]);

const [showAddPatient, setShowAddPatient] = useState(false);

  const filteredPatients = patients.filter((patient) =>
  `${patient.name} ${patient.guardian || ''}`
    .toLowerCase()
    .includes(search.toLowerCase())
  );
   const [selectedPatient, setSelectedPatient] = useState(null);
   if (selectedPatient) {
  return (
    <PatientDetailsPage
      patient={selectedPatient}
      onBack={() => setSelectedPatient(null)}
    />
  );
}


if (editingPatient) {
  return (
    <EditPatientProfilePage
      patient={editingPatient}
      onBack={() => setEditingPatient(null)}
      onSave={(medicationData) => {
        setPatients((current) => current.map((patient) => (
          patient.id === editingPatient.id ? { ...patient, ...medicationData } : patient
        )));
        setEditingPatient(null);
      }}
    />
  );
}

if (editingPlanPatient) {
  return (
    <EditPlanPage
      patient={editingPlanPatient}
      initialExercises={editingPlanPatient.exercises || []}
      initialTab={editingPlanTab}
      questionsOnly={questionsOnly}
      onBack={() => setEditingPlanPatient(null)}
      onSave={(planData) => {
        setPatients((current) => current.map((patient) => (
          patient.id === editingPlanPatient.id ? { ...patient, ...planData } : patient
        )));
        setEditingPlanPatient(null);
      }}
    />
  );
}

  return (
    <section className="patients-page">
      <div className="section-title">
        <h3>{t.followUp}</h3>
        <div className="patient-tools">
  <label className="patient-search">
    <Search size={16} />
    <input
      type="search"
      value={search}
      onChange={(event) => setSearch(event.target.value)}
      placeholder={t.searchPatient || 'Search patient'}
    />
  </label>

  <button
  className="add-patient"
  type="button"
  onClick={() => setShowAddPatient(true)}
>
  <Plus size={14} />
  {t.addPatient || 'Add patient'}
</button>
</div>
      </div>

      <div className="patient-list">
{filteredPatients.map((patient) => (
  <article className="patient-card" key={patient.id}>
    <div className="patient-heading">
      <span className="patient-avatar">{patient.avatar}</span>

      <div>
        <strong className="sensitive-data">{patient.name}</strong>
        {patient.guardian && (
          <small>
            {t.patientLabel}: <span className="guardian-sensitive-data">{patient.guardian}</span>
          </small>
        )}
      </div>

      <span className="status private-health-data">
        {patient.conditionKey
          ? t[patient.conditionKey]
          : patient.condition || t.notProvided || 'Not specified'}
      </span>
    </div>

    <p>
      <span>
        {t.week} {patient.week} {t.of} {patient.totalWeeks}
      </span>
      <strong>{patient.progressPercent}%</strong>
    </p>

    <div className="progress">
      <span style={{ width: `${patient.progressPercent}%` }} />
    </div>

    <div className="patient-actions">
      <button
        className="details"
        type="button"
        onClick={() => setSelectedPatient(patient)}
      >
        {t.viewReport || (language === 'fr' ? 'Voir le rapport' : language === 'ar' ? 'عرض التقرير' : 'View report')}
      </button>

      <button
        className="icon-action"
        type="button"
        aria-label="Edit patient"
        onClick={() => setEditingPatient(patient)}
      >
        <Pencil size={15} />
      </button>

      <button
        className="icon-action"
        type="button"
        aria-label={isDoctor ? t.prescribedMedication : t.editPlan || 'Edit exercise plan'}
        title={isDoctor ? t.prescribedMedication : t.editPlan || 'Edit exercise plan'}
        onClick={() => { setEditingPlanTab(isDoctor ? 'medication' : 'exercises'); setQuestionsOnly(false); setEditingPlanPatient(patient); }}
      >
        {isDoctor ? <Pill size={16} /> : <Dumbbell size={16} />}
      </button>

      <button
        className="icon-action patient-questions-action"
        type="button"
        aria-label={t.patientQuestions || 'Questions'}
        title={t.patientQuestions || 'Questions'}
        onClick={() => { setEditingPlanTab('questions'); setQuestionsOnly(true); setEditingPlanPatient(patient); }}
      >
        <MessageCircle size={16} />
      </button>
    </div>
  </article>
))}
      </div>

      {showAddPatient && (
          <AddPatientModal
            isDoctor={isDoctor}
            onClose={() => setShowAddPatient(false)}
            onSave={(newPatient) => {
              setPatients((current) => [...current, newPatient]);
              setShowAddPatient(false);
            }}
          />
      )}

    </section>
  );
}
