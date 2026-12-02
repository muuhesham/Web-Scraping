import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    source: { type: String, required: true },
    sourceId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    oldPrice: { type: Number, default: null },
    discount: { type: Number, default: null },
    url: { type: String, required: true },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

// Prevent saving duplicate products from the same store
productSchema.index({ source: 1, sourceId: 1 }, { unique: true });

export const Product = mongoose.model('Product', productSchema);
