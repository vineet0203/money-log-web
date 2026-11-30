"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Wallet,
  Clock,
  CheckCircle2,
  Calendar,
  Plus,
  Home,
  Zap,
  Droplets,
  Wifi,
  Car,
  Receipt,
} from 'lucide-react';
import { useAppData } from '@/providers/AppDataProvider';
import { BillListItem, BillListTab, useGetBillStats, useGetBillsList } from '@/hooks/queries/subscriptions';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Tabs, TabItem } from '@/components/ui/Tabs';
import { SearchInput } from '@/components/ui/SearchInput';
import { QuickActionsCard, PaymentCalendarCard } from './BillsCalendarCard';
import { AddBillerModal, AddTransactionModal, PayBillModal, SelectUpcomingBillModal } from './BillModals';
import { CATEGORY_STYLES, STATUS_STYLES } from './types';

type BillFilterTab = BillListTab;

const BILL_ICONS: Record<string, React.ElementType> = {
  Mortgage: Home,
  Electricity: Zap,
  Water: Droplets,
  Internet: Wifi,
  'Auto Loan': Car,
};

export function BillsPaymentCenter() {
  const router = useRouter();
  const { setHeaderData } = useAppData();
  const [activeTab, setActiveTab] = useState<BillFilterTab>('all');
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const { data: billStats, isLoading: isStatsLoading } = useGetBillStats();
  const { data: billsListData, isLoading: isListLoading } = useGetBillsList(
    activeTab,
    page,
    itemsPerPage,
    undefined,
    true,
    search
  );
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);
  const [isAddBillerOpen, setIsAddBillerOpen] = useState(false);
  const [selectModalMode, setSelectModalMode] = useState<'pay' | 'transaction' | null>(null);
  const [payingBill, setPayingBill] = useState<BillListItem | null>(null);
  const { data: upcomingBillsData, isLoading: isUpcomingLoading } = useGetBillsList(
    'all',
    1,
    50,
    undefined,
    selectModalMode !== null
  );

  useEffect(() => {
    setHeaderData('Bill Payment Center', 'Manage, pay, and track all your bills in one place.');
  }, [setHeaderData]);

  const tabCounts = billsListData?.tabCounts;
  const filterTabs: TabItem<BillFilterTab>[] = [
    { id: 'all', label: 'All Bills', count: tabCounts?.all ?? 0 },
    { id: 'due_soon', label: 'Due Soon', count: tabCounts?.due_soon ?? 0 },
    { id: 'scheduled', label: 'Scheduled', count: tabCounts?.scheduled ?? 0 },
    { id: 'paid', label: 'Paid', count: tabCounts?.paid ?? 0 },
    { id: 'overdue', label: 'Overdue', count: tabCounts?.overdue ?? 0 },
    { id: 'billers', label: 'Billers & Vendors', count: tabCounts?.billers ?? 0 },
  ];

  const bills = (billsListData?.data ?? []).map((item) => ({
    ...item,
    row_key: `${item.item_type || 'occurrence'}-${item.id}`,
  }));
  const pagination = billsListData?.pagination;

  const columns: Column<BillListItem>[] = [
    {
      key: 'name',
      header: 'Bill / Vendor',
      cell: (row) => {
        const categoryName = row.category_name || 'General';
        const Icon = BILL_ICONS[categoryName] || Receipt;
        const color = row.category_color || '#159A1D';
        return (
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${color}18`, color }}
            >
              <Icon size={17} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{row.name}</p>
              <p className="text-xs text-slate-500 capitalize">
                {row.item_type === 'biller'
                  ? row.account_number
                    ? `Biller • Acct ${row.account_number}`
                    : 'Biller / Vendor'
                  : `${row.frequency?.replace('_', ' ') || 'Monthly'}${row.auto_post ? ' • Autopay' : ''}`}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'category',
      header: 'Category',
      cell: (row) => {
        const categoryName = row.category_name || 'Uncategorized';
        const catStyle = CATEGORY_STYLES[categoryName];
        if (catStyle) {
          return (
            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${catStyle.bg}`}>
              {categoryName}
            </span>
          );
        }
        const color = row.category_color || '#64748B';
        return (
          <span
            className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border"
            style={{
              backgroundColor: `${color}14`,
              borderColor: `${color}40`,
              color,
            }}
          >
            {categoryName}
          </span>
        );
      },
    },
    {
      key: 'due_date',
      header: 'Due Date ↑',
      cell: (row) => {
        const parsed = new Date(row.due_date);
        const formatted = isNaN(parsed.getTime())
          ? row.due_date
          : parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
        return <span className="text-sm text-slate-600 whitespace-nowrap">{formatted}</span>;
      },
    },
    {
      key: 'amount',
      header: 'Amount',
      cell: (row) => (
        <span className="text-sm font-bold text-slate-900 whitespace-nowrap">
          ${row.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => {
        const st = STATUS_STYLES[row.status];
        return (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${st.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
            {row.status}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (row) =>
        row.status === 'Paid' ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (row.item_type === 'biller') {
                router.push(`/bills/vendors/${row.id}`);
              } else if (row.transaction_id) {
                router.push(`/transactions/${row.transaction_id}/edit`);
              } else if (row.recurring_id) {
                router.push(`/subscriptions/${row.recurring_id}`);
              }
            }}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            View
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPayingBill(row);
            }}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#159A1D] bg-emerald-50 border border-emerald-200/70 hover:bg-emerald-100/70 transition-colors whitespace-nowrap"
          >
            Pay Now
          </button>
        ),
    },
  ];

  const formatCurrency = (val: number) =>
    `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatShortDate = (dateStr: string) => {
    const parsed = new Date(dateStr);
    if (isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  };

  const monthlyCount = billStats?.monthlyBills.count ?? 0;
  const remainingCount = billStats?.remainingToPay.count ?? 0;
  const paidCount = billStats?.paidThisMonth.count ?? 0;
  const nextDue = billStats?.nextDue ?? null;

  const summaryCards = [
    {
      title: 'Monthly Bills',
      value: isStatsLoading ? '—' : formatCurrency(billStats?.monthlyBills.amount ?? 0),
      subtitle: isStatsLoading ? 'Loading...' : `${monthlyCount} ${monthlyCount === 1 ? 'bill' : 'bills'} scheduled`,
      valueClass: 'text-slate-900',
      icon: Wallet,
      iconClass: 'bg-emerald-50 text-[#159A1D]',
    },
    {
      title: 'Remaining to Pay',
      value: isStatsLoading ? '—' : formatCurrency(billStats?.remainingToPay.amount ?? 0),
      subtitle: isStatsLoading ? 'Loading...' : `${remainingCount} outstanding ${remainingCount === 1 ? 'bill' : 'bills'}`,
      valueClass: 'text-rose-600',
      icon: Clock,
      iconClass: 'bg-rose-50 text-rose-500',
    },
    {
      title: 'Paid This Month',
      value: isStatsLoading ? '—' : formatCurrency(billStats?.paidThisMonth.amount ?? 0),
      subtitle: isStatsLoading ? 'Loading...' : `${paidCount} ${paidCount === 1 ? 'bill' : 'bills'}`,
      valueClass: 'text-slate-900',
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-[#159A1D]',
    },
    {
      title: 'Next Due',
      value: isStatsLoading
        ? '—'
        : nextDue
        ? `${nextDue.name} – ${formatShortDate(nextDue.due_date)}`
        : 'No upcoming bills',
      subtitle: isStatsLoading
        ? 'Loading...'
        : nextDue
        ? formatCurrency(nextDue.amount)
        : 'All caught up',
      valueClass: 'text-slate-900 text-lg sm:text-xl',
      icon: Calendar,
      iconClass: 'bg-emerald-50 text-[#159A1D]',
    },
  ];

  return (
    <div className="mx-auto space-y-6 pb-12 w-full max-w-full">
      {/* Top 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white rounded-xl p-4 sm:p-5 shadow-xs border border-slate-100 flex items-start gap-3.5"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconClass}`}>
                <Icon size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 truncate">{card.title}</p>
                <p className={`text-xl sm:text-2xl font-bold mt-1 truncate ${card.valueClass}`}>
                  {card.value}
                </p>
                <p className="text-xs text-slate-400 mt-1">{card.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid:
          - Mobile/Medium (< xl): Quick Actions -> My Bills Listing -> Payment Calendar
          - Large (xl+): My Bills Listing (left 8 cols) | Quick Actions + Payment Calendar (right 4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 xl:grid-rows-[auto_1fr] gap-6 items-start">
        {/* Quick Actions */}
        <div className="order-1 xl:order-2 xl:col-span-4">
          <QuickActionsCard
            onPayBill={() => setSelectModalMode('pay')}
            onAddBiller={() => setIsAddBillerOpen(true)}
            onAddTransaction={() => setSelectModalMode('transaction')}
            onScanBill={() => router.push('/transactions/new')}
          />
        </div>

        {/* My Bills Table */}
        <div className="order-2 xl:order-1 xl:col-span-8 xl:row-span-2 bg-white rounded-xl shadow-xs border border-slate-100 overflow-hidden">
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">My Bills</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsAddBillerOpen(true)}
                className="px-4 py-2 bg-[#159A1D] hover:bg-green-700 text-white rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Plus size={16} />
                Add Biller / Vendor
              </button>
              <button
                type="button"
                onClick={() => setSelectModalMode('transaction')}
                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Plus size={16} />
                Add Transaction
              </button>
            </div>
          </div>

          {/* Filter Tabs & Search */}
          <div className="px-5 pt-2 pb-2 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="overflow-x-auto custom-scrollbar">
              <Tabs<BillFilterTab>
                tabs={filterTabs}
                activeTab={activeTab}
                onChange={(tab) => {
                  setActiveTab(tab);
                  setPage(1);
                }}
                variant="underline"
                size="sm"
              />
            </div>
            <SearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search bills & billers..."
              className="w-full md:w-56 shrink-0"
            />
          </div>

          {/* Bills DataTable */}
          <DataTable<BillListItem & { row_key: string }>
            data={bills}
            columns={columns}
            idKey="row_key"
            isLoading={isListLoading}
            density="compact"
            emptyMessage="No bills found in this category."
            pagination={{
              currentPage: pagination?.currentPage ?? page,
              totalPages: pagination?.totalPages ?? 1,
              totalItems: pagination?.totalItems ?? bills.length,
              itemsPerPage: pagination?.itemsPerPage ?? itemsPerPage,
              itemName: 'bills',
              onPageChange: setPage,
              itemsPerPageOptions: [10, 20, 50],
              onItemsPerPageChange: (newLimit) => {
                setItemsPerPage(newLimit);
                setPage(1);
              },
            }}
          />
        </div>

        {/* Payment Calendar */}
        <div className="order-3 xl:order-3 xl:col-span-4">
          <PaymentCalendarCard />
        </div>
      </div>

      {/* Modals */}
      <AddTransactionModal
        isOpen={isAddTransactionOpen}
        onClose={() => setIsAddTransactionOpen(false)}
      />
      <AddBillerModal
        isOpen={isAddBillerOpen}
        onClose={() => setIsAddBillerOpen(false)}
      />
      <SelectUpcomingBillModal
        isOpen={selectModalMode !== null}
        onClose={() => setSelectModalMode(null)}
        bills={upcomingBillsData?.data ?? []}
        isLoading={isUpcomingLoading}
        mode={selectModalMode || 'pay'}
        onSelectBill={(bill) => setPayingBill(bill)}
        onNewTransaction={() => router.push('/transactions/new')}
      />
      <PayBillModal
        bill={payingBill}
        onClose={() => setPayingBill(null)}
      />
    </div>
  );
}
