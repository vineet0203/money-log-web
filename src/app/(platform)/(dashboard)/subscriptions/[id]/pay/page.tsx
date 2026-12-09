"use client";

import React, { useEffect, useState, useRef, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAppData } from '@/providers/AppDataProvider';
import { useGetSubscriptionDetails, useGetOccurrences, SubscriptionData, RecurringOccurrence } from '@/hooks/queries/subscriptions';
import { useGetCategories, Category } from '@/hooks/queries/categories';
import { useCreateTransaction } from '@/hooks/queries/transactions';
import { Camera, ChevronDown, Loader2 } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useSnackbar } from 'notistack';
import { IMAGE_ACCEPT_ATTR, validateUploadFile } from '@/lib/uploadValidation';

// Helper to render dynamic icon
const DynamicIcon = ({ name, size = 18, color = "currentColor" }: { name: string, size?: number, color?: string }) => {
  const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<{ size?: number; color?: string }>>)[name];
  if (!IconComponent) return null;
  return <IconComponent size={size} color={color} />;
};

const formatDatePretty = (dVal: string | null | undefined) => {
  if (!dVal) return '';
  try {
    const raw = typeof dVal === 'string' ? decodeURIComponent(dVal).trim() : dVal;
    if (typeof raw === 'string' && (raw.includes('T') || raw.includes(':') || raw.includes(' '))) {
      const d = new Date(raw);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
      }
    }

    const cleanDate = typeof raw === 'string' 
      ? raw.split('T')[0].split(' ')[0] 
      : '';
    const [y, m, d] = cleanDate.split('-').map(Number);
    if (!y || !m || !d || isNaN(y) || isNaN(m) || isNaN(d)) {
      const fallback = new Date(raw);
      return isNaN(fallback.getTime()) ? String(raw) : fallback.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return String(dVal);
  }
};

const generateIntelligentDescription = (
  pDate: string,
  dDate: string | null | undefined,
  subName: string,
  subType: string,
  isOcc: boolean,
  status?: string | null,
  skippedAt?: string | null
) => {
  if (!isOcc || !dDate) {
    return `Manual ${subType === 'income' ? 'income receipt' : 'payment'} for ${subName}`;
  }

  const formattedDueDate = formatDatePretty(dDate);
  const formattedPayDate = formatDatePretty(pDate);

  const cleanDueDateStr = typeof dDate === 'string' ? decodeURIComponent(dDate).split('T')[0].split(' ')[0] : '';
  const cleanPayDateStr = typeof pDate === 'string' ? decodeURIComponent(pDate).split('T')[0].split(' ')[0] : '';
  const dueTime = new Date(cleanDueDateStr).getTime();
  const payTime = new Date(cleanPayDateStr).getTime();
  const diffDays = Math.round((payTime - dueTime) / (1000 * 60 * 60 * 24));

  const wasSkipped = status === 'skipped' || Boolean(skippedAt);

  if (wasSkipped) {
    const formattedSkippedDate = formatDatePretty(skippedAt || new Date().toISOString().split('T')[0]);

    let lateText = '';
    if (diffDays > 0) {
      lateText = ` (${diffDays} day${diffDays > 1 ? 's' : ''} late)`;
    } else if (diffDays === 0) {
      lateText = ` (on scheduled due date)`;
    } else {
      const earlyDays = Math.abs(diffDays);
      lateText = ` (${earlyDays} day${earlyDays > 1 ? 's' : ''} early)`;
    }

    return `Originally skipped on ${formattedSkippedDate} • Paid on ${formattedPayDate}${lateText} for scheduled due date ${formattedDueDate}`;
  } else {
    let lateText = '';
    if (diffDays > 0) {
      lateText = ` (${diffDays} day${diffDays > 1 ? 's' : ''} late)`;
    }
    return `Payment for recurring occurrence on ${formattedDueDate}${lateText}`;
  }
};

interface PaymentFormInnerProps {
  id: string;
  subscription: SubscriptionData;
  categories?: Category[];
  occId: string | null;
  amountParam: string | null;
  dateParam: string | null;
  dueDateParam?: string | null;
  statusParam?: string | null;
  skippedAtParam?: string | null;
  matchedOcc?: RecurringOccurrence | null;
}

