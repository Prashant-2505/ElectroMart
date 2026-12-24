import connectToDb, { isDbConfigured } from '@/database/index';
import { invalidateCatalogCache } from '@/lib/catalog';
import { isValidObjectId } from '@/lib/format';
import { requireAdmin } from '@/middleware/AuthUser';
import SubCategory from '@/models/subCategory';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function DELETE(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id || !isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: 'Valid subcategory ID is required.' },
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
    const deleted = await SubCategory.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Subcategory not found.' },
        { status: 404 }
      );
    }

    await invalidateCatalogCache();
    return NextResponse.json({
      success: true,
      message: 'Subcategory deleted successfully.',
    });
  } catch (error) {
    console.error('Delete subcategory error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while deleting subcategory.' },
      { status: 500 }
    );
  }
}
