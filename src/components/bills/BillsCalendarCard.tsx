"use client";

import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  Building2,
  Plus,
  ScanLine,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { BillCalendarItem, useGetBillsCalendar } from '@/hooks/queries/subscriptions';

interface QuickActionsCardProps {
  onPayBill: () => void;
  onAddBiller: () => void;
  onAddTransaction: () => void;
  onScanBill: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const STATUS_PRIORITY: Record<BillCalendarItem['status'], number> = {
  Overdue: 4,
  Due: 3,
  Scheduled: 2,
  Paid: 1,
};

export function QuickActionsCard({
  onPayBill,
  onAddBiller,
  onAddTransaction,
  onScanBill,
}: QuickActionsCardProps) {
  const quickActions = [
    { label: 'Pay a Bill', icon: CreditCard, onClick: onPayBill, iconColor: 'text-[#159A1D]' },
    { label: 'Add Biller / Vendor', icon: Building2, onClick: onAddBiller, iconColor: 'text-[#159A1D]' },
    { label: 'Add Transaction', icon: Plus, onClick: onAddTransaction, iconColor: 'text-slate-800' },
    { label: 'Scan Bill / Statement', icon: ScanLine, onClick: onScanBill, iconColor: 'text-[#159A1D]' },
  ];

  return (
    <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-100">
      <h3 className="text-base font-bold text-slate-800 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-4 gap-2">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className="flex flex-col items-center justify-start text-center gap-2 py-1.5 px-1 rounded-xl hover:bg-slate-50/80 transition-colors group"
            >
              <div className={`w-10 h-10 rounded-xl bg-slate-100/80 flex items-center justify-center transition-transform group-hover:scale-105 ${action.iconColor}`}>
                <Icon size={18} strokeWidth={2} />
              </div>
              <span className="text-[11px] font-medium text-slate-700 leading-snug">
                {action.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PaymentCalendarCard() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<{ year: number; month: number; day: number }>({
    year: today.getFullYear(),
    month: today.getMonth(),
    day: today.getDate(),
  });

  const monthParam = `${year}-${String(month + 1).padStart(2, '0')}`;
  const { data: calendarData } = useGetBillsCalendar(monthParam);

  const billsByDay = useMemo(() => {
    const map = new Map<number, BillCalendarItem[]>();
    for (const item of calendarData?.data || []) {
      const existing = map.get(item.day) || [];
      existing.push(item);
      map.set(item.day, existing);
    }
    return map;
  }, [calendarData]);

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const getDayPrimaryStatus = (day: number): BillCalendarItem['status'] | undefined => {
    const items = billsByDay.get(day);
    if (!items || items.length === 0) return undefined;
    return [...items].sort((a, b) => STATUS_PRIORITY[b.status] - STATUS_PRIORITY[a.status])[0].status;
  };

  const goToToday = () => {
    const now = new Date();
    setYear(now.getFullYear());
    setMonth(now.getMonth());
    setSelectedDate({
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
    });
  };

  const isSelectedMonth = selectedDate.year === year && selectedDate.month === month;
  const selectedDayBills = isSelectedMonth ? billsByDay.get(selectedDate.day) || [] : [];

  return (
    <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-slate-800">Payment Calendar</h3>
        <button
          type="button"
          onClick={goToToday}
          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#159A1D] bg-emerald-50 border border-emerald-200/70 hover:bg-emerald-100/70 transition-colors"
        >
          Today
        </button>
      </div>

      {/* Month Selector */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={prevMonth}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-bold text-slate-800">
          {MONTH_NAMES[month]} {year}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          aria-label="Next month"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2 text-center">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-[11px] font-medium text-slate-400 py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
          <div key={`empty-${idx}`} className="h-8" />
        ))}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const status = getDayPrimaryStatus(day);
          const isToday =
            year === today.getFullYear() &&
            month === today.getMonth() &&
            day === today.getDate();
          const isSelected = isSelectedMonth && selectedDate.day === day;

          let dayClass = 'text-slate-700 hover:bg-slate-100';
          if (isToday) {
            dayClass = 'bg-[#117A17] text-white font-bold shadow-xs';
          } else if (status === 'Overdue') {
            dayClass = 'bg-rose-50 text-rose-700 font-semibold border border-rose-200/70';
          } else if (status === 'Due') {
            dayClass = 'bg-amber-50 text-amber-700 font-semibold border border-amber-200/70';
          } else if (status === 'Scheduled') {
            dayClass = 'bg-blue-50 text-blue-700 font-semibold border border-blue-200/70';
          } else if (status === 'Paid') {
            dayClass = 'bg-emerald-50 text-[#159A1D] font-semibold border border-emerald-200/70';
          }

          if (isSelected) {
            dayClass = `${dayClass} ring-2 ring-[#159A1D] ring-offset-1 font-semibold`;
          }

          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDate({ year, month, day })}
              className={`h-8 w-8 mx-auto rounded-lg text-xs flex items-center justify-center transition-all ${dayClass}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Selected day bills preview */}
      {selectedDayBills.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
          {selectedDayBills.map((item) => (
            <div key={item.id} className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 truncate pr-2">{item.name}</span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-semibold text-slate-900">
                  ${item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                    item.status === 'Overdue'
                      ? 'bg-rose-50 text-rose-700'
                      : item.status === 'Due'
                      ? 'bg-amber-50 text-amber-700'
                      : item.status === 'Scheduled'
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-emerald-50 text-[#159A1D]'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-start gap-x-4 gap-y-1.5 mt-4 pt-3 border-t border-slate-100 text-[11px] font-medium text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          Due
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#159A1D]" />
          Paid
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          Scheduled
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500" />
          Overdue
        </span>
      </div>
    </div>
  );
}
