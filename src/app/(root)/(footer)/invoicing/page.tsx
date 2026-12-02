import { FileText } from "lucide-react";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";
import { BrandLink } from "@/components/ui/BrandLink";

export default function InvoicingPage() {
  return (
    <FooterPageLayout title="Invoicing" icon={FileText}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />
        &rsquo;s Invoicing feature helps you create, manage, and track invoices
        with ease. Whether you are a freelancer, consultant, small business
        owner, or service provider, <BrandLink /> simplifies your billing
        process and helps you maintain organized financial records.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Create professional invoices by adding essential details such as client
        information, invoice number, issue date, due date, product or service
        descriptions, quantities, rates, taxes, discounts, and total amounts.
        Keep your billing information accurate and organized while preparing
        invoices for your clients.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Track invoice statuses to understand which invoices are paid, unpaid,
        partially paid, or overdue. Monitor outstanding balances, review payment
        history, and stay informed about pending payments to maintain better
        control over your cash flow.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> helps you connect invoices with client records, making it
        easier to manage customer billing information and review previous
        transactions. You can also maintain invoice records for future
        reference, financial reporting, and business planning.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you handle a few invoices every month or manage billing for
        multiple clients, <BrandLink /> provides a convenient way to streamline
        your invoicing activities and reduce manual recordkeeping.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Simplify your billing operations, improve payment tracking, and maintain
        better financial visibility with <BrandLink />
        &rsquo;s Invoicing feature. Spend less time managing paperwork and more
        time focusing on your clients and business growth.
      </p>
    </FooterPageLayout>
  );
}
