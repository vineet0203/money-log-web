import { HelpCircle } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Help Center | moneylog.com",
  description: "Assistance, guidance, and answers to questions about moneylog.",
};

export default function HelpCenterPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <HelpCircle className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Help Center
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Welcome to the <BrandLink /> Help Center, your go-to resource for assistance,
              guidance, and answers to questions about our platform and services. We are committed
              to making your experience simple, smooth, and reliable by providing the support you
              need whenever you need it.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Whether you need help getting started, understanding platform features, managing your
              account, exploring subscription plans, troubleshooting technical issues, or accessing
              specific services, our support team is here to assist you.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Our Help Center is designed to provide useful information, clear guidance, and
              solutions to common questions. If you cannot find the answer you are looking for, you
              can reach out to our support team for personalized assistance.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We value your feedback and continuously work to improve our services, documentation,
              and support experience. At <BrandLink />, your satisfaction and success matter to us,
              and we are dedicated to helping you make the most of our platform.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
