'use client';

import { useMemo, useState } from 'react';
import { TopNav } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Target, 
  CheckCircle2, 
  AlertTriangle, 
  History, 
  Activity,
  TrendingUp,
  BrainCircuit,
  Lightbulb
} from 'lucide-react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { cn } from '@/lib/utils';

interface ReportOutput {
  overallSummary: string;
  strengths: string[];
  weaknesses: string[];
  personalizedRecommendations: string[];
}

export default function PerformanceReportPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [report, setReport] = useState<ReportOutput | null>(null);

  const resultsQuery = useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'testResults'), where('userId', '==', user.uid), orderBy('date', 'desc'));
  }, [db, user?.uid]);

  const { data: testResults, loading: resultsLoading } = useCollection(db ? resultsQuery : null);

  const generateReport = () => {
    if (!testResults || testResults.length === 0) return;

    // RULE-BASED ANALYSIS ENGINE
    // Group performance by topics
    const topicStats: Record<string, { total: number, score: number, count: number }> = {};
    
    testResults.forEach((r: any) => {
      const topics = r.topics || ['General Physics'];
      topics.forEach((t: string) => {
        if (!topicStats[t]) topicStats[t] = { total: 0, score: 0, count: 0 };
        topicStats[t].score += r.score;
        topicStats[t].total += r.totalScore;
        topicStats[t].count += 1;
      });
    });

    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const recommendations: string[] = [];

    Object.entries(topicStats).forEach(([topic, stats]) => {
      const percentage = (stats.score / stats.total) * 100;
      if (percentage >= 80) {
        strengths.push(`Mastery in ${topic} (${Math.round(percentage)}% accuracy)`);
      } else if (percentage < 60) {
        weaknesses.push(`Improvement needed in ${topic} (Currently ${Math.round(percentage)}%)`);
        recommendations.push(`Revise foundational concepts of ${topic} and take more specialized practice tests.`);
      }
    });

    // Default fallbacks if data is low
    if (strengths.length === 0) strengths.push("Building consistent test habits");
    if (weaknesses.length === 0 && testResults.length < 3) weaknesses.push("Need more data for accurate weak point detection");
    if (recommendations.length === 0) recommendations.push("Take a mock test every 3 days to maintain ranking.");

    const avgTotal = testResults.reduce((acc: number, r: any) => acc + (r.score / r.totalScore), 0) / testResults.length;
    
    setReport({
      overallSummary: `You have completed ${testResults.length} assessments with an average score of ${Math.round(avgTotal * 100)}%. Your current trajectory shows steady progress.`,
      strengths,
      weaknesses,
      personalizedRecommendations: recommendations.slice(0, 3)
    });
  };

  return (
    <>
      <TopNav title="Performance Analytics" />
      <div className="p-6 max-w-4xl mx-auto w-full space-y-8 pb-32">
        {!report ? (
          <Card className="bg-white border-none rounded-[2.5rem] text-center py-20 px-8 shadow-sm">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Activity className="w-10 h-10 text-blue-600" />
            </div>
            <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Smart Report</h3>
            <p className="text-slate-500 mb-10 max-w-xs mx-auto font-medium">
              {testResults && testResults.length > 0 
                ? `Analyze your ${testResults.length} test records using our rule-based logic engine.`
                : "Complete assessments to unlock your performance breakdown."}
            </p>
            <Button 
              size="lg" 
              className="h-16 px-12 rounded-full bg-slate-900 text-white font-black uppercase tracking-widest shadow-xl"
              onClick={generateReport}
              disabled={resultsLoading || !testResults || testResults.length === 0}
            >
              <TrendingUp className="w-5 h-5 mr-3" />
              Generate Report
            </Button>
          </Card>
        ) : (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Overall Header */}
            <Card className="bg-[#2D1B69] border-none rounded-[2.5rem] p-8 md:p-12 text-white shadow-xl">
              <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
                <div className="w-20 h-20 bg-white/10 rounded-[2rem] flex items-center justify-center shrink-0">
                  <BrainCircuit className="w-10 h-10 text-white" />
                </div>
                <div className="space-y-3">
                   <h2 className="text-4xl font-black tracking-tighter">Performance Summary</h2>
                   <p className="text-white/80 text-lg font-medium leading-relaxed italic">
                     "{report.overallSummary}"
                   </p>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-white border-none rounded-[2rem] p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                  <h3 className="text-xl font-black text-slate-900">Key Strengths</h3>
                </div>
                <ul className="space-y-4">
                  {report.strengths.map((s, idx) => (
                    <li key={idx} className="flex gap-3 text-slate-600 font-bold text-sm bg-slate-50 p-4 rounded-2xl">
                      <span className="text-green-500">•</span> {s}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="bg-white border-none rounded-[2rem] p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <AlertTriangle className="w-6 h-6 text-amber-500" />
                  <h3 className="text-xl font-black text-slate-900">Growth Areas</h3>
                </div>
                <ul className="space-y-4">
                  {report.weaknesses.map((w, idx) => (
                    <li key={idx} className="flex gap-3 text-slate-600 font-bold text-sm bg-slate-50 p-4 rounded-2xl">
                      <span className="text-amber-500">•</span> {w}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <Card className="bg-white border-none rounded-[2.5rem] shadow-sm overflow-hidden">
              <div className="bg-slate-50 py-8 px-10 flex items-center gap-4">
                <Lightbulb className="w-8 h-8 text-blue-600" />
                <h3 className="text-2xl font-black text-slate-900">Recommended Strategy</h3>
              </div>
              <CardContent className="p-10 space-y-4">
                {report.personalizedRecommendations.map((rec, idx) => (
                  <div key={idx} className="flex items-center gap-6 p-6 rounded-3xl bg-blue-50/50 border border-blue-100 group transition-all">
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-black shrink-0">
                      {idx + 1}
                    </div>
                    <p className="text-slate-700 font-bold leading-relaxed">{rec}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="flex justify-center pt-8">
              <Button variant="ghost" className="font-black text-slate-400 hover:text-slate-900" onClick={() => setReport(null)}>
                <History className="w-5 h-5 mr-2" />
                RESET ANALYSIS
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
