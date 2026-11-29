import React, { useState } from 'react';
import { Loader2, ShieldCheck, User as UserIcon } from 'lucide-react';
import api from '../../api/axios';
import type { User } from '../../types/auth';
import { getErrorMessage } from '../../utils/errors';

interface Props {
  user: User;
  onUserUpdate: (patch: Partial<User>) => void;
}

interface Feedback {
  type: 'success' | 'error';
  text: string;
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';
const buttonClass =
  'flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto';

function FeedbackMessage({ feedback }: { feedback: Feedback | null }) {
  if (!feedback) return null;
  const style =
    feedback.type === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : 'border-red-200 bg-red-50 text-red-600';
  return (
    <p
      role={feedback.type === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border p-3 text-sm ${style}`}
    >
      {feedback.text}
    </p>
  );
}

function ProfileForm({ user, onUserUpdate }: Props) {
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const unchanged = name.trim() === user.name;
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || unchanged) return;
    setSaving(true);
    setFeedback(null);
    try {
      const { data } = await api.put<{ name: string }>('/auth/profile', { name: name.trim() });
      onUserUpdate({ name: data.name });
      setName(data.name);
      setFeedback({ type: 'success', text: 'Name updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className='mb-6 rounded-2xl border border-slate-200 bg-white p-5 sahdow-sm sm:p-6'>
      <h2 className='mb-4 flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg'>
        <UserIcon size={20} className='text-indigo-600' />
        Personal data
      </h2>
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div>
          <label htmlFor='profile-name' className='mb-1 block text-xs font-semibold text-slate-500'>
            Username
          </label>
          <input
            type='text'
            id='profile-name'
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={50}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor='profile-email'
            className='mb-1 block text-xs font-semibold text-slate-500'
          >
            Email
          </label>
          <input
            id='profile-email'
            type='email'
            disabled
            value={user.email}
            className={`${inputClass} cursor-not-allowed bg-slate-100 text-slate-400`}
          />
        </div>
        <FeedbackMessage feedback={feedback} />
        <button type='submit' disabled={saving || unchanged} className={buttonClass}>
          {saving && <Loader2 size={16} className='animate-spin' />}
          Save changes
        </button>
      </form>
    </section>
  );
}

function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (newPassword !== confirm) {
      setFeedback({ type: 'error', text: 'New passwords do no match' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirm('');
      setFeedback({ type: 'success', text: 'Password updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6'>
      <h2 className='mb-2 flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg'>
        <ShieldCheck size={20} className='text-emerald-600' />
        Security
      </h2>
      <p className='mb-4 text-xs leading-relaxed text-slate-500 sm:text-sm'>
        Your session is protected with a JWT token, and your password is stored as a bcrypt hash.
      </p>
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div>
          <label
            htmlFor='current-password'
            className='mb-1 block text-xs font-semibold text-slate-500'
          >
            Current password
          </label>
          <input
            id='current-password'
            type='password'
            required
            autoComplete='current-password'
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor='new-password' className='mb-1 block text-xs font-semibold text-slate-500'>
            New password
          </label>
          <input
            id='new-password'
            type='password'
            required
            minLength={6}
            maxLength={72}
            autoComplete='new-password'
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor='confirm-password'
            className='mb-1 block text-xs font-semibold text-slate-500'
          >
            Confirm new password
          </label>
          <input
            id='confirm-password'
            type='password'
            required
            autoComplete='new-password'
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={inputClass}
          />
        </div>
        <FeedbackMessage feedback={feedback} />
        <button type='submit' disabled={saving} className={buttonClass}>
          {saving && <Loader2 size={16} className='animate-spin' />}
          Change password
        </button>
      </form>
    </section>
  );
}

export default function SettingsPage({ user, onUserUpdate }: Props) {
  return (
    <div className='max-w-2xl'>
      <h1 className='mb-2 text-2xl font-bold text-slate-900 sm:text-3xl'>Account Settings ⚙️</h1>
      <p className='mb-6 text-sm text-slate-500 sm:mb-8 sm:text-base'>
        Manage your profile and security
      </p>
      <ProfileForm user={user} onUserUpdate={onUserUpdate} />
      <PasswordForm />
    </div>
  );
}
