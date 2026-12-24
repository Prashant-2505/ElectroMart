'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  FiArrowRight,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
  FiTruck,
} from 'react-icons/fi';
import { useCartActions } from '@/context/cartContext';
import BuyProduct from '@/components/Razorpay/BuyProduct';
import { formatINR } from '@/lib/format';

const FREE_SHIPPING_THRESHOLD = 2999;

export default function CartPage() {
  const { cart, hydrated, removeItem, updateQuantity, clearCart, totals } =
    useCartActions();

  const shippingFee =
    totals.subtotal >= FREE_SHIPPING_THRESHOLD || totals.subtotal === 0 ? 0 : 199;
  const grandTotal = totals.subtotal + shippingFee;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - totals.subtotal
  );

  if (!hydrated) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="skeleton h-10 w-56 rounded-xl mb-8" />
        <div className="skeleton h-64 w-full rounded-2xl" />
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white border border-slate-200/80 rounded-3xl p-10 sm:p-12 shadow-soft">
          <div className="w-16 h-16 rounded-2xl bg-surface-muted flex items-center justify-center mx-auto mb-5 text-ink-muted">
            <FiShoppingBag className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink mb-2">
            Your cart is empty
          </h1>
          <p className="text-sm text-ink-secondary mb-8 max-w-sm mx-auto">
            Looks like you haven&apos;t added any gear yet. Explore our latest laptops,
            smartphones, and audio hardware.
          </p>
          <Link
            href="/products/all"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            Start Shopping
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Shopping Cart
          </h1>
          <p className="text-sm text-ink-secondary mt-1 tabular-nums">
            {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} in your bag
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            clearCart();
            toast.success('Cart cleared');
          }}
          className="text-xs font-semibold text-ink-muted hover:text-rose-600 transition-colors"
        >
          Clear cart
        </button>
      </div>

      {/* Free Shipping Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-3.5 mb-6 flex items-center gap-3 text-sm shadow-soft">
        <FiTruck className="w-5 h-5 text-accent shrink-0" />
        {remainingForFreeShipping > 0 ? (
          <p className="text-ink-secondary">
            Add{' '}
            <span className="font-semibold text-ink tabular-nums">
              {formatINR(remainingForFreeShipping)}
            </span>{' '}
            more to unlock <span className="font-semibold text-ink">free express shipping</span>.
          </p>
        ) : (
          <p className="text-emerald-700 font-medium">
            Your order qualifies for free express shipping across India.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <article
              key={`${item.productId}-${item.color}`}
              className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex gap-4 sm:gap-5 shadow-soft"
            >
              <Link
                href={`/product/${item.productId}`}
                className="relative w-24 sm:w-32 aspect-[4/3] rounded-xl overflow-hidden bg-[#F3F4F6] shrink-0"
              >
                <Image
                  src={item.image || '/image/laptop-silver.jpg'}
                  alt={item.productName}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/product/${item.productId}`}
                      className="font-display font-bold text-base sm:text-lg text-ink hover:text-accent transition-colors line-clamp-1"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs text-ink-muted mt-0.5 capitalize">
                      Finish: <span className="font-medium text-ink-secondary">{item.color}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${item.productName}`}
                    onClick={() => {
                      removeItem(item.productId, item.color);
                      toast.success(`${item.productName} removed`);
                    }}
                    className="p-2 rounded-lg text-ink-muted hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center border border-slate-200 rounded-xl bg-surface-muted h-9">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() =>
                        updateQuantity(item.productId, item.color, item.quantity - 1)
                      }
                      className="w-8 h-full flex items-center justify-center text-ink hover:bg-slate-200/70 rounded-l-xl"
                    >
                      <FiMinus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() =>
                        updateQuantity(item.productId, item.color, item.quantity + 1)
                      }
                      className="w-8 h-full flex items-center justify-center text-ink hover:bg-slate-200/70 rounded-r-xl"
                    >
                      <FiPlus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="font-display font-bold text-base text-ink">
                      {formatINR(item.unitPrice * item.quantity)}
                    </p>
                    {item.originalPrice > item.unitPrice && (
                      <p className="text-xs text-ink-muted line-through">
                        {formatINR(item.originalPrice * item.quantity)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-soft lg:sticky lg:top-24 space-y-5">
            <h2 className="font-display text-lg font-bold text-ink">Order Summary</h2>

            <div className="space-y-3 text-sm tabular-nums">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</span>
                <span className="font-medium text-ink">{formatINR(totals.subtotal)}</span>
              </div>
              {totals.savings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount savings</span>
                  <span className="font-semibold">−{formatINR(totals.savings)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-secondary">
                <span>Shipping</span>
                <span className="font-medium text-ink">
                  {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                <span className="font-display font-bold text-base text-ink">Total</span>
                <span className="font-display font-bold text-2xl text-ink">
                  {formatINR(grandTotal)}
                </span>
              </div>
            </div>

            <BuyProduct totalAmount={grandTotal} />

            <Link
              href="/products/all"
              className="block text-center text-xs font-semibold text-ink-secondary hover:text-ink transition-colors"
            >
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
