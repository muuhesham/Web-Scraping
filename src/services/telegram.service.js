import { config } from '../config/env.js';

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function sendDealAlert(product) {
  const discountText = product.discount ? ` (SALE: ${product.discount}%)` : '';
  const oldPriceText = product.oldPrice ? ` (OLD PRICE: ${product.oldPrice} EGP)` : '';
  const text = `🔥 <b>${escapeHtml(product.name)}</b>\n${product.price} EGP${discountText}${oldPriceText}\n${product.image}\n${product.url}`;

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
