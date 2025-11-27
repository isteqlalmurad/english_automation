# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js application that automates daily English vocabulary learning. It selects 5 random words from the 3000 most common English words, generates AI-powered teaching materials using OpenAI GPT-4, and updates an ElevenLabs conversational agent.

## Tech Stack

- **Next.js 15** with TypeScript and App Router
- **Vercel** for hosting and serverless deployment
- **Vercel Cron** for daily scheduling (11:00 AM UTC)
- **OpenAI GPT-4** for content generation
- **ElevenLabs API** for conversational agent updates
- **Tailwind CSS** for styling

## Project Structure

```
.
├── app/
│   ├── api/
│   │   └── vocabulary/
│   │       └── route.ts        # Main API endpoint (GET/POST)
│   ├── page.tsx                # Dashboard UI with manual trigger
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles with Tailwind
├── lib/
│   └── utils/
│       ├── word-selector.ts    # Word selection and tracking logic
│       ├── openai-client.ts    # OpenAI API client
│       ├── elevenlabs-client.ts # ElevenLabs API client
│       └── telegram-client.ts  # Telegram Bot API client
├── data/
│   ├── words_english.json      # 3000 common English words database
│   └── sent_words.json         # Tracks sent words (auto-generated)
├── vercel.json                 # Cron job configuration
└── package.json
```

## Data Structure

The main data file is `data/words_english.json`, which contains:

- **metadata**: Source information, total word count (3000), description
- **words**: Array of 3000 most common English words in alphabetical order
- **words_by_letter**: Words organized by first letter (A-Z)
- **word_frequencies**: Placeholder for frequency data
- **statistics**: Word length stats and distribution

## Key Components

### 1. Word Selector (`lib/utils/word-selector.ts`)

- Loads words from `data/words_english.json`
- Tracks sent words in `data/sent_words.json` to avoid repetition
- Selects 5 random words that haven't been sent
- Auto-resets when all 3000 words have been used

### 2. OpenAI Client (`lib/utils/openai-client.ts`)

Generates two types of content:
- **ElevenLabs agent prompt**: Conversational teaching instructions
- **WhatsApp message**: Farsi translations + example sentences

Uses GPT-4 with structured JSON output.

### 3. ElevenLabs Client (`lib/utils/elevenlabs-client.ts`)

- Updates conversational agent's system prompt via API
- Agent ID configured in environment variables
- Uses PATCH request to update agent configuration

### 4. Telegram Client (`lib/utils/telegram-client.ts`)

- Sends messages to Telegram chat(s) via Bot API
- Supports multiple chat IDs (comma-separated)
- Gracefully handles missing configuration (skips if not set)
- Returns detailed success/failure status for each chat

### 5. API Route (`app/api/vocabulary/route.ts`)

Main workflow orchestration:
1. Select 5 random words
2. Generate teaching materials with OpenAI
3. Update ElevenLabs agent
4. Send message to Telegram chat(s)
5. Return message to frontend

Supports both GET (for cron) and POST (for manual triggers).

### 6. Dashboard UI (`app/page.tsx`)

- Manual trigger button
- Displays selected words
- Shows WhatsApp message with copy-to-clipboard
- Real-time feedback on success/errors

## Environment Variables

Required in `.env` (local) and Vercel dashboard (production):

```env
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=...
ELEVENLABS_AGENT_ID=agent_...
TELEGRAM_BOT_TOKEN=123456:ABC-DEF...
TELEGRAM_CHAT_IDS=123456789,987654321  # Comma-separated
CRON_SECRET=...  # Optional for cron authentication
```

**Telegram Setup:**
1. Create bot with @BotFather
2. Get bot token
3. Get chat ID from @userinfobot
4. Start conversation with your bot

## Workflow

Daily at 11:00 AM UTC (via Vercel Cron):
1. `/api/vocabulary` endpoint is triggered
2. Select 5 random words from database
3. Call OpenAI to generate teaching materials
4. Update ElevenLabs agent with new prompt
5. Send message to Telegram chat(s)
6. Return message (displayed on dashboard)

Manual trigger:
- User clicks button on dashboard
- Same workflow runs immediately
- Results displayed in real-time

## Data Persistence

- `data/sent_words.json` tracks which words have been sent
- Prevents repetition until all 3000 words are used
- Automatically resets when exhausted
- **Note**: In serverless environment, file writes persist across invocations

## Development

```bash
# Activate conda environment
conda activate english_automation

# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Deployment

Deployed on Vercel with automatic Git integration:

1. Push to GitHub
2. Import repository in Vercel
3. Add environment variables
4. Deploy

Vercel Cron automatically configured via `vercel.json`.

## Important Notes

- All utilities are written in TypeScript with proper type safety
- API routes use Next.js 15 Route Handlers (not Pages Router)
- Cron scheduling requires Vercel Pro plan ($20/month)
- For free tier, use external cron service (e.g., cron-job.org)
- Word selection is truly random using `Math.random()`
- OpenAI responses use structured JSON output format

## Troubleshooting

### File System Issues
Vercel's serverless environment has read-only filesystem except for `/tmp`. If you see write errors:
- Use Vercel KV, Postgres, or other database for persistence
- Current implementation writes to local filesystem (works for now)

### API Timeout
- Route has `maxDuration = 60` (60 seconds)
- Increase if needed (Pro plan allows up to 300s)

### Cron Not Running
- Verify `vercel.json` is committed
- Check Vercel dashboard > Cron tab
- View logs in Vercel dashboard
