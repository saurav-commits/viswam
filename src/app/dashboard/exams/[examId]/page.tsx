
'use client';

import { useMemo, useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, useDoc, useCollection } from '@/firebase';
import { 
  doc, 
  query, 
  collection, 
  where, 
  setDoc, 
  addDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { 
  ArrowLeft, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  Loader2,
  AlertCircle,
  X,
  Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export default function ExamPlayerPage(props: { params: Promise<{ examId: string }> }) {
  const router = useRouter();
  const { examId } = use(props.params);
  const db = useFirestore();
  const { user } = useUser();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const examRef = useMemo(() => {
    if (!db || !examId) return null;
    return doc(db, 'exams', examId);
  }, [db, examId]);

  const { data: exam, loading: examLoading } = useDoc(examRef);

  // Initialize timer
  useEffect(() => {
    if (exam && timeLeft === null) {
      setTimeLeft(exam.durationMinutes * 60);
    }
  }, [exam]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || showResults) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => (prev !== null ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft, showResults]);

  // Auto-submit
  useEffect(() => {
    if (timeLeft === 0 && !showResults) {
      handleSubmit();
    }
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSelect = (idx: number, option: string) => {
    setAnswers(prev => ({ ...prev, [idx]: option }));
  };

  const calculateScore = () => {
    if (!exam) return 0;
    let score = 0;
    exam.questions.forEach((q: any, idx: number) => {
      if (answers[idx] === q.correctAnswer) {
        score += 4;
      }
    });
    return score;
  };

  const handleSubmit = async () => {
    if (!db || !user || !exam) return;
    setIsSubmitting(true);
    const finalScore = calculateScore();
    
    const attemptData = {
      userId: user.uid,
      examId: examId,
      score: finalScore,
      totalMarks: exam.totalMarks,
      answers,
      status: 'completed',
      completedAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'examAttempts'), attemptData);
      // Also track in standard testResults for the dashboard rank
      await addDoc(collection(db, 'testResults'), {
        userId: user.uid,
        testId: examId,
        testName: exam.title,
        score: finalScore,
        totalScore: exam.totalMarks,
        date: new Date().toISOString(),
        topics: ['Competitive Mock']
      });
      setShowResults(true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (examLoading) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-blue-600" /></div>;
  }

  if (!exam) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Exam not found.</div>;

  if (showResults) {
    const score = calculateScore();
    return (
      <div className="min-h-screen bg-[#F0F2F5] flex flex-col items-center justify-center p-6 space-y-8 animate-in zoom-in-95 duration-500">
        <Card className="max-w-md w-full bg-white border-none rounded-[3rem] p-12 text-center space-y-8 shadow-2xl">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-slate-900">Exam Complete!</h2>
            <p className="text-slate-500 font-medium">Results are calculated and synced to your mock rank profile.</p>
          </div>
          <div className="bg-slate-50 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-2">
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Total Score</span>
             <h3 className="text-6xl font-black text-slate-900">{score}<span className="text-2xl text-slate-300">/{exam.totalMarks}</span></h3>
          </div>
          <Button 
            onClick={() => router.push('/dashboard/exams')}
            className="w-full h-16 rounded-full bg-slate-900 text-white font-black uppercase tracking-widest shadow-xl"
          >
            Return to Library
          </Button>
        </Card>
      </div>
    );
  }

  const currentQ = exam.questions[currentIdx];
  const progress = ((currentIdx + 1) / exam.questions.length) * 100;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-body flex flex-col">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-slate-100 z-50 p-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
               <X className="w-5 h-5" />
             </Button>
             <h2 className="font-black text-xl tracking-tight hidden md:block">{exam.title}</h2>
          </div>
          
          <div className={cn(
            "flex items-center gap-3 px-6 py-2.5 rounded-2xl transition-all",
            timeLeft !== null && timeLeft < 300 ? "bg-red-50 text-red-600 animate-pulse" : "bg-slate-900 text-white"
          )}>
            <Clock className="w-5 h-5" />
            <span className="font-black text-lg tabular-nums">{timeLeft !== null ? formatTime(timeLeft) : '--:--'}</span>
          </div>

          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting}
            className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-black px-8"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'SUBMIT'}
          </Button>
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Content */}
        <main className="lg:col-span-8 space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <span className="text-xs font-black uppercase tracking-widest text-slate-400">Question {currentIdx + 1} of {exam.questions.length}</span>
              <span className="text-xs font-black text-blue-500">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2 bg-slate-200" />
          </div>

          <Card className="bg-white border-none rounded-[2.5rem] p-8 md:p-12 shadow-sm space-y-12">
            <h1 className="text-2xl md:text-3xl font-bold leading-tight text-slate-800">
              {currentQ.text}
            </h1>

            <div className="space-y-4">
              {currentQ.type === 'mcq' && currentQ.options.map((opt: string, i: number) => {
                const label = String.fromCharCode(65 + i);
                const isSelected = answers[currentIdx] === label;
                return (
                  <button
                    key={i}
                    onClick={() => handleSelect(currentIdx, label)}
                    className={cn(
                      "w-full flex items-center gap-6 p-6 rounded-3xl border-2 transition-all text-left group",
                      isSelected 
                        ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200" 
                        : "bg-white border-slate-50 hover:border-slate-200 text-slate-600"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center font-black transition-colors shrink-0",
                      isSelected ? "bg-white/20" : "bg-slate-50 text-slate-400 group-hover:bg-slate-100"
                    )}>
                      {label}
                    </div>
                    <span className="text-lg font-medium">{opt}</span>
                  </button>
                );
              })}
            </div>
          </Card>

          <div className="flex justify-between items-center gap-4">
            <Button 
              variant="outline" 
              className="h-16 px-10 rounded-full border-2 border-slate-200 font-black text-slate-600"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(prev => prev - 1)}
            >
              <ChevronLeft className="w-5 h-5 mr-2" /> PREVIOUS
            </Button>
            {currentIdx < exam.questions.length - 1 ? (
              <Button 
                className="h-16 px-12 rounded-full bg-slate-900 text-white font-black"
                onClick={() => setCurrentIdx(prev => prev + 1)}
              >
                NEXT <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            ) : (
              <Button 
                className="h-16 px-12 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-black"
                onClick={handleSubmit}
              >
                FINISH TEST
              </Button>
            )}
          </div>
        </main>

        {/* Side Panel */}
        <aside className="lg:col-span-4 space-y-6">
          <Card className="bg-white border-none rounded-[2.5rem] p-8 shadow-sm space-y-8">
            <div className="space-y-1">
              <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Question Palette</h3>
              <p className="text-[10px] text-slate-400 font-bold">Quickly navigate between questions.</p>
            </div>
            
            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-3">
              {exam.questions.map((_: any, idx: number) => {
                const isAnswered = answers[idx] !== undefined;
                const isCurrent = currentIdx === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentIdx(idx)}
                    className={cn(
                      "aspect-square rounded-2xl flex items-center justify-center font-black text-sm transition-all",
                      isCurrent ? "bg-blue-600 text-white shadow-lg ring-4 ring-blue-100" :
                      isAnswered ? "bg-green-100 text-green-700" : "bg-slate-50 text-slate-300 hover:bg-slate-100"
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-50 space-y-3">
               <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-600" />
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active</span>
               </div>
               <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Answered</span>
               </div>
               <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-slate-200" />
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Remaining</span>
               </div>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
