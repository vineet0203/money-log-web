"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, UploadCloud, X, ArrowLeft, Loader2, Info, FileText, Eye, ZoomIn, ZoomOut, RotateCcw, AlertTriangle } from 'lucide-react';
import api from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/DatePicker';
import { Select } from '@/components/ui/Select';
import { PaymentMethodSelect } from '@/components/ui/PaymentMethodSelect';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import PdfIframePreview from '@/components/common/PdfIframePreview';
import { useAppData } from '@/providers/AppDataProvider';
import { useGetCategories } from '@/hooks/queries/categories';
import { useCreateTransaction, useUpdateTransaction } from '@/hooks/queries/transactions';
import { useSnackbar } from 'notistack';
import { MAX_UPLOAD_SIZE_LABEL, RECEIPT_ACCEPT_ATTR, validateUploadFile } from '@/lib/uploadValidation';
import { z } from 'zod';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const transactionSchema = z.object({
  type: z.enum(['expense', 'income']),
  title: z.string().min(1, "Title is required"),
  amount: z.string().min(1, "Amount is required").refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Amount must be greater than 0"),
  date: z.string().min(1, "Date is required"),
  receiptTime: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  paymentMethod: z.string().max(100).optional(),
  notes: z.string().optional()
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

interface AddTransactionFormProps {
  transaction?: any; // If provided, renders in edit mode
  onSuccess?: () => void;
  onCancel?: () => void;
  isModal?: boolean;
}

export default function AddTransactionForm({
  transaction,
  onSuccess,
  onCancel,
  isModal = false,
}: AddTransactionFormProps) {
  const router = useRouter();
  const { setHeaderData } = useAppData();
  const { enqueueSnackbar } = useSnackbar();

  const isEdit = Boolean(transaction?.id);
  const isSubscriptionLinked = Boolean(transaction?.subscription_id);

  const createTxMutation = useCreateTransaction();
  const updateTxMutation = useUpdateTransaction();

  const isSubmitting = createTxMutation.isPending || updateTxMutation.isPending;

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(transaction?.receipt_url || null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(1);

  const openPreviewModal = () => {
    setPreviewZoom(1);
    setIsPreviewModalOpen(true);
  };
  const [removeReceipt, setRemoveReceipt] = useState<boolean>(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState<boolean>(false);
  const [pendingFormData, setPendingFormData] = useState<FormData | null>(null);
  const [pendingSummary, setPendingSummary] = useState<{ title: string; amount: string; type: string } | null>(null);
  const [duplicateModalInfo, setDuplicateModalInfo] = useState<{
    formData: FormData;
    isEdit: boolean;
    matchedTransaction: { id: number | null; title: string; amount: number; date: string } | null;
  } | null>(null);
  const [markAsDuplicate, setMarkAsDuplicate] = useState(true);
  const [isCheckingHash, setIsCheckingHash] = useState(false);
  const [duplicateReceiptMatch, setDuplicateReceiptMatch] = useState<{
    id: number | null;
    title: string;
    amount: number;
    date: string;
  } | null>(null);

  const formatInitialDate = (dateVal?: any) => {
    if (!dateVal) return new Date().toISOString().split('T')[0];
    if (typeof dateVal === 'string') {
      return dateVal.split('T')[0].split(' ')[0];
    }
    if (dateVal instanceof Date) {
      return dateVal.toISOString().split('T')[0];
    }
    return new Date().toISOString().split('T')[0];
  };

  const formatInitialTime = (timeVal?: any) => {
    if (typeof timeVal === 'string' && /^\d{1,2}:\d{2}/.test(timeVal.trim())) {
      const [hh, mm] = timeVal.trim().split(':');
      return `${hh.padStart(2, '0')}:${mm.padStart(2, '0')}`;
    }
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  };

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: (transaction?.type === 'income' ? 'income' : 'expense') as 'expense' | 'income',
      title: transaction?.title || '',
      amount: transaction?.amount !== undefined ? String(transaction.amount) : '',
      date: formatInitialDate(transaction?.date),
      receiptTime: formatInitialTime(transaction?.receipt_time),
      category: transaction?.category_id ? String(transaction.category_id) : '',
      paymentMethod: transaction?.payment_method || '',
      notes: transaction?.description || transaction?.notes || '',
    },
  });

  const selectedType = watch('type');
  const selectedCategory = watch('category');
  const { data: categories = [] } = useGetCategories(selectedType);

  useEffect(() => {
    if (
      selectedCategory &&
      categories.length > 0 &&
      !categories.some((c) => c.id.toString() === selectedCategory)
    ) {
      setValue('category', '');
    }
  }, [selectedType, categories, selectedCategory, setValue]);

  // Re-sync form default values if the transaction prop changes
  useEffect(() => {
    if (transaction) {
      reset({
        type: (transaction.type === 'income' ? 'income' : 'expense') as 'expense' | 'income',
        title: transaction.title || '',
        amount: transaction.amount !== undefined ? String(transaction.amount) : '',
        date: formatInitialDate(transaction.date),
        receiptTime: formatInitialTime(transaction.receipt_time),
        category: transaction.category_id ? String(transaction.category_id) : '',
        notes: transaction.description || transaction.notes || '',
      });
      setPreviewUrl(transaction.receipt_url || null);
      setFile(null);
      setRemoveReceipt(false);
    }
  }, [transaction, reset]);

  useEffect(() => {
    if (!isModal) {
      if (isEdit) {
        setHeaderData("Edit Transaction", "Update transaction details.", true);
      } else {
        setHeaderData("Add Transaction", "Log a new income or expense.", true);
      }
    }
  }, [setHeaderData, isModal, isEdit]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const validationError = validateUploadFile(selected, { allowPdf: true });
    if (validationError) {
      enqueueSnackbar(validationError, { variant: 'error' });
      e.target.value = '';
      return;
    }

    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setRemoveReceipt(false);
    setDuplicateReceiptMatch(null);
    setIsCheckingHash(true);
    try {
      const checkData = new FormData();
      checkData.append('receipt', selected);
      if (isEdit && transaction?.id) {
        checkData.append('exclude_transaction_id', String(transaction.id));
      }
      const { data: checkRes } = await api.post('/transactions/check-receipt-hash', checkData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (checkRes?.isDuplicate) {
        setDuplicateReceiptMatch(
          checkRes.matchedTransaction || {
            id: null,
            title: 'Existing receipt',
            amount: 0,
            date: '',
          }
        );
        enqueueSnackbar('Duplicate receipt detected. Save is disabled.', { variant: 'warning' });
      }
    } catch {
      // Final submit check on backend still enforces duplicate protection
    } finally {
      setIsCheckingHash(false);
    }
  };

  const handleRemoveReceipt = () => {
    setFile(null);
    setPreviewUrl(null);
    setDuplicateReceiptMatch(null);
    if (isEdit && transaction?.receipt_url) {
      setRemoveReceipt(true);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      router.push('/transactions');
    }
  };

  const onSubmit = async (data: TransactionFormValues) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('amount', isSubscriptionLinked ? String(transaction.amount) : data.amount);
    formData.append('type', isSubscriptionLinked ? transaction.type : data.type);
    formData.append('date', isSubscriptionLinked ? formatInitialDate(transaction.date) : data.date);
    if (data.receiptTime) {
      formData.append('receipt_time', data.receiptTime);
    }
    if (data.category) {
      formData.append('category_id', data.category);
    }
    if (data.paymentMethod !== undefined) {
      formData.append('payment_method', data.paymentMethod.trim());
    }
    if (data.notes !== undefined) {
      formData.append('description', data.notes);
    }

    if (file) {
      formData.append('receipt', file);
      setIsCheckingHash(true);
      try {
        const checkData = new FormData();
        checkData.append('receipt', file);
        if (isEdit && transaction?.id) {
          checkData.append('exclude_transaction_id', String(transaction.id));
        }
        const { data: checkRes } = await api.post('/transactions/check-receipt-hash', checkData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (checkRes?.isDuplicate) {
          setDuplicateReceiptMatch(
            checkRes.matchedTransaction || {
              id: null,
              title: 'Existing receipt',
              amount: 0,
              date: '',
            }
          );
          enqueueSnackbar('Duplicate receipt cannot be saved. Remove or replace the receipt.', {
            variant: 'error',
          });
          setIsCheckingHash(false);
          return;
        }
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          'Could not verify receipt for duplicates. Please try again.';
        enqueueSnackbar(msg, { variant: 'error' });
        return;
      } finally {
        setIsCheckingHash(false);
      }
    } else if (isEdit && removeReceipt) {
      formData.append('remove_receipt', 'true');
    }

    if (isEdit && transaction?.id) {
      setPendingFormData(formData);
      setPendingSummary({
        title: data.title,
        amount: data.amount,
        type: data.type,
      });
      setIsConfirmOpen(true);
      return;
    }

    createTxMutation.mutate(formData, {
      onSuccess: (res: any) => {
        if (res?.duplicateWarning) {
          enqueueSnackbar(
            `Transaction saved — ${res.duplicateWarning}`,
            { variant: 'warning' }
          );
        } else {
          enqueueSnackbar('Transaction created successfully', { variant: 'success' });
        }
        if (onSuccess) {
          onSuccess();
        } else {
          router.push('/transactions');
        }
      },
      onError: (err: any) => {
        const msg =
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          'Failed to create transaction';
        enqueueSnackbar(msg, { variant: 'error' });
      },
    });
  };

  const handleConfirmUpdate = () => {
    if (!pendingFormData || !transaction?.id) return;
    updateTxMutation.mutate(
      { id: transaction.id, formData: pendingFormData },
      {
        onSuccess: () => {
          setIsConfirmOpen(false);
          setPendingFormData(null);
          setPendingSummary(null);
          enqueueSnackbar('Transaction updated successfully', { variant: 'success' });
          if (onSuccess) {
            onSuccess();
          } else {
            router.push('/transactions');
          }
        },
        onError: (err: any) => {
          const msg =
            err?.response?.data?.error ||
            err?.response?.data?.message ||
            'Failed to update transaction';
          enqueueSnackbar(msg, { variant: 'error' });
          setIsConfirmOpen(false);
        },
      }
    );
  };

  const isPdf = previewUrl?.toLowerCase().includes('.pdf') || file?.type === 'application/pdf';

  return (
    <div className={isModal ? 'w-full' : 'space-y-6'}>
      <div
        className={`bg-white rounded-2xl overflow-hidden ${
          isModal ? 'border-0 shadow-none' : 'shadow-sm border border-slate-100'
        }`}
      >
        <div className="flex flex-col md:flex-row">
          {/* Form Side */}
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="w-full md:w-2/3 flex flex-col border-b md:border-b-0 md:border-r border-slate-100"
          >
            <div className={isModal ? 'p-6 space-y-5' : 'p-8 space-y-6'}>
              {/* Subscription Lock Notice */}
              {isSubscriptionLinked && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                  <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-800 leading-relaxed font-medium">
                    <span className="font-bold">Linked to subscription:</span> Amount,
                    date, and transaction type are locked to maintain recurrence schedule
                    integrity. You can edit the description, category, and receipt. To reverse this
                    payment, use <strong>Undo Payment</strong> from the subscription details.
                  </div>
                </div>
              )}

              {/* Type Selection */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  Transaction Type {isSubscriptionLinked && <span className="text-xs text-slate-400 font-normal">(Locked)</span>}
                </label>
                <div className="flex gap-3">
                  <label
                    className={`flex-1 flex items-center gap-2.5 px-3.5 py-2.5 border rounded-xl transition-colors ${
                      isSubscriptionLinked
                        ? 'opacity-60 bg-slate-50 border-slate-200 cursor-not-allowed'
                        : selectedType === 'expense'
                        ? 'border-rose-300 bg-rose-50/70 cursor-pointer'
                        : 'border-slate-200 cursor-pointer hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      value="expense"
                      disabled={isSubscriptionLinked}
                      {...register('type')}
                      className="w-4 h-4 accent-rose-600 text-rose-600 focus:ring-rose-500 disabled:cursor-not-allowed"
                    />
                    <span className={`font-bold text-sm ${selectedType === 'expense' ? 'text-rose-700' : 'text-slate-700'}`}>
                      Expense
                    </span>
                  </label>
                  <label
                    className={`flex-1 flex items-center gap-2.5 px-3.5 py-2.5 border rounded-xl transition-colors ${
                      isSubscriptionLinked
                        ? 'opacity-60 bg-slate-50 border-slate-200 cursor-not-allowed'
                        : selectedType === 'income'
                        ? 'border-emerald-300 bg-emerald-50/70 cursor-pointer'
                        : 'border-slate-200 cursor-pointer hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      value="income"
                      disabled={isSubscriptionLinked}
                      {...register('type')}
                      className="w-4 h-4 accent-[#159A1D] text-[#159A1D] focus:ring-[#159A1D] disabled:cursor-not-allowed"
                    />
                    <span className={`font-bold text-sm ${selectedType === 'income' ? 'text-[#159A1D]' : 'text-slate-700'}`}>
                      Income
                    </span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Input
                    label="Title / Description"
                    type="text"
                    required={true}
                    placeholder="e.g. Office Rent"
                    error={errors.title?.message}
                    {...register('title')}
                  />
                </div>

                <div>
                  <Input
                    label={isSubscriptionLinked ? "Amount ($) - Locked" : "Amount ($)"}
                    type="number"
                    step="0.01"
                    min="0"
                    required={true}
                    disabled={isSubscriptionLinked}
                    placeholder="0.00"
                    error={errors.amount?.message}
                    className={isSubscriptionLinked ? "bg-slate-100 text-slate-500 cursor-not-allowed" : ""}
                    {...register('amount')}
                  />
                </div>

                <div>
                  <Controller
                    control={control}
                    name="date"
                    render={({ field }) => (
                      <DatePicker
                        label={isSubscriptionLinked ? "Date - Locked" : "Date"}
                        value={field.value}
                        required={true}
                        disabled={isSubscriptionLinked}
                        onChange={field.onChange}
                        error={errors.date?.message}
                      />
                    )}
                  />
                </div>

                <div>
                  <Input
                    label="Time"
                    type="time"
                    disabled={isSubscriptionLinked}
                    className={isSubscriptionLinked ? "bg-slate-100 text-slate-500 cursor-not-allowed" : ""}
                    {...register('receiptTime')}
                  />
                </div>

                <div className="md:col-span-2">
                  <Controller
                    control={control}
                    name="category"
                    render={({ field }) => (
                      <Select
                        label="Category"
                        value={field.value}
                        required={true}
                        onChange={field.onChange}
                        placeholder="Select a category"
                        options={categories.map((c) => ({
                          value: c.id.toString(),
                          label: c.name,
                        }))}
                        error={errors.category?.message}
                      />
                    )}
                  />
                </div>

                <div className="md:col-span-2">
                  <Controller
                    control={control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <PaymentMethodSelect
                        label="Payment Method"
                        value={field.value || ''}
                        onChange={field.onChange}
                        placeholder="Select or enter payment method (optional)"
                        error={errors.paymentMethod?.message}
                      />
                    )}
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">Notes</label>
                  <textarea
                    rows={4}
                    placeholder="Optional notes..."
                    {...register('notes')}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D] text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 font-medium shadow-xs resize-none custom-scrollbar"
                  />
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 mt-auto">
              <Button
                variant="secondary"
                type="button"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="gap-2"
              >
                <ArrowLeft size={17} />
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || isCheckingHash || Boolean(duplicateReceiptMatch)}
                className="gap-2"
              >
                {isSubmitting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <CheckCircle size={17} />
                )}
                {isCheckingHash
                  ? 'Verifying...'
                  : isSubmitting
                  ? 'Saving...'
                  : isEdit
                  ? 'Save Changes'
                  : 'Save Transaction'}
              </Button>
            </div>
          </form>

          {/* Receipt Upload Side */}
          <div className="w-full md:w-1/3 bg-slate-50 p-6 flex flex-col">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Attach Receipt (Optional)</h3>

            {!previewUrl ? (
              <div className="flex-1 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-6 text-center bg-white hover:bg-slate-50 transition-colors cursor-pointer relative min-h-[200px]">
                <UploadCloud className="mx-auto text-[#159A1D] mb-3" size={32} />
                <p className="text-sm text-slate-900 font-semibold mb-1">Click to upload</p>
                <p className="text-xs text-[#849AB4]">JPG, PNG, WEBP, HEIC, PDF (max {MAX_UPLOAD_SIZE_LABEL})</p>
                <input
                  type="file"
                  className="hidden"
                  accept={RECEIPT_ACCEPT_ATTR}
                  id="tx-receipt-upload"
                  onChange={handleFileChange}
                />
                <label htmlFor="tx-receipt-upload" className="absolute inset-0 cursor-pointer"></label>
              </div>
            ) : (
              <div className="flex flex-col flex-1">
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between mb-3 shadow-sm">
                  <span className="text-xs font-semibold text-slate-800 truncate pr-3">
                    {file?.name || 'Attached Receipt'}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={openPreviewModal}
                      className="p-1.5 text-slate-500 hover:text-[#159A1D] rounded-lg hover:bg-emerald-50 transition-colors"
                      title="Preview receipt"
                      aria-label="Preview receipt"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveReceipt}
                      className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                      title="Remove receipt"
                      aria-label="Remove receipt"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
                <div className="flex-1 relative w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50/40 min-h-[280px]">
                  {isPdf ? (
                    <div className="absolute inset-0 w-full h-full bg-white">
                      <PdfIframePreview
                        src={previewUrl}
                        title="Receipt PDF Preview"
                        className="w-full h-full border-0 bg-white"
                      />
                      <button
                        type="button"
                        onClick={openPreviewModal}
                        className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/75 text-white text-xs font-semibold hover:bg-slate-900 transition-colors shadow-sm"
                        title="Open full PDF preview"
                      >
                        <Eye size={13} />
                        Expand
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={openPreviewModal}
                      className="group absolute inset-0 w-full h-full flex items-center justify-center p-2 cursor-zoom-in"
                      title="Click to preview full receipt"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewUrl}
                        alt="Receipt preview"
                        className="w-full h-full object-contain rounded-lg transition-transform duration-200 group-hover:scale-[1.01]"
                      />
                    </button>
                  )}
                </div>
                {duplicateReceiptMatch && (
                  <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                    <div className="flex items-start gap-2">
                      <AlertTriangle size={15} className="mt-0.5 shrink-0 text-rose-600" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-rose-900">Duplicate Receipt Detected</p>
                        <p className="mt-0.5">
                          This receipt is already stored
                          {duplicateReceiptMatch.title
                            ? ` ("${duplicateReceiptMatch.title}")`
                            : ''}
                          . Remove or replace it to save.
                        </p>
                        {duplicateReceiptMatch.id && (
                          <button
                            type="button"
                            onClick={() => router.push(`/transactions/${duplicateReceiptMatch.id}`)}
                            className="mt-1.5 font-bold text-rose-700 underline hover:text-rose-900"
                          >
                            View existing transaction
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {isEdit && (
        <ConfirmDialog
          isOpen={isConfirmOpen}
          onClose={() => {
            if (!updateTxMutation.isPending) {
              setIsConfirmOpen(false);
            }
          }}
          onConfirm={handleConfirmUpdate}
          title="Save Changes?"
          description={
            <div className="space-y-3 mt-1">
              <p className="text-slate-600 text-sm">
                Are you sure you want to save the updated details for this transaction?
              </p>
              {pendingSummary && (
                <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl space-y-1.5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Title:</span>
                    <span className="font-bold text-slate-800">{pendingSummary.title}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Type:</span>
                    <span
                      className={`font-bold capitalize ${
                        pendingSummary.type === 'income' ? 'text-emerald-600' : 'text-slate-800'
                      }`}
                    >
                      {pendingSummary.type}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Amount:</span>
                    <span
                      className={`font-black ${
                        pendingSummary.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                      }`}
                    >
                      {pendingSummary.type === 'income' ? '+' : '-'}$
                      {parseFloat(pendingSummary.amount || '0').toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          }
          confirmText="Save Changes"
          cancelText="Cancel"
          variant="primary"
          isLoading={updateTxMutation.isPending}
        />
      )}

      {isPreviewModalOpen && previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={() => setIsPreviewModalOpen(false)}
        >
          <div
            className="relative flex flex-col w-full max-w-4xl h-[85vh] rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white gap-3">
              <span className="text-sm font-bold text-slate-900 truncate pr-2">
                {file?.name || 'Receipt Preview'}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {isPdf && (
                  <>
                    <button
                      type="button"
                      onClick={() => setPreviewZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                      disabled={previewZoom <= 0.5}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 transition-colors"
                      title="Zoom out"
                      aria-label="Zoom out"
                    >
                      <ZoomOut size={17} />
                    </button>
                    <span className="min-w-[46px] text-center text-xs font-bold text-slate-700">
                      {Math.round(previewZoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                      disabled={previewZoom >= 2.5}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 transition-colors"
                      title="Zoom in"
                      aria-label="Zoom in"
                    >
                      <ZoomIn size={17} />
                    </button>
                    {previewZoom !== 1 && (
                      <button
                        type="button"
                        onClick={() => setPreviewZoom(1)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        title="Reset zoom"
                        aria-label="Reset zoom"
                      >
                        <RotateCcw size={15} />
                      </button>
                    )}
                    <div className="w-px h-5 bg-slate-200 mx-1" />
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  aria-label="Close preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 overflow-auto p-3">
              <div className="min-h-full min-w-full flex items-center justify-center">
                {isPdf ? (
                  <div
                    className="w-full h-[74vh] origin-top transition-transform duration-150"
                    style={{
                      width: `${Math.round(previewZoom * 100)}%`,
                      height: `${Math.round(74 * previewZoom)}vh`,
                    }}
                  >
                    <PdfIframePreview
                      src={previewUrl}
                      title="Receipt PDF Preview"
                      className="w-full h-full rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={previewUrl}
                    alt="Full receipt preview"
                    className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hash-Only Duplicate Receipt Confirmation Modal */}
      {duplicateModalInfo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => setDuplicateModalInfo(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <AlertTriangle size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900">Duplicate Receipt Detected</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  This exact receipt file has already been uploaded.
                  {duplicateModalInfo.matchedTransaction && (
                    <>
                      {' '}
                      Matched with{' '}
                      <span className="font-bold text-slate-900">
                        {duplicateModalInfo.matchedTransaction.title}
                      </span>{' '}
                      (${Number(duplicateModalInfo.matchedTransaction.amount).toFixed(2)} on{' '}
                      {duplicateModalInfo.matchedTransaction.date}).
                    </>
                  )}
                </p>
              </div>
            </div>

            <label className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={markAsDuplicate}
                onChange={(e) => setMarkAsDuplicate(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-amber-600"
              />
              <span className="text-xs text-amber-900 leading-snug">
                <span className="font-bold">Keep Duplicate tag</span> — mark this receipt as a
                duplicate in Receipt Manager (uncheck to save as normal).
              </span>
            </label>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setDuplicateModalInfo(null)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  const fd = duplicateModalInfo.formData;
                  fd.set('save_as_duplicate', markAsDuplicate ? 'true' : 'false');
                  const wasEdit = duplicateModalInfo.isEdit;
                  setDuplicateModalInfo(null);

                  if (wasEdit && transaction?.id) {
                    updateTxMutation.mutate(
                      { id: transaction.id, formData: fd },
                      {
                        onSuccess: () => {
                          enqueueSnackbar(
                            markAsDuplicate
                              ? 'Transaction updated and tagged as Duplicate'
                              : 'Transaction updated as normal',
                            { variant: markAsDuplicate ? 'warning' : 'success' }
                          );
                          if (onSuccess) onSuccess();
                          else router.push('/transactions');
                        },
                        onError: (err: any) => {
                          enqueueSnackbar(
                            err?.response?.data?.error || 'Failed to update transaction',
                            { variant: 'error' }
                          );
                        },
                      }
                    );
                  } else {
                    createTxMutation.mutate(fd, {
                      onSuccess: () => {
                        enqueueSnackbar(
                          markAsDuplicate
                            ? 'Transaction saved and tagged as Duplicate'
                            : 'Transaction saved as normal',
                          { variant: markAsDuplicate ? 'warning' : 'success' }
                        );
                        if (onSuccess) onSuccess();
                        else router.push('/transactions');
                      },
                      onError: (err: any) => {
                        enqueueSnackbar(
                          err?.response?.data?.error || 'Failed to create transaction',
                          { variant: 'error' }
                        );
                      },
                    });
                  }
                }}
                className={
                  markAsDuplicate
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'bg-[#159A1D] hover:bg-emerald-700 text-white'
                }
              >
                {markAsDuplicate ? 'Save with Duplicate Tag' : 'Save as Normal'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
