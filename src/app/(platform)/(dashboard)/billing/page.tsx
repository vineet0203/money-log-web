"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BILLING_DISABLED } from '@/config/plans';
import { useAppData } from '@/providers/AppDataProvider';
import { BillingPlanCard } from '@/components/profile/BillingPlanCard';

export default function BillingPage() {
  const router = useRouter();
  const { setHeaderData } = useAppData();

  useEffect(() => {
    if (BILLING_DISABLED) {
      router.replace('/dashboard');
      return;
    }
    setHeaderData(
      'Plan & Billing',
      'Manage your MoneyLog subscription plan, renewals, and payment history.',
      false
    );
  }, [router, setHeaderData]);

  if (BILLING_DISABLED) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <BillingPlanCard />
    </div>
  );
}
