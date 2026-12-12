import { settingsPageTranslations } from '../i18n/translations.js';
import { useEffect, useState } from 'react';
import usePreferences from '../hooks/usePreferences.js';
import { downloadPdf } from '../utils/downloadPdf.js';
import {
  Accessibility,
  Check,
  ChevronDown,
  Download,
  Globe,
  HelpCircle,
  Languages,
  LockKeyhole,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
} from 'lucide-react';

const A11Y_KEY = 'kineora-settings-accessibility';
const FIELD_TRANSLATIONS = {
  id: 'id', name: 'patientName', patientName: 'patientName', guardian: 'guardianLabel',
  condition: 'conditionLabel', conditionKey: 'conditionLabel', progressPercent: 'progress',
  adherencePercent: 'adherence', week: 'week', currentWeek: 'week', totalWeeks: 'totalWeeks',
  height: 'heightCm', weight: 'weightKg', hereditaryDiseases: 'familyHereditaryHistory',
  illnessHistory: 'illnessHistory', exams: 'examinations', status: 'examinationStatus',
  statusKey: 'examinationStatus', typeKey: 'appointmentType', location: 'examLocation', date: 'date',
  time: 'time', diagnoses: 'diagnoses', treatments: 'treatments', fractureDetails: 'fractureDetails',
  fractureSurgery: 'fractureSurgery', fractureOtherCare: 'fractureOtherCare',
  currentMedication: 'currentMedications', currentMedicationDosage: 'currentMedicationDosage',
  medication: 'prescribedMedication', medicationDosage: 'prescribedMedicationDosage', dosage: 'dosage',
  title: 'title', messages: 'messages', from: 'sender', text: 'message', textKey: 'message',
  updatedAt: 'updatedAt', textScale: 'textSize', largeControls: 'largeControls', visibleFocus: 'visibleFocus',
  specialty: 'specialty', email: 'email', phone: 'phoneNumber', hospital: 'hospital', address: 'address',
  licenseNumber: 'licenseNumber', bio: 'bio', avatar: 'avatar',
};

function readableKey(key, common) {
  const translationKey = FIELD_TRANSLATIONS[key];
  if (translationKey && common[translationKey]) return common[translationKey];
  if (common[key]) return common[key];
  return key.replace(/([A-Z])/g, ' $1').replace(/[_-]+/g, ' ').replace(/^./, (letter) => letter.toUpperCase());
}

function formatLocalValue(value, common, labels, depth = 0, field = '') {
  const indent = '  '.repeat(depth);
  if (Array.isArray(value)) {
    if (!value.length) return [`${indent}${labels.emptyData}`];
    return value.flatMap((item, index) => {
      if (item && typeof item === 'object') {
        const heading = item.name || item.patientName || item.title || `${labels.record} ${index + 1}`;
        return [`${indent}${heading}`, ...formatLocalValue(item, common, labels, depth + 1, field)];
      }
      return [`${indent}${labels.record} ${index + 1}: ${String(item)}`];
    });
  }
  if (value && typeof value === 'object') {
    return Object.entries(value)
      .filter(([key]) => !/password|credential|secret/i.test(key))
      .flatMap(([key, nested]) => {
      const label = readableKey(key, common);
      if (nested && typeof nested === 'object') {
        return [`${indent}${label}:`, ...formatLocalValue(nested, common, labels, depth + 1, key)];
      }
      let display = nested == null || nested === '' ? '—' : String(nested);
      if (typeof nested === 'boolean') display = nested ? labels.yes : labels.no;
      if (typeof nested === 'string' && ['status', 'statusKey', 'typeKey', 'conditionKey', 'fractureSurgery', 'from'].includes(key)) {
        display = (key === 'status' && nested === 'done' ? common.examDone : key === 'status' && nested === 'not-done' ? common.examNotDone : common[nested]) || (nested === 'yes' ? labels.yes : nested === 'no' ? labels.no : nested);
      }
      return [`${indent}${label}: ${display}`];
    });
  }
  if (value == null || value === '') return [`${indent}${labels.emptyData}`];
  return [`${indent}${readableKey(field, common)}: ${String(value)}`];
}

