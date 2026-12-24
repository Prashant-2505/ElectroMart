'use client';

import React from 'react';
import AddCategory from '@/components/AddCategory';

export default function AddSubCategoryPage() {
  return (
    <main className="min-h-[80vh]">
      <AddCategory type="subCategory" />
    </main>
  );
}
