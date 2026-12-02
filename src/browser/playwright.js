import { chromium } from 'playwright';
import { config } from '../config/env.js';

/**
 * Launch a Playwright Chromium browser instance.
 */
export async function launchBrowser() {
  return chromium.launch({ headless: config.headless });
}

/**
 * Open a URL with Playwright and return the rendered HTML.
 */
export async function getPageHtml(browser, url, waitForSelector) {
  const page = await browser.newPage();

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    if (waitForSelector) {
      await page.waitForSelector(waitForSelector, { timeout: 15000 }).catch(() => {});
    }

    return await page.content();
  } finally {
    await page.close();
  }
}
