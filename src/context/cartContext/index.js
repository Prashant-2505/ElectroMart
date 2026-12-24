'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getEffectivePrice, getProductImage, resolveImageUrl } from '@/lib/format';

const CartContext = createContext(null);

function normalizeItem(raw) {
  const productId = raw?.productId || raw?.productID || raw?._id || '';
  const unitPrice = Number(raw?.unitPrice ?? raw?.totalPrice ?? raw?.price) || 0;
  const quantity = Math.max(1, Number(raw?.quantity) || 1);
  return {
    productId,
    productName: raw?.productName || 'Product',
    color: raw?.color || 'Default',
    unitPrice,
    originalPrice: Number(raw?.originalPrice) || unitPrice,
    totalPrice: unitPrice * quantity,
    quantity,
    image: resolveImageUrl(raw?.image, raw?.productName || ''),
    brand: raw?.brand || '',
  };
}

export const CartProvider = ({ children }) => {
  const [cart, setCartState] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCartState(parsed.map(normalizeItem).filter((item) => item.productId));
        }
      }
    } catch {
      setCartState([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = useCallback((nextCart) => {
    setCartState(nextCart);
    try {
      localStorage.setItem('cart', JSON.stringify(nextCart));
    } catch {}
  }, []);

  const addItem = useCallback(
    (product, options = {}) => {
      if (!product) return;
      const productId = product._id || product.productId;
      const color = options.color || product.colors?.[0] || 'Default';
      const qtyToAdd = Math.max(1, Number(options.quantity) || 1);
      const unitPrice = getEffectivePrice(product);
      const originalPrice = Number(product.price) || unitPrice;
      const image = options.image || getProductImage(product, 0);

      setCartState((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.productId === productId && item.color === color
        );
        let next;
        if (existingIndex >= 0) {
          next = prev.map((item, idx) => {
            if (idx !== existingIndex) return item;
            const quantity = Math.min(20, item.quantity + qtyToAdd);
            return {
              ...item,
              quantity,
              unitPrice,
              totalPrice: unitPrice * quantity,
            };
          });
        } else {
          next = [
            ...prev,
            {
              productId,
              productName: product.productName,
              brand: product.brand || '',
              color,
              unitPrice,
              originalPrice,
              quantity: qtyToAdd,
              totalPrice: unitPrice * qtyToAdd,
              image,
            },
          ];
        }
        try {
          localStorage.setItem('cart', JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    []
  );

  const removeItem = useCallback(
    (productId, color) => {
      setCartState((prev) => {
        const next = prev.filter((item) =>
          color !== undefined
            ? !(item.productId === productId && item.color === color)
            : item.productId !== productId
        );
        try {
          localStorage.setItem('cart', JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    []
  );

  const updateQuantity = useCallback((productId, color, nextQty) => {
    const qty = Math.max(1, Math.min(20, Number(nextQty) || 1));
    setCartState((prev) => {
      const next = prev.map((item) =>
        item.productId === productId && item.color === color
          ? { ...item, quantity: qty, totalPrice: item.unitPrice * qty }
          : item
      );
      try {
        localStorage.setItem('cart', JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    persist([]);
  }, [persist]);

  const totals = useMemo(() => {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const mrpTotal = cart.reduce((sum, item) => sum + item.originalPrice * item.quantity, 0);
    const savings = Math.max(0, mrpTotal - subtotal);
    return { itemCount, subtotal, mrpTotal, savings };
  }, [cart]);

  // Preserve tuple [cart, setCart] compatibility while exposing helpers
  const contextValue = useMemo(
    () => {
      const tuple = [cart, persist];
      tuple.cart = cart;
      tuple.hydrated = hydrated;
      tuple.addItem = addItem;
      tuple.removeItem = removeItem;
      tuple.updateQuantity = updateQuantity;
      tuple.clearCart = clearCart;
      tuple.totals = totals;
      return tuple;
    },
    [cart, persist, hydrated, addItem, removeItem, updateQuantity, clearCart, totals]
  );

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
export const useCartActions = () => {
  const ctx = useContext(CartContext);
  return {
    cart: ctx?.cart || [],
    hydrated: Boolean(ctx?.hydrated),
    addItem: ctx?.addItem,
    removeItem: ctx?.removeItem,
    updateQuantity: ctx?.updateQuantity,
    clearCart: ctx?.clearCart,
    totals: ctx?.totals || { itemCount: 0, subtotal: 0, mrpTotal: 0, savings: 0 },
  };
};