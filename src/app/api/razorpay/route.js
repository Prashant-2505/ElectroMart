import { getRazorpayInstance, isRazorpayConfigured } from '@/checkout';
import connectToDb, { isDbConfigured } from '@/database/index';
import { requireAuth } from '@/middleware/AuthUser';
import Product from '@/models/product';
import { getEffectivePrice, isValidObjectId } from '@/lib/format';
import { SEED_PRODUCTS } from '@/lib/seedData';
import { NextResponse } from 'next/server';
import shortid from 'shortid';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const items = Array.isArray(body?.cart) ? body.cart : [];

    if (items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Your cart is empty.' },
        { status: 400 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          success: false,
          configured: false,
          message:
            'Razorpay keys are not configured on this server. Set RAZORPAY_API_KEY and RAZORPAY_SECRET_KEY to enable live payments.',
        },
        { status: 503 }
      );
    }

    // Recompute total server-side from authoritative catalog prices
    let serverTotalINR = 0;
    const dbReady = isDbConfigured() ? Boolean(await connectToDb()) : false;

    for (const item of items) {
      const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      let unitPrice = 0;

      if (dbReady && isValidObjectId(item.productId)) {
        const dbProduct = await Product.findById(item.productId)
          .select('price discountedPrice')
          .lean();
        if (dbProduct) unitPrice = getEffectivePrice(dbProduct);
      }

      if (!unitPrice) {
        const seedProduct = SEED_PRODUCTS.find((p) => p._id === item.productId);
        if (seedProduct) unitPrice = getEffectivePrice(seedProduct);
      }

      if (unitPrice <= 0) {
        return NextResponse.json(
          { success: false, message: 'One or more cart items are invalid.' },
          { status: 400 }
        );
      }
      serverTotalINR += unitPrice * qty;
    }

    const instance = getRazorpayInstance();
    const order = await instance.orders.create({
      amount: Math.round(serverTotalINR * 100),
      currency: 'INR',
      receipt: `em_${shortid.generate()}`,
      payment_capture: 1,
      notes: {
        userId: String(user.id),
      },
    });

    return NextResponse.json({
      success: true,
      msg: 'success',
      order,
    });
  } catch (error) {
    console.error('Razorpay order error:', error.message);
    return NextResponse.json(
      { success: false, msg: 'Failure', message: 'Could not initiate payment.' },
      { status: 500 }
    );
  }
}
