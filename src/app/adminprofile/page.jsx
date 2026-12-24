'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  FiDatabase,
  FiFolder,
  FiLogOut,
  FiPackage,
  FiPlusCircle,
  FiRefreshCw,
  FiShoppingBag,
  FiUsers,
} from 'react-icons/fi';
import { useAuth } from '@/context/authContext';
import { logout } from '@/services/auth/logout';
import { flushCache, getCacheStatus } from '@/services/admin';
import { userUpdate } from '@/services/user';

export default function AdminProfilePage() {
  const router = useRouter();
  const [auth, setAuth] = useAuth();

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [cacheStats, setCacheStats] = useState(null);
  const [flushing, setFlushing] = useState(false);

  const loadCacheStats = async () => {
    try {
      const { data } = await getCacheStatus();
      if (data?.success) setCacheStats(data.stats);
    } catch {}
  };

  useEffect(() => {
    loadCacheStats();
  }, []);

  useEffect(() => {
    if (auth?.loading) return;
    if (!auth?.user) {
      router.replace('/login');
      return;
    }
    setName(auth.user.name || '');
  }, [auth?.loading, auth?.user]);

  const handleLogout = async () => {
    await logout();
    setAuth(null);
    toast.success('Signed out');
    router.push('/login');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const { data } = await userUpdate({
        name,
        ...(password ? { password } : {}),
      });
      if (data?.success) {
        setAuth({ ...auth, user: data.updatedUser });
        setPassword('');
        toast.success('Admin profile updated');
      } else {
        toast.error(data?.message || 'Could not update profile.');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Error updating profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleFlushCache = async () => {
    try {
      setFlushing(true);
      const { data } = await flushCache();
      if (data?.success) {
        setCacheStats(data.stats);
        toast.success('Catalog cache flushed');
      } else {
        toast.error(data?.message || 'Failed to flush cache.');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Admin authorization required.');
    } finally {
      setFlushing(false);
    }
  };

  const ADMIN_LINKS = [
    {
      href: '/admin/addproduct',
      title: 'Add Product',
      desc: 'Publish new hardware to the catalog',
      icon: FiPlusCircle,
    },
    {
      href: '/admin/addcategory',
      title: 'Categories',
      desc: 'Manage departments & subcategories',
      icon: FiFolder,
    },
    {
      href: '/admin/userOrder',
      title: 'Orders',
      desc: 'Track and update order fulfillment',
      icon: FiShoppingBag,
    },
    {
      href: '/admin/users',
      title: 'Customers',
      desc: 'View and manage registered accounts',
      icon: FiUsers,
    },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">
            Admin Console
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Store Management
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-ink hover:bg-slate-50 transition-colors"
        >
          <FiLogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {ADMIN_LINKS.map(({ href, title, desc, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-soft hover:shadow-elevated hover:border-slate-300 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-surface-muted group-hover:bg-ink group-hover:text-white flex items-center justify-center text-ink transition-colors mb-4">
              <Icon className="w-5 h-5" />
            </div>
            <h2 className="font-display font-bold text-base text-ink">{title}</h2>
            <p className="text-xs text-ink-secondary mt-1">{desc}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Redis Cache Panel */}
        <section className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-soft space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
                <FiDatabase className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Cache Performance ({cacheStats?.backend === 'redis' ? 'Redis' : 'Memory Fallback'})
                </h2>
                <p className="text-xs text-ink-muted">
                  Live telemetry for ElectroMart catalog &amp; search responses
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleFlushCache}
              disabled={flushing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ink text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              <FiRefreshCw className={`w-3.5 h-3.5 ${flushing ? 'animate-spin' : ''}`} />
              {flushing ? 'Clearing...' : 'Flush Cache'}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
            <div className="bg-surface-muted rounded-2xl p-4">
              <p className="text-xs text-ink-muted font-medium">Status</p>
              <p className="font-display text-lg font-bold text-emerald-700 mt-1">
                {cacheStats?.connected ? 'Connected' : 'Active'}
              </p>
            </div>
            <div className="bg-surface-muted rounded-2xl p-4">
              <p className="text-xs text-ink-muted font-medium">Hit Rate</p>
              <p className="font-display text-lg font-bold text-ink mt-1">
                {cacheStats ? `${cacheStats.hitRate}%` : '—'}
              </p>
            </div>
            <div className="bg-surface-muted rounded-2xl p-4">
              <p className="text-xs text-ink-muted font-medium">Cache Hits</p>
              <p className="font-display text-lg font-bold text-ink mt-1">
                {cacheStats?.hits ?? 0}
              </p>
            </div>
            <div className="bg-surface-muted rounded-2xl p-4">
              <p className="text-xs text-ink-muted font-medium">Cached Keys</p>
              <p className="font-display text-lg font-bold text-ink mt-1">
                {cacheStats?.keyCount ?? 0}
              </p>
            </div>
          </div>
        </section>

        {/* Admin Account Form */}
        <section className="lg:col-span-5 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-soft">
          <h2 className="font-display text-lg font-bold text-ink flex items-center gap-2 mb-5">
            <FiPackage className="w-4 h-4 text-accent" />
            Admin Profile
          </h2>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={auth?.user?.email || ''}
                disabled
                className="w-full h-11 px-3.5 rounded-xl bg-slate-100 border border-slate-200 text-sm text-ink-muted cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                New Password (optional)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                className="w-full h-11 px-3.5 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 disabled:bg-slate-300 transition-colors"
            >
              {saving ? 'Updating...' : 'Update Profile'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
