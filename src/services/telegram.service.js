import { config } from '../config/env.js';
import { escapeHtml } from '../utils/escapeHtml.js';


export async function sendDealAlert(product) {
  const discountText = product.discount ? ` (SALE: ${product.discount}%)` : '';
  const oldPriceText = product.oldPrice ? ` (OLD PRICE: ${product.oldPrice} EGP)` : '';
  const text =
    `🔥 <b>${escapeHtml(product.name)}</b>\n` +
    `💰 ${product.price} EGP${discountText}\n` +
    `❌ ${oldPriceText} SAVE: ${product.oldPrice - product.price} EGP\n` +
    `🔗 <a href="${product.url}">View Product</a>`;

  const endpoint = `https://api.telegram.org/bot${config.telegramBotToken}/sendPhoto`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: config.telegramChatId,
        caption: text,
        photo: product.image,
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
