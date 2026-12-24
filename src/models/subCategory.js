import mongoose from 'mongoose';

const subCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
    },
    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    photos: {
      type: String,
      default: '/image/laptop-silver.jpg',
    },
  },
  { timestamps: true }
);

subCategorySchema.index({ parentCategory: 1 });

const SubCategory =
  mongoose.models.SubCategory || mongoose.model('SubCategory', subCategorySchema);

export default SubCategory;