import connectToDb, { isDbConfigured } from '@/database';
import Category from '@/models/category';
import Product from '@/models/product';
import SubCategory from '@/models/subCategory';
import { cacheInvalidatePattern, withCache } from '@/lib/redis';
import {
  escapeRegex,
  getDiscountPercent,
  getEffectivePrice,
  isValidObjectId,
  normalizeCategoryMedia,
  normalizeProductMedia,
} from '@/lib/format';
import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_SUBCATEGORIES } from '@/lib/seedData';

const TTL = {
  HOME: 300,
  NAVIGATION: 600,
  PRODUCTS: 180,
  PRODUCT_DETAIL: 300,
  SEARCH: 120,
};

function serialize(doc) {
  return JSON.parse(JSON.stringify(doc));
}

function hydrateProduct(doc) {
  return normalizeProductMedia(serialize(doc));
}

function hydrateCategory(doc) {
  return normalizeCategoryMedia(serialize(doc));
}

async function tryConnect() {
  if (!isDbConfigured()) return false;
  const conn = await connectToDb();
  return Boolean(conn);
}

function filterAndSortSeedProducts({
  subCategoryId,
  categoryId,
  keyword,
  minPrice,
  maxPrice,
  inStockOnly,
  onSaleOnly,
  sort = 'featured',
}) {
  let items = [...SEED_PRODUCTS];

  if (subCategoryId && subCategoryId !== 'all') {
    const matchedSub = SEED_SUBCATEGORIES.find(
      (sub) => sub._id === subCategoryId || sub.slug === subCategoryId
    );
    if (matchedSub) {
      items = items.filter((p) => p.category === matchedSub._id);
    } else {
      const matchedCat = SEED_CATEGORIES.find(
        (cat) => cat._id === subCategoryId || cat.slug === subCategoryId
      );
      if (matchedCat) {
        const subIds = SEED_SUBCATEGORIES.filter(
          (s) => s.parentCategory === matchedCat._id
        ).map((s) => s._id);
        items = items.filter((p) => subIds.includes(p.category));
      } else {
        items = [];
      }
    }
  } else if (categoryId) {
    const subIds = SEED_SUBCATEGORIES.filter(
      (s) => s.parentCategory === categoryId
    ).map((s) => s._id);
    items = items.filter((p) => subIds.includes(p.category));
  }

  if (keyword) {
    const q = keyword.trim().toLowerCase();
    items = items.filter((p) => {
      const sub = SEED_SUBCATEGORIES.find((s) => s._id === p.category);
      return (
        p.productName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (sub?.name || '').toLowerCase().includes(q)
      );
    });
  }

  if (Number.isFinite(minPrice)) {
    items = items.filter((p) => getEffectivePrice(p) >= minPrice);
  }
  if (Number.isFinite(maxPrice)) {
    items = items.filter((p) => getEffectivePrice(p) <= maxPrice);
  }
  if (inStockOnly) {
    items = items.filter((p) => p.quantity > 0);
  }
  if (onSaleOnly) {
    items = items.filter((p) => p.onSale || getDiscountPercent(p) > 0);
  }

  switch (sort) {
    case 'price_asc':
      items.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      break;
    case 'price_desc':
      items.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      break;
    case 'discount':
      items.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
      break;
    case 'newest':
      items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'rating':
      items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;
    default:
      items.sort((a, b) => Number(b.featured) - Number(a.featured));
      break;
  }

  return items;
}

export async function getNavigationData() {
  return withCache('nav:v2:all', TTL.NAVIGATION, async () => {
    const dbReady = await tryConnect();
    if (dbReady) {
      try {
        const [categories, subCategories] = await Promise.all([
          Category.find({}).sort({ name: 1 }).lean(),
          SubCategory.find({}).sort({ name: 1 }).lean(),
        ]);
        if (categories.length > 0) {
          const cleanCats = categories.map(hydrateCategory);
          const cleanSubs = subCategories.map(hydrateCategory);
          const grouped = {};
          for (const cat of cleanCats) {
            grouped[String(cat._id)] = [];
          }
          for (const sub of cleanSubs) {
            const pid = String(sub.parentCategory);
            if (!grouped[pid]) grouped[pid] = [];
            grouped[pid].push(sub);
          }
          return {
            source: 'mongodb',
            categories: cleanCats,
            subCategoriesByParent: grouped,
            subCategories: cleanSubs,
          };
        }
      } catch (err) {
        console.error('Navigation DB fallback:', err.message);
      }
    }

    const grouped = {};
    for (const cat of SEED_CATEGORIES) {
      grouped[cat._id] = SEED_SUBCATEGORIES.filter(
        (sub) => sub.parentCategory === cat._id
      );
    }
    return {
      source: 'curated',
      categories: SEED_CATEGORIES,
      subCategoriesByParent: grouped,
      subCategories: SEED_SUBCATEGORIES,
    };
  });
}

export async function getHomeCatalogData() {
  return withCache('home:v2:payload', TTL.HOME, async () => {
    const dbReady = await tryConnect();
    if (dbReady) {
      try {
        const [categories, subCategories, products] = await Promise.all([
          Category.find({}).limit(10).lean(),
          SubCategory.find({}).limit(20).lean(),
          Product.find({}).sort({ createdAt: -1 }).limit(12).lean(),
        ]);
        if (products.length > 0) {
          return {
            source: 'mongodb',
            categories: categories.map(hydrateCategory),
            subCategories: subCategories.map(hydrateCategory),
            featuredProducts: products.map(hydrateProduct),
          };
        }
      } catch (err) {
        console.error('Home catalog DB fallback:', err.message);
      }
    }

    return {
      source: 'curated',
      categories: SEED_CATEGORIES,
      subCategories: SEED_SUBCATEGORIES,
      featuredProducts: SEED_PRODUCTS.filter((p) => p.featured).slice(0, 8),
      allProductsCount: SEED_PRODUCTS.length,
    };
  });
}

