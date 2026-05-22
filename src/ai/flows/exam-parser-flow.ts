'use server';
/**
 * @fileOverview A high-fidelity Genkit flow that strictly extracts structured assessment nodes 
 * from documents (PDFs) or text content. Designed for the "Intel Table" system.
 */

import { ai, generateWithFailover } from '@/ai/genkit';
import { z } from 'genkit';

const QuestionSchema = z.object({
  text: z.string().describe('The question text as found in the source.'),
  type: z.enum(['mcq', 'true_false', 'short_answer']).describe('The type of question.'),
  options: z.array(z.string()).optional().describe('List of options for MCQs (extracted strictly from source).'),
  correctAnswer: z.string().describe('The correct answer as specified in the source.'),
  explanation: z.string().optional().describe('Brief explanation if available in the source.'),
});

const ExamParserInputSchema = z.object({
  chapterName: z.string().describe('The designation for this assessment hub.'),
  content: z.string().optional().describe('Text content to analyze.'),
  pdfUri: z.string().optional().describe("A photo/PDF of a document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."),
});

const ExamParserOutputSchema = z.object({
  chapterName: z.string().describe('The confirmed title for the assessment.'),
  questions: z.array(QuestionSchema).describe('Extracted structured questions from the source.'),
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
          text: `You are an elite academic "Intel Extraction" engine. 
          
          TASK: Strictly analyze the provided document/text and extract structured test questions.
          
          RULES:
          1. DATA FIDELITY: You must ONLY use information provided in the source. Do not hallucinate or use external knowledge.
          2. MCQ STRUCTURE: Ensure all options provided in the document are captured correctly.
          3. DESIGNATION: Use the provided name: "${input.chapterName}".
          4. COMPLETENESS: Capture all detectable questions from the source.
          
          Source Content: ${input.content || 'See attached document node.'}`
        },
        input.pdfUri ? { media: { url: input.pdfUri, contentType: 'application/pdf' } } : null
      ].filter(Boolean),
      output: { schema: ExamParserOutputSchema }
    });
    
    return result.output!;
  }
);
