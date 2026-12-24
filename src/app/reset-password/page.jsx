'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiLock } from 'react-icons/fi';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  const id = searchParams.get('id');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token || !id) {
      toast.error('Invalid or incomplete reset link.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const { data } = await axios.post('/api/auth/verifyForgotPasswordToken', {
        token,
        id,
        password: newPassword,
      });
      if (data?.success) {
        toast.success(data.message);
        router.push('/login');
      } else {
        toast.error(data?.message || 'Could not reset password.');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Reset link invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl p-7 sm:p-9 shadow-soft">
      <div className="text-center mb-6">
        <h1 className="font-display text-2xl font-bold text-ink">
          Choose a new password
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Enter a strong password of at least 6 characters.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <FiLock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink"
          />
        </div>
        <div className="relative">
          <FiLock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 disabled:bg-slate-300 transition-colors"
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-ink-muted">
        <Link href="/login" className="font-semibold text-accent hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="max-w-md mx-auto px-4 py-16">
      <Suspense fallback={<div className="skeleton h-80 rounded-3xl" />}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
