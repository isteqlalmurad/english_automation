import fs from 'fs/promises';
import path from 'path';

interface WordsData {
  words: string[];
}

interface SentWordEntry {
  word: string;
  sent_at: string;
}

interface SentWordsData {
  sent_words: SentWordEntry[];
}

export class WordSelector {
  private wordsFile: string;
  private sentFile: string;

  constructor(
    wordsFile: string = 'data/words_english.json',
    sentFile: string = 'data/sent_words.json'
  ) {
    this.wordsFile = path.join(process.cwd(), wordsFile);
    this.sentFile = path.join(process.cwd(), sentFile);
  }

  async loadWords(): Promise<string[]> {
    const data = await fs.readFile(this.wordsFile, 'utf-8');
    const parsed: WordsData = JSON.parse(data);
    return parsed.words;
  }

  async loadSentWords(): Promise<string[]> {
    try {
      const data = await fs.readFile(this.sentFile, 'utf-8');
      const parsed: SentWordsData = JSON.parse(data);
      return parsed.sent_words.map(entry => entry.word);
    } catch (error) {
      // File doesn't exist yet
      return [];
    }
  }

  async saveSentWords(newWords: string[]): Promise<void> {
    let data: SentWordsData;

    try {
      const existing = await fs.readFile(this.sentFile, 'utf-8');
      data = JSON.parse(existing);
    } catch {
      data = { sent_words: [] };
    }

    const timestamp = new Date().toISOString();
    for (const word of newWords) {
      data.sent_words.push({
        word,
        sent_at: timestamp,
      });
    }

    await fs.writeFile(this.sentFile, JSON.stringify(data, null, 2), 'utf-8');
  }

  async selectRandomWords(count: number = 5): Promise<string[]> {
    const allWords = await this.loadWords();
    const sentWords = await this.loadSentWords();

    // Filter out already sent words
    let availableWords = allWords.filter(word => !sentWords.includes(word));

    // Reset if all words have been sent
    if (availableWords.length < count) {
      console.log(`Only ${availableWords.length} words remaining. Resetting sent_words.json...`);
      await fs.writeFile(this.sentFile, JSON.stringify({ sent_words: [] }, null, 2), 'utf-8');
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
