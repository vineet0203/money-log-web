import { Accessibility } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Accessibility | moneylog.com",
  description: "Our commitment to making moneylog accessible and inclusive for everyone.",
};

export default function AccessibilityPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Accessibility className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Accessibility
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              At <BrandLink />, we believe our website and digital services should be accessible,
              inclusive, and easy to use for everyone. We are committed to creating a user-friendly
              experience that enables individuals of all abilities to access information, navigate
              our platform, and interact with our services effectively.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We strive to improve accessibility by focusing on clear content, intuitive navigation,
              readable text, responsive layouts, and compatibility with commonly used browsers and
              assistive technologies. Our goal is to make the <BrandLink /> experience convenient
              and inclusive across desktops, tablets, and mobile devices.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We continuously work to enhance our website&apos;s usability and accessibility as
              technology and user needs evolve. If you encounter any accessibility barriers,
              experience difficulty using any part of our website, or have suggestions for
              improvement, we encourage you to contact us.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Your feedback helps us make <BrandLink /> more accessible, inclusive, and welcoming
              for everyone.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
