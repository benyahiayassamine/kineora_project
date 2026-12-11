export const dashboardStats = {
  totalUsers: 1248,
  activeUsers: 1096,
  inactiveUsers: 152,
  activeSubscriptions: 842,
  pendingSupportRequests: 18,
  connectedDevices: 326,
};

export const users = [
  {
    id: 'USR-001',
    name: 'Dr. Sarah Martin',
    email: 'sarah.martin@example.com',
    role: 'Doctor',
    status: 'active',
    joinedAt: '2026-10-12',
  },
  {
    id: 'USR-002',
    name: 'Ahmed Benali',
    email: 'ahmed.benali@example.com',
    role: 'Patient',
    status: 'active',
    joinedAt: '2026-10-18',
  },
  {
    id: 'USR-003',
    name: 'Dr. Yacine Haddad',
    email: 'yacine.haddad@example.com',
    role: 'Doctor',
    status: 'inactive',
    joinedAt: '2026-09-21',
  },
  {
    id: 'USR-004',
    name: 'Lina Amrani',
    email: 'lina.amrani@example.com',
    role: 'Patient',
    status: 'active',
    joinedAt: '2026-11-02',
  },
  {
    id: 'USR-005',
    name: 'Centre El Amal',
    email: 'contact@elamal.example.com',
    role: 'Clinic',
    status: 'active',
    joinedAt: '2026-11-15',
  },
];

export const subscriptions = [
  {
    id: 'SUB-001',
    user: 'Dr. Sarah Martin',
    plan: 'Professional',
    amount: 49,
    currency: 'EUR',
    status: 'active',
    renewalDate: '2027-01-12',
  },
  {
    id: 'SUB-002',
    user: 'Ahmed Benali',
    plan: 'Basic',
    amount: 19,
    currency: 'EUR',
    status: 'active',
    renewalDate: '2027-01-18',
  },
  {
    id: 'SUB-003',
    user: 'Dr. Yacine Haddad',
    plan: 'Professional',
    amount: 49,
    currency: 'EUR',
    status: 'expired',
    renewalDate: '2026-11-21',
  },
];

export const supportRequests = [
  {
    id: 'TKT-001',
    subject: 'Unable to access account',
    requester: 'Ahmed Benali',
    category: 'Account',
    priority: 'high',
    status: 'open',
    createdAt: '2026-12-09',
  },
  {
    id: 'TKT-002',
    subject: 'Subscription payment question',
    requester: 'Dr. Sarah Martin',
    category: 'Billing',
    priority: 'medium',
    status: 'in-progress',
    createdAt: '2026-12-10',
  },
  {
    id: 'TKT-003',
    subject: 'Application display issue',
    requester: 'Lina Amrani',
    category: 'Technical',
    priority: 'low',
    status: 'resolved',
    createdAt: '2026-12-08',
  },
];

export const smartDevices = [
  {
    id: 'DEV-001',
    name: 'KINEORA Sensor A1',
    type: 'Motion Sensor',
    assignedTo: 'Ahmed Benali',
    connection: 'connected',
    battery: 92,
    lastSync: '2026-12-11 08:30',
  },
  {
    id: 'DEV-002',
    name: 'KINEORA Sensor B2',
    type: 'Motion Sensor',
    assignedTo: 'Lina Amrani',
    connection: 'disconnected',
    battery: 24,
    lastSync: '2026-12-10 16:45',
  },
  {
    id: 'DEV-003',
    name: 'KINEORA Band C3',
    type: 'Smart Band',
    assignedTo: 'Ahmed Benali',
    connection: 'connected',
    battery: 76,
    lastSync: '2026-12-11 09:10',
  },
];

export const usageStatistics = [
  { month: 'Jul', users: 620, sessions: 2100 },
  { month: 'Aug', users: 710, sessions: 2450 },
  { month: 'Sep', users: 830, sessions: 2900 },
  { month: 'Oct', users: 940, sessions: 3400 },
  { month: 'Nov', users: 1080, sessions: 3900 },
  { month: 'Dec', users: 1248, sessions: 4500 },
];
