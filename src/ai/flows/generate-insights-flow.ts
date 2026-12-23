import { ai } from '@/ai/genkit';
import { z } from 'zod';

// 1. Define the strict JSON schema using Zod
export const studyMaterialSchema = z.object({
  truth_index: z.number().describe("Percentage of pure educational content vs promotional filler (0-100)"),
  executive_summary: z.string().describe("Dense, textbook-style explanation of the underlying theory."),
  key_concepts: z.array(z.string()).describe("List of core mathematical formulas, variables, or rules explained."),
  flashcards: z.array(
    z.object({
      term: z.string(),
      definition: z.string(),
    })
  ),
  quiz: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()),
      correct_answer: z.string(),
    })
  ),
});

// 2. Define the Flow
export const generateInsightsFlow = ai.defineFlow(
  {
    name: 'generateInsights',
    inputSchema: z.string(), // The raw transcript you pass from the frontend
    outputSchema: studyMaterialSchema,
  },
  async (transcript) => {
    // 3. Command the AI with the Curriculum Designer Persona
    const { output } = await ai.generate({
      prompt: `
        You are an elite University Curriculum Designer. Your task is to extract the pure, raw educational knowledge from this video transcript and convert it into a structured learning module.

        CRITICAL INSTRUCTIONS:
        - DO NOT summarize the video chronologically. 
        - DO NOT mention the speaker, the channel, or what "the video discusses."
        - COMPLETELY IGNORE all sponsor reads, platform names, teacher greetings, and chat banter.
        - EXTRACT only the academic definitions, formulas, frameworks, and core concepts taught.
        
        Transcript to analyze:
        ${transcript}
      `,
      output: { schema: studyMaterialSchema },
    });

    if (!output) {
      throw new Error("Failed to generate structured insights.");
    }

    return output;
  }
);