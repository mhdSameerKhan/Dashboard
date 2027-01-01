export type CustomerStatus = 'active' | 'inactive' | 'lead' | 'churned';

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  tags: string[];
  lastContactedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType = 
  | 'email_sent' 
  | 'email_received' 
  | 'call' 
  | 'meeting' 
  | 'note' 
  | 'status_change';

export interface CustomerActivity {
  id: string;
  customerId: string;
  type: ActivityType;
  title: string;
  description: string;
  createdBy: {
    name: string;
    avatar?: string;
  };
  createdAt: string;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    firstName: 'Acme',
    lastName: 'Corp',
    email: 'contact@acmecorp.com',
    phone: '+1 (555) 123-4567',
    company: 'Acme Corporation',
    status: 'active',
    tags: ['Enterprise', 'Tech'],
    lastContactedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'c2',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@stark.com',
    phone: '+1 (555) 987-6543',
    company: 'Stark Industries',
    status: 'lead',
    tags: ['Manufacturing'],
    lastContactedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'c3',
    firstName: 'Wayne',
    lastName: 'Enterprises',
    email: 'info@wayne.com',
    phone: '+1 (555) 555-0000',
    company: 'Wayne Enterprises',
    status: 'inactive',
    tags: ['Enterprise', 'Finance'],
    lastContactedAt: new Date(Date.now() - 86400000 * 45).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 90).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'c4',
    firstName: 'Barry',
    lastName: 'Allen',
    email: 'barry@star.labs',
    phone: '+1 (555) 246-8101',
    company: 'S.T.A.R. Labs',
    status: 'active',
    tags: ['Research', 'Tech'],
    lastContactedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'c5',
    firstName: 'Diana',
    lastName: 'Prince',
    email: 'diana@themyscira.gov',
    phone: '+1 (555) 111-2222',
    company: 'Themyscira Embassy',
    status: 'churned',
    tags: ['Government'],
    lastContactedAt: new Date(Date.now() - 86400000 * 120).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 200).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const MOCK_ACTIVITIES: CustomerActivity[] = [
  {
    id: 'a1',
    customerId: 'c1',
    type: 'call',
    title: 'Discovery Call',
    description: 'Discussed Q3 enterprise requirements and integration timelines.',
    createdBy: { name: 'Admin User' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'a2',
    customerId: 'c1',
    type: 'email_sent',
    title: 'Follow-up Proposal',
    description: 'Sent the revised PDF proposal including the new tech specs.',
    createdBy: { name: 'Sarah Manager' },
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'a3',
    customerId: 'c1',
    type: 'status_change',
    title: 'Status changed to Active',
    description: 'Customer signed the enterprise agreement.',
    createdBy: { name: 'System' },
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'a4',
    customerId: 'c1',
    type: 'note',
    title: 'Implementation Notes',
    description: 'Need to sync with engineering about the custom API requirements they asked for.',
    createdBy: { name: 'John Agent' },
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
];
