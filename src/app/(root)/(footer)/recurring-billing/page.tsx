import { Repeat } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";

export const metadata = {
  title: "Recurring Billing | moneylog.com",
  description: "Manage regular payments, subscriptions, and recurring financial commitments with moneylog.",
};

export default function RecurringBillingPage() {
  return (
    <FooterPageLayout title="Recurring Billing" icon={Repeat}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />&apos;s Recurring Billing feature helps you manage regular payments,
        subscriptions, and recurring financial commitments with ease. Whether you are tracking
        monthly bills, annual subscriptions, loan payments, or other scheduled expenses,{" "}
        <BrandLink /> keeps your payment information organized in one convenient place.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        With recurring billing, you can create payment schedules based on your preferred frequency,
        including weekly, monthly, quarterly, or annually. Record payment amounts, due dates,
        billing cycles, and payment methods to maintain a clear overview of your upcoming financial
        obligations.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Stay informed about approaching payment dates and avoid missing important bills with timely
        reminders. Track completed and pending payments, review your billing history, and monitor
        changes in recurring expenses to better understand your spending patterns.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> makes it easier to identify subscriptions you no longer use, review your
        regular financial commitments, and plan your monthly budget more effectively. By keeping
        recurring payments visible and organized, you can reduce financial surprises and make more
        informed decisions about your money.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are managing personal subscriptions, household bills, or regular business
        expenses, <BrandLink /> provides a simple way to stay in control of your recurring payments.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Take the stress out of managing regular bills and build better financial habits with{" "}
        <BrandLink />&apos;s Recurring Billing feature. Stay organized, plan ahead, and keep your
        finances moving smoothly with greater confidence.
      </p>
    </FooterPageLayout>
  );
}
