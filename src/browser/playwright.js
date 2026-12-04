import { chromium } from 'playwright';
import { config } from '../config/env.js';

export async function launchBrowser() {
  return chromium.launch({ headless: config.headless }); // headless mode if true => browser run in background, if false => browser visible 
}

export async function closeBrowser(browser) {
  if (browser) {
    return browser.close();
  }
}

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
