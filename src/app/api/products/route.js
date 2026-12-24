import { NextResponse } from 'next/server';
import { queryProducts } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const subCategoryId = searchParams.get('category') || 'all';
    const keyword = searchParams.get('q') || '';
    const minParam = searchParams.get('min');
    const maxParam = searchParams.get('max');
    const inStockOnly = searchParams.get('inStock') === 'true';
    const onSaleOnly = searchParams.get('onSale') === 'true';
    const sort = searchParams.get('sort') || 'featured';
    const limit = Number(searchParams.get('limit')) || 40;

    const minPrice = minParam !== null && minParam !== '' ? Number(minParam) : undefined;
    const maxPrice = maxParam !== null && maxParam !== '' ? Number(maxParam) : undefined;

    const result = await queryProducts({
      subCategoryId,
      keyword,
      minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      inStockOnly,
      onSaleOnly,
      sort,
      limit,
    });

    return NextResponse.json(
      {
        success: true,
        ...result.data,
        cache: result.cacheStatus,
        cacheBackend: result.backend,
      },
      {
        headers: {
          'X-Cache': result.cacheStatus,
          'X-Cache-Backend': result.backend,
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=180',
        },
      }
    );
  } catch (error) {
    console.error('Products API error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load products.' },
      { status: 500 }
    );
  }
}
