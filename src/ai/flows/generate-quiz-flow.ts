'use server';

import { ai } from '@/ai/genkit';
import { QuizSchema } from '@/app/types';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';

const generateQuizFlow = ai.defineFlow(
  {
    name: 'generateQuizFlow',
    inputSchema: z.string(), // Input is the transcript
    outputSchema: QuizSchema,
  },
  async (transcript) => {
    const { output } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash'),
      prompt: `Generate a 5-question multiple choice quiz with 4 options for each question based on this transcript: ${transcript}. The answer should be the 0-based index of the correct option.`,
      output: { schema: QuizSchema },
    });
    
    if (!output) throw new Error("Quiz generation failed.");
    
    // Ensure we always return 5 questions, pad if necessary.
    // This is a safeguard against the model returning fewer than requested.
    while (output.length < 5) {
      output.push({
        question: "Could not generate a question.",
        options: ["N/A", "N/A", "N/A", "N/A"],
        answer: 0,
      });
    }

    return output.slice(0, 5);
  }
);

export async function generateQuiz(transcript: string): Promise<z.infer<typeof QuizSchema>> {
    return generateQuizFlow(transcript);
}
