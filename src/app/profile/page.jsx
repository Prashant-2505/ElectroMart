'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { FiLogOut, FiPackage, FiUser } from 'react-icons/fi';
import { useAuth } from '@/context/authContext';
import { logout } from '@/services/auth/logout';
import { getAllOrders, userUpdate } from '@/services/user';
import { formatINR, formatShortDate, resolveImageUrl } from '@/lib/format';

export default function ProfilePage() {
  const router = useRouter();
  const [auth, setAuth] = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (auth?.loading) return;
    if (!auth?.user) {
      router.replace('/login');
      return;
    }
    setName(auth.user.name || '');
    setEmail(auth.user.email || '');
    setAddress(auth.user.address || '');

    const loadOrders = async () => {
      try {
        setLoadingOrders(true);
        const { data } = await getAllOrders();
        if (data?.success) {
          setOrders(data.orders || []);
        }
      } catch {
        // Ignore gracefully
      } finally {
        setLoadingOrders(false);
      }
    };
    loadOrders();
  }, [auth?.loading, auth?.user?.id]);

  const handleLogout = async () => {
    try {
      await logout();
      setAuth(null);
      toast.success('Signed out');
      router.push('/login');
    } catch {
      toast.error('Failed to sign out.');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const { data } = await userUpdate({
        name,
        address,
        ...(password ? { password } : {}),
      });
      if (data?.success) {
        setAuth({ ...auth, user: data.updatedUser });
        setPassword('');
        toast.success('Profile updated successfully');
      } else {
        toast.error(data?.message || 'Could not update profile.');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Error updating profile.');
    } finally {
      setSaving(false);
    }
  };

  if (auth?.loading || !auth?.user) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="skeleton h-12 w-48 rounded-xl mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="skeleton h-72 lg:col-span-2 rounded-2xl" />
          <div className="skeleton h-72 rounded-2xl" />
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            My Account
          </h1>
          <p className="text-sm text-ink-secondary mt-1">{auth.user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {auth.user.role === 'admin' && (
            <Link
              href="/adminprofile"
              className="px-4 py-2 rounded-xl bg-accent-soft text-accent text-sm font-semibold hover:bg-blue-100 transition-colors"
            >
              Admin Console
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-ink hover:bg-slate-50 transition-colors"
          >
            <FiLogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Orders */}
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-ink flex items-center gap-2">
            <FiPackage className="w-5 h-5 text-accent" />
            Order History
          </h2>

          {loadingOrders ? (
            <div className="skeleton h-44 rounded-2xl" />
          ) : orders.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center shadow-soft">
              <p className="font-display font-semibold text-ink mb-1">No orders yet</p>
              <p className="text-sm text-ink-secondary mb-5">
                When you place an order, it will appear here with live status updates.
              </p>
              <Link
                href="/products/all"
                className="inline-flex items-center px-5 py-2.5 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const items = order.items?.length
                  ? order.items
                  : (order.products || []).map((p) => ({
                      productName: p?.productName,
                      price: p?.discountedPrice || p?.price,
                      image: p?.photos?.[0],
                      quantity: 1,
                    }));

                return (
                  <article
                    key={order._id}
                    className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-soft space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs">
                      <span className="text-ink-muted">
                        Placed{' '}
                        <span className="font-semibold text-ink">
                          {formatShortDate(order.createdAt)}
                        </span>
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-surface-muted text-ink font-semibold">
                        {order.status}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3.5">
                          <div className="relative w-14 h-12 rounded-lg overflow-hidden bg-[#F3F4F6] shrink-0">
                            <Image
                              src={resolveImageUrl(item?.image, item?.productName || '')}
                              alt={item?.productName || 'Order item'}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-ink truncate">
                              {item?.productName}
                            </p>
                            <p className="text-xs text-ink-muted">
                              Qty {item?.quantity || 1}
                              {item?.color ? ` · ${item.color}` : ''}
                            </p>
                          </div>
                          <p className="text-sm font-bold text-ink tabular-nums">
                            {formatINR(item?.price || 0)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Account Details Form */}
        <section className="lg:col-span-5">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-soft">
            <h2 className="font-display text-lg font-bold text-ink flex items-center gap-2 mb-5">
              <FiUser className="w-4 h-4 text-accent" />
              Account Details
            </h2>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                  Full Name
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
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-100 border border-slate-200 text-sm text-ink-muted cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                  Delivery Address
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your delivery address for faster checkout"
                  className="w-full p-3.5 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink resize-none"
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
                  placeholder="Leave blank to keep current password"
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full h-11 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 disabled:bg-slate-300 transition-colors"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
