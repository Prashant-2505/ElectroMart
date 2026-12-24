import mongoose from 'mongoose';
import './product';
import './user';

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    productName: String,
    color: String,
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    price: Number,
    image: String,
  },
  { _id: false }
);

const ProductOrderSchema = new mongoose.Schema(
  {
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    items: [orderItemSchema],
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    shippingAddress: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      default: 'Processing',
      enum: [
        'Not Process',
        'Processing',
        'Shipped',
        'Delivered',
        'Cancelled',
        'shipped',
        'deliverd',
        'cancel',
      ],
    },
    payment: {
      method: { type: String, default: 'razorpay' },
      razorpay_order_id: String,
      razorpay_payment_id: String,
      status: { type: String, default: 'paid' },
    },
  },
  { timestamps: true }
);

ProductOrderSchema.index({ buyer: 1, createdAt: -1 });
ProductOrderSchema.index({ createdAt: -1 });

const ProductOrder =
  mongoose.models.ProductOrder || mongoose.model('ProductOrder', ProductOrderSchema);

export default ProductOrder;