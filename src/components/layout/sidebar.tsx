"use client";

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard,
  ShoppingCart, 
  CircleDollarSign, 
  Repeat,
  Receipt,
  Building2,
  ScanLine,
  ChevronDown,
  ChevronRight,
  Menu,
  ChevronLeft,
  Bell,
} from 'lucide-react';
import { SidebarUserProfile } from './SidebarUserProfile';
import { useGetProfile } from '@/hooks/queries/user';
import { hasPlanAccess, PlanId } from '@/config/plans';

type MenuItem = {
  title: string;
  icon: React.ElementType;
  href?: string;
  requiredPlan?: PlanId;
  items?: { title: string; href: string }[];
};

const menuItems: MenuItem[] = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    title: "AI Receipt Manager",
    icon: ScanLine,
    href: "/receipts",
  },
  {
    title: "Transactions Management",
    icon: CircleDollarSign,
    items: [
      { title: "Income & Expenses", href: "/transactions" },
      { title: "Categories", href: "/settings/categories" },
    ]
  },
  {
    title: "Subscriptions Management",
    icon: Repeat,
    requiredPlan: 'personal-pro',
    items: [
      { title: "Subscriptions", href: "/subscriptions" },
      { title: "Renewal Reminders", href: "/subscriptions/reminders" },
    ]
  },
  {
    title: "Bills & Payments",
    icon: Receipt,
    href: "/bills",
    requiredPlan: 'personal-pro',
  },
  {
    title: "Biller & Vendor Manager",
    icon: Building2,
    href: "/bills/vendors",
    requiredPlan: 'personal-pro',
  },
  {
    title: "Point of Sale",
    icon: ShoppingCart,
    requiredPlan: 'family-business',
    items: [
      { title: "Setup your POS System", href: "/pos/settings" },
      { title: "Products & Categories", href: "/pos/products" },
      { title: "Sales & Returns", href: "/pos/sales" },
      { title: "Suppliers & Purchases", href: "/pos/suppliers" },
      { title: "POS Reports", href: "/pos/reports" }
    ]
  },
];

const isItemOrChildActive = (item: MenuItem, path: string): boolean => {
  if (item.href) {
    return path === item.href || path.startsWith(`${item.href}/`);
  }
  if (item.items) {
    return item.items.some(sub => path === sub.href || path.startsWith(`${sub.href}/`)) ||
      (item.title === "Point of Sale" && path.startsWith("/pos"));
  }
  return false;
};

