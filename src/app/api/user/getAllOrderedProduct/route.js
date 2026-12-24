import connectToDb, { isDbConfigured } from '@/database/index';
import { requireAuth } from '@/middleware/AuthUser';
import ProductOrder from '@/models/productOrder';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST() {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    if (!isDbConfigured()) {
      return NextResponse.json({
        success: true,
        orders: [],
        message: 'No persisted orders yet.',
      });
    }

    await connectToDb();

    const orders = await ProductOrder.find({ buyer: user.id })
      .populate('products')
      .populate('buyer', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      message: 'Orders fetched successfully.',
      orders,
    });
  } catch (error) {
    console.error('Error while fetching orders:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while fetching orders.' },
      { status: 500 }
    );
  }
}
