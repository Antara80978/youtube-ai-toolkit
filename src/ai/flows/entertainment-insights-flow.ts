'use server';
/**
 * @fileOverview Elite Creative Media Critic flow.
 */

import { ai } from '@/ai/genkit';
import { EntertainmentMaterialSchema, type EntertainmentMaterial } from '@/app/types';
import { googleAI } from '@genkit-ai/google-genai';
import { generateWithFallback } from '../generate-with-fallback';

export async function generateEntertainmentInsights(input: { transcript: string; language: string }): Promise<EntertainmentMaterial> {
  const promptText = `You are an Elite Creative Media Critic and Entertainment Analyzer.
    Analyze this transcript in ${input.language}.

    INSTRUCTIONS:
    1. PROMOTION SPLIT: Distinguish between organic content vs native ads/sponsors.
    2. EMOTION GAUGES: Detect primary moods and calculate intensity out of 100.
    3. AGE CERTIFICATION: Apply evaluation models to tag the transcript (U, U/A 7+, U/A 13+, U/A 16+, A).
    4. EMOJI STORYLINE: Rewrite the plot using expressive emojis.
    5. CARTOON PROMPT: Create a highly detailed scene description for an image generator.

    Transcript: ${input.transcript}`;

  
   return generateWithFallback(promptText, EntertainmentMaterialSchema);
}