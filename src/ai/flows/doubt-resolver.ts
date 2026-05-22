'use server';
/**
 * @fileOverview Viswam Physics 24/7 AI Expert Assistant.
 * Handles text, image, and PDF-based academic doubt resolution.
 */

import { ai, generateWithFailover } from '@/ai/genkit';
import { z } from 'genkit';

const DoubtResolverInputSchema = z.object({
  query: z.string().describe('The student question.'),
  mediaUri: z.string().optional().describe('Data URI of an image or PDF for visual context.'),
  mediaType: z.string().optional().describe('MIME type of the uploaded media.'),
});

export type DoubtResolverInput = z.infer<typeof DoubtResolverInputSchema>;

export async function resolveDoubt(input: DoubtResolverInput): Promise<string> {
  return doubtResolverFlow(input);
}

const doubtResolverFlow = ai.defineFlow(
  {
    name: 'doubtResolverFlow',
    inputSchema: DoubtResolverInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const result = await generateWithFailover({
      prompt: [
        {
          text: `You are the Viswam Physics 24/7 Expert Tutor. 
          
          TASK: Resolve the student's doubt with 100% scientific accuracy.
          
          STRICT FORMATTING RULES:
          1. DO NOT use markdown characters like stars (*) or hashtags (#).
          2. DO NOT use bold/italic indicators in raw text.
          3. Provide clean, readable text.
          4. If you need to list steps, use numbers (1, 2, 3).
          5. Keep the explanation professional and encouraging.
          
          Student Query: ${input.query}`
        },
        input.mediaUri ? { media: { url: input.mediaUri, contentType: input.mediaType || 'image/jpeg' } } : null
      ].filter(Boolean),
    });

    // Final safety strip for any accidental markdown characters
    return result.text.replace(/[\*\#]/g, '');
  }
);
