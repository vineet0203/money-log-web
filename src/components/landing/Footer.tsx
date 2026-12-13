"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  Mail,
  Phone,
  ChevronRight,
  Wallet,
  BarChart3,
  CreditCard,
  Store,
  PiggyBank,
  TrendingUp,
  TrendingDown,
  Users,
  LayoutDashboard,
  Landmark,
  LineChart,
  ShieldCheck,
  FileSpreadsheet,
  Calculator,
  Receipt,
  Repeat,
  Bell,
  Building2,
  History,
  Calendar,
  Zap,
  RefreshCw,
  ShoppingBag,
  Package,
  Truck,
  ClipboardCheck,
  RotateCcw,
  Printer,
  Clock,
  Link2,
  QrCode,
  FileText,
  Sparkles,
  X,
  Compass,
  BookOpen,
  Scale,
  type LucideIcon,
} from "lucide-react";

type FooterItem = {
  label: string;
  href?: string;
  icon: LucideIcon;
  comingSoon?: boolean;
};

type FeatureGroup = {
  title: string;
  badge: string;
  icon: LucideIcon;
  items: FooterItem[];
};

const CONTACT = {
  address: "7920 Belt Line Road, Suite 720, Dallas, TX 75245",
  email: { label: "support@moneylog.com", href: "/support" },
  phone: { label: "800 570 1492", href: "tel:+18005701492" },
};

const SOCIALS = [
  { label: "Facebook", short: "f" },
  { label: "Instagram", short: "ig" },
  { label: "LinkedIn", short: "in" },
  { label: "YouTube", short: "yt" },
  { label: "X", short: "X" },
];

const FEATURE_GROUPS: FeatureGroup[] = [
  {
    title: "Personal Finance",
    badge: "Plan • Track • Grow",
    icon: BarChart3,
    items: [
      { label: "Budget Planning", href: "/budgeting", icon: PiggyBank },
      { label: "Expense Tracking", href: "/transaction-tracking", icon: TrendingDown },
      { label: "Savings Goals", href: "/savings-goals", icon: TrendingUp },
      { label: "Income Tracking", href: "/income-expense", icon: Wallet },
      { label: "Family & Sharing", href: "/family-sharing", icon: Users },
      { label: "Dashboard Overview", href: "/dashboard-overview", icon: LayoutDashboard },
      { label: "Debt Management", href: "/credit-debt", icon: CreditCard },
      { label: "Bank Account Sync", href: "/personal-finance", icon: Landmark },
      { label: "Financial Health Reports", href: "/financial-reports", icon: FileSpreadsheet },
      { label: "Cash Flow Monitoring", href: "/reports", icon: LineChart },
      { label: "Spending Insights", href: "/reports", icon: BarChart3 },
      { label: "Budget Calculators", href: "/calculators", icon: Calculator },
      { label: "Credit Score Monitoring", icon: ShieldCheck, comingSoon: true },
      { label: "Retirement Planning", icon: TrendingUp, comingSoon: true },
      { label: "Tax Planning & Docs", icon: FileText, comingSoon: true },
      { label: "Net Worth Dashboard", icon: LayoutDashboard, comingSoon: true },
    ],
  },
  {
    title: "Bill Pay",
    badge: "Pay • Schedule • Manage",
    icon: CreditCard,
    items: [
      { label: "Bill Payment Management", href: "/bills-payments", icon: Receipt },
      { label: "Subscription Management", href: "/recurring-billing", icon: Repeat },
      { label: "Recurring Payments", href: "/recurring-billing", icon: RefreshCw },
      { label: "Payment Reminders & Alerts", href: "/bills-and-payments", icon: Bell },
      { label: "Billers & Vendors", href: "/vendors", icon: Building2 },
      { label: "Bill History & Statements", href: "/bills-payments", icon: History },
      { label: "Payment Calendar", href: "/bills-and-payments", icon: Calendar },
      { label: "Autopay Tracking", href: "/recurring-billing", icon: Zap },
      { label: "Due Date Alerts", href: "/bills-payments", icon: Bell },
      { label: "Utility & Monthly Bills", href: "/bills-payments", icon: Receipt },
      { label: "Direct Bank Bill Pay", icon: Landmark, comingSoon: true },
      { label: "Refund Requests", icon: RotateCcw, comingSoon: true },
    ],
  },
  {
    title: "Business & POS",
    badge: "Sell • Inventory • Suppliers",
    icon: Store,
    items: [
      { label: "POS Register & Checkout", href: "/pricing", icon: ShoppingBag },
      { label: "Products & Variants", href: "/pricing", icon: Package },
      { label: "Stock & Inventory", href: "/pricing", icon: ClipboardCheck },
      { label: "Suppliers & Purchase Orders", href: "/vendors", icon: Truck },
      { label: "Goods Receipts (GRNs)", href: "/pricing", icon: FileSpreadsheet },
      { label: "Returns & Exchanges", href: "/pricing", icon: RotateCcw },
      { label: "Thermal Receipts", href: "/pricing", icon: Printer },
      { label: "POS Sales & Profit Reports", href: "/reports", icon: BarChart3 },
      { label: "Shift Management", href: "/pricing", icon: Clock },
      { label: "Client Invoicing", icon: FileText, comingSoon: true },
      { label: "Payment Links (Pay by Link)", icon: Link2, comingSoon: true },
      { label: "QR Code Payments", icon: QrCode, comingSoon: true },
    ],
  },
];

