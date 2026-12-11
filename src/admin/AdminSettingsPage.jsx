import { useEffect, useState } from 'react';
import usePreferences from '../hooks/usePreferences.js';
import {
  Globe, Sun, Moon, UserRound, Bell, ShieldCheck, Info,
  Save, Clock, CalendarDays, LockKeyhole, Monitor, Mail
} from 'lucide-react';

const translations = {
  en: {
    general: 'General', account: 'Account', notifications: 'Notifications',
    security: 'Security', about: 'About KINEORA',
    language: 'Language', languageDesc: 'Choose your interface language.',
    appearance: 'Appearance', appearanceDesc: 'Choose your preferred theme.',
    light: 'Light mode', dark: 'Dark mode',
    accountTitle: 'Admin account', accountDesc: 'Manage your local profile information.',
    fullName: 'Full name', email: 'Email address', role: 'Role',
    save: 'Save changes', saved: 'Changes saved locally.',
    notificationTitle: 'Notification preferences',
    supportNotif: 'Support requests', supportDesc: 'Updates about support tickets.',
    userNotif: 'New users', userDesc: 'Notifications when new accounts are created.',
    subscriptionNotif: 'Subscriptions', subscriptionDesc: 'Updates about subscriptions.',
    securityTitle: 'Account security',
    securityDesc: 'Security features require backend integration.',
    password: 'Password', passwordDesc: 'Password management will be connected to the authentication service.',
    twoFactor: 'Two-factor authentication', twoFactorDesc: 'Additional account protection will be available after backend integration.',
    sessions: 'Active sessions', sessionsDesc: 'Session management requires authentication backend support.',
    pending: 'Requires backend integration',
    aboutTitle: 'KINEORA Super Admin',
    aboutDesc: 'Administration interface for the KINEORA platform.',
    product: 'Product', platform: 'KINEORA',
    interface: 'Interface', interfaceValue: 'Super Admin Dashboard',
    status: 'Project status', statusValue: 'Frontend development',
    choose: 'Choose a section',
  },
  fr: {
    general: 'Général', account: 'Compte', notifications: 'Notifications',
    security: 'Sécurité', about: 'À propos de KINEORA',
    language: 'Langue', languageDesc: "Choisissez la langue de l'interface.",
    appearance: 'Apparence', appearanceDesc: "Choisissez le thème de l'interface.",
    light: 'Mode clair', dark: 'Mode sombre',
    accountTitle: 'Compte administrateur', accountDesc: 'Gérez les informations locales de votre profil.',
    fullName: 'Nom complet', email: 'Adresse e-mail', role: 'Rôle',
    save: 'Enregistrer', saved: 'Modifications enregistrées localement.',
    notificationTitle: 'Préférences de notification',
    supportNotif: 'Demandes de support', supportDesc: 'Mises à jour des demandes de support.',
    userNotif: 'Nouveaux utilisateurs', userDesc: 'Notifications lors de la création de comptes.',
    subscriptionNotif: 'Abonnements', subscriptionDesc: 'Mises à jour des abonnements.',
    securityTitle: 'Sécurité du compte',
    securityDesc: "Les fonctions de sécurité nécessitent l'intégration du Backend.",
    password: 'Mot de passe', passwordDesc: "La gestion du mot de passe sera reliée au service d'authentification.",
    twoFactor: 'Authentification à deux facteurs', twoFactorDesc: "Protection supplémentaire disponible après l'intégration du Backend.",
    sessions: 'Sessions actives', sessionsDesc: "La gestion des sessions nécessite le Backend d'authentification.",
    pending: 'Nécessite une intégration Backend',
    aboutTitle: 'KINEORA Super Admin',
    aboutDesc: "Interface d'administration de la plateforme KINEORA.",
    product: 'Produit', platform: 'KINEORA',
    interface: 'Interface', interfaceValue: 'Tableau de bord Super Admin',
    status: 'État du projet', statusValue: 'Développement Frontend',
    choose: 'Choisissez une section',
  },
  ar: {
    general: 'عام', account: 'الحساب', notifications: 'الإشعارات',
    security: 'الأمان', about: 'حول KINEORA',
    language: 'اللغة', languageDesc: 'اختر لغة واجهة الإدارة.',
    appearance: 'المظهر', appearanceDesc: 'اختر مظهر الواجهة المفضل.',
    light: 'الوضع الفاتح', dark: 'الوضع الداكن',
    accountTitle: 'حساب المسؤول', accountDesc: 'إدارة معلومات الملف الشخصي محلياً.',
    fullName: 'الاسم الكامل', email: 'البريد الإلكتروني', role: 'الدور',
    save: 'حفظ التغييرات', saved: 'تم حفظ التغييرات محلياً.',
    notificationTitle: 'إعدادات الإشعارات',
    supportNotif: 'طلبات الدعم', supportDesc: 'إشعارات حول تحديثات طلبات الدعم.',
    userNotif: 'المستخدمون الجدد', userDesc: 'إشعارات عند إنشاء حسابات جديدة.',
    subscriptionNotif: 'الاشتراكات', subscriptionDesc: 'إشعارات حول تحديثات الاشتراكات.',
    securityTitle: 'أمان الحساب',
    securityDesc: 'ميزات الأمان تحتاج إلى ربط Backend.',
    password: 'كلمة المرور', passwordDesc: 'سيتم ربط إدارة كلمة المرور بخدمة المصادقة.',
    twoFactor: 'المصادقة الثنائية', twoFactorDesc: 'حماية إضافية للحساب بعد ربط Backend.',
    sessions: 'الجلسات النشطة', sessionsDesc: 'إدارة الجلسات تحتاج إلى Backend المصادقة.',
    pending: 'يتطلب ربط Backend',
    aboutTitle: 'KINEORA Super Admin',
    aboutDesc: 'واجهة إدارة منصة KINEORA.',
    product: 'المنتج', platform: 'KINEORA',
    interface: 'الواجهة', interfaceValue: 'لوحة تحكم المسؤول العام',
    status: 'حالة المشروع', statusValue: 'تطوير Frontend',
    choose: 'اختر قسماً',
  },
};

