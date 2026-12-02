/**
 * Extract a numeric price from text like "EGP 12,999" or "49,999 L.E".
 */
export function parsePrice(text) {
  if (!text) return null;

  const cleaned = String(text).replace(/[^0-9.]/g, '');
  const price = Number(cleaned);

  return Number.isFinite(price) && price > 0 ? price : null;
}

/**
 * Calculate discount percentage from current price and old price.
 */
export function calculateDiscount(price, oldPrice) {
  if (!price || !oldPrice || oldPrice <= price) return null;

  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
