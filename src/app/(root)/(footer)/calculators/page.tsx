import { Calculator } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Calculators | moneylog.com",
  description: "Simple, accurate financial calculation tools from moneylog.",
};

export default function CalculatorsPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Calculator className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Calculators
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> Calculators are designed to help individuals, professionals, and
              businesses make informed financial decisions through simple, accurate, and easy-to-use
              calculation tools. Our calculators help simplify complex financial calculations and
              provide useful insights for everyday financial planning.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Whether you want to estimate monthly expenses, calculate savings, plan a budget,
              evaluate loan payments, understand interest rates, or manage financial goals, our
              calculators provide a convenient way to explore different financial scenarios.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              With user-friendly inputs and clear results, <BrandLink /> Calculators help you save
              time, understand your numbers, and plan your finances more effectively. You can
              adjust values, compare scenarios, and make better-informed decisions based on your
              financial needs.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Our goal is to make financial planning more accessible, practical, and understandable
              for everyone. Explore <BrandLink /> Calculators and take the next step toward smarter
              financial management, better planning, and greater financial confidence.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
