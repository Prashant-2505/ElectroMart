'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { FiArrowRight, FiCheck } from 'react-icons/fi';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error('Please enter your email address.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (data.success) {
        setSubscribed(true);
        setEmail('');
        toast.success(data.message);
      } else {
        toast.error(data.message || 'Could not subscribe.');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="bg-white border border-slate-200/80 rounded-3xl px-6 py-10 sm:px-12 sm:py-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 shadow-soft">
        <div className="max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-2">
            Newsletter
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Early access to new hardware drops.
          </h2>
          <p className="mt-2 text-sm sm:text-base text-ink-secondary">
            Get curated launch notes, limited-edition finishes, and subscriber-only pricing
            — zero spam, unsubscribe anytime.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full max-w-md flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-label="Email address"
            className="flex-1 h-12 px-4 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink placeholder:text-ink-muted transition-all"
          />
          <button
            type="submit"
            disabled={submitting || subscribed}
            className={`h-12 px-6 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 transition-colors ${
              subscribed
                ? 'bg-emerald-600 text-white'
                : 'bg-ink text-white hover:bg-slate-800'
            }`}
          >
            {subscribed ? (
              <>
                <FiCheck className="w-4 h-4" />
                Subscribed
              </>
            ) : submitting ? (
              'Joining...'
            ) : (
              <>
                Subscribe
                <FiArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
