import * as cheerio from "cheerio";
import { getPageHtml } from "../browser/playwright.js";
import { calculateDiscount, parsePrice } from "../parsers/product.parser.js";

const SOURCE = "2B";
const URLS = [
  "https://2b.com.eg/en/offer.html", 
];

export async function scrape2B(browser) {
  const products = [];


  for (const pageUrl of URLS) {
    let pageCount = 0;
    let currentPage = pageUrl;
    while (currentPage && pageCount < 10) {
      const html = await getPageHtml(browser, pageUrl, ".product-item");
      const $ = cheerio.load(html);
  
      $(".product-item").each((_, el) => {
        const link = $(el).find(".product-item-link").first();
        const name = link.text().trim();
        const url = link.attr("href");
        const priceText =
          $(el).find(".special-price .price").first().text() ||
          $(el).find(".price-final_price .price").first().text();
        const price = parsePrice(priceText);
        const oldPrice = parsePrice(
          $(el).find(".old-price .price").first().text(),
        );
        const image =
          $(el).find(".product-item-photo img").first().attr("src") || "";
        const sourceId =
          $(el).find("[data-price-box]").attr("data-product-id") || url;
  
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
      currentPage = $("a.action.next").attr("href");
      pageCount++;
    }
  }

  return products;
}
