import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { ai } from '@/ai/genkit';

const MODELS = ['gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];

export async function generateWithFallback<T extends z.ZodTypeAny>(
  prompt: string,
  schema: T
): Promise<z.infer<T>> {
  let lastError: unknown;

  for (const name of MODELS) {
    try {
      const { output } = await ai.generate({
        model: googleAI.model(name),
        prompt,
        output: { schema },
      });
      if (output) return output;
      lastError = new Error(`${name} returned no output`);
    } catch (err: any) {
      console.warn(`${name} failed: ${err.message}`);
      lastError = err;
      const temporary = /503|429|404|fetch failed|Unavailable/i.test(err.message ?? '');
      if (!temporary) throw err;
    }
  }
  throw lastError;
}