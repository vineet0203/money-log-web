import { CheckCircle2 } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Compliance | moneylog.com",
  description: "Compliance practices and standards at moneylog.com.",
};

export default function CompliancePage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <CheckCircle2 className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Compliance
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        {/* Document */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> is committed to operating responsibly and maintaining transparency in its
              financial management services. We strive to follow applicable laws, regulations,
              industry standards, and privacy requirements relevant to our platform, users, and
              services. Our compliance practices are designed to support secure financial data
              management, responsible technology operations, and user trust.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> provides tools to help individuals, families, and small businesses manage
              transactions, expenses, budgets, bills, subscriptions, financial records, and
              payment-related activities. We aim to ensure that our services are designed and
              operated with appropriate safeguards, transparency, and responsible data-handling
              practices.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Depending on the features used, <BrandLink /> may work with authorized third-party
              service providers, financial institutions, payment processors, integration partners,
              and technology providers. Where integrations or payment services are involved,
              applicable requirements may include identity verification, authorization, privacy
              protection, transaction monitoring, data security, and service-specific compliance
              obligations.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We take reasonable measures to maintain accurate records, protect user information,
              restrict unauthorized access, and support the responsible use of our platform. Users
              are expected to provide accurate information, use <BrandLink /> lawfully, maintain the
              security of their accounts, and comply with applicable laws when using our services.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> continuously reviews its policies, procedures, and operational practices
              as its services evolve. Our objective is to build a transparent, secure, and reliable
              financial management platform that supports responsible financial organization while
              maintaining user confidence and protecting information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
