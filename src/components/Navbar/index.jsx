'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  FiChevronDown,
  FiMenu,
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '@/context/authContext';
import { useCartActions } from '@/context/cartContext';
import DropMenu from '@/components/DropMenu';
import SearchDropMenu from '@/components/SearchDropMenu';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subCategoriesByParent, setSubCategoriesByParent] = useState({});

  const navRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();
  const [auth] = useAuth() || [{}];
  const { totals } = useCartActions();

  // Single batched request powered by Redis cache
  useEffect(() => {
    let active = true;
    const loadNav = async () => {
      try {
        const res = await fetch('/api/catalog/navigation');
        const data = await res.json();
        if (active && data?.success) {
          setCategories(data.categories || []);
          setSubCategoriesByParent(data.subCategoriesByParent || {});
        }
      } catch {
        // Keep header functional even if request fails transiently
      }
    };
    loadNav();
    return () => {
      active = false;
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Close mega-menu on outside click or Escape
  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const accountHref = auth?.user
    ? auth.user.role === 'admin'
      ? '/adminprofile'
      : '/profile'
    : '/login';

  const navLinkClass = (active) =>
    `text-sm font-medium transition-colors ${
      active ? 'text-ink' : 'text-ink-secondary hover:text-ink'
    }`;

  const resolveCatHref = (terms) => {
    const match = categories.find((c) =>
      terms.some(
        (t) =>
          (c.slug || '').toLowerCase().includes(t) ||
          (c.name || '').toLowerCase().includes(t)
      )
    );
    return match ? `/products/${match._id}` : '/products/all';
  };

  const computersHref = resolveCatHref(['computer', 'laptop']);
  const audioHref = resolveCatHref(['audio', 'headphone']);
  const phonesHref = resolveCatHref(['phone', 'mobile']);

  return (
    <header
      ref={navRef}
      className="fixed top-0 inset-x-0 z-40 h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Mobile toggle + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setSearchOpen(false);
              setMenuOpen(false);
            }}
            className="md:hidden p-2 -ml-2 rounded-lg text-ink hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
          </button>

          <Link
            href="/"
            className="flex items-center gap-2 font-display font-bold text-lg tracking-tight text-ink shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-ink text-white flex items-center justify-center text-xs font-extrabold tracking-tighter">
              EM
            </span>
            <span>ElectroMart</span>
          </Link>
        </div>

        {/* Center: Desktop nav links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          <Link href="/" className={navLinkClass(pathname === '/')}>
            Home
          </Link>
          <button
            type="button"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setSearchOpen(false);
            }}
            aria-expanded={menuOpen}
            className={`${navLinkClass(menuOpen)} inline-flex items-center gap-1`}
          >
            Shop
            <FiChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
          <Link
            href={computersHref}
            className={navLinkClass(pathname === computersHref)}
          >
            Computers
          </Link>
          <Link
            href={audioHref}
            className={navLinkClass(pathname === audioHref)}
          >
            Audio
          </Link>
          <Link
            href={phonesHref}
            className={navLinkClass(pathname === phonesHref)}
          >
            Phones
          </Link>
          <Link
            href="/products/all"
            className={navLinkClass(pathname === '/products/all')}
          >
            All Products
          </Link>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            id="nav-search-button"
            aria-label="Search products"
            onClick={() => {
              setSearchOpen((prev) => !prev);
              setMenuOpen(false);
              setMobileOpen(false);
            }}
            className="p-2.5 rounded-lg text-ink-secondary hover:text-ink hover:bg-slate-100 transition-colors"
          >
            <FiSearch className="w-[18px] h-[18px]" />
          </button>

          <Link
            href="/cart"
            id="nav-cart-link"
            aria-label={`Shopping cart with ${totals.itemCount} items`}
            className="relative p-2.5 rounded-lg text-ink-secondary hover:text-ink hover:bg-slate-100 transition-colors"
          >
            <FiShoppingBag className="w-[18px] h-[18px]" />
            {totals.itemCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                {totals.itemCount > 99 ? '99+' : totals.itemCount}
              </span>
            )}
          </Link>

          <Link
            href={accountHref}
            id="nav-account-link"
            aria-label={auth?.user ? `Account (${auth.user.name})` : 'Sign in'}
            className="p-2.5 rounded-lg text-ink-secondary hover:text-ink hover:bg-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <FiUser className="w-[18px] h-[18px]" />
            {auth?.user && (
              <span className="hidden lg:inline text-xs font-semibold text-ink max-w-[90px] truncate">
                {auth.user.name?.split(' ')[0]}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mega dropdown menu */}
      {menuOpen && (
        <DropMenu
          allCategory={categories}
          allSubCategories={subCategoriesByParent}
          onClose={() => setMenuOpen(false)}
        />
      )}

      {/* Search overlay */}
      {searchOpen && (
        <SearchDropMenu
          onClose={() => setSearchOpen(false)}
          onSearch={(q) => {
            setSearchOpen(false);
            router.push(`/search/${encodeURIComponent(q)}`);
          }}
        />
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bottom-0 bg-white border-t border-slate-200 overflow-y-auto z-30">
          <div className="px-4 py-5 space-y-6">
            <div className="flex flex-col space-y-1">
              <Link
                href="/"
                className="px-3 py-2.5 rounded-lg text-base font-medium text-ink hover:bg-slate-100"
              >
                Home
              </Link>
              <Link
                href="/products/all"
                className="px-3 py-2.5 rounded-lg text-base font-medium text-ink hover:bg-slate-100"
              >
                All Products
              </Link>
            </div>

            {categories.map((cat) => (
              <div key={cat._id} className="space-y-2">
                <Link
                  href={`/products/${cat._id}`}
                  className="px-3 block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  {cat.name}
                </Link>
                <div className="grid grid-cols-2 gap-1">
                  {(subCategoriesByParent[String(cat._id)] || []).map((sub) => (
                    <Link
                      key={sub._id}
                      href={`/products/${sub._id}`}
                      className="px-3 py-2 rounded-lg text-sm font-medium text-ink-secondary hover:text-ink hover:bg-slate-50"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
