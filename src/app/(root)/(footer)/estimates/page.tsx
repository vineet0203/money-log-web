import { Calculator } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";

export const metadata = {
  title: "Estimates | moneylog.com",
  description: "Create projected estimates of income, expenses, and future financial commitments with moneylog.",
};

export default function EstimatesPage() {
  return (
    <FooterPageLayout title="Estimates" icon={Calculator}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />&apos;s Estimates feature helps you plan your finances by creating projected
        estimates of income, expenses, and future financial commitments. Whether you are preparing
        a monthly budget, planning a major purchase, or evaluating upcoming expenses,{" "}
        <BrandLink /> makes it easier to understand your financial expectations.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Create estimates by adding expected income, anticipated expenses, savings goals, and other
        financial details. Organize your estimates into relevant categories to maintain a clear
        overview of where your money is expected to come from and where it may be spent.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        With financial estimates, you can compare your projected budget against actual income and
        expenses. Identify potential spending gaps, adjust your financial plans, and make informed
        decisions before committing to significant purchases or payments.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> helps you evaluate different financial scenarios, allowing you to understand
        how changes in income or expenses may affect your overall budget. This makes it easier to
        prepare for unexpected costs, manage financial priorities, and work toward your savings
        goals.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are managing personal finances, household expenses, or business-related
        financial planning, estimates provide valuable insights into your financial position.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Use <BrandLink />&apos;s Estimates feature to plan ahead, improve budgeting accuracy, and
        gain better control over your financial decisions. Build a clearer picture of your
        financial future with organized estimates and practical planning tools.
      </p>
    </FooterPageLayout>
  );
}
