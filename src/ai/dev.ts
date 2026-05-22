import { config } from 'dotenv';
config();

import '@/ai/flows/student-ai-report.ts';
import '@/ai/flows/exam-parser-flow.ts';
import '@/ai/flows/quiz-generator.ts';
import '@/ai/flows/doubt-resolver.ts';
