export type PlanId = 'free' | 'personal-pro' | 'family-business';
export type BillingInterval = 'monthly' | 'yearly';

/**
 * Temporary flag while Stripe/payment/plan selection is disabled.
 * All users receive Family & Business access by default until re-enabled.
 */
export const BILLING_DISABLED = true;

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
      'Income & Expense Tracking',
      'Basic Financial Reports',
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
      'Bills & Payments Center + Calendar',
      'Biller & Vendor Manager + History',
      'Subscriptions & Recurring Schedules',
      'Receipt Uploads & Attachments',
      'Automated Reminders & Email Alerts',
      'Full Reports & Export Downloads',
    ],
  },
  {
    id: 'family-business',
    name: 'Family & Business',
    tagline: 'For growing businesses, retail POS, and teams.',
    rank: 2,
    monthly: 19.99,
    yearly: 15.99,
    popular: false,
    cta: 'Get Business Plus',
    onboardingCta: 'Subscribe to Business Plus',
    listLabel: 'Everything in Pro, plus',
    features: [
      'POS Register & Thermal Receipts',
      'Products, Variants & Stock Inventory',
      'Returns, Refunds & Exchanges',
      'Suppliers, Purchase Orders & GRNs',
      'POS Sales & Profit Reports',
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

const ACTIVE_SUBSCRIPTION_STATUSES = new Set(['active', 'trialing']);

export function getEffectivePlanId(
  planId?: string | null,
  status?: string | null,
  currentPeriodEnd?: string | null
): PlanId {
  if (BILLING_DISABLED) return 'family-business';
  if (!planId || planId === 'free') return 'free';
  if (status && !ACTIVE_SUBSCRIPTION_STATUSES.has(status)) return 'free';
  if (currentPeriodEnd && new Date(currentPeriodEnd) < new Date()) return 'free';
  return getPlanById(planId).id;
}

export function hasPlanAccess(
  currentPlanId?: string | null,
  requiredPlanId?: PlanId | null,
  status?: string | null,
  currentPeriodEnd?: string | null
): boolean {
  if (BILLING_DISABLED) return true;
  if (!requiredPlanId || requiredPlanId === 'free') return true;
  const effectivePlan = getEffectivePlanId(currentPlanId, status, currentPeriodEnd);
  return getPlanById(effectivePlan).rank >= getPlanById(requiredPlanId).rank;
}

export function getRequiredPlanForPath(pathname: string): PlanId | null {
  if (pathname === '/pos' || pathname.startsWith('/pos/')) {
    return 'family-business';
  }
  if (
    pathname === '/subscriptions' ||
    pathname.startsWith('/subscriptions/') ||
    pathname === '/bills' ||
    pathname.startsWith('/bills/')
  ) {
    return 'personal-pro';
  }
  return null;
}
