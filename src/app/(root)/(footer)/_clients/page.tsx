import { Users } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";

export const metadata = {
  title: "Clients | moneylog.com",
  description: "Organize and manage client information, invoices, and payments with moneylog.",
};

export default function ClientsPage() {
  return (
    <FooterPageLayout title="Clients" icon={Users}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />&apos;s Clients feature helps you organize and manage client information in one
        convenient place. Whether you are a freelancer, consultant, small business owner, or service
        provider, keeping client details organized is essential for maintaining professional
        relationships and managing your finances effectively.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Create and maintain client profiles with important information such as client name, contact
        details, email address, phone number, billing address, and other relevant records. Access
        client information whenever you need it, making communication and financial management
        easier.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Keep track of client-related financial activities, including estimates, invoices, payments,
        and outstanding balances. Connect financial records with the appropriate client to maintain
        a clear overview of transactions and payment history.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> helps you monitor client payments, identify pending amounts, and review
        previous transactions without searching through multiple records. This organized approach
        supports better financial tracking and helps you maintain accurate business records.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        You can also use client information to prepare estimates, manage billing details, and
        understand the financial contribution of individual clients to your business.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you manage a few clients or work with a growing customer base, <BrandLink />{" "}
        provides a simple way to keep your client records structured and accessible.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Simplify client management, improve financial organization, and build stronger business
        relationships with <BrandLink />&apos;s Clients feature. Keep your client information and
        financial records connected so you can focus on delivering quality services and growing your
        business.
      </p>
    </FooterPageLayout>
  );
}
