import { Home } from "lucide-react";
import { BrandLink } from "@/components/ui/BrandLink";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";

export const metadata = {
  title: "Family Sharing | moneylog.com",
  description: "Coordinate household budgeting, shared bills, and family savings with moneylog.",
};

export default function FamilySharingPage() {
  return (
    <FooterPageLayout title="Family Sharing" icon={Home}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />&apos;s Family Sharing feature helps families manage their finances together by
        providing a convenient way to share financial information and coordinate household budgeting.
        Whether you are managing daily expenses, planning family savings, or tracking shared
        financial responsibilities, <BrandLink /> helps keep everyone organized.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Bring your family&apos;s financial planning into one shared space. Coordinate household
        income and expenses, monitor shared bills, and maintain visibility into important financial
        commitments. Family members can work together to understand spending patterns, manage
        budgets, and make informed financial decisions.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Use Family Sharing to plan expenses such as groceries, rent, utilities, education,
        transportation, and family activities. Keep track of shared financial goals, including
        emergency funds, vacations, home purchases, and children&apos;s education.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        By improving financial communication and collaboration, <BrandLink /> helps families stay
        aligned on their budgets and savings priorities. Shared financial visibility can make it
        easier to discuss spending, identify savings opportunities, and prepare for upcoming
        expenses.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> supports a more organized approach to household financial management, helping
        families make better decisions together.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are managing finances with your spouse, partner, or other family members, Family
        Sharing makes it easier to coordinate financial responsibilities and work toward common
        goals.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Build stronger financial habits as a family with <BrandLink />. Share financial
        responsibilities, plan together, and create a clearer picture of your household&apos;s
        financial future.
      </p>
    </FooterPageLayout>
  );
}
