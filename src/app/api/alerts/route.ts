import { NextResponse } from 'next/server';
import { sendSignalAlert, isValidBotToken, isValidChatId } from '@/lib/telegram';
import { MASignal } from '@/lib/strategy';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { botToken, chatId, signal } = body as { 
      botToken: string; 
      chatId: string; 
      signal: MASignal 
    };
    
    // Validate inputs
    if (!botToken || !chatId || !signal) {
      return NextResponse.json(
        { success: false, error: 'Bot token, chat ID, and signal are required' },
        { status: 400 }
      );
    }
    
    if (!isValidBotToken(botToken)) {
      return NextResponse.json(
        { success: false, error: 'Invalid bot token format' },
        { status: 400 }
      );
    }
    
    if (!isValidChatId(chatId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid chat ID format' },
        { status: 400 }
      );
    }
    
    // Send alert
    const result = await sendSignalAlert(botToken, chatId, signal);
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'Alert sent successfully',
      });
    } else {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to send alert' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error sending alert:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
