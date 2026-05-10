
'use server';
/**
 * @fileOverview A Genkit flow that parses exam questions from PDFs or text content.
 */

import { ai, generateWithFailover } from '@/ai/genkit';
import { z } from 'genkit';

const QuestionSchema = z.object({
  text: z.string().describe('The question text.'),
  type: z.enum(['mcq', 'true_false', 'short_answer']).describe('The type of question.'),
  options: z.array(z.string()).optional().describe('List of options for MCQs (exactly 4).'),
  correctAnswer: z.string().describe('The correct answer (A, B, C, D for MCQs).'),
  explanation: z.string().optional().describe('Brief explanation.'),
});

const ExamParserInputSchema = z.object({
  content: z.string().optional().describe('Text content to parse.'),
  pdfUri: z.string().optional().describe('PDF data URI of the old exam paper.'),
});

const ExamParserOutputSchema = z.object({
  title: z.string().describe('Suggested title for the exam.'),
  questions: z.array(QuestionSchema).describe('Extracted structured questions.'),
});

export type ExamParserOutput = z.infer<typeof ExamParserOutputSchema>;

export async function parseExamContent(input: z.infer<typeof ExamParserInputSchema>): Promise<ExamParserOutput> {
  return examParserFlow(input);
}

const examParserFlow = ai.defineFlow(
  {
    name: 'examParserFlow',
    inputSchema: ExamParserInputSchema,
    outputSchema: ExamParserOutputSchema,
  },
  async (input) => {
    const result = await generateWithFailover({
      prompt: [
        {
          text: `You are an expert academic assistant. Your task is to analyze the provided study material and extract structured test questions.
          
          If a PDF is provided, process all pages.
          
          Rules:
          1. For MCQs, ensure there are exactly 4 logical options.
          2. If only 2 options exist, treat it as True/False.
          3. Generate a clear academic title based on the content.
          4. Ensure the output strictly matches the schema.
          
          Content to analyze: ${input.content || ''}`
        },
        input.pdfUri ? { media: { url: input.pdfUri, contentType: 'application/pdf' } } : null
      ].filter(Boolean),
      output: { schema: ExamParserOutputSchema }
    });
    
    return result.output!;
  }
);
