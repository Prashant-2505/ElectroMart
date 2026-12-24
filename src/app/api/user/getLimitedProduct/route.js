import { NextResponse } from 'next/server';
import { getHomeCatalogData } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await getHomeCatalogData();
    return NextResponse.json(
      {
        Product: result.data.featuredProducts,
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
