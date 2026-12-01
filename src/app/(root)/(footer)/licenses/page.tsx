import { Award } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Licenses | moneylog.com",
  description: "Licenses, permissions, and third-party authorizations for moneylog.com.",
};

export default function LicensesPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Award className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Licenses
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        {/* Document */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> is committed to providing a transparent and responsible financial
              management platform. This Licenses section provides information regarding the
              licenses, permissions, third-party services, technologies, and applicable
              authorizations associated with the operation and use of the <BrandLink /> platform.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> offers tools to help individuals, families, and small businesses organize
              financial information, track transactions, manage budgets, monitor bills and
              subscriptions, maintain payment records, and review financial activity. Certain
              platform features may rely on third-party software, technology providers, financial
              institutions, payment processors, APIs, or integration partners.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Where applicable, <BrandLink /> may use licensed software, open-source technologies,
              commercial services, and third-party tools in accordance with their respective
              license agreements, usage terms, and applicable requirements. We respect the
              intellectual property rights of software developers, service providers, technology
              partners, and other rights holders.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Financial services, payment processing, banking connections, bill payment
              integrations, and other regulated activities may be provided through authorized
              third-party providers, depending on availability, user location, and the specific
              service being used. Any required licenses, registrations, or authorizations for such
              services may belong to the relevant financial institution, payment processor, or
              service provider.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Users are responsible for complying with applicable terms and conditions when using{" "}
              <BrandLink /> and any connected third-party services. <BrandLink /> aims to maintain
              transparency regarding the technologies and services used to deliver its platform and
              will update relevant licensing information as necessary.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              For questions regarding licensing, third-party services, intellectual property, or
              permissions associated with <BrandLink />, users may contact our support team through
              the official website.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
