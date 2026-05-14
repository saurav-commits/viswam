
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
  ArrowRight,
  ShieldAlert,
  Lock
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

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: exam, loading: examLoading } = useDoc(examRef);
  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    if (exam && timeLeft === null && phase === 'test') {
      setTimeLeft((exam.durationMinutes || 60) * 60);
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
      totalMarks: exam.totalMarks || 100,
      selfReportedMarks: marksValue,
      status: 'completed',
      completedAt: timestamp,
      startedAt: timestamp
    };

    const performanceData = {
      userId: user.uid,
      testId: examId,
      testName: exam.title || 'Untitled Exam',
      score: marksValue,
      totalScore: exam.totalMarks || 100,
      date: timestamp,
      topics: ['Paper-based Exam']
    };

    addDoc(collection(db, 'examAttempts'), attemptData)
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'examAttempts',
          operation: 'create',
          requestResourceData: attemptData
        }));
      });

    addDoc(collection(db, 'testResults'), performanceData)
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'testResults',
          operation: 'create',
          requestResourceData: performanceData
        }));
      });

    setPhase('results');
    setIsSubmitting(false);
  };

  if (examLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  if (!exam) return <div className="min-h-screen bg-background flex items-center justify-center">Exam not found.</div>;

  const displayName = (profile as any)?.displayName || user?.displayName || 'Student';
  const userEmail = user?.email || 'Unauthorized';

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
             <h3 className="text-6xl font-black text-foreground">{selfReportedMarks}<span className="text-2xl text-muted-foreground">/{exam.totalMarks || 100}</span></h3>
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
    <div className="min-h-screen bg-background text-foreground font-body flex flex-col overflow-hidden">
      <header className="sticky top-0 bg-card border-b border-border z-50 p-4 md:px-8 shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
               <X className="w-5 h-5" />
             </Button>
             <div className="hidden md:block">
               <h2 className="font-black text-xl tracking-tight leading-none uppercase italic">{exam.title}</h2>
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
               <span className="text-xs font-black uppercase tracking-widest">Assessment Mode</span>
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

      <main className="flex-1 w-full bg-slate-900 relative overflow-hidden flex flex-col md:flex-row gap-6 p-0 md:p-6">
        {(phase === 'test' || phase === 'answer_key') && (
          <div className="flex-1 relative rounded-none md:rounded-[2.5rem] overflow-hidden border-0 md:border-8 border-secondary/20 bg-slate-800 shadow-2xl flex flex-col">
            
            {/* Secure PDF Hub */}
            <div className="relative flex-1 overflow-hidden select-none">
              <iframe 
                src={`${phase === 'test' ? exam.pdfData : exam.answerKeyPdf}#toolbar=0&navpanes=0&scrollbar=0`} 
                className="w-full h-full border-none pointer-events-auto"
                title="Secure Exam Node"
                onContextMenu={(e) => e.preventDefault()}
              />

              {/* Watermark Protection Layer */}
              <div className="absolute inset-0 z-20 pointer-events-none opacity-[0.03] overflow-hidden select-none flex flex-wrap content-start justify-center gap-x-40 gap-y-40 py-20 rotate-[-20deg] scale-150">
                {Array.from({ length: 30 }).map((_, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <span className="text-4xl font-black uppercase text-white">{displayName}</span>
                    <span className="text-[10px] font-bold text-white/50">{userEmail}</span>
                  </div>
                ))}
              </div>

              {/* Secure Label */}
              <div className="absolute top-6 left-6 pointer-events-none z-30">
                 <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 px-4 py-2 rounded-xl text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                   <Lock className="w-3 h-3 text-primary" /> {phase === 'test' ? 'Question Paper' : 'Official Key'}
                 </div>
              </div>
            </div>

            {/* Footer Alert */}
            <div className="p-4 bg-slate-950/90 flex items-center justify-between shrink-0">
               <div className="flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-primary" />
                  <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Exfiltration Guard Enabled</span>
               </div>
               <span className="text-[8px] font-bold text-white/10 uppercase tracking-[0.3em]">SECURE ASSESMENT PROTOCOL v1.0</span>
            </div>
          </div>
        )}

        {phase === 'answer_key' && (
          <div className="fixed bottom-10 right-10 z-50">
             <Button 
                onClick={() => setPhase('grading')}
                className="h-20 px-10 rounded-[2rem] bg-primary text-white font-black uppercase tracking-widest shadow-[0_30px_60px_-10px_rgba(var(--primary),0.5)] group hover:scale-105 active:scale-95 transition-all"
              >
                Proceed to Grading <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
              </Button>
          </div>
        )}

        {phase === 'grading' && (
          <div className="max-w-md mx-auto w-full pt-12 animate-in zoom-in-95 duration-500">
            <Card className="bg-card border-none rounded-[3rem] p-12 shadow-2xl text-center space-y-10">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <GraduationCap className="w-10 h-10 text-primary" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-foreground tracking-tight italic uppercase">Report Your Marks</h2>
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
                      className="h-20 text-4xl font-black text-center bg-secondary border-none rounded-[2rem] focus-visible:ring-primary/20 shadow-inner"
                    />
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 text-muted-foreground font-black text-xl">
                      / {exam.totalMarks || 100}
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
