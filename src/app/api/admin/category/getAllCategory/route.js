import { NextResponse } from 'next/server';
import { getNavigationData } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await getNavigationData();
    return NextResponse.json(
      {
        AllCategory: result.data.categories,
        success: true,
        message: 'Categories fetched successfully.',
      },
      { headers: { 'X-Cache': result.cacheStatus } }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: 'Error while getting categories.' },
      { status: 500 }
    );
  }
}
