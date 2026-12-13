import { LifeBuoy } from "lucide-react";
import { SupportContactForm } from "@/components/landing/SupportContactForm";

export const metadata = {
  title: "Support | moneylog.com",
  description: "Get help and contact the moneylog support team for web and mobile app assistance.",
};

export default function SupportPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-4xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-2 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#159A1D] shadow-sm">
              <LifeBuoy className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              moneylog Support
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Need help with your account, mobile app, bills, or POS? Submit a support request below.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-10">
          <div id="support-form" className="scroll-mt-28">
            <SupportContactForm />
          </div>
          <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
            Our team typically responds within 1 business day. Direct email:{" "}
            <a
              href="mailto:support@moneylog.com"
              className="font-medium text-brand-green underline decoration-1 underline-offset-2 hover:text-brand-green-dark"
            >
              support@moneylog.com
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
