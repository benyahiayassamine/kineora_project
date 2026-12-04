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
  medication: 'medicationLabel', medicationDosage: 'dosage', dosage: 'dosage',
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
    return Object.entries(value).flatMap(([key, nested]) => {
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

  const content = {
    en: {
      title: 'Settings', subtitle: 'Personalize your workspace and make KINEORA yours.',
      preferences: 'YOUR WORKSPACE', appearance: 'Appearance', appearanceDesc: 'Choose the visual theme that feels right for you.',
      light: 'Light mode', lightDesc: 'A clean and bright interface.', dark: 'Dark mode', darkDesc: 'A comfortable interface for low-light environments.',
      language: 'Language', languageDesc: 'Choose the language used throughout your workspace.',
      active: 'Active', theme: 'Display theme', languageSetting: 'Interface language',
      accessibility: 'Accessibility', accessibilityDesc: 'Adjust the interface to make it more comfortable to use.',
      largerText: 'Larger text', largerTextDesc: 'Increase text size across the dashboard.',
      textSize: 'Text size', normalText: 'Default', extraLargeText: 'Extra large', highContrast: 'Higher contrast', highContrastDesc: 'Make text and controls easier to distinguish.',
      largeControls: 'Larger buttons and controls', largeControlsDesc: 'Make common buttons and controls easier to click or tap.',
      visibleFocus: 'Keyboard focus highlight', visibleFocusDesc: 'Show a clear outline around the control selected with your keyboard.',
      privacy: 'Privacy and data', privacyDesc: 'Understand where your clinic workspace data is stored.',
      localDataTitle: 'Your data stays in this browser',
      localDataDesc: 'This demo stores patient, appointment, and preference data in this browser. It is not sent to a clinic server.',
      maskNames: 'Hide patient names', maskNamesDesc: 'Blur patient names across the dashboard when someone may see your screen.',
      maskGuardianNames: 'Hide guardian names', maskGuardianNamesDesc: 'Blur parent and guardian names separately from patient names.',
      maskHealthInfo: 'Hide medical information', maskHealthInfoDesc: 'Blur diagnoses and medication details on screen.',
      privacyModeOn: 'Patient name privacy is on.', privacyModeOff: 'Patient names are visible.',
      exportData: 'Export my local data', exported: 'Your PDF backup has been downloaded.', exportFailed: 'Could not create the PDF backup.',
      pdfTitle: 'KINEORA local data', patientsSection: 'Patients', appointmentsSection: 'Appointments', tipsSection: 'Patient tips', doctorSection: 'Doctor profile', assistantSection: 'Assistant conversations', preferencesSection: 'Preferences', otherSection: 'Other saved data', emptyData: 'No data saved', record: 'Record', yes: 'Yes', no: 'No',
      privacyMode: 'Patient name privacy', notifications: 'Notifications',
      securityNote: 'Use this only on a trusted device. Signing out does not erase saved clinic data from this browser.',
      help: 'Help and answers', helpDesc: 'Quick guidance for the main KINEORA dashboard features.',
      faq: [
        ['How do I update patient medication?', 'Open Patients, choose a patient, select Edit medication, then update the medication name or dosage and save.'],
        ['What appears in the patient report?', 'The patient report shows progress, adherence, diagnosis, and the medication saved for that patient.'],
        ['Where is my data saved?', 'This demo saves its records in your browser storage on this device. Clearing browser data can remove those records, so export a copy first if you need one.'],
        ['How do I change the dashboard language?', 'Choose English, Français, or العربية in the Language section. Your selection applies across the dashboard.'],
      ],
      about: 'About KINEORA', aboutDesc: 'Doctor dashboard · Local demo edition',
    },
    fr: {
      title: 'Paramètres', subtitle: 'Personnalisez votre espace de travail KINEORA.',
      preferences: 'VOTRE ESPACE', appearance: 'Apparence', appearanceDesc: 'Choisissez le thème qui vous convient.',
      light: 'Mode clair', lightDesc: 'Une interface lumineuse et épurée.', dark: 'Mode sombre', darkDesc: 'Une interface confortable dans un environnement sombre.',
      language: 'Langue', languageDesc: 'Choisissez la langue de votre espace de travail.',
      active: 'Actif', theme: 'Thème d’affichage', languageSetting: 'Langue de l’interface',
      accessibility: 'Accessibilité', accessibilityDesc: 'Ajustez l’interface pour améliorer le confort d’utilisation.',
      largerText: 'Texte plus grand', largerTextDesc: 'Augmenter la taille du texte dans le tableau de bord.',
      textSize: 'Taille du texte', normalText: 'Normale', extraLargeText: 'Très grande', highContrast: 'Contraste renforcé', highContrastDesc: 'Mieux distinguer le texte et les commandes.',
      largeControls: 'Boutons et commandes plus grands', largeControlsDesc: 'Faciliter le clic ou l’utilisation tactile des commandes courantes.',
      visibleFocus: 'Repère de focus clavier', visibleFocusDesc: 'Afficher un contour clair autour de l’élément sélectionné au clavier.',
      privacy: 'Confidentialité et données', privacyDesc: 'Découvrez où sont conservées les données de votre espace clinique.',
      localDataTitle: 'Vos données restent dans ce navigateur',
      localDataDesc: 'Cette démo conserve les données des patients, rendez-vous et préférences dans ce navigateur. Elles ne sont pas envoyées à un serveur médical.',
      maskNames: 'Masquer les noms des patients', maskNamesDesc: 'Flouter les noms des patients dans le tableau de bord si quelqu’un peut voir votre écran.',
      maskGuardianNames: 'Masquer les noms des accompagnants', maskGuardianNamesDesc: 'Flouter séparément les noms des parents et accompagnants.',
      maskHealthInfo: 'Masquer les informations médicales', maskHealthInfoDesc: 'Flouter les diagnostics et médicaments à l’écran.',
      privacyModeOn: 'La confidentialité des noms des patients est activée.', privacyModeOff: 'Les noms des patients sont visibles.',
      exportData: 'Exporter mes données locales', exported: 'Votre sauvegarde PDF a été téléchargée.', exportFailed: 'Impossible de créer la sauvegarde PDF.',
      pdfTitle: 'Données locales KINEORA', patientsSection: 'Patients', appointmentsSection: 'Rendez-vous', tipsSection: 'Conseils aux patients', doctorSection: 'Profil du médecin', assistantSection: 'Conversations avec l’assistant', preferencesSection: 'Préférences', otherSection: 'Autres données enregistrées', emptyData: 'Aucune donnée enregistrée', record: 'Fiche', yes: 'Oui', no: 'Non',
      privacyMode: 'Confidentialité des noms', notifications: 'Notifications',
      securityNote: 'Utilisez cette application uniquement sur un appareil de confiance. La déconnexion ne supprime pas les données cliniques enregistrées dans ce navigateur.',
      help: 'Aide et réponses', helpDesc: 'Quelques conseils pour utiliser les principales fonctions de KINEORA.',
      faq: [
        ['Comment modifier le médicament d’un patient ?', 'Ouvrez Patients, choisissez un patient puis sélectionnez Modifier le médicament pour changer le nom ou la posologie. Enregistrez pour conserver les modifications.'],
        ['Que contient le rapport du patient ?', 'Le rapport du patient affiche sa progression, son adhésion, son diagnostic et les médicaments enregistrés.'],
        ['Où sont enregistrées mes données ?', 'Cette démo conserve les données dans le stockage du navigateur sur cet appareil. Effacer les données du navigateur peut les supprimer ; exportez une copie si nécessaire.'],
        ['Comment changer la langue ?', 'Choisissez English, Français ou العربية dans la section Langue. Le choix s’applique à tout le tableau de bord.'],
      ],
      about: 'À propos de KINEORA', aboutDesc: 'Tableau de bord médecin · Démo locale',
    },
    ar: {
      title: 'الإعدادات', subtitle: 'خصص مساحة عملك واجعل KINEORA تناسب تفضيلاتك.',
      preferences: 'مساحة العمل', appearance: 'المظهر', appearanceDesc: 'اختر المظهر الذي يناسبك.',
      light: 'الوضع النهاري', lightDesc: 'واجهة مشرقة ومريحة للعين.', dark: 'الوضع الليلي', darkDesc: 'واجهة مريحة في الإضاءة المنخفضة.',
      language: 'اللغة', languageDesc: 'اختر لغة واجهة الاستخدام.',
      active: 'مفعّل', theme: 'مظهر العرض', languageSetting: 'لغة الواجهة',
      accessibility: 'إمكانية الوصول', accessibilityDesc: 'عدّل الواجهة لتكون أسهل وأكثر راحة في الاستخدام.',
      largerText: 'تكبير النص', largerTextDesc: 'زيادة حجم النص في لوحة التحكم.',
      textSize: 'حجم النص', normalText: 'عادي', extraLargeText: 'كبير جدًا', highContrast: 'تباين أعلى', highContrastDesc: 'اجعل النص والأزرار أوضح وأسهل للتمييز.',
      largeControls: 'أزرار وعناصر تحكم أكبر', largeControlsDesc: 'اجعل الأزرار وعناصر التحكم أسهل للنقر واللمس.',
      visibleFocus: 'إبراز التركيز بلوحة المفاتيح', visibleFocusDesc: 'أظهر إطارًا واضحًا حول العنصر المحدد بلوحة المفاتيح.',
      privacy: 'الخصوصية والبيانات', privacyDesc: 'اعرف أين يتم حفظ بيانات مساحة العيادة.',
      localDataTitle: 'بياناتك محفوظة في هذا المتصفح',
      localDataDesc: 'يحفظ هذا العرض التجريبي بيانات المرضى والمواعيد والتفضيلات في المتصفح، ولا يرسلها إلى خادم العيادة.',
      maskNames: 'إخفاء أسماء المرضى', maskNamesDesc: 'طمس أسماء المرضى في لوحة التحكم عندما يكون هناك من يستطيع رؤية الشاشة.',
      maskGuardianNames: 'إخفاء أسماء المرافقين', maskGuardianNamesDesc: 'طمس أسماء الأولياء والمرافقين بشكل مستقل عن أسماء المرضى.',
      maskHealthInfo: 'إخفاء المعلومات الطبية', maskHealthInfoDesc: 'طمس التشخيصات والأدوية على الشاشة.',
      privacyModeOn: 'إخفاء أسماء المرضى مفعّل.', privacyModeOff: 'أسماء المرضى ظاهرة.',
      exportData: 'تصدير بياناتي المحلية', exported: 'تم تنزيل النسخة الاحتياطية PDF.', exportFailed: 'تعذر إنشاء نسخة PDF.',
      pdfTitle: 'بيانات KINEORA المحلية', patientsSection: 'المرضى', appointmentsSection: 'المواعيد', tipsSection: 'نصائح المرضى', doctorSection: 'ملف الطبيب', assistantSection: 'محادثات المساعد', preferencesSection: 'التفضيلات', otherSection: 'بيانات محفوظة أخرى', emptyData: 'لا توجد بيانات محفوظة', record: 'سجل', yes: 'نعم', no: 'لا',
      privacyMode: 'خصوصية أسماء المرضى', notifications: 'الإشعارات',
      securityNote: 'استخدم التطبيق على جهاز موثوق. تسجيل الخروج لا يحذف بيانات العيادة المحفوظة في هذا المتصفح.',
      help: 'المساعدة والأسئلة', helpDesc: 'إرشادات سريعة لاستخدام أهم ميزات لوحة KINEORA.',
      faq: [
        ['كيف أعدّل دواء المريض؟', 'افتح صفحة المرضى واختر المريض ثم اختر تعديل الدواء لتغيير اسمه أو جرعته، وبعدها احفظ التغييرات.'],
        ['ما المعلومات الموجودة في تقرير المريض؟', 'يعرض التقرير تقدم المريض والتزامه وتشخيصه والدواء المسجل له.'],
        ['أين تُحفظ بياناتي؟', 'يحفظ هذا العرض التجريبي البيانات في مساحة المتصفح على هذا الجهاز. قد يؤدي مسح بيانات المتصفح إلى حذفها، لذا صدّر نسخة إذا احتجت إليها.'],
        ['كيف أغيّر لغة لوحة التحكم؟', 'اختر English أو Français أو العربية من قسم اللغة، وسيُطبّق الاختيار على لوحة التحكم.'],
      ],
      about: 'حول KINEORA', aboutDesc: 'لوحة الطبيب · نسخة تجريبية محلية',
    },
  };

  const labels = content[language] || content.en;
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
