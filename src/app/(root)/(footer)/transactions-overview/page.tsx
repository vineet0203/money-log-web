import { ArrowLeftRight } from "lucide-react";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";
import { BrandLink } from "@/components/ui/BrandLink";

export default function TransactionsOverviewPage() {
  return (
    <FooterPageLayout title="Transactions" icon={ArrowLeftRight}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />
        &rsquo;s Transactions feature helps you record, organize, and monitor
        your financial activities in one convenient place. Whether you are
        tracking daily purchases, salary deposits, bill payments, or business
        expenses, <BrandLink /> makes it easier to maintain accurate and
        organized financial records.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Add income and expense transactions with essential details such as
        transaction date, amount, category, payment method, and description.
        Keep your financial activity organized so you can quickly find and
        review individual transactions whenever needed.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Categorize your transactions to understand where your money comes from
        and how it is spent. Review your transaction history to identify
        spending patterns, monitor regular payments, and evaluate your financial
        habits over time.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> helps you maintain a clear record of completed
        transactions and review important financial details for better budgeting
        and planning. Use transaction information to compare your income and
        expenses, monitor your available balance, and make informed financial
        decisions.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are managing personal finances, household spending, or
        business-related payments, organized transaction records provide a
        reliable foundation for financial management.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        With <BrandLink />
        &rsquo;s Transactions feature, you can simplify financial tracking,
        reduce the effort of maintaining records, and gain better visibility
        into your money.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Keep your financial activities organized and stay in control of your
        finances with <BrandLink />. Track every transaction, understand your
        spending, and move closer to your financial goals with confidence.
      </p>
    </FooterPageLayout>
  );
}
