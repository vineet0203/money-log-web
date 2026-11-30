"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Building2,
  CreditCard,
  Phone,
  Mail,
  Folder,
  DollarSign,
  CheckCircle2,
  Receipt,
  Pencil,
  Calendar,
} from 'lucide-react';
import { useAppData } from '@/providers/AppDataProvider';
import { BillerTransaction, useGetBillerDetails } from '@/hooks/queries/billers';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/button';
import { AddBillerModal, PayBillModal } from './BillModals';
import { BillListItem } from '@/hooks/queries/subscriptions';

export function BillerVendorDetails() {
  const { setHeaderData } = useAppData();
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { data, isLoading, error } = useGetBillerDetails(id);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPayOpen, setIsPayOpen] = useState(false);

  useEffect(() => {
    if (data?.biller) {
      setHeaderData(
        `#${data.biller.id} ${data.biller.name}`,
        'View biller details and payment transactions recorded till now.',
        true
      );
    }
  }, [setHeaderData, data]);

  if (isLoading) {
    return (
      <div className="p-8 text-center text-slate-500 font-medium">
        Loading biller details...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center text-rose-500 font-medium">
        Failed to load biller details.
      </div>
    );
  }

  const { biller, stats, transactions } = data;
  const color = biller.category_color || '#159A1D';

  const formatCurrency = (val: number) =>
    `$${Number(val || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return 'Never paid';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };

  const payItem: BillListItem = {
    id: biller.id,
    item_type: 'biller',
    recurring_id: null,
    name: biller.name,
    amount: biller.amount,
    due_date: '',
    frequency: null,
    auto_post: false,
    status: 'Scheduled',
    raw_status: 'due',
    paid_at: biller.last_paid_at,
    transaction_id: null,
    category_id: biller.category_id,
    category_name: biller.category_name,
    category_icon: biller.category_icon,
    category_color: biller.category_color,
    account_number: biller.account_number,
    phone_number: biller.phone_number,
    email: biller.email,
  };

  const OverviewRow = ({
    icon: Icon,
    label,
    value,
    iconBg = 'bg-slate-100',
    iconColor = 'text-slate-600',
  }: {
    icon: React.ElementType;
    label: string;
    value: React.ReactNode;
    iconBg?: string;
    iconColor?: string;
  }) => (
    <div className="flex items-center justify-between py-3.5 border-b border-slate-100 last:border-0">
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-xl ${iconBg} ${iconColor} flex items-center justify-center shrink-0`}
        >
          <Icon size={16} strokeWidth={2} />
        </div>
        <span className="font-medium text-slate-500 text-xs sm:text-sm">{label}</span>
      </div>
      <span className="font-semibold text-slate-800 text-xs sm:text-sm text-right">
        {value}
      </span>
    </div>
  );

  const columns: Column<BillerTransaction>[] = [
    {
      key: 'date',
      header: 'Date',
      cell: (row) => (
        <span className="text-xs sm:text-sm font-medium text-slate-700">
          {formatDate(row.date)}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Transaction',
      cell: (row) => (
        <div>
          <p className="text-sm font-semibold text-slate-800">{row.title}</p>
          <p className="text-xs text-slate-500">
            {row.description || row.subtitle || 'Biller Payment'}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      cell: (row) => {
        const catColor = row.category_color || '#64748B';
        return (
          <span
            className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border"
            style={{
              backgroundColor: `${catColor}14`,
              borderColor: `${catColor}40`,
              color: catColor,
            }}
          >
            {row.category_name || 'Uncategorized'}
          </span>
        );
      },
    },
    {
      key: 'receipt',
      header: 'Receipt',
      cell: (row) =>
        row.receipt_url ? (
          <a
            href={row.receipt_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#159A1D] hover:underline"
          >
            View Receipt
          </a>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'amount',
      header: 'Amount',
      cell: (row) => (
        <span className="text-sm font-bold text-slate-900">
          -{formatCurrency(row.amount)}
        </span>
      ),
    },
  ];

  const avgPayment =
    stats.paymentCount > 0 ? stats.totalPaid / stats.paymentCount : 0;

  return (
    <div className="flex flex-col gap-6 w-full pb-12">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4 min-w-[200px]">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${color}18`, color }}
          >
            <Building2 size={24} />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                {biller.name}
              </h2>
              {biller.category_name && (
                <span
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                  style={{
                    backgroundColor: `${color}14`,
                    borderColor: `${color}40`,
                    color,
                  }}
                >
                  {biller.category_name}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg sm:text-xl font-bold font-mono text-[#159A1D]">
                {formatCurrency(biller.amount)}
              </span>
              <span className="text-xs font-medium text-slate-400">
                · Default price
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Pencil size={14} />}
            onClick={() => setIsEditOpen(true)}
          >
            Edit Biller
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setIsPayOpen(true)}
          >
            Record Payment
          </Button>
        </div>
      </div>

      {/* Overview + Payment Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-slate-100 flex flex-col">
          <h3 className="text-base font-bold text-slate-800 mb-1">
            Biller Overview
          </h3>
          <div className="flex flex-col px-1">
            <OverviewRow
              icon={Folder}
              label="Category"
              value={biller.category_name || 'Uncategorized'}
              iconBg="bg-emerald-50"
              iconColor="text-[#159A1D]"
            />
            <OverviewRow
              icon={CreditCard}
              label="Account Number"
              value={biller.account_number || '—'}
              iconBg="bg-blue-50"
              iconColor="text-blue-500"
            />
            <OverviewRow
              icon={Phone}
              label="Phone Number"
              value={biller.phone_number || '—'}
              iconBg="bg-violet-50"
              iconColor="text-violet-500"
            />
            <OverviewRow
              icon={Mail}
              label="Email"
              value={biller.email || '—'}
              iconBg="bg-amber-50"
              iconColor="text-amber-500"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-slate-100 flex flex-col">
          <h3 className="text-base font-bold text-slate-800 mb-1">
            Payment Summary (Till Now)
          </h3>
          <div className="flex flex-col px-1">
            <OverviewRow
              icon={DollarSign}
              label="Total Paid Till Now"
              value={
                <span className="text-[#159A1D] font-bold">
                  {formatCurrency(stats.totalPaid)}
                </span>
              }
              iconBg="bg-emerald-50"
              iconColor="text-[#159A1D]"
            />
            <OverviewRow
              icon={Receipt}
              label="Total Payments"
              value={`${stats.paymentCount} ${
                stats.paymentCount === 1 ? 'transaction' : 'transactions'
              }`}
              iconBg="bg-sky-50"
              iconColor="text-sky-600"
            />
            <OverviewRow
              icon={DollarSign}
              label="Average Payment"
              value={formatCurrency(avgPayment)}
              iconBg="bg-slate-100"
              iconColor="text-slate-600"
            />
            <OverviewRow
              icon={CheckCircle2}
              label="Last Paid Date"
              value={formatDate(stats.lastPaidDate)}
              iconBg="bg-emerald-50"
              iconColor="text-[#159A1D]"
            />
          </div>
        </div>
      </div>

      {/* Transactions Till Now Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Transactions Till Now
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              All recorded payments for {biller.name}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
            <Calendar size={13} />
            {stats.paymentCount} {stats.paymentCount === 1 ? 'Record' : 'Records'}
          </span>
        </div>

        <DataTable<BillerTransaction>
          data={transactions}
          columns={columns}
          density="compact"
          onRowClick={(row) => router.push(`/transactions/${row.id}/edit`)}
          emptyMessage={
            <div className="py-8 text-center space-y-2">
              <Receipt className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-medium text-slate-500">
                No transactions recorded for this biller yet.
              </p>
            </div>
          }
        />
      </div>

      <AddBillerModal
        isOpen={isEditOpen}
        biller={biller}
        onClose={() => setIsEditOpen(false)}
      />

      <PayBillModal
        bill={isPayOpen ? payItem : null}
        onClose={() => setIsPayOpen(false)}
      />
    </div>
  );
}