export async function queryProducts(options = {}) {
  const {
    subCategoryId = 'all',
    keyword = '',
    minPrice,
    maxPrice,
    inStockOnly = false,
    onSaleOnly = false,
    sort = 'featured',
    limit = 40,
  } = options;

  const cacheKey = `products:v2:${JSON.stringify({
    subCategoryId,
    keyword: keyword.trim().toLowerCase(),
    minPrice: minPrice ?? null,
    maxPrice: maxPrice ?? null,
    inStockOnly,
    onSaleOnly,
    sort,
    limit,
  })}`;

  return withCache(cacheKey, keyword ? TTL.SEARCH : TTL.PRODUCTS, async () => {
    const dbReady = await tryConnect();
    if (dbReady) {
      try {
        const existingCount = await Product.estimatedDocumentCount();
        if (existingCount > 0) {
          const query = {};
          let categoryMeta = null;

          if (subCategoryId && subCategoryId !== 'all' && isValidObjectId(subCategoryId)) {
            const sub = await SubCategory.findById(subCategoryId).lean();
            if (sub) {
              query.category = sub._id;
              categoryMeta = hydrateCategory(sub);
            } else {
              const cat = await Category.findById(subCategoryId).lean();
              if (cat) {
                const subs = await SubCategory.find({ parentCategory: cat._id })
                  .select('_id')
                  .lean();
                query.category = { $in: subs.map((s) => s._id) };
                categoryMeta = hydrateCategory(cat);
              }
            }
          }

          if (keyword && keyword.trim()) {
            const safeRegex = new RegExp(escapeRegex(keyword.trim()), 'i');
            query.$or = [
              { productName: safeRegex },
              { description: safeRegex },
              { brand: safeRegex },
            ];
          }

          if (Number.isFinite(minPrice) || Number.isFinite(maxPrice)) {
            const priceFilter = {};
            if (Number.isFinite(minPrice)) priceFilter.$gte = minPrice;
            if (Number.isFinite(maxPrice)) priceFilter.$lte = maxPrice;
            query.discountedPrice = priceFilter;
          }

          if (inStockOnly) {
            query.quantity = { $gt: 0 };
          }
          if (onSaleOnly) {
            query.onSale = true;
          }

          const sortMap = {
            price_asc: { discountedPrice: 1, price: 1 },
            price_desc: { discountedPrice: -1, price: -1 },
            newest: { createdAt: -1 },
            rating: { rating: -1 },
            featured: { featured: -1, createdAt: -1 },
          };

          const docs = await Product.find(query)
            .sort(sortMap[sort] || sortMap.featured)
            .limit(Math.min(100, Number(limit) || 40))
            .lean();

          let products = docs.map(hydrateProduct);
          if (sort === 'discount') {
            products.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
          }

          return {
            source: 'mongodb',
            category: categoryMeta,
            products,
            total: products.length,
          };
        }
      } catch (err) {
        console.error('Product query DB fallback:', err.message);
      }
    }

    let categoryMeta = null;
    if (subCategoryId && subCategoryId !== 'all') {
      categoryMeta =
        SEED_SUBCATEGORIES.find((s) => s._id === subCategoryId || s.slug === subCategoryId) ||
        SEED_CATEGORIES.find((c) => c._id === subCategoryId || c.slug === subCategoryId) ||
        null;
    }

    const products = filterAndSortSeedProducts({
      subCategoryId,
      keyword,
      minPrice,
      maxPrice,
      inStockOnly,
      onSaleOnly,
      sort,
    }).slice(0, Math.min(100, Number(limit) || 40));

    return {
      source: 'curated',
      category: categoryMeta,
      products,
      total: products.length,
    };
  });
}

export async function getProductDetail(productId) {
  if (!productId) return null;

  return withCache(`product:v2:${productId}`, TTL.PRODUCT_DETAIL, async () => {
    const dbReady = await tryConnect();
    if (dbReady && isValidObjectId(productId)) {
      try {
        const doc = await Product.findById(productId).lean();
        if (doc) {
          const relatedDocs = await Product.find({
            _id: { $ne: doc._id },
            category: doc.category,
          })
            .limit(4)
            .lean();
          const subCat = await SubCategory.findById(doc.category).lean();
          return {
            source: 'mongodb',
            product: hydrateProduct(doc),
            category: subCat ? hydrateCategory(subCat) : null,
            related: relatedDocs.map(hydrateProduct),
          };
        }
      } catch (err) {
        console.error('Product detail DB fallback:', err.message);
      }
    }

    const product = SEED_PRODUCTS.find(
      (p) => p._id === productId || p.slug === productId
    );
    if (!product) return null;

    const category = SEED_SUBCATEGORIES.find((s) => s._id === product.category) || null;
    const sameCat = SEED_PRODUCTS.filter(
      (p) => p._id !== product._id && p.category === product.category
    );
    const others = SEED_PRODUCTS.filter(
      (p) => p._id !== product._id && p.category !== product.category
    );

    return {
      source: 'curated',
      product,
      category,
      related: [...sameCat, ...others].slice(0, 4),
    };
  });
}

export async function invalidateCatalogCache() {
  await Promise.all([
    cacheInvalidatePattern('home:*'),
    cacheInvalidatePattern('nav:*'),
    cacheInvalidatePattern('products:*'),
    cacheInvalidatePattern('product:*'),
  ]);
}
