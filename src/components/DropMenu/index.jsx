'use client';

import React from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';

export default function DropMenu({
  allCategory = [],
  allSubCategories = {},
  onClose,
}) {
  return (
    <div className="hidden md:block absolute inset-x-0 top-16 bg-white border-b border-slate-200 shadow-elevated z-30">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {allCategory.map((category) => {
            const subs = allSubCategories[String(category._id)] || [];
            return (
              <div key={category._id} className="space-y-3">
                <Link
                  href={`/products/${category._id}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink hover:text-accent transition-colors"
                >
                  {category.name}
                  <FiArrowRight className="w-3.5 h-3.5" />
                </Link>
                {category.description && (
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {category.description}
                  </p>
                )}
                <ul className="space-y-1.5 pt-1">
                  {subs.map((sub) => (
                    <li key={sub._id}>
                      <Link
                        href={`/products/${sub._id}`}
                        onClick={onClose}
                        className="block py-1 text-sm text-ink-secondary hover:text-ink transition-colors"
                      >
                        {sub.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between text-sm">
          <span className="text-ink-muted">
            Free express shipping on orders above ₹2,999 · 2-year official warranty
          </span>
          <Link
            href="/products/all"
            onClick={onClose}
            className="font-semibold text-accent hover:text-accent-hover inline-flex items-center gap-1"
          >
            Explore full catalog
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}