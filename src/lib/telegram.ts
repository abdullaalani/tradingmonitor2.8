// Telegram Bot Service for sending trading alerts
// Tokens are passed per-request (stored client-side in localStorage)

import { MASignal, formatSignalForTelegram } from './strategy';

/**
 * Send a message via Telegram Bot API
 */
export async function sendTelegramMessage(
  botToken: string,
  chatId: string,
  message: string,
  parseMode: 'Markdown' | 'HTML' = 'Markdown'
): Promise<{ success: boolean; error?: string }> {
  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: parseMode,
        disable_web_page_preview: false,
      }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      console.error('Telegram API error:', data);
      return { success: false, error: data.description || 'Failed to send message' };
    }
    
    return { success: true };
  } catch (error) {
    console.error('Failed to send Telegram message:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Send a test message to verify Telegram configuration
 */
export async function sendTestMessage(botToken: string, chatId: string): Promise<{ success: boolean; error?: string }> {
  const testMessage = `✅ *Telegram Connected Successfully!*

Trading Monitor v2.8 is now connected and will send alerts for MA Reclaim signals.

🔔 You will receive alerts when:
• Price LOW dips below 50MA
• Price CLOSE reclaims above 50MA

_Test message sent at ${new Date().toLocaleString('en-US', {
    timeZone: 'UTC',
    dateStyle: 'short',
    timeStyle: 'short',
  })} UTC_`;
  
  return sendTelegramMessage(botToken, chatId, testMessage);
}

/**
 * Send trading signal alert
 */
export async function sendSignalAlert(
  botToken: string,
  chatId: string,
  signal: MASignal
): Promise<{ success: boolean; error?: string }> {
  const message = formatSignalForTelegram(signal);
  return sendTelegramMessage(botToken, chatId, message);
}

/**
 * Validate Telegram bot token format
 */
export function isValidBotToken(token: string): boolean {
  // Bot tokens are typically in format: 123456789:ABCdefGHIjklMNOpqrsTUVwxyz
  const tokenRegex = /^\d+:[A-Za-z0-9_-]+$/;
  return tokenRegex.test(token);
}

/**
 * Validate Telegram chat ID format
 */
export function isValidChatId(chatId: string): boolean {
  // Chat IDs can be negative (groups/channels) or positive (users)
  return /^-?\d+$/.test(chatId);
}

/**
 * Get bot info (for verification)
 */
export async function getBotInfo(botToken: string): Promise<{ success: boolean; botName?: string; error?: string }> {
  try {
    const url = `https://api.telegram.org/bot${botToken}/getMe`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (!response.ok) {
      return { success: false, error: data.description || 'Failed to get bot info' };
    }
    
    return { 
      success: true, 
      botName: `${data.result.first_name}${data.result.username ? ` (@${data.result.username})` : ''}` 
    };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}
