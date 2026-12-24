'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiLock, FiMail, FiUser } from 'react-icons/fi';
import { useAuth } from '@/context/authContext';
import { login } from '@/services/auth/logIn';
import { signin } from '@/services/auth/signIn';

export default function LoginPage() {
  const router = useRouter();
  const [auth, setAuth] = useAuth();

  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      toast.error('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);
      const { data } = await login(loginForm);
      if (data?.success) {
        setAuth({ ...auth, user: data.user, token: '' });
        toast.success(data.message || 'Logged in!');
        router.push(data.user?.role === 'admin' ? '/adminprofile' : '/');
      } else {
        toast.error(data?.message || 'Login failed.');
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || 'Unable to log in right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!signupForm.name || !signupForm.email || !signupForm.password) {
      toast.error('Please fill all fields.');
      return;
    }
    if (signupForm.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    try {
      setLoading(true);
      const { data } = await signin(signupForm);
      if (data?.success) {
        toast.success(data.message || 'Account created! Please sign in.');
        setLoginForm({ email: signupForm.email, password: '' });
        setSignupForm({ name: '', email: '', password: '' });
        setMode('login');
      } else {
        toast.error(data?.message || 'Could not create account.');
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || 'Unable to create account right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!loginForm.email) {
      toast.error('Enter your email address above first.');
      return;
    }
    try {
      setLoading(true);
      const { data } = await axios.post('/api/auth/forgotPassword', {
        email: loginForm.email,
      });
      if (data?.success) {
        toast.success(data.message);
      } else {
        toast.error(data?.message || 'Could not send reset link.');
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || 'Password reset email is not configured.'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full h-11 pl-10 pr-4 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink transition-all';

  return (
    <main className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="bg-white border border-slate-200/80 rounded-3xl p-7 sm:p-9 shadow-soft">
        <div className="text-center mb-7">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p className="text-sm text-ink-secondary mt-1.5">
            {mode === 'login'
              ? 'Sign in to track orders and checkout faster.'
              : 'Join ElectroMart for faster checkout and warranty tracking.'}
          </p>
        </div>

        {/* Toggle tabs */}
        <div className="grid grid-cols-2 bg-surface-muted p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              mode === 'login'
                ? 'bg-white text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              mode === 'signup'
                ? 'bg-white text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Register
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <FiMail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                placeholder="Email address"
                className={inputClass}
              />
            </div>

            <div className="relative">
              <FiLock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="Password"
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs font-medium text-accent hover:text-accent-hover"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 disabled:bg-slate-300 transition-colors"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="relative">
              <FiUser className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={signupForm.name}
                onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                placeholder="Full name"
                className={inputClass}
              />
            </div>

            <div className="relative">
              <FiMail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={signupForm.email}
                onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                placeholder="Email address"
                className={inputClass}
              />
            </div>

            <div className="relative">
              <FiLock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={signupForm.password}
                onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                placeholder="Password (min 6 characters)"
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 disabled:bg-slate-300 transition-colors"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-ink-muted">
          Just browsing?{' '}
          <Link href="/products/all" className="font-semibold text-ink hover:text-accent">
            Continue exploring gear
          </Link>
        </p>
      </div>
    </main>
  );
}
