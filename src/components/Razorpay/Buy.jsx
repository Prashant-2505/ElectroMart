'use client';

import React from 'react';
import { FiLock } from 'react-icons/fi';

export default function Buy({ makePayment, isLoading }) {
  return (
    <button
      type="button"
      onClick={makePayment}
      disabled={isLoading}
      className={`w-full h-12 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all ${
        isLoading
          ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
          : 'bg-ink text-white hover:bg-slate-800 shadow-sm'
      }`}
    >
      <FiLock className="w-4 h-4" />
      {isLoading ? 'Processing...' : 'Proceed to Checkout'}
    </button>
  );
}