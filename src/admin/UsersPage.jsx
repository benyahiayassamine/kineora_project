import { useMemo, useState } from 'react';
import { Search, Users, UserCheck, UserX, ShieldCheck, Stethoscope, UserRound, Building2, Power } from 'lucide-react';
import { users as initialUsers } from './data/mockData.js';
import usePreferences from '../hooks/usePreferences.js';

export default function UsersPage() {
  const { language } = usePreferences();
  const isFr = language === 'fr';
  const isAr = language === 'ar';

  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const t = {
    title: isFr ? 'Gestion des utilisateurs' : isAr ? 'إدارة المستخدمين' : 'User Management',
    description: isFr ? 'Consultez et gérez les comptes de la plateforme.' : isAr ? 'عرض وإدارة حسابات المنصة.' : 'View and manage platform accounts.',
    total: isFr ? 'Total utilisateurs' : isAr ? 'إجمالي المستخدمين' : 'Total Users',
    active: isFr ? 'Comptes actifs' : isAr ? 'الحسابات النشطة' : 'Active Accounts',
    inactive: isFr ? 'Comptes inactifs' : isAr ? 'الحسابات غير النشطة' : 'Inactive Accounts',
    search: isFr ? 'Rechercher par nom, email ou ID...' : isAr ? 'البحث بالاسم أو البريد أو المعرف...' : 'Search by name, email or ID...',
    allRoles: isFr ? 'Tous les rôles' : isAr ? 'كل الأدوار' : 'All Roles',
    allStatuses: isFr ? 'Tous les statuts' : isAr ? 'كل الحالات' : 'All Statuses',
    name: isFr ? 'Utilisateur' : isAr ? 'المستخدم' : 'User',
    role: isFr ? 'Rôle' : isAr ? 'الدور' : 'Role',
    status: isFr ? 'Statut' : isAr ? 'الحالة' : 'Status',
    joined: isFr ? 'Date d’inscription' : isAr ? 'تاريخ التسجيل' : 'Joined Date',
    action: isFr ? 'Action' : isAr ? 'إجراء' : 'Action',
    activate: isFr ? 'Activer' : isAr ? 'تفعيل' : 'Activate',
    deactivate: isFr ? 'Désactiver' : isAr ? 'تعطيل' : 'Deactivate',
    noResults: isFr ? 'Aucun utilisateur trouvé.' : isAr ? 'لم يتم العثور على مستخدمين.' : 'No users found.',
    showing: isFr ? 'utilisateurs affichés' : isAr ? 'مستخدمين معروضين' : 'users shown',
  };

  const activeCount = users.filter(user => user.status === 'active').length;
  const inactiveCount = users.length - activeCount;

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter(user => {
      const matchesSearch = !term || [user.name, user.email, user.id].some(value => value.toLowerCase().includes(term));
      const matchesRole = roleFilter === 'all' || user.role.toLowerCase() === roleFilter;
      const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const toggleStatus = (id) => {
    setUsers(current => current.map(user =>
      user.id === id ? { ...user, status: user.status === 'active' ? 'inactive' : 'active' } : user
    ));
  };

  const roleIcon = (role) => {
    if (role === 'Doctor') return <Stethoscope size={16} />;
    if (role === 'Clinic') return <Building2 size={16} />;
    return <UserRound size={16} />;
  };

  const roleLabel = (role) => {
    if (isFr) return role === 'Doctor' ? 'Médecin' : role === 'Patient' ? 'Patient' : 'Clinique';
    if (isAr) return role === 'Doctor' ? 'طبيب' : role === 'Patient' ? 'مريض' : 'عيادة';
    return role;
  };

  return (
    <div className="admin-users-page">
      <header className="admin-page-header">
        <div>
          <span className="admin-eyebrow">KINEORA / SUPER ADMIN</span>
          <h1>{t.title}</h1>
          <p>{t.description}</p>
        </div>
      </header>

      <section className="admin-users-stats">
        <article className="admin-users-stat-card">
          <div className="admin-users-stat-icon blue"><Users size={21} /></div>
          <div><span>{t.total}</span><strong>{users.length.toLocaleString()}</strong></div>
        </article>
        <article className="admin-users-stat-card">
          <div className="admin-users-stat-icon green"><UserCheck size={21} /></div>
          <div><span>{t.active}</span><strong>{activeCount.toLocaleString()}</strong></div>
        </article>
        <article className="admin-users-stat-card">
          <div className="admin-users-stat-icon orange"><UserX size={21} /></div>
          <div><span>{t.inactive}</span><strong>{inactiveCount.toLocaleString()}</strong></div>
        </article>
      </section>

      <section className="admin-users-panel">
        <div className="admin-users-toolbar">
          <div className="admin-users-search">
            <Search size={18} />
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder={t.search} />
          </div>
          <div className="admin-users-filters">
            <select value={roleFilter} onChange={event => setRoleFilter(event.target.value)}>
              <option value="all">{t.allRoles}</option>
              <option value="doctor">Doctor</option>
              <option value="patient">Patient</option>
              <option value="clinic">Clinic</option>
            </select>
            <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
              <option value="all">{t.allStatuses}</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="admin-users-table-wrap">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>{t.name}</th>
                <th>{t.role}</th>
                <th>{t.status}</th>
                <th>{t.joined}</th>
                <th>{t.action}</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="admin-users-identity">
                      <div className="admin-users-avatar">{user.name.charAt(0)}</div>
                      <div><strong>{user.name}</strong><span>{user.email}</span><small>{user.id}</small></div>
                    </div>
                  </td>
                  <td><span className="admin-users-role">{roleIcon(user.role)}{roleLabel(user.role)}</span></td>
                  <td><span className={`admin-users-status ${user.status}`}>{user.status === 'active' ? (isFr ? 'Actif' : isAr ? 'نشط' : 'Active') : (isFr ? 'Inactif' : isAr ? 'غير نشط' : 'Inactive')}</span></td>
                  <td>{new Date(`${user.joinedAt}T00:00:00`).toLocaleDateString(language === 'fr' ? 'fr-FR' : language === 'ar' ? 'ar' : 'en-GB')}</td>
                  <td>
                    <button className={`admin-users-action ${user.status === 'active' ? 'disable' : 'enable'}`} onClick={() => toggleStatus(user.id)}>
                      <Power size={15} />{user.status === 'active' ? t.deactivate : t.activate}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr><td colSpan="5" className="admin-users-empty"><ShieldCheck size={25} /><span>{t.noResults}</span></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="admin-users-footer">{filteredUsers.length} {t.showing}</div>
      </section>
    </div>
  );
}
