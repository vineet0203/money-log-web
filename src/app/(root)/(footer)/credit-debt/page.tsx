import { CreditCard } from "lucide-react";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";
import { BrandLink } from "@/components/ui/BrandLink";

export default function CreditDebtPage() {
  return (
    <FooterPageLayout title="Credit & Debt" icon={CreditCard}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />
        &rsquo;s Credit &amp; Debt feature helps you monitor, organize, and
        manage your outstanding balances and financial obligations in one
        convenient place. Whether you are tracking credit card balances,
        personal loans, mortgages, or other borrowed amounts, <BrandLink />{" "}
        makes it easier to understand your debt and stay focused on repayment
        goals.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Record your credit accounts and debts with important details such as
        lender name, outstanding balance, interest rate, minimum payment,
        payment due date, and repayment schedule. Keep all your financial
        obligations organized so you can review your current debt position
        whenever needed.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Monitor outstanding balances, track payments, and review your repayment
        history to understand how your debt changes over time. Keep track of
        upcoming payment deadlines and organize your repayment priorities to
        avoid overlooking important financial commitments.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> helps you gain better visibility into your credit and debt
        situation. Review your total outstanding balances, compare repayment
        progress, and understand how monthly debt payments affect your overall
        budget and available income.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        You can also use your credit and debt records to plan repayment
        strategies, identify opportunities to reduce financial pressure, and
        work toward becoming debt-free.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are managing multiple credit cards or planning repayments
        for long-term loans, <BrandLink /> provides a simple and organized
        approach to debt tracking.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Take control of your financial obligations with <BrandLink />
        &rsquo;s Credit &amp; Debt feature. Stay informed, track your progress,
        and build healthier financial habits for a more secure financial future.
      </p>
    </FooterPageLayout>
  );
}
