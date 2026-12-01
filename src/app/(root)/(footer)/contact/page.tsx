import { Mail } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Contact | moneylog.com",
  description: "Contact the moneylog support team for assistance, feedback, or inquiries.",
};

export default function ContactPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Mail className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Contact moneylog
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We&apos;re here to help you with questions, feedback, technical assistance, or
              information about <BrandLink /> and its services. Whether you need help using the
              platform, have questions about your account, want to share suggestions, or are
              interested in working with us, our team is happy to assist.
            </p>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Get in Touch
            </h2>
            <ul className="mb-5 list-disc space-y-2.5 pl-5 text-[15px] leading-7 text-slate-600 marker:text-slate-400 sm:text-base">
              <li>
                <strong className="font-semibold text-slate-900">Customer Support:</strong> For
                assistance with your account, transactions, bills, payments, or technical issues:{" "}
                <a
                  href="mailto:support@moneylog.com"
                  className="font-medium text-brand-green underline decoration-1 underline-offset-2 transition-colors hover:text-brand-green-dark"
                >
                  support@moneylog.com
                </a>
              </li>
              <li>
                <strong className="font-semibold text-slate-900">General Inquiries:</strong> For
                business inquiries, partnerships, product information, or general questions:{" "}
                <a
                  href="mailto:support@moneylog.com"
                  className="font-medium text-brand-green underline decoration-1 underline-offset-2 transition-colors hover:text-brand-green-dark"
                >
                  support@moneylog.com
                </a>
              </li>
            </ul>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              How We Can Help
            </h2>
            <ul className="mb-5 list-disc space-y-2.5 pl-5 text-[15px] leading-7 text-slate-600 marker:text-slate-400 sm:text-base">
              <li>Account and login assistance</li>
              <li>Transaction and bill management support</li>
              <li>Payment and subscription inquiries</li>
              <li>Technical issues and troubleshooting</li>
              <li>Feedback and feature suggestions</li>
              <li>Business partnerships and collaboration</li>
              <li>General product information</li>
            </ul>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Contact Us
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Please include a clear description of your inquiry when contacting us so that our team
              can assist you more efficiently. For account-related issues, avoid sharing passwords,
              PINs, full card numbers, or other sensitive financial information through email.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We value your feedback and are committed to providing a helpful and responsive support
              experience.
            </p>
            <p className="mb-4 text-[15px] font-semibold leading-7 text-slate-800 sm:text-base">
              <BrandLink /> — Simplify your finances. Track your money. Plan with confidence.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
