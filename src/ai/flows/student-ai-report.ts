'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating an AI-powered performance report for students.
 *
 * - studentAIReport - A function that generates a student's personalized AI report.
 * - StudentAIReportInput - The input type for the studentAIReport function.
 * - StudentAIReportOutput - The return type for the studentAIReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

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
  overallSummary: z.string().describe('A concise overall summary of the student\'s academic performance, including notable achievements and areas needing attention.'),
  strengths: z.array(z.string()).describe('Key academic strengths identified from the student\'s performance data, such as strong topics or consistent attendance.'),
  weaknesses: z.array(z.string()).describe('Key academic weaknesses identified from the student\'s performance data, such as recurring low scores in specific topics or low attendance.'),
  personalizedRecommendations: z.array(z.string()).describe('Specific, actionable study recommendations tailored to the student\'s performance, suggesting resources, study techniques, or areas to focus on.'),
});
export type StudentAIReportOutput = z.infer<typeof StudentAIReportOutputSchema>;

export async function studentAIReport(input: StudentAIReportInput): Promise<StudentAIReportOutput> {
  return studentAIReportFlow(input);
}

const studentAIReportPrompt = ai.definePrompt({
  name: 'studentAIReportPrompt',
  input: {schema: StudentAIReportInputSchema},
  output: {schema: StudentAIReportOutputSchema},
  prompt: `You are an AI academic advisor for a physics educational platform named Viswam Physics. Your goal is to provide a comprehensive, personalized performance report for a student based on their test results and session attendance.

Analyze the provided data to identify academic strengths and weaknesses, and then offer actionable, personalized study recommendations.

Student Name: {{{studentName}}}

--- Start of Data ---

Test Results:
{{#each testResults}}
- Test: {{testName}}, Score: {{score}}/{{totalScore}}
  Topics Covered: {{#each topicsCovered}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/each}}

Session Attendance:
{{#each sessionAttendance}}
- Session: {{sessionName}}, Attended: {{attended}}, Duration: {{durationMinutes}} minutes
{{/each}}

--- End of Data ---

Based on the data above, generate a performance report in JSON format, strictly adhering to the output schema provided. Focus on providing specific and helpful insights.`,
});

const studentAIReportFlow = ai.defineFlow(
  {
    name: 'studentAIReportFlow',
    inputSchema: StudentAIReportInputSchema,
    outputSchema: StudentAIReportOutputSchema,
  },
  async input => {
    const {output} = await studentAIReportPrompt(input);
    return output!;
  }
);
