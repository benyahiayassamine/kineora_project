import { useMemo, useState } from 'react';
import { supportRequests as initialRequests } from './data/mockData.js';
import usePreferences from '../hooks/usePreferences.js';

const translations = {
  en: {
    title: 'Support Requests',
    subtitle: 'Manage and track user support requests.',
    total: 'Total Requests',
    open: 'Open',
    progress: 'In Progress',
    resolved: 'Resolved',
    search: 'Search by ticket, requester or subject...',
    allPriorities: 'All priorities',
    allStatuses: 'All statuses',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    ticket: 'Ticket',
    subject: 'Subject',
    requester: 'Requester',
    category: 'Category',
    priority: 'Priority',
    status: 'Status',
    created: 'Created',
    action: 'Update status',
    noResults: 'No support requests found.',
    account: 'Account',
    billing: 'Billing',
    technical: 'Technical',
  },
  fr: {
    title: 'Demandes de support',
    subtitle: 'Gérer et suivre les demandes des utilisateurs.',
    total: 'Total des demandes',
    open: 'Ouvertes',
    progress: 'En cours',
    resolved: 'Résolues',
    search: 'Rechercher par ticket, demandeur ou sujet...',
    allPriorities: 'Toutes les priorités',
    allStatuses: 'Tous les statuts',
    high: 'Élevée',
    medium: 'Moyenne',
    low: 'Faible',
    ticket: 'Ticket',
    subject: 'Sujet',
    requester: 'Demandeur',
    category: 'Catégorie',
    priority: 'Priorité',
    status: 'Statut',
    created: 'Date de création',
    action: 'Modifier le statut',
    noResults: 'Aucune demande trouvée.',
    account: 'Compte',
    billing: 'Facturation',
    technical: 'Technique',
  },
  ar: {
    title: 'طلبات الدعم',
    subtitle: 'إدارة ومتابعة طلبات دعم المستخدمين.',
    total: 'إجمالي الطلبات',
    open: 'مفتوحة',
    progress: 'قيد المعالجة',
    resolved: 'تم حلها',
    search: 'ابحث برقم الطلب أو اسم المستخدم أو الموضوع...',
    allPriorities: 'كل الأولويات',
    allStatuses: 'كل الحالات',
    high: 'مرتفعة',
    medium: 'متوسطة',
    low: 'منخفضة',
    ticket: 'رقم الطلب',
    subject: 'الموضوع',
    requester: 'صاحب الطلب',
    category: 'الفئة',
    priority: 'الأولوية',
    status: 'الحالة',
    created: 'تاريخ الإنشاء',
    action: 'تغيير الحالة',
    noResults: 'لا توجد طلبات دعم.',
    account: 'الحساب',
    billing: 'الفوترة',
    technical: 'تقنية',
  },
};

const statusLabels = {
  open: { en: 'Open', fr: 'Ouverte', ar: 'مفتوحة' },
  'in-progress': { en: 'In Progress', fr: 'En cours', ar: 'قيد المعالجة' },
  resolved: { en: 'Resolved', fr: 'Résolue', ar: 'تم حلها' },
};

const priorityLabels = {
  high: { en: 'High', fr: 'Élevée', ar: 'مرتفعة' },
  medium: { en: 'Medium', fr: 'Moyenne', ar: 'متوسطة' },
  low: { en: 'Low', fr: 'Faible', ar: 'منخفضة' },
};

