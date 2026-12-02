import * as cheerio from 'cheerio';
import { getPageHtml } from '../browser/playwright.js';
import { calculateDiscount, parsePrice } from '../parsers/product.parser.js';

const SOURCE = 'Sigma Computer';
const BASE_URL = 'https://www.sigma-computer.com';
const URLS = [
  `${BASE_URL}/en/category/9f5039de-5c80-46f3-9fe4-6e8f94189b8c`, // Laptops
];

/**
 * Scrape Black Friday / discounted laptops from Sigma Computer.
 */
export async function scrapeSigma(browser) {
  const products = [];

  for (const pageUrl of URLS) {
    const html = await getPageHtml(browser, pageUrl, 'a[href*="/en/item"]');
    const $ = cheerio.load(html);

    $('div.rounded-2xl').each((_, el) => {
      const link = $(el).find('a[href*="/en/item"]').first();
      const name = link.text().trim();
      const href = link.attr('href');
      const price = parsePrice($(el).find('p.font-bold').first().text());
      const oldPrice = parsePrice($(el).find('p.line-through').first().text());
      const image = $(el).find('img').first().attr('src') || '';

      if (!name || !price || !href) return;

      const url = new URL(href, BASE_URL).href;
      const sourceId = new URL(url).searchParams.get('id') || url;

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
