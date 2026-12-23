import { z } from 'zod';

export const SUPPORTED_LANGUAGES = ['English', 'Marathi', 'Hindi', 'French', 'Hinglish', 'Marathi-English'] as const;
export const LanguageSchema = z.enum(SUPPORTED_LANGUAGES);
export type Language = z.infer<typeof LanguageSchema>;

// Schema for form validation
export const InsightFormSchema = z.object({
  transcript: z.string().min(10, { message: 'Please paste a transcript.' }),
  language: LanguageSchema,
  mode: z.enum(['Entertainment', 'Study']).default('Study'),
});

export type InsightFormValues = z.infer<typeof InsightFormSchema>;

// Concept Schema
const ConceptSchema = z.object({
  concept_name: z.string().describe('The name of the educational concept.'),
  what_it_is: z.string().describe('A clear, high-level definition.'),
  why_it_matters: z.string().describe('The significance of this concept in the field.'),
  step_by_step_guide: z.array(z.string()).describe('Sequential interactive steps or operational mechanics.'),
  visual_diagram: z.string().describe("Valid Mermaid.js flowchart syntax code starting with 'graph TD' for this concept."),
  example: z.string().describe('A practical example derived from the transcript.'),
});

// Flashcard Schema
const FlashcardItemSchema = z.object({
  term: z.string(),
  definition: z.string(),
});

// Quiz Item Schema
const QuizItemSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).length(4),
  correct_answer: z.number().min(0).max(3).describe('0-based index of the correct option.'),
});

const ResearchResourceSchema = z.object({
  resource_name: z.string().describe('Name of the recommended educational platform or topic source.'),
  url: z.string().describe('Direct reference web link for self-guided exploration.'),
});

// Strict Study Material Schema
export const StudyMaterialSchema = z.object({
  truth_index: z.number().min(0).max(100).describe('0-100 score of objectivity vs promotion.'),
  executive_summary: z.string().describe('A high-level synthesis of the teaching.'),
  important_concepts: z.array(ConceptSchema).describe('The core conceptual breakdown.'),
  important_points: z.array(z.string()).describe('Key takeaways and facts.'),
  common_misconceptions: z.string().describe('Incorrect assumptions addressed or clarified.'),
  related_concepts: z.string().describe('Topics for further study.'),
  flashcards: z.array(FlashcardItemSchema).describe('Key terms for memorization.'),
  quiz: z.array(QuizItemSchema).describe('Knowledge mastery assessment.'),
  extended_research: z.array(ResearchResourceSchema).describe('Recommended external study and free research references.'),
});

export type StudyMaterial = z.infer<typeof StudyMaterialSchema>;

// Entertainment Schema Definition
export const EntertainmentMaterialSchema = z.object({
  promotion_analysis: z.object({
    promotional_percentage: z.number().min(0).max(100),
    entertainment_percentage: z.number().min(0).max(100),
    sponsorship_details: z.string(),
  }),
  emotion_meter: z.object({
    dominant_moods: z.array(z.object({
      emotion: z.string(),
      intensity: z.number().min(0).max(100),
    })),
    vibe_summary: z.string(),
  }),
  age_advisory: z.object({
    rating: z.enum(["U", "U/A 7+", "U/A 13+", "U/A 16+", "A (18+)"]),
    safe_for_kids: z.boolean(),
    content_warnings: z.array(z.string()),
    advisory_reason: z.string(),
  }),
  emoji_storyline: z.string().describe('Expressive timeline or storyline narrative filled with cute emojis.'),
  recommended_watches: z.array(z.object({
    title: z.string(),
    reason: z.string(),
    search_query: z.string(),
  })),
  creative_feature: z.object({
    detected_category: z.enum(["drama_comedy_episode", "music_song", "cooking_recipe", "creator_explainer", "general"]),
    cartoon_scene_prompt: z.string().describe('Vivid generation prompt describing 3-4 caricature cartoon characters in a matching set pieces scene.'),
    recipe_card: z.object({
      dish_name: z.string().optional(),
      prep_time: z.string().optional(),
      cook_time: z.string().optional(),
      ingredients: z.array(z.string()).optional(),
      steps: z.array(z.string()).optional(),
    }).optional(),
    song_card: z.object({
      notable_lyrics_or_hooks: z.string().optional(),
      musical_tempo_and_genre: z.string().optional(),
      lyrical_theme: z.string().optional(),
    }).optional(),
    creator_card: z.object({
      central_thought_cloud: z.string().optional(),
      avatar_mood_description: z.string().optional(),
    }).optional(),
  }),
});

export type EntertainmentMaterial = z.infer<typeof EntertainmentMaterialSchema>;

// Unified interface
export interface InsightResult extends StudyMaterial {
  transcript: string;
  error?: undefined;
}

export interface EntertainmentResult extends EntertainmentMaterial {
  transcript: string;
  error?: undefined;
}

export interface InsightErrorResult {
  error: string;
}

// Solver types
export const SolverInputSchema = z.object({
    transcript: z.string(),
    userQuestion: z.string(),
});

export type SolverInput = z.infer<typeof SolverInputSchema>;

export interface SolverResult {
    answer: string | null;
    error?: string;
}

export const QuizSchema = z.array(z.object({
  question: z.string(),
  options: z.array(z.string()).length(4),
  answer: z.number().min(0).max(3),
}));

export type Quiz = z.infer<typeof QuizSchema>;
