/* eslint-disable no-console */
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('Please set MONGO_URI in your environment before running the seed script.');
  process.exit(1);
}

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  const { SEED_CATEGORIES, SEED_SUBCATEGORIES, SEED_PRODUCTS } = await import(
    '../src/lib/seedData.js'
  );

  const CategorySchema = new mongoose.Schema(
    { name: String, slug: String, description: String, photos: String },
    { timestamps: true }
  );
  const SubCategorySchema = new mongoose.Schema(
    {
      name: String,
      slug: String,
      parentCategory: mongoose.Schema.Types.ObjectId,
      photos: String,
    },
    { timestamps: true }
  );
  const ProductSchema = new mongoose.Schema(
    {
      productName: String,
      brand: String,
      slug: String,
      description: String,
      specs: [{ label: String, value: String }],
      price: Number,
      discountedPrice: Number,
      category: mongoose.Schema.Types.ObjectId,
      colors: [String],
      photos: [String],
      quantity: Number,
      rating: Number,
      reviewCount: Number,
      onSale: Boolean,
      featured: Boolean,
    },
    { timestamps: true }
  );

  const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
  const SubCategory =
    mongoose.models.SubCategory || mongoose.model('SubCategory', SubCategorySchema);
  const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);

  const categoryIdMap = new Map();
  for (const cat of SEED_CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { name: cat.name },
      {
        $set: {
          slug: cat.slug,
          description: cat.description,
          photos: cat.photos,
        },
      },
      { upsert: true, new: true }
    );
    categoryIdMap.set(cat._id, doc._id);
  }

  const subIdMap = new Map();
  for (const sub of SEED_SUBCATEGORIES) {
    const doc = await SubCategory.findOneAndUpdate(
      { name: sub.name },
      {
        $set: {
          slug: sub.slug,
          parentCategory: categoryIdMap.get(sub.parentCategory),
          photos: sub.photos,
        },
      },
      { upsert: true, new: true }
    );
    subIdMap.set(sub._id, doc._id);
  }

  for (const prod of SEED_PRODUCTS) {
    await Product.findOneAndUpdate(
      { productName: prod.productName },
      {
        $set: {
          brand: prod.brand,
          slug: prod.slug,
          description: prod.description,
          specs: prod.specs,
          price: prod.price,
          discountedPrice: prod.discountedPrice,
          category: subIdMap.get(prod.category),
          colors: prod.colors,
          photos: prod.photos,
          quantity: prod.quantity,
          rating: prod.rating,
          reviewCount: prod.reviewCount,
          onSale: prod.onSale,
          featured: prod.featured,
        },
      },
      { upsert: true, new: true }
    );
  }

  console.log(
    `Seeded ${SEED_CATEGORIES.length} categories, ${SEED_SUBCATEGORIES.length} subcategories, and ${SEED_PRODUCTS.length} products.`
  );
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
