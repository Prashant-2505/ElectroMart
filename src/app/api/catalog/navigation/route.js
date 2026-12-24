import { NextResponse } from 'next/server';
import { getNavigationData } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await getNavigationData();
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
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (error) {
    console.error('Navigation API error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load navigation.' },
      { status: 500 }
    );
  }
}
