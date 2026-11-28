"use client";

import React, { useState } from 'react';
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
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { BillListItem, usePayOccurrence } from '@/hooks/queries/subscriptions';
import { BILLER_CATEGORIES, STATUS_STYLES } from './types';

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
  'Childcare & Education': Users,
  'Property Taxes & HOA': Landmark,
  'Software & Subscriptions': Boxes,
};

interface AddBillerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddBillerModal({ isOpen, onClose }: AddBillerModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Mortgage');
  const [vendorName, setVendorName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');

  const filteredCategories = BILLER_CATEGORIES.filter((cat) =>
    cat.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleClose = () => {
    setStep(1);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add Biller / Vendor"
      maxWidth="max-w-2xl"
      hideFooter={true}
    >
      <div className="space-y-5">
        {/* Stepper */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          {[
            { num: 1, label: 'Find Vendor' },
            { num: 2, label: 'Connect Account' },
            { num: 3, label: 'Confirm' },
          ].map((item, idx) => {
            const isActive = step === item.num;
            const isDone = step > item.num;
            return (
              <React.Fragment key={item.num}>
                <button
                  type="button"
                  onClick={() => setStep(item.num as 1 | 2 | 3)}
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

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Find your biller</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Search for a mortgage company, utility, credit card, or other provider.
              </p>
            </div>

            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name (e.g., TXU Energy, Chase, Verizon)..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2.5">Or choose a category</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 max-h-[270px] overflow-y-auto pr-1 custom-scrollbar">
                {filteredCategories.map((cat) => {
                  const Icon = CATEGORY_ICONS[cat] || Building2;
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`flex flex-col items-center justify-center text-center gap-1.5 p-3 rounded-xl border transition-all ${
                        active
                          ? 'bg-emerald-50/70 border-[#159A1D] text-[#159A1D] shadow-xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <Icon size={18} />
                      <span className="text-[11px] font-medium leading-tight">{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Connect {selectedCategory} account</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter your biller details to track due dates and pay directly.
              </p>
            </div>
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Biller / Provider Name
                </label>
                <input
                  type="text"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  placeholder="e.g., Rocket Mortgage"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Account Number
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="e.g., 1234-5678-90"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
                />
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
              <span className="font-semibold text-slate-800">{selectedCategory}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Provider</span>
              <span className="font-semibold text-slate-800">{vendorName || 'Rocket Mortgage'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Account</span>
              <span className="font-semibold text-slate-800">{accountNumber || '••••6789'}</span>
            </div>
          </div>
        )}

        {/* Custom Footer with Back + Disabled Add Biller on Step 3 */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                className="px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#159A1D] rounded-xl hover:bg-green-700 transition-colors"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#159A1D] rounded-xl opacity-50 cursor-not-allowed"
              >
                Add Biller
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Select Upcoming Bill Modal (Quick Action -> Pay a Bill)
 * ──────────────────────────────────────────────────────────────────────────── */
interface SelectUpcomingBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  bills: BillListItem[];
  isLoading?: boolean;
  onSelectBill: (bill: BillListItem) => void;
}

export function SelectUpcomingBillModal({
  isOpen,
  onClose,
  bills,
  isLoading = false,
  onSelectBill,
}: SelectUpcomingBillModalProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const unpaidBills = bills.filter((b) => b.status !== 'Paid');
  const activeId = selectedId ?? unpaidBills[0]?.id ?? null;
  const selectedBill = unpaidBills.find((b) => b.id === activeId) || null;

  const formatShortDate = (dateStr: string) => {
    const parsed = new Date(dateStr);
    if (isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={() => {
        if (selectedBill) {
          onSelectBill(selectedBill);
          onClose();
        }
      }}
      title="Pay a Bill"
      description="Select a pending or upcoming bill to continue to payment."
      submitText="Continue to Pay"
      isSubmitDisabled={!selectedBill}
      maxWidth="max-w-lg"
    >
      {isLoading ? (
        <div className="py-8 text-center text-sm text-slate-400 font-medium">Loading upcoming bills...</div>
      ) : unpaidBills.length === 0 ? (
        <div className="py-8 text-center space-y-1">
          <p className="text-sm font-semibold text-slate-700">No pending or upcoming bills</p>
          <p className="text-xs text-slate-400">All bills for this month are paid.</p>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
          {unpaidBills.map((bill) => {
            const isSelected = bill.id === activeId;
            const st = STATUS_STYLES[bill.status];
            return (
              <button
                key={bill.id}
                type="button"
                onClick={() => setSelectedId(bill.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-emerald-50/60 border-[#159A1D] shadow-xs'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-[#159A1D]' : 'border-slate-300'
                    }`}
                  >
                    {isSelected && <span className="w-2 h-2 rounded-full bg-[#159A1D]" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{bill.name}</p>
                    <p className="text-xs text-slate-500">
                      Due {formatShortDate(bill.due_date)}
                      {bill.category_name ? ` • ${bill.category_name}` : ''}
                    </p>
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
    </Modal>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Pay Bill Modal (Wired to usePayOccurrence, No Accounts)
 * ──────────────────────────────────────────────────────────────────────────── */
interface PayBillModalProps {
  bill: BillListItem | null;
  onClose: () => void;
}

export function PayBillModal({ bill, onClose }: PayBillModalProps) {
  const payOccurrence = usePayOccurrence();
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    if (bill) {
      setPayAmount(String(bill.amount));
      setPayDate(new Date().toISOString().split('T')[0]);
      setErrorMsg('');
    }
  }, [bill]);

  if (!bill) return null;

  const formatDueDate = (dateStr: string) => {
    const parsed = new Date(dateStr);
    if (isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  };

  const parsedAmount = parseFloat(payAmount);
  const displayAmount = !isNaN(parsedAmount) && parsedAmount > 0 ? parsedAmount : bill.amount;

  const handleConfirmPay = async () => {
    setErrorMsg('');
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Please enter a valid payment amount.');
      return;
    }
    try {
      await payOccurrence.mutateAsync({
        subscriptionId: bill.recurring_id,
        occurrenceId: bill.id,
        amount: parsedAmount,
        date: payDate,
        category_id: bill.category_id,
      });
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
      description="Confirm payment details to record a transaction and mark this bill paid."
      submitText={payOccurrence.isPending ? 'Processing...' : 'Confirm & Pay'}
      isSubmitDisabled={payOccurrence.isPending}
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
                {bill.category_name || 'Bill'} • {bill.frequency?.replace('_', ' ') || 'Monthly'}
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
            <p className="text-[11px] text-slate-500 font-medium">Due Date</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{formatDueDate(bill.due_date)}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-medium">Autopay</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5">{bill.auto_post ? 'On' : 'Manual'}</p>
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
