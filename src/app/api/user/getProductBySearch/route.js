import { NextResponse } from 'next/server';
import { queryProducts } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const keyword = await req.json();
    const result = await queryProducts({ keyword: String(keyword || '') });
    return NextResponse.json(
      {
        Product: result.data.products,
        success: true,
        message: result.data.products.length
          ? 'Products fetched successfully.'
          : 'No products found.',
      },
      { headers: { 'X-Cache': result.cacheStatus } }
    );
  } catch (error) {
    console.error('Search error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while searching products.' },
      { status: 500 }
    );
  }
}
