
"use client";

import { use, useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  X, 
  ChevronLeft, 
  ArrowRight,
  Loader2, 
  CheckCircle2, 
  XCircle,
  Trophy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export default function QuizPlayerPage(props: { params: Promise<{ quizId: string }> }) {
  const router = useRouter();
  const { quizId } = use(props.params);
  const db = useFirestore();
  const { user } = useUser();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const quizRef = useMemo(() => (db && quizId) ? doc(db, 'quizzes', quizId) : null, [db, quizId]);
  const { data: quiz, loading } = useDoc(quizRef);

  if (loading) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-primary w-10 h-10" />
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Establishing Assessment Link</p>
    </div>
  );

  if (!quiz) return <div className="min-h-screen flex items-center justify-center font-bold">Node Offline.</div>;

  const questions = (quiz as any).questions || [];
  const currentQuestion = questions[currentIdx];

  const handleSelect = (opt: string) => {
    if (selectedOption !== null) return;
    setSelectedOption(opt);
    if (opt === currentQuestion.correctAnswer) setScore(prev => prev + 1);
  };

  const handleNext = async () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
    } else {
      await finishQuiz();
    }
  };

  const handleBack = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
      setSelectedOption(null);
    }
  };

  const finishQuiz = async () => {
    if (!db || !user) return;
    setIsSubmitting(true);
    
    try {
      await addDoc(collection(db, 'testResults'), {
        userId: user.uid,
        quizId,
        chapterName: (quiz as any).chapterName,
        score,
        totalQuestions: questions.length,
        timestamp: serverTimestamp(),
        topics: [(quiz as any).chapterName]
      });
      setIsFinished(true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isFinished) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6">
        <Card className="max-w-md w-full rounded-[3rem] p-12 text-center space-y-8 shadow-2xl border-none">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
             <Trophy className="w-12 h-12 text-primary" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black italic uppercase">Assessment Concluded</h2>
            <p className="text-muted-foreground font-medium">Your score has been synchronized with your academy records.</p>
          </div>
          <div className="bg-secondary rounded-[2.5rem] p-8">
             <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Accuracy Score</span>
             <h3 className="text-6xl font-black italic mt-2">{Math.round((score/questions.length)*100)}%</h3>
          </div>
          <Button onClick={() => router.push('/dashboard/report')} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase shadow-xl">VIEW ANALYTICS</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-foreground font-body flex flex-col items-center p-6 md:p-12 relative">
      <div className="w-full max-w-xl space-y-12">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">
            {(quiz as any).chapterName || 'Assessment'}
          </h1>
          <button onClick={() => router.back()} className="w-10 h-10 rounded-full hover:bg-secondary flex items-center justify-center transition-colors">
            <X className="w-6 h-6 text-muted-foreground" />
          </button>
        </div>

        {/* Status */}
        <div className="space-y-4">
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-tight">
            Question <span className="text-foreground">{currentIdx + 1}</span>/{questions.length}
          </p>
          <div className="flex gap-2 w-full">
            {questions.map((_: any, i: number) => (
              <div 
                key={i} 
                className={cn(
                  "h-2 flex-1 rounded-full transition-all duration-500",
                  i <= currentIdx ? "bg-primary" : "bg-primary/10"
                )} 
              />
            ))}
          </div>
        </div>

        {/* Question Area */}
        <div className="space-y-8">
          <h2 className="text-3xl md:text-5xl font-black text-foreground tracking-tight leading-none italic uppercase">
            {currentQuestion.text}
          </h2>
          <p className="text-muted-foreground font-bold text-lg">Choose from the options below.</p>
        </div>

        {/* Options List */}
        <div className="space-y-4">
          {currentQuestion.options?.map((opt: string) => {
            const isSelected = selectedOption === opt;
            const isCorrect = opt === currentQuestion.correctAnswer;
            const showResult = selectedOption !== null;

            // Logic: 
            // If selected: GREEN if right, RED if wrong.
            // If NOT selected: GREEN if it was the correct answer and student picked wrong.
            const shouldBeGreen = showResult && isCorrect;
            const shouldBeRed = showResult && isSelected && !isCorrect;

            return (
              <button
                key={opt}
                disabled={showResult}
                onClick={() => handleSelect(opt)}
                className={cn(
                  "w-full p-5 md:p-6 rounded-2xl border-none text-left transition-all flex items-center gap-5 group relative",
                  !showResult ? "bg-white/50 hover:bg-white shadow-sm active:scale-[0.99]" : 
                  (shouldBeGreen ? "bg-green-500 text-white shadow-xl scale-[1.02]" : 
                  (shouldBeRed ? "bg-red-500 text-white shadow-xl" : "bg-white/30 opacity-40"))
                )}
              >
                <div className={cn(
                  "w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors",
                  !showResult ? "border-muted-foreground/30" : "border-transparent bg-white/20"
                )}>
                  {showResult && (shouldBeGreen ? <CheckCircle2 className="w-4 h-4" /> : (shouldBeRed ? <XCircle className="w-4 h-4" /> : null))}
                </div>
                <span className="font-bold text-lg md:text-xl tracking-tight leading-tight">{opt}</span>
                
                {shouldBeGreen && isSelected && (
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">Correct</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center gap-4 pt-12">
          <button 
            onClick={handleBack}
            disabled={currentIdx === 0}
            className="w-16 h-16 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-xl disabled:opacity-20 transition-all active:scale-90"
          >
            <ChevronLeft className="w-7 h-7" />
          </button>
          
          <button 
            onClick={handleNext}
            disabled={selectedOption === null || isSubmitting}
            className="flex-1 h-16 rounded-full bg-primary text-white flex items-center justify-center gap-3 shadow-[0_20px_50px_-10px_rgba(var(--primary),0.5)] transition-all active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <div className="flex items-center justify-center gap-3 font-black uppercase tracking-widest text-sm">
                <span>{currentIdx === questions.length - 1 ? 'Finish Assessment' : 'Next Question'}</span>
                <ArrowRight className="w-7 h-7 bg-white text-primary rounded-full p-1" />
              </div>
            )}
          </button>
        </div>
      </div>
      
      {/* Decorative Brand Node */}
      <p className="absolute bottom-8 text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-20 hidden md:block">
        Viswam Logic Intel System v1.0
      </p>
    </div>
  );
}
