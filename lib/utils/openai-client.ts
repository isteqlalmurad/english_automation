import OpenAI from 'openai';

interface GeneratedPrompts {
  elevenlabs_prompt: string;
  whatsapp_message: string;
}

export class OpenAIClient {
  private client: OpenAI;

  constructor(apiKey?: string) {
    this.client = new OpenAI({
      apiKey: apiKey || process.env.OPENAI_API_KEY,
    });
  }

  async generatePrompts(words: string[]): Promise<GeneratedPrompts> {
    const metaPrompt = `You are helping create English vocabulary learning materials.
Given the following 5 English words, generate TWO outputs in JSON format:

Words: ${words.join(', ')}

Please provide:
1. "elevenlabs_prompt": A system prompt for an ElevenLabs conversational AI agent that will teach these 5 words. The agent should be friendly, encouraging, and use conversational teaching methods. Include how the agent should introduce each word, provide examples, ask questions, and reinforce learning.

2. "whatsapp_message": A formatted message for WhatsApp that includes:
   - A friendly greeting
   - Each word with its Farsi (Persian/Dari) translation
   - A brief example sentence for each word in English
   - An encouraging closing message

Return your response as valid JSON with these two keys: "elevenlabs_prompt" and "whatsapp_message".`;

    const response = await this.client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are an expert English teacher and curriculum designer. You create engaging, effective learning materials.',
        },
        {
          role: 'user',
          content: metaPrompt,
        },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result as GeneratedPrompts;
  }
}