const SIDE_COLUMNS: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  links: { label: string; href?: string; comingSoon?: boolean }[];
}[] = [
  {
    title: "Quick Links",
    subtitle: "Get around moneylog.com quickly.",
    icon: Compass,
    links: [
      { label: "Home", href: "/" },
      { label: "Features", href: "/#features" },
      { label: "Pricing", href: "/pricing" },
      { label: "Mobile App", href: "/mobile-apps" },
      { label: "Security", href: "/security" },
      { label: "About moneylog", href: "/about" },
      { label: "Leadership", href: "/leadership" },
      { label: "For Families", href: "/family-sharing" },
      { label: "Support", href: "/support" },
      { label: "Help Center", href: "/help-center" },
    ],
  },
  {
    title: "Resources",
    subtitle: "Learn, get tips, and make the most of your money.",
    icon: BookOpen,
    links: [
      { label: "Blog", comingSoon: true },
      { label: "Financial Tips", comingSoon: true },
      { label: "FAQs", href: "/help-center" },
      { label: "User Guides", href: "/getting-started" },
      { label: "Community Support", comingSoon: true },
      { label: "Contact Us", href: "/contact" },
      { label: "Webinars", comingSoon: true },
      { label: "Video Tutorials", href: "/video-guides" },
      { label: "Templates & Tools", href: "/budget-templates" },
      { label: "Financial Calculators", href: "/calculators" },
      { label: "Glossary", comingSoon: true },
    ],
  },
  {
    title: "Legal",
    subtitle: "Our policies and commitments.",
    icon: Scale,
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Use", href: "/terms-and-conditions" },
      { label: "Cookie Policy", href: "/cookies-policy" },
      { label: "Compliance", href: "/compliance" },
      { label: "Accessibility", href: "/accessibility" },
      { label: "Data Security", href: "/security-policy" },
      { label: "Licensing", href: "/licenses" },
      { label: "Disclosures", href: "/disclosures" },
    ],
  },
];

