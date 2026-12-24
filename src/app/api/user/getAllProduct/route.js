import { NextResponse } from 'next/server';
import { queryProducts } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const subCategoryId = await req.json();
    const result = await queryProducts({ subCategoryId: subCategoryId || 'all' });
    return NextResponse.json(
      {
        AllProduct: result.data.products,
        success: true,
        message: 'Products fetched successfully.',
      },
      { headers: { 'X-Cache': result.cacheStatus } }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: 'Error while getting products.' },
      { status: 500 }
    );
  }
}
