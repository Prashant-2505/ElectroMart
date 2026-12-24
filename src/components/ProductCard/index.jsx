'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { FiCheck, FiPlus, FiStar } from 'react-icons/fi';
import { useCartActions } from '@/context/cartContext';
import {
  formatINR,
  getDiscountPercent,
  getEffectivePrice,
  getProductImage,
  resolveColorHex,
} from '@/lib/format';

export default function ProductCard({ data, priority = false }) {
  const { addItem } = useCartActions();
  const [hovered, setHovered] = useState(false);
  const [added, setAdded] = useState(false);
  const [selectedColor, setSelectedColor] = useState(data?.colors?.[0] || 'Default');

  const [imgError, setImgError] = useState(false);

  if (!data) return null;

  const fallbackImg = getProductImage({ productName: data.productName, photos: [] }, 0);
  const primaryImg = imgError ? fallbackImg : getProductImage(data, 0);
  const secondaryImg =
    !imgError && data?.photos?.[1] && data.photos[1] !== primaryImg
      ? data.photos[1]
      : primaryImg;
  const effectivePrice = getEffectivePrice(data);
  const discount = getDiscountPercent(data);
  const outOfStock = Number(data.quantity) === 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem(data, { color: selectedColor, quantity: 1, image: primaryImg });
    setAdded(true);
    toast.success(`${data.productName} added to cart`);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article
      className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-300 hover:shadow-elevated hover:border-slate-300/80"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <Link
        href={`/product/${data._id}`}
        className="relative block aspect-[4/3] w-full bg-[#F3F4F6] overflow-hidden"
      >
        <Image
          src={hovered ? secondaryImg : primaryImg}
          alt={data.productName || 'Product photo'}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          onError={() => setImgError(true)}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {discount > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-ink text-white text-[11px] font-semibold tracking-tight tabular-nums">
              -{discount}%
            </span>
          )}
          {outOfStock && (
            <span className="px-2 py-0.5 rounded-md bg-white/90 text-ink-secondary border border-slate-200 text-[11px] font-medium">
              Out of stock
            </span>
          )}
        </div>

        {/* Quick add button */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={outOfStock}
          aria-label={`Quick add ${data.productName} to cart`}
          className={`absolute bottom-3 right-3 h-9 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition-all duration-200 ${
            added
              ? 'bg-emerald-600 text-white'
              : outOfStock
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-white/95 backdrop-blur-sm text-ink hover:bg-ink hover:text-white border border-slate-200/80'
          }`}
        >
          {added ? (
            <>
              <FiCheck className="w-3.5 h-3.5" />
              Added
            </>
          ) : (
            <>
              <FiPlus className="w-3.5 h-3.5" />
              Add
            </>
          )}
        </button>
      </Link>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            {data.brand || 'ElectroMart'}
          </span>
          {data.rating && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary tabular-nums">
              <FiStar className="w-3 h-3 fill-amber-400 text-amber-400" />
              {Number(data.rating).toFixed(1)}
            </span>
          )}
        </div>

        <Link
          href={`/product/${data._id}`}
          className="font-display font-semibold text-[15px] text-ink leading-snug line-clamp-1 hover:text-accent transition-colors"
        >
          {data.productName}
        </Link>

        {/* Price row */}
        <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
          <span className="font-display font-bold text-base text-ink">
            {formatINR(effectivePrice)}
          </span>
          {discount > 0 && (
            <span className="text-xs text-ink-muted line-through">
              {formatINR(data.price)}
            </span>
          )}
        </div>

        {/* Color swatches */}
        {Array.isArray(data.colors) && data.colors.length > 0 && (
          <div className="mt-auto pt-3 flex items-center gap-1.5">
            {data.colors.slice(0, 4).map((color) => {
              const isSelected = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  title={color}
                  aria-label={`Select ${color} finish`}
                  onClick={() => setSelectedColor(color)}
                  className={`w-4 h-4 rounded-full border transition-transform ${
                    isSelected
                      ? 'ring-2 ring-offset-1 ring-ink border-white scale-110'
                      : 'border-slate-300 hover:scale-110'
                  }`}
                  style={{ backgroundColor: resolveColorHex(color) }}
                />
              );
            })}
            <span className="text-[11px] text-ink-muted ml-1 capitalize">
              {selectedColor}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
