import connectToDb, { isDbConfigured } from '@/database/index';
import { invalidateCatalogCache } from '@/lib/catalog';
import { isValidObjectId } from '@/lib/format';
import { requireAdmin } from '@/middleware/AuthUser';
import ProductSubCategory from '@/models/subCategory';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id, name, parentCategory, photos } = await req.json();

    if (!name || (!id && !parentCategory)) {
      return NextResponse.json(
        { success: false, message: 'Please fill all required fields.' },
        { status: 400 }
      );
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        { success: false, message: 'Database not configured.' },
        { status: 503 }
      );
    }

    await connectToDb();
    const filter = id && isValidObjectId(id) ? { _id: id } : { name };
    const update = { name: name.trim() };
    if (parentCategory) update.parentCategory = parentCategory;
    if (photos) update.photos = photos;

    const updated = await ProductSubCategory.findOneAndUpdate(
      filter,
      { $set: update },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Subcategory not found.' },
        { status: 404 }
      );
    }

    await invalidateCatalogCache();
    return NextResponse.json({
      success: true,
      message: 'Subcategory updated successfully.',
      subCategory: updated,
    });
  } catch (error) {
    console.error('Update subcategory error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while updating subcategory.' },
      { status: 500 }
    );
  }
}
