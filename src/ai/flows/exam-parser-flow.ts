
'use server';
/**
 * @fileOverview A Genkit flow that parses exam questions from uploaded images or text.
 *
 * - parseExamContent - Extracts structured questions, options, and answers from study material.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const QuestionSchema = z.object({
  text: z.string().describe('The question text.'),
  type: z.enum(['mcq', 'true_false', 'short_answer']).describe('The type of question.'),
  options: z.array(z.string()).optional().describe('List of options for MCQs.'),
  correctAnswer: z.string().describe('The correct answer or indicator (e.g., A, B, or text).'),
  explanation: z.string().optional().describe('Brief explanation of why this answer is correct.'),
});

const ExamParserInputSchema = z.object({
  content: z.string().optional().describe('Text content to parse.'),
  imageUri: z.string().optional().describe('Image data URI containing question paper or notes.'),
});

const ExamParserOutputSchema = z.object({
  title: z.string().describe('Suggested title for the exam.'),
  questions: z.array(QuestionSchema).describe('Extracted structured questions.'),
});

export type ExamParserOutput = z.infer<typeof ExamParserOutputSchema>;

export async function parseExamContent(input: z.infer<typeof ExamParserInputSchema>): Promise<ExamParserOutput> {
  return examParserFlow(input);
}

const parserPrompt = ai.definePrompt({
  name: 'examParserPrompt',
  input: { schema: ExamParserInputSchema },
  output: { schema: ExamParserOutputSchema },
  prompt: `You are an expert academic assistant for a physics platform. 
Your task is to analyze the provided study material and extract structured test questions.

If an image is provided, perform OCR to read all text accurately. 
Identify questions, possible multiple-choice options, and determine the correct answers based on physics principles.

Rules:
1. For MCQs, ensure there are exactly 4 logical options if possible.
2. If the source only has 2 options, treat it as True/False.
3. Clean up any OCR noise or formatting errors.
4. Generate a suitable academic title for this set of questions.

Content: {{{content}}}
{{#if imageUri}}
Photo: {{media url=imageUri}}
{{/if}}`,
});

const examParserFlow = ai.defineFlow(
  {
    name: 'examParserFlow',
    inputSchema: ExamParserInputSchema,
    outputSchema: ExamParserOutputSchema,
  },
  async (input) => {
    const { output } = await parserPrompt(input);
    return output!;
  }
);
