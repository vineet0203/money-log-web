"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Camera,
  UploadCloud,
  Folder,
  FolderOpen,
  Receipt,
  Sparkles,
  Trash2,
  FileText,
  Eye,
  X,
  ArrowLeft,
  ArrowUpRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  LayoutGrid,
  List,
  Calendar,
  Loader2,
  PlusCircle,
} from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useAppData } from '@/providers/AppDataProvider';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DatePicker } from '@/components/ui/DatePicker';
import { PaymentMethodSelect } from '@/components/ui/PaymentMethodSelect';
import { SearchInput } from '@/components/ui/SearchInput';
import PdfIframePreview from '@/components/common/PdfIframePreview';
import { useGetCategories } from '@/hooks/queries/categories';
import {
  ReceiptItem,
  ScanReceiptResponse,
  useConfirmReceipt,
  useDeleteReceipt,
  useDeleteReceiptFolder,
  useGetFolderReceipts,
  useGetReceiptFolders,
  useGetReceiptsOverview,
  useScanReceipt,
} from '@/hooks/queries/receipts';
import {
  IMAGE_ACCEPT_ATTR,
  MAX_UPLOAD_SIZE_LABEL,
  RECEIPT_ACCEPT_ATTR,
  validateUploadFile,
} from '@/lib/uploadValidation';

