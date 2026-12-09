"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Eye, Pencil, Plus, Trash2, Receipt } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useAppData } from '@/providers/AppDataProvider';
import { DataTable, Column } from '@/components/ui/DataTable';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/button';
import { useGetCategories } from '@/hooks/queries/categories';
import { BillerData, useDeleteBiller, useGetBillers } from '@/hooks/queries/billers';
import { AddBillerModal } from './BillModals';
import { formatDate } from '@/lib/date';

export function BillerVendorManager() {
  const router = useRouter();
  const { setHeaderData } = useAppData();
  const { enqueueSnackbar } = useSnackbar();
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BillerData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BillerData | null>(null);

  useEffect(() => {
    setHeaderData(
      'Biller & Vendor Manager',
      'Manage your billers, vendors, and contact details.'
    );
  }, [setHeaderData]);

  const { data: categories = [] } = useGetCategories('expense');
  const { data: billersData, isLoading } = useGetBillers(page, itemsPerPage, search, categoryId);
  const deleteBiller = useDeleteBiller();

  const billers = billersData?.data ?? [];
  const pagination = billersData?.pagination;


  const columns: Column<BillerData>[] = [
    {
      key: 'name',
      header: 'Biller / Vendor',
      cell: (row) => {
        const color = row.category_color || '#159A1D';
        return (
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${color}18`, color }}
            >
              <Building2 size={17} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{row.name}</p>
              <p className="text-xs text-slate-500">
                {row.account_number ? `Acct: ${row.account_number}` : 'No account number'}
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
            {row.category_name || 'Uncategorized'}
          </span>
        );
      },
    },
    {
      key: 'contact',
      header: 'Contact',
      cell: (row) => (
        <div className="text-xs text-slate-600 space-y-0.5">
          <p>{row.phone_number || '—'}</p>
          {row.email && <p className="text-slate-400">{row.email}</p>}
        </div>
      ),
    },
    {
      key: 'due_date',
      header: 'Due Date',
      cell: (row) => (
        <span className="text-xs sm:text-sm font-medium text-slate-700 whitespace-nowrap">
          {formatDate(row.due_date, '—')}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Price',
      cell: (row) => (
        <div>
          <p className="text-sm font-bold text-slate-900">
            ${Number(row.amount || 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-400">Last paid: {formatDate(row.last_paid_at, 'Never paid')}</p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/bills/vendors/${row.id}`);
            }}
            className="!p-2 text-slate-400 hover:!text-slate-700 hover:!bg-slate-100"
            title="View Details"
          >
            <Eye size={16} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={(e) => {
              e.stopPropagation();
              setEditTarget(row);
            }}
            className="!p-2 text-slate-400 hover:!text-[#159A1D] hover:!bg-emerald-50"
            title="Edit Biller"
          >
            <Pencil size={16} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(row);
            }}
            className="!p-2 text-slate-400 hover:!text-rose-600 hover:!bg-rose-50"
            title="Delete Biller"
          >
            <Trash2 size={16} />
          </Button>
        </div>
      ),
    },
  ];

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteBiller.mutateAsync(deleteTarget.id);
    enqueueSnackbar('Biller removed.', { variant: 'success' });
    setDeleteTarget(null);
  };

  return (
    <div className="mx-auto space-y-6 pb-12 w-full max-w-full">
      <div className="bg-white rounded-xl shadow-xs border border-slate-100 overflow-hidden">
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <SearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search billers, account, phone..."
              className="w-full sm:w-64"
            />

            <Select
              value={categoryId}
              onChange={(val) => {
                setCategoryId(val);
                setPage(1);
              }}
              options={[
                { value: 'all', label: 'All Categories' },
                ...categories.map((c: any) => ({
                  value: String(c.id),
                  label: c.name,
                })),
              ]}
              containerClassName="w-full sm:w-52"
              size="sm"
              searchable
              searchPlaceholder="Search category..."
            />
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Plus size={16} />}
            onClick={() => setIsAddOpen(true)}
            className="shrink-0"
          >
            Add Biller / Vendor
          </Button>
        </div>

        <DataTable<BillerData>
          data={billers}
          columns={columns}
          isLoading={isLoading}
          density="compact"
          onRowClick={(row) => router.push(`/bills/vendors/${row.id}`)}
          emptyMessage={
            <div className="py-8 text-center space-y-2">
              <Receipt className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-medium text-slate-500">No billers or vendors added yet.</p>
            </div>
          }
          pagination={{
            currentPage: pagination?.currentPage ?? page,
            totalPages: pagination?.totalPages ?? 1,
            totalItems: pagination?.totalItems ?? billers.length,
            itemsPerPage: pagination?.itemsPerPage ?? itemsPerPage,
            itemName: 'billers',
            onPageChange: setPage,
            itemsPerPageOptions: [10, 20, 50],
            onItemsPerPageChange: (newLimit) => {
              setItemsPerPage(newLimit);
              setPage(1);
            },
          }}
        />
      </div>

      <AddBillerModal
        isOpen={isAddOpen || !!editTarget}
        biller={editTarget}
        onClose={() => {
          setIsAddOpen(false);
          setEditTarget(null);
        }}
      />

      {deleteTarget && (
        <ConfirmDialog
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          title="Delete Biller / Vendor"
          description={`Are you sure you want to remove "${deleteTarget.name}"?`}
          confirmText="Delete"
          variant="danger"
          isLoading={deleteBiller.isPending}
        />
      )}
    </div>
  );
}
