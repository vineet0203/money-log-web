import { Building2 } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "About moneylog | moneylog.com",
  description: "Learn about moneylog — a smart financial management platform for individuals, families, and small businesses.",
};

export default function AboutPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Building2 className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              About moneylog
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        {/* Document */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> is a smart financial management platform designed to help individuals,
              families, and small businesses manage their money more efficiently. Our goal is to
              simplify everyday financial activities by bringing transactions, bills, budgets,
              subscriptions, payments, and financial insights together in one convenient place.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Managing finances can often feel complicated, especially when expenses, recurring
              payments, bills, and multiple accounts are spread across different platforms.{" "}
              <BrandLink /> helps users organize their financial information, monitor spending,
              track payment obligations, and make better-informed financial decisions.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              With <BrandLink />, users can record and categorize transactions, manage monthly
              budgets, track upcoming bills, monitor subscriptions, organize savings goals, and
              review financial reports. The platform provides a clear overview of income, expenses,
              balances, and financial activity, helping users understand where their money goes
              and plan for upcoming financial commitments.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> is designed with simplicity, accessibility, and convenience in mind.
              Whether you are managing personal expenses, household finances, or small-business
              transactions, our platform aims to provide practical tools that make financial
              management easier and more organized.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We believe that better financial visibility leads to better financial habits. By
              providing useful tracking tools, organized information, and meaningful insights,{" "}
              <BrandLink /> helps users take greater control of their financial journey.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