function formatFolderLabel(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ReceiptsPage() {
  const router = useRouter();
  const { setHeaderData } = useAppData();
  const { enqueueSnackbar } = useSnackbar();
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data: overview, isLoading } = useGetReceiptsOverview();
  const { data: allCategories = [] } = useGetCategories();
  const scanMutation = useScanReceipt();
  const confirmMutation = useConfirmReceipt();
  const deleteReceiptMutation = useDeleteReceipt();
  const deleteFolderMutation = useDeleteReceiptFolder();

  const [openFolderDate, setOpenFolderDate] = useState<string | null>(null);
  const [explorerSearch, setExplorerSearch] = useState('');
  const [datePreset, setDatePreset] = useState<'all' | 'today' | '7d' | '30d' | 'custom'>('all');
  const [customDate, setCustomDate] = useState('');
  const [explorerView, setExplorerView] = useState<'grid' | 'list'>('grid');
  const [folderPage, setFolderPage] = useState(1);
  const [filePage, setFilePage] = useState(1);

  const { data: foldersRes, isLoading: isFoldersLoading } = useGetReceiptFolders(
    folderPage,
    24,
    explorerSearch,
    datePreset,
    customDate
  );
  const { data: folderFilesRes, isLoading: isFolderFilesLoading } = useGetFolderReceipts(
    openFolderDate,
    filePage,
    18,
    explorerSearch
  );

  // Step 1: Pre-upload preview & confirmation before sending to AI
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);
  const [pendingZoom, setPendingZoom] = useState(1);

  // Step 2: AI scan result review & confirm modal (with optional new category creation)
  const [scanResult, setScanResult] = useState<ScanReceiptResponse | null>(null);
  const [reviewMerchant, setReviewMerchant] = useState('');
  const [reviewAmount, setReviewAmount] = useState('');
  const [reviewDate, setReviewDate] = useState('');
  const [reviewTime, setReviewTime] = useState('');
  const [reviewType, setReviewType] = useState<'expense' | 'income'>('expense');
  const [reviewCategoryId, setReviewCategoryId] = useState<string>('');
  const [createSuggestedCat, setCreateSuggestedCat] = useState(false);
  const [suggestedCatName, setSuggestedCatName] = useState('');
  const [suggestedCatColor, setSuggestedCatColor] = useState('#159A1D');
  const [reviewPaymentMethod, setReviewPaymentMethod] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewZoom, setReviewZoom] = useState(1);
  const [duplicateConfirmStep, setDuplicateConfirmStep] = useState(false);
  const [isDuplicatesModalOpen, setIsDuplicatesModalOpen] = useState(false);
  const [duplicateBlockedInfo, setDuplicateBlockedInfo] = useState<{
    message: string;
    transactions: Array<{
      id: number;
      title: string;
      amount: number;
      date: string;
      type: 'expense' | 'income';
    }>;
  } | null>(null);

  // Existing receipt inspector modal
  const [inspectReceipt, setInspectReceipt] = useState<ReceiptItem | null>(null);
  const [previewZoom, setPreviewZoom] = useState(1);

  // Delete dialogs
  const [folderToDelete, setFolderToDelete] = useState<string | null>(null);
  const [receiptToDelete, setReceiptToDelete] = useState<ReceiptItem | null>(null);

  useEffect(() => {
    setHeaderData(
      'AI Receipt Manager',
      'Upload or capture receipts to auto-extract transactions, detect duplicates, and organize by date.'
    );
  }, [setHeaderData]);

  useEffect(() => {
    return () => {
      if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    };
  }, [pendingPreviewUrl]);

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const err = validateUploadFile(file, { allowPdf: true });
    if (err) {
      enqueueSnackbar(err, { variant: 'error' });
      return;
    }

    if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    setPendingFile(file);
    setPendingPreviewUrl(URL.createObjectURL(file));
    setPendingZoom(1);
  };

  const closePendingModal = () => {
    if (scanMutation.isPending) return;
    if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    setPendingFile(null);
    setPendingPreviewUrl(null);
  };

  const handleStartAiScan = async () => {
    if (!pendingFile) return;
    try {
      const res = await scanMutation.mutateAsync(pendingFile);
      closePendingModal();

      setScanResult(res);
      setReviewMerchant(res.extracted.merchantName || '');
      setReviewAmount(res.extracted.amount ? String(res.extracted.amount) : '');
      setReviewDate(res.extracted.receiptDate || new Date().toISOString().slice(0, 10));
      const nowForFallback = new Date();
      const fallbackTime = `${String(nowForFallback.getHours()).padStart(2, '0')}:${String(nowForFallback.getMinutes()).padStart(2, '0')}`;
      setReviewTime(
        res.extracted.receiptTime
          ? String(res.extracted.receiptTime).slice(0, 5)
          : fallbackTime
      );
      setReviewType(res.extracted.type || 'expense');
      setReviewCategoryId(
        res.extracted.matchedCategoryId ? String(res.extracted.matchedCategoryId) : ''
      );
      if (res.extracted.suggestedNewCategory && !res.extracted.matchedCategoryId) {
        setCreateSuggestedCat(true);
        setSuggestedCatName(res.extracted.suggestedNewCategory.name);
        setSuggestedCatColor(res.extracted.suggestedNewCategory.color || '#159A1D');
      } else {
        setCreateSuggestedCat(false);
        setSuggestedCatName('');
      }
      setReviewPaymentMethod(res.extracted.paymentMethod || '');
      setReviewNotes(res.extracted.notes || '');
      setReviewZoom(1);
      setDuplicateConfirmStep(false);
    } catch (err: any) {
      const data = err?.response?.data;
      if (err?.response?.status === 409 && data?.isDuplicate) {
        closePendingModal();
        const txs = Array.isArray(data.matchedTransactions)
          ? data.matchedTransactions
          : data.matchedTransaction
          ? [data.matchedTransaction]
          : [];
        setDuplicateBlockedInfo({
          message: data.error || 'This is a duplicate receipt and is already stored.',
          transactions: txs,
        });
        return;
      }
      enqueueSnackbar(
        data?.error || err?.message || 'Failed to process receipt with AI.',
        { variant: 'error' }
      );
    }
  };

  const handleConfirmAndSave = async () => {
    if (!scanResult) return;
    const amt = parseFloat(reviewAmount || '0');
    if (isNaN(amt) || amt <= 0) {
      enqueueSnackbar('Please enter a valid amount greater than 0.', { variant: 'error' });
      return;
    }

    if (scanResult.isDuplicate && !duplicateConfirmStep) {
      setDuplicateConfirmStep(true);
      enqueueSnackbar('Duplicate detected — click Confirm again to save anyway.', {
        variant: 'warning',
      });
      return;
    }

    try {
      const res = await confirmMutation.mutateAsync({
        id: scanResult.receipt.id,
        merchantName: reviewMerchant.trim() || 'Scanned Receipt',
        amount: amt,
        receiptDate: reviewDate,
        receiptTime: reviewTime || null,
        type: reviewType,
        categoryId: !createSuggestedCat && reviewCategoryId ? Number(reviewCategoryId) : null,
        createCategory: createSuggestedCat && Boolean(suggestedCatName.trim()),
        newCategoryName: createSuggestedCat ? suggestedCatName.trim() : undefined,
        newCategoryColor: createSuggestedCat ? suggestedCatColor : undefined,
        paymentMethod: reviewPaymentMethod.trim() || null,
        notes: reviewNotes.trim() || null,
      });

      if (res.createdCategory) {
        enqueueSnackbar(
          `Created "${res.createdCategory.name}" category and saved transaction!`,
          { variant: 'success' }
        );
      } else {
        enqueueSnackbar('Receipt saved and transaction created!', { variant: 'success' });
      }

      setScanResult(null);
      setDuplicateConfirmStep(false);
      router.push(`/transactions?date=${encodeURIComponent(reviewDate)}`);
    } catch (err: any) {
      enqueueSnackbar(
        err?.response?.data?.error || 'Failed to save transaction.',
        { variant: 'error' }
      );
    }
  };

  const categoriesForReviewType = useMemo(
    () => allCategories.filter((c) => (c.type || 'expense') === reviewType),
    [allCategories, reviewType]
  );

  const latestFiveReceipts = overview?.recent ?? [];
  const duplicateReceipts = overview?.duplicates ?? [];

  const filteredFolders = foldersRes?.data ?? [];
  const foldersPagination = foldersRes?.pagination;
  const openFolderFiles = folderFilesRes?.data ?? [];
  const filesPagination = folderFilesRes?.pagination;

  const handleConfirmDeleteFolder = async (deleteTransaction = false) => {
    if (!folderToDelete) return;
    try {
      await deleteFolderMutation.mutateAsync({ date: folderToDelete, deleteTransaction });
      if (openFolderDate === folderToDelete) setOpenFolderDate(null);
      enqueueSnackbar(
        deleteTransaction
          ? `Deleted folder ${formatFolderLabel(folderToDelete)} and its associated transactions.`
          : `Deleted folder ${formatFolderLabel(folderToDelete)}. Financial transactions were kept.`,
        { variant: 'info' }
      );
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Failed to delete folder.', { variant: 'error' });
    } finally {
      setFolderToDelete(null);
    }
  };

  const handleConfirmDeleteReceipt = async (deleteTransaction = false) => {
    if (!receiptToDelete) return;
    try {
      await deleteReceiptMutation.mutateAsync({ id: receiptToDelete.id, deleteTransaction });
      if (inspectReceipt?.id === receiptToDelete.id) setInspectReceipt(null);
      enqueueSnackbar(
        deleteTransaction
          ? `Deleted receipt "${receiptToDelete.fileName}" and its associated transaction.`
          : `Deleted receipt "${receiptToDelete.fileName}". Financial transaction was kept.`,
        { variant: 'info' }
      );
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Failed to delete receipt.', {
        variant: 'error',
      });
    } finally {
      setReceiptToDelete(null);
    }
  };

  return (
    <div className="w-full space-y-4 pb-10">
      {/* 1. Capture / Upload Hero Card */}
      <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/70 via-white to-slate-50 px-4 py-3 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">Scan or Upload a Receipt</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/80 px-2 py-0.5 text-[10px] font-bold text-[#159A1D]">
                <Sparkles size={11} />
                AI Auto-Sort &amp; Duplicate Guard
              </span>
            </div>
            <p className="text-xs text-slate-500">
              JPG, PNG, WEBP, HEIC, or PDF up to {MAX_UPLOAD_SIZE_LABEL} — preview first, then AI
              extracts details, suggests a category, and checks for duplicates.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={cameraInputRef}
              type="file"
              accept={IMAGE_ACCEPT_ATTR}
              capture="environment"
              className="hidden"
              onChange={handleFilePicked}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept={RECEIPT_ACCEPT_ATTR}
              className="hidden"
              onChange={handleFilePicked}
            />

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="md:hidden flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50"
            >
              <Camera size={14} className="text-[#159A1D]" />
              Take Photo
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-[#159A1D] px-3.5 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-emerald-700"
            >
              <UploadCloud size={14} />
              Upload Receipt
            </button>
          </div>
        </div>
      </div>

      {/* 2. Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            This Month&apos;s Receipts
          </p>
          <p className="mt-1.5 text-xl font-black text-slate-900">
            ${(overview?.stats?.monthlyTotal ?? 0).toFixed(2)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Synced with your transactions</p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Receipts Processed
          </p>
          <p className="mt-1.5 text-xl font-black text-[#159A1D]">
            {overview?.stats?.totalCount ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Stored in lossless WebP / PDF</p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Date-Wise Folders
          </p>
          <p className="mt-1.5 text-xl font-black text-slate-900">
            {overview?.stats?.folderCount ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Organized automatically by receipt date</p>
        </div>
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 shadow-2xs flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700/80">
              Duplicates Detected
            </p>
            <p className="mt-1.5 text-xl font-black text-amber-700">
              {overview?.stats?.duplicateCount ?? duplicateReceipts.length}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsDuplicatesModalOpen(true)}
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:text-amber-900 hover:underline w-fit"
          >
            View Duplicates
            <ArrowUpRight size={12} />
          </button>
        </div>
      </div>

      {/* 3. Latest 5 Processed Receipts (Quick Access on Top) */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-[#159A1D]" />
            <h3 className="text-sm font-bold text-slate-900">Latest 5 Processed Receipts</h3>
          </div>
          <span className="text-[11px] font-medium text-slate-400">Most recent scans</span>
        </div>

        {isLoading ? (
          <div className="py-10 flex justify-center">
            <Loader2 size={24} className="animate-spin text-[#159A1D]" />
          </div>
        ) : latestFiveReceipts.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            No receipts processed yet. Upload or take a photo above to get started.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {latestFiveReceipts.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewZoom(1);
                      setInspectReceipt(item);
                    }}
                    className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden hover:border-[#159A1D]"
                    title="Preview receipt"
                  >
                    {item.fileUrl && !item.isPdf ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.fileUrl}
                        alt={item.merchantName}
                        className="h-full w-full object-cover"
                      />
                    ) : item.isPdf ? (
                      <FileText size={20} className="text-rose-500" />
                    ) : (
                      <Receipt size={20} className="text-[#159A1D]" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {item.merchantName}
                      </p>
                      {item.status === 'duplicate_flagged' || Boolean(item.duplicateOfTransactionId) ? (
                        <button
                          type="button"
                          onClick={() => setIsDuplicatesModalOpen(true)}
                          className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <AlertTriangle size={11} />
                          Duplicate
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-[#159A1D]">
                          <CheckCircle2 size={11} />
                          AI Sorted
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {item.categoryName} • {formatFolderLabel(item.folderDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 pl-12 sm:pl-0 shrink-0">
                  <span className="text-sm font-black text-slate-900 min-w-[68px] text-right">
                    ${item.amount.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewZoom(1);
                      setInspectReceipt(item);
                    }}
                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-[#159A1D] hover:border-emerald-300 transition-colors"
                    title="Preview receipt"
                  >
                    <Eye size={15} />
                  </button>
                  <div className="w-[104px] flex justify-end">
                    {item.transactionId ? (
                      <button
                        type="button"
                        onClick={() => router.push(`/transactions/${item.transactionId}/edit`)}
                        className="h-8 w-full inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
                      >
                        Transaction
                        <ArrowUpRight size={12} />
                      </button>
                    ) : (
                      <span className="text-[11px] font-medium text-slate-300 pr-2">No link</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Compact File Explorer for All Date Folders */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex flex-col gap-2.5 border-b border-slate-200 bg-slate-50/70 px-4 py-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-700">
              {openFolderDate && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenFolderDate(null);
                    setExplorerSearch('');
                  }}
                  className="h-8 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <ArrowLeft size={14} />
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpenFolderDate(null)}
                className={`h-8 flex items-center gap-1.5 rounded-lg px-2.5 text-xs transition-colors ${
                  !openFolderDate
                    ? 'bg-emerald-50 text-[#159A1D] font-bold border border-emerald-200/70'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <FolderOpen size={14} />
                Receipt Explorer
              </button>
              {openFolderDate && (
                <>
                  <ChevronRight size={14} className="text-slate-400" />
                  <span className="h-8 inline-flex items-center rounded-lg bg-emerald-50 border border-emerald-200/70 px-2.5 text-xs font-bold text-[#159A1D]">
                    {formatFolderLabel(openFolderDate)}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <SearchInput
                value={explorerSearch}
                onChange={(val) => {
                  setExplorerSearch(val);
                  setFolderPage(1);
                  setFilePage(1);
                }}
                placeholder="Search merchant or title..."
                className="w-full md:w-56"
              />

              {!openFolderDate && (
                <div className="inline-flex h-8 rounded-lg border border-slate-200 bg-white p-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setExplorerView('grid')}
                    className={`w-7 inline-flex items-center justify-center rounded-md transition-colors ${
                      explorerView === 'grid'
                        ? 'bg-emerald-50 text-[#159A1D]'
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                    title="Grid view"
                  >
                    <LayoutGrid size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setExplorerView('list')}
                    className={`w-7 inline-flex items-center justify-center rounded-md transition-colors ${
                      explorerView === 'list'
                        ? 'bg-emerald-50 text-[#159A1D]'
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                    title="Details list view"
                  >
                    <List size={14} />
                  </button>
                </div>
              )}

              {openFolderDate && (
                <button
                  type="button"
                  onClick={() => setFolderToDelete(openFolderDate)}
                  className="h-8 inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 shrink-0 transition-colors"
                >
                  <Trash2 size={13} />
                  Delete Folder
                </button>
              )}
            </div>
          </div>

          {!openFolderDate && (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-200/70">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-1">
                  <Calendar size={14} />
                  Date:
                </span>
                {(
                  [
                    { id: 'all', label: 'All Dates' },
                    { id: 'today', label: 'Today' },
                    { id: '7d', label: 'Last 7 Days' },
                    { id: '30d', label: 'Last 30 Days' },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setDatePreset(preset.id);
                      setCustomDate('');
                      setFolderPage(1);
                    }}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                      datePreset === preset.id
                        ? 'bg-[#159A1D] text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}

                <div className="w-48">
                  <DatePicker
                    value={customDate}
                    onChange={(val) => {
                      setCustomDate(val);
                      setDatePreset(val ? 'custom' : 'all');
                      setFolderPage(1);
                    }}
                    placeholder="Pick date"
                    className="!py-2 !text-xs"
                  />
                </div>
              </div>

              <span className="text-xs font-medium text-slate-400">
                {foldersPagination
                  ? `Showing ${filteredFolders.length} of ${foldersPagination.totalItems} folders`
                  : `Showing ${filteredFolders.length} folders`}
              </span>
            </div>
          )}
        </div>

        <div className="max-h-[380px] overflow-y-auto p-3.5 bg-white">
          {!openFolderDate ? (
            isFoldersLoading ? (
              <div className="py-12 flex justify-center">
                <Loader2 size={22} className="animate-spin text-[#159A1D]" />
              </div>
            ) : filteredFolders.length === 0 ? (
              <div className="py-12 text-center">
                <FolderOpen size={32} className="mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-500">
                  No date folders match your filter
                </p>
              </div>
            ) : explorerView === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {filteredFolders.map((folder) => (
                  <div
                    key={folder.date}
                    onClick={() => {
                      setOpenFolderDate(folder.date);
                      setExplorerSearch('');
                      setFilePage(1);
                    }}
                    className="group flex items-center justify-between gap-2.5 cursor-pointer rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5 transition-all hover:border-[#159A1D] hover:bg-emerald-50/40"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 border border-amber-200/60 text-amber-600 group-hover:bg-emerald-100/80 group-hover:border-emerald-200 group-hover:text-[#159A1D] transition-colors">
                        <Folder size={18} className="fill-current opacity-85" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {formatFolderLabel(folder.date)}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {folder.count} {folder.count === 1 ? 'file' : 'files'} •{' '}
                          <span className="font-semibold text-slate-700">
                            ${folder.total.toFixed(2)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFolderToDelete(folder.date);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-white transition-all shrink-0"
                      title="Delete folder"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <div className="min-w-[440px] divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                  <div className="grid grid-cols-[1.5fr_90px_110px_48px] bg-slate-50 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <span>Folder Date</span>
                    <span>Files</span>
                    <span className="text-right">Total</span>
                    <span />
                  </div>
                  {filteredFolders.map((folder) => (
                    <div
                      key={folder.date}
                      onClick={() => {
                        setOpenFolderDate(folder.date);
                        setExplorerSearch('');
                        setFilePage(1);
                      }}
                      className="grid grid-cols-[1.5fr_90px_110px_48px] items-center px-3.5 py-2.5 text-xs cursor-pointer hover:bg-emerald-50/40 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 font-bold text-slate-800 min-w-0">
                        <Folder size={16} className="text-amber-500 fill-amber-400/30 shrink-0" />
                        <span className="truncate">{formatFolderLabel(folder.date)}</span>
                      </div>
                      <span className="text-slate-500">
                        {folder.count} {folder.count === 1 ? 'file' : 'files'}
                      </span>
                      <span className="text-right font-bold text-slate-900">
                        ${folder.total.toFixed(2)}
                      </span>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFolderToDelete(folder.date);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete folder"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : isFolderFilesLoading ? (
            <div className="py-12 flex justify-center">
              <Loader2 size={22} className="animate-spin text-[#159A1D]" />
            </div>
          ) : openFolderFiles.length === 0 ? (
            <div className="py-12 text-center">
              <Receipt size={30} className="mx-auto text-slate-300 mb-2" />
              <p className="text-xs text-slate-500">No files in this folder.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {openFolderFiles.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setPreviewZoom(1);
                    setInspectReceipt(item);
                  }}
                  className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-3 transition-all hover:border-[#159A1D] hover:shadow-xs flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden">
                      {item.fileUrl && !item.isPdf ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.fileUrl}
                          alt={item.merchantName}
                          className="h-full w-full object-cover"
                        />
                      ) : item.isPdf ? (
                        <FileText size={20} className="text-rose-500" />
                      ) : (
                        <Receipt size={20} className="text-[#159A1D]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {item.merchantName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{item.fileName}</p>
                      <p className="text-[11px] font-bold text-[#159A1D] mt-0.5">
                        ${item.amount.toFixed(2)} • {item.categoryName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewZoom(1);
                        setInspectReceipt(item);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#159A1D] hover:bg-emerald-50"
                      title="Open receipt"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setReceiptToDelete(item);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete receipt"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Explorer Pagination Footer */}
        {(() => {
          const activeMeta = openFolderDate ? filesPagination : foldersPagination;
          const activePage = openFolderDate ? filePage : folderPage;
          const setActivePage = openFolderDate ? setFilePage : setFolderPage;
          if (!activeMeta || activeMeta.totalItems === 0) return null;

          return (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600">
              <span>
                Page <span className="font-bold text-slate-900">{activeMeta.currentPage}</span> of{' '}
                <span className="font-bold text-slate-900">{activeMeta.totalPages}</span> (
                {activeMeta.totalItems} {openFolderDate ? 'receipts' : 'folders'})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activePage <= 1}
                  onClick={() => setActivePage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!activeMeta.hasNextPage}
                  onClick={() => setActivePage((p) => p + 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* STEP 1 MODAL: Pre-Upload Preview & Confirm AI Processing */}
      {pendingFile && pendingPreviewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={closePendingModal}
        >
          <div
            className="relative flex flex-col w-full max-w-4xl h-[85vh] rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-white gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-slate-900 truncate">
                  Preview Receipt Before AI Scan
                </h4>
                <p className="text-xs text-slate-500 truncate">
                  {pendingFile.name} ({(pendingFile.size / (1024 * 1024)).toFixed(2)} MB)
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {(pendingFile.type === 'application/pdf' ||
                  pendingFile.name.toLowerCase().endsWith('.pdf')) && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))
                      }
                      disabled={pendingZoom <= 0.5}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <ZoomOut size={16} />
                    </button>
                    <span className="min-w-[44px] text-center text-xs font-bold text-slate-700">
                      {Math.round(pendingZoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))
                      }
                      disabled={pendingZoom >= 2.5}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <ZoomIn size={16} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={closePendingModal}
                  disabled={scanMutation.isPending}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 ml-1"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 overflow-auto p-4 flex items-center justify-center">
              {pendingFile.type === 'application/pdf' ||
              pendingFile.name.toLowerCase().endsWith('.pdf') ? (
                <div
                  style={{
                    width: `${Math.round(pendingZoom * 100)}%`,
                    height: `${Math.round(68 * pendingZoom)}vh`,
                  }}
                >
                  <PdfIframePreview
                    src={pendingPreviewUrl}
                    title="Receipt PDF Preview"
                    className="w-full h-full rounded-lg border border-slate-200 bg-white"
                  />
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={pendingPreviewUrl}
                  alt={pendingFile.name}
                  className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
                />
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-3.5">
              <p className="text-xs text-slate-500">
                Confirm to upload, optimize losslessly, and extract transaction details with AI.
              </p>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={closePendingModal}
                  disabled={scanMutation.isPending}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleStartAiScan}
                  disabled={scanMutation.isPending}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#159A1D] text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {scanMutation.isPending ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Scanning with AI...
                    </>
                  ) : (
                    <>
                      <Sparkles size={15} />
                      Confirm &amp; Scan with AI
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 MODAL: AI Review, Category Create/Select, Duplicate Check & Save */}
      {scanResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
          <div className="relative flex flex-col w-full max-w-5xl h-[88vh] rounded-2xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-white gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles size={17} className="text-[#159A1D] shrink-0" />
                <h4 className="text-sm font-bold text-slate-900 truncate">
                  Review AI Extracted Receipt &amp; Confirm Transaction
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setScanResult(null)}
                disabled={confirmMutation.isPending}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] overflow-hidden">
              {/* Left Receipt Preview */}
              <div className="bg-slate-100 flex flex-col overflow-hidden">
                {scanResult.receipt.isPdf && (
                  <div className="flex items-center justify-end gap-1.5 px-3 py-2 border-b border-slate-200 bg-white/80">
                    <button
                      type="button"
                      onClick={() =>
                        setReviewZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))
                      }
                      className="p-1 rounded text-slate-600 hover:bg-slate-100"
                    >
                      <ZoomOut size={15} />
                    </button>
                    <span className="text-xs font-bold text-slate-700 min-w-[42px] text-center">
                      {Math.round(reviewZoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setReviewZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))
                      }
                      className="p-1 rounded text-slate-600 hover:bg-slate-100"
                    >
                      <ZoomIn size={15} />
                    </button>
                  </div>
                )}
                <div className="flex-1 overflow-auto p-4 flex items-center justify-center">
                  {scanResult.receipt.fileUrl &&
                    (scanResult.receipt.isPdf ? (
                      <div
                        style={{
                          width: `${Math.round(reviewZoom * 100)}%`,
                          height: `${Math.round(66 * reviewZoom)}vh`,
                        }}
                      >
                        <PdfIframePreview
                          src={scanResult.receipt.fileUrl}
                          title="Scanned Receipt PDF"
                          className="w-full h-full rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={scanResult.receipt.fileUrl}
                        alt={reviewMerchant}
                        className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
                      />
                    ))}
                </div>
              </div>

              {/* Right Editable AI Details */}
              <div className="border-t lg:border-t-0 lg:border-l border-slate-200 bg-white p-5 overflow-y-auto space-y-4">
                {(scanResult.isDuplicate || scanResult.duplicateReason) && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 space-y-2">
                    <div className="flex items-start gap-2 text-amber-800">
                      <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold">Possible Duplicate Detected</p>
                        <p className="text-xs text-amber-700 mt-0.5">
                          {scanResult.duplicateReason}
                        </p>
                      </div>
                    </div>
                    {scanResult.matchedTransaction && (
                      <button
                        type="button"
                        onClick={() => {
                          const txId = scanResult.matchedTransaction!.id;
                          setScanResult(null);
                          router.push(`/transactions/${txId}/edit`);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                      >
                        View Existing Transaction
                        <ArrowUpRight size={13} />
                      </button>
                    )}
                  </div>
                )}

                <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <AlertTriangle size={15} className="text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-800 leading-relaxed">
                        <span className="font-bold">Verify AI-extracted details:</span> Please review the merchant, amount, date, category, and notes before saving.
                      </p>
                    </div>
                    {scanResult.extracted.confidence && (
                      <span
                        className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                          scanResult.extracted.confidence.level === 'high'
                            ? 'bg-emerald-50 text-[#159A1D] border-emerald-200'
                            : scanResult.extracted.confidence.level === 'medium'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        AI: {scanResult.extracted.confidence.level}
                        {scanResult.extracted.confidence.score !== null
                          ? ` (${scanResult.extracted.confidence.score}%)`
                          : ''}
                      </span>
                    )}
                  </div>
                  {scanResult.extracted.confidence?.reason && (
                    <p className="text-[11px] text-amber-700/90 pl-6 leading-snug">
                      {scanResult.extracted.confidence.reason}
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Merchant / Title
                    </label>
                    <input
                      type="text"
                      value={reviewMerchant}
                      onChange={(e) => setReviewMerchant(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#159A1D] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Amount ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={reviewAmount}
                        onChange={(e) => setReviewAmount(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-[#159A1D] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Receipt Date
                      </label>
                      <DatePicker
                        value={reviewDate}
                        onChange={setReviewDate}
                        className="!py-2.5 !text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Receipt Time
                      </label>
                      <input
                        type="time"
                        value={reviewTime}
                        onChange={(e) => setReviewTime(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#159A1D] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Transaction Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['expense', 'income'] as const).map((t) => {
                        const isSelected = reviewType === t;
                        const activeStyle =
                          t === 'expense'
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-[#159A1D] bg-emerald-50 text-[#159A1D]';
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setReviewType(t);
                              setReviewCategoryId('');
                            }}
                            className={`rounded-xl border py-2 text-xs font-bold capitalize transition-colors ${
                              isSelected
                                ? activeStyle
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Category Select OR Create New Category */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700">Category</label>
                      {!createSuggestedCat && (
                        <button
                          type="button"
                          onClick={() => {
                            setCreateSuggestedCat(true);
                            if (!suggestedCatName) {
                              setSuggestedCatName(
                                scanResult.extracted.suggestedNewCategory?.name || ''
                              );
                            }
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#159A1D] hover:underline"
                        >
                          <PlusCircle size={12} />
                          Create New Category
                        </button>
                      )}
                    </div>

                    {createSuggestedCat ? (
                      <div className="space-y-2 rounded-lg border border-emerald-200 bg-white p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-600 tracking-normal">
                            New{' '}
                            <span
                              className={`font-bold ${
                                reviewType === 'expense' ? 'text-rose-600' : 'text-[#159A1D]'
                              }`}
                            >
                              {reviewType}
                            </span>{' '}
                            category will be created &amp; saved
                          </span>
                          <button
                            type="button"
                            onClick={() => setCreateSuggestedCat(false)}
                            className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 shrink-0"
                          >
                            Use Existing
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={suggestedCatColor}
                            onChange={(e) => setSuggestedCatColor(e.target.value)}
                            className="h-9 w-10 rounded-lg border border-slate-200 p-0.5 cursor-pointer"
                          />
                          <input
                            type="text"
                            value={suggestedCatName}
                            onChange={(e) => setSuggestedCatName(e.target.value)}
                            placeholder="New category name"
                            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#159A1D] focus:outline-none"
                          />
                        </div>
                      </div>
                    ) : (
                      <select
                        value={reviewCategoryId}
                        onChange={(e) => setReviewCategoryId(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#159A1D] focus:outline-none"
                      >
                        <option value="">Select {reviewType} category...</option>
                        {categoriesForReviewType.map((cat) => (
                          <option key={cat.id} value={String(cat.id)}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Payment Method
                    </label>
                    <PaymentMethodSelect
                      value={reviewPaymentMethod}
                      onChange={setReviewPaymentMethod}
                      placeholder="Select or type payment method..."
                      compact
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Notes</label>
                    <textarea
                      rows={6}
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      placeholder="Account name, transaction ID, subtotal/tax/discount breakdown..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs leading-relaxed text-slate-900 focus:border-[#159A1D] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setScanResult(null);
                      setDuplicateConfirmStep(false);
                    }}
                    disabled={confirmMutation.isPending}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Discard
                  </button>

                  {(scanResult.isDuplicate || scanResult.duplicateReason) && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-700">
                      <AlertTriangle size={13} />
                      {duplicateConfirmStep ? 'Confirm again to save' : 'Duplicate detected'}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={handleConfirmAndSave}
                    disabled={confirmMutation.isPending}
                    className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold text-white disabled:opacity-60 transition-colors ${
                      scanResult.isDuplicate && duplicateConfirmStep
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : scanResult.isDuplicate
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-[#159A1D] hover:bg-emerald-700'
                    }`}
                  >
                    {confirmMutation.isPending ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        {scanResult.isDuplicate ? (
                          <AlertTriangle size={15} />
                        ) : (
                          <CheckCircle2 size={15} />
                        )}
                        {scanResult.isDuplicate
                          ? duplicateConfirmStep
                            ? 'Confirm Again & Save Duplicate'
                            : 'Save Anyway'
                          : 'Confirm & Save Transaction'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Receipts Listing Modal */}
      {isDuplicatesModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => setIsDuplicatesModalOpen(false)}
        >
          <div
            className="flex flex-col w-full max-w-2xl max-h-[82vh] rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <AlertTriangle size={17} />
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    Duplicate Receipts ({duplicateReceipts.length})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Receipts flagged as exact hash or similar transaction matches
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDuplicatesModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {duplicateReceipts.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  No duplicate receipts detected.
                </p>
              ) : (
                duplicateReceipts.map((dup) => (
                  <div
                    key={dup.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-rose-100 bg-rose-50/30 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {dup.merchantName}
                        </p>
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                          Duplicate
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {dup.categoryName} • {formatFolderLabel(dup.folderDate)} • ${dup.amount.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setIsDuplicatesModalOpen(false);
                          setPreviewZoom(1);
                          setInspectReceipt(dup);
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Preview
                      </button>
                      {dup.duplicateOfTransactionId && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsDuplicatesModalOpen(false);
                            router.push(`/transactions/${dup.duplicateOfTransactionId}/edit`);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          Original Txn
                          <ArrowUpRight size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Existing Receipt Preview Modal */}
      {inspectReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={() => setInspectReceipt(null)}
        >
          <div
            className="relative flex flex-col w-full max-w-5xl h-[86vh] rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-white gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-slate-900 truncate">
                  {inspectReceipt.merchantName}
                </h4>
                <p className="text-xs text-slate-500 truncate">{inspectReceipt.fileName}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {inspectReceipt.isPdf && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))
                      }
                      disabled={previewZoom <= 0.5}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <ZoomOut size={16} />
                    </button>
                    <span className="min-w-[44px] text-center text-xs font-bold text-slate-700">
                      {Math.round(previewZoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))
                      }
                      disabled={previewZoom >= 2.5}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <ZoomIn size={16} />
                    </button>
                    {previewZoom !== 1 && (
                      <button
                        type="button"
                        onClick={() => setPreviewZoom(1)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                      >
                        <RotateCcw size={15} />
                      </button>
                    )}
                    <div className="w-px h-5 bg-slate-200 mx-1" />
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setInspectReceipt(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] overflow-hidden">
              <div className="bg-slate-100 overflow-auto p-4 flex items-center justify-center">
                {inspectReceipt.fileUrl ? (
                  inspectReceipt.isPdf ? (
                    <div
                      style={{
                        width: `${Math.round(previewZoom * 100)}%`,
                        height: `${Math.round(70 * previewZoom)}vh`,
                      }}
                    >
                      <PdfIframePreview
                        src={inspectReceipt.fileUrl}
                        title="Receipt PDF"
                        className="w-full h-full rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={inspectReceipt.fileUrl}
                      alt={inspectReceipt.merchantName}
                      className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
                    />
                  )
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center max-w-xs">
                    <Receipt size={40} className="mx-auto text-[#159A1D] mb-3" />
                    <p className="text-sm font-bold text-slate-800">No Preview Available</p>
                  </div>
                )}
              </div>

              <div className="border-t lg:border-t-0 lg:border-l border-slate-200 bg-white p-5 overflow-y-auto space-y-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#159A1D]">
                    <Sparkles size={13} />
                    Receipt Details
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatFolderLabel(inspectReceipt.folderDate)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs">
                  <div>
                    <p className="text-slate-400 font-medium">Amount</p>
                    <p className="text-base font-black text-slate-900 mt-0.5">
                      ${inspectReceipt.amount.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-medium">Receipt Date</p>
                    <p className="text-sm font-bold text-slate-800 mt-0.5">
                      {formatFolderLabel(inspectReceipt.folderDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-medium">Category</p>
                    <p className="text-sm font-bold text-slate-800 mt-0.5">
                      {inspectReceipt.categoryName}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-medium">Type</p>
                    <p className="text-sm font-bold capitalize text-slate-800 mt-0.5">
                      {inspectReceipt.type}
                    </p>
                  </div>
                </div>

                {inspectReceipt.lineItems && inspectReceipt.lineItems.length > 0 && (
                  <div>
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Line Items
                    </h5>
                    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {inspectReceipt.lineItems.map((li, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between px-3 py-2 text-xs"
                        >
                          <span className="text-slate-700 font-medium">
                            {li.qty}× {li.name}
                          </span>
                          <span className="font-bold text-slate-900">
                            ${li.price.toFixed(2)}
                          </span>
                        </div>
                      ))}
                      {inspectReceipt.taxAmount !== null && inspectReceipt.taxAmount > 0 && (
                        <div className="flex items-center justify-between px-3 py-2 text-xs bg-slate-50">
                          <span className="text-slate-500">Tax</span>
                          <span className="font-semibold text-slate-700">
                            ${inspectReceipt.taxAmount.toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {inspectReceipt.transactionId && (
                  <button
                    type="button"
                    onClick={() => {
                      const txId = inspectReceipt.transactionId!;
                      setInspectReceipt(null);
                      router.push(`/transactions/${txId}/edit`);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#159A1D] px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
                  >
                    Go to Transaction
                    <ArrowUpRight size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Folder Confirmation */}
      {folderToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-text-primary">Delete Receipt Folder?</h3>
            <p className="mt-2 text-sm text-text-secondary">
              This will permanently delete all receipt images in the{' '}
              <span className="font-semibold text-text-primary">
                {formatFolderLabel(folderToDelete)}
              </span>{' '}
              folder. Your financial transactions will <strong className="text-text-primary">not</strong> be deleted unless you choose to delete them as well.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setFolderToDelete(null)}
                disabled={deleteFolderMutation.isPending}
                className="rounded-lg border border-border-subtle px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-hover"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDeleteFolder(false)}
                disabled={deleteFolderMutation.isPending}
                className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                Delete Folder Only
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDeleteFolder(true)}
                disabled={deleteFolderMutation.isPending}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Delete Folder &amp; Transactions
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Single Receipt Confirmation */}
      {receiptToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-text-primary">Delete Receipt?</h3>
            <p className="mt-2 text-sm text-text-secondary">
              Remove &ldquo;{receiptToDelete.fileName}&rdquo; from your receipt collection?
              {receiptToDelete.transactionId
                ? ' Your associated financial transaction will not be deleted unless you choose to delete it.'
                : ' No financial transaction is linked to this receipt.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReceiptToDelete(null)}
                disabled={deleteReceiptMutation.isPending}
                className="rounded-lg border border-border-subtle px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-hover"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDeleteReceipt(false)}
                disabled={deleteReceiptMutation.isPending}
                className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                Delete Receipt Only
              </button>
              {receiptToDelete.transactionId && (
                <button
                  type="button"
                  onClick={() => handleConfirmDeleteReceipt(true)}
                  disabled={deleteReceiptMutation.isPending}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  Delete Receipt &amp; Transaction
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Upload Blocked Modal with Matching Transaction List */}
      {duplicateBlockedInfo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setDuplicateBlockedInfo(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <AlertTriangle size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-slate-900">Duplicate Receipt</h3>
                <p className="mt-1 text-sm text-slate-600">{duplicateBlockedInfo.message}</p>
              </div>
              <button
                type="button"
                onClick={() => setDuplicateBlockedInfo(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            {duplicateBlockedInfo.transactions.length > 0 ? (
              <div className="mt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Matching Transaction(s)
                </p>
                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {duplicateBlockedInfo.transactions.map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => {
                        setDuplicateBlockedInfo(null);
                        router.push(`/transactions/${tx.id}`);
                      }}
                      className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left hover:border-[#159A1D] hover:bg-emerald-50/40 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{tx.title}</p>
                        <p className="text-xs text-slate-500 capitalize">
                          {formatFolderLabel(tx.date)} &bull; {tx.type}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-sm font-black text-slate-900">
                          ${Number(tx.amount || 0).toFixed(2)}
                        </span>
                        <ArrowUpRight size={15} className="text-[#159A1D]" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-slate-500">
                This receipt is already stored in your Receipt Manager.
              </p>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setDuplicateBlockedInfo(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
