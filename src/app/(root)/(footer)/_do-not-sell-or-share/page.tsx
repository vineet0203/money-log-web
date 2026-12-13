import { UserCheck } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Do Not Sell or Share My Information | moneylog.com",
  description: "Your privacy choices and how to submit a data privacy request with moneylog.com.",
};

export default function DoNotSellOrSharePage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <UserCheck className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Do Not Sell or Share My Information
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        {/* Document */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              At <BrandLink />, we respect your privacy and are committed to protecting your
              personal and financial information. We believe you should have control over how your
              information is collected, used, and shared.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> does not sell your personal information for monetary consideration.
              However, certain information may be shared with trusted service providers, technology
              partners, analytics providers, or payment-related services when necessary to operate,
              maintain, improve, and support the <BrandLink /> platform.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Depending on your location and applicable privacy laws, you may have the right to opt
              out of certain types of sharing or processing of your personal information,
              particularly when information is used for targeted advertising or other purposes
              defined under applicable privacy regulations.
            </p>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Your Privacy Choices
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              You may request that <BrandLink />:
            </p>
            <ul className="mb-5 list-disc space-y-2.5 pl-5 text-[15px] leading-7 text-slate-600 marker:text-slate-400 sm:text-base">
              <li>Stop selling your personal information, if applicable.</li>
              <li>Stop sharing your personal information for targeted advertising purposes, where applicable.</li>
              <li>Limit certain uses of your personal information, subject to applicable laws.</li>
              <li>Provide information about how your personal information is collected, used, and shared.</li>
              <li>Update or delete personal information, subject to legal, security, and operational requirements.</li>
            </ul>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              How to Submit a Request
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              If you would like to exercise your privacy rights or submit a request regarding the
              sale or sharing of your personal information, please contact the <BrandLink /> support
              team through our official contact channels. We may need to verify your identity before
              processing your request to protect your account and personal information.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> will review and respond to privacy requests in accordance with
              applicable privacy laws and regulations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
