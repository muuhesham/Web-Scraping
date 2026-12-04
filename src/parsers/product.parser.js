export function parsePrice(text) {
  if (!text) return null;

  const cleaned = String(text).replace(/[^0-9.]/g, '');
  const price = Number(cleaned);

  return Number.isFinite(price) && price > 0 ? price : null;
}

export function calculateDiscount(price, oldPrice) {
  if (!price || !oldPrice || oldPrice <= price) return null;

  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
