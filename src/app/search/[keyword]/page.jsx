'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiSearch } from 'react-icons/fi';
import ProductCard from '@/components/ProductCard';
import { formatINR } from '@/lib/format';

const SUGGESTED = ['Laptop', 'Headphones', 'Titanium', 'Keyboard', 'Camera', 'Earbuds'];
const MAX_PRICE = 150000;

export default function SearchPage({ params }) {
  const router = useRouter();
  const decodedKeyword = decodeURIComponent(params.keyword || '');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [queryInput, setQueryInput] = useState(decodedKeyword);

  useEffect(() => {
    setQueryInput(decodedKeyword);
  }, [decodedKeyword]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const searchParams = new URLSearchParams({
          q: decodedKeyword,
          sort,
          min: '0',
          max: String(maxPrice),
        });
        const res = await fetch(`/api/products?${searchParams.toString()}`);
        const data = await res.json();
        if (active && data?.success) {
          setProducts(data.products || []);
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [decodedKeyword, sort, maxPrice]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (!trimmed) return;
    router.push(`/search/${encodeURIComponent(trimmed)}`);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header */}
      <div className="mb-8">
        <nav className="text-xs font-medium text-ink-muted mb-3 flex items-center gap-2">
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-ink">Search</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Results for &ldquo;{decodedKeyword}&rdquo;
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary tabular-nums">
              {loading
                ? 'Searching catalog...'
                : `${products.length} ${products.length === 1 ? 'item' : 'items'} found`}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="w-full md:w-96 relative">
            <FiSearch className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search another product..."
              className="w-full h-11 pl-10 pr-24 rounded-xl bg-white border border-slate-200 focus:border-accent outline-none text-sm text-ink"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 px-3.5 rounded-lg bg-ink text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl px-5 py-3.5 mb-6 shadow-soft">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <span className="text-xs font-semibold text-ink shrink-0">
            Max price: <span className="text-accent tabular-nums">{formatINR(maxPrice)}</span>
          </span>
          <input
            type="range"
            min={5000}
            max={MAX_PRICE}
            step={5000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Max price"
            className="w-full sm:w-44 accent-accent cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="search-sort" className="text-xs font-medium text-ink-muted">
            Sort
          </label>
          <select
            id="search-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-9 px-3 rounded-xl bg-surface-muted text-xs font-semibold text-ink outline-none cursor-pointer"
          >
            <option value="featured">Relevance</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Biggest Savings</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden">
              <div className="skeleton aspect-[4/3]" />
              <div className="p-4 space-y-2.5">
                <div className="skeleton h-3 w-16 rounded" />
                <div className="skeleton h-4 w-3/4 rounded" />
                <div className="skeleton h-5 w-1/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((item) => (
            <ProductCard key={item._id} data={item} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center shadow-soft">
          <h2 className="font-display text-2xl font-bold text-ink mb-2">
            No products found
          </h2>
          <p className="text-sm text-ink-secondary mb-6 max-w-md mx-auto">
            We couldn&apos;t find anything matching &ldquo;{decodedKeyword}&rdquo;. Try one of
            our popular categories below.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {SUGGESTED.map((term) => (
              <Link
                key={term}
                href={`/search/${encodeURIComponent(term)}`}
                className="px-4 py-2 rounded-full bg-surface-muted hover:bg-slate-200 text-xs font-semibold text-ink transition-colors"
              >
                {term}
              </Link>
            ))}
          </div>
          <Link
            href="/products/all"
            className="inline-flex items-center px-5 py-2.5 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            Browse All Products
          </Link>
        </div>
      )}
    </main>
  );
}
