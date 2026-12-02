import { Building2 } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";

export const metadata = {
  title: "Vendors | moneylog.com",
  description: "Organize businesses, suppliers, bills, and vendor payments with moneylog.",
};

export default function VendorsPage() {
  return (
    <FooterPageLayout title="Vendors" icon={Building2}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />&apos;s Vendors feature helps you organize and manage information about the
        businesses, suppliers, and service providers you work with. Keep your vendor records in one
        convenient place and simplify the process of managing business expenses, purchases, and
        payments.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Create vendor profiles with essential details such as vendor name, contact person, email
        address, phone number, billing address, and other relevant information. Having accurate
        vendor records makes it easier to communicate with suppliers and maintain organized
        financial documentation.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Track vendor-related expenses, purchase records, bills, and payment details to maintain a
        clear overview of your business spending. Connect transactions with the appropriate vendor to
        understand where your money is going and review your payment history whenever needed.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> helps you monitor outstanding vendor payments, identify upcoming financial
        obligations, and keep track of completed transactions. This organized approach supports
        better cash flow management and helps reduce the risk of missed payments.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        You can also categorize vendor expenses to understand spending patterns, compare costs, and
        make more informed financial decisions. Whether you work with a few suppliers or manage
        multiple vendors, <BrandLink /> makes vendor information easier to access and maintain.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Simplify supplier management and improve financial organization with <BrandLink />&apos;s
        Vendors feature. Keep your vendor records, expenses, and payment information connected so
        you can manage your business finances with greater clarity and confidence.
      </p>
    </FooterPageLayout>
  );
}
