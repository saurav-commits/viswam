
"use client";

import { useState } from 'react';
import { TopNav } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { studentAIReport, StudentAIReportOutput } from '@/ai/flows/student-ai-report';
import { Sparkles, Brain, CheckCircle2, Target, AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AIReportPage() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<StudentAIReportOutput | null>(null);

  const generateReport = async () => {
    setLoading(true);
    try {
      // Mock data for the current user
      const input = {
        studentName: 'Rahul Kumar',
        testResults: [
          { testName: 'Optics Quiz 1', score: 18, totalScore: 20, topicsCovered: ['Reflection', 'Lenses'] },
          { testName: 'Mechanics Mid-Term', score: 45, totalScore: 100, topicsCovered: ['Newton Laws', 'Friction'] },
          { testName: 'Heat & Thermodynamics', score: 32, totalScore: 50, topicsCovered: ['Entropy', 'Carnot Engine'] }
        ],
        sessionAttendance: [
          { sessionName: 'Session 1: Ray Optics', attended: true, durationMinutes: 60 },
          { sessionName: 'Session 2: Fluid Mechanics', attended: false, durationMinutes: 60 },
          { sessionName: 'Session 3: Wave Theory', attended: true, durationMinutes: 90 }
        ]
      };
      
      const result = await studentAIReport(input);
      setReport(result);
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <TopNav title="AI Performance Report" />
      <div className="p-6 max-w-4xl mx-auto w-full space-y-8">
        {!report ? (
          <Card className="frosted-glass border-primary/20 text-center py-12 px-6">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-2xl font-headline font-bold mb-3">Personalized Performance Analysis</h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Our AI analyzes your test results and session participation to give you deep insights into your learning journey.
            </p>
            <Button 
              size="lg" 
              className="h-14 px-10 rounded-2xl bg-primary text-white font-bold"
              onClick={generateReport}
              disabled={loading}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Sparkles className="w-5 h-5 mr-2" />}
              {loading ? 'Analyzing Data...' : 'Generate My AI Report'}
            </Button>
          </Card>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Card className="frosted-glass border-primary/20">
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                  <Brain className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl">Overall Performance Summary</CardTitle>
                  <CardDescription>Based on your recent activity</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg leading-relaxed text-foreground/90 italic">
                  "{report.overallSummary}"
                </p>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-accent/5 border-accent/20">
                <CardHeader className="pb-3 flex flex-row items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-accent" />
                  <CardTitle className="text-lg">Key Strengths</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {report.strengths.map((s, idx) => (
                      <li key={idx} className="flex gap-2 text-sm">
                        <span className="text-accent">•</span> {s}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-tertiary/5 border-tertiary/20">
                <CardHeader className="pb-3 flex flex-row items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-tertiary" />
                  <CardTitle className="text-lg">Areas for Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {report.weaknesses.map((w, idx) => (
                      <li key={idx} className="flex gap-2 text-sm">
                        <span className="text-tertiary">•</span> {w}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card className="border-primary/20 shadow-xl shadow-primary/5">
              <CardHeader className="bg-primary/5 pb-6">
                <div className="flex items-center gap-3">
                  <Target className="w-6 h-6 text-primary" />
                  <CardTitle className="text-xl">Actionable Recommendations</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {report.personalizedRecommendations.map((rec, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
                        {idx + 1}
                      </div>
                      <p className="text-sm pt-1.5">{rec}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center pt-4">
              <Button variant="outline" className="rounded-xl" onClick={() => setReport(null)}>
                Generate New Report
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
