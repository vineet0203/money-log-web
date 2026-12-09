"use client";

import React, { useEffect, useState } from 'react';
import {
  Search,
  Calendar,
  Building2,
  Home,
  Zap,
  Droplets,
  Flame,
  Trash2,
  Wifi,
  Smartphone,
  Tv,
  Car,
  Shield,
  Heart,
  CreditCard,
  GraduationCap,
  Wallet,
  Stethoscope,
  Users,
  Landmark,
  Boxes,
  Check,
  Upload,
  FileText,
  X,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { SearchInput } from '@/components/ui/SearchInput';
import { Tabs } from '@/components/ui/Tabs';
import { useGetCategories } from '@/hooks/queries/categories';
import { BillerData, useCreateBiller, usePayBiller, useUpdateBiller } from '@/hooks/queries/billers';
import { billerDetailsSchema } from '@/validations/biller';
import {
  BillListItem,
  usePayOccurrence,
} from '@/hooks/queries/subscriptions';
import { STATUS_STYLES } from './types';
import { RECEIPT_ACCEPT_ATTR, validateUploadFile } from '@/lib/uploadValidation';
import { formatDate, toDateInputString } from '@/lib/date';
import 'react-phone-number-input/style.css';
import PhoneInput from 'react-phone-number-input';

/* ────────────────────────────────────────────────────────────────────────────
 * Add Transaction Modal
 * ──────────────────────────────────────────────────────────────────────────── */
interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddTransactionModal({ isOpen, onClose }: AddTransactionModalProps) {
  const [txType, setTxType] = useState<'Expense' | 'Income' | 'Transfer'>('Expense');
  const [isBillWithDueDate, setIsBillWithDueDate] = useState(true);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={onClose}
      title="Add Transaction"
      submitText="Save Transaction"
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {/* Segmented Type Toggle */}
        <div className="grid grid-cols-3 p-1 bg-slate-100 rounded-xl">
          {(['Expense', 'Income', 'Transfer'] as const).map((type) => {
            const active = txType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setTxType(type)}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  active
                    ? 'bg-[#159A1D] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        {/* Date & Amount */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Transaction Date <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Calendar size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                defaultValue="Dec 1, 2026"
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Amount <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">$</span>
              <input
                type="text"
                defaultValue="1,850.00"
                className="w-full pl-7 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
              />
            </div>
          </div>
        </div>

        {/* Category & Vendor */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Bill Category <span className="text-rose-500">*</span>
            </label>
            <select
              defaultValue="Mortgage"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
            >
              <option>Mortgage</option>
              <option>Electricity</option>
              <option>Water</option>
              <option>Internet</option>
              <option>Auto Loan</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Vendor / Biller <span className="text-rose-500">*</span>
            </label>
            <select
              defaultValue="Rocket Mortgage"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
            >
              <option>Rocket Mortgage</option>
              <option>TXU Energy</option>
              <option>American Water</option>
              <option>AT&amp;T</option>
              <option>Toyota Financial</option>
            </select>
          </div>
        </div>

        {/* Account */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Account (Payment Source) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Building2 size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              defaultValue="Chase Checking ••••1234"
              className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
            >
              <option>Chase Checking ••••1234</option>
              <option>Bank of America Savings ••••5678</option>
              <option>Amex Blue Cash ••••9012</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Description
          </label>
          <input
            type="text"
            defaultValue="Monthly mortgage payment"
            placeholder="Add a note or description"
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
          />
        </div>

        {/* Bill Due Date Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setIsBillWithDueDate((v) => !v)}
            className="flex items-center gap-2.5 text-left"
          >
            <span
              className={`w-9 h-5 rounded-full transition-colors relative inline-flex items-center ${
                isBillWithDueDate ? 'bg-[#159A1D]' : 'bg-slate-200'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                  isBillWithDueDate ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </span>
            <span className="text-xs font-medium text-slate-700">
              This is a bill with a due date
            </span>
          </button>

          {isBillWithDueDate && (
            <div className="sm:w-44">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Due Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  defaultValue="Dec 1, 2026"
                  className="w-full pl-8 pr-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Add Biller / Vendor Modal
 * ──────────────────────────────────────────────────────────────────────────── */
const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Mortgage: Home,
  Rent: Building2,
  Electricity: Zap,
  Water: Droplets,
  'Natural Gas': Flame,
  'Trash & Recycling': Trash2,
  Internet: Wifi,
  'Mobile Phone': Smartphone,
  'Cable & Streaming': Tv,
  'Auto Loan': Car,
  'Auto Insurance': Shield,
  'Home Insurance': Home,
  'Health Insurance': Heart,
  'Credit Cards': CreditCard,
  'Student Loans': GraduationCap,
  'Personal Loans': Wallet,
  'Medical Bills': Stethoscope,
  'Tuition & Childcare': Users,
  'Property Taxes & HOA': Landmark,
  'Software & Subscriptions': Boxes,
};

interface AddBillerModalProps {
  isOpen: boolean;
  onClose: () => void;
  biller?: BillerData | null;
}

export function AddBillerModal({ isOpen, onClose, biller }: AddBillerModalProps) {
  const isEditing = !!biller;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [vendorName, setVendorName] = useState('');
  const [price, setPrice] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState<string | undefined>();
  const [email, setEmail] = useState('');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState('');

  const { data: categories = [], isLoading: isCategoriesLoading } = useGetCategories('expense');
  const createBillerMutation = useCreateBiller();
  const updateBillerMutation = useUpdateBiller();
  const isSaving = createBillerMutation.isPending || updateBillerMutation.isPending;

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setSearchQuery('');
    setFieldErrors({});
    setErrorMsg('');
    if (biller) {
      setSelectedCategoryId(biller.category_id ?? null);
      setVendorName(biller.name || '');
      setPrice(biller.amount != null ? String(biller.amount) : '');
      setAccountNumber(biller.account_number || '');
      setPhoneNumber(biller.phone_number || undefined);
      setEmail(biller.email || '');
      setDueDate(biller.due_date ? String(biller.due_date).split('T')[0] : toDateInputString());
    } else {
      setSelectedCategoryId(null);
      setVendorName('');
      setPrice('');
      setAccountNumber('');
      setPhoneNumber(undefined);
      setEmail('');
      setDueDate(toDateInputString());
    }
  }, [isOpen, biller]);

  const activeCategoryId = selectedCategoryId ?? categories[0]?.id ?? null;
  const selectedCategory = categories.find((c: any) => c.id === activeCategoryId) || categories[0];

  const filteredCategories = categories.filter((cat: any) =>
    String(cat.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleClose = () => {
    setStep(1);
    setSearchQuery('');
    setSelectedCategoryId(null);
    setVendorName('');
    setPrice('');
    setAccountNumber('');
    setPhoneNumber(undefined);
    setEmail('');
    setDueDate(toDateInputString());
    setFieldErrors({});
    setErrorMsg('');
    onClose();
  };

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleContinueStep2 = () => {
    setErrorMsg('');
    const result = billerDetailsSchema.safeParse({
      name: vendorName,
      amount: price,
      account_number: accountNumber,
      phone_number: phoneNumber,
      email,
      due_date: dueDate,
    });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || '');
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      });
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setStep(3);
  };

  const handleSaveBiller = async () => {
    setErrorMsg('');
    const parsedPrice = parseFloat(price);
    if (!selectedCategory?.id) {
      setErrorMsg('Please select a valid category.');
      return;
    }
    const payload = {
      category_id: selectedCategory.id,
      name: vendorName.trim(),
      amount: parsedPrice,
      account_number: accountNumber.trim() || null,
      phone_number: phoneNumber?.trim() || null,
      email: email.trim() || null,
      due_date: dueDate.trim(),
    };
    try {
      if (isEditing && biller) {
        await updateBillerMutation.mutateAsync({ id: biller.id, ...payload });
      } else {
        await createBillerMutation.mutateAsync(payload);
      }
      handleClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error || `Failed to ${isEditing ? 'update' : 'add'} biller.`);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit Biller / Vendor' : 'Add Biller / Vendor'}
      maxWidth="max-w-2xl"
      hideFooter={true}
    >
      <div className="space-y-5">
        {/* Stepper */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          {[
            { num: 1, label: 'Category' },
            { num: 2, label: 'Biller Details' },
            { num: 3, label: 'Confirm' },
          ].map((item, idx) => {
            const isActive = step === item.num;
            const isDone = step > item.num;
            return (
              <React.Fragment key={item.num}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.num <= step) setStep(item.num as 1 | 2 | 3);
                  }}
                  className="flex items-center gap-2 text-xs font-semibold"
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      isActive || isDone
                        ? 'bg-[#159A1D] text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {isDone ? <Check size={13} /> : item.num}
                  </span>
                  <span className={isActive ? 'text-slate-900' : 'text-slate-400'}>
                    {item.label}
                  </span>
                </button>
                {idx < 2 && <div className="flex-1 h-px bg-slate-200" />}
              </React.Fragment>
            );
          })}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Find your biller category</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose a category for your biller or vendor.
              </p>
            </div>

            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search category (e.g., Electricity, Mortgage, Internet)..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2.5">
                Category <span className="text-rose-500">*</span>
              </p>
              {isCategoriesLoading ? (
                <div className="py-8 text-center text-xs text-slate-400">Loading categories...</div>
              ) : filteredCategories.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">No matching categories found.</div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 max-h-[260px] overflow-y-auto pr-1 custom-scrollbar">
                  {filteredCategories.map((cat: any) => {
                    const Icon = CATEGORY_ICONS[cat.name] || Building2;
                    const active = activeCategoryId === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`flex flex-col items-center justify-center text-center gap-1.5 p-3 rounded-xl border transition-all ${
                          active
                            ? 'bg-emerald-50/70 border-[#159A1D] text-[#159A1D] shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <Icon size={18} />
                        <span className="text-[11px] font-medium leading-tight">{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {selectedCategory?.name || 'Biller'} Details
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter biller name and price. Account number, phone, and email are optional.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Biller / Vendor Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={vendorName}
                  onChange={(e) => {
                    setVendorName(e.target.value);
                    clearFieldError('name');
                  }}
                  placeholder="e.g., Rocket Mortgage"
                  className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 ${
                    fieldErrors.name
                      ? 'border-rose-500 focus:ring-rose-500/20 focus:border-rose-500'
                      : 'border-slate-200 focus:ring-[#159A1D]/20 focus:border-[#159A1D]'
                  }`}
                />
                {fieldErrors.name && (
                  <p className="text-xs font-semibold text-rose-500 mt-1">{fieldErrors.name}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Price ($) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    clearFieldError('amount');
                  }}
                  placeholder="0.00"
                  className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 ${
                    fieldErrors.amount
                      ? 'border-rose-500 focus:ring-rose-500/20 focus:border-rose-500'
                      : 'border-slate-200 focus:ring-[#159A1D]/20 focus:border-[#159A1D]'
                  }`}
                />
                {fieldErrors.amount && (
                  <p className="text-xs font-semibold text-rose-500 mt-1">{fieldErrors.amount}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Account Number <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => {
                    setAccountNumber(e.target.value);
                    clearFieldError('account_number');
                  }}
                  placeholder="e.g., 1234-5678-90"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
                />
                {fieldErrors.account_number && (
                  <p className="text-xs font-semibold text-rose-500 mt-1">{fieldErrors.account_number}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div
                  className={`flex items-center w-full rounded-xl border bg-white px-3.5 text-sm transition-all focus-within:ring-2 [&_.PhoneInputInput]:py-2.5 [&_.PhoneInputInput]:text-sm [&_.PhoneInputInput]:font-medium [&_.PhoneInputInput]:text-slate-800 [&_.PhoneInputInput]:placeholder:text-slate-400 [&_.PhoneInputInput]:focus:outline-none [&_.PhoneInputCountry]:mr-2.5 ${
                    fieldErrors.phone_number
                      ? 'border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-500/20'
                      : 'border-slate-200 focus-within:border-[#159A1D] focus-within:ring-[#159A1D]/20'
                  }`}
                >
                  <PhoneInput
                    international
                    defaultCountry="US"
                    value={phoneNumber}
                    onChange={(val) => {
                      setPhoneNumber(val);
                      clearFieldError('phone_number');
                    }}
                    className="w-full text-sm font-medium"
                    placeholder="Enter phone number"
                  />
                </div>
                {fieldErrors.phone_number && (
                  <p className="text-xs font-semibold text-rose-500 mt-1">{fieldErrors.phone_number}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Email <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="billing@vendor.com"
                  className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 ${
                    fieldErrors.email
                      ? 'border-rose-500 focus:ring-rose-500/20 focus:border-rose-500'
                      : 'border-slate-200 focus:ring-[#159A1D]/20 focus:border-[#159A1D]'
                  }`}
                />
                {fieldErrors.email && (
                  <p className="text-xs font-semibold text-rose-500 mt-1">{fieldErrors.email}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Due Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onClick={(e) => {
                    (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
                  }}
                  onChange={(e) => {
                    setDueDate(e.target.value);
                    clearFieldError('due_date');
                  }}
                  className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm text-slate-800 cursor-pointer focus:outline-none focus:ring-2 ${
                    fieldErrors.due_date
                      ? 'border-rose-500 focus:ring-rose-500/20 focus:border-rose-500'
                      : 'border-slate-200 focus:ring-[#159A1D]/20 focus:border-[#159A1D]'
                  }`}
                />
                {fieldErrors.due_date && (
                  <p className="text-xs font-semibold text-rose-500 mt-1">{fieldErrors.due_date}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Biller Summary
            </p>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Category</span>
              <span className="font-semibold text-slate-800">{selectedCategory?.name || '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Name</span>
              <span className="font-semibold text-slate-800">{vendorName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Price</span>
              <span className="font-bold text-[#159A1D]">${parseFloat(price || '0').toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Account Number</span>
              <span className="font-semibold text-slate-800">{accountNumber || '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Phone Number</span>
              <span className="font-semibold text-slate-800">{phoneNumber || '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Email</span>
              <span className="font-semibold text-slate-800">{email || '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Due Date</span>
              <span className="font-semibold text-slate-800">{dueDate || '—'}</span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div>
            {step > 1 && (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => {
                  setErrorMsg('');
                  setStep((s) => (s - 1) as 1 | 2 | 3);
                }}
                className="px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isSaving}
              onClick={handleClose}
              className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            {step === 1 && (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#159A1D] rounded-xl hover:bg-green-700 transition-colors"
              >
                Continue
              </button>
            )}
            {step === 2 && (
              <button
                type="button"
                onClick={handleContinueStep2}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#159A1D] rounded-xl hover:bg-green-700 transition-colors"
              >
                Continue
              </button>
            )}
            {step === 3 && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveBiller}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#159A1D] rounded-xl hover:bg-green-700 disabled:opacity-60 transition-colors"
              >
                {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Biller'}
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Select Upcoming / Biller Modal (Quick Action -> Pay a Bill & Add Transaction)
 * ──────────────────────────────────────────────────────────────────────────── */
interface SelectUpcomingBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  bills: BillListItem[];
  isLoading?: boolean;
  mode?: 'pay' | 'transaction';
  onSelectBill: (bill: BillListItem) => void;
  onNewTransaction?: () => void;
}

export function SelectUpcomingBillModal({
  isOpen,
  onClose,
  bills,
  isLoading = false,
  mode = 'pay',
  onSelectBill,
  onNewTransaction,
}: SelectUpcomingBillModalProps) {
  const [modalTab, setModalTab] = useState<'upcoming' | 'billers'>('upcoming');
  const [search, setSearch] = useState('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setModalTab('upcoming');
      setSearch('');
      setSelectedKey(null);
    }
  }, [isOpen]);

  const upcomingList = bills.filter(
    (b) => b.item_type !== 'biller' && b.status !== 'Paid'
  );
  const billersList = bills.filter((b) => b.item_type === 'biller');

  const query = search.trim().toLowerCase();
  const filterBySearch = (list: BillListItem[]) =>
    !query
      ? list
      : list.filter(
          (b) =>
            b.name.toLowerCase().includes(query) ||
            String(b.category_name || '').toLowerCase().includes(query) ||
            String(b.account_number || '').toLowerCase().includes(query) ||
            String(b.phone_number || '').toLowerCase().includes(query)
        );

  const filteredUpcoming = filterBySearch(upcomingList);
  const filteredBillers = filterBySearch(billersList);
  const activeList = modalTab === 'upcoming' ? filteredUpcoming : filteredBillers;

  const getItemKey = (b: BillListItem) => `${b.item_type || 'occurrence'}-${b.id}`;
  const activeKey = selectedKey ?? (activeList[0] ? getItemKey(activeList[0]) : null);
  const selectedBill = activeList.find((b) => getItemKey(b) === activeKey) || null;

  const formatShortDate = (dateStr?: string | null) => formatDate(dateStr, '—');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'transaction' ? 'Add Transaction / Pay Pending Bill' : 'Pay a Bill'}
      description="Select an upcoming bill or a biller & vendor to record a payment."
      maxWidth="max-w-2xl"
      hideFooter={true}
    >
      <div className="space-y-4">
        {/* Search + Tabs */}
        <div className="space-y-3">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setSelectedKey(null);
            }}
            placeholder="Search by name, category, account number, or phone..."
            className="w-full"
          />

          <div className="border-b border-slate-100">
            <Tabs<'upcoming' | 'billers'>
              tabs={[
                { id: 'upcoming', label: 'Upcoming', count: filteredUpcoming.length },
                { id: 'billers', label: 'Billers & Vendors', count: filteredBillers.length },
              ]}
              activeTab={modalTab}
              onChange={(t) => {
                setModalTab(t);
                setSelectedKey(null);
              }}
              variant="underline"
              size="sm"
            />
          </div>
        </div>

        {/* Listing */}
        {isLoading ? (
          <div className="py-10 text-center text-sm text-slate-400 font-medium">Loading bills...</div>
        ) : activeList.length === 0 ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-sm font-semibold text-slate-700">
              {modalTab === 'upcoming' ? 'No pending or upcoming bills' : 'No billers or vendors found'}
            </p>
            <p className="text-xs text-slate-400">
              {query
                ? 'Try clearing your search filter.'
                : modalTab === 'upcoming'
                ? 'All upcoming subscription bills are paid.'
                : 'Add a biller or vendor to see them here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
            {activeList.map((bill) => {
              const key = getItemKey(bill);
              const isSelected = key === activeKey;
              const st = STATUS_STYLES[bill.status];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-emerald-50/60 border-[#159A1D] shadow-xs'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`mt-1 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-[#159A1D]' : 'border-slate-300'
                      }`}
                    >
                      {isSelected && <span className="w-2 h-2 rounded-full bg-[#159A1D]" />}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-slate-800 truncate">{bill.name}</p>
                        {bill.category_name && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600">
                            {bill.category_name}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        {bill.item_type === 'biller' ? (
                          <>
                            <span>
                              {bill.account_number ? `Acct: ${bill.account_number}` : 'Biller / Vendor'}
                            </span>
                            {bill.phone_number && <span>• {bill.phone_number}</span>}
                            <span>
                              • {bill.paid_at ? `Last paid ${formatShortDate(bill.paid_at)}` : 'Not paid this month'}
                            </span>
                          </>
                        ) : (
                          <>
                            <span>Due {formatShortDate(bill.due_date)}</span>
                            <span className="capitalize">• {bill.frequency?.replace('_', ' ') || 'Monthly'}</span>
                            {bill.auto_post ? <span>• Autopay</span> : null}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${st.badge}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                      {bill.status}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      ${bill.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div>
            {mode === 'transaction' && onNewTransaction && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNewTransaction();
                }}
                className="text-xs font-semibold text-[#159A1D] hover:underline underline-offset-4"
              >
                + Create Standalone Transaction
              </button>
            )}
          </div>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedBill}
              onClick={() => {
                if (selectedBill) {
                  onSelectBill(selectedBill);
                  onClose();
                }
              }}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#159A1D] rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Continue to Pay
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Pay Bill Modal (Supports both Occurrence & Biller, No Accounts)
 * ──────────────────────────────────────────────────────────────────────────── */
interface PayBillModalProps {
  bill: BillListItem | null;
  onClose: () => void;
}

export function PayBillModal({ bill, onClose }: PayBillModalProps) {
  const payOccurrence = usePayOccurrence();
  const payBiller = usePayBiller();
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    if (bill) {
      setPayAmount(String(bill.amount));
      setPayDate(toDateInputString());
      setReceiptFile(null);
      setErrorMsg('');
    }
  }, [bill]);

  if (!bill) return null;

  const isBiller = bill.item_type === 'biller';
  const isPending = payOccurrence.isPending || payBiller.isPending;

  const formatDueDate = (dateStr: string) => formatDate(dateStr, dateStr);

  const parsedAmount = parseFloat(payAmount);
  const displayAmount = !isNaN(parsedAmount) && parsedAmount > 0 ? parsedAmount : bill.amount;

  const handleConfirmPay = async () => {
    setErrorMsg('');
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Please enter a valid payment amount.');
      return;
    }
    try {
      if (isBiller) {
        await payBiller.mutateAsync({
          id: bill.id,
          amount: parsedAmount,
          date: payDate,
          receipt: receiptFile,
        });
      } else if (bill.recurring_id) {
        await payOccurrence.mutateAsync({
          subscriptionId: bill.recurring_id,
          occurrenceId: bill.id,
          amount: parsedAmount,
          date: payDate,
          category_id: bill.category_id,
          receipt: receiptFile,
        });
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error || 'Failed to record bill payment.');
    }
  };

  return (
    <Modal
      isOpen={!!bill}
      onClose={onClose}
      onSubmit={handleConfirmPay}
      title={`Pay Bill – ${bill.name}`}
      description="Confirm payment details to record a transaction."
      submitText={isPending ? 'Processing...' : 'Confirm & Pay'}
      isSubmitDisabled={isPending}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {/* Biller Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#159A1D] flex items-center justify-center shrink-0">
              <Building2 size={18} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">{bill.name}</h4>
              <p className="text-xs text-slate-500 capitalize">
                {bill.category_name || 'Bill'} • {isBiller ? 'Biller / Vendor' : (bill.frequency?.replace('_', ' ') || 'Monthly')}
                {bill.account_number ? ` • Acct ${bill.account_number}` : ''}
              </p>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${STATUS_STYLES[bill.status].badge}`}>
            {bill.status}
          </span>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-100 rounded-xl p-3.5">
          <div>
            <p className="text-[11px] text-slate-500 font-medium">Amount Due</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">
              ${bill.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-medium">{isBiller ? 'Last Activity' : 'Due Date'}</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{formatDueDate(bill.due_date)}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-medium">Type</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5">
              {isBiller ? 'Biller' : bill.auto_post ? 'Autopay' : 'Manual'}
            </p>
          </div>
        </div>

        {/* Payment Amount & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Payment Amount ($)
            </label>
            <input
              type="number"
              step="0.01"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Payment Date
            </label>
            <input
              type="date"
              value={payDate}
              onChange={(e) => setPayDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
            />
          </div>
        </div>

        {/* Receipt Upload (Optional) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Receipt <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          {receiptFile ? (
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText size={16} className="text-[#159A1D] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{receiptFile.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {(receiptFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptFile(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Remove receipt"
              >
                <X size={15} />
              </button>
            </div>
          ) : (
            <label className="flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 hover:bg-slate-50 hover:border-[#159A1D]/60 cursor-pointer transition-colors">
              <Upload size={15} className="text-slate-500" />
              <span className="text-xs font-medium text-slate-600">
                Upload receipt image or PDF (max 1MB)
              </span>
              <input
                type="file"
                accept={RECEIPT_ACCEPT_ATTR}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  if (file) {
                    const validationError = validateUploadFile(file, { allowPdf: true });
                    if (validationError) {
                      setErrorMsg(validationError);
                      e.target.value = '';
                      return;
                    }
                  }
                  setErrorMsg('');
                  setReceiptFile(file);
                }}
              />
            </label>
          )}
        </div>

        {/* Payment Summary */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-500">
            <span>Payment Amount</span>
            <span className="font-medium text-slate-800">
              ${displayAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between pt-1.5 border-t border-slate-200 font-bold text-slate-900">
            <span>Total Payment</span>
            <span className="text-[#159A1D]">
              ${displayAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
