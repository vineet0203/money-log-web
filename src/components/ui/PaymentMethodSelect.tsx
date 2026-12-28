'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Plus, Search, X } from 'lucide-react';
import { useGetPaymentMethods } from '@/hooks/queries/transactions';

interface PaymentMethodSelectProps {
  label?: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  compact?: boolean;
  className?: string;
}

const ESTIMATED_DROPDOWN_HEIGHT = 276;

export function PaymentMethodSelect({
  label,
  value = '',
  onChange,
  placeholder = 'Select or enter payment method...',
  error,
  compact = false,
  className = '',
}: PaymentMethodSelectProps) {
  const { data: methods = [] } = useGetPaymentMethods();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [mounted, setMounted] = useState(false);
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({});

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUpward = spaceBelow < ESTIMATED_DROPDOWN_HEIGHT && spaceAbove > spaceBelow;

    if (openUpward) {
      setPopoverStyle({
        position: 'fixed',
        left: rect.left,
        width: rect.width,
        bottom: window.innerHeight - rect.top + 6,
        maxHeight: Math.min(ESTIMATED_DROPDOWN_HEIGHT, Math.max(160, spaceAbove)),
      });
    } else {
      setPopoverStyle({
        position: 'fixed',
        left: rect.left,
        width: rect.width,
        top: rect.bottom + 6,
        maxHeight: Math.min(ESTIMATED_DROPDOWN_HEIGHT, Math.max(160, spaceBelow)),
      });
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setSearch('');
      return;
    }

    updatePosition();
    setTimeout(() => inputRef.current?.focus(), 0);

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [isOpen, updatePosition]);

  const trimmedSearch = search.trim();

  const filteredOptions = useMemo(() => {
    if (!trimmedSearch) return methods;
    const q = trimmedSearch.toLowerCase();
    return methods.filter((m) => m.toLowerCase().includes(q));
  }, [methods, trimmedSearch]);

  const hasExactMatch = useMemo(() => {
    if (!trimmedSearch) return true;
    const q = trimmedSearch.toLowerCase();
    return methods.some((m) => m.toLowerCase() === q);
  }, [methods, trimmedSearch]);

  const selectValue = (val: string) => {
    onChange(val);
    setIsOpen(false);
    setSearch('');
  };

  const dropdownPortal =
    isOpen && mounted
      ? createPortal(
          <div
            ref={dropdownRef}
            style={popoverStyle}
            className="z-[9999] flex flex-col rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
          >
            <div className="p-2 border-b border-slate-100 shrink-0">
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (trimmedSearch) {
                        selectValue(
                          filteredOptions.length > 0 && hasExactMatch
                            ? filteredOptions[0]
                            : trimmedSearch
                        );
                      }
                    } else if (e.key === 'Escape') {
                      setIsOpen(false);
                    }
                  }}
                  placeholder="Search or type custom method..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#159A1D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-1">
              {trimmedSearch && !hasExactMatch && (
                <button
                  type="button"
                  onClick={() => selectValue(trimmedSearch)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-[#159A1D] bg-emerald-50/70 hover:bg-emerald-50 border-b border-emerald-100"
                >
                  <Plus size={14} className="shrink-0" />
                  <span className="truncate">Use &ldquo;{trimmedSearch}&rdquo;</span>
                </button>
              )}

              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                  const selected = value.toLowerCase() === option.toLowerCase();
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => selectValue(option)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                        selected
                          ? 'bg-emerald-50 text-[#159A1D] font-bold'
                          : 'text-slate-700 hover:bg-slate-50 font-medium'
                      }`}
                    >
                      <span className="truncate">{option}</span>
                      {selected && <Check size={14} className="shrink-0 text-[#159A1D]" />}
                    </button>
                  );
                })
              ) : (
                !trimmedSearch && (
                  <p className="px-3 py-3 text-xs text-slate-400 text-center">
                    No payment methods found. Type to add a custom one.
                  </p>
                )
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={`w-full space-y-1 ${className}`}>
      {label && (
        <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">{label}</label>
      )}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 bg-white border rounded-xl text-left shadow-xs transition-all ${
          compact ? 'px-3 py-2 text-xs sm:text-sm' : 'px-3.5 py-2.5 text-sm'
        } ${
          error
            ? 'border-rose-500 focus:ring-rose-500/20'
            : isOpen
            ? 'border-[#159A1D] ring-2 ring-[#159A1D]/20'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <span
          className={`truncate ${
            value ? 'text-slate-900 font-medium' : 'text-slate-400'
          }`}
        >
          {value || placeholder}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  onChange('');
                }
              }}
              className="p-0.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Clear payment method"
            >
              <X size={14} />
            </span>
          )}
          <ChevronDown
            size={16}
            className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {dropdownPortal}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
