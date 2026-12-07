"use client";

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from '@stripe/react-stripe-js';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { BILLING_DISABLED, BillingInterval, getPlanById, PlanId } from '@/config/plans';
import {
  useCreateCheckoutSession,
  useGetBillingSubscription,
} from '@/hooks/queries/billing';

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawPlan = searchParams.get('plan');
  const rawInterval = searchParams.get('interval');
  const rawPaymentType = searchParams.get('paymentType');
  const rawReturnPath = searchParams.get('returnPath');

  const planId: Exclude<PlanId, 'free'> =
    rawPlan === 'family-business' ? 'family-business' : 'personal-pro';
  const interval: BillingInterval =
    rawInterval === 'yearly' ? 'yearly' : 'monthly';
  const paymentType: 'subscription' | 'upgrade' | 'recharge' =
    rawPaymentType === 'upgrade' || rawPaymentType === 'recharge'
      ? rawPaymentType
      : 'subscription';
  const returnPath =
    rawReturnPath === '/billing' || rawReturnPath === '/profile'
      ? rawReturnPath
      : '/select-plan';

  const plan = getPlanById(planId);
  const yearly = interval === 'yearly';
  const price = yearly ? plan.yearly : plan.monthly;

  const { data: billingData, isLoading: isBillingLoading } =
    useGetBillingSubscription();
  const checkoutMutation = useCreateCheckoutSession();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const existingSub = billingData?.subscription;
  const hasActivePaidSub =
    Boolean(existingSub?.stripe_subscription_id) &&
    existingSub?.plan_id !== 'free' &&
    ['active', 'trialing'].includes(existingSub?.status || '');

  useEffect(() => {
    if (BILLING_DISABLED) {
      router.replace('/dashboard');
      return;
    }
    if (isBillingLoading) return;

    if (hasActivePaidSub && paymentType === 'subscription') {
      router.replace('/billing');
      return;
    }

    if (!publishableKey) {
      setErrorMsg(
        'Stripe publishable key (NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) is not configured.'
      );
      return;
    }

    let cancelled = false;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const returnUrl = `${origin}${returnPath}?session_id={CHECKOUT_SESSION_ID}`;

    checkoutMutation
      .mutateAsync({
        planId,
        billingInterval: interval,
        paymentType,
        returnPath,
        uiMode: 'embedded',
        returnUrl,
      })
      .then((res) => {
        if (cancelled) return;
        if (res.clientSecret) {
          setClientSecret(res.clientSecret);
        } else if (res.url) {
          window.location.href = res.url;
        } else {
          setErrorMsg('Unable to initialize Stripe checkout.');
        }
      })
      .catch((err: any) => {
        if (cancelled) return;
        setErrorMsg(
          err?.response?.data?.error || 'Failed to start checkout session.'
        );
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId, interval, paymentType, returnPath, isBillingLoading, hasActivePaidSub]);

  const options = useMemo(
    () => (clientSecret ? { clientSecret } : undefined),
    [clientSecret]
  );

  if (BILLING_DISABLED) {
    return null;
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1140px] mx-auto space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => router.push(returnPath)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={14} />
            Change Plan
          </button>

          <Link href="/" className="inline-flex items-center gap-2">
            <Image
              src="/logo/logo.png"
              alt="moneylog"
              width={28}
              height={28}
              className="object-contain"
            />
            <Image
              src="/logo/logo_text.png"
              alt="moneylog"
              width={96}
              height={24}
              className="object-contain"
            />
          </Link>
        </div>

        {/* 2-Column Layout: Selected Pricing Card (Left) + Stripe Embedded Checkout (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Exact Selected Pricing Card */}
          <div className="lg:col-span-5">
            <div
              className={`relative flex flex-col rounded-3xl bg-white p-7 sm:p-8 ${
                plan.popular
                  ? 'border-2 border-brand-green shadow-xl'
                  : 'border border-gray-200 shadow-sm'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-green px-4 py-1.5 text-[10px] font-extrabold tracking-[0.14em] whitespace-nowrap text-white uppercase shadow-md">
                  Most Popular
                </span>
              )}

              <h2 className="text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
                {plan.name}
              </h2>
              <p className="mt-2 text-sm font-medium text-slate-500">
                {plan.tagline}
              </p>

              <div className="mt-6 flex items-baseline gap-2 sm:mt-7">
                <span className="text-[2.75rem] leading-none font-extrabold tracking-tight text-blue-950 sm:text-5xl">
                  ${price.toFixed(2)}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  / month
                </span>
              </div>

              <p className="mt-2 text-[11px] text-slate-400">
                {yearly ? (
                  <>
                    <span className="line-through">
                      ${plan.monthly.toFixed(2)}
                    </span>{' '}
                    &middot; billed annually at $
                    {(plan.yearly * 12).toFixed(2)}
                  </>
                ) : (
                  'Billed monthly, cancel anytime'
                )}
              </p>

              <p className="mt-7 text-[11px] font-bold tracking-[0.12em] text-blue-950 uppercase">
                {plan.listLabel}
              </p>

              <ul className="mt-4 flex flex-col gap-3.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                      <Check
                        className="h-3.5 w-3.5 text-brand-green"
                        strokeWidth={3}
                      />
                    </span>
                    <span className="text-sm font-medium text-slate-700">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Stripe Embedded Checkout */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white border border-gray-200 shadow-sm p-4 sm:p-6 min-h-[460px]">
              {errorMsg ? (
                <div className="p-6 text-center space-y-3">
                  <p className="text-sm font-semibold text-rose-600">
                    {errorMsg}
                  </p>
                  <button
                    type="button"
                    onClick={() => router.push(returnPath)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200"
                  >
                    Go Back
                  </button>
                </div>
              ) : !stripePromise || !options ? (
                <div className="flex flex-col items-center justify-center py-24 text-slate-500 gap-3">
                  <Loader2 className="w-7 h-7 animate-spin text-[#159A1D]" />
                  <p className="text-sm font-medium">
                    Loading secure Stripe checkout...
                  </p>
                </div>
              ) : (
                <EmbeddedCheckoutProvider
                  stripe={stripePromise}
                  options={options}
                >
                  <EmbeddedCheckout />
                </EmbeddedCheckoutProvider>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">
          <Loader2 className="w-8 h-8 animate-spin text-[#159A1D]" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
