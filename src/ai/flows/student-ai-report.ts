
'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating an AI-powered performance report for students.
 */

import { ai, generateWithFailover } from '@/ai/genkit';
import { z } from 'genkit';

const StudentAIReportInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  testResults: z
    .array(
      z.object({
        testName: z.string().describe('The name of the test.'),
        score: z.number().describe('The score obtained by the student in this test.'),
        totalScore: z.number().describe('The maximum possible score for this test.'),
        topicsCovered: z.array(z.string()).describe('List of physics topics covered in this test.'),
      })
    )
    .describe('A list of the student\'s test results.'),
  sessionAttendance: z
    .array(
      z.object({
        sessionName: z.string().describe('The name of the session.'),
        attended: z.boolean().describe('True if the student attended the session, false otherwise.'),
        durationMinutes: z.number().describe('The duration of the session in minutes.'),
      })
    )
    .describe('A list of the student\'s session attendance records.'),
});
export type StudentAIReportInput = z.infer<typeof StudentAIReportInputSchema>;

const StudentAIReportOutputSchema = z.object({
  overallSummary: z.string().describe('A concise overall summary of the student\'s academic performance.'),
  strengths: z.array(z.string()).describe('Key academic strengths.'),
  weaknesses: z.array(z.string()).describe('Key academic weaknesses.'),
  personalizedRecommendations: z.array(z.string()).describe('Actionable study recommendations.'),
});
export type StudentAIReportOutput = z.infer<typeof StudentAIReportOutputSchema>;

export async function studentAIReport(input: StudentAIReportInput): Promise<StudentAIReportOutput> {
  return studentAIReportFlow(input);
}

const studentAIReportFlow = ai.defineFlow(
  {
    name: 'studentAIReportFlow',
    inputSchema: StudentAIReportInputSchema,
    outputSchema: StudentAIReportOutputSchema,
  },
  async (input) => {
    const result = await generateWithFailover({
      prompt: `Analyze the student's performance and generate a report.
Student: ${input.studentName}
Results: ${JSON.stringify(input.testResults)}`,
      output: { schema: StudentAIReportOutputSchema }
    });
    return result.output!;
  }
);
