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

export const BILLER_CATEGORIES = [
  'Auto Insurance',
  'Auto Loan',
  'Cable & Streaming',
  'Credit Cards',
  'Electricity',
  'Health Insurance',
  'Home Insurance',
  'Internet',
  'Medical Bills',
  'Mobile Phone',
  'Mortgage',
  'Natural Gas',
  'Personal Loans',
  'Property Taxes & HOA',
  'Rent',
  'Software & Subscriptions',
  'Student Loans',
  'Trash & Recycling',
  'Tuition & Childcare',
  'Water',
];
