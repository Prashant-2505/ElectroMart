import React from 'react';
import { getNavigationData, queryProducts } from '@/lib/catalog';
import Product from './Product';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { data: nav } = await getNavigationData();
  const id = params.id;
  if (id === 'all') {
    return {
      title: 'All Products',
      description: 'Browse all curated laptops, smartphones, audio, and creator gear.',
    };
  }
  const match =
    nav?.subCategories?.find((s) => s._id === id || s.slug === id) ||
    nav?.categories?.find((c) => c._id === id || c.slug === id);
  return {
    title: match?.name || 'Products',
    description: match?.description || 'Shop curated electronics at ElectroMart.',
  };
}

export default async function ProductsPage({ params }) {
  const [{ data: nav }, { data: initial }] = await Promise.all([
    getNavigationData(),
    queryProducts({ subCategoryId: params.id }),
  ]);

  return (
    <Product
      id={params.id}
      initialProducts={initial?.products || []}
      initialCategory={initial?.category || null}
      categories={nav?.categories || []}
      subCategories={nav?.subCategories || []}
    />
  );
}
