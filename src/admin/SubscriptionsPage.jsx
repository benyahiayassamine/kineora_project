import { useMemo, useState } from 'react';
import {
  Search, CreditCard, CheckCircle2, XCircle,
  CalendarDays, UserRound, ArrowUpRight
} from 'lucide-react';
import { subscriptions as initialSubscriptions } from './data/mockData.js';
import usePreferences from '../hooks/usePreferences.js';

export default function SubscriptionsPage() {
  const { language } = usePreferences();
  const isFr = language === 'fr';
  const isAr = language === 'ar';

  const [subscriptions] = useState(initialSubscriptions);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const t = {
    title: isFr ? 'Gestion des abonnements' : isAr ? 'إدارة الاشتراكات' : 'Subscription Management',
    description: isFr ? 'Suivez les abonnements et les renouvellements de la plateforme.' : isAr ? 'متابعة اشتراكات المنصة وتجديداتها.' : 'Track platform subscriptions and renewals.',
    total: isFr ? 'Total des abonnements' : isAr ? 'إجمالي الاشتراكات' : 'Total Subscriptions',
    active: isFr ? 'Abonnements actifs' : isAr ? 'الاشتراكات النشطة' : 'Active Subscriptions',
    expired: isFr ? 'Abonnements expirés' : isAr ? 'الاشتراكات المنتهية' : 'Expired Subscriptions',
    search: isFr ? 'Rechercher par ID ou utilisateur...' : isAr ? 'البحث بالمعرف أو المستخدم...' : 'Search by ID or user...',
    allPlans: isFr ? 'Toutes les offres' : isAr ? 'كل الخطط' : 'All Plans',
    allStatuses: isFr ? 'Tous les statuts' : isAr ? 'كل الحالات' : 'All Statuses',
    subscription: isFr ? 'Abonnement' : isAr ? 'الاشتراك' : 'Subscription',
    user: isFr ? 'Utilisateur' : isAr ? 'المستخدم' : 'User',
    plan: isFr ? 'Offre' : isAr ? 'الخطة' : 'Plan',
    amount: isFr ? 'Montant' : isAr ? 'المبلغ' : 'Amount',
    status: isFr ? 'Statut' : isAr ? 'الحالة' : 'Status',
    renewal: isFr ? 'Date de renouvellement' : isAr ? 'تاريخ التجديد' : 'Renewal Date',
    noResults: isFr ? 'Aucun abonnement trouvé.' : isAr ? 'لم يتم العثور على اشتراكات.' : 'No subscriptions found.',
    showing: isFr ? 'abonnements affichés' : isAr ? 'اشتراكات معروضة' : 'subscriptions shown',
  };

  const activeCount = subscriptions.filter(item => item.status === 'active').length;
  const expiredCount = subscriptions.filter(item => item.status === 'expired').length;

  const filteredSubscriptions = useMemo(() => {
    const term = search.trim().toLowerCase();

    return subscriptions.filter(item => {
      const matchesSearch = !term ||
        item.id.toLowerCase().includes(term) ||
        item.user.toLowerCase().includes(term);

      const matchesPlan = planFilter === 'all' ||
        item.plan.toLowerCase() === planFilter;

      const matchesStatus = statusFilter === 'all' ||
        item.status === statusFilter;

      return matchesSearch && matchesPlan && matchesStatus;
    });
  }, [subscriptions, search, planFilter, statusFilter]);

  const formatDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString(
    language === 'fr' ? 'fr-FR' : language === 'ar' ? 'ar' : 'en-GB'
  );

  return (
    <div className="admin-subscriptions-page">
      <header className="admin-page-header">
        <div>
          <span className="admin-eyebrow">KINEORA / SUPER ADMIN</span>
          <h1>{t.title}</h1>
          <p>{t.description}</p>
        </div>
      </header>

      <section className="admin-subscription-stats">
        <article className="admin-subscription-stat-card">
          <div className="admin-subscription-stat-icon blue"><CreditCard size={21} /></div>
          <div><span>{t.total}</span><strong>{subscriptions.length}</strong></div>
        </article>

        <article className="admin-subscription-stat-card">
          <div className="admin-subscription-stat-icon green"><CheckCircle2 size={21} /></div>
          <div><span>{t.active}</span><strong>{activeCount}</strong></div>
        </article>

        <article className="admin-subscription-stat-card">
          <div className="admin-subscription-stat-icon orange"><XCircle size={21} /></div>
          <div><span>{t.expired}</span><strong>{expiredCount}</strong></div>
        </article>
      </section>

      <section className="admin-subscription-panel">
        <div className="admin-subscription-toolbar">
          <div className="admin-subscription-search">
            <Search size={18} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={t.search}
            />
          </div>

          <div className="admin-subscription-filters">
            <select value={planFilter} onChange={event => setPlanFilter(event.target.value)}>
              <option value="all">{t.allPlans}</option>
              <option value="basic">Basic</option>
              <option value="professional">Professional</option>
            </select>

            <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
              <option value="all">{t.allStatuses}</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>

        <div className="admin-subscription-table-wrap">
          <table className="admin-subscription-table">
            <thead>
              <tr>
                <th>{t.subscription}</th>
                <th>{t.user}</th>
                <th>{t.plan}</th>
                <th>{t.amount}</th>
                <th>{t.status}</th>
                <th>{t.renewal}</th>
              </tr>
            </thead>

            <tbody>
              {filteredSubscriptions.map(item => (
                <tr key={item.id}>
                  <td>
                    <div className="admin-subscription-id">
                      <div className="admin-subscription-id-icon"><CreditCard size={17} /></div>
                      <strong>{item.id}</strong>
                    </div>
                  </td>

                  <td>
                    <div className="admin-subscription-user">
                      <UserRound size={16} />
                      <span>{item.user}</span>
                    </div>
                  </td>

                  <td>
                    <span className={`admin-subscription-plan ${item.plan.toLowerCase()}`}>
                      {item.plan}
                    </span>
                  </td>

                  <td className="admin-subscription-amount">
                    {item.amount} {item.currency}
                  </td>

                  <td>
                    <span className={`admin-subscription-status ${item.status}`}>
                      {item.status === 'active'
                        ? (isFr ? 'Actif' : isAr ? 'نشط' : 'Active')
                        : (isFr ? 'Expiré' : isAr ? 'منتهي' : 'Expired')}
                    </span>
                  </td>

                  <td>
                    <div className="admin-subscription-date">
                      <CalendarDays size={15} />
                      {formatDate(item.renewalDate)}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredSubscriptions.length === 0 && (
                <tr>
                  <td colSpan="6" className="admin-subscription-empty">
                    <Search size={24} />
                    <span>{t.noResults}</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-subscription-footer">
          {filteredSubscriptions.length} {t.showing}
        </div>
      </section>
    </div>
  );
}
