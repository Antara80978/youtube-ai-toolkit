'use server';

import { ai } from '@/ai/genkit';
import { MindMapSchema, type MindMap } from '@/app/types';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';

const generateMindMapFlow = ai.defineFlow(
  {
    name: 'generateMindMapFlow',
    inputSchema: z.string(), // Input is the transcript
    outputSchema: MindMapSchema,
  },
  async (transcript) => {
    const { output } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash'),
      prompt: `Analyze the following transcript and generate a structured mind map and three relevant external learning links.
      
      The mind map should have a central root topic (the video's main subject) and several hierarchical branches representing the key concepts and sub-topics discussed.
      
      The external links should be from reputable educational sources like Wikipedia, Khan Academy, or university websites, and must be directly related to the main subject of the video.
      
      Transcript: ${transcript}`,
      output: { schema: MindMapSchema },
    });
    
    if (!output) throw new Error("Mind map generation failed.");

    return output;
  }
);

export async function generateMindMap(transcript: string): Promise<MindMap> {
    return generateMindMapFlow(transcript);
}
