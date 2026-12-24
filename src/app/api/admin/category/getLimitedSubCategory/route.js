import { NextResponse } from 'next/server';
import { getNavigationData } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { parentCategory, limit } = await req.json();
    const result = await getNavigationData();
    const base = parentCategory
      ? result.data.subCategoriesByParent[String(parentCategory)] || []
      : result.data.subCategories;
    const num = Number(limit);
    const list = num > 0 ? base.slice(0, num) : base;
    return NextResponse.json(
      {
        AllCategory: list,
        success: true,
        message: 'Subcategories fetched successfully.',
      },
      { headers: { 'X-Cache': result.cacheStatus } }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: 'Error while getting subcategories.' },
      { status: 500 }
    );
  }
}