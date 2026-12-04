const STORAGE_KEY = 'kineora_appointments';
const SAMPLE_SEEDED_KEY = 'kineora_demo_activity_seeded';

function toDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getDateString(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toDateKey(date);
}

function createInitialAppointments() {
  return [
    { id: 'APT-101', patientName: 'Yacine', date: getDateString(), time: '09:30', typeKey: 'checkup', statusKey: 'confirmed' },
    { id: 'APT-102', patientName: 'Amira', date: getDateString(), time: '11:00', typeKey: 'xray', statusKey: 'pending' },
    { id: 'APT-103', patientName: 'Mohamed', date: getDateString(1), time: '13:45', typeKey: 'teleconsultation', statusKey: 'confirmed' },
    { id: 'APT-104', patientName: 'Sara', date: getDateString(2), time: '10:30', typeKey: 'checkup', statusKey: 'pending' },
  ];
}

function getCompletedSampleVisits() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monday = new Date(today);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const daysElapsed = Math.floor((today - monday) / 86400000);
  const dayCount = Math.min(daysElapsed + 1, 3);
  const samplePatients = [
    ['Yacine', 'checkup'],
    ['Amira', 'xray'],
    ['Mohamed', 'teleconsultation'],
    ['Salim', 'checkup'],
    ['Nadia', 'xray'],
    ['Sara', 'teleconsultation'],
  ];

  return Array.from({ length: dayCount * 2 }, (_, index) => {
    const visitDate = new Date(monday);
    visitDate.setDate(monday.getDate() + Math.floor(index / 2));
    return {
      id: `DEMO-ACTIVITY-${toDateKey(visitDate)}-${index + 1}`,
      patientName: samplePatients[index][0],
      date: toDateKey(visitDate),
      time: index % 2 === 0 ? '09:30' : '11:00',
      typeKey: samplePatients[index][1],
      statusKey: 'completed',
    };
  });
}

export function loadClinicAppointments() {
  let appointments = createInitialAppointments();

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) appointments = parsed;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monday = new Date(today);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const weekStart = toDateKey(monday);
    const weekEnd = toDateKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6));
    const seededKey = `${SAMPLE_SEEDED_KEY}_${weekStart}`;

    if (localStorage.getItem(seededKey) !== 'true') {
      const hasCompletedVisit = appointments.some((item) => (
        item.statusKey === 'completed' && item.date >= weekStart && item.date <= weekEnd
      ));

      if (!hasCompletedVisit) appointments = [...appointments, ...getCompletedSampleVisits()];
      localStorage.setItem(seededKey, 'true');
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  } catch (error) {
    console.error('Could not initialize clinic activity data:', error);
  }

  return appointments;
}
