import connectToDb, { isDbConfigured } from '@/database/index';
import { invalidateCatalogCache } from '@/lib/catalog';
import { isValidObjectId } from '@/lib/format';
import { requireAdmin } from '@/middleware/AuthUser';
import Product from '@/models/product';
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
        { success: false, message: 'Valid product ID is required.' },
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
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Product not found.' },
        { status: 404 }
      );
    }

    await invalidateCatalogCache();

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    console.error('Delete product error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while deleting product.' },
      { status: 500 }
    );
  }
}
