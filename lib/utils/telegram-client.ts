export class TelegramClient {
  private botToken: string;
  private chatIds: string[];

  constructor(botToken?: string, chatIds?: string) {
    this.botToken = botToken || process.env.TELEGRAM_BOT_TOKEN || '';
    this.chatIds = chatIds
      ? chatIds.split(',').map(id => id.trim())
      : (process.env.TELEGRAM_CHAT_IDS || '').split(',').map(id => id.trim()).filter(Boolean);
  }

  async sendMessage(message: string): Promise<void> {
    if (!this.botToken) {
      console.warn('Telegram bot token not configured, skipping message send');
      return;
    }

    if (this.chatIds.length === 0) {
      console.warn('No Telegram chat IDs configured, skipping message send');
      return;
    }

    const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;

    const results = await Promise.allSettled(
      this.chatIds.map(async (chatId) => {
        try {
          const response = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              chat_id: chatId,
              text: message,
              parse_mode: 'HTML',
            }),
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to send to chat ${chatId}: ${response.status} - ${errorText}`);
          }

          console.log(`✓ Message sent successfully to chat ${chatId}`);
          return await response.json();
        } catch (error) {
          console.error(`✗ Error sending to chat ${chatId}:`, error);
          throw error;
        }
      })
    );

    // Check if any failed
    const failures = results.filter(r => r.status === 'rejected');
    if (failures.length > 0) {
      console.warn(`${failures.length}/${results.length} messages failed to send`);
    } else {
      console.log(`✓ All messages sent successfully to ${results.length} chat(s)`);
    }
  }

  async testConnection(): Promise<boolean> {
    if (!this.botToken) {
      console.error('Telegram bot token not configured');
      return false;
    }

    try {
      const response = await fetch(
        `https://api.telegram.org/bot${this.botToken}/getMe`
      );

      if (!response.ok) {
        console.error('Failed to connect to Telegram bot');
        return false;
      }

      const data = await response.json();
      console.log(`✓ Connected to Telegram bot: @${data.result.username}`);
      return true;
    } catch (error) {
      console.error('Error testing Telegram connection:', error);
      return false;
    }
  }
}
