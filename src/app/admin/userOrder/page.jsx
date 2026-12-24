'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { getAllUserOrder, updateOrderStatus } from '@/services/admin';
import { formatINR, formatShortDate } from '@/lib/format';

const STATUS_OPTIONS = [
  'Not Process',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const { data } = await getAllUserOrder();
      if (data?.success) {
        setOrders(data.orders || []);
      } else {
        toast.error(data?.message || 'Could not load orders.');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Admin authorization required.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const { data } = await updateOrderStatus(orderId, nextStatus);
      if (data?.success) {
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, status: nextStatus } : o))
        );
        toast.success(data.message);
      } else {
        toast.error(data?.message || 'Update failed.');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update order status.');
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <Link href="/adminprofile" className="text-xs font-semibold text-accent hover:underline">
        ← Back to Admin Console
      </Link>
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-2 mb-6">
        Orders
      </h1>

      <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-soft">
        {loading ? (
          <div className="p-6 space-y-3">
            <div className="skeleton h-12 rounded-xl" />
            <div className="skeleton h-12 rounded-xl" />
          </div>
        ) : orders.length === 0 ? (
          <p className="p-10 text-center text-sm text-ink-muted">No orders placed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface-muted text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Items</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/60 align-top">
                    <td className="px-5 py-4 text-ink-muted whitespace-nowrap">
                      {formatShortDate(order.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ink">
                        {order?.buyer?.name || 'Guest'}
                      </p>
                      <p className="text-xs text-ink-muted">{order?.buyer?.email}</p>
                      <p className="text-xs text-ink-muted mt-0.5 max-w-xs">
                        {order.shippingAddress || order?.buyer?.address || '—'}
                      </p>
                    </td>
                    <td className="px-5 py-4 space-y-1">
                      {(order.items?.length ? order.items : order.products || []).map(
                        (item, idx) => (
                          <div key={idx} className="text-xs text-ink-secondary">
                            <span className="font-medium text-ink">
                              {item?.productName}
                            </span>{' '}
                            × {item?.quantity || 1} —{' '}
                            {formatINR(item?.price || item?.discountedPrice || 0)}
                          </div>
                        )
                      )}
                    </td>
                    <td className="px-5 py-4 font-bold text-ink tabular-nums whitespace-nowrap">
                      {formatINR(order.totalAmount || 0)}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="h-9 px-3 rounded-xl bg-surface-muted border border-slate-200 text-xs font-semibold text-ink outline-none cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
