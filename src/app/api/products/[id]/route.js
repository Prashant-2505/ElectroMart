import { NextResponse } from 'next/server';
import { getProductDetail } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET(_req, { params }) {
  try {
    const result = await getProductDetail(params.id);
    if (!result || !result.data) {
      return NextResponse.json(
        { success: false, message: 'Product not found.' },
        { status: 404 }
      );
    }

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
          'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
        },
      }
    );
  } catch (error) {
    console.error('Product detail API error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load product details.' },
      { status: 500 }
    );
  }
}
