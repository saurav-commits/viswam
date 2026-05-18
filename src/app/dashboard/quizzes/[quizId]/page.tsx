"use client";

import { use, useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  ChevronRight, 
  Trophy,
  BrainCircuit,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

export default function QuizPlayerPage(props: { params: Promise<{ quizId: string }> }) {
  const router = useRouter();
  const { quizId } = use(props.params);
  const db = useFirestore();
  const { user } = useUser();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const quizRef = useMemo(() => (db && quizId) ? doc(db, 'quizzes', quizId) : null, [db, quizId]);
  const { data: quiz, loading } = useDoc(quizRef);

  if (loading) return <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4"><Loader2 className="animate-spin text-primary" /><p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Calibrating Assessment</p></div>;
  if (!quiz) return <div className="min-h-screen flex items-center justify-center">Quiz not found.</div>;

  const questions = (quiz as any).questions || [];
  const currentQuestion = questions[currentIdx];

  const handleSelect = (opt: string) => {
    if (selectedOption !== null) return; // Disable changing
    setSelectedOption(opt);
    setShowExplanation(true);
    
    if (opt === currentQuestion.correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = async () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      await finishQuiz();
    }
  };

  const finishQuiz = async () => {
    if (!db || !user) return;
    setIsSubmitting(true);
    
    const resultData = {
      userId: user.uid,
      quizId,
      chapterName: (quiz as any).chapterName,
      score,
      totalQuestions: questions.length,
      timestamp: serverTimestamp(),
      topics: [(quiz as any).chapterName]
    };

    try {
      await addDoc(collection(db, 'testResults'), resultData);
      setIsFinished(true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isFinished) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6 animate-in zoom-in-95 duration-500">
        <Card className="max-w-md w-full rounded-[3rem] p-12 text-center space-y-8 shadow-2xl">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
             <Trophy className="w-12 h-12 text-primary" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black italic uppercase">Evaluation Complete</h2>
            <p className="text-muted-foreground font-medium">Your score has been synchronized with your analytics report.</p>
          </div>
          <div className="bg-secondary rounded-[2.5rem] p-8">
             <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Final Accuracy</span>
             <h3 className="text-6xl font-black italic mt-2">{Math.round((score/questions.length)*100)}%</h3>
          </div>
          <Button onClick={() => router.push('/dashboard/report')} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase shadow-xl">VIEW ANALYTICS</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32">
      <header className="h-20 border-b border-border bg-card/80 backdrop-blur-xl flex items-center justify-between px-6 md:px-12 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-11 w-11"><ArrowLeft className="w-5 h-5" /></Button>
          <div className="hidden sm:block">
            <h2 className="font-black text-lg uppercase italic">{(quiz as any).chapterName} Quiz</h2>
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Question {currentIdx + 1} of {questions.length}</p>
          </div>
        </div>
        <div className="w-48">
           <Progress value={((currentIdx + 1) / questions.length) * 100} className="h-2 bg-secondary" />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-12 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <section className="space-y-6">
           <div className="flex items-center gap-3 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <BrainCircuit className="w-4 h-4" /> Challenge Mode
           </div>
           <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight italic uppercase">
             {currentQuestion.text}
           </h1>
        </section>

        <div className="grid grid-cols-1 gap-4">
           {currentQuestion.options?.map((opt: string) => {
             const isSelected = selectedOption === opt;
             const isCorrect = opt === currentQuestion.correctAnswer;
             const showResult = selectedOption !== null;

             return (
               <button
                 key={opt}
                 disabled={showResult}
                 onClick={() => handleSelect(opt)}
                 className={cn(
                   "w-full p-6 md:p-8 rounded-[2rem] border-2 text-left transition-all duration-300 relative overflow-hidden group",
                   !showResult ? "bg-card border-border hover:border-primary hover:bg-secondary/50 active:scale-[0.98]" : 
                   (isCorrect ? "bg-green-500/10 border-green-500 ring-4 ring-green-500/20" : 
                   (isSelected ? "bg-red-500/10 border-red-500" : "bg-secondary/30 border-border opacity-50"))
                 )}
               >
                 <div className="flex items-center gap-6 relative z-10">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shrink-0 transition-colors",
                      !showResult ? "bg-secondary text-muted-foreground group-hover:bg-primary group-hover:text-white" :
                      (isCorrect ? "bg-green-500 text-white" : (isSelected ? "bg-red-500 text-white" : "bg-secondary text-muted-foreground"))
                    )}>
                      {showResult ? (isCorrect ? <CheckCircle2 className="w-6 h-6" /> : (isSelected ? <XCircle className="w-6 h-6" /> : '•')) : '•'}
                    </div>
                    <span className="font-bold text-lg md:text-xl leading-tight">{opt}</span>
                 </div>
               </button>
             );
           })}
        </div>

        {showExplanation && (
          <Card className="bg-primary/5 border border-primary/10 p-8 rounded-[2.5rem] space-y-4 animate-in slide-in-from-top-4 duration-500">
             <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] tracking-widest">
                <Info className="w-4 h-4" /> Expert Insight
             </div>
             <p className="text-muted-foreground font-medium leading-relaxed italic">
               "{currentQuestion.explanation}"
             </p>
             <Button onClick={handleNext} disabled={isSubmitting} className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20">
               {isSubmitting ? <Loader2 className="animate-spin" /> : (currentIdx === questions.length - 1 ? 'FINISH ASSESSMENT' : 'NEXT CHALLENGE')}
               <ChevronRight className="ml-2 w-4 h-4" />
             </Button>
          </Card>
        )}
      </main>
    </div>
  );
}
