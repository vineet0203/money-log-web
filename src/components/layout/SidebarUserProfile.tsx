"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useGetProfile } from '@/hooks/queries/user';
import { useLogout } from '@/hooks/queries/auth';
import { Loader2, LogOut, User, ChevronUp, ChevronDown, Settings, Bell, Crown, RefreshCw, Sparkles, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { Modal } from '@/components/ui/Modal';
import { useQueryClient } from '@tanstack/react-query';
import { logoutUser } from '@/lib/axios';
import { BILLING_DISABLED, getPlanById } from '@/config/plans';

interface SidebarUserProfileProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
}

export function SidebarUserProfile({ isCollapsed, isMobileOpen }: SidebarUserProfileProps) {
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useGetProfile();
  const logoutMutation = useLogout();
  
  const [isOpen, setIsOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        queryClient.clear();
        setIsLogoutModalOpen(false);
        logoutUser('User initiated logout');
      }
    });
  };

  const isCollapsedDesktop = isCollapsed && !isMobileOpen;
  const sub = profile?.subscription;
  const currentPlan = getPlanById(sub?.plan_id);
  const needsRecharge =
    currentPlan.id !== 'free' &&
    (['past_due', 'canceled', 'expired'].includes(sub?.status || '') ||
      Boolean(sub?.cancel_at_period_end));
  const daysLeft = (() => {
    if (!sub?.current_period_end || currentPlan.id === 'free') return null;
    const end = new Date(sub.current_period_end);
    if (isNaN(end.getTime())) return null;
    return Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  })();
  const isDueSoon = daysLeft !== null && daysLeft <= 15;
  const showUpgradeCta = needsRecharge || currentPlan.id !== 'family-business';

  return (
    <div 
      className={`${isCollapsedDesktop ? 'md:px-2 md:py-3 p-4' : 'p-4'} border-t border-slate-800/50 flex-shrink-0 relative`} 
      ref={menuRef}
    >
      {isOpen && (
        <div 
          className={`absolute ${isCollapsedDesktop ? 'left-16 w-64' : 'left-4 right-4'} bottom-[100%] mb-2 bg-[#1E293B] border border-slate-700/50 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-bottom-2`}
        >
          <div className="p-4 border-b border-slate-700/50 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#159A1D] flex items-center justify-center text-white font-bold tracking-wide flex-shrink-0 shadow-inner overflow-hidden">
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : profile?.profile_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.profile_image_url} alt={profile.name || 'User'} className="w-full h-full object-cover" />
              ) : (
                getInitials(profile?.name)
              )}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold text-white truncate">
                {isLoading ? 'Loading...' : (profile?.name || 'User')}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {profile?.email || profile?.phone_number || 'No email provided'}
              </p>
              <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#159A1D]/20 text-emerald-300">
                <Crown size={10} />
                {currentPlan.name} Plan
              </span>
            </div>
          </div>
          <div className="p-2 space-y-1">
            <Link 
              href="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700/50 rounded-lg transition-colors"
            >
              <User size={16} />
              Profile
            </Link>
            {!BILLING_DISABLED && (
              <Link 
                href="/billing"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700/50 rounded-lg transition-colors"
              >
                <CreditCard size={16} />
                Billing
              </Link>
            )}
            {!BILLING_DISABLED && showUpgradeCta && (
              <Link
                href="/select-plan"
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
                  needsRecharge
                    ? 'text-amber-300 hover:bg-amber-500/15'
                    : 'text-emerald-300 hover:bg-[#159A1D]/15'
                }`}
              >
                <span className="flex items-center gap-3">
                  {needsRecharge ? <RefreshCw size={16} /> : <Sparkles size={16} />}
                  {needsRecharge ? 'Recharge Plan' : 'Upgrade Plan'}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/10">
                  {needsRecharge ? 'Renew' : currentPlan.id === 'personal-pro' ? 'Plus' : 'Pro'}
                </span>
              </Link>
            )}
            <Link 
              href="/notifications"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700/50 rounded-lg transition-colors"
            >
              <Bell size={16} />
              Notifications
            </Link>
            <Link 
              href="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700/50 rounded-lg transition-colors"
            >
              <Settings size={16} />
              Settings
            </Link>
            <button 
              onClick={() => {
                setIsOpen(false);
                setIsLogoutModalOpen(true);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      )}

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center bg-slate-800/50 border border-slate-700/30 transition-all hover:bg-slate-700/50 ${
          isCollapsedDesktop
            ? 'w-11 h-11 p-1 justify-center mx-auto rounded-xl' 
            : 'w-full gap-3 p-2 rounded-xl'
        }`}
        title={isCollapsedDesktop ? (profile?.name || 'User Profile') : undefined}
      >
        <div className="w-9 h-9 rounded-full bg-[#159A1D] flex items-center justify-center text-white font-bold text-sm tracking-wide flex-shrink-0 shadow-md overflow-hidden">
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : profile?.profile_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.profile_image_url} alt={profile.name || 'User'} className="w-full h-full object-cover" />
          ) : (
            getInitials(profile?.name)
          )}
        </div>
        {!isCollapsedDesktop && (
          <>
            <div className="flex-1 overflow-hidden text-left">
              <p className="text-sm font-semibold text-slate-200 truncate">
                {isLoading ? 'Loading...' : (profile?.name || 'User')}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {profile?.email || 'No email provided'}
              </p>
              <p className="text-[10px] font-semibold text-emerald-400 truncate mt-0.5 flex items-center gap-1">
                <Crown size={10} className="shrink-0" />
                <span>{currentPlan.name}</span>
                {needsRecharge ? (
                  <span className="text-amber-400">• Needs Renewal</span>
                ) : isDueSoon && daysLeft !== null ? (
                  <span className="text-amber-400">
                    • {daysLeft <= 0 ? 'Due today' : `Renews in ${daysLeft}d`}
                  </span>
                ) : null}
              </p>
            </div>
            <div className="text-slate-500">
              {isOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            </div>
          </>
        )}
      </button>

      <Modal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onSubmit={handleLogout}
        title="Log Out"
        description="Are you sure you want to log out of moneylog? You will need to verify your phone number to sign back in."
        submitText="Yes, Log Out"
        cancelText="Cancel"
        isSubmitDisabled={logoutMutation.isPending}
      >
        <p className="text-slate-600">
          This will securely end your current session across this browser.
        </p>
      </Modal>
    </div>
  );
}
