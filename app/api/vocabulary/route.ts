import { NextRequest, NextResponse } from 'next/server';
import { WordSelector } from '@/lib/utils/word-selector';
import { OpenAIClient } from '@/lib/utils/openai-client';
import { ElevenLabsClient } from '@/lib/utils/elevenlabs-client';
import { TelegramClient } from '@/lib/utils/telegram-client';

// This allows the route to run for up to 60 seconds (Vercel Pro limit)
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  try {
    // Verify the request is authorized (for cron jobs)
    const authHeader = request.headers.get('authorization');
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Starting daily vocabulary workflow...');

    // Step 1: Select 5 random words
    const wordSelector = new WordSelector();
    const selectedWords = await wordSelector.selectRandomWords(5);
    console.log('Selected words:', selectedWords);

    // Step 2: Generate prompts using OpenAI
    const openAIClient = new OpenAIClient();
    const { elevenlabs_prompt, whatsapp_message } = await openAIClient.generatePrompts(selectedWords);
    console.log('Generated prompts successfully');

    // Step 3: Update ElevenLabs agent
    const elevenLabsClient = new ElevenLabsClient();
    await elevenLabsClient.updateAgentPrompt(elevenlabs_prompt);
    console.log('Updated ElevenLabs agent successfully');

    // Step 4: Send message to Telegram
    const telegramClient = new TelegramClient();
    await telegramClient.sendMessage(whatsapp_message);
    console.log('Sent message to Telegram successfully');

    // Return success with the WhatsApp message
    return NextResponse.json({
      success: true,
      words: selectedWords,
      whatsapp_message,
      telegram_sent: true,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error in vocabulary workflow:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// Also support POST for manual triggers from the UI
export async function POST(request: NextRequest) {
  return GET(request);
}