function classifyLocalKey(key, labels) {
  const normalized = key.toLowerCase().replaceAll('_', '-');
  if (normalized.includes('patients')) return ['patients', labels.patientsSection];
  if (normalized.includes('appointment')) return ['appointments', labels.appointmentsSection];
  if (normalized.includes('patient-tips')) return ['tips', labels.tipsSection];
  if (normalized.includes('doctor-profile')) return ['doctor', labels.doctorSection];
  if (normalized.includes('ai-conversations')) return ['assistant', labels.assistantSection];
  if (normalized.includes('accessibility') || normalized.includes('privacy') || normalized.includes('guardian') || normalized.includes('health') || normalized.includes('theme') || normalized.includes('language')) return ['preferences', labels.preferencesSection];
  return ['other', labels.otherSection];
}

function localKeyTitle(key, common, labels) {
  const normalized = key.toLowerCase().replace(/^kineora[-_]?/, '').replaceAll('_', '-');
  const translated = {
    patients: labels.patientsSection,
    appointments: labels.appointmentsSection,
    'patient-tips': labels.tipsSection,
    'doctor-profile': labels.doctorSection,
    'ai-conversations': labels.assistantSection,
    language: labels.languageSetting,
    theme: labels.theme,
    'privacy-mode': labels.privacyMode,
    'hide-guardian-names': labels.maskGuardianNames,
    'hide-health-info': labels.maskHealthInfo,
    'settings-accessibility': labels.accessibility,
    'read-notifications': labels.notifications,
  }[normalized];
  return translated || readableKey(normalized, common);
}

function loadAccessibility() {
  try {
    return JSON.parse(localStorage.getItem(A11Y_KEY) || '{}');
  } catch {
    return {};
  }
}

function SettingSwitch({ checked, onChange, label, description }) {
  return (
    <label className="settings-switch-row">
      <span><strong>{label}</strong><small>{description}</small></span>
      <input type="checkbox" checked={checked} onChange={onChange} />
    </label>
  );
}

