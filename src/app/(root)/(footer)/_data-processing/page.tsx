import { Database } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Data Processing | moneylog.com",
  description: "How moneylog processes financial information responsibly and securely.",
};

export default function DataProcessingPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Database className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Data Processing
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        {/* Document */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> processes financial information to help users manage their income,
              expenses, transactions, bills, subscriptions, budgets, and payment activities
              efficiently. Our data processing practices are designed to support reliable financial
              tracking, accurate reporting, secure account management, and a smooth user experience.
            </p>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Information We Process
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              When users enter information into <BrandLink />, such as transaction details, bill
              payments, account records, vendor information, receipts, or financial preferences,
              the platform processes that data to provide relevant services and features. This may
              include organizing transactions into categories, calculating spending totals,
              generating financial summaries, tracking payment schedules, monitoring budget limits,
              and displaying upcoming bills or recurring expenses.
            </p>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Connected Services &amp; Purpose
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> may also process information required to operate connected services,
              including authorized financial integrations, payment methods, biller connections, and
              transaction status updates. Data is processed only to support the functionality
              requested by users, improve platform performance, maintain accurate records, and
              provide notifications or insights where applicable.
            </p>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Safeguards &amp; Access Controls
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We use appropriate technical and organizational safeguards to protect information
              during processing, including access controls, secure communication methods, and
              measures designed to prevent unauthorized access, misuse, alteration, or disclosure.
              Access to financial information is restricted according to applicable permissions and
              operational requirements.
            </p>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Transparency &amp; Commitment
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> aims to maintain transparency regarding how information is handled and
              encourages users to review applicable privacy policies, permissions, and account
              settings. Our commitment is to process financial data responsibly, securely, and in
              accordance with applicable laws and regulations while helping individuals, families,
              and businesses make informed financial decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
