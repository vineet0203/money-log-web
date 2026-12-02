import { Smartphone } from "lucide-react";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";
import { BrandLink } from "@/components/ui/BrandLink";

export default function MobileAppsPage() {
  return (
    <FooterPageLayout title="Mobile Apps" icon={Smartphone}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />
        &rsquo;s Mobile Apps experience makes managing your finances easier,
        more convenient, and accessible wherever you go. Stay connected to your
        financial activities and keep track of your money without being tied to
        a desktop computer.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Access important financial information, including income, expenses,
        transactions, budgets, savings goals, bills, and payment records through
        a convenient mobile experience. Review your financial position, monitor
        spending habits, and stay informed about your financial commitments
        whenever you need to.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        With mobile access, you can record daily transactions, update expense
        details, review payment information, and keep your financial records
        organized while managing your everyday activities. Having your financial
        information readily available helps you make informed spending
        decisions and maintain better control over your budget.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> aims to provide a user-friendly mobile experience that
        makes financial management simple and accessible. Whether you are
        checking your monthly expenses, reviewing savings progress, or planning
        upcoming payments, you can stay focused on your financial goals.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Designed for individuals and families who value convenience and
        organization, <BrandLink /> brings essential money management tools
        closer to you.
      </p>
      <h2 className="mt-6 mb-3 text-lg font-semibold text-slate-900 sm:text-xl">
        Take Control of Your Money Anytime, Anywhere!
      </h2>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Ready to make money management simpler? Get started with <BrandLink />{" "}
        and enjoy a more convenient way to track your finances. Download the{" "}
        <BrandLink /> mobile app today and take your financial planning wherever
        you go.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Start managing your money smarter with <BrandLink />!
      </p>
    </FooterPageLayout>
  );
}
