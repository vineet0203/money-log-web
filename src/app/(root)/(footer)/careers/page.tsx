import { Briefcase } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";

export const metadata = {
  title: "Careers | moneylog.com",
  description: "Explore career opportunities and join the team at moneylog.",
};

export default function CareersPage() {
  return (
    <div className="w-full bg-[#f8fafc] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:mb-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Briefcase className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              Careers at moneylog
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">Last updated: December 1, 2026</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:p-12">
          <div className="text-left [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              At <BrandLink />, we believe innovation starts with passionate people, creative
              thinking, and a shared vision of making financial management simpler and more
              accessible. We are building technology that helps individuals, families, and
              businesses better understand, organize, and manage their finances.
            </p>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We are always interested in connecting with talented, motivated, and creative
              individuals who want to contribute to meaningful technology solutions. Our team values
              collaboration, continuous learning, problem-solving, ownership, and a commitment to
              delivering quality products and experiences.
            </p>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Why Work with <BrandLink />?
            </h2>
            <ul className="mb-5 list-disc space-y-2.5 pl-5 text-[15px] leading-7 text-slate-600 marker:text-slate-400 sm:text-base">
              <li><strong className="font-semibold text-slate-900">Innovation:</strong> Work on modern financial technology solutions and meaningful product features.</li>
              <li><strong className="font-semibold text-slate-900">Growth &amp; Learning:</strong> Develop your skills, explore new technologies, and grow professionally.</li>
              <li><strong className="font-semibold text-slate-900">Collaboration:</strong> Work with a team that values ideas, communication, and teamwork.</li>
              <li><strong className="font-semibold text-slate-900">Impact:</strong> Contribute to products that help users improve their financial organization and awareness.</li>
              <li><strong className="font-semibold text-slate-900">Ownership:</strong> Take responsibility, share ideas, and make a meaningful contribution to product development.</li>
            </ul>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Career Opportunities
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              We may have opportunities across various areas, including:
            </p>
            <ul className="mb-5 list-disc space-y-2.5 pl-5 text-[15px] leading-7 text-slate-600 marker:text-slate-400 sm:text-base">
              <li>Software Development &amp; Engineering</li>
              <li>Web and Mobile Application Development</li>
              <li>UI/UX Design</li>
              <li>Product Management</li>
              <li>Quality Assurance &amp; Testing</li>
              <li>Digital Marketing &amp; SEO</li>
              <li>Customer Support</li>
              <li>Business Development</li>
            </ul>

            <h2 className="mt-10 mb-4 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-blue-950 sm:text-[1.375rem]">
              Join Our Team
            </h2>
            <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              If you are passionate about technology, innovation, and creating user-focused
              solutions, we would love to hear from you. Even if there isn&apos;t a suitable
              opening listed currently, you can share your profile with us for future
              opportunities.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
