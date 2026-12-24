import connectToDb, { isDbConfigured } from '@/database/index';
import { invalidateCatalogCache } from '@/lib/catalog';
import { isValidObjectId } from '@/lib/format';
import { requireAdmin } from '@/middleware/AuthUser';
import Product from '@/models/product';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function PUT(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { id, ...updates } = body;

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

    const safeSet = {};
    if (updates.productName) safeSet.productName = String(updates.productName).trim();
    if (updates.brand) safeSet.brand = String(updates.brand).trim();
    if (updates.description) safeSet.description = String(updates.description).trim();
    if (updates.price !== undefined) safeSet.price = Number(updates.price);
    if (updates.discountedPrice !== undefined)
      safeSet.discountedPrice = Number(updates.discountedPrice);
    if (updates.quantity !== undefined)
      safeSet.quantity = Math.max(0, Number(updates.quantity));
    if (updates.onSale !== undefined) {
      safeSet.onSale =
        updates.onSale === true || updates.onSale === 'yes' || updates.onSale === 'true';
    }
    if (updates.colors) {
      safeSet.colors = Array.isArray(updates.colors)
        ? updates.colors
        : String(updates.colors)
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean);
    }
    if (Array.isArray(updates.photos) && updates.photos.length > 0) {
      safeSet.photos = updates.photos.filter(Boolean);
    }

    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: safeSet },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Product not found.' },
        { status: 404 }
      );
    }

    await invalidateCatalogCache();

    return NextResponse.json({
      success: true,
      message: 'Product updated successfully.',
      product: updated,
    });
  } catch (error) {
    console.error('Update product error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while updating product.' },
      { status: 500 }
    );
  }
}
