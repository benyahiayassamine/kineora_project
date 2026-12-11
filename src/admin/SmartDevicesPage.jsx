import { useMemo, useState } from 'react';
import { smartDevices as initialDevices } from './data/mockData.js';
import usePreferences from '../hooks/usePreferences.js';

const translations = {
  en: {
    title: 'Smart Devices',
    subtitle: 'Monitor smart devices connected to the KINEORA platform.',
    total: 'Total Devices',
    connected: 'Connected',
    disconnected: 'Disconnected',
    search: 'Search by device, type or user...',
    all: 'All connections',
    name: 'Device',
    type: 'Device Type',
    user: 'Assigned To',
    connection: 'Connection',
    battery: 'Battery',
    sync: 'Last Synchronization',
    noResults: 'No devices found.',
    online: 'Connected',
    offline: 'Disconnected',
  },
  fr: {
    title: 'Appareils intelligents',
    subtitle: 'Suivre les appareils connectés à la plateforme KINEORA.',
    total: 'Total des appareils',
    connected: 'Connectés',
    disconnected: 'Déconnectés',
    search: 'Rechercher par appareil, type ou utilisateur...',
    all: 'Toutes les connexions',
    name: 'Appareil',
    type: 'Type d’appareil',
    user: 'Attribué à',
    connection: 'Connexion',
    battery: 'Batterie',
    sync: 'Dernière synchronisation',
    noResults: 'Aucun appareil trouvé.',
    online: 'Connecté',
    offline: 'Déconnecté',
  },
  ar: {
    title: 'الأجهزة الذكية',
    subtitle: 'متابعة الأجهزة المتصلة بمنصة KINEORA.',
    total: 'إجمالي الأجهزة',
    connected: 'متصلة',
    disconnected: 'غير متصلة',
    search: 'ابحث باسم الجهاز أو النوع أو المستخدم...',
    all: 'كل الاتصالات',
    name: 'الجهاز',
    type: 'نوع الجهاز',
    user: 'المستخدم',
    connection: 'الاتصال',
    battery: 'البطارية',
    sync: 'آخر مزامنة',
    noResults: 'لم يتم العثور على أجهزة.',
    online: 'متصل',
    offline: 'غير متصل',
  },
};

export default function SmartDevicesPage() {
  const { language } = usePreferences();
  const t = translations[language] || translations.en;

  const [devices] = useState(initialDevices);
  const [search, setSearch] = useState('');
  const [connectionFilter, setConnectionFilter] = useState('all');

  const stats = useMemo(() => ({
    total: devices.length,
    connected: devices.filter((device) => device.connection === 'connected').length,
    disconnected: devices.filter((device) => device.connection === 'disconnected').length,
  }), [devices]);

  const filteredDevices = useMemo(() => {
    const query = search.trim().toLowerCase();

    return devices.filter((device) => {
      const matchesSearch =
        !query ||
        device.id.toLowerCase().includes(query) ||
        device.name.toLowerCase().includes(query) ||
        device.type.toLowerCase().includes(query) ||
        device.assignedTo.toLowerCase().includes(query);

      const matchesConnection =
        connectionFilter === 'all' ||
        device.connection === connectionFilter;

      return matchesSearch && matchesConnection;
    });
  }, [devices, search, connectionFilter]);

  const formatSync = (value) => {
    const [date, time] = value.split(' ');
    const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString(
      language === 'fr' ? 'fr-FR' : language === 'ar' ? 'ar-DZ' : 'en-GB',
      { day: '2-digit', month: 'short', year: 'numeric' }
    );

    return `${formattedDate} · ${time}`;
  };

  return (
    <div className="admin-devices-page">
      <div className="admin-devices-heading">
        <div>
          <span className="admin-eyebrow">KINEORA / SUPER ADMIN</span>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <span className="admin-devices-view-only">View only</span>
      </div>

      <div className="admin-devices-stats">
        <article className="admin-devices-stat-card">
          <div className="admin-devices-stat-icon total">D</div>
          <div>
            <span>{t.total}</span>
            <strong>{stats.total}</strong>
          </div>
        </article>

        <article className="admin-devices-stat-card">
          <div className="admin-devices-stat-icon connected">✓</div>
          <div>
            <span>{t.connected}</span>
            <strong>{stats.connected}</strong>
          </div>
        </article>

        <article className="admin-devices-stat-card">
          <div className="admin-devices-stat-icon disconnected">!</div>
          <div>
            <span>{t.disconnected}</span>
            <strong>{stats.disconnected}</strong>
          </div>
        </article>
      </div>

      <section className="admin-devices-panel">
        <div className="admin-devices-toolbar">
          <div className="admin-devices-search">
            <span>⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.search}
            />
          </div>

          <select
            value={connectionFilter}
            onChange={(event) => setConnectionFilter(event.target.value)}
            aria-label={t.connection}
          >
            <option value="all">{t.all}</option>
            <option value="connected">{t.online}</option>
            <option value="disconnected">{t.offline}</option>
          </select>
        </div>

        <div className="admin-devices-table-wrap">
          <table className="admin-devices-table">
            <thead>
              <tr>
                <th>{t.name}</th>
                <th>{t.type}</th>
                <th>{t.user}</th>
                <th>{t.connection}</th>
                <th>{t.battery}</th>
                <th>{t.sync}</th>
              </tr>
            </thead>

            <tbody>
              {filteredDevices.length > 0 ? (
                filteredDevices.map((device) => (
                  <tr key={device.id}>
                    <td>
                      <div className="admin-device-name">
                        <div className="admin-device-icon">K</div>
                        <div>
                          <strong>{device.name}</strong>
                          <span>{device.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>{device.type}</td>
                    <td>{device.assignedTo}</td>

                    <td>
                      <span className={`admin-device-connection ${device.connection}`}>
                        <span className="admin-device-dot"></span>
                        {device.connection === 'connected' ? t.online : t.offline}
                      </span>
                    </td>

                    <td>
                      <div className="admin-device-battery">
                        <div className="admin-device-battery-track">
                          <div
                            className={`admin-device-battery-fill ${
                              device.battery <= 25 ? 'low' : device.battery <= 50 ? 'medium' : ''
                            }`}
                            style={{ width: `${device.battery}%` }}
                          ></div>
                        </div>
                        <strong>{device.battery}%</strong>
                      </div>
                    </td>

                    <td className="admin-device-sync">
                      {formatSync(device.lastSync)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="admin-devices-empty">
                    {t.noResults}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-devices-footer">
          {filteredDevices.length} / {devices.length} devices
        </div>
      </section>
    </div>
  );
}
