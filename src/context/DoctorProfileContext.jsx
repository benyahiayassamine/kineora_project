import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { currentDoctor } from '../data/mockData.js';
import { DoctorProfileContext } from './DoctorProfileContext.js';

const STORAGE_KEY = 'kineora_doctor_profile';
const PROFILES_STORAGE_KEY = 'kineora_doctor_profiles';

const EDITABLE_FIELDS = [
  'name',
  'specialty',
  'email',
  'hospital',
  'phone',
  'address',
  'licenseNumber',
  'bio',
];

function accountKey(email) {
  return String(email || '').trim().toLowerCase();
}

function readProfiles() {
  try {
    const value = JSON.parse(localStorage.getItem(PROFILES_STORAGE_KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function pickEditableFields(profile) {
  return Object.fromEntries(EDITABLE_FIELDS.map((key) => [key, profile[key] || '']));
}

function getInitialProfile() {
  try {
    const profiles = readProfiles();
    const initialKey = accountKey(currentDoctor.email);
    if (initialKey && profiles[initialKey]) {
      return { ...currentDoctor, ...profiles[initialKey] };
    }

    const savedProfile = localStorage.getItem(STORAGE_KEY);

    if (savedProfile) {
      const profile = {
        ...currentDoctor,
        ...JSON.parse(savedProfile),
      };
      const legacyKey = accountKey(profile.email);
      if (legacyKey && !profiles[legacyKey]) {
        profiles[legacyKey] = pickEditableFields(profile);
        localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
      }
      return profile;
    }
  } catch {
    console.error('Could not load doctor profile.');
  }

  return currentDoctor;
}

export function DoctorProfileProvider({ children }) {
  const [doctor, setDoctor] = useState(getInitialProfile);

  const updateDoctor = useCallback((updates) => {
    setDoctor((previous) => ({
      ...previous,
      ...Object.fromEntries(
        Object.entries(updates).filter(([key]) =>
          EDITABLE_FIELDS.includes(key),
        ),
      ),
    }));
  }, []);

  const selectDoctorAccount = useCallback((identity) => {
    const key = accountKey(identity.email);
    const savedProfile = key ? readProfiles()[key] : null;
    setDoctor({
      ...currentDoctor,
      ...(savedProfile || {}),
      ...identity,
      bio: savedProfile?.bio || '',
    });
  }, []);

  useEffect(() => {
    const profileToSave = pickEditableFields(doctor);
    const key = accountKey(doctor.email);
    if (key) {
      const profiles = readProfiles();
      profiles[key] = profileToSave;
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profileToSave));
  }, [doctor]);

  const value = useMemo(
    () => ({ doctor, updateDoctor, selectDoctorAccount }),
    [doctor, updateDoctor, selectDoctorAccount],
  );

  return (
    <DoctorProfileContext.Provider value={value}>
      {children}
    </DoctorProfileContext.Provider>
  );
}
