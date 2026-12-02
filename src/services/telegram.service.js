import { config } from '../config/env.js';

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Send a deal alert message to Telegram using the Bot API.
 */
export async function sendDealAlert(product) {
  if (!config.telegramBotToken || !config.telegramChatId) {
    throw new Error('TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are required in .env');
  }

  const discountText = product.discount ? ` (-${product.discount}%)` : '';
  const oldPriceText = product.oldPrice ? ` (was ${product.oldPrice} EGP)` : '';
  const text = `🔥 <b>${escapeHtml(product.name)}</b>\n${product.price} EGP${discountText}${oldPriceText}\n${product.url}`;

  const endpoint = `https://api.telegram.org/bot${config.telegramBotToken}/sendMessage`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: config.telegramChatId,
        text,
        parse_mode: 'HTML',
      }),
    });

    const data = await response.json();
    if (!data.ok) {
      throw new Error(data.description || 'Telegram API error');
    }

    return true;
  } catch (error) {
    console.error('Failed to send Telegram alert:', error.message);
    return false;
  }
}
