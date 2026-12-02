# Black Friday Web Scraper

**Node.js** web scraping project built around Black Friday deals. It scrapes discounted tech products from Egyptian electronics stores, stores them in **MongoDB**, and sends deal alerts via **Telegram**.

---

## Tech Stack

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![Cheerio](https://img.shields.io/badge/Cheerio-E88C1F?style=for-the-badge&logo=cheerio&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white)
![node-cron](https://img.shields.io/badge/node--cron-1A1A1A?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Telegram](https://img.shields.io/badge/Telegram-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)

---

## What I'm Practicing

- Rendering dynamic pages and extracting HTML with **Playwright**
- Parsing HTML and selecting elements with **Cheerio**
- Cleaning price strings and calculating discount percentages
- Scheduling recurring scraping jobs every 15 minutes with **node-cron**
- Saving and updating scraped items in **MongoDB** using **Mongoose** (`upsert`)
- Sending deal notifications through the **Telegram Bot API**
- Keeping a clean, separated folder structure reusable for any scraping project

---

## Project Structure

```text
src/
├── config/
│   └── env.js               # Loads environment variables using dotenv
├── db/
│   └── db.js                # Connects and disconnects MongoDB
├── models/
│   └── product.model.js     # Mongoose Product schema
├── browser/
│   └── playwright.js        # Launches Playwright and fetches rendered HTML
├── parsers/
│   └── product.parser.js    # Price parsing and discount calculation helpers
├── scrapers/
│   ├── sigma.scraper.js     # Sigma Computer scraper
│   ├── elnekhely.scraper.js # El Nekhely Technology scraper
│   └── 2b.scraper.js        # 2B scraper
├── services/
│   ├── product.service.js   # Saves/updates products in MongoDB
│   └── telegram.service.js  # Sends Telegram deal notifications
├── jobs/
│   └── scrape.job.js        # Runs scrapers & schedules 15-minute cron job
└── index.js                 # Main entry point
```

---

## Getting Started

### 1. Install dependencies

```bash
npm install
npx playwright install chromium
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/black-friday-scraper
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here
MIN_DISCOUNT_PERCENT=20
HEADLESS=true
```

> **Telegram is required** to receive deal alerts: create a bot via `@BotFather` for `TELEGRAM_BOT_TOKEN`, message the bot, and read your `chat.id` from `https://api.telegram.org/bot<TOKEN>/getUpdates`.

### 3. Run the scraper

```bash
npm start
```

This runs an initial scrape immediately, then schedules a **cron job** (`*/15 * * * *`) in `src/jobs/scrape.job.js` to check for updated prices and deals every **15 minutes**. Press `Ctrl+C` to stop.

For development with auto-restart:

```bash
npm run dev
```

---

## Adding a New Store Scraper

Create a new file in `src/scrapers/` following the same simple function pattern:

```js
import * as cheerio from 'cheerio';
import { getPageHtml } from '../browser/playwright.js';
import { calculateDiscount, parsePrice } from '../parsers/product.parser.js';

export async function scrapeNewStore(browser) {
  const html = await getPageHtml(browser, 'https://example.com/deals', '.product-card');
  const $ = cheerio.load(html);
  const products = [];

  $('.product-card').each((_, el) => {
    const name = $(el).find('.title').text().trim();
    const price = parsePrice($(el).find('.price').text());
    const oldPrice = parsePrice($(el).find('.old-price').text());
    const url = $(el).find('a').attr('href');

    if (!name || !price || !url) return;

    products.push({
      source: 'New Store',
      sourceId: url,
      name,
      price,
      oldPrice,
      discount: calculateDiscount(price, oldPrice),
      url,
      image: $(el).find('img').attr('src') || '',
    });
  });

  return products;
}
```

Then import and add it to the `scrapers` array in `src/index.js`.
