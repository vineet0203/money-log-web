'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Mail,
  Phone,
  Globe,
  Camera,
  Trash2,
  Check,
  AlertCircle,
  ShieldCheck,
  Calendar,
  Save,
  RotateCcw,
} from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useGetProfile, useUpdateProfile, useDeleteAccount, UserProfile } from '@/hooks/queries/user';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Modal } from '@/components/ui/Modal';
import { logoutUser } from '@/lib/axios';
import 'react-phone-number-input/style.css';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';

const COMMON_TIMEZONES = [
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST, GMT+05:30)' },
  { value: 'UTC', label: 'UTC (Coordinated Universal Time, GMT+00:00)' },
  { value: 'America/New_York', label: 'America/New_York (Eastern Time, GMT-05:00)' },
  { value: 'America/Chicago', label: 'America/Chicago (Central Time, GMT-06:00)' },
  { value: 'America/Denver', label: 'America/Denver (Mountain Time, GMT-07:00)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (Pacific Time, GMT-08:00)' },
  { value: 'Europe/London', label: 'Europe/London (GMT / BST)' },
  { value: 'Europe/Paris', label: 'Europe/Paris (CET, GMT+01:00)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin (CET, GMT+01:00)' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai (GST, GMT+04:00)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT, GMT+08:00)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (JST, GMT+09:00)' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney (AEST, GMT+10:00)' },
  { value: 'America/Toronto', label: 'America/Toronto (Eastern Time, GMT-05:00)' },
  { value: 'America/Sao_Paulo', label: 'America/Sao_Paulo (BRT, GMT-03:00)' },
  { value: 'Africa/Johannesburg', label: 'Africa/Johannesburg (SAST, GMT+02:00)' },
  { value: 'Asia/Hong_Kong', label: 'Asia/Hong_Kong (HKT, GMT+08:00)' },
  { value: 'Asia/Bangkok', label: 'Asia/Bangkok (ICT, GMT+07:00)' },
  { value: 'Pacific/Auckland', label: 'Pacific/Auckland (NZST, GMT+12:00)' },
];

