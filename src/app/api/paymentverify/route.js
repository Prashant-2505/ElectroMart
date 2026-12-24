import connectToDb, { isDbConfigured } from '@/database';
import { requireAuth } from '@/middleware/AuthUser';
import Payment from '@/models/payment';
import crypto from 'crypto';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const { errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, message: 'Missing payment verification details.' },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_SECRET_KEY || process.env.RAZORPAY_APT_SECRET;
    if (!secret) {
      return NextResponse.json(
        { success: false, message: 'Payment verification secret is not configured.' },
        { status: 503 }
      );
    }

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuffer = Buffer.from(razorpay_signature, 'utf8');
    const expBuffer = Buffer.from(expectedSignature, 'utf8');
    const isAuthentic =
      sigBuffer.length === expBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expBuffer);

    if (!isAuthentic) {
      return NextResponse.json(
        { success: false, message: 'Invalid payment signature.' },
        { status: 400 }
      );
    }

    if (isDbConfigured()) {
      const conn = await connectToDb();
      if (conn) {
        await Payment.create({
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'success',
    });
  } catch (error) {
    console.error('Payment verify error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Payment verification failed.' },
      { status: 500 }
    );
  }
}
