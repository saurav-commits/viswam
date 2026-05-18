'use server';
/**
 * @fileOverview AI-powered physics quiz generator.
 */

import { ai, generateWithFailover } from '@/ai/genkit';
import { z } from 'genkit';

const QuestionSchema = z.object({
  id: z.string(),
  text: z.string().describe('The question text.'),
  type: z.enum(['mcq', 'fill_blank']).describe('The type of question.'),
  options: z.array(z.string()).optional().describe('4 options for MCQ, or suggested answers for Fill blank.'),
  correctAnswer: z.string().describe('The correct text or index.'),
  explanation: z.string().describe('A brief explanation of why this answer is correct.'),
});

const QuizOutputSchema = z.object({
  chapterName: z.string(),
  questions: z.array(QuestionSchema),
});

export type QuizOutput = z.infer<typeof QuizOutputSchema>;

export async function generateQuiz(chapterName: string): Promise<QuizOutput> {
  return quizGeneratorFlow(chapterName);
}

const quizGeneratorFlow = ai.defineFlow(
  {
    name: 'quizGeneratorFlow',
    inputSchema: z.string(),
    outputSchema: QuizOutputSchema,
  },
  async (chapterName) => {
    const result = await generateWithFailover({
      prompt: `You are a physics professor. Generate a specialized quiz for the chapter: ${chapterName}.
      
      Requirements:
      1. Exactly 5 questions.
      2. Mix of MCQs and Fill-in-the-blanks.
      3. For MCQs, provide exactly 4 options.
      4. Ensure technical accuracy for competitive exams (NEET/JEE).
      
      Format the output strictly according to the schema.`,
      output: { schema: QuizOutputSchema }
    });
    return result.output!;
  }
);
