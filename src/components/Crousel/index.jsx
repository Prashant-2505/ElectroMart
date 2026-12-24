'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import ProductCard from '@/components/ProductCard';

import { resolveImageUrl, pickStudioImage } from '@/lib/format';

function CategoryTile({ sub }) {
  const [src, setSrc] = React.useState(resolveImageUrl(sub.photos, sub.name));
  return (
    <Link
      href={`/products/${sub._id}`}
      className="snap-start shrink-0 w-[160px] sm:w-[195px] group"
    >
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden transition-all duration-300 group-hover:shadow-elevated group-hover:border-slate-300">
        <div className="relative aspect-[4/3] bg-[#F3F4F6] overflow-hidden">
          <Image
            src={src}
            alt={sub.name}
            fill
            sizes="200px"
            onError={() => setSrc(pickStudioImage(sub.name))}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="px-3.5 py-3 text-center">
          <p className="font-display font-semibold text-sm text-ink group-hover:text-accent transition-colors">
            {sub.name}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default function Crousel({ data = [], type = 'category' }) {
  const scrollerRef = useRef(null);

  if (!Array.isArray(data) || data.length === 0) return null;

  const scroll = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <div className="relative group/carousel">
      <button
        type="button"
        aria-label="Scroll left"
        onClick={() => scroll(-1)}
        className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white border border-slate-200 shadow-soft text-ink hover:bg-ink hover:text-white transition-all absolute -left-3 top-1/2 -translate-y-1/2 z-10 opacity-0 group-hover/carousel:opacity-100"
      >
        <FiChevronLeft className="w-5 h-5" />
      </button>

      <div
        ref={scrollerRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-2 scroll-smooth"
      >
        {type === 'product'
          ? data.map((product) => (
              <div
                key={product._id}
                className="snap-start shrink-0 w-[260px] sm:w-[285px]"
              >
                <ProductCard data={product} />
              </div>
            ))
          : data.map((sub) => <CategoryTile key={sub._id} sub={sub} />)}
      </div>

      <button
        type="button"
        aria-label="Scroll right"
        onClick={() => scroll(1)}
        className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white border border-slate-200 shadow-soft text-ink hover:bg-ink hover:text-white transition-all absolute -right-3 top-1/2 -translate-y-1/2 z-10 opacity-0 group-hover/carousel:opacity-100"
      >
        <FiChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
