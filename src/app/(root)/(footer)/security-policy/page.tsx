import { Shield } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Security Policy | moneylog.com",
  description: "Security Policy for moneylog.com.",
};

export default function SecurityPolicyPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Shield className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Security Policy
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        {/* Document */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              At <BrandLink />, protecting user information and financial data is a top priority. We
              are committed to maintaining a secure, reliable, and trustworthy platform for
              individuals, families, and small businesses to manage their financial activities. Our
              security practices are designed to protect sensitive information, prevent
              unauthorized access, and maintain the confidentiality and integrity of user data.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> uses appropriate technical and organizational security measures to
              safeguard information submitted through the platform. These measures may include
              secure data transmission, access controls, authentication mechanisms, encryption where
              applicable, and monitoring designed to identify suspicious activity or potential
              security risks.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We encourage users to maintain strong passwords, protect their login credentials,
              enable additional authentication features when available, and avoid accessing their
              accounts through unsecured networks or shared devices. Users should never share
              passwords, verification codes, or sensitive financial information with unauthorized
              individuals.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Access to user information is restricted based on permissions and legitimate
              operational requirements. <BrandLink /> aims to minimize unnecessary access to
              sensitive information and maintain responsible data-handling practices throughout the
              platform.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              If users identify suspicious activity, unauthorized access, unusual transactions, or
              potential security vulnerabilities, they should contact the <BrandLink /> support team
              promptly so the issue can be investigated and appropriate action can be taken.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              <BrandLink /> continuously reviews and improves its security practices as the
              platform evolves. Our goal is to provide users with confidence that their financial
              information is handled responsibly while delivering a secure and dependable
              money-management experience.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
