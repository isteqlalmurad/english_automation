'use client';

import { useState } from 'react';

interface VocabularyResult {
  success: boolean;
  words?: string[];
  whatsapp_message?: string;
  telegram_sent?: boolean;
  timestamp?: string;
  error?: string;
}

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VocabularyResult | null>(null);

  const triggerVocabulary = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/vocabulary', {
        method: 'POST',
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result?.whatsapp_message) {
      navigator.clipboard.writeText(result.whatsapp_message);
      alert('WhatsApp message copied to clipboard!');
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            English Vocabulary Automation
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Daily vocabulary learning powered by AI
          </p>

          <button
            onClick={triggerVocabulary}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 px-8 rounded-lg shadow-md transition-all duration-200 transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed"
          >
            {loading ? 'Generating...' : 'Generate Daily Vocabulary'}
          </button>

          <div className="mt-6 text-sm text-gray-500 dark:text-gray-400">
            <p>Scheduled to run daily at 11:00 AM London time</p>
            <p className="mt-1">Click the button above to manually trigger the workflow</p>
          </div>
        </div>

        {result && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
            {result.success ? (
              <>
                <h2 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-4">
                  Success!
                </h2>

                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Selected Words:
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.words?.map((word, index) => (
                      <span
                        key={index}
                        className="bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 px-4 py-2 rounded-full font-medium"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>

                {result.whatsapp_message && (
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        WhatsApp Message:
                      </h3>
                      <button
                        onClick={copyToClipboard}
                        className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium py-2 px-4 rounded transition-colors"
                      >
                        Copy to Clipboard
                      </button>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                      <pre className="whitespace-pre-wrap font-sans text-gray-800 dark:text-gray-200">
                        {result.whatsapp_message}
                      </pre>
                    </div>
                  </div>
                )}

                {result.timestamp && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                    Generated at: {new Date(result.timestamp).toLocaleString()}
                  </p>
                )}

                <div className="mt-4 space-y-2">
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      ✅ ElevenLabs agent has been updated with the new teaching prompt
                    </p>
                  </div>
                  {result.telegram_sent && (
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <p className="text-sm text-green-800 dark:text-green-200">
                        ✅ Message sent to Telegram successfully
                      </p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-4">
                  Error
                </h2>
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-red-800 dark:text-red-200">{result.error}</p>
                </div>
              </>
            )}
          </div>
        )}

        <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
            How it works:
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-700 dark:text-gray-300">
            <li>Selects 5 random words from the 3000 most common English words</li>
            <li>Uses OpenAI GPT-4 to generate teaching materials and Farsi translations</li>
            <li>Updates your ElevenLabs conversational agent with new teaching prompts</li>
            <li>Sends vocabulary message directly to your Telegram chat</li>
            <li>Tracks sent words to avoid repetition (auto-resets after 3000 words)</li>
          </ol>
        </div>
      </div>
    </main>
  );
}