function ProfileForm({ profile }: { profile: UserProfile }) {
  const updateProfileMutation = useUpdateProfile();
  const { enqueueSnackbar } = useSnackbar();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states initialized directly from profile
  const [name, setName] = useState(profile.name || '');
  const [phone, setPhone] = useState<string | undefined>(profile.phone_number || undefined);
  const [timezone, setTimezone] = useState(profile.timezone || 'UTC');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPhotoRemoved, setIsPhotoRemoved] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // Account Deletion States
  const deleteAccountMutation = useDeleteAccount();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteStep, setDeleteStep] = useState<1 | 2>(1);
  const [deleteEmailInput, setDeleteEmailInput] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleOpenDeleteModal = () => {
    setDeleteEmailInput('');
    setDeleteError(null);
    setDeleteStep(1);
    setIsDeleteModalOpen(true);
  };

  const handleProceedToDeleteConfirm = () => {
    const trimmed = deleteEmailInput.trim().toLowerCase();
    const currentEmail = (profile.email || '').trim().toLowerCase();

    if (!trimmed) {
      setDeleteError('Please enter your email address to continue.');
      return;
    }

    if (trimmed !== currentEmail) {
      setDeleteError('Entered email does not match your registered account email.');
      return;
    }

    setDeleteError(null);
    setDeleteStep(2);
  };

  const handleConfirmDelete = async () => {
    try {
      setDeleteError(null);
      await deleteAccountMutation.mutateAsync(deleteEmailInput.trim());
      enqueueSnackbar('Your account and all data have been permanently deleted.', {
        variant: 'success',
      });
      setIsDeleteModalOpen(false);
      logoutUser('Account deleted by user');
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Failed to delete account.';
      setDeleteError(msg);
      enqueueSnackbar(msg, { variant: 'error' });
    }
  };

  // Clean up preview object URL on unmount or file change
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const getInitials = (nameStr?: string | null) => {
    if (!nameStr || !nameStr.trim()) return 'U';
    const parts = nameStr.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return nameStr.substring(0, 2).toUpperCase();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      enqueueSnackbar('Image size exceeds 5MB limit.', { variant: 'warning' });
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      enqueueSnackbar('Please select a valid image (JPEG, PNG, or WebP).', { variant: 'warning' });
      return;
    }

    setSelectedFile(file);
    setIsPhotoRemoved(false);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setIsPhotoRemoved(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleReset = () => {
    setName(profile.name || '');
    setPhone(profile.phone_number || undefined);
    setTimezone(profile.timezone || 'UTC');
    setSelectedFile(null);
    setPreviewUrl(null);
    setIsPhotoRemoved(false);
    setPhoneError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isDirty = Boolean(
    name !== (profile.name || '') ||
      (phone || '') !== (profile.phone_number || '') ||
      timezone !== (profile.timezone || 'UTC') ||
      selectedFile !== null ||
      (isPhotoRemoved && profile.profile_image_url)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError(null);

    if (phone && phone.trim() !== '') {
      if (!isValidPhoneNumber(phone)) {
        setPhoneError('Please enter a valid phone number for the selected country');
        return;
      }
    }

    try {
      if (selectedFile) {
        const formData = new FormData();
        formData.append('profile_image', selectedFile);
        formData.append('name', name.trim());
        if (phone) formData.append('phone_number', phone.trim());
        formData.append('timezone', timezone);

        await updateProfileMutation.mutateAsync(formData);
      } else {
        const payload: {
          name: string;
          phone_number?: string | null;
          timezone: string;
          remove_profile_image?: boolean;
        } = {
          name: name.trim(),
          phone_number: phone ? phone.trim() : null,
          timezone,
        };

        if (isPhotoRemoved) {
          payload.remove_profile_image = true;
        }

        await updateProfileMutation.mutateAsync(payload);
      }

      enqueueSnackbar('Profile updated successfully!', { variant: 'success' });
    } catch (err: unknown) {
      console.error('Profile update error:', err);
      const errorObj = err as { response?: { status?: number; data?: { error?: string } }; message?: string };
      const serverMsg = errorObj.response?.data?.error || errorObj.message || 'Failed to update profile';
      enqueueSnackbar(serverMsg, { variant: 'error' });
    }
  };

  const displayImageUrl = !isPhotoRemoved ? previewUrl || profile.profile_image_url : null;

  const timezoneOptions = [...COMMON_TIMEZONES];
  if (timezone && !timezoneOptions.some((tz) => tz.value === timezone)) {
    timezoneOptions.unshift({ value: timezone, label: `${timezone} (Current)` });
  }

  const memberSinceDate = profile.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <div className="max-w-4xl mx-auto pb-12 space-y-6">
      {/* Top Identity Card */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-5">
            {/* Avatar with Upload Action */}
            <div className="relative group shrink-0">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#159A1D] flex items-center justify-center text-white text-3xl font-extrabold tracking-wider overflow-hidden shadow-inner border-2 border-white ring-2 ring-slate-100">
                {displayImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={displayImageUrl}
                    alt={profile.name || 'User Avatar'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{getInitials(name || profile.name)}</span>
                )}
              </div>

              {/* Upload Overlay Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 rounded-full bg-black/40 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-2xs"
                title="Change Photo"
              >
                <Camera className="w-6 h-6 mb-1" />
                <span className="text-[10px] font-semibold">Change</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {/* User Title & Badges */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {name || profile.name || 'Personal Account'}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                {profile.email || 'No email registered'} {phone ? `· ${phone}` : profile.phone_number ? `· ${profile.phone_number}` : ''}
              </p>
              {memberSinceDate && (
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium pt-0.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Member since {memberSinceDate}</span>
                </div>
              )}
            </div>
          </div>

          {/* Photo Actions on Desktop */}
          <div className="flex items-center gap-2 self-start sm:self-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="gap-2"
            >
              <Camera className="w-4 h-4 text-slate-500" />
              <span>Change Photo</span>
            </Button>

            {(displayImageUrl || selectedFile) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemovePhoto}
                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 gap-1.5"
                title="Remove photo"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove</span>
              </Button>
            )}
          </div>
        </div>

        {/* Profile Edit Form */}
        <form onSubmit={handleSubmit} className="pt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {/* Full Name */}
            <div>
              <Input
                label="Full Name"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<User size={16} />}
                sizeVariant="md"
                required
              />
              <p className="text-[11px] text-slate-400 mt-1 pl-1 font-medium">
                Your name as displayed across your reports and invoices.
              </p>
            </div>

            {/* Email Address (Verified Primary Identity - Locked) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Primary ID
                </span>
              </div>
              <div className="relative">
                <Input
                  value={profile.email || ''}
                  disabled
                  readOnly
                  leftIcon={<Mail size={16} />}
                  sizeVariant="md"
                  className="bg-slate-50 text-slate-500 font-medium cursor-not-allowed border-slate-200"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1 pl-1 font-medium">
                Your email is your verified primary login ID and cannot be changed.
              </p>
            </div>

            {/* Mobile Number (Editable) */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">
                Mobile Number
              </label>
              <div
                className={`flex items-center w-full rounded-xl border bg-white px-3.5 text-sm transition-all shadow-xs focus-within:ring-2 [&_.PhoneInputInput]:py-2.5 [&_.PhoneInputInput]:text-sm [&_.PhoneInputInput]:font-medium [&_.PhoneInputInput]:text-slate-900 [&_.PhoneInputInput]:placeholder:text-slate-400 [&_.PhoneInputCountry]:mr-2.5 ${
                  phoneError
                    ? 'border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-500/20'
                    : 'border-slate-200 focus-within:border-[#159A1D] focus-within:ring-[#159A1D]/20'
                }`}
              >
                <PhoneInput
                  international
                  defaultCountry="US"
                  value={phone}
                  onChange={(val) => {
                    setPhone(val);
                    if (phoneError) setPhoneError(null);
                  }}
                  className="w-full text-sm font-medium"
                  placeholder="Enter mobile number"
                />
              </div>
              {phoneError && (
                <p className="text-xs font-semibold text-rose-500 mt-1">{phoneError}</p>
              )}
              <p className="text-[11px] text-slate-400 mt-1 pl-1 font-medium">
                Used for SMS notifications, security alerts, and contact.
              </p>
            </div>

            {/* Timezone Preference */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                <Globe size={14} className="text-slate-400" />
                <span>Timezone</span>
              </label>
              <Select
                options={timezoneOptions}
                value={timezone}
                onChange={(val) => setTimezone(val)}
                searchable
                searchPlaceholder="Search timezone or city..."
                size="md"
              />
              <p className="text-[11px] text-slate-400 mt-1 pl-1 font-medium">
                Used to evaluate midnight bill schedules and recurring reminders.
              </p>
            </div>
          </div>

          {/* Form Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-slate-100 gap-4">
            <div className="flex items-center gap-2">
              {isDirty ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  Unsaved changes
                </span>
              ) : (
                <span className="text-xs text-slate-400 font-medium">
                  All personal details are up to date.
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {isDirty && (
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={handleReset}
                  disabled={updateProfileMutation.isPending}
                  className="flex-1 sm:flex-initial gap-1.5"
                >
                  <RotateCcw className="w-4 h-4 text-slate-500" />
                  <span>Reset</span>
                </Button>
              )}

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!isDirty || updateProfileMutation.isPending}
                loading={updateProfileMutation.isPending}
                className="flex-1 sm:flex-initial gap-2 min-w-[140px]"
              >
                {!updateProfileMutation.isPending && <Save className="w-4 h-4" />}
                <span>{updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}</span>
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* Account Security & Info Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-500">
          Account Security & Preferences
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
            <span className="text-xs font-semibold text-slate-400">Account Type</span>
            <p className="text-sm font-bold text-slate-800">Single-Tenant Owner</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
            <span className="text-xs font-semibold text-slate-400">Authentication</span>
            <p className="text-sm font-bold text-slate-800">Two-Factor SMS OTP</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
            <span className="text-xs font-semibold text-slate-400">Account ID</span>
            <p className="text-sm font-bold font-mono text-slate-800">USR-{profile.id.toString().padStart(4, '0')}</p>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-2xl p-6 border border-rose-100 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-rose-600 uppercase tracking-wider">
              Danger Zone
            </h3>
            <p className="text-xs text-slate-500 max-w-xl">
              Permanently delete your account along with all income, expense and transfer transactions, Point of Sale catalog, orders, and connected bank data.
            </p>
          </div>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={handleOpenDeleteModal}
            className="shrink-0 gap-1.5 self-start sm:self-center"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Account</span>
          </Button>
        </div>
      </div>

      {/* Account Deletion Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          if (!deleteAccountMutation.isPending) setIsDeleteModalOpen(false);
        }}
        title={deleteStep === 1 ? "Delete Account" : "Permanent Deletion Confirmation"}
        hideFooter={true}
        maxWidth="max-w-md"
      >
        {deleteStep === 1 ? (
          <div className="space-y-4">
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <p className="text-xs text-rose-700 leading-relaxed">
                To protect your account and verify your identity, please enter your registered email address to proceed.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Confirm Your Email Address</label>
              <Input
                type="email"
                value={deleteEmailInput}
                onChange={(e) => {
                  setDeleteEmailInput(e.target.value);
                  if (deleteError) setDeleteError(null);
                }}
                placeholder="Enter your registered email"
                className="w-full"
              />
              {deleteError && (
                <p className="text-xs font-semibold text-rose-600 mt-1">{deleteError}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <Button
                variant="outline"
                size="md"
                onClick={() => setIsDeleteModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="md"
                onClick={handleProceedToDeleteConfirm}
              >
                Next
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-rose-700 font-bold text-xs uppercase tracking-wider">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                <span>Permanent Destruction Warning</span>
              </div>
              <p className="text-xs text-rose-800 leading-relaxed font-medium">
                This action is irreversible. All of your personal and business data will be permanently wiped across Money Log:
              </p>
              <ul className="text-xs text-rose-700 list-disc list-inside space-y-1 pt-1 font-medium">
                <li>All income, expense, and transfer transactions</li>
                <li>All Point of Sale (POS) orders, sales, and products</li>
                <li>All POS suppliers, purchase bills, and inventory receipts</li>
                <li>All recurring bills, subscriptions, and renewal schedules</li>
                <li>All linked bank accounts and Plaid data</li>
                <li>All custom categories, budgets, and financial analytics</li>
                <li>Your profile and login credentials</li>
              </ul>
            </div>

            {deleteError && (
              <p className="text-xs font-semibold text-rose-600">{deleteError}</p>
            )}

            <div className="flex items-center justify-end gap-3 pt-3">
              <Button
                variant="outline"
                size="md"
                disabled={deleteAccountMutation.isPending}
                onClick={() => setDeleteStep(1)}
              >
                Back
              </Button>
              <Button
                variant="danger"
                size="md"
                loading={deleteAccountMutation.isPending}
                disabled={deleteAccountMutation.isPending}
                onClick={handleConfirmDelete}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                Permanently Delete Everything
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function UserProfileView() {
  const { data: profile, isLoading, isError } = useGetProfile();

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-xs space-y-6">
          <div className="flex items-center gap-6">
            <Skeleton variant="circular" width={96} height={96} />
            <div className="space-y-2 flex-1">
              <Skeleton variant="text" width="40%" height={24} />
              <Skeleton variant="text" width="60%" height={16} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <Skeleton variant="rectangular" width="100%" height={60} className="rounded-xl" />
            <Skeleton variant="rectangular" width="100%" height={60} className="rounded-xl" />
            <Skeleton variant="rectangular" width="100%" height={60} className="rounded-xl" />
            <Skeleton variant="rectangular" width="100%" height={60} className="rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-white rounded-2xl border border-slate-100 shadow-xs text-center space-y-3">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h3 className="text-base font-bold text-slate-900">Failed to load user profile</h3>
        <p className="text-sm text-slate-500">Please check your network connection and try again.</p>
        <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  // Key the form with profile details to automatically reset state on fresh profile data
  return <ProfileForm key={`${profile.id}-${profile.name}-${profile.email}-${profile.profile_image_url}`} profile={profile} />;
}

export default UserProfileView;
