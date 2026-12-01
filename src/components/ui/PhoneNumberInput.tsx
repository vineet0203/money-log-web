"use client";

import React from 'react';
import 'react-phone-number-input/style.css';
import PhoneInput, { Country } from 'react-phone-number-input';

export interface PhoneNumberInputProps {
  value?: string;
  onChange: (value?: string) => void;
  placeholder?: string;
  defaultCountry?: Country;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function PhoneNumberInput({
  value,
  onChange,
  placeholder = 'Enter phone number',
  defaultCountry = 'US',
  error,
  disabled = false,
  className = '',
}: PhoneNumberInputProps) {
  return (
    <div className={className}>
      <div
        className={`flex items-center w-full rounded-xl border bg-white px-3.5 text-sm transition-all focus-within:ring-2 [&_.PhoneInputInput]:py-2.5 [&_.PhoneInputInput]:text-sm [&_.PhoneInputInput]:font-medium [&_.PhoneInputInput]:text-slate-800 [&_.PhoneInputInput]:placeholder:text-slate-400 [&_.PhoneInputInput]:focus:outline-none [&_.PhoneInputCountry]:mr-2.5 ${
          error
            ? 'border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-500/20'
            : 'border-slate-200 focus-within:border-[#159A1D] focus-within:ring-[#159A1D]/20'
        } ${disabled ? 'opacity-60 pointer-events-none bg-slate-50' : ''}`}
      >
        <PhoneInput
          international
          defaultCountry={defaultCountry}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="w-full text-sm font-medium"
          placeholder={placeholder}
        />
      </div>
      {error && (
        <p className="text-xs font-semibold text-rose-500 mt-1">{error}</p>
      )}
    </div>
  );
}
