'use server';

import { generateNoteGPTInsights } from '@/ai/flows/notegpt-insights-flow';
import { generateEntertainmentInsights } from '@/ai/flows/entertainment-insights-flow';
import { generateSceneImage } from '@/ai/flows/generate-scene-image-flow';
import { generateQuiz } from '@/ai/flows/generate-quiz-flow';
import { solveQuestion } from '@/ai/flows/solver-flow';
import type {
  InsightFormValues,
  InsightResult,
  EntertainmentResult,
  InsightErrorResult,
  Quiz,
  SolverInput,
  SolverResult,
} from './types';

// Logs how long each AI call takes, and the real error if it fails
async function timed<T>(label: string, task: () => Promise<T>): Promise<T> {
  const start = Date.now();
  try {
    return await task();
  } catch (error) {
    console.error(`${label} failed:`, error);
    throw error;
  } finally {
    console.log(`${label} took ${((Date.now() - start) / 1000).toFixed(1)}s`);
  }
}

export async function handleGenerate(input: InsightFormValues): Promise<InsightResult | InsightErrorResult> {
  try {
    const { transcript, language, mode } = input;
    const insights = await timed('notes', () =>
      generateNoteGPTInsights({ transcript, language, mode })
    );
    return { ...insights, transcript };
  } catch {
    return { error: 'The AI service could not finish. Please try again.' };
  }
}

export async function handleGenerateEntertainment(input: {
  transcript: string;
  language: string;
}): Promise<EntertainmentResult | InsightErrorResult> {
  try {
    const data = await timed('entertainment', () => generateEntertainmentInsights(input));
    return { ...data, transcript: input.transcript };
  } catch {
    return { error: 'Entertainment analysis failed. Please try again.' };
  }
}

export async function handleGenerateSceneImage(prompt: string): Promise<{ url: string } | { error: string }> {
  try {
    const url = await timed('image', () => generateSceneImage(prompt));
    return { url };
  } catch {
    return { error: 'Image generation is unavailable right now.' };
  }
}

export async function handleGenerateQuiz(transcript: string): Promise<{ quiz: Quiz } | { error: string }> {
  try {
    const quiz = await timed('quiz', () => generateQuiz(transcript));
    return { quiz };
  } catch {
    return { error: 'Could not create the quiz. Please try again.' };
  }
}

export async function handleSolveQuestion(input: SolverInput): Promise<SolverResult> {
  try {
    const answer = await timed('solver', () => solveQuestion(input));
    return { answer };
  } catch {
    return { answer: null, error: 'The tutor could not answer. Please try again.' };
  }
}