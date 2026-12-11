import AdminSidebar from './AdminSidebar.jsx';
import usePreferences from '../../hooks/usePreferences.js';

export default function AdminLayout({
  currentPage,
  onNavigate,
  onLogout,
  children,
}) {
  const { dir } = usePreferences();

  return (
    <div className="admin-app" dir={dir}>
      <AdminSidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
        onLogout={onLogout}
      />
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}
