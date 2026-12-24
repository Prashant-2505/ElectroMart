import connectToDb, { isDbConfigured } from '@/database/index';
import { invalidateCatalogCache } from '@/lib/catalog';
import { requireAdmin } from '@/middleware/AuthUser';
import ProductSubCategory from '@/models/subCategory';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    if (!isDbConfigured()) {
      return NextResponse.json(
        { success: false, message: 'Database not configured.' },
        { status: 503 }
      );
    }

    await connectToDb();
    const { name, parentCategory, photos } = await req.json();

    if (!name || !parentCategory) {
      return NextResponse.json(
        { success: false, message: 'Please fill all required fields.' },
        { status: 400 }
      );
    }

    const existing = await ProductSubCategory.findOne({ name: name.trim() });
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Subcategory already exists.' },
        { status: 409 }
      );
    }

    const newCategory = await ProductSubCategory.create({
      name: name.trim(),
      parentCategory,
      photos: photos || '/image/laptop-silver.jpg',
    });
    await invalidateCatalogCache();

    return NextResponse.json(
      { success: true, message: 'Subcategory added successfully.', newCategory },
      { status: 201 }
    );
  } catch (error) {
    console.error('Add subcategory error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while adding subcategory.' },
      { status: 500 }
    );
  }
}
