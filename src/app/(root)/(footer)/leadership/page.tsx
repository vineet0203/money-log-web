import { Users } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Leadership | moneylog.com",
  description: "Leadership principles and vision at moneylog.",
};

export default function LeadershipPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Users className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Leadership at moneylog
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              At <BrandLink />, our leadership is driven by a vision to make financial management
              simpler, smarter, and more accessible for everyone. We believe that technology should
              empower people to make better financial decisions, gain greater control over their
              money, and build healthier financial habits.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Our leadership team focuses on innovation, customer experience, product quality,
              operational excellence, and long-term growth. By combining strategic thinking with
              practical technology solutions, we aim to develop tools that address the real
              financial management challenges faced by individuals, families, and small businesses.
            </p>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Our Leadership Principles
            </h2>
            <ul className="mb-5 list-disc space-y-2.5 pl-5 text-[15px] leading-7 text-slate-600 marker:text-slate-400 sm:text-base">
              <li><strong className="font-semibold text-slate-900">Vision &amp; Innovation:</strong> Continuously explore new ideas and technologies to improve financial management.</li>
              <li><strong className="font-semibold text-slate-900">Customer-Centric Approach:</strong> Build products and experiences around the needs of our users.</li>
              <li><strong className="font-semibold text-slate-900">Integrity &amp; Transparency:</strong> Promote trust, responsible practices, and clear communication.</li>
              <li><strong className="font-semibold text-slate-900">Collaboration:</strong> Encourage teamwork, knowledge sharing, and diverse perspectives.</li>
              <li><strong className="font-semibold text-slate-900">Continuous Improvement:</strong> Learn, adapt, and improve our platform, processes, and services.</li>
              <li><strong className="font-semibold text-slate-900">Responsible Growth:</strong> Build sustainable products and business practices with a focus on long-term value.</li>
            </ul>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Building the Future of Money Management
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Our leadership believes that financial clarity can help people make more confident
              decisions. We are committed to developing <BrandLink /> into a reliable, user-friendly
              platform that brings essential financial tools together in one place.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Through innovation, collaboration, and a shared commitment to our users, we strive to
              create a future where managing money is more organized, convenient, and
              understandable.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              Our vision is simple: empower people with the tools and insights they need to take
              control of their financial journey.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
