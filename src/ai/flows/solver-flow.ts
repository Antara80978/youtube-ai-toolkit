
'use server';
/**
 * @fileOverview A friendly University Professor tutor flow optimized for "Cheat Sheet" style solutions.
 * 
 * - solveQuestion - Calls the flow to generate a structured, academic response.
 */

import { ai } from '@/ai/genkit';
import { SolverInputSchema, type SolverInput } from '@/app/types';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';

const solveQuestionFlow = ai.defineFlow(
  {
    name: 'solveQuestionFlow',
    inputSchema: SolverInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const { text } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash'),
      prompt: `You are a friendly University Professor. Provide a "Cheat Sheet" style solution that is SHORT, SUMMARIZED, and VISUAL.
        
        STRICT STYLE CONSTRAINTS:
        1. TONE: Encouraging and professional. Use markdown for bold headers and simple emojis (🎓, 💡, 🔢, ✅).
        2. TOTAL LENGTH: Under 250 words. Be extremely concise.
        3. EQUATION STYLE: Use LaTeX for math. Use $ for inline and $$ for block math.
           - NO over-engineering: Do NOT use \\text{}. Just use plain text for words.
           - Example: Total Cost: $f(n) = g(n) + h(n)$
        4. 🎓 THE KEY INSIGHT: Provide one single, powerful takeaway sentence.
        5. 🛠 THE LOGIC (Visual First): If relevant, describe a Mermaid.js diagram (graph TD).
        6. 🔢 STEP-BY-STEP MATH: Break down numericals cleanly using markdown lists.
        
        TRANSCRIPT FOR CONTEXT:
        ---
        ${input.transcript}
        ---

        STUDENT'S QUESTION:
        ---
        ${input.userQuestion}
        ---
      `,
    });
    return text;
  }
);

export async function solveQuestion(input: SolverInput): Promise<string> {
    return solveQuestionFlow(input);
}
