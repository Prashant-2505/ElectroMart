import connectToDb, { isDbConfigured } from '@/database';
import { isValidObjectId } from '@/lib/format';
import { requireAdmin } from '@/middleware/AuthUser';
import ProductOrder from '@/models/productOrder';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const ALLOWED_STATUSES = [
  'Not Process',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export async function PATCH(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { orderId, status } = await req.json();

    if (!orderId || !isValidObjectId(orderId)) {
      return NextResponse.json(
        { success: false, message: 'Valid order ID is required.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid order status.' },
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
    const updated = await ProductOrder.findByIdAndUpdate(
      orderId,
      { $set: { status } },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Order not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Order status updated to ${status}.`,
      order: updated,
    });
  } catch (error) {
    console.error('Update order status error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Could not update order status.' },
      { status: 500 }
    );
  }
}
