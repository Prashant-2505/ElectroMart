import connectToDb, { isDbConfigured } from '@/database';
import { requireAdmin } from '@/middleware/AuthUser';
import ProductOrder from '@/models/productOrder';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    if (!isDbConfigured()) {
      return NextResponse.json({
        success: true,
        orders: [],
        message: 'Database not configured.',
      });
    }

    await connectToDb();
    const orders = await ProductOrder.find({})
      .populate('products')
      .populate('buyer', '-password')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      message: 'All orders fetched successfully.',
      orders,
    });
  } catch (error) {
    console.error('Admin allOrder error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Internal server error while fetching orders.' },
      { status: 500 }
    );
  }
}