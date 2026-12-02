import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import type { PlanId, BillingInterval } from '@/config/plans';

export type { PlanId, BillingInterval };

export interface BillingPlan {
  id: PlanId;
  name: string;
  tagline: string;
  rank: number;
  monthlyPrice: number;
  yearlyPrice: number;
}

export interface UserSubscription {
  id?: number;
  user_id?: number;
  plan_id: PlanId;
  billing_interval: BillingInterval;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'expired' | 'incomplete';
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
  stripe_price_id?: string | null;
  current_period_start?: string | null;
  current_period_end?: string | null;
  cancel_at_period_end?: number | boolean;
}

export interface PlanPaymentRecord {
  id: number;
  plan_id: PlanId;
  billing_interval: BillingInterval;
  amount: number;
  currency: string;
  payment_type: 'subscription' | 'upgrade' | 'recharge';
  status: 'paid' | 'failed' | 'pending';
  paid_at: string | null;
  created_at: string;
}

export interface BillingSubscriptionResponse {
  subscription: UserSubscription;
  plan: BillingPlan;
  payments: PlanPaymentRecord[];
}

export const useGetBillingPlans = () => {
  return useQuery<{ plans: BillingPlan[] }>({
    queryKey: ['billingPlans'],
    queryFn: async () => {
      const { data } = await api.get('/billing/plans');
      return data;
    },
  });
};

export const useGetBillingSubscription = () => {
  return useQuery<BillingSubscriptionResponse>({
    queryKey: ['billingSubscription'],
    queryFn: async () => {
      const { data } = await api.get('/billing/subscription');
      return data;
    },
  });
};

export const useSelectFreePlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/billing/select-free');
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billingSubscription'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
  });
};

export const useCreateCheckoutSession = () => {
  return useMutation({
    mutationFn: async (payload: {
      planId: Exclude<PlanId, 'free'>;
      billingInterval: BillingInterval;
      paymentType?: 'subscription' | 'upgrade' | 'recharge';
      returnPath?: string;
      uiMode?: 'hosted' | 'embedded';
      returnUrl?: string;
      successUrl?: string;
      cancelUrl?: string;
    }) => {
      const { data } = await api.post('/billing/checkout', payload);
      return data as { sessionId: string; url?: string; clientSecret?: string };
    },
  });
};

export const useVerifyCheckoutSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      const { data } = await api.post('/billing/verify-session', { sessionId });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billingSubscription'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
  });
};

export const useUpgradePlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      planId: Exclude<PlanId, 'free'>;
      billingInterval: BillingInterval;
      successUrl?: string;
      cancelUrl?: string;
    }) => {
      const { data } = await api.post('/billing/upgrade', payload);
      return data as { url?: string; sessionId?: string; message?: string; subscription?: UserSubscription };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billingSubscription'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
  });
};

export const useCreatePortalSession = () => {
  return useMutation({
    mutationFn: async (returnUrl?: string) => {
      const { data } = await api.post('/billing/portal', { returnUrl });
      return data as { url: string };
    },
  });
};

export const useCancelSubscription = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/billing/cancel');
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billingSubscription'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
  });
};
