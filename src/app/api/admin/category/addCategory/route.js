import connectToDb, { isDbConfigured } from '@/database/index';
import { invalidateCatalogCache } from '@/lib/catalog';
import { requireAdmin } from '@/middleware/AuthUser';
import ProductCategory from '@/models/category';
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
    const raw = await req.json();
    const name = typeof raw === 'string' ? raw.trim() : String(raw?.name || '').trim();
    const photos = typeof raw === 'object' && raw?.photos ? raw.photos : undefined;

    if (!name) {
      return NextResponse.json(
        { success: false, message: 'Please enter a category name.' },
        { status: 400 }
      );
    }

    const existing = await ProductCategory.findOne({ name });
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Category already exists.' },
        { status: 409 }
      );
    }

    const newCategory = await ProductCategory.create({
      name,
      ...(photos ? { photos } : {}),
    });
    await invalidateCatalogCache();

    return NextResponse.json(
      { success: true, message: 'Category added successfully.', newCategory },
      { status: 201 }
    );
  } catch (error) {
    console.error('Add category error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while adding category.' },
      { status: 500 }
    );
  }
}
