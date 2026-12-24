import { NextResponse } from 'next/server';
import { getHomeCatalogData } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await getHomeCatalogData();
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
    console.error('Home catalog API error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load home catalog.' },
      { status: 500 }
    );
  }
}