function PaymentFormInner({
  id,
  subscription,
  categories,
  occId,
  amountParam,
  dateParam,
  dueDateParam,
  statusParam,
  skippedAtParam,
  matchedOcc,
}: PaymentFormInnerProps) {
  const { setHeaderData } = useAppData();
  const router = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const createTxMutation = useCreateTransaction();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scheduledDueDate = matchedOcc?.due_date || dueDateParam || subscription.next_billing_date;
  const occStatus = matchedOcc?.status || statusParam || (occId ? 'due' : null);
  const occSkippedAt = matchedOcc?.skipped_at || skippedAtParam || null;
  const wasSkipped = occStatus === 'skipped' || Boolean(occSkippedAt);

  const initialAmount = amountParam || (matchedOcc ? matchedOcc.amount : subscription.amount);
  const initialDate = dateParam || new Date().toISOString().split('T')[0];

  const initialDescription = generateIntelligentDescription(
    initialDate,
    scheduledDueDate,
    subscription.name,
    subscription.type,
    Boolean(occId),
    occStatus,
    occSkippedAt
  );

  const [title, setTitle] = useState(subscription.name);
  const type: 'expense' | 'income' = subscription.type || 'expense';
  const [categoryId, setCategoryId] = useState<number | null>(subscription.category_id);
  const [amount, setAmount] = useState<string>(initialAmount);
  const [date, setDate] = useState<string>(initialDate);
  const [description, setDescription] = useState(initialDescription);
  const [isManualDescription, setIsManualDescription] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  useEffect(() => {
    const isIncome = type === 'income';
    setHeaderData(
      isIncome ? "Accept Payment" : "Make Payment", 
      isIncome ? "Record an incoming payment for this subscription." : "Record a manual payment for this subscription.", 
      true
    );
  }, [setHeaderData, type]);

  const handleDateChange = (newDate: string) => {
    setDate(newDate);
    if (!isManualDescription && occId && scheduledDueDate) {
      setDescription(
        generateIntelligentDescription(
          newDate,
          scheduledDueDate,
          subscription.name,
          subscription.type,
          true,
          occStatus,
          occSkippedAt
        )
      );
    }
  };

  const amountStr = parseFloat(amount || subscription.amount || '0').toFixed(2);
  const isIncome = type === 'income';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateUploadFile(file);
    if (validationError) {
      enqueueSnackbar(validationError, { variant: 'error' });
      e.target.value = '';
      return;
    }

    setReceiptFile(file);
    setReceiptPreview(URL.createObjectURL(file));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      enqueueSnackbar('Title is required', { variant: 'error' });
      return;
    }

    const payAmount = amount || subscription.amount;
    if (!payAmount || parseFloat(payAmount) <= 0) {
      enqueueSnackbar('Please enter a valid amount', { variant: 'error' });
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('amount', payAmount);
    formData.append('type', type);
    formData.append('date', date || new Date().toISOString().split('T')[0]);
    if (categoryId) formData.append('category_id', categoryId.toString());
    if (description) formData.append('description', description);
    formData.append('subscription_id', subscription.id.toString());
    if (occId) formData.append('occurrence_id', occId);
    
    if (receiptFile) {
      formData.append('receipt', receiptFile);
    }

    createTxMutation.mutate(formData, {
      onSuccess: () => {
        enqueueSnackbar(
          isIncome ? 'Income recorded successfully!' : 'Payment recorded successfully!', 
          { variant: 'success' }
        );
        router.replace(`/subscriptions/${id}`);
      },
      onError: (err: unknown) => {
        const axiosError = err as { response?: { data?: { error?: string } } };
        enqueueSnackbar(axiosError.response?.data?.error || 'Failed to record payment.', { variant: 'error' });
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto w-full pb-12 flex flex-col items-center">
      
      {/* AMOUNT HEADER */}
      <div className="flex flex-col items-center justify-center my-6 text-center">
        <span className="text-slate-500 font-extrabold text-sm uppercase tracking-wider mb-1">Amount</span>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-extrabold text-slate-800">$</span>
          <span className="text-5xl font-extrabold text-[#159A1D]">{amountStr}</span>
        </div>
        {occId && scheduledDueDate && (
          <div className="flex flex-col items-center gap-1.5 mt-2.5">
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200/80 px-3 py-1 rounded-full">
              Linked to Occurrence #{occId} • Scheduled Due Date: <span className="font-bold text-slate-900">{formatDatePretty(scheduledDueDate)}</span>
            </span>
            {wasSkipped && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                Originally Skipped on {formatDatePretty(occSkippedAt || undefined)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* PAYMENT FORM CARD */}
      <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-xl rounded-[32px] p-6 sm:p-8 shadow-sm border border-slate-100 w-full flex flex-col gap-6">
        
        {/* TITLE */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-[#F3F7FA] border-0 rounded-2xl px-5 py-4 text-slate-800 font-bold focus:ring-2 focus:ring-[#159A1D]/20 outline-none transition-all"
            placeholder="e.g. Apple Music"
          />
        </div>

        {/* AMOUNT & DATE */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onWheel={(e) => e.currentTarget.blur()}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                  e.preventDefault();
                }
              }}
              className="w-full bg-[#F3F7FA] border-0 rounded-2xl px-5 py-3.5 text-slate-800 font-bold focus:ring-2 focus:ring-[#159A1D]/20 outline-none transition-all"
              placeholder="0.00"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Payment Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full bg-[#F3F7FA] border-0 rounded-2xl px-5 py-3.5 text-slate-800 font-bold focus:ring-2 focus:ring-[#159A1D]/20 outline-none transition-all"
            />
          </div>
        </div>

        {/* TRANSACTION TYPE */}
        <div className="flex flex-col gap-3">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Transaction Type</label>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${type === 'expense' ? 'border-red-400' : 'border-slate-300'}`}>
                {type === 'expense' && <div className="w-2.5 h-2.5 rounded-full bg-red-400" />}
              </div>
              <span className={`font-bold text-sm ${type === 'expense' ? 'text-slate-800' : 'text-slate-400'}`}>Expense</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${type === 'income' ? 'border-blue-400' : 'border-slate-300'}`}>
                {type === 'income' && <div className="w-2.5 h-2.5 rounded-full bg-blue-400" />}
              </div>
              <span className={`font-bold text-sm ${type === 'income' ? 'text-slate-800' : 'text-slate-400'}`}>Income</span>
            </label>
          </div>
        </div>

        {/* CATEGORY */}
        <div className="flex flex-col gap-2 relative">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Category</label>
          <div className="relative">
            <select
              value={categoryId || ''}
              onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : null)}
              className="w-full bg-[#F3F7FA] border-0 rounded-2xl px-5 py-4 pr-12 text-slate-800 font-bold appearance-none focus:ring-2 focus:ring-[#159A1D]/20 outline-none transition-all"
            >
              <option value="">Select Category</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <ChevronDown size={20} />
            </div>
            {categoryId && categories && (
              <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                {(() => {
                  const cat = categories.find(c => c.id === categoryId);
                  return cat ? (
                    <div className="w-8 h-8 rounded-full flex items-center justify-center opacity-80" style={{ backgroundColor: `${cat.color}20`, color: cat.color }}>
                      <DynamicIcon name={cat.icon_name} size={16} />
                    </div>
                  ) : null;
                })()}
              </div>
            )}
            <style jsx>{`
              select { padding-left: ${categoryId ? '3.5rem' : '1.25rem'}; }
            `}</style>
          </div>
        </div>

        {/* DESCRIPTION */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Description (Optional)</label>
            {wasSkipped && (
              <span className="text-[11px] font-semibold text-amber-600">Auto-filled with skip & late details</span>
            )}
          </div>
          <textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setIsManualDescription(true);
            }}
            rows={3}
            className="w-full bg-[#F3F7FA] border-0 rounded-2xl px-5 py-4 text-slate-800 font-bold focus:ring-2 focus:ring-[#159A1D]/20 outline-none transition-all resize-none text-sm leading-relaxed"
            placeholder="Add a note..."
          />
        </div>

        {/* RECEIPT UPLOAD */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Receipt (Optional)</label>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-[#F3F7FA] border-2 border-dashed border-slate-200 rounded-[24px] p-6 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-slate-100 transition-colors relative overflow-hidden"
          >
            {receiptPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={receiptPreview} alt="Receipt preview" className="absolute inset-0 w-full h-full object-cover opacity-60" />
            ) : null}
            
            <div className="w-12 h-12 rounded-full bg-slate-200/80 flex items-center justify-center text-slate-500 z-10 backdrop-blur-sm">
              <Camera size={24} />
            </div>
            <div className="flex flex-col items-center z-10">
              <span className="font-extrabold text-slate-700">{receiptPreview ? 'Change Receipt Image' : 'Upload Receipt Image'}</span>
              <span className="text-xs font-bold text-slate-400 mt-1">JPG, PNG, WEBP, HEIC (max 1MB)</span>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              accept={IMAGE_ACCEPT_ATTR}
              className="hidden" 
            />
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={createTxMutation.isPending}
          className="w-full bg-[#159A1D] hover:bg-[#118218] text-white rounded-[20px] py-4 mt-2 font-extrabold text-[17px] shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {createTxMutation.isPending && <Loader2 size={20} className="animate-spin" />}
          {isIncome ? 'Record Income' : 'Record Payment'}
        </button>

      </form>
    </div>
  );
}

function PaymentFormContainer() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params?.id as string;
  const occId = searchParams.get('occId');
  const amountParam = searchParams.get('amount');
  const dateParam = searchParams.get('date');
  const dueDateParam = searchParams.get('dueDate');
  const statusParam = searchParams.get('status');
  const skippedAtParam = searchParams.get('skippedAt');

  const { data: subData, isLoading: subLoading } = useGetSubscriptionDetails(id);
  const { data: occData, isLoading: occLoading } = useGetOccurrences(id);
  const { data: categories } = useGetCategories();

  if (subLoading || (occId && occLoading)) {
    return <div className="p-8 text-center text-slate-500 font-medium">Loading subscription details...</div>;
  }

  if (!subData?.subscription) {
    return <div className="p-8 text-center text-red-500 font-medium">Subscription not found.</div>;
  }

  const matchedOcc = occId && occData?.data
    ? occData.data.find((o: RecurringOccurrence) => String(o.id) === String(occId)) || null
    : null;

  return (
    <PaymentFormInner
      key={`${subData.subscription.id}-${amountParam || ''}-${dateParam || ''}-${occId || ''}-${matchedOcc?.id || ''}`}
      id={id}
      subscription={subData.subscription}
      categories={categories}
      occId={occId}
      amountParam={amountParam}
      dateParam={dateParam}
      dueDateParam={dueDateParam}
      statusParam={statusParam}
      skippedAtParam={skippedAtParam}
      matchedOcc={matchedOcc}
    />
  );
}

export default function SubscriptionPaymentPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500 font-medium">Loading payment screen...</div>}>
      <PaymentFormContainer />
    </Suspense>
  );
}
