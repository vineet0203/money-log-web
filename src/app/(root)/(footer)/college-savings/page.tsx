import { GraduationCap } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";

export const metadata = {
  title: "College Savings | moneylog.com",
  description: "Plan and track your savings for future education expenses with moneylog.",
};

export default function CollegeSavingsPage() {
  return (
    <FooterPageLayout title="College Savings" icon={GraduationCap}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />&apos;s College Savings feature helps you plan and manage your savings for
        future education expenses. Whether you are saving for your child&apos;s college education
        or preparing for your own higher studies, <BrandLink /> makes it easier to organize your
        financial goals and work toward them with confidence.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Education can involve significant expenses, including tuition fees, accommodation, books,
        transportation, and other academic costs. By planning ahead, you can estimate future
        education expenses and develop a savings strategy that fits your financial situation.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Set your college savings goal by defining your target amount, expected education timeline,
        and current savings. Track your contributions regularly and monitor your progress toward
        reaching your goal. <BrandLink /> helps you maintain a clear picture of how much you have
        saved and how much more you need to achieve your target.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Review your savings progress, adjust your contribution amounts, and plan for changing
        education costs over time. Keeping your college savings organized can help you make informed
        financial decisions and prepare for important milestones.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are planning for undergraduate studies, postgraduate education, or professional
        courses, <BrandLink /> supports your long-term education savings journey.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Start preparing for tomorrow&apos;s educational opportunities today. With <BrandLink />
        &apos;s College Savings feature, you can organize your savings, plan ahead, and take
        meaningful steps toward making higher education more financially manageable.
      </p>
    </FooterPageLayout>
  );
}
