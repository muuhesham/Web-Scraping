import cron from "node-cron";
import { config } from "../config/env.js";
import { launchBrowser, closeBrowser } from "../browser/playwright.js";
import { scrapeSigma } from "../scrapers/sigma.scraper.js";
import { scrapeElNekhely } from "../scrapers/elnekhely.scraper.js";
import { scrape2B } from "../scrapers/2b.scraper.js";
import { saveProduct, getProduct } from "../services/product.service.js";
import { sendDealAlert } from "../services/telegram.service.js";
import { sleep } from "../utils/sleepSchedule.js";

const scrapers = [
  { name: "Sigma Computer", run: scrapeSigma },
  { name: "El Nekhely Technology", run: scrapeElNekhely },
  { name: "2B", run: scrape2B },
];

let isRunning = false;

export async function runScrapeJob() {
  if (isRunning) {
    console.log("Scrape job is already running, skipping...");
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
          const existingProduct = await getProduct(product);
          if (!existingProduct) {
            await saveProduct(product);
            totalSaved++;
            if (
              product.discount &&
              product.discount >= config.minDiscountPercent
            ) {
              totalDeals++;
              await sendDealAlert(product);
              await sleep(1000);
            }
          }
          if (existingProduct && product.price < existingProduct.price) {
            await saveProduct(product);
            totalSaved++;
            totalDeals++;
            await sendDealAlert(product);
            await sleep(1000);
          }
        }
      } catch (error) {
        console.error(`Error scraping ${scraper.name}:`, error.message);
      }
    }

    console.log(
      `Done! Saved ${totalSaved} products and found ${totalDeals} deals (>= ${config.minDiscountPercent}% off).`,
    );
  } catch (error) {
    console.error("Scrape job failed:", error.message);
  } finally {
    await closeBrowser(browser);
    isRunning = false;
  }
}

export function startScrapeCron() {
  console.log("Cron job scheduled: running every 15 minutes");
  let isRunning = false;
  return cron.schedule("*/15 * * * *", async () => {
    if (isRunning) {
      console.log("Previous scrape still running, skipping...");
      return;
    }
    isRunning = true;
    try {
      await sleep(5000 + Math.random() * 25000);
      await runScrapeJob();
    } catch (err) {
      console.error("scrape failed:", err.message);
    } finally {
      isRunning = false;
    }
  });
}
