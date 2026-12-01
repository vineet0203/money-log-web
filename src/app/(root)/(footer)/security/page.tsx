import { Lock } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Security | moneylog.com",
  description: "Our security approach and how we protect your account at moneylog.",
};

export default function SecurityPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Lock className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Our Security Approach
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <ul className="mb-5 list-disc space-y-2.5 pl-5 text-[15px] leading-7 text-slate-600 marker:text-slate-400 sm:text-base">
              <li><strong className="font-semibold text-slate-900">Data Protection:</strong> We take steps to protect personal and financial information against unauthorized access, misuse, alteration, or disclosure.</li>
              <li><strong className="font-semibold text-slate-900">Secure Access:</strong> Access to account information and platform features is designed to be restricted to authorized users.</li>
              <li><strong className="font-semibold text-slate-900">Account Protection:</strong> We encourage users to use strong, unique passwords and additional authentication features where available.</li>
              <li><strong className="font-semibold text-slate-900">Secure Data Transmission:</strong> Appropriate security measures are used to help protect information transmitted between users and our platform.</li>
              <li><strong className="font-semibold text-slate-900">Monitoring &amp; Improvements:</strong> We continuously review our platform and security practices to identify opportunities for improvement.</li>
              <li><strong className="font-semibold text-slate-900">Third-Party Services:</strong> When third-party providers are used, their services and data-sharing practices may be subject to their own security and privacy policies.</li>
            </ul>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Protect Your Account
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Users can help maintain account security by:
            </p>
            <ul className="mb-5 list-disc space-y-2.5 pl-5 text-[15px] leading-7 text-slate-600 marker:text-slate-400 sm:text-base">
              <li>Using strong and unique passwords.</li>
              <li>Keeping login credentials confidential.</li>
              <li>Avoiding suspicious links and unexpected messages.</li>
              <li>Logging out when using shared devices.</li>
              <li>Keeping devices and browsers updated.</li>
              <li>Reporting suspicious activity promptly.</li>
            </ul>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Report a Security Concern
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              If you identify a potential security vulnerability, suspicious activity, or an issue
              that may affect the security of <BrandLink />, please contact us at:{" "}
              <a
                href="mailto:support@moneylog.com"
                className="font-medium text-brand-green underline decoration-1 underline-offset-2 transition-colors hover:text-brand-green-dark"
              >
                support@moneylog.com
              </a>
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We are committed to protecting our users, improving our security practices, and
              building a platform that users can trust.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Security is an ongoing commitment, and we continue to work toward a safer and more
              reliable <BrandLink /> experience.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
