import { NextResponse } from 'next/server';
import { getNavigationData } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const parentCategory = await req.json();
    const result = await getNavigationData();
    const list = parentCategory
      ? result.data.subCategoriesByParent[String(parentCategory)] || []
      : result.data.subCategories;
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
