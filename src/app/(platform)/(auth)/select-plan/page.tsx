"use client";

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { useSnackbar } from 'notistack';
import {
  BillingInterval,
  PlanId,
  useCreateCheckoutSession,
  useGetBillingSubscription,
  useSelectFreePlan,
  useUpgradePlan,
  useVerifyCheckoutSession,
} from '@/hooks/queries/billing';
import { BILLING_DISABLED } from '@/config/plans';
import PricingCards from '@/components/landing/PricingCards';

function SelectPlanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (BILLING_DISABLED) {
      router.replace('/dashboard');
    }
  }, [router]);

  const sessionId = searchParams.get('session_id');
  const canceled = searchParams.get('canceled');

  const [loadingPlan, setLoadingPlan] = useState<PlanId | null>(null);
  const [verifying, setVerifying] = useState(Boolean(sessionId));

  const { data: billingData } = useGetBillingSubscription();
  const selectFreeMutation = useSelectFreePlan();
  const checkoutMutation = useCreateCheckoutSession();
  const upgradeMutation = useUpgradePlan();
  const verifyMutation = useVerifyCheckoutSession();

  const subscription = billingData?.subscription;
  const hasExistingPlan = Boolean(billingData?.subscription);
  const currentPlanId: PlanId | null = subscription?.plan_id || null;
  const isPaidActive =
    Boolean(currentPlanId && currentPlanId !== 'free') &&
    ['active', 'trialing'].includes(subscription?.status || '');

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    setVerifying(true);
    verifyMutation
      .mutateAsync(sessionId)
      .then(() => {
        if (!active) return;
        enqueueSnackbar('Subscription activated successfully!', { variant: 'success' });
        router.replace('/dashboard');
      })
      .catch((err: any) => {
        if (!active) return;
        setVerifying(false);
        enqueueSnackbar(err?.response?.data?.error || 'Could not verify payment session.', {
          variant: 'error',
        });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const hasShownCanceledRef = useRef(false);

  useEffect(() => {
    if (!canceled) {
      hasShownCanceledRef.current = false;
      return;
    }
    if (!hasShownCanceledRef.current) {
      hasShownCanceledRef.current = true;
      enqueueSnackbar('Checkout was canceled. You can choose a plan anytime.', { variant: 'info' });
    }
    const timer = window.setTimeout(() => {
      window.history.replaceState(null, '', window.location.pathname);
    }, 15000);
    return () => window.clearTimeout(timer);
  }, [canceled, enqueueSnackbar]);

  const handleSelectPlan = async (planId: PlanId, interval: BillingInterval) => {
    setLoadingPlan(planId);
    try {
      if (planId === 'free') {
        await selectFreeMutation.mutateAsync();
        enqueueSnackbar('Free plan activated!', { variant: 'success' });
        router.push('/dashboard');
        return;
      }

      const origin = typeof window !== 'undefined' ? window.location.origin : '';

      if (isPaidActive && subscription?.stripe_subscription_id) {
        const res = await upgradeMutation.mutateAsync({
          planId,
          billingInterval: interval,
          successUrl: `${origin}/select-plan?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${origin}/select-plan?canceled=1`,
        });
        if (res.url) {
          window.location.href = res.url;
          return;
        }
        enqueueSnackbar(res.message || 'Plan updated successfully!', { variant: 'success' });
        router.push('/dashboard');
        return;
      }

      const paymentType =
        currentPlanId && currentPlanId !== 'free' ? 'recharge' : 'subscription';
      router.push(
        `/checkout?plan=${planId}&interval=${interval}&paymentType=${paymentType}&returnPath=/select-plan`
      );
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Unable to process plan selection.', {
        variant: 'error',
      });
      setLoadingPlan(null);
    }
  };

  if (BILLING_DISABLED) {
    return null;
  }

  if (verifying) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0F172A] text-white p-6 text-center">
        <CheckCircle2 className="w-12 h-12 text-[#159A1D] mb-4 animate-pulse" />
        <h2 className="text-2xl font-bold mb-2">Activating Your Subscription...</h2>
        <p className="text-sm text-slate-400">Confirming your Stripe payment and unlocking your account.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1200px] mx-auto space-y-8">
        {hasExistingPlan && (
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft size={14} />
              Back to Dashboard
            </Link>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-2">
            <Image src="/logo/logo.png" alt="moneylog" width={36} height={36} className="object-contain" />
            <Image src="/logo/logo_text.png" alt="moneylog" width={120} height={30} className="object-contain" />
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#159A1D] border border-emerald-200/70 text-xs font-semibold">
            <Sparkles size={13} />
            Choose Your Plan
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-blue-950">
            Select a plan to get started
          </h1>
          <p className="text-sm text-slate-500 max-w-lg">
            Start free or unlock full financial control with Personal Pro or Family &amp; Business.
          </p>
        </div>

        {/* Same PricingCards design as homepage */}
        <PricingCards
          hideHeading
          onSelectPlan={handleSelectPlan}
          loadingPlan={loadingPlan}
          currentPlanId={currentPlanId}
          currentInterval={subscription?.billing_interval || 'monthly'}
        />

        <div className="text-center">
          <button
            type="button"
            onClick={() => handleSelectPlan('free', 'monthly')}
            disabled={loadingPlan !== null}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-4"
          >
            Skip for now and continue with Free plan
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SelectPlanPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">
          <Loader2 className="w-8 h-8 animate-spin text-[#159A1D]" />
        </div>
      }
    >
      <SelectPlanContent />
    </Suspense>
  );
}
