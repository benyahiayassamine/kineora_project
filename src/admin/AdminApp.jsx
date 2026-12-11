import { useState } from 'react';
import AdminLayout from './components/AdminLayout.jsx';
import AdminSettingsPage from './AdminSettingsPage.jsx';
import DashboardPage from './DashboardPage.jsx';
import UsersPage from './UsersPage.jsx';
import SubscriptionsPage from './SubscriptionsPage.jsx';
import SupportPage from './SupportPage.jsx';
import SmartDevicesPage from './SmartDevicesPage.jsx';
import StatisticsPage from './StatisticsPage.jsx';
import usePreferences from '../hooks/usePreferences.js';

const pageLabels = {
  dashboard: {
    en: ['Dashboard', 'Overview of your KINEORA platform.'],
    fr: ['Tableau de bord', 'Vue générale de votre plateforme KINEORA.'],
    ar: ['لوحة التحكم', 'نظرة عامة على منصة KINEORA.'],
  },
  users: {
    en: ['Users', 'Manage platform account status.'],
    fr: ['Utilisateurs', 'Gérer le statut des comptes.'],
    ar: ['المستخدمون', 'إدارة حالة حسابات المنصة.'],
  },
  subscriptions: {
    en: ['Subscriptions', 'Overview of platform subscriptions.'],
    fr: ['Abonnements', 'Vue générale des abonnements.'],
    ar: ['الاشتراكات', 'نظرة عامة على الاشتراكات.'],
  },
  support: {
    en: ['Support Requests', 'Review support requests.'],
    fr: ['Demandes de support', 'Consulter les demandes de support.'],
    ar: ['طلبات الدعم', 'عرض طلبات الدعم.'],
  },
  devices: {
    en: ['Smart Devices', 'View connected smart devices.'],
    fr: ['Appareils intelligents', 'Consulter les appareils connectés.'],
    ar: ['الأجهزة الذكية', 'عرض الأجهزة المتصلة.'],
  },
  statistics: {
    en: ['Usage Statistics', 'Platform usage overview and statistics.'],
    fr: ["Statistiques d'utilisation", "Vue générale de l'utilisation."],
    ar: ['إحصائيات الاستخدام', 'نظرة عامة على استخدام المنصة.'],
  },
  settings: {
    en: ['Settings', 'Manage your KINEORA admin preferences.'],
    fr: ['Paramètres', 'Gérez vos préférences administrateur KINEORA.'],
    ar: ['الإعدادات', 'إدارة تفضيلات لوحة الإدارة.'],
  },
};

export default function AdminApp() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { language } = usePreferences();

  const [title, description] =
    pageLabels[currentPage][language] || pageLabels[currentPage].en;

  return (
    <AdminLayout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
      onLogout={() => window.location.assign('/')}
    >
      {currentPage === 'dashboard' ? (
        <DashboardPage onNavigate={setCurrentPage} />
      ) : currentPage === 'users' ? (
        <UsersPage />
      ) : currentPage === 'subscriptions' ? (
        <SubscriptionsPage />
      ) : currentPage === 'support' ? (
        <SupportPage />
      ) : currentPage === 'devices' ? (
        <SmartDevicesPage />
      ) : currentPage === 'statistics' ? (
        <StatisticsPage />
      ) : currentPage === 'settings' ? (
        <AdminSettingsPage />
      ) : (
        <>
          <header className="admin-page-header">
            <div>
              <span className="admin-eyebrow">KINEORA / SUPER ADMIN</span>
              <h1>{title}</h1>
              <p>{description}</p>
            </div>
          </header>

          <section className="admin-content-placeholder">
            <div className="admin-placeholder-icon">K</div>
            <h2>{title}</h2>
            <p>
              {language === 'fr'
                ? 'Cette interface sera développée dans la prochaine étape.'
                : language === 'ar'
                  ? 'سيتم تطوير هذه الواجهة في المرحلة القادمة.'
                  : 'This interface will be developed in the next step.'}
            </p>
          </section>
        </>
      )}
    </AdminLayout>
  );
}





