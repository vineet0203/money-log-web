import { ShieldCheck } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Privacy Center | moneylog.com",
  description: "Transparency into how moneylog collects, uses, stores, and protects your information.",
};

export default function PrivacyCenterPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <ShieldCheck className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Privacy Center
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              At <BrandLink />, your privacy and the security of your personal information are
              important to us. Our Privacy Center provides transparency into how we collect, use,
              store, and protect your information when you access our website, services, and
              platform.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We are committed to handling your data responsibly and maintaining appropriate
              safeguards to protect your personal and financial information from unauthorized
              access, misuse, or disclosure. We collect only the information necessary to provide
              our services, improve user experience, maintain security, and meet applicable legal
              and regulatory requirements.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              You have the right to understand how your information is used and to manage your
              privacy preferences. If you have questions about our privacy practices, wish to
              request access to your information, or need assistance with a privacy-related concern,
              please contact our team.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> is dedicated to building trust through transparency, responsible data
              practices, and a secure digital experience for every user.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
