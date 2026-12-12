const exerciseDayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function readLocalJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

export function getDashboardNotifications() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = localDateKey(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowKey = localDateKey(tomorrow);
  const monday = new Date(today);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const mondayKey = localDateKey(monday);
  const storedAppointments = readLocalJson('kineora_appointments', null);
  const appointments = Array.isArray(storedAppointments)
    ? storedAppointments
    : [
        { id: 'APT-101', patientName: 'Yacine', date: todayKey, time: '09:30', statusKey: 'confirmed' },
        { id: 'APT-102', patientName: 'Amira', date: todayKey, time: '11:00', statusKey: 'pending' },
        { id: 'APT-103', patientName: 'Mohamed', date: tomorrowKey, time: '13:45', statusKey: 'confirmed' },
      ];
  const patients = readLocalJson('kineora-patients', []);
  const exerciseLog = readLocalJson('kineora-exercise-completion', {});
  const notices = [];

  appointments.forEach((item) => {
    if (!item.date || item.statusKey === 'completed') return;
    if (item.date === todayKey) {
      notices.push({
        id: `appointment-${item.id}-${todayKey}`,
        kind: item.statusKey === 'pending' ? 'needsConfirmation' : 'appointmentToday',
        patientName: item.patientName,
        detail: item.time,
        page: 'appointments',
      });
    } else if (item.date === tomorrowKey) {
      notices.push({
        id: `appointment-${item.id}-${tomorrowKey}`,
        kind: 'appointmentTomorrow',
        patientName: item.patientName,
        detail: item.time,
        page: 'appointments',
      });
    } else if (item.date >= mondayKey && item.date < todayKey) {
      notices.push({
        id: `visit-${item.id}-incomplete`,
        kind: 'visitIncomplete',
        patientName: item.patientName,
        detail: item.date,
        page: 'appointments',
      });
    }
  });

  const todayDayKey = exerciseDayKeys[(today.getDay() + 6) % 7];
  if (Array.isArray(patients)) {
    patients.forEach((patient) => {
      const exercises = Array.isArray(patient.exercises) ? patient.exercises : [];
      const scheduled = exercises.filter((exercise) => (
        typeof exercise === 'string' || !exercise.days || exercise.days.includes(todayDayKey)
      ));
      if (!scheduled.length) return;
      const completed = exerciseLog[patient.id]?.[todayKey] || {};
      const remaining = scheduled.filter((exercise) => (
        !completed[typeof exercise === 'string' ? exercise : exercise.id || exercise.name]
      )).length;
      if (remaining > 0) {
        notices.push({
          id: `exercise-${patient.id}-${todayKey}`,
          kind: 'exerciseTracking',
          patientName: patient.name,
          detail: `${remaining}/${scheduled.length}`,
          page: 'patients',
        });
      }
    });
  }

  return notices;
}

export function readNotificationIds() {
  const ids = readLocalJson('kineora-read-notifications', []);
  return Array.isArray(ids) ? ids : [];
}

export function saveNotificationIds(ids) {
  try {
    localStorage.setItem('kineora-read-notifications', JSON.stringify(ids));
    return true;
  } catch (error) {
    console.error('Could not save notification state:', error);
    return false;
  }
}
