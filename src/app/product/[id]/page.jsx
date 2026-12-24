import { notFound } from 'next/navigation';
import { getProductDetail } from '@/lib/catalog';
import ProductDetailClient from './ProductDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const result = await getProductDetail(params.id);
  const product = result?.data?.product;
  if (!product) {
    return { title: 'Product Not Found' };
  }
  return {
    title: product.productName,
    description: product.description,
  };
}

export default async function ProductPage({ params }) {
  const result = await getProductDetail(params.id);
  if (!result?.data?.product) {
    notFound();
  }

  return (
    <ProductDetailClient
      product={result.data.product}
      category={result.data.category}
      related={result.data.related || []}
    />
  );
}
