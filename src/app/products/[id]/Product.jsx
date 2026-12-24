'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FiGrid, FiList, FiSliders, FiX } from 'react-icons/fi';
import ProductCard from '@/components/ProductCard';
import { formatINR } from '@/lib/format';

const MAX_PRICE_CEILING = 150000;

export default function Products({
  id,
  initialProducts = [],
  initialCategory = null,
  categories = [],
  subCategories = [],
}) {
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(false);
  const [sort, setSort] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_CEILING);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [cols, setCols] = useState(3);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const isFirstRender = useRef(true);

  // Sync SSR props on route change
  useEffect(() => {
    setProducts(initialProducts);
    setSort('featured');
    setMaxPrice(MAX_PRICE_CEILING);
    setInStockOnly(false);
    setOnSaleOnly(false);
    isFirstRender.current = true;
  }, [id, initialProducts]);

  // Debounced fetch when filters or sort change
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          category: id || 'all',
          sort,
          min: '0',
          max: String(maxPrice),
          inStock: String(inStockOnly),
          onSale: String(onSaleOnly),
        });
        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();
        if (data?.success) {
          setProducts(data.products || []);
        }
      } catch {
        // Keep current results on transient error
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [id, sort, maxPrice, inStockOnly, onSaleOnly]);

  const title =
    id === 'all' ? 'All Products' : initialCategory?.name || 'Products';
  const subtitle =
    id === 'all'
      ? 'Explore every curated laptop, phone, audio, and creator essential.'
      : initialCategory?.description ||
        `Browse our latest ${title.toLowerCase()} engineered for daily performance.`;

  const resetFilters = () => {
    setSort('featured');
    setMaxPrice(MAX_PRICE_CEILING);
    setInStockOnly(false);
    setOnSaleOnly(false);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Breadcrumb & Header */}
      <div className="mb-8">
        <nav aria-label="Breadcrumb" className="text-xs font-medium text-ink-muted mb-3 flex items-center gap-2">
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/products/all" className="hover:text-ink transition-colors">
            Shop
          </Link>
          {id !== 'all' && (
            <>
              <span>/</span>
              <span className="text-ink">{title}</span>
            </>
          )}
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              {title}
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-ink-secondary max-w-2xl">
              {subtitle}
            </p>
          </div>
          <p className="text-sm font-medium text-ink-muted tabular-nums shrink-0">
            {products.length} {products.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        {/* Category Pills */}
        <div className="mt-6 flex gap-2 overflow-x-auto hide-scrollbar pb-1">
          <Link
            href="/products/all"
            className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-colors ${
              id === 'all'
                ? 'bg-ink text-white'
                : 'bg-white border border-slate-200 text-ink-secondary hover:text-ink'
            }`}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/products/${cat._id}`}
              className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-colors ${
                id === cat._id
                  ? 'bg-ink text-white'
                  : 'bg-white border border-slate-200 text-ink-secondary hover:text-ink'
              }`}
            >
              {cat.name}
            </Link>
          ))}
          {subCategories.slice(0, 6).map((sub) => (
            <Link
              key={sub._id}
              href={`/products/${sub._id}`}
              className={`px-4 py-2 rounded-full text-xs font-medium shrink-0 transition-colors ${
                id === sub._id
                  ? 'bg-accent text-white'
                  : 'bg-surface-muted text-ink-secondary hover:text-ink'
              }`}
            >
              {sub.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl px-4 py-3 mb-6 shadow-soft">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-surface-muted text-ink hover:bg-slate-200 transition-colors lg:hidden"
          >
            <FiSliders className="w-3.5 h-3.5" />
            Filters
          </button>

          <div className="hidden sm:flex items-center gap-1 bg-surface-muted p-1 rounded-xl">
            <button
              type="button"
              aria-label="3 column grid"
              onClick={() => setCols(3)}
              className={`p-1.5 rounded-lg transition-colors ${
                cols === 3 ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <FiGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="2 column grid"
              onClick={() => setCols(2)}
              className={`p-1.5 rounded-lg transition-colors ${
                cols === 2 ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <FiList className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="text-xs font-medium text-ink-muted hidden sm:inline">
            Sort by
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-9 px-3 rounded-xl bg-surface-muted border border-transparent focus:border-accent outline-none text-xs font-semibold text-ink cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Biggest Savings</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Filters */}
        <aside
          className={`lg:w-64 shrink-0 ${
            filtersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-6 lg:sticky lg:top-24 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-ink">Filters</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-accent hover:text-accent-hover"
              >
                Reset
              </button>
            </div>

            {/* Max Price Slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Max price</span>
                <span className="font-semibold text-accent tabular-nums">
                  {formatINR(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={5000}
                max={MAX_PRICE_CEILING}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Maximum price filter"
                className="w-full accent-accent cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-ink-muted tabular-nums">
                <span>₹5,000</span>
                <span>₹1,50,000</span>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <label className="flex items-center gap-2.5 text-sm text-ink-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 rounded accent-accent"
                />
                In stock only
              </label>
              <label className="flex items-center gap-2.5 text-sm text-ink-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={onSaleOnly}
                  onChange={(e) => setOnSaleOnly(e.target.checked)}
                  className="w-4 h-4 rounded accent-accent"
                />
                On sale & deals
              </label>
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="lg:hidden w-full py-2.5 rounded-xl bg-ink text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <FiX className="w-3.5 h-3.5" />
              Done
            </button>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden"
                >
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
            <div
              className={`grid gap-5 ${
                cols === 2
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {products.map((item) => (
                <ProductCard key={item._id} data={item} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center shadow-soft">
              <h2 className="font-display text-xl font-bold text-ink mb-2">
                No matching products
              </h2>
              <p className="text-sm text-ink-secondary mb-6">
                Try adjusting your price range or clearing filters to see more gear.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
