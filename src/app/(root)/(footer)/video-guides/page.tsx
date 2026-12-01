import { PlayCircle } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Video Guides | moneylog.com",
  description: "Tutorials, walkthroughs, and demonstrations for using moneylog.",
};

export default function VideoGuidesPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <PlayCircle className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Video Guide
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Welcome to the <BrandLink /> Video Guides section, where you can explore helpful
              tutorials, step-by-step walkthroughs, and demonstrations designed to make using our
              platform easier. Our video resources help users understand platform features, navigate
              tools, manage accounts, and get the most out of the services available.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Whether you are setting up your account for the first time, exploring subscription
              plans, learning how to use specific features, or managing your account settings, our
              video guides provide simple and practical instructions to support you at every step.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We aim to make learning convenient through clear explanations and easy-to-follow
              demonstrations. You can watch the guides at your own pace and revisit them whenever
              you need assistance.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Our Video Guides are designed to save time, simplify processes, and help you
              confidently use <BrandLink />. We continuously work to expand our learning resources
              based on user feedback and frequently asked questions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
