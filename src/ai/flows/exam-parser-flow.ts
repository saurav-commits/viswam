
'use server';
/**
 * @fileOverview A high-fidelity Genkit flow that strictly extracts structured assessment nodes 
 * from physics documents (PDFs) or text content. Optimized for Class 9-12 and Competitive Exams.
 */

import { ai, generateWithFailover } from '@/ai/genkit';
import { z } from 'genkit';

const QuestionSchema = z.object({
  text: z.string().describe('The physics question text.'),
  type: z.enum(['mcq', 'true_false', 'short_answer']).describe('The type of question.'),
  options: z.array(z.string()).optional().describe('List of 4 options for MCQs.'),
  correctAnswer: z.string().describe('The correct answer (option text or brief value).'),
  explanation: z.string().optional().describe('Step-by-step physics explanation.'),
  marks: z.number().default(1).describe('Weightage for this question.'),
});

const ExamParserInputSchema = z.object({
  chapterName: z.string().describe('The title of the assessment module.'),
  content: z.string().optional().describe('Text content to analyze.'),
  pdfUri: z.string().optional().describe("A document data URI. Format: 'data:application/pdf;base64,<encoded_data>'."),
});

const ExamParserOutputSchema = z.object({
  chapterName: z.string().describe('Confirmed module name.'),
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
          text: `You are the Viswam Physics Intel Forge Engine. 
          
          TASK: Extract high-quality physics quiz questions from the provided document.
          
          RULES:
          1. ACADEMIC RIGOR: Ensure technical accuracy for Class 11-12 and NEET/JEE levels.
          2. MCQ STRUCTURE: Provide exactly 4 options for MCQs.
          3. DESIGNATION: Use "${input.chapterName}" as the primary context.
          4. RETURN ONLY JSON: Follow the output schema strictly.
          
          Source Node Content: ${input.content || 'Analyze the attached PDF document node.'}`
        },
        input.pdfUri ? { media: { url: input.pdfUri, contentType: 'application/pdf' } } : null
      ].filter(Boolean),
      output: { schema: ExamParserOutputSchema }
    });
    
    return result.output!;
  }
);
