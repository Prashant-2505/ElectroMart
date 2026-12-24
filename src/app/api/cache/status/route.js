import { NextResponse } from 'next/server';
import { invalidateCatalogCache } from '@/lib/catalog';
import { getCacheStats } from '@/lib/redis';
import { requireAdmin } from '@/middleware/AuthUser';

export const dynamic = 'force-dynamic';

export async function GET() {
  const stats = await getCacheStats();
  return NextResponse.json({ success: true, stats });
}

export async function POST() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await invalidateCatalogCache();
  const stats = await getCacheStats();
  return NextResponse.json({
    success: true,
    message: 'Catalog cache cleared successfully.',
    stats,
  });
}
