# English Vocabulary Automation

A Next.js application that automates daily English vocabulary learning using AI. Selects 5 random words from the 3000 most common English words, generates teaching materials with OpenAI GPT-4, and updates an ElevenLabs conversational agent.

## Features

- **Automated Daily Workflow**: Runs at 11:00 AM UTC daily via Vercel Cron
- **Random Word Selection**: Picks 5 words from 3000 common English words, tracking to avoid repetition
- **AI-Powered Content**: Uses OpenAI GPT-4 to generate:
  - ElevenLabs agent teaching prompts
  - Messages with Farsi translations and example sentences
- **ElevenLabs Integration**: Automatically updates conversational agent with new teaching content
- **Telegram Bot Integration**: Sends vocabulary messages directly to your Telegram chat(s)
- **Manual Trigger**: Dashboard UI to manually run the workflow anytime
- **Progress Tracking**: Automatically tracks sent words and resets after all 3000 are used

## Tech Stack

- **Next.js 15** with TypeScript
- **Vercel** for hosting and cron scheduling
- **OpenAI GPT-4** for content generation
- **ElevenLabs API** for conversational agent updates
- **Telegram Bot API** for message delivery
- **Tailwind CSS** for styling

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- OpenAI API key
- ElevenLabs API key and Agent ID
- Vercel account (for deployment)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd english_automation
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your API keys:
```env
OPENAI_API_KEY=your_openai_api_key_here
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
ELEVENLABS_AGENT_ID=your_agent_id_here
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
TELEGRAM_CHAT_IDS=123456789,987654321  # Comma-separated for multiple chats
CRON_SECRET=your_random_secret_here  # Optional but recommended
```

#### Setting up Telegram Bot

1. Create a bot with [@BotFather](https://t.me/botfather) on Telegram
2. Send `/newbot` and follow the prompts
3. Copy the bot token (e.g., `123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11`)
4. Get your chat ID:
   - Start a chat with [@userinfobot](https://t.me/userinfobot)
   - Copy your chat ID (e.g., `123456789`)
5. Start a conversation with your bot (send any message)
6. Add both values to your `.env` file

### Development

Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the dashboard.

### Testing the Workflow

Click the "Generate Daily Vocabulary" button on the dashboard to manually trigger the workflow. You'll see:
- The 5 selected words
- The generated message with Farsi translations (with copy button)
- Confirmation that ElevenLabs agent was updated
- Confirmation that message was sent to Telegram

## Deployment to Vercel

### One-Click Deploy

1. Push your code to GitHub

2. Go to [Vercel](https://vercel.com) and import your repository

3. Configure environment variables in Vercel dashboard:
   - `OPENAI_API_KEY`
   - `ELEVENLABS_API_KEY`
   - `ELEVENLABS_AGENT_ID`
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_IDS`
   - `CRON_SECRET` (optional)

4. Deploy!

### Manual Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables
vercel env add OPENAI_API_KEY
vercel env add ELEVENLABS_API_KEY
vercel env add ELEVENLABS_AGENT_ID

# Deploy to production
vercel --prod
```

### Vercel Cron Configuration

The cron job is configured in `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/vocabulary",
      "schedule": "0 11 * * *"
    }
  ]
}
```

This runs the workflow daily at 11:00 AM UTC. To change the time, modify the cron expression.

**Note**: Vercel Cron is only available on Pro plans. For free tier, consider using an external cron service like [cron-job.org](https://cron-job.org) to hit your `/api/vocabulary` endpoint.

## Project Structure

```
.
├── app/
│   ├── api/
│   │   └── vocabulary/
│   │       └── route.ts        # Main API endpoint
│   ├── page.tsx                # Dashboard UI
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles
├── lib/
│   └── utils/
│       ├── word-selector.ts    # Word selection logic
│       ├── openai-client.ts    # OpenAI integration
│       └── elevenlabs-client.ts # ElevenLabs integration
├── data/
│   ├── words_english.json      # 3000 common words database
│   └── sent_words.json         # Tracking file (auto-generated)
├── vercel.json                 # Vercel cron configuration
└── package.json
```

## API Endpoints

### `GET/POST /api/vocabulary`

Triggers the daily vocabulary workflow.

**Response**:
```json
{
  "success": true,
  "words": ["word1", "word2", "word3", "word4", "word5"],
  "whatsapp_message": "...",
  "timestamp": "2025-11-26T11:00:00.000Z"
}
```

**Authentication**: Optional `CRON_SECRET` via Bearer token in Authorization header.

## How It Works

1. **Word Selection**: Randomly selects 5 words from the 3000-word database
2. **AI Generation**: Calls OpenAI GPT-4 to create:
   - Teaching prompt for ElevenLabs agent
   - Message with Farsi translations and example sentences
3. **Agent Update**: Updates ElevenLabs conversational agent via API
4. **Telegram Delivery**: Sends the vocabulary message directly to your Telegram chat(s)
5. **Tracking**: Saves selected words to prevent repetition
6. **Auto-Reset**: When all 3000 words are used, automatically resets

## Customization

### Change Scheduled Time

Edit `vercel.json`:
```json
{
  "crons": [{
    "path": "/api/vocabulary",
    "schedule": "0 9 * * *"  // 9:00 AM UTC
  }]
}
```

### Change Number of Words

Edit `app/api/vocabulary/route.ts`:
```typescript
const selectedWords = await wordSelector.selectRandomWords(10); // Select 10 words
```

### Modify Prompt Templates

Edit the prompt in `lib/utils/openai-client.ts` to customize the generated content.

## Troubleshooting

### Cron job not running on Vercel Free tier

Vercel Cron requires a Pro plan. Alternatives:
- Use [cron-job.org](https://cron-job.org) or similar service
- Use GitHub Actions to trigger the API endpoint
- Manually trigger from the dashboard

### Environment variables not working

- Ensure all required env vars are set in Vercel dashboard
- Redeploy after adding/updating environment variables
- Check Vercel logs for specific error messages

## Migration from Docker/Python

This project was originally built with Python, Docker, and APScheduler. The migration to Next.js/Vercel provides:
- Simpler deployment (no Docker required)
- Built-in cron scheduling
- Serverless architecture (pay-per-use vs always-on container)
- Web dashboard for manual triggers
- Better developer experience with TypeScript

## License

MIT
