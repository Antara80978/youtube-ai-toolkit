'use server';
/**
 * @fileOverview A resilient chat flow with automatic model fallback and retry logic.
 * 
 * - chatWithFallback - A function that handles text generation with 503 error mitigation.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const ChatInputSchema = z.string().describe('The user prompt or query.');
const ChatOutputSchema = z.string().describe('The generated response text.');

export type ChatInput = z.infer<typeof ChatInputSchema>;
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

/**
 * Executes a text generation request with built-in retries and model fallback.
 * Attempts gemini-2.5-flash first (with 2 retries), then falls back to gemini-3.1-pro-preview.
 */
const chatFallbackFlow = ai.defineFlow(
  {
    name: 'chatFallbackFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async (input) => {
    const primaryModel = googleAI.model('gemini-2.5-flash');
    const fallbackModel = googleAI.model('gemini-3.1:300-pro-preview');
    
    const maxRetries = 2;
    let attempt = 0;

    // Primary Attempt Loop
    while (attempt <= maxRetries) {
      try {
        const { text } = await ai.generate({
          model: primaryModel,
          prompt: input,
        });
        return text;
      } catch (error: any) {
        attempt++;
        // If we've exhausted retries for the primary model, break to fallback
        if (attempt > maxRetries) {
          console.warn(`Primary model failed after ${maxRetries} retries. Falling back to Gemini 2.5 Pro.`);
          break;
        }
        // Small delay before retry could be added here if desired
        console.log(`Primary model attempt ${attempt} failed. Retrying...`);
      }
    }

    // Fallback Attempt
    try {
      const { text } = await ai.generate({
        model: fallbackModel,
        prompt: input,
      });
      return text;
    } catch (fallbackError: any) {
      console.error('Fallback model also failed:', fallbackError);
      throw new Error('All AI models are currently experiencing high demand. Please try again later.');
    }
  }
);

export async function chatWithFallback(input: ChatInput): Promise<ChatOutput> {
  return chatFallbackFlow(input);
}
