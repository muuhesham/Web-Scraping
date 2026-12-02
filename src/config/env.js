import 'dotenv/config';

export const config = {
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/black-friday-scraper',
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
  telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
  minDiscountPercent: Number(process.env.MIN_DISCOUNT_PERCENT) || 20,
  headless: process.env.HEADLESS !== 'false',
};

/**
 * Ensure required Telegram credentials are set before running the scraper.
 */
export function validateConfig() {
  if (!config.telegramBotToken || !config.telegramChatId) {
    throw new Error('TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are required in .env');
  }
}
