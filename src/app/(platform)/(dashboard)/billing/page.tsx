"use client";

import React, { useEffect } from 'react';
import { useAppData } from '@/providers/AppDataProvider';
import { BillingPlanCard } from '@/components/profile/BillingPlanCard';

export default function BillingPage() {
  const { setHeaderData } = useAppData();

  useEffect(() => {
    setHeaderData(
      'Plan & Billing',
      'Manage your MoneyLog subscription plan, renewals, and payment history.',
      false
    );
  }, [setHeaderData]);

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <BillingPlanCard />
    </div>
  );
}
