import { Product } from '../models/product.model.js';

/**
 * Save a new product or update it if it already exists.
 */
export async function saveProduct(product) {
  return Product.updateOne(
    { source: product.source, sourceId: product.sourceId },
    { $set: product },
    { upsert: true }
  );
}
