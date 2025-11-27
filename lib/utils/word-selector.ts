import wordsData from '@/data/words_english.json';
import { kv } from '@vercel/kv';

interface SentWordEntry {
  word: string;
  sent_at: string;
}

const KV_KEY = 'sent_words';

// Fallback in-memory storage for local development
let sentWordsCache: string[] = [];

export class WordSelector {
  private useKV: boolean;

  constructor() {
    // Check if KV is available (production) or use in-memory (local dev)
    this.useKV = !!process.env.KV_REST_API_URL;
  }

  async loadWords(): Promise<string[]> {
    // Import the JSON data directly
    return wordsData.words;
  }

  async loadSentWords(): Promise<string[]> {
    if (this.useKV) {
      try {
        const data = await kv.get<string[]>(KV_KEY);
        return data || [];
      } catch (error) {
        console.warn('KV read failed, using empty array:', error);
        return [];
      }
    } else {
      // Use in-memory cache for local development
      return sentWordsCache;
    }
  }

  async saveSentWords(newWords: string[]): Promise<void> {
    const timestamp = new Date().toISOString();

    if (this.useKV) {
      try {
        // Get existing words from KV
        const existing = await kv.get<string[]>(KV_KEY) || [];
        // Add new words
        const updated = [...existing, ...newWords];
        // Save back to KV
        await kv.set(KV_KEY, updated);
        console.log(`Saved ${newWords.length} words to KV. Total sent: ${updated.length}`);
      } catch (error) {
        console.error('KV write failed:', error);
      }
    } else {
      // Use in-memory cache for local development
      sentWordsCache.push(...newWords);
      console.log(`Saved ${newWords.length} words to memory. Total sent: ${sentWordsCache.length}`);
    }
  }

  async resetSentWords(): Promise<void> {
    if (this.useKV) {
      await kv.del(KV_KEY);
      console.log('Reset sent words in KV');
    } else {
      sentWordsCache = [];
      console.log('Reset sent words in memory');
    }
  }

  async selectRandomWords(count: number = 5): Promise<string[]> {
    const allWords = await this.loadWords();
    const sentWords = await this.loadSentWords();

    // Filter out already sent words
    let availableWords = allWords.filter(word => !sentWords.includes(word));

    // Reset if all words have been sent
    if (availableWords.length < count) {
      console.log(`Only ${availableWords.length} words remaining. Resetting sent words...`);
      await this.resetSentWords();
      availableWords = allWords;
    }

    // Select random words
    const selected: string[] = [];
    const shuffled = [...availableWords].sort(() => Math.random() - 0.5);
    selected.push(...shuffled.slice(0, Math.min(count, availableWords.length)));

    // Save to sent words
    await this.saveSentWords(selected);

    return selected;
  }
}
