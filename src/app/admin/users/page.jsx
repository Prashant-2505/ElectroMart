'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { FiTrash2 } from 'react-icons/fi';
import { deleteUser, getAllUser } from '@/services/admin';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const { data } = await getAllUser();
      if (data?.success) {
        setUsers(data.users || []);
      } else {
        toast.error(data?.message || 'Could not load users.');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Admin authorization required.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async (id, email) => {
    try {
      const { data } = await deleteUser(id);
      if (data?.success) {
        toast.success(`Removed ${email}`);
        setUsers((prev) => prev.filter((u) => u._id !== id));
      } else {
        toast.error(data?.message || 'Could not delete user.');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Delete failed.');
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <Link href="/adminprofile" className="text-xs font-semibold text-accent hover:underline">
        ← Back to Admin Console
      </Link>
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-2 mb-6">
        Customers
      </h1>

      <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-soft">
        {loading ? (
          <div className="p-6 space-y-3">
            <div className="skeleton h-10 rounded-xl" />
            <div className="skeleton h-10 rounded-xl" />
          </div>
        ) : users.length === 0 ? (
          <p className="p-10 text-center text-sm text-ink-muted">
            No registered customers found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface-muted text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Address</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 font-semibold text-ink">{user.name}</td>
                    <td className="px-5 py-4 text-ink-secondary">{user.email}</td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-muted text-xs font-semibold text-ink capitalize">
                        {user.role || 'customer'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-ink-muted max-w-xs truncate">
                      {user.address || '—'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        aria-label={`Delete ${user.email}`}
                        onClick={() => handleDelete(user._id, user.email)}
                        className="p-2 rounded-lg text-ink-muted hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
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
