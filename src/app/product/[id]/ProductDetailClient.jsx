'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  FiCheck,
  FiMinus,
  FiPlus,
  FiShield,
  FiShoppingBag,
  FiStar,
  FiTruck,
} from 'react-icons/fi';
import { useCartActions } from '@/context/cartContext';
import ProductCard from '@/components/ProductCard';
import {
  formatINR,
  getDiscountPercent,
  getEffectivePrice,
  getProductImage,
  resolveColorHex,
} from '@/lib/format';

export default function ProductDetailClient({
  product,
  category,
  related = [],
}) {
  const router = useRouter();
  const { addItem } = useCartActions();

  const photos =
    Array.isArray(product?.photos) && product.photos.length > 0
      ? product.photos.filter(Boolean)
      : ['/image/laptop-silver.jpg'];

  const [activePhoto, setActivePhoto] = useState(0);
  const [selectedColor, setSelectedColor] = useState(
    product?.colors?.[0] || 'Default'
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [imgFailed, setImgFailed] = useState({});

  const fallbackPhoto = getProductImage({ productName: product?.productName, photos: [] }, 0);
  const activeSrc = imgFailed[activePhoto]
    ? fallbackPhoto
    : getProductImage(product, activePhoto);

  const effectivePrice = getEffectivePrice(product);
  const discount = getDiscountPercent(product);
  const savings = Math.max(0, Number(product.price) - effectivePrice);
  const inStock = Number(product.quantity) > 0;

  const handleAddToCart = () => {
    if (!inStock) return;
    addItem(product, {
      color: selectedColor,
      quantity,
      image: activeSrc,
    });
    setAddedFeedback(true);
    toast.success(`${product.productName} (${selectedColor}) added to cart`);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    addItem(product, {
      color: selectedColor,
      quantity,
      image: activeSrc,
    });
    router.push('/cart');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="text-xs font-medium text-ink-muted mb-6 flex items-center gap-2 flex-wrap"
      >
        <Link href="/" className="hover:text-ink transition-colors">
          Home
        </Link>
        <span>/</span>
        {category ? (
          <>
            <Link
              href={`/products/${category._id}`}
              className="hover:text-ink transition-colors"
            >
              {category.name}
            </Link>
            <span>/</span>
          </>
        ) : (
          <>
            <Link href="/products/all" className="hover:text-ink transition-colors">
              Shop
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-ink truncate max-w-[240px]">
          {product.productName}
        </span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden bg-[#F3F4F6] border border-slate-200/80 shadow-soft">
            <Image
              src={activeSrc}
              alt={product.productName}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              onError={() => setImgFailed((prev) => ({ ...prev, [activePhoto]: true }))}
              className="object-cover"
            />
            {discount > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-ink text-white text-xs font-semibold tabular-nums">
                Save {discount}%
              </span>
            )}
          </div>

          {photos.length > 1 && (
            <div className="flex gap-3">
              {photos.map((photo, idx) => (
                <button
                  key={`${photo}-${idx}`}
                  type="button"
                  onClick={() => setActivePhoto(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`relative w-24 aspect-[4/3] rounded-xl overflow-hidden bg-[#F3F4F6] border-2 transition-all ${
                    activePhoto === idx
                      ? 'border-ink shadow-sm'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={photo}
                    alt={`${product.productName} view ${idx + 1}`}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Purchase Panel */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-soft space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-accent">
                  {product.brand || 'ElectroMart'}
                </span>
                {product.rating && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink tabular-nums">
                    <FiStar className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {Number(product.rating).toFixed(1)}
                    <span className="text-ink-muted font-normal">
                      ({product.reviewCount || 24})
                    </span>
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                {product.productName}
              </h1>

              {/* Price */}
              <div className="mt-4 flex flex-wrap items-baseline gap-3 tabular-nums">
                <span className="font-display text-3xl font-bold text-ink">
                  {formatINR(effectivePrice)}
                </span>
                {discount > 0 && (
                  <>
                    <span className="text-base text-ink-muted line-through">
                      {formatINR(product.price)}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      Save {formatINR(savings)}
                    </span>
                  </>
                )}
              </div>

              {/* Stock indicator */}
              <p className="mt-3 text-xs font-medium inline-flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    inStock ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                <span className={inStock ? 'text-emerald-700' : 'text-rose-700'}>
                  {inStock
                    ? `In stock (${product.quantity} ready to ship)`
                    : 'Currently out of stock'}
                </span>
              </p>
            </div>

            <p className="text-sm text-ink-secondary leading-relaxed">
              {product.description}
            </p>

            {/* Finish Selector */}
            {Array.isArray(product.colors) && product.colors.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">Finish</span>
                  <span className="text-ink-muted capitalize">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => {
                          setSelectedColor(color);
                          const colorIdx = product.colors.indexOf(color);
                          if (colorIdx >= 0 && colorIdx < photos.length) {
                            setActivePhoto(colorIdx);
                          }
                        }}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          active
                            ? 'border-ink bg-ink text-white shadow-sm'
                            : 'border-slate-200 bg-white text-ink-secondary hover:border-slate-300'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                          style={{ backgroundColor: resolveColorHex(color) }}
                        />
                        <span className="capitalize">{color}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-slate-200 rounded-xl bg-surface-muted h-12">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-full flex items-center justify-center text-ink hover:bg-slate-200/70 rounded-l-xl transition-colors"
                  >
                    <FiMinus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, product.quantity || 10), q + 1))
                    }
                    className="w-10 h-full flex items-center justify-center text-ink hover:bg-slate-200/70 rounded-r-xl transition-colors"
                  >
                    <FiPlus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!inStock}
                  onClick={handleAddToCart}
                  className={`flex-1 h-12 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
                    addedFeedback
                      ? 'bg-emerald-600 text-white'
                      : !inStock
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-ink text-white hover:bg-slate-800'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <FiCheck className="w-4 h-4" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <FiShoppingBag className="w-4 h-4" />
                      Add to Cart
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleBuyNow}
                className="w-full h-12 rounded-xl bg-accent hover:bg-accent-hover disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold transition-colors"
              >
                Buy Now — {formatINR(effectivePrice * quantity)}
              </button>
            </div>

            {/* Guarantees */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <FiTruck className="w-4 h-4 text-ink shrink-0" />
                <span>Free express shipping</span>
              </div>
              <div className="flex items-center gap-2">
                <FiShield className="w-4 h-4 text-ink shrink-0" />
                <span>2-year warranty</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specs Table */}
      {Array.isArray(product.specs) && product.specs.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink mb-5">
            Technical specifications
          </h2>
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-soft divide-y divide-slate-100">
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="grid grid-cols-1 sm:grid-cols-3 px-6 py-4 gap-1 sm:gap-4 text-sm"
              >
                <span className="font-medium text-ink-muted">{spec.label}</span>
                <span className="sm:col-span-2 font-semibold text-ink">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink mb-6">
            You may also like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard key={item._id} data={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
