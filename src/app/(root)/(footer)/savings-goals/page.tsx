import { PiggyBank } from "lucide-react";
import { FooterPageLayout } from "@/components/landing/FooterPageLayout";
import { BrandLink } from "@/components/ui/BrandLink";

export default function SavingsGoalsPage() {
  return (
    <FooterPageLayout title="Savings Goals" icon={PiggyBank}>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink />
        &rsquo;s Savings Goals feature helps you plan, track, and achieve your
        financial goals with greater confidence. Whether you are saving for an
        emergency fund, a new home, a vacation, education, a vehicle, or a major
        purchase, <BrandLink /> makes it easier to turn your financial plans
        into achievable milestones.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Create personalized savings goals by setting a target amount, choosing a
        goal name, and defining your desired completion date. Record your
        savings contributions regularly and monitor how much progress you have
        made toward reaching your target.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Track your savings progress through organized summaries that show your
        current savings, remaining balance, and overall goal completion. Review
        your contributions over time and adjust your savings plan whenever your
        financial priorities or circumstances change.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        <BrandLink /> helps you stay focused on your financial commitments by
        keeping your savings goals visible and organized. You can prioritize
        multiple goals, plan regular contributions, and understand how much you
        need to save to reach your targets within your preferred timeline.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Whether you are building an emergency fund, planning for a family
        expense, or preparing for a long-term financial milestone, having clearly
        defined savings goals can help you develop better money management
        habits.
      </p>
      <p className="mb-4 text-[15px] leading-7 text-slate-600 sm:text-base">
        Start planning for the things that matter most with <BrandLink />
        &rsquo;s Savings Goals feature. Track your progress, stay motivated, and
        take meaningful steps toward building a stronger financial future.
      </p>
    </FooterPageLayout>
  );
}
