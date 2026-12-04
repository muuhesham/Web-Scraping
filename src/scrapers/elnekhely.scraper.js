import * as cheerio from "cheerio";
import { getPageHtml } from "../browser/playwright.js";
import { calculateDiscount, parsePrice } from "../parsers/product.parser.js";

const SOURCE = "El Nekhely Technology";
const URLS = [
  "https://www.elnekhelytechnology.com/index.php?route=product/special", // Special Offers
];

/**
 * Scrape special offers from El Nekhely Technology.
 */
export async function scrapeElNekhely(browser) {
  const products = [];

  for (const pageUrl of URLS) {
    const html = await getPageHtml(browser, pageUrl, ".product-layout");
    const $ = cheerio.load(html);

    $(".product-layout").each((_, el) => {
      const link = $(el).find(".name a").first();
      const name = link.text().trim();
      const url = link.attr("href");
      const priceText =
        $(el).find(".price-new").text() || $(el).find(".price").text();
      const price = parsePrice(priceText);
      const oldPrice = parsePrice($(el).find(".price-old").text());
      const image = $(el).find(".image img").first().attr("src") || "";
      const sourceId = $(el).attr("data-product-id") || url;

      if (!name || !price || !url) return;

      products.push({
        source: SOURCE,
        sourceId,
        name,
        price,
        oldPrice,
        discount: calculateDiscount(price, oldPrice),
        url,
        image,
      });
    });
  }

  return products;
}
