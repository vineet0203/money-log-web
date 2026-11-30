export type PlanId = 'free' | 'personal-pro' | 'family-business';
export type BillingInterval = 'monthly' | 'yearly';

export interface PlanMetadata {
  id: PlanId;
  name: string;
  tagline: string;
  rank: number;
  monthly: number;
  yearly: number;
  popular: boolean;
  cta: string;
  onboardingCta: string;
  listLabel: string;
  features: string[];
}

export const PLANS: PlanMetadata[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Get started with the essentials at no cost.',
    rank: 0,
    monthly: 0,
    yearly: 0,
    popular: false,
    cta: 'Get Started',
    onboardingCta: 'Start with Free',
    listLabel: "What's included",
    features: [
      'Personal Finance Dashboard',
      'Basic Transaction Tracking',
      'Basic Reports',
    ],
  },
  {
    id: 'personal-pro',
    name: 'Personal Pro',
    tagline: 'Everything you need for full financial control.',
    rank: 1,
    monthly: 9.99,
    yearly: 7.99,
    popular: true,
    cta: 'Get Personal Pro',
    onboardingCta: 'Subscribe to Pro',
    listLabel: 'Everything in Free, plus',
    features: [
      'Income & Expense Tracking',
      'Advanced Budgeting',
      'Bill Pay & Reminders',
      'Subscription Management',
      'Premium Reports & Downloads',
      'Detailed Spending Insights',
    ],
  },
  {
    id: 'family-business',
    name: 'Family & Business',
    tagline: 'For teams, families, and growing businesses.',
    rank: 2,
    monthly: 19.99,
    yearly: 15.99,
    popular: false,
    cta: 'Get Business Plus',
    onboardingCta: 'Subscribe to Business Plus',
    listLabel: 'Everything in Pro, plus',
    features: [
      'Invoicing & Business Tools',
      'Advanced Reporting',
      'Priority Feature Updates',
      'Tax & Receipt Organizer',
      'Priority Support',
    ],
  },
];

export const PAID_PLANS = PLANS.filter(
  (p): p is PlanMetadata & { id: Exclude<PlanId, 'free'> } => p.id !== 'free'
);

export function getPlanById(id?: string | null): PlanMetadata {
  return PLANS.find((p) => p.id === id) || PLANS[0];
}
