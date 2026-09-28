import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText, generateText } from 'ai';

// ---------------------------------------------------------------------------
// TEMPORARY: Using Google Gemini (free tier) instead of OpenAI for testing.
// Model: gemini-1.5-flash (free, generous limits)
// To switch back to OpenAI: replace this file with the OpenAI version.
// Get a free API key at: https://aistudio.google.com/apikey
// ---------------------------------------------------------------------------

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY ?? '',
});

export const geminiModel = google('gemini-3.8-flash');

export function buildCopywriterPrompt(product: {
  rawTitle?: string | null;
  rawDescription?: string | null;
  rawPrice?: number | null;
  rawCurrency?: string | null;
  rawRating?: number | null;
  rawReviews?: number | null;
}): string {
  return [
    'You are an elite direct-response copywriter for a premium e-commerce brand.',
    'Your task: transform raw supplier data into premium marketing copy that converts.',
    '',
    '## Product Data',
    `Title: ${product.rawTitle || 'Unknown Product'}`,
    `Description: ${product.rawDescription || 'No description available'}`,
    `Price: ${product.rawCurrency || 'USD'} ${product.rawPrice || 0}`,
    `Rating: ${product.rawRating || 0}/5 from ${product.rawReviews || 0} reviews`,
    '',
    '## Output Format',
    'Respond with ONLY a valid JSON object (no markdown, no code fences):',
    '{',
    '  "headline": "A bold, benefit-driven headline (max 12 words)",',
    '  "description": "2-3 punchy paragraphs of compelling marketing copy",',
    '  "bullets": ["Benefit 1", "Benefit 2", "Benefit 3", "Benefit 4", "Benefit 5"]',
    '}'
  ].join('\n');
}

// Re-export AI SDK streaming helpers for use in routes
export { streamText, generateText };