function SettingsPage() {
  const {
    language, setLanguage, darkMode, toggleDarkMode, t: common,
    privacyMode, setPrivacyMode, guardianPrivacyMode, setGuardianPrivacyMode,
    healthPrivacyMode, setHealthPrivacyMode,
  } = usePreferences();
  const [accessibility, setAccessibility] = useState(() => {
    const saved = loadAccessibility();
    return {
      textScale: saved.textScale || (saved.largeText ? 'large' : 'normal'),
      largeControls: Boolean(saved.largeControls),
      visibleFocus: saved.visibleFocus !== false,
    };
  });
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [exportMessage, setExportMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(A11Y_KEY, JSON.stringify(accessibility));
    } catch (error) {
      console.error('Could not save accessibility preferences:', error);
    }
    document.documentElement.dataset.textScale = accessibility.textScale;
    document.documentElement.dataset.largeControls = accessibility.largeControls ? 'true' : 'false';
    document.documentElement.dataset.visibleFocus = accessibility.visibleFocus ? 'true' : 'false';
  }, [accessibility]);



  const labels = settingsPageTranslations[language] || settingsPageTranslations.en;
  const languages = [
    { code: 'en', name: 'English', native: 'English', short: 'EN' },
    { code: 'fr', name: 'French', native: 'Français', short: 'FR' },
    { code: 'ar', name: 'Arabic', native: 'العربية', short: 'AR' },
  ];

  async function exportLocalData() {
    try {
      setExportMessage('');
      const grouped = new Map();
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (!key || !key.toLowerCase().startsWith('kineora')) continue;
        if (key === 'kineora-demo-users' || key === 'kineora-last-login-identifier' || key.includes('demo_activity_seeded')) continue;
        const rawValue = localStorage.getItem(key);
        let value = rawValue;
        try {
          value = JSON.parse(rawValue);
        } catch { /* Keep plain-text preferences as-is. */ }
        const [groupId, groupTitle] = classifyLocalKey(key, labels);
        if (!grouped.has(groupId)) grouped.set(groupId, { title: groupTitle, lines: [] });
        grouped.get(groupId).lines.push(`${localKeyTitle(key, common, labels)}:`, ...formatLocalValue(value, common, labels, 1, key));
      }

      const sections = [...grouped.values()];
      if (!sections.length) sections.push({ title: labels.pdfTitle, lines: [labels.emptyData] });
      await downloadPdf({
        title: labels.pdfTitle,
        filename: `kineora-local-data-${new Date().toISOString().slice(0, 10)}`,
        language,
        sections,
      });
      setExportMessage(labels.exported);
    } catch (error) {
      console.error('Could not export local KINEORA data:', error);
      setExportMessage(labels.exportFailed);
    }
  }

  function updateAccessibility(key) {
    setAccessibility((current) => ({ ...current, [key]: !current[key] }));
  }

  function setTextScale(textScale) {
    setAccessibility((current) => ({ ...current, textScale }));
  }

  return (
    <main className="settings-page preferences-settings-page">
      <header className="preferences-page-header">
        <div className="preferences-heading-icon"><Palette size={25} /></div>
        <div>
          <span className="preferences-eyebrow">{labels.preferences}</span>
          <h1>{labels.title}</h1>
          <p>{labels.subtitle}</p>
        </div>
      </header>

      <section className="preferences-section">
        <button type="button" className="preferences-section-heading-button" onClick={() => setAppearanceOpen(!appearanceOpen)} aria-expanded={appearanceOpen}>
          <div className="preferences-section-icon"><Sun size={20} /></div>
          <div className="preferences-section-heading-copy"><h2>{labels.appearance}</h2><p>{labels.appearanceDesc}</p></div>
          <ChevronDown size={19} />
        </button>
        {appearanceOpen && <div className="preferences-options-grid">
          <button type="button" className={`preferences-option ${!darkMode ? 'is-selected' : ''}`} onClick={() => { if (darkMode) toggleDarkMode(); }} aria-pressed={!darkMode}>
            <span className="preferences-option-icon light-icon"><Sun size={25} /></span>
            <span className="preferences-option-content"><strong>{labels.light}</strong><small>{labels.lightDesc}</small></span>
            <span className="preferences-option-check">{!darkMode && <Check size={16} />}</span>
          </button>
          <button type="button" className={`preferences-option ${darkMode ? 'is-selected' : ''}`} onClick={() => { if (!darkMode) toggleDarkMode(); }} aria-pressed={darkMode}>
            <span className="preferences-option-icon dark-icon"><Moon size={25} /></span>
            <span className="preferences-option-content"><strong>{labels.dark}</strong><small>{labels.darkDesc}</small></span>
            <span className="preferences-option-check">{darkMode && <Check size={16} />}</span>
          </button>
        </div>}
      </section>

      <section className="preferences-section">
        <button type="button" className="preferences-section-heading-button" onClick={() => setLanguageOpen(!languageOpen)} aria-expanded={languageOpen}>
          <div className="preferences-section-icon"><Languages size={20} /></div>
          <div className="preferences-section-heading-copy"><h2>{labels.language}</h2><p>{labels.languageDesc}</p></div>
          <ChevronDown size={19} />
        </button>
        {languageOpen && <div className="preferences-language-list">
          {languages.map((item) => (
            <button type="button" key={item.code} className={`preferences-language-option ${language === item.code ? 'is-selected' : ''}`} onClick={() => setLanguage(item.code)} aria-pressed={language === item.code}>
              <span className="preferences-language-code">{item.short}</span>
              <span className="preferences-language-name"><strong>{item.native}</strong><small>{item.name}</small></span>
              <span className="preferences-language-check">{language === item.code && <Check size={17} />}</span>
            </button>
          ))}
        </div>}
      </section>

      <section className="preferences-section">
        <div className="preferences-section-heading">
          <div className="preferences-section-icon"><Accessibility size={20} /></div>
          <div><h2>{labels.accessibility}</h2><p>{labels.accessibilityDesc}</p></div>
        </div>
        <div className="settings-switch-list">
          <div className="settings-text-size-row">
            <strong>{labels.textSize}</strong>
            <div className="settings-segmented-control" role="group" aria-label={labels.textSize}>
              {['normal', 'large', 'xlarge'].map((size) => (
                <button type="button" key={size} className={accessibility.textScale === size ? 'selected' : ''} onClick={() => setTextScale(size)} aria-pressed={accessibility.textScale === size}>
                  {size === 'normal' ? labels.normalText : size === 'large' ? labels.largerText : labels.extraLargeText}
                </button>
              ))}
            </div>
          </div>
          <SettingSwitch checked={Boolean(accessibility.largeControls)} onChange={() => updateAccessibility('largeControls')} label={labels.largeControls} description={labels.largeControlsDesc} />
          <SettingSwitch checked={Boolean(accessibility.visibleFocus)} onChange={() => updateAccessibility('visibleFocus')} label={labels.visibleFocus} description={labels.visibleFocusDesc} />
        </div>
      </section>

      <section className="preferences-section">
        <div className="preferences-section-heading">
          <div className="preferences-section-icon"><ShieldCheck size={20} /></div>
          <div><h2>{labels.privacy}</h2><p>{labels.privacyDesc}</p></div>
        </div>
        <div className="settings-privacy-card">
          <div className="settings-privacy-icon"><LockKeyhole size={19} /></div>
          <div><strong>{labels.localDataTitle}</strong><p>{labels.localDataDesc}</p></div>
        </div>
        <div className="settings-switch-list settings-privacy-toggle">
          <SettingSwitch checked={privacyMode} onChange={() => setPrivacyMode(!privacyMode)} label={labels.maskNames} description={labels.maskNamesDesc} />
          <SettingSwitch checked={guardianPrivacyMode} onChange={() => setGuardianPrivacyMode(!guardianPrivacyMode)} label={labels.maskGuardianNames} description={labels.maskGuardianNamesDesc} />
          <SettingSwitch checked={healthPrivacyMode} onChange={() => setHealthPrivacyMode(!healthPrivacyMode)} label={labels.maskHealthInfo} description={labels.maskHealthInfoDesc} />
        </div>
        <div className="settings-data-actions">
          <button type="button" className="settings-export-button" onClick={exportLocalData}><Download size={16} />{labels.exportData}</button>
          {exportMessage && <span role="status">{exportMessage}</span>}
        </div>
        <p className="settings-security-note">{labels.securityNote}</p>
      </section>

      <section className="preferences-section">
        <div className="preferences-section-heading">
          <div className="preferences-section-icon"><HelpCircle size={20} /></div>
          <div><h2>{labels.help}</h2><p>{labels.helpDesc}</p></div>
        </div>
        <div className="settings-faq-list">
          {labels.faq.map(([question, answer], index) => (
            <div className={`settings-faq-item ${openFaq === index ? 'is-open' : ''}`} key={question}>
              <button type="button" onClick={() => setOpenFaq(openFaq === index ? null : index)} aria-expanded={openFaq === index}>
                <span>{question}</span><ChevronDown size={17} />
              </button>
              {openFaq === index && <p>{answer}</p>}
            </div>
          ))}
        </div>
      </section>

      <div className="preferences-footer">
        <Globe size={15} />
        <span>{labels.theme} · {darkMode ? labels.dark : labels.light}</span>
        <span className="preferences-footer-separator">|</span>
        <span>{labels.languageSetting} · {language.toUpperCase()}</span>
        <span className="preferences-footer-separator">|</span>
        <span>{labels.about} · {labels.aboutDesc}</span>
      </div>
    </main>
  );
}

export default SettingsPage;
