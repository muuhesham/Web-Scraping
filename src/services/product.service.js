import { Product } from '../db/productModel.js';

export async function saveProduct(product) {
  return Product.updateOne(
    { source: product.source, sourceId: product.sourceId },
    { $set: product },
    { upsert: true }
  );
};

export async function getProduct(product) {
  return Product.findOne({ source: product.source, sourceId: product.sourceId });
};


