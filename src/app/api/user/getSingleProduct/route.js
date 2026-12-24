import { NextResponse } from 'next/server';
import { getProductDetail } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const productId = await req.json();
    const result = await getProductDetail(productId);
    if (!result?.data?.product) {
      return NextResponse.json(
        { success: false, message: 'Product not found.' },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        Product: result.data.product,
        success: true,
        message: 'Product fetched successfully.',
      },
      { headers: { 'X-Cache': result.cacheStatus } }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: 'Error while getting product.' },
      { status: 500 }
    );
  }
}