export default function SupportPage() {
  const { language } = usePreferences();
  const t = translations[language] || translations.en;

  const [requests, setRequests] = useState(initialRequests);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const stats = useMemo(() => ({
    total: requests.length,
    open: requests.filter((item) => item.status === 'open').length,
    progress: requests.filter((item) => item.status === 'in-progress').length,
    resolved: requests.filter((item) => item.status === 'resolved').length,
  }), [requests]);

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();

    return requests.filter((item) => {
      const matchesSearch =
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.requester.toLowerCase().includes(query) ||
        item.subject.toLowerCase().includes(query);

      const matchesPriority =
        priorityFilter === 'all' || item.priority === priorityFilter;

      const matchesStatus =
        statusFilter === 'all' || item.status === statusFilter;

      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [requests, search, priorityFilter, statusFilter]);

  const updateStatus = (id, status) => {
    setRequests((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );
  };

  const formatDate = (date) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
      language === 'fr' ? 'fr-FR' : language === 'ar' ? 'ar-DZ' : 'en-GB',
      { day: '2-digit', month: 'short', year: 'numeric' }
    );
  };

  return (
    <div className="admin-support-page">
      <div className="admin-support-heading">
        <div>
          <span className="admin-eyebrow">KINEORA / SUPER ADMIN</span>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
      </div>

      <div className="admin-support-stats">
        <article className="admin-support-stat-card">
          <div className="admin-support-stat-icon total">T</div>
          <div>
            <span>{t.total}</span>
            <strong>{stats.total}</strong>
          </div>
        </article>

        <article className="admin-support-stat-card">
          <div className="admin-support-stat-icon open">!</div>
          <div>
            <span>{t.open}</span>
            <strong>{stats.open}</strong>
          </div>
        </article>

        <article className="admin-support-stat-card">
          <div className="admin-support-stat-icon progress">↻</div>
          <div>
            <span>{t.progress}</span>
            <strong>{stats.progress}</strong>
          </div>
        </article>

        <article className="admin-support-stat-card">
          <div className="admin-support-stat-icon resolved">✓</div>
          <div>
            <span>{t.resolved}</span>
            <strong>{stats.resolved}</strong>
          </div>
        </article>
      </div>

      <section className="admin-support-panel">
        <div className="admin-support-toolbar">
          <div className="admin-support-search">
            <span>⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.search}
            />
          </div>

          <div className="admin-support-filters">
            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              aria-label={t.priority}
            >
              <option value="all">{t.allPriorities}</option>
              <option value="high">{t.high}</option>
              <option value="medium">{t.medium}</option>
              <option value="low">{t.low}</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label={t.status}
            >
              <option value="all">{t.allStatuses}</option>
              <option value="open">{statusLabels.open[language] || statusLabels.open.en}</option>
              <option value="in-progress">{statusLabels['in-progress'][language] || statusLabels['in-progress'].en}</option>
              <option value="resolved">{statusLabels.resolved[language] || statusLabels.resolved.en}</option>
            </select>
          </div>
        </div>

        <div className="admin-support-table-wrap">
          <table className="admin-support-table">
            <thead>
              <tr>
                <th>{t.ticket}</th>
                <th>{t.subject}</th>
                <th>{t.requester}</th>
                <th>{t.category}</th>
                <th>{t.priority}</th>
                <th>{t.status}</th>
                <th>{t.created}</th>
                <th>{t.action}</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.length > 0 ? (
                filteredRequests.map((item) => (
                  <tr key={item.id}>
                    <td className="admin-support-ticket">{item.id}</td>
                    <td className="admin-support-subject">{item.subject}</td>
                    <td>{item.requester}</td>
                    <td>{t[item.category.toLowerCase()] || item.category}</td>
                    <td>
                      <span className={`admin-support-priority ${item.priority}`}>
                        {priorityLabels[item.priority]?.[language] || item.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-support-status ${item.status}`}>
                        {statusLabels[item.status]?.[language] || item.status}
                      </span>
                    </td>
                    <td>{formatDate(item.createdAt)}</td>
                    <td>
                      <select
                        className="admin-support-status-select"
                        value={item.status}
                        onChange={(event) => updateStatus(item.id, event.target.value)}
                        aria-label={`${t.action} ${item.id}`}
                      >
                        <option value="open">{statusLabels.open[language] || statusLabels.open.en}</option>
                        <option value="in-progress">{statusLabels['in-progress'][language] || statusLabels['in-progress'].en}</option>
                        <option value="resolved">{statusLabels.resolved[language] || statusLabels.resolved.en}</option>
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="admin-support-empty">
                    {t.noResults}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-support-footer">
          {filteredRequests.length} / {requests.length} {t.total.toLowerCase()}
        </div>
      </section>
    </div>
  );
}
