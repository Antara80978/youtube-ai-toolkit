import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

// No 'use server' here!
export const ai = genkit({
  plugins: [googleAI()],
  // Use the new stable model ID for Gemini 2.5
  model: googleAI.model('gemini-2.5-flash'), 
});
