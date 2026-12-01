import { Info } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Disclosures | moneylog.com",
  description: "Important service and financial disclosures for moneylog.com.",
};

export default function DisclosuresPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Info className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Disclosures
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        {/* Document */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> is a financial management platform designed to help individuals,
              families, and small businesses organize and monitor their financial activities. The
              information and tools available through <BrandLink /> are intended for financial
              tracking, budgeting, recordkeeping, planning, and informational purposes.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> does not provide professional financial, investment, tax, legal,
              accounting, or credit advice unless expressly stated otherwise through an authorized
              service. Information, reports, charts, insights, calculations, reminders, and
              recommendations displayed within the platform are provided to help users understand
              and manage their finances and should not be considered a substitute for advice from
              qualified professionals.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Users are responsible for reviewing their financial information, verifying
              transaction details, confirming bill amounts and due dates, and ensuring that payments
              are made correctly and on time. <BrandLink /> may rely on information entered by users
              or received from connected third-party services, which may occasionally be
              incomplete, delayed, inaccurate, or unavailable.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Certain features, including bank connections, bill retrieval, payment scheduling,
              payment processing, and transaction status updates, may depend on third-party
              providers, financial institutions, payment networks, or service availability.{" "}
              <BrandLink /> does not guarantee that every biller, payment method, transaction, or
              financial integration will be supported or available at all times.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Payment processing times, fees, transaction limits, and settlement dates may vary
              depending on the payment method and provider. A payment marked as initiated or
              processing does not necessarily mean that the funds have been received by the biller.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              By using <BrandLink />, users acknowledge these limitations and agree to review
              applicable terms, privacy policies, service disclosures, and third-party requirements.{" "}
              <BrandLink /> aims to provide transparent information to help users make informed
              decisions and manage their financial activities responsibly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
