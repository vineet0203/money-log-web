import { BarChart3 } from "lucide-react";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";
import { BrandLink } from "@/components/ui/BrandLink";

export default function ReportsPage() {
  return (
    <FooterPageLayout title="Reports" icon={BarChart3}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />
        &rsquo;s Reports feature helps you understand your financial performance
        through organized summaries and detailed financial insights. Whether you
        want to review your monthly spending, analyze income, monitor savings,
        or evaluate your overall financial position, <BrandLink /> makes it
        easier to access important financial information in one place.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Generate and review reports covering income, expenses, budgets,
        transactions, bills, payments, invoices, and savings activities.
        Organize financial information by date, category, account, or other
        relevant criteria to get a clearer picture of your money management
        activities.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Track your income and spending patterns over different periods, compare
        actual expenses against planned budgets, and identify categories where
        you may be spending more than expected. Review payment histories,
        outstanding balances, and recurring financial commitments to stay
        informed about your financial responsibilities.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> helps transform financial records into meaningful insights
        that support better planning and decision-making. Use reports to
        evaluate your savings progress, understand cash flow, identify spending
        trends, and discover opportunities to improve your financial habits.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are managing personal finances, household budgets, or
        business-related financial activities, accurate reports provide a useful
        foundation for financial planning.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        With <BrandLink />
        &rsquo;s Reports feature, you can make sense of your financial data
        without manually reviewing every transaction. Stay informed, measure
        your progress, and make smarter financial decisions with greater
        confidence.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Turn your financial information into actionable insights and take better
        control of your financial future with <BrandLink />.
      </p>
    </FooterPageLayout>
  );
}
