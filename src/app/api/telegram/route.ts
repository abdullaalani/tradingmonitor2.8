import { NextResponse } from 'next/server';
import {
  sendTestMessage,
  isValidBotToken,
  isValidChatId,
  getBotInfo,
} from '@/lib/telegram';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, botToken, chatId } = body;
    
    if (action === 'connect' || action === 'test') {
      // Validate inputs
      if (!botToken || !chatId) {
        return NextResponse.json(
          { success: false, error: 'Bot token and chat ID are required' },
          { status: 400 }
        );
      }
      
      if (!isValidBotToken(botToken)) {
        return NextResponse.json(
          { success: false, error: 'Invalid bot token format. Expected: 123456789:ABCdef...' },
          { status: 400 }
        );
      }
      
      if (!isValidChatId(chatId)) {
        return NextResponse.json(
          { success: false, error: 'Invalid chat ID format. Should be a numeric value.' },
          { status: 400 }
        );
      }
      
      // Get bot info
      const botInfo = await getBotInfo(botToken);
      if (!botInfo.success) {
        return NextResponse.json(
          { success: false, error: `Failed to verify bot: ${botInfo.error}` },
          { status: 400 }
        );
      }
      
      // Send test message
      const testResult = await sendTestMessage(botToken, chatId);
      if (!testResult.success) {
        return NextResponse.json(
          { success: false, error: `Bot verified but failed to send message: ${testResult.error}. Check your chat ID.` },
          { status: 400 }
        );
      }
      
      return NextResponse.json({
        success: true,
        message: 'Telegram connected successfully',
        data: {
          botName: botInfo.botName,
          chatId: `${chatId.slice(0, 4)}****`,
        },
      });
    }
    
    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error handling Telegram request:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
