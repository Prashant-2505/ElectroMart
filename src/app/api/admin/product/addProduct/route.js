import connectToDb, { isDbConfigured } from '@/database/index';
import { invalidateCatalogCache } from '@/lib/catalog';
import { requireAdmin } from '@/middleware/AuthUser';
import Product from '@/models/product';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    if (!isDbConfigured()) {
      return NextResponse.json(
        { success: false, message: 'Database not configured.' },
        { status: 503 }
      );
    }

    await connectToDb();
    const body = await req.json();
    const {
      productName,
      brand,
      description,
      price,
      discountedPrice,
      colors,
      onSale,
      quantity,
      category,
      photos,
    } = body;

    if (!productName || !description || price === undefined || !category) {
      return NextResponse.json(
        { success: false, message: 'Please fill all required product fields.' },
        { status: 400 }
      );
    }

    const existingProduct = await Product.findOne({ productName: productName.trim() });
    if (existingProduct) {
      return NextResponse.json(
        { success: false, message: 'A product with this name already exists.' },
        { status: 409 }
      );
    }

    const parsedColors = Array.isArray(colors)
      ? colors
      : String(colors || 'Black')
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean);

    const parsedPhotos = Array.isArray(photos) && photos.length > 0
      ? photos.filter(Boolean)
      : ['/image/laptop-silver.jpg'];

    const onSaleBool = onSale === true || onSale === 'yes' || onSale === 'true';
    const numericPrice = Number(price);
    const numericDiscounted =
      discountedPrice !== undefined && discountedPrice !== ''
        ? Number(discountedPrice)
        : numericPrice;

    const newProduct = await Product.create({
      productName: productName.trim(),
      brand: String(brand || 'ElectroMart').trim(),
      description: description.trim(),
      price: numericPrice,
      discountedPrice: numericDiscounted,
      quantity: Math.max(0, Number(quantity) || 0),
      colors: parsedColors.length ? parsedColors : ['Black'],
      onSale: onSaleBool,
      category,
      photos: parsedPhotos,
    });

    await invalidateCatalogCache();

    return NextResponse.json(
      {
        success: true,
        message: 'Product added successfully.',
        newProduct,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error while adding product:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while adding product.' },
      { status: 500 }
    );
  }
}
