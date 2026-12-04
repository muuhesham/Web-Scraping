import 'dotenv/config'; // equal to dotenv.config() but this better in ESModule to run imports first 

export const config = {
  mongodbUri: process.env.MONGODB_URI,
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
  telegramChatId: process.env.TELEGRAM_CHAT_ID,
  minDiscountPercent: Number(process.env.MIN_DISCOUNT_PERCENT) || 20,
  headless: process.env.HEADLESS !== 'false',
};


export function validateConfig() {
  if (!config.telegramBotToken || !config.telegramChatId) {
    throw new Error('TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are required in .env');
  }
  if(!config.mongodbUri) {
    throw new Error('MONGODB URI is required in .env');
  }
}
