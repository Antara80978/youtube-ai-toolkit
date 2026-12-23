'use server';
/**
 * @fileOverview Elite University AI Teacher flow with resilient retry and fallback.
 */

import { ai } from '@/ai/genkit';
import { StudyMaterialSchema, type StudyMaterial, type Language } from '@/app/types';
import { googleAI } from '@genkit-ai/google-genai';

async function generateWithFallback(prompt: string, schema: typeof StudyMaterialSchema): Promise<StudyMaterial> {
  const primaryModel = googleAI.model('gemini-2.5-flash');
  const fallbackModel = googleAI.model('gemini-3.1-pro-preview');

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const result = await ai.generate({
        model: primaryModel,
        prompt,
        output: { schema },
      });
      if (result.output) return result.output as StudyMaterial;
    } catch (error) {
      if (attempt === 2) break;
      await new Promise(resolve => setTimeout(resolve, 500 * 2 ** attempt));
    }
  }

  const result = await ai.generate({
    model: fallbackModel,
    prompt,
    output: { schema: StudyMaterialSchema },
  });
  if (!result.output) throw new Error('The AI did not return valid study material.');
  return result.output as StudyMaterial;
}

/**
 * Generates elite study materials with a concept-focused teaching approach.
 * - Retries gemini-2.5-flash up to 3 times with exponential backoff.
 * - Falls back to gemini-3.1-pro-preview if flash remains unavailable.
 */
export async function generateNoteGPTInsights(input: { transcript: string; language: Language; mode: string }): Promise<StudyMaterial> {
  const promptText = `You are an Elite University AI Teacher. 
    Your goal is to transform this transcript into a high-definition conceptual study guide in ${input.language}.

    CRITICAL TEACHING INSTRUCTIONS:
    1. PERSONA: You are a distinguished professor who delivers highly engaging, short, student-friendly explanations. Avoid dense academic paragraphs or massive walls of text.
    2. STRUCTURE: DO NOT summarize the video chronologically. Do not mention the speaker, the channel, or what "the video discusses."
    3. CORE LOGIC: TEACH the concepts. For every important topic detected in the transcript, extract it into the important_concepts array.
    4. BREAKDOWN: For each concept, clearly explain:
       - What it is (Definition)
       - Why it matters (Significance)
       - step_by_step_guide (An array of descriptive, short operational strings guiding the student sequentially through the concept mechanism)
       - visual_diagram (Provide ONLY valid Mermaid.js flowchart syntax code starting with 'graph TD'.
         STRICT RULES:
         - Start with 'graph TD' followed by a NEWLINE.
         - The AI MUST use square brackets and double quotes for all node text (e.g., A["Text"]).
         - STRICTLY FORBID the use of single quotes directly attached to node IDs (e.g., do NOT use A'Text' or B'Concept').
         - Ensure every connection is on a new line or separated by a semicolon.)
       - Example (Practical use case from the transcript)
    5. FILTER: IGNORE all sponsor reads, platform names, calls to action (like, subscribe), and chat banter.
    6. ACCURACY: Do NOT invent concepts not supported by the transcript. Solve math examples step-by-step.
    7. TRUTH INDEX: Analyze objective/educational content vs promotional/agenda content. Be critical of biases.
    8. EXTENDED RESEARCH: Provide a list of relevant free study resource links (Khan Academy, Wikipedia, etc.) in the extended_research array.

    Transcript: ${input.transcript}`;

  const primaryModel = googleAI.model('gemini-2.5-flash');
  const fallbackModel = googleAI.model('gemini-3.1-pro-preview');
  
  return generateWithFallback(promptText, StudyMaterialSchema);}