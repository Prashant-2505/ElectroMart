import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json();
    const { product_id, quantity, color, price, productName } = body || {};

    if (!product_id || !quantity || !price || !color || !productName) {
      return NextResponse.json(
        { success: false, message: 'Please provide all product details.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Item validated for cart.',
      cartItem: {
        productId: product_id,
        quantity: Math.max(1, Number(quantity)),
        color,
        price: Number(price),
        productName,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Error validating cart item.' },
      { status: 500 }
    );
  }
}
