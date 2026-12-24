import { NextResponse } from 'next/server';
import { getNavigationData } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const id = await req.json();
    const result = await getNavigationData();
    const found =
      result.data.subCategories.find((s) => String(s._id) === String(id) || s.slug === id) ||
      result.data.categories.find((c) => String(c._id) === String(id) || c.slug === id);
    if (!found) {
      return NextResponse.json(
        { success: false, message: 'Category not found.' },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        subCategory: found,
        success: true,
        message: 'Category fetched successfully.',
      },
      { headers: { 'X-Cache': result.cacheStatus } }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: 'Error while getting category.' },
      { status: 500 }
    );
  }
}
