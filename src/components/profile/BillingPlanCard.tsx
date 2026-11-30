'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Crown,
  CreditCard,
  RefreshCw,
  ArrowUpRight,
  ExternalLink,
  Receipt,
} from 'lucide-react';
import { useSnackbar } from 'notistack';
import {
  BillingInterval,
  PlanId,
  useCancelSubscription,
  useCreateCheckoutSession,
  useCreatePortalSession,
  useGetBillingSubscription,
  useSelectFreePlan,
  useUpgradePlan,
  useVerifyCheckoutSession,
} from '@/hooks/queries/billing';
import { getPlanById } from '@/config/plans';
import PricingCards from '@/components/landing/PricingCards';
import { Modal } from '@/components/ui/Modal';

export function BillingPlanCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();

  const sessionId = searchParams.get('session_id');
  const shouldOpenUpgrade = searchParams.get('upgrade') === '1';
  const { data, isLoading } = useGetBillingSubscription();
  const verifyMutation = useVerifyCheckoutSession();
  const selectFreeMutation = useSelectFreePlan();
  const checkoutMutation = useCreateCheckoutSession();
  const upgradeMutation = useUpgradePlan();
  const portalMutation = useCreatePortalSession();
  const cancelMutation = useCancelSubscription();

  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<PlanId | null>(null);

  useEffect(() => {
    if (shouldOpenUpgrade) {
      setIsUpgradeModalOpen(true);
    }
  }, [shouldOpenUpgrade]);

  useEffect(() => {
    if (!sessionId) return;
    verifyMutation
      .mutateAsync(sessionId)
      .then(() => {
        enqueueSnackbar('Your subscription plan has been updated!', { variant: 'success' });
        router.replace('/billing');
      })
      .catch((err: any) => {
        enqueueSnackbar(err?.response?.data?.error || 'Could not verify payment session.', {
          variant: 'error',
        });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const subscription = data?.subscription;
  const currentPlanId: PlanId = subscription?.plan_id || 'free';
  const plan = getPlanById(currentPlanId);
  const payments = data?.payments ?? [];
  const isPaidActive =
    currentPlanId !== 'free' &&
    ['active', 'trialing'].includes(subscription?.status || '');
  const needsRecharge =
    currentPlanId !== 'free' &&
    (['past_due', 'canceled', 'expired'].includes(subscription?.status || '') ||
      Boolean(subscription?.cancel_at_period_end));

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const daysUntilRenewal = (() => {
    if (!subscription?.current_period_end || currentPlanId === 'free') return null;
    const end = new Date(subscription.current_period_end);
    if (isNaN(end.getTime())) return null;
    return Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  })();

  const isDueSoon = daysUntilRenewal !== null && daysUntilRenewal <= 15;

  const handleSelectPlanFromModal = async (planId: PlanId, interval: BillingInterval) => {
    setLoadingPlan(planId);
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      if (planId === 'free') {
        await selectFreeMutation.mutateAsync();
        enqueueSnackbar('Switched to Free plan.', { variant: 'success' });
        setIsUpgradeModalOpen(false);
        setLoadingPlan(null);
        return;
      }

      if (isPaidActive && subscription?.stripe_subscription_id) {
        const res = await upgradeMutation.mutateAsync({
          planId,
          billingInterval: interval,
          successUrl: `${origin}/profile?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${origin}/profile`,
        });
        if (res.url) {
          window.location.href = res.url;
          return;
        }
        enqueueSnackbar(res.message || 'Plan updated successfully!', { variant: 'success' });
        setIsUpgradeModalOpen(false);
        setLoadingPlan(null);
        return;
      }

      const res = await checkoutMutation.mutateAsync({
        planId,
        billingInterval: interval,
        paymentType: currentPlanId === 'free' ? 'upgrade' : 'recharge',
        successUrl: `${origin}/profile?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}/profile`,
      });
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Failed to update plan.', { variant: 'error' });
      setLoadingPlan(null);
    }
  };

  const handleRecharge = async () => {
    const targetPlan: Exclude<PlanId, 'free'> =
      currentPlanId === 'family-business' ? 'family-business' : 'personal-pro';
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const res = await checkoutMutation.mutateAsync({
        planId: targetPlan,
        billingInterval: subscription?.billing_interval || 'monthly',
        paymentType: 'recharge',
        successUrl: `${origin}/billing?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}/billing`,
      });
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Failed to start recharge checkout.', {
        variant: 'error',
      });
    }
  };

  const handleOpenPortal = async () => {
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const res = await portalMutation.mutateAsync(`${origin}/billing`);
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Unable to open Stripe billing portal.', {
        variant: 'error',
      });
    }
  };

  const handleCancel = async () => {
    try {
      const res = await cancelMutation.mutateAsync();
      enqueueSnackbar(res.message || 'Subscription will cancel at period end.', { variant: 'info' });
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Failed to cancel subscription.', {
        variant: 'error',
      });
    }
  };

  const isBusy =
    checkoutMutation.isPending || upgradeMutation.isPending || portalMutation.isPending;

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#159A1D] flex items-center justify-center shrink-0">
            <Crown size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base font-bold text-slate-900">
                {isLoading ? 'Loading plan...' : `${plan?.name || 'Free'} Plan`}
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                  subscription?.status === 'past_due' || subscription?.status === 'canceled'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                    : 'bg-emerald-50 text-[#159A1D] border border-emerald-200/70'
                }`}
              >
                {subscription?.status || 'active'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {currentPlanId === 'free'
                ? 'You are on the Free plan. Upgrade anytime to unlock Pro & Business features.'
                : subscription?.cancel_at_period_end
                ? `Cancels on ${formatDate(subscription.current_period_end)}`
                : `Billed ${subscription?.billing_interval || 'monthly'} • Renews ${formatDate(
                    subscription?.current_period_end
                  )}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push('/select-plan')}
            className="px-4 py-2 rounded-xl bg-[#159A1D] hover:bg-green-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <ArrowUpRight size={15} />
            {currentPlanId === 'free' ? 'Upgrade Plan' : 'Change Plan'}
          </button>

          {needsRecharge && (
            <button
              type="button"
              disabled={isBusy}
              onClick={handleRecharge}
              className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw size={14} />
              Recharge Plan
            </button>
          )}

          {subscription?.stripe_customer_id && (
            <button
              type="button"
              disabled={isBusy}
              onClick={handleOpenPortal}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <CreditCard size={14} />
              Billing Portal
              <ExternalLink size={12} />
            </button>
          )}

          {isPaidActive && !subscription?.cancel_at_period_end && (
            <button
              type="button"
              disabled={cancelMutation.isPending}
              onClick={handleCancel}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 text-xs font-semibold transition-colors"
            >
              Cancel Plan
            </button>
          )}
        </div>
      </div>

      {/* Renewal / Expiry Details & <= 15-day Alert */}
      {currentPlanId !== 'free' && (
        <div className="space-y-3">
          {isDueSoon && (
            <div
              className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                needsRecharge || (daysUntilRenewal !== null && daysUntilRenewal <= 0)
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <div className="text-xs font-medium">
                {daysUntilRenewal !== null && daysUntilRenewal <= 0 ? (
                  <span>
                    <strong>Plan expired / due today:</strong> Renew or recharge your{' '}
                    <strong>{plan.name}</strong> plan to avoid interruption.
                  </span>
                ) : subscription?.cancel_at_period_end ? (
                  <span>
                    <strong>Plan expires in {daysUntilRenewal} {daysUntilRenewal === 1 ? 'day' : 'days'}</strong>{' '}
                    ({formatDate(subscription?.current_period_end)}). Recharge to continue after expiry.
                  </span>
                ) : (
                  <span>
                    <strong>Renewal due in {daysUntilRenewal} {daysUntilRenewal === 1 ? 'day' : 'days'}</strong>{' '}
                    on <strong>{formatDate(subscription?.current_period_end)}</strong>.
                  </span>
                )}
              </div>
              {needsRecharge && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleRecharge}
                  className="px-3.5 py-1.5 rounded-lg bg-[#159A1D] hover:bg-green-700 text-white text-xs font-semibold shrink-0 transition-colors"
                >
                  Renew Now
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-100 rounded-xl p-3.5 text-xs">
            <div>
              <p className="text-slate-500 font-medium">Billing Cycle</p>
              <p className="font-bold text-slate-900 capitalize mt-0.5">
                {subscription?.billing_interval || 'monthly'}
              </p>
            </div>
            <div>
              <p className="text-slate-500 font-medium">
                {subscription?.cancel_at_period_end ? 'Expires On' : 'Next Renewal / Due Date'}
              </p>
              <p className="font-bold text-slate-900 mt-0.5">
                {formatDate(subscription?.current_period_end)}
              </p>
            </div>
            <div>
              <p className="text-slate-500 font-medium">Days Remaining</p>
              <p
                className={`font-bold mt-0.5 ${
                  isDueSoon ? 'text-amber-600' : 'text-[#159A1D]'
                }`}
              >
                {daysUntilRenewal === null
                  ? '—'
                  : daysUntilRenewal <= 0
                  ? 'Due today'
                  : `${daysUntilRenewal} ${daysUntilRenewal === 1 ? 'day' : 'days'}`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Plan Payments */}
      {payments.length > 0 && (
        <div className="pt-4 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-700 mb-2.5 flex items-center gap-1.5">
            <Receipt size={14} className="text-slate-400" />
            Recent Plan Payments
          </p>
          <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
            {payments.slice(0, 5).map((p) => (
              <div
                key={p.id}
                className="px-4 py-2.5 flex items-center justify-between text-xs bg-slate-50/40"
              >
                <div>
                  <span className="font-semibold text-slate-800 capitalize">
                    {p.plan_id.replace('-', ' ')} ({p.billing_interval})
                  </span>
                  <span className="text-slate-400 ml-2">• {formatDate(p.paid_at || p.created_at)}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-bold text-slate-900">
                    ${p.amount.toFixed(2)} {p.currency.toUpperCase()}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-[#159A1D] capitalize">
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upgrade / Change Plan Modal using identical PricingCards design */}
      <Modal
        isOpen={isUpgradeModalOpen}
        onClose={() => {
          setIsUpgradeModalOpen(false);
          setLoadingPlan(null);
        }}
        title={currentPlanId === 'free' ? 'Upgrade Your Plan' : 'Change Subscription Plan'}
        description="Choose your preferred plan and billing cycle."
        maxWidth="max-w-6xl"
        hideFooter
      >
        <div className="pt-2 pb-4">
          <PricingCards
            hideHeading
            onSelectPlan={handleSelectPlanFromModal}
            loadingPlan={loadingPlan}
            currentPlanId={currentPlanId}
            currentInterval={subscription?.billing_interval || 'monthly'}
          />
        </div>
      </Modal>
    </div>
  );
}
