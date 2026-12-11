import usePreferences from '../../hooks/usePreferences.js';
import kineoraLogo from '../../assets/kineora-logo.png';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Headset,
  Watch,
  ChartNoAxesCombined,
  Settings,
  LogOut,
} from 'lucide-react';

const navigation = [
  { id: 'dashboard', icon: LayoutDashboard, labels: { en: 'Dashboard', fr: 'Tableau de bord', ar: 'لوحة التحكم' } },
  { id: 'users', icon: Users, labels: { en: 'Users', fr: 'Utilisateurs', ar: 'المستخدمون' } },
  { id: 'subscriptions', icon: CreditCard, labels: { en: 'Subscriptions', fr: 'Abonnements', ar: 'الاشتراكات' } },
  { id: 'support', icon: Headset, labels: { en: 'Support Requests', fr: 'Demandes de support', ar: 'طلبات الدعم' } },
  { id: 'devices', icon: Watch, labels: { en: 'Smart Devices', fr: 'Appareils intelligents', ar: 'الأجهزة الذكية' } },
  { id: 'statistics', icon: ChartNoAxesCombined, labels: { en: 'Usage Statistics', fr: "Statistiques d'utilisation", ar: 'إحصائيات الاستخدام' } },
  { id: 'settings', icon: Settings, labels: { en: 'Settings', fr: 'Paramètres', ar: 'الإعدادات' } },
];

const interfaceLabels = {
  en: { admin: 'SUPER ADMIN', menu: 'MAIN MENU', logout: 'Log out' },
  fr: { admin: 'SUPER ADMIN', menu: 'MENU PRINCIPAL', logout: 'Déconnexion' },
  ar: { admin: 'المشرف العام', menu: 'القائمة الرئيسية', logout: 'تسجيل الخروج' },
};

export default function AdminSidebar({
  currentPage = 'dashboard',
  onNavigate,
  onLogout,
}) {
  const { language } = usePreferences();
  const labels = interfaceLabels[language] || interfaceLabels.en;
  const isArabic = language === 'ar';

  return (
    <aside className="admin-sidebar" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="admin-sidebar-brand">
        <img src={kineoraLogo} alt="KINEORA" />
        <div>
          <strong>KINEORA</strong>
          <span>{labels.admin}</span>
        </div>
      </div>

      <div className="admin-sidebar-section-label">
        {labels.menu}
      </div>

      <nav className="admin-sidebar-nav" aria-label="Admin navigation">
        {navigation.map(({ id, icon: Icon, labels: itemLabels }) => (
          <button
            key={id}
            type="button"
            className={`admin-sidebar-link ${currentPage === id ? 'active' : ''}`}
            onClick={() => onNavigate?.(id)}
            aria-current={currentPage === id ? 'page' : undefined}
          >
            <Icon size={19} strokeWidth={1.9} />
            <span>{itemLabels[language] || itemLabels.en}</span>
          </button>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <button
          type="button"
          className="admin-sidebar-logout"
          onClick={onLogout}
        >
          <LogOut size={18} />
          <span>{labels.logout}</span>
        </button>
      </div>
    </aside>
  );
}
