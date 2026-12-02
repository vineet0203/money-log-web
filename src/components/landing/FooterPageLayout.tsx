import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface FooterPageLayoutProps {
  title: string;
  icon: LucideIcon;
  lastUpdated?: string;
  children: ReactNode;
}

export function FooterPageLayout({
  title,
  icon: Icon,
  lastUpdated = "December 2, 2026",
  children,
}: FooterPageLayoutProps) {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Icon className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              {title}
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: {lastUpdated}</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
