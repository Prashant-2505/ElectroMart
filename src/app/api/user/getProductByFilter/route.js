import { NextResponse } from 'next/server';
import { queryProducts } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { newMinValue, newMaxValue, subCategoryId, keyword, sort } =
      await req.json();
    const result = await queryProducts({
      subCategoryId: subCategoryId || 'all',
      keyword: keyword || '',
      minPrice: Number.isFinite(Number(newMinValue)) ? Number(newMinValue) : undefined,
      maxPrice: Number.isFinite(Number(newMaxValue)) ? Number(newMaxValue) : undefined,
      sort: sort || 'featured',
    });

    return NextResponse.json(
      {
        Product: result.data.products,
        success: true,
        message: 'Products filtered successfully.',
      },
      { headers: { 'X-Cache': result.cacheStatus } }
    );
  } catch (error) {
    console.error('Filter error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while filtering products.' },
      { status: 500 }
    );
  }
}
