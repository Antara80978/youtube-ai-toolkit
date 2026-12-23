'use server';
/**
 * @fileOverview Multimodal Image Generation Agent using Imagen 4.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ImageGenInputSchema = z.object({
  prompt: z.string().describe('Vivid cartoon prompt description.'),
});

export async function generateSceneImage(prompt: string): Promise<string> {
  const response = await ai.generate({
    model: 'googleai/imagen-4.0-fast-generate-001',
    prompt: `Caricature cartoon concept scene, rich background detail, high vibrant colors: ${prompt}`,
  });

  if (!response.media || !response.media.url) {
    throw new Error('Imagen 4 could not materialize graphic pixels.');
  }

  return response.media.url;
}
