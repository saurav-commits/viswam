
'use client';

import { useMemo, useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, useDoc } from '@/firebase';
import { 
  doc, 
  collection, 
  addDoc 
} from 'firebase/firestore';
import { 
  Clock, 
  CheckCircle2, 
  Loader2,
  X,
  FileText,
  Key,
  GraduationCap,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type ExamPhase = 'test' | 'answer_key' | 'grading' | 'results';

export default function ExamPlayerPage(props: { params: Promise<{ examId: string }> }) {
  const router = useRouter();
  const { examId } = use(props.params);
  const db = useFirestore();
  const { user } = useUser();

  const [phase, setPhase] = useState<ExamPhase>('test');
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [selfReportedMarks, setSelfReportedMarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const examRef = useMemo(() => {
    if (!db || !examId) return null;
    return doc(db, 'exams', examId);
  }, [db, examId]);

  const { data: exam, loading: examLoading } = useDoc(examRef);

  useEffect(() => {
    if (exam && timeLeft === null && phase === 'test') {
      setTimeLeft(exam.durationMinutes * 60);
    }
  }, [exam, timeLeft, phase]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || phase !== 'test') return;
    const interval = setInterval(() => {
      setTimeLeft(prev => (prev !== null ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft, phase]);

  useEffect(() => {
    if (timeLeft === 0 && phase === 'test') {
      setPhase('answer_key');
    }
  }, [timeLeft, phase]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSubmitScore = () => {
    if (!db || !user || !exam) return;
    setIsSubmitting(true);
    
    const marksValue = parseInt(selfReportedMarks) || 0;
    const timestamp = new Date().toISOString();

    const attemptData = {
      userId: user.uid,
      examId: examId,
      score: marksValue,
      totalMarks: exam.totalMarks,
      selfReportedMarks: marksValue,
      status: 'completed',
      completedAt: timestamp,
      startedAt: timestamp
    };

    const performanceData = {
      userId: user.uid,
      testId: examId,
      testName: exam.title,
      score: marksValue,
      totalScore: exam.totalMarks,
      date: timestamp,
      topics: ['Paper-based Exam']
    };

    // Non-blocking write for Exam Attempt
    addDoc(collection(db, 'examAttempts'), attemptData)
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'examAttempts',
          operation: 'create',
          requestResourceData: attemptData
        }));
      });

    // Non-blocking write for Performance Result (to ensure it shows in reports instantly)
    addDoc(collection(db, 'testResults'), performanceData)
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'testResults',
          operation: 'create',
          requestResourceData: performanceData
        }));
      });

    // Instant UI transition
    setPhase('results');
    setIsSubmitting(false);
  };

  if (examLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  if (!exam) return <div className="min-h-screen bg-background flex items-center justify-center">Exam not found.</div>;

  if (phase === 'results') {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 space-y-8 animate-in zoom-in-95 duration-500">
        <Card className="max-w-md w-full bg-card border-none rounded-[3rem] p-12 text-center space-y-8 shadow-2xl">
          <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-foreground">Score Saved!</h2>
            <p className="text-muted-foreground font-medium">Your reported score has been added to your performance profile.</p>
          </div>
          <div className="bg-secondary rounded-[2rem] p-8 flex flex-col items-center justify-center gap-2">
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Your Reported Score</span>
             <h3 className="text-6xl font-black text-foreground">{selfReportedMarks}<span className="text-2xl text-muted-foreground">/{exam.totalMarks}</span></h3>
          </div>
          <Button 
            onClick={() => router.push('/dashboard/report')}
            className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl"
          >
            View Full Performance
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body flex flex-col">
      <header className="sticky top-0 bg-card border-b border-border z-50 p-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
               <X className="w-5 h-5" />
             </Button>
             <div className="hidden md:block">
               <h2 className="font-black text-xl tracking-tight leading-none">{exam.title}</h2>
               <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">
                 {phase === 'test' ? 'Examination Phase' : phase === 'answer_key' ? 'Self Review Phase' : 'Grading Phase'}
               </p>
             </div>
          </div>
          
          {phase === 'test' ? (
            <div className={cn(
              "flex items-center gap-3 px-6 py-2.5 rounded-2xl transition-all",
              timeLeft !== null && timeLeft < 300 ? "bg-destructive/10 text-destructive animate-pulse" : "bg-primary text-white"
            )}>
              <Clock className="w-5 h-5" />
              <span className="font-black text-lg tabular-nums">{timeLeft !== null ? formatTime(timeLeft) : '--:--'}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-xl">
               <CheckCircle2 className="w-4 h-4" />
               <span className="text-xs font-black uppercase tracking-widest">Time Completed</span>
            </div>
          )}

          {phase === 'test' && (
            <Button 
              onClick={() => setPhase('answer_key')}
              className="rounded-full bg-primary hover:bg-primary/90 text-white font-black px-8"
            >
              FINISH TEST
            </Button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-8 space-y-8">
        {phase === 'test' && (
          <div className="h-[calc(100vh-180px)] w-full rounded-[2.5rem] overflow-hidden border-4 border-secondary bg-black shadow-2xl relative">
            <iframe 
              src={exam.pdfData} 
              className="w-full h-full border-none"
              title="Exam Paper"
            />
            <div className="absolute top-6 left-6 pointer-events-none">
               <div className="bg-card/80 backdrop-blur-md px-4 py-2 rounded-xl text-foreground text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                 <FileText className="w-3 h-3" /> Question Paper
               </div>
            </div>
          </div>
        )}

        {phase === 'answer_key' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="bg-card border-none rounded-[3rem] p-6 shadow-xl space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-[1rem] flex items-center justify-center">
                    <Key className="w-6 h-6 text-primary" />
                  </div>
                  <div className="space-y-0.5">
                    <h1 className="text-xl font-black text-foreground">Official Answer Key</h1>
                    <p className="text-muted-foreground text-xs font-medium">Compare your responses with the correct answers.</p>
                  </div>
                </div>
                <Button 
                  onClick={() => setPhase('grading')}
                  className="h-12 px-8 rounded-full bg-primary text-white font-black uppercase tracking-widest group shadow-lg"
                >
                  Enter Marks <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>

              <div className="h-[calc(100vh-250px)] w-full rounded-[2rem] overflow-hidden border-4 border-primary/20 bg-black shadow-inner">
                <iframe 
                  src={exam.answerKeyPdf} 
                  className="w-full h-full border-none"
                  title="Answer Key"
                />
              </div>
            </Card>
          </div>
        )}

        {phase === 'grading' && (
          <div className="max-w-md mx-auto w-full pt-12 animate-in zoom-in-95 duration-500">
            <Card className="bg-card border-none rounded-[3rem] p-12 shadow-2xl text-center space-y-10">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <GraduationCap className="w-10 h-10 text-primary" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-foreground tracking-tight">Report Your Marks</h2>
                <p className="text-muted-foreground font-medium">Enter the total marks you obtained after review.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2 text-left">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-4">Marks Obtained</Label>
                  <div className="relative">
                    <Input 
                      type="number"
                      placeholder="0"
                      value={selfReportedMarks}
                      onChange={(e) => setSelfReportedMarks(e.target.value)}
                      className="h-20 text-4xl font-black text-center bg-secondary border-none rounded-[2rem] focus-visible:ring-primary/20"
                    />
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 text-muted-foreground font-black text-xl">
                      / {exam.totalMarks}
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={handleSubmitScore}
                  disabled={isSubmitting || !selfReportedMarks}
                  className="w-full h-16 rounded-full bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Save & Finalize"}
                </Button>
                
                <button 
                  onClick={() => setPhase('answer_key')}
                  className="text-xs font-black text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors"
                >
                  Back to Answer Key
                </button>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
