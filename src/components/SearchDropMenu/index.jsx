'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';

const POPULAR_TERMS = [
  'Laptop',
  'Headphones',
  'Smartphone',
  'Keyboard',
  'Smartwatch',
  'Camera',
  'Display',
];

export default function SearchDropMenu({ onClose, onSearch }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onSearch?.(trimmed);
  };

  return (
    <div className="absolute inset-x-0 top-16 bg-white border-b border-slate-200 shadow-elevated z-30">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <form onSubmit={handleSubmit} className="relative flex items-center gap-3">
          <div className="relative flex-1">
            <FiSearch className="w-5 h-5 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              id="global-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search laptops, headphones, phones, keyboards..."
              className="w-full h-12 pl-12 pr-4 rounded-xl bg-surface-muted border border-transparent focus:border-accent focus:bg-white outline-none text-sm text-ink placeholder:text-ink-muted transition-all"
            />
          </div>
          <button
            type="submit"
            className="h-12 px-5 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors shrink-0"
          >
            Search
          </button>
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="p-2.5 rounded-lg text-ink-muted hover:text-ink hover:bg-slate-100 transition-colors shrink-0"
          >
            <FiX className="w-5 h-5" />
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-muted mr-1">Popular:</span>
          {POPULAR_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onSearch?.(term)}
              className="px-3 py-1 rounded-full bg-surface-muted hover:bg-slate-200 text-xs font-medium text-ink-secondary hover:text-ink transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