const sections = [
  { id: 'general', icon: Globe },
  { id: 'account', icon: UserRound },
  { id: 'notifications', icon: Bell },
  { id: 'security', icon: ShieldCheck },
  { id: 'about', icon: Info },
];

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export default function AdminSettingsPage() {
  const { language, setLanguage, darkMode, toggleDarkMode } = usePreferences();
  const t = translations[language] || translations.en;
  const [activeSection, setActiveSection] = useState('general');
const [profile, setProfile] = useState(() => readStorage(
    'kineora_admin_profile',
    { name: '', email: '' }
  ));
  const [notifications, setNotifications] = useState(() => readStorage(
    'kineora_admin_notifications',
    { support: true, users: true, subscriptions: true }
  ));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  const saveProfile = () => {
    localStorage.setItem('kineora_admin_profile', JSON.stringify(profile));
    localStorage.setItem('kineora_admin_notifications', JSON.stringify(notifications));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  const updateNotification = (key) => {
    setNotifications((previous) => {
      const next = { ...previous, [key]: !previous[key] };
      localStorage.setItem('kineora_admin_notifications', JSON.stringify(next));
      return next;
    });
  };

  const sectionTitle = t[activeSection];

  return (
    <div className="admin-settings-page" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="admin-settings-layout">
        <nav className="admin-settings-nav" aria-label="Settings sections">
          {sections.map(({ id, icon: Icon }) => (
            <button
              type="button"
              key={id}
              onClick={() => setActiveSection(id)}
              className={`admin-settings-nav-item ${activeSection === id ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{t[id]}</span>
            </button>
          ))}
        </nav>

        <div className="admin-settings-panel">
          <div className="admin-settings-panel-heading">
            <div>
              <span className="admin-eyebrow">KINEORA / SETTINGS</span>
              <h2>{sectionTitle}</h2>
            </div>
          </div>

          {activeSection === 'general' && (
            <div className="admin-settings-content">
              <section className="admin-settings-card">
                <div className="admin-settings-card-header">
                  <Globe size={21} />
                  <div><h3>{t.language}</h3><p>{t.languageDesc}</p></div>
                </div>
                <div className="admin-settings-choice-grid">
                  {[
                    ['en', 'English'],
                    ['fr', 'Français'],
                    ['ar', 'العربية'],
                  ].map(([code, label]) => (
                    <button
                      type="button"
                      key={code}
                      className={`admin-settings-choice ${language === code ? 'selected' : ''}`}
                      onClick={() => setLanguage(code)}
                    >
                      <span className="admin-settings-choice-code">{code.toUpperCase()}</span>
                      <span>{label}</span>
                      {language === code && <span className="admin-settings-check">✓</span>}
                    </button>
                  ))}
                </div>
              </section>

              <section className="admin-settings-card">
                <div className="admin-settings-card-header">
                  {darkMode ? <Moon size={21} /> : <Sun size={21} />}
                  <div><h3>{t.appearance}</h3><p>{t.appearanceDesc}</p></div>
                </div>
                <div className="admin-settings-choice-grid two">
                  <button
                    type="button"
                    className={`admin-settings-choice ${!darkMode ? 'selected' : ''}`}
                    onClick={() => darkMode && toggleDarkMode()}
                  >
                    <Sun size={19} /><span>{t.light}</span>
                    {!darkMode && <span className="admin-settings-check">✓</span>}
                  </button>
                  <button
                    type="button"
                    className={`admin-settings-choice ${darkMode ? 'selected' : ''}`}
                    onClick={() => !darkMode && toggleDarkMode()}
                  >
                    <Moon size={19} /><span>{t.dark}</span>
                    {darkMode && <span className="admin-settings-check">✓</span>}
                  </button>
                </div>
              </section>

              

              
            </div>
          )}

          {activeSection === 'account' && (
            <section className="admin-settings-card">
              <div className="admin-settings-card-header">
                <UserRound size={21} />
                <div><h3>{t.accountTitle}</h3><p>{t.accountDesc}</p></div>
              </div>
              <label className="admin-settings-field">
                <span>{t.fullName}</span>
                <input
                  className="admin-settings-input"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  placeholder={t.fullName}
                />
              </label>
              <div className="admin-settings-field">
                <span>{t.email}</span>
                <div className="admin-settings-readonly">
                  {profile.email || 'admin@example.com'}
                </div>
              </div>
              <div className="admin-settings-field">
                <span>{t.role}</span>
                <div className="admin-settings-readonly">Super Admin</div>
              </div>
              <button type="button" className="admin-settings-save" onClick={saveProfile}>
                <Save size={17} /> {t.save}
              </button>
            </section>
          )}

          {activeSection === 'notifications' && (
            <section className="admin-settings-card">
              <div className="admin-settings-card-header">
                <Bell size={21} />
                <div><h3>{t.notificationTitle}</h3></div>
              </div>
              {[
                ['support', t.supportNotif, t.supportDesc],
                ['users', t.userNotif, t.userDesc],
                ['subscriptions', t.subscriptionNotif, t.subscriptionDesc],
              ].map(([key, title, description]) => (
                <div className="admin-settings-toggle-row" key={key}>
                  <div><strong>{title}</strong><p>{description}</p></div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifications[key]}
                    className={`admin-settings-switch ${notifications[key] ? 'on' : ''}`}
                    onClick={() => updateNotification(key)}
                  ><span /></button>
                </div>
              ))}
              <p className="admin-settings-footnote">{t.saved}</p>
            </section>
          )}

          {activeSection === 'security' && (
            <section className="admin-settings-card">
              <div className="admin-settings-card-header">
                <ShieldCheck size={21} />
                <div><h3>{t.securityTitle}</h3><p>{t.securityDesc}</p></div>
              </div>
              {[
                [LockKeyhole, t.password, t.passwordDesc],
                [ShieldCheck, t.twoFactor, t.twoFactorDesc],
                [Monitor, t.sessions, t.sessionsDesc],
              ].map(([Icon, title, description]) => (
                <div className="admin-settings-info-row" key={title}>
                  <Icon size={21} />
                  <div><strong>{title}</strong><p>{description}</p></div>
                  <span className="admin-settings-pending">{t.pending}</span>
                </div>
              ))}
            </section>
          )}

          {activeSection === 'about' && (
            <section className="admin-settings-card admin-about-card">
              <div className="admin-about-logo">K</div>
              <h3>{t.aboutTitle}</h3>
              <p>{t.aboutDesc}</p>
              <div className="admin-about-details">
                <div><span>{t.product}</span><strong>{t.platform}</strong></div>
                <div><span>{t.interface}</span><strong>{t.interfaceValue}</strong></div>
                <div><span>{t.status}</span><strong>{t.statusValue}</strong></div>
              </div>
            </section>
          )}

          {saved && <div className="admin-settings-saved">{t.saved}</div>}
        </div>
      </div>
    </div>
  );
}




