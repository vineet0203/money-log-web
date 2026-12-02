import { LayoutDashboard } from "lucide-react";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";
import { BrandLink } from "@/components/ui/BrandLink";

export default function DashboardOverviewPage() {
  return (
    <FooterPageLayout title="Dashboard" icon={LayoutDashboard}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />
        &rsquo;s Dashboard provides a clear and convenient overview of your
        financial activities in one centralized place. Designed to simplify
        money management, the dashboard helps you understand your financial
        position and stay informed about your income, expenses, savings, and
        upcoming financial commitments.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        View important financial information at a glance, including total
        income, total expenses, available balance, and savings progress. With
        organized summaries and visual insights, you can quickly understand how
        your money is being managed and identify areas that may need attention.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Monitor your spending patterns through categorized expense summaries and
        review your financial activity over different time periods. Track
        recent transactions, upcoming bills, recurring payments, and pending
        financial obligations to stay prepared for important payment dates.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />
        &rsquo;s Dashboard helps you evaluate your budget, compare income
        against expenses, and make informed financial decisions. Use the
        information available to identify unnecessary spending, improve savings
        habits, and maintain better control over your financial goals.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are managing personal finances, household budgets, or
        business-related expenses, the dashboard brings essential financial
        information together for easier tracking and planning.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Stay organized, save time, and gain greater visibility into your
        financial activities with <BrandLink />
        &rsquo;s Dashboard. Start each day with a clearer understanding of your
        money and take confident steps toward achieving your financial goals.
      </p>
    </FooterPageLayout>
  );
}