export default function Footer() {
  const [comingSoonFeature, setComingSoonFeature] = useState<string | null>(null);

  return (
    <footer className="relative w-full overflow-hidden bg-gradient-to-b from-[#071124] via-[#09172e] to-[#061224] px-5 pt-14 pb-8 font-sans text-white/75 sm:px-6 lg:px-8 lg:pt-16">
      {/* Subtle emerald radial glow & bottom wave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-emerald-500/20 via-emerald-500/5 to-transparent"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-14 h-20 w-full opacity-35"
      >
        <path
          d="M0,70 C240,120 480,10 720,65 C960,120 1200,25 1440,60 L1440,120 L0,120 Z"
          fill="url(#footerWaveGrad)"
        />
        <defs>
          <linearGradient id="footerWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#159A1D" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#22C55E" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#159A1D" stopOpacity="0.15" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative mx-auto w-full max-w-[1440px]">
        {/* Main 3-area layout: Brand/Contact | Feature Boxes | Quick Links + Resources + Legal */}
        <div className="grid gap-8 xl:grid-cols-[260px_minmax(0,1.65fr)_minmax(0,1fr)] xl:gap-7">
          {/* Left Column: Brand + Socials + Contact */}
          <div className="flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <Link
                href="/"
                className="group inline-flex w-fit items-center rounded-xl bg-white px-3 py-1.5 shadow-sm transition-transform duration-300 hover:scale-[1.02]"
              >
                <Image
                  src="/logo/logo_with_tag.png"
                  alt="moneylog"
                  width={180}
                  height={45}
                  className="h-9 w-auto object-contain sm:h-10"
                />
              </Link>

              <p className="text-[15px] leading-snug font-bold text-white">
                Manage money smarter, pay bills easier, and run your finances with confidence.
              </p>

              <p className="text-xs leading-relaxed text-slate-300/75">
                moneylog.com is a modern personal finance, bill pay, and business POS platform that
                helps you track income &amp; expenses, stay on top of bills, manage inventory, and
                build lasting financial clarity.
              </p>

              {/* Social Icons */}
              <div className="flex items-center gap-2 pt-1">
                {SOCIALS.map((social) => (
                  <button
                    key={social.label}
                    type="button"
                    aria-label={social.label}
                    onClick={() => setComingSoonFeature(`${social.label} Page`)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-xs font-bold text-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/60 hover:bg-emerald-500/20 hover:text-white"
                  >
                    {social.short}
                  </button>
                ))}
              </div>

              {/* Contact */}
              <ul className="space-y-2.5 pt-2 text-xs">
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  <Link
                    href={CONTACT.email.href}
                    className="text-slate-200 transition-colors hover:text-emerald-400"
                  >
                    {CONTACT.email.label}
                  </Link>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
                    <Phone className="h-3.5 w-3.5" />
                  </span>
                  <a
                    href={CONTACT.phone.href}
                    className="text-slate-200 transition-colors hover:text-emerald-400"
                  >
                    {CONTACT.phone.label}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                  <span className="leading-relaxed text-slate-300/80">{CONTACT.address}</span>
                </li>
              </ul>
            </div>

            {/* Subtle decorative badge */}
            <div className="hidden items-center gap-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2.5 xl:flex">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                <PiggyBank className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-white">All-in-One Workspace</p>
                <p className="text-[10px] text-emerald-300/80">Personal • Bills • Business POS</p>
              </div>
            </div>
          </div>

          {/* Center Column: 3 Green-Bordered Feature Boxes */}
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
                <Wallet className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  Personal Finance, Bill Pay &amp; Business
                </h3>
                <p className="text-xs text-slate-300/75">
                  All-in-one tools to manage your money, pay and track bills, and run your business.
                </p>
              </div>
            </div>

            {FEATURE_GROUPS.map((group) => {
              const GroupIcon = group.icon;
              return (
                <div
                  key={group.title}
                  className="rounded-2xl border border-emerald-500/35 bg-[#071529]/75 p-4 shadow-[0_0_24px_-12px_rgba(21,154,29,0.5)] backdrop-blur-sm"
                >
                  <div className="mb-3 flex flex-wrap items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                      <GroupIcon className="h-4 w-4" />
                    </span>
                    <h4 className="text-sm font-bold text-white">{group.title}</h4>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-300">
                      {group.badge}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((item) => {
                      const ItemIcon = item.icon;
                      if (item.comingSoon || !item.href) {
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => setComingSoonFeature(item.label)}
                            className="group flex items-center gap-2 text-left text-[11.5px] text-slate-300/80 transition-colors hover:text-emerald-300"
                          >
                            <ItemIcon className="h-3.5 w-3.5 shrink-0 text-emerald-400/75 transition-colors group-hover:text-emerald-300" />
                            <span className="truncate">{item.label}</span>
                          </button>
                        );
                      }
                      return (
                        <Link
                          key={item.label}
                          href={item.href}
                          className="group flex items-center gap-2 text-[11.5px] text-slate-200/90 transition-colors hover:text-emerald-300"
                        >
                          <ItemIcon className="h-3.5 w-3.5 shrink-0 text-emerald-400 transition-transform duration-200 group-hover:scale-110" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Columns: Quick Links, Resources, Legal */}
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-3 xl:gap-5">
            {SIDE_COLUMNS.map((col) => {
              const ColIcon = col.icon;
              return (
                <div key={col.title} className="flex flex-col">
                  <div className="mb-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
                        <ColIcon className="h-3.5 w-3.5" />
                      </span>
                      <h4 className="text-sm font-bold text-white">{col.title}</h4>
                    </div>
                    <p className="mt-1.5 text-[10.5px] leading-snug text-slate-400">
                      {col.subtitle}
                    </p>
                  </div>

                  <ul className="space-y-2">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        {link.comingSoon || !link.href ? (
                          <button
                            type="button"
                            onClick={() => setComingSoonFeature(link.label)}
                            className="group flex items-center gap-1.5 text-left text-xs text-slate-300/80 transition-colors hover:text-emerald-300"
                          >
                            <ChevronRight className="h-3 w-3 shrink-0 text-emerald-400/70 transition-transform group-hover:translate-x-0.5" />
                            <span>{link.label}</span>
                          </button>
                        ) : (
                          <Link
                            href={link.href}
                            className="group flex items-center gap-1.5 text-xs text-slate-200/90 transition-colors hover:text-emerald-300"
                          >
                            <ChevronRight className="h-3 w-3 shrink-0 text-emerald-400 transition-transform group-hover:translate-x-0.5" />
                            <span>{link.label}</span>
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Legal & Powered By Strip */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 lg:flex-row">
          <p className="text-center text-slate-300/80 lg:text-left">
            © 2026 moneylog.com. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-slate-400">Powered by:</span>
            <a
              href="https://www.computerlog.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded bg-white px-2 py-0.5 transition-opacity hover:opacity-90"
            >
              <Image
                src="/logo/computerlog.png"
                alt="Computerlog"
                width={96}
                height={24}
                style={{ width: "88px", height: "auto", objectFit: "contain" }}
              />
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-slate-300/85">
            <Link href="/privacy-policy" className="hover:text-emerald-300">
              Privacy
            </Link>
            <span className="text-white/20">|</span>
            <Link href="/terms-and-conditions" className="hover:text-emerald-300">
              Terms
            </Link>
            <span className="text-white/20">|</span>
            <Link href="/security" className="hover:text-emerald-300">
              Security
            </Link>
            <span className="text-white/20">|</span>
            <button
              type="button"
              onClick={() => setComingSoonFeature("Sitemap")}
              className="hover:text-emerald-300"
            >
              Sitemap
            </button>
          </div>
        </div>
      </div>

      {/* Coming Soon Modal */}
      {comingSoonFeature && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => setComingSoonFeature(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-emerald-500/30 bg-[#0b182e] p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <span className="inline-block rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-0.5 text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
              Coming Soon
            </span>
            <h4 className="mt-2.5 text-lg font-bold text-white">{comingSoonFeature}</h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300/80">
              We&rsquo;re actively building this capability for{" "}
              <span className="font-semibold text-emerald-300">moneylog</span>. Stay tuned for
              upcoming releases!
            </p>
            <button
              type="button"
              onClick={() => setComingSoonFeature(null)}
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-green px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-green-dark"
            >
              Got it
            </button>
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setComingSoonFeature(null)}
              className="absolute top-3 right-3 hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
