'use server';

import { ai } from '@/ai/genkit';
import { SentimentSchema, type Sentiment } from '@/app/types';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';

const analyzeSentimentFlow = ai.defineFlow(
  {
    name: 'analyzeSentimentFlow',
    inputSchema: z.string(),
    outputSchema: SentimentSchema,
  },
  async (transcript) => {
    const { output } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash'),
      prompt: `Analyze the following transcript for bias and sentiment. 
               Is the speaker objective or pushing an agenda? 
               Transcript: ${transcript}`,
      output: { schema: SentimentSchema },
    });
    
    if (!output) throw new Error("Sentiment analysis failed.");
    return output;
  }
);

export async function analyzeSentiment(transcript: string): Promise<Sentiment> {
    return analyzeSentimentFlow(transcript);
}
