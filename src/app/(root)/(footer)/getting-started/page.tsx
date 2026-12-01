import { Rocket } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Getting Started | moneylog.com",
  description: "Get started with moneylog in a few simple steps.",
};

export default function GettingStartedPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Rocket className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Getting Started
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Getting started with <BrandLink /> is simple. Our platform is designed to help users
              access services, manage their accounts, and explore available features through a
              smooth and user-friendly experience.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              To begin, visit the <BrandLink /> website and create your account by providing the
              required information. Once registered, you can log in securely, explore the platform,
              review available features, and select the services or subscription plan that best
              meets your needs.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Our platform provides easy navigation, account management options, and helpful
              resources to guide you throughout your journey. You can update your profile, manage
              your subscription, explore new features, and access support whenever required.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Whether you are a new user or an existing customer exploring additional services,{" "}
              <BrandLink /> makes it easier to get started and stay connected. If you need
              assistance during registration, setup, or account management, our support team is
              always available to help you.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
