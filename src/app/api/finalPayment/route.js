import connectToDb, { isDbConfigured } from '@/database/index';
import { getEffectivePrice, isValidObjectId } from '@/lib/format';
import { SEED_PRODUCTS } from '@/lib/seedData';
import { requireAuth } from '@/middleware/AuthUser';
import Product from '@/models/product';
import OrderModel from '@/models/productOrder';
import crypto from 'crypto';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const cart = Array.isArray(body?.cart) ? body.cart : [];
    const shippingAddress = String(body?.shippingAddress || '').trim();
    const payment = body?.payment || {};

    if (cart.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Cart cannot be empty.' },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_SECRET_KEY || process.env.RAZORPAY_APT_SECRET;
    if (payment?.razorpay_order_id && secret) {
      const expected = crypto
        .createHmac('sha256', secret)
        .update(`${payment.razorpay_order_id}|${payment.razorpay_payment_id}`)
        .digest('hex');
      const sigBuf = Buffer.from(String(payment.razorpay_signature || ''), 'utf8');
      const expBuf = Buffer.from(expected, 'utf8');
      const ok =
        sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
      if (!ok) {
        return NextResponse.json(
          { success: false, message: 'Payment signature verification failed.' },
          { status: 400 }
        );
      }
    }

    if (!isDbConfigured()) {
      return NextResponse.json({
        success: true,
        demo: true,
        message: 'Order simulated in demo mode.',
      });
    }

    await connectToDb();

    const productIds = [];
    const items = [];
    let totalAmount = 0;

    for (const item of cart) {
      const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      let price = 0;
      let name = item.productName || 'Product';
      let image = item.image || '/image/laptop-silver.jpg';

      if (isValidObjectId(item.productId)) {
        const dbProduct = await Product.findById(item.productId).lean();
        if (dbProduct) {
          productIds.push(dbProduct._id);
          price = getEffectivePrice(dbProduct);
          name = dbProduct.productName;
          image = dbProduct.photos?.[0] || image;
        }
      } else {
        const seed = SEED_PRODUCTS.find((p) => p._id === item.productId);
        if (seed) {
          price = getEffectivePrice(seed);
          name = seed.productName;
          image = seed.photos?.[0] || image;
        }
      }

      if (price > 0) {
        totalAmount += price * qty;
        items.push({
          product: isValidObjectId(item.productId) ? item.productId : undefined,
          productName: name,
          color: item.color || 'Default',
          quantity: qty,
          price,
          image,
        });
      }
    }

    const order = await OrderModel.create({
      products: productIds,
      items,
      buyer: user.id,
      totalAmount,
      shippingAddress,
      status: 'Processing',
      payment: {
        method: payment?.razorpay_payment_id ? 'razorpay' : 'demo',
        razorpay_order_id: payment?.razorpay_order_id || '',
        razorpay_payment_id: payment?.razorpay_payment_id || '',
        status: 'paid',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Order placed successfully!',
      orderId: String(order._id),
    });
  } catch (error) {
    console.error('Error while placing order:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while placing order.' },
      { status: 500 }
    );
  }
}
