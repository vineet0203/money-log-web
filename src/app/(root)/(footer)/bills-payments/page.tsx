import { Receipt } from "lucide-react";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";
import { BrandLink } from "@/components/ui/BrandLink";

export default function BillsPaymentsPage() {
  return (
    <FooterPageLayout title="Bills & Payments" icon={Receipt}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />
        &rsquo;s Bills &amp; Payments feature helps you organize, track, and
        manage your financial obligations in one convenient place. From monthly
        utility bills and rent to credit card payments and subscription fees,{" "}
        <BrandLink /> makes it easier to stay on top of your payment schedule.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Record your bills with important details such as bill name, amount, due
        date, payment category, and payment status. Keep your financial
        commitments organized so you can quickly identify upcoming payments and
        avoid overlooking important deadlines.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Monitor your bills as they move from pending to paid. Maintain a clear
        payment history and review previous transactions whenever you need to
        check payment details or manage your budget.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> helps you plan ahead by keeping upcoming bills visible
        alongside your other financial activities. Track regular expenses,
        review outstanding balances, and understand how your payment obligations
        affect your available funds.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are managing household bills, personal financial
        commitments, or business payments, organized billing records can help
        improve financial planning and reduce unnecessary stress.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Use <BrandLink />
        &rsquo;s Bills &amp; Payments feature to manage payment deadlines,
        maintain accurate records, and gain better control over your financial
        responsibilities.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Stay organized, plan your payments, and manage your money more
        effectively with <BrandLink />. Keep your bills in order and take
        confident steps toward a healthier financial future.
      </p>
    </FooterPageLayout>
  );
}
