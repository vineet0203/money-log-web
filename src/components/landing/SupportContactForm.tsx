'use client';

import React, { useState } from 'react';
import { z } from 'zod';
import { CheckCircle2, Send } from 'lucide-react';
import api from '@/lib/axios';

const supportSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(100),
  lastName: z.string().trim().min(1, 'Last name is required').max(100),
  workEmail: z.string().trim().email('Please enter a valid email address').max(255),
  mobileNumber: z.string().trim().max(30).optional().or(z.literal('')),
  message: z.string().trim().min(5, 'Please describe how we can help').max(2000),
});

export function SupportContactForm() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [message, setMessage] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = supportSchema.safeParse({
      firstName,
      lastName,
      workEmail,
      mobileNumber,
      message,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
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
        type: 'contact_us',
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        workEmail: parsed.data.workEmail,
        mobileNumber: parsed.data.mobileNumber || undefined,
        message: parsed.data.message,
      });
      setIsSubmitted(true);
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.error || 'Failed to send your message. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBase =
    'w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all';
  const inputNormal = 'border-slate-200 focus:ring-[#159A1D]/20 focus:border-[#159A1D]';
  const inputError = 'border-rose-500 focus:ring-rose-500/20 focus:border-rose-500';

  if (isSubmitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-[#159A1D]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Message Sent</h3>
        <p className="mt-1.5 text-sm text-slate-600">
          Thank you for reaching out! Our support team at{' '}
          <span className="font-semibold text-slate-800">support@moneylog.com</span> has received
          your message and will get back to you shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setFirstName('');
            setLastName('');
            setWorkEmail('');
            setMobileNumber('');
            setMessage('');
            setIsSubmitted(false);
          }}
          className="mt-4 inline-flex items-center justify-center rounded-full border border-emerald-300 bg-white px-5 py-2 text-xs font-bold text-[#159A1D] hover:bg-emerald-50"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            First Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="John"
            className={`${inputBase} ${fieldErrors.firstName ? inputError : inputNormal}`}
          />
          {fieldErrors.firstName && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.firstName}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Last Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Doe"
            className={`${inputBase} ${fieldErrors.lastName ? inputError : inputNormal}`}
          />
          {fieldErrors.lastName && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.lastName}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            type="email"
            value={workEmail}
            onChange={(e) => setWorkEmail(e.target.value)}
            placeholder="you@example.com"
            className={`${inputBase} ${fieldErrors.workEmail ? inputError : inputNormal}`}
          />
          {fieldErrors.workEmail && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.workEmail}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Phone Number <span className="text-slate-400">(Optional)</span>
          </label>
          <input
            type="tel"
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="+1 555 000 0000"
            className={`${inputBase} ${fieldErrors.mobileNumber ? inputError : inputNormal}`}
          />
          {fieldErrors.mobileNumber && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.mobileNumber}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          How can we help? <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe your question, feedback, or support request..."
          className={`${inputBase} ${fieldErrors.message ? inputError : inputNormal}`}
        />
        {fieldErrors.message && (
          <p className="mt-1 text-xs text-rose-600">{fieldErrors.message}</p>
        )}
      </div>

      {submitError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {submitError}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#159A1D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#117e18] disabled:opacity-60 sm:w-auto"
      >
        <Send className="h-4 w-4" />
        <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
      </button>
    </form>
  );
}
