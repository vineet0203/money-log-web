"use client";

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useGetProfile } from '@/hooks/queries/user';
import { Loader2, AlertCircle, Lock, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { logoutUser } from '@/lib/axios';
import {
  BILLING_DISABLED,
  getPlanById,
  getRequiredPlanForPath,
  hasPlanAccess,
} from '@/config/plans';

export function ProfileGatekeeper({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || '';
  const { data: profile, isLoading, isError, error, refetch } = useGetProfile();

  // Immediately logout if unauthenticated (401) or user account no longer exists in database (404)
  useEffect(() => {
    if (isError && error) {
      const axiosError = error as { response?: { status?: number } };
      const status = axiosError.response?.status;
      if (status === 401 || status === 404) {
        logoutUser('Profile verification failed: unauthorized or account not found');
      }
    }
  }, [isError, error]);

  // Redirect users (including older accounts) who have not selected a plan yet
  const needsPlanSelection =
    !BILLING_DISABLED &&
    Boolean(profile?.subscription && !profile.subscription.has_selected_plan);
  useEffect(() => {
    if (needsPlanSelection) {
      router.replace('/select-plan');
    }
  }, [needsPlanSelection, router]);

  if (isLoading || needsPlanSelection) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#0F172A]">
        <Loader2 className="w-8 h-8 animate-spin text-[#159A1D]" />
      </div>
    );
  }

  // If an API error occurred (and not 401/404 which automatically logs out)
  if (isError) {
    const axiosError = error as { response?: { data?: { error?: string } }; message?: string };
    const errorMessage =
      axiosError.response?.data?.error ||
      axiosError.message ||
      'Unable to connect to the server. Please check your internet connection and try again.';

    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0F172A] p-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
          <AlertCircle className="w-7 h-7 text-rose-500" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Connection Error</h2>
        <p className="text-sm text-slate-400 max-w-md mb-6">{errorMessage}</p>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={() => refetch()}>
            Retry
          </Button>
          <Button
            variant="outline"
            className="text-white border-slate-700 hover:bg-slate-800"
            onClick={() => logoutUser('User clicked logout from error screen')}
          >
            Log out
          </Button>
        </div>
      </div>
    );
  }

  const requiredPlan = getRequiredPlanForPath(pathname);
  const currentPlanId = profile?.subscription?.plan_id || 'free';
  const hasAccess = hasPlanAccess(
    currentPlanId,
    requiredPlan,
    profile?.subscription?.status,
    profile?.subscription?.current_period_end
  );

  if (requiredPlan && !hasAccess) {
    const targetPlan = getPlanById(requiredPlan);
    const currentPlan = getPlanById(currentPlanId);

    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-5">
            <Lock className="w-7 h-7 text-[#159A1D]" />
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#159A1D] border border-emerald-200 mb-3">
            {targetPlan.name} Feature
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Upgrade to {targetPlan.name}
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            You are currently on the <strong className="text-slate-700">{currentPlan.name}</strong> plan.
            Upgrade to <strong className="text-slate-700">{targetPlan.name}</strong> to unlock this feature.
          </p>

          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left mb-6 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Included in {targetPlan.name}
            </p>
            {targetPlan.features.map((feat) => (
              <div key={feat} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <Check size={14} className="text-[#159A1D] shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant="primary"
              onClick={() => router.push('/billing')}
              className="w-full sm:w-auto"
              rightIcon={<ArrowRight size={15} />}
            >
              Upgrade Plan
            </Button>
            <Button
              variant="secondary"
              onClick={() => router.push('/dashboard')}
              className="w-full sm:w-auto"
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