const getInitialOpenMenus = (pathname: string = '', currentOpen?: Record<string, boolean>): Record<string, boolean> => {
  const state: Record<string, boolean> = {};
  menuItems.forEach(item => {
    if (item.items) {
      if (currentOpen && item.title in currentOpen) {
        state[item.title] = isItemOrChildActive(item, pathname) ? true : currentOpen[item.title];
      } else {
        // By default expanded
        state[item.title] = true;
      }
    }
  });
  return state;
};

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { data: profile } = useGetProfile();
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() => getInitialOpenMenus(pathname));

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpenMenus(prev => getInitialOpenMenus(pathname, prev));
  }

  const toggleMenu = (title: string) => {
    if (isCollapsed) setIsCollapsed(false);
    setOpenMenus(prev => ({
      ...prev,
      [title]: !(prev[title] ?? true)
    }));
  };

  const allHrefs = useMemo(() => {
    return menuItems.flatMap(item => 
      item.items ? item.items.map(sub => sub.href) : [item.href]
    ).filter(Boolean) as string[];
  }, []);

  const longestMatch = allHrefs
    .filter(href => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];

  const isPathActive = (href?: string) => {
    return !!href && href === longestMatch;
  };

  return (
    <>
      {/* Mobile Top Header (Visible only on mobile) */}
      <div className="md:hidden flex items-center justify-between p-4 px-6 bg-[#0F172A] text-white flex-shrink-0 z-30">
        <div className="flex items-center">
          <Image src="/logo/logo_with_tag.png" alt="moneylog" width={160} height={40} loading="eager" priority className="h-9 w-auto object-contain" />
        </div>
        <div className="flex items-center gap-3">
          {/* Mobile Notification Button */}
          <Link href="/notifications" className="p-2 bg-slate-800/50 rounded-xl border border-slate-700/50 text-slate-300 hover:text-white transition-colors relative block">
            <Bell size={20} />
            {/* Notification Dot */}
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#159A1D] rounded-full border-2 border-[#0F172A]" />
          </Link>
          
          <button onClick={() => setIsMobileOpen(true)} className="p-2 text-slate-300 hover:text-white transition-colors bg-slate-800/50 rounded-lg border border-slate-700/50">
            <Menu size={24} />
          </button>
        </div>
      </div>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm transition-opacity" 
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div 
        className={`fixed md:relative top-0 left-0 h-screen bg-[#0F172A] text-slate-300 transition-all duration-300 z-50 shadow-xl flex flex-col ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${isCollapsed ? 'md:w-16 w-64' : 'w-64'}`}
      >
        {/* Header / Logo */}
        <div className="h-20 flex items-center justify-between px-4 border-b border-slate-800/50 flex-shrink-0">
          <div className={`flex items-center overflow-hidden ${isCollapsed ? 'md:justify-center md:w-full' : ''}`}>
            {isCollapsed && !isMobileOpen ? (
              <Image 
                src="/logo/logo.png" 
                alt="moneylog Logo" 
                width={32} 
                height={32} 
                className="object-contain flex-shrink-0"
              />
            ) : (
              <Image 
                src="/logo/logo_with_tag.png" 
                alt="moneylog" 
                width={168} 
                height={42} 
                loading="eager"
                priority
                className="h-10 w-auto object-contain"
              />
            )}
          </div>
          
          {/* Close button for Mobile */}
          <button 
            onClick={() => setIsMobileOpen(false)}
            className="md:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
          </button>

          {/* Collapse button for Desktop */}
          {(!isCollapsed) && (
            <button 
              onClick={() => setIsCollapsed(true)} 
              className="hidden md:block p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
          )}
        </div>

        {/* Desktop Expand Button */}
        {isCollapsed && (
          <div className="hidden md:flex justify-center mt-2">
            <button 
              onClick={() => setIsCollapsed(false)} 
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <Menu size={24} />
            </button>
          </div>
        )}

        {/* Navigation */}
        <div className={`flex-1 overflow-y-auto custom-scrollbar space-y-0.5 ${isCollapsed ? 'pt-2 pb-4' : 'py-4'}`}>
        {menuItems
          .filter((item) =>
            hasPlanAccess(
              profile?.subscription?.plan_id,
              item.requiredPlan,
              profile?.subscription?.status,
              profile?.subscription?.current_period_end
            )
          )
          .map((item, index, visibleItems) => {
          const Icon = item.icon;
          const isActive = isPathActive(item.href) || (item.items && item.items.some(subItem => isPathActive(subItem.href)));
          const isOpen = openMenus[item.title] ?? true;

          if (item.href) {
            // Single Link Item
            return (
              <div key={item.title} className={`px-2.5 py-1.5 ${index !== visibleItems.length - 1 ? 'border-b border-slate-800/50 mb-1' : ''}`}>
                <div className="relative">
                  <Link 
                    href={item.href}
                    onClick={() => setIsMobileOpen(false)}
                    className={`flex text-[13px] items-center ${isCollapsed ? 'justify-center py-2' : 'gap-2.5 px-2.5 py-2'} rounded-xl transition-all duration-200 group ${
                      isActive 
                        ? 'bg-[#159A1D] text-white shadow-md' 
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                    title={isCollapsed ? item.title : undefined}
                  >
                    <Icon size={18} className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-300'}`} />
                    {!isCollapsed && <span className="font-medium flex-1 truncate">{item.title}</span>}
                  </Link>
                </div>
              </div>
            );
          }

          // Expandable Item
          return (
            <div key={item.title} className={`px-2.5 py-1.5 ${index !== visibleItems.length - 1 ? 'border-b border-slate-800/50 mb-1' : ''}`}>
              <div className="relative">
                <button
                  onClick={() => toggleMenu(item.title)}
                  className={`w-full flex text-[13px] items-center ${isCollapsed ? 'justify-center py-2' : 'gap-2.5 px-2.5 py-2'} rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-[#159A1D] text-white shadow-md' 
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                  }`}
                  title={isCollapsed ? item.title : undefined}
                >
                  <Icon size={18} className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 text-left font-medium truncate">{item.title}</span>
                      <span className={`transition-transform duration-200 ${isActive ? 'text-white' : 'text-slate-500'}`}>
                        {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                      </span>
                    </>
                  )}
                </button>
              </div>

              {/* Sub-menu */}
              {!isCollapsed && isOpen && item.items && (
                <div className="mt-1 space-y-1 pl-8 pr-2 pb-1">
                  {item.items.map((subItem, subIndex) => {
                    const isSubActive = isPathActive(subItem.href);
                    return (
                      <Link
                        key={subIndex}
                        href={subItem.href}
                        onClick={() => setIsMobileOpen(false)}
                        className={`flex items-center gap-2.5 py-1.5 px-2.5 rounded-lg text-[13px] transition-colors relative overflow-hidden ${
                          isSubActive ? 'text-white font-medium bg-slate-800/50' : 'text-slate-200 hover:text-white hover:bg-slate-800/30'
                        }`}
                      >
                        {isSubActive && (
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#159A1D] rounded-r-md" />
                        )}
                        {/* Green dot for all sub items */}
                        <span className="w-1.5 h-1.5 rounded-full bg-[#159A1D] flex-shrink-0" />
                        {subItem.title}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <SidebarUserProfile isCollapsed={isCollapsed} isMobileOpen={isMobileOpen} />
    </div>
    </>
  );
}
