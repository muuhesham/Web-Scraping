import cron from 'node-cron';
import { config } from '../config/env.js';
import { launchBrowser } from '../browser/playwright.js';
import { scrapeSigma } from '../scrapers/sigma.scraper.js';
import { scrapeElNekhely } from '../scrapers/elnekhely.scraper.js';
import { scrape2B } from '../scrapers/2b.scraper.js';
import { saveProduct } from '../services/product.service.js';
import { sendDealAlert } from '../services/telegram.service.js';

const scrapers = [
  { name: 'Sigma Computer', run: scrapeSigma },
  { name: 'El Nekhely Technology', run: scrapeElNekhely },
  { name: '2B', run: scrape2B },
];

let isRunning = false;

/**
 * Run all store scrapers once, save products to MongoDB, and send deal alerts.
 */
export async function runScrapeJob() {
  if (isRunning) {
    console.log('Scrape job is already running, skipping...');
    return;
  }

  isRunning = true;
  let browser;
  let totalSaved = 0;
  let totalDeals = 0;

  try {
    browser = await launchBrowser();

    for (const scraper of scrapers) {
      try {
        console.log(`Scraping ${scraper.name}...`);
        const products = await scraper.run(browser);
        console.log(`Found ${products.length} products from ${scraper.name}`);

        for (const product of products) {
          await saveProduct(product);
          totalSaved++;

          if (product.discount && product.discount >= config.minDiscountPercent) {
            totalDeals++;
            await sendDealAlert(product);
          }
        }
      } catch (error) {
        console.error(`Error scraping ${scraper.name}:`, error.message);
      }
    }

    console.log(
      `Done! Saved ${totalSaved} products and found ${totalDeals} deals (>= ${config.minDiscountPercent}% off).`
    );
  } catch (error) {
    console.error('Scrape job failed:', error.message);
  } finally {
    if (browser) await browser.close();
    isRunning = false;
  }
}

/**
 * Schedule the scrape job to run every 15 minutes.
 */
export function startScrapeCron() {
  console.log('Cron job scheduled: running every 15 minutes (*/15 * * * *)');
  return cron.schedule('*/15 * * * *', runScrapeJob);
}
