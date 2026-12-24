import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
    },
    brand: {
      type: String,
      default: 'ElectroMart',
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    specs: [
      {
        label: String,
        value: String,
      },
    ],
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    discountedPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubCategory',
      required: true,
    },
    colors: {
      type: [String],
      default: ['Black'],
    },
    photos: {
      type: [String],
      default: ['/image/laptop-silver.jpg'],
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 10,
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 24,
      min: 0,
    },
    onSale: {
      type: Boolean,
      default: false,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Indexes for fast filtering, sorting, and search
productSchema.index({ category: 1, price: 1 });
productSchema.index({ category: 1, discountedPrice: 1 });
productSchema.index({ onSale: 1, createdAt: -1 });
productSchema.index({ featured: 1, createdAt: -1 });
productSchema.index({ productName: 'text', description: 'text', brand: 'text' });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

export default Product;