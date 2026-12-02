import { ArrowLeftRight } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";

export const metadata = {
  title: "Income & Expense | moneylog.com",
  description: "Track, organize, and manage income and expenses in one place with moneylog.",
};

export default function IncomeExpensePage() {
  return (
    <FooterPageLayout title="Income & Expense" icon={ArrowLeftRight}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />&apos;s Income &amp; Expense feature helps you track, organize, and manage your
        financial transactions in one convenient place. Whether you are managing personal finances,
        household expenses, or business transactions, <BrandLink /> provides a simple way to
        understand how money flows in and out of your accounts.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Record your income from different sources, including salary, freelance work, business
        earnings, investments, and other financial activities. Categorize your income to maintain a
        clear overview of your earnings and identify your primary sources of income.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Track your expenses by recording payments for groceries, utilities, rent, transportation,
        subscriptions, shopping, and other everyday spending. Organize expenses into categories to
        understand your spending habits and identify areas where you can save money.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> helps you compare your income against your expenses, monitor your available
        balance, and review your financial activity over different periods. Use transaction records
        and spending summaries to make informed decisions about budgeting and financial planning.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        With an organized view of your income and expenses, you can identify unnecessary spending,
        manage financial commitments, and work toward your savings goals more effectively.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are planning a monthly budget or reviewing your overall financial performance,{" "}
        <BrandLink /> makes financial tracking easier and more convenient.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Take control of your money with <BrandLink />&apos;s Income &amp; Expense feature. Stay
        organized, understand your spending, and build healthier financial habits with greater
        confidence.
      </p>
    </FooterPageLayout>
  );
}
