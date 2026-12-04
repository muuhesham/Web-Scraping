import mongoose, { Schema } from 'mongoose';

const productSchema = Schema(
  {
    sourceId: { type: String, required: true },
    source: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    oldPrice: { type: Number, default: null },
    discount: { type: Number, default: null },
    url: { type: String, required: true },
    image: { type: String, default: null },
  },
  { timestamps: true }
);

productSchema.index({ source: 1, sourceId: 1 }, { unique: true });

export const Product = mongoose.model('Product', productSchema);
