import { FileSpreadsheet } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Budget Templates | moneylog.com",
  description: "Structured budget templates to organize finances and plan spending with moneylog.",
};

export default function BudgetTemplatesPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <FileSpreadsheet className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Budget Templates
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> Budget Templates are designed to help individuals, families, and
              businesses organize their finances, track expenses, and plan their budgets more
              effectively. Our templates provide a structured and easy-to-use approach to managing
              income, expenses, savings, and financial goals.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Whether you are planning a monthly household budget, managing business expenses,
              tracking project costs, or preparing for future financial goals, our budget templates
              can help simplify the process. With organized categories and clear financial
              summaries, users can better understand their spending habits, identify opportunities
              to save, and make informed financial decisions.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Our templates are designed to be practical, flexible, and easy to customize according
              to your financial needs. They help bring clarity, consistency, and control to everyday
              financial planning.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Explore <BrandLink /> Budget Templates and take a more organized approach to
              budgeting, financial tracking, and achieving your financial goals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
