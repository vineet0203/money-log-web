export type BillStatus = 'Scheduled' | 'Due' | 'Paid' | 'Overdue';

export interface BillItem {
  id: string;
  name: string;
  vendor: string;
  category: string;
  dueDate: string;
  dayOfMonth: number;
  amount: number;
  status: BillStatus;
  accountLast4?: string;
}

export const CATEGORY_STYLES: Record<string, { bg: string; text: string; iconBg: string }> = {
  Mortgage: { bg: 'bg-purple-50 text-purple-700 border-purple-200/60', text: 'text-purple-600', iconBg: 'bg-purple-50' },
  Electricity: { bg: 'bg-amber-50 text-amber-700 border-amber-200/60', text: 'text-amber-600', iconBg: 'bg-amber-50' },
  Water: { bg: 'bg-sky-50 text-sky-700 border-sky-200/60', text: 'text-sky-600', iconBg: 'bg-sky-50' },
  Internet: { bg: 'bg-blue-50 text-blue-700 border-blue-200/60', text: 'text-blue-600', iconBg: 'bg-blue-50' },
  'Auto Loan': { bg: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/60', text: 'text-fuchsia-600', iconBg: 'bg-fuchsia-50' },
  Insurance: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/60', text: 'text-emerald-600', iconBg: 'bg-emerald-50' },
};

export const STATUS_STYLES: Record<BillStatus, { badge: string; dot: string }> = {
  Scheduled: { badge: 'bg-blue-50 text-blue-700 border border-blue-200/60', dot: 'bg-blue-500' },
  Due: { badge: 'bg-rose-50 text-rose-700 border border-rose-200/60', dot: 'bg-rose-500' },
  Paid: { badge: 'bg-emerald-50 text-[#159A1D] border border-emerald-200/60', dot: 'bg-[#159A1D]' },
  Overdue: { badge: 'bg-red-50 text-red-700 border border-red-200/60', dot: 'bg-red-600' },
};

export const MOCK_BILLS: BillItem[] = [
  {
    id: 'bill-1',
    name: 'Mortgage',
    vendor: 'Rocket Mortgage',
    category: 'Mortgage',
    dueDate: 'Dec 1, 2026',
    dayOfMonth: 1,
    amount: 1850.0,
    status: 'Scheduled',
    accountLast4: '6789',
  },
  {
    id: 'bill-2',
    name: 'Electricity',
    vendor: 'TXU Energy',
    category: 'Electricity',
    dueDate: 'Dec 5, 2026',
    dayOfMonth: 5,
    amount: 165.0,
    status: 'Due',
    accountLast4: '4421',
  },
  {
    id: 'bill-3',
    name: 'Water',
    vendor: 'American Water',
    category: 'Water',
    dueDate: 'Dec 8, 2026',
    dayOfMonth: 8,
    amount: 85.0,
    status: 'Due',
    accountLast4: '9012',
  },
  {
    id: 'bill-4',
    name: 'Internet',
    vendor: 'AT&T',
    category: 'Internet',
    dueDate: 'Dec 10, 2026',
    dayOfMonth: 10,
    amount: 95.0,
    status: 'Paid',
    accountLast4: '3318',
  },
  {
    id: 'bill-5',
    name: 'Auto Loan',
    vendor: 'Toyota Financial',
    category: 'Auto Loan',
    dueDate: 'Dec 12, 2026',
    dayOfMonth: 12,
    amount: 340.0,
    status: 'Scheduled',
    accountLast4: '7850',
  },
];

export const BILLER_CATEGORIES = [
  'Mortgage',
  'Rent',
  'Electricity',
  'Water',
  'Natural Gas',
  'Trash & Recycling',
  'Internet',
  'Mobile Phone',
  'Cable & Streaming',
  'Auto Loan',
  'Auto Insurance',
  'Home Insurance',
  'Health Insurance',
  'Credit Cards',
  'Student Loans',
  'Personal Loans',
  'Medical Bills',
  'Childcare & Education',
  'Property Taxes & HOA',
  'Software & Subscriptions',
];
