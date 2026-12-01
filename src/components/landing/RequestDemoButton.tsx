"use client";

import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Info, Lock, PlayCircle } from 'lucide-react';
import { DatePicker } from '@/components/ui/DatePicker';
import { Modal } from '@/components/ui/Modal';
import { PhoneNumberInput } from '@/components/ui/PhoneNumberInput';
import { Select } from '@/components/ui/Select';
import api from '@/lib/axios';
import {
  getLocalTodayDateString,
  parseTimeSlotToMinutes,
  requestDemoSchema,
} from '@/validations/demo';

interface RequestDemoButtonProps {
  className?: string;
  size?: 'md' | 'lg';
}

const TIME_SLOTS = [
  { value: '09:00 AM', label: '09:00 AM' },
  { value: '10:00 AM', label: '10:00 AM' },
  { value: '11:00 AM', label: '11:00 AM' },
  { value: '12:00 PM', label: '12:00 PM' },
  { value: '02:00 PM', label: '02:00 PM' },
  { value: '03:00 PM', label: '03:00 PM' },
  { value: '04:00 PM', label: '04:00 PM' },
  { value: '05:00 PM', label: '05:00 PM' },
];

export default function RequestDemoButton({
  className = '',
  size = 'lg',
}: RequestDemoButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState<string | undefined>();
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [address, setAddress] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const todayStr = getLocalTodayDateString();

  const availableTimeSlots = React.useMemo(() => {
    if (scheduleDate !== todayStr) return TIME_SLOTS;
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return TIME_SLOTS.filter((slot) => parseTimeSlotToMinutes(slot.value) > nowMinutes);
  }, [scheduleDate, todayStr]);

  useEffect(() => {
    if (
      scheduleDate === todayStr &&
      scheduleTime &&
      !availableTimeSlots.some((s) => s.value === scheduleTime)
    ) {
      setScheduleTime('');
    }
  }, [scheduleDate, todayStr, scheduleTime, availableTimeSlots]);

  useEffect(() => {
    if (isOpen) {
      setFieldErrors({});
      setSubmitError('');
      setIsSubmitted(false);
    }
  }, [isOpen]);

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setWorkEmail('');
    setMobileNumber(undefined);
    setScheduleDate('');
    setScheduleTime('');
    setAddress('');
    setFieldErrors({});
    setSubmitError('');
    setIsSubmitted(false);
  };

  const handleClose = () => {
    resetForm();
    setIsOpen(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = requestDemoSchema.safeParse({
      firstName,
      lastName,
      workEmail,
      mobileNumber: mobileNumber || '',
      scheduleDate,
      scheduleTime,
      address,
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
    setSubmitError('');
    setIsSubmitting(true);
    try {
      await api.post('/inquiries', {
        type: 'request_demo',
        firstName: result.data.firstName,
        lastName: result.data.lastName,
        workEmail: result.data.workEmail,
        mobileNumber: result.data.mobileNumber,
        scheduleDate: result.data.scheduleDate,
        scheduleTime: result.data.scheduleTime,
        address: result.data.address,
      });
      setIsSubmitted(true);
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.error || 'Failed to submit demo request. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const sizeClasses =
    size === 'md'
      ? 'px-6 py-3.5 text-sm sm:px-7 sm:py-4'
      : 'px-6 py-3.5 text-base';

  const inputBase =
    'w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all';
  const inputNormal =
    'border-slate-200 focus:ring-[#159A1D]/20 focus:border-[#159A1D]';
  const inputError =
    'border-rose-500 focus:ring-rose-500/20 focus:border-rose-500';

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`ml-press group inline-flex w-full items-center justify-center rounded-full border border-emerald-200 bg-white font-bold whitespace-nowrap text-[#159A1D] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/70 hover:shadow-[0_16px_30px_-18px_rgba(21,154,29,0.45)] sm:w-auto ${sizeClasses} ${className}`}
      >
        <PlayCircle className="mr-2 h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
        Request Demo
      </button>

      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title="Request a Demo"
        description="Tell us a little about your needs and choose a convenient time to connect."
        maxWidth="max-w-2xl"
        hideFooter={true}
      >
        {isSubmitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#159A1D] flex items-center justify-center mx-auto">
              <CheckCircle2 size={30} />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-slate-900">
                Demo Request Received
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Thank you, <span className="font-semibold text-slate-700">{firstName}</span>. Our{' '}
                <span className="font-semibold text-[#159A1D]">moneylog</span> team will connect with you on{' '}
                <span className="font-semibold text-slate-700">{scheduleDate}</span> at{' '}
                <span className="font-semibold text-slate-700">{scheduleTime}</span>.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-7 py-2.5 rounded-full bg-[#159A1D] hover:bg-green-700 text-white text-sm font-bold transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {submitError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {submitError}
              </div>
            )}
            <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 px-3.5 py-2.5 text-xs text-emerald-900">
              <span className="w-7 h-7 rounded-lg bg-white text-[#159A1D] flex items-center justify-center shadow-2xs shrink-0">
                <Calendar size={15} />
              </span>
              <span className="font-medium">
                Schedule a personalized <span className="font-bold">moneylog</span> walkthrough with our product team.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* First Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  First Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    clearFieldError('firstName');
                  }}
                  placeholder="Enter your first name"
                  className={`${inputBase} ${fieldErrors.firstName ? inputError : inputNormal}`}
                />
                {fieldErrors.firstName && (
                  <p className="text-xs font-semibold text-rose-500 mt-1">{fieldErrors.firstName}</p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Last Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    clearFieldError('lastName');
                  }}
                  placeholder="Enter your last name"
                  className={`${inputBase} ${fieldErrors.lastName ? inputError : inputNormal}`}
                />
                {fieldErrors.lastName && (
                  <p className="text-xs font-semibold text-rose-500 mt-1">{fieldErrors.lastName}</p>
                )}
              </div>

              {/* Work Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Work Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={workEmail}
                  onChange={(e) => {
                    setWorkEmail(e.target.value);
                    clearFieldError('workEmail');
                  }}
                  placeholder="Enter your work email"
                  className={`${inputBase} ${fieldErrors.workEmail ? inputError : inputNormal}`}
                />
                {fieldErrors.workEmail && (
                  <p className="text-xs font-semibold text-rose-500 mt-1">{fieldErrors.workEmail}</p>
                )}
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number <span className="text-rose-500">*</span>
                </label>
                <PhoneNumberInput
                  value={mobileNumber}
                  onChange={(val) => {
                    setMobileNumber(val);
                    clearFieldError('mobileNumber');
                  }}
                  placeholder="(555) 123-4567"
                  error={fieldErrors.mobileNumber}
                />
              </div>

              {/* Schedule Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Schedule Date <span className="text-rose-500">*</span>
                </label>
                <DatePicker
                  value={scheduleDate}
                  min={todayStr}
                  onChange={(val) => {
                    setScheduleDate(val);
                    clearFieldError('scheduleDate');
                  }}
                  placeholder="Select a date"
                  error={fieldErrors.scheduleDate}
                  className="!py-2.5 !px-3.5 !pr-10 !shadow-none !text-slate-800"
                />
              </div>

              {/* Schedule Time */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Schedule Time <span className="text-rose-500">*</span>
                </label>
                <Select
                  value={scheduleTime}
                  onChange={(val) => {
                    setScheduleTime(val);
                    clearFieldError('scheduleTime');
                  }}
                  options={availableTimeSlots}
                  placeholder={
                    scheduleDate === todayStr && availableTimeSlots.length === 0
                      ? 'No slots left today — choose another date'
                      : 'Select a time'
                  }
                  disabled={scheduleDate === todayStr && availableTimeSlots.length === 0}
                  error={fieldErrors.scheduleTime}
                />
              </div>
            </div>

            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Info size={14} className="text-[#159A1D] shrink-0" />
              All times are shown in your local time zone.
            </p>

            {/* Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Address <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  clearFieldError('address');
                }}
                placeholder="Street address, city, state, ZIP code"
                className={`${inputBase} resize-y ${fieldErrors.address ? inputError : inputNormal}`}
              />
              {fieldErrors.address && (
                <p className="text-xs font-semibold text-rose-500 mt-1">{fieldErrors.address}</p>
              )}
            </div>

            {/* Footer Actions */}
            <div className="pt-2 space-y-3">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-7 py-3 rounded-full bg-[#159A1D] hover:bg-green-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Demo Request'}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 text-sm font-semibold text-[#159A1D] hover:text-green-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                <Lock size={12} />
                Your information will only be used to arrange your demo.
              </p>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
