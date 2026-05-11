'use server';
/**
 * @fileOverview AI-powered course recommendation service.
 */

import { ai, generateWithFailover } from '@/ai/genkit';
import { z } from 'genkit';

const RecommendInputSchema = z.object({
  userId: z.string(),
  recentHistory: z.array(z.string()).describe('List of recently viewed course titles.'),
  examTarget: z.string().optional(),
});

const RecommendOutputSchema = z.object({
  recommendedIds: z.array(z.string()).describe('IDs of courses to recommend.'),
  rationale: z.string().describe('Brief reason for these recommendations.'),
});

export async function getRecommendations(input: z.infer<typeof RecommendInputSchema>) {
  return recommendFlow(input);
}

const recommendFlow = ai.defineFlow(
  {
    name: 'recommendFlow',
    inputSchema: RecommendInputSchema,
    outputSchema: RecommendOutputSchema,
  },
  async (input) => {
    const result = await generateWithFailover({
      prompt: `You are an academic advisor for Viswam Physics. 
      Based on the student's history: ${input.recentHistory.join(', ')} 
      and exam target: ${input.examTarget || 'Any'}, 
      suggest 3 relevant course directions.`,
      output: { schema: RecommendOutputSchema }
    });
    return result.output!;
  }
);