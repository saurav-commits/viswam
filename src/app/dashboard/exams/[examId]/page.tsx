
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
    const attemptData = {
      userId: user.uid,
      examId: examId,
      score: marksValue,
      totalMarks: exam.totalMarks,
      selfReportedMarks: marksValue,
      status: 'completed',
      completedAt: new Date().toISOString(),
      startedAt: new Date().toISOString()
    };

    addDoc(collection(db, 'examAttempts'), attemptData)
      .then(() => setPhase('results'))
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'examAttempts',
          operation: 'create',
          requestResourceData: attemptData
        }));
      })
      .finally(() => setIsSubmitting(false));
  };

  if (examLoading) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-blue-600" /></div>;
  }

  if (!exam) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Exam not found.</div>;

  if (phase === 'results') {
    return (
      <div className="min-h-screen bg-[#F0F2F5] flex flex-col items-center justify-center p-6 space-y-8 animate-in zoom-in-95 duration-500">
        <Card className="max-w-md w-full bg-white border-none rounded-[3rem] p-12 text-center space-y-8 shadow-2xl">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-slate-900">Score Saved!</h2>
            <p className="text-slate-500 font-medium">Your reported score has been recorded in your performance profile.</p>
          </div>
          <div className="bg-slate-50 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-2">
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Your Reported Score</span>
             <h3 className="text-6xl font-black text-slate-900">{selfReportedMarks}<span className="text-2xl text-slate-300">/{exam.totalMarks}</span></h3>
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-body flex flex-col">
      <header className="sticky top-0 bg-white border-b border-slate-100 z-50 p-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
               <X className="w-5 h-5" />
             </Button>
             <div className="hidden md:block">
               <h2 className="font-black text-xl tracking-tight leading-none">{exam.title}</h2>
               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                 {phase === 'test' ? 'Examination Phase' : phase === 'answer_key' ? 'Self Review Phase' : 'Grading Phase'}
               </p>
             </div>
          </div>
          
          {phase === 'test' ? (
            <div className={cn(
              "flex items-center gap-3 px-6 py-2.5 rounded-2xl transition-all",
              timeLeft !== null && timeLeft < 300 ? "bg-red-50 text-red-600 animate-pulse" : "bg-slate-900 text-white"
            )}>
              <Clock className="w-5 h-5" />
              <span className="font-black text-lg tabular-nums">{timeLeft !== null ? formatTime(timeLeft) : '--:--'}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl">
               <CheckCircle2 className="w-4 h-4" />
               <span className="text-xs font-black uppercase tracking-widest">Time Completed</span>
            </div>
          )}

          {phase === 'test' && (
            <Button 
              onClick={() => setPhase('answer_key')}
              className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-black px-8"
            >
              FINISH TEST
            </Button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-8 space-y-8">
        {phase === 'test' && (
          <div className="h-[calc(100vh-180px)] w-full rounded-[2.5rem] overflow-hidden border-4 border-slate-200 bg-slate-900 shadow-2xl relative">
            <iframe 
              src={exam.pdfData} 
              className="w-full h-full border-none"
              title="Exam Paper"
            />
            <div className="absolute top-6 left-6 pointer-events-none">
               <div className="bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-xl text-white text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                 <FileText className="w-3 h-3" /> Question Paper
               </div>
            </div>
          </div>
        )}

        {phase === 'answer_key' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="bg-white border-none rounded-[3rem] p-10 md:p-16 shadow-xl space-y-12">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-amber-50 rounded-[1.5rem] flex items-center justify-center">
                  <Key className="w-8 h-8 text-amber-500" />
                </div>
                <div className="space-y-1">
                  <h1 className="text-3xl font-black text-slate-900">Official Answer Key</h1>
                  <p className="text-slate-500 font-medium">Compare your responses with the correct answers below.</p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-[2rem] p-8 md:p-12">
                <div className="prose prose-slate max-w-none whitespace-pre-wrap font-medium text-lg leading-relaxed text-slate-700">
                  {exam.answerKey || "No answer key provided for this exam."}
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center justify-between gap-8 pt-6 border-t border-slate-100">
                <p className="text-slate-500 font-bold max-w-sm">Once you've finished checking your paper, proceed to enter your marks.</p>
                <Button 
                  onClick={() => setPhase('grading')}
                  className="h-16 px-12 rounded-full bg-slate-900 text-white font-black uppercase tracking-widest group shadow-xl"
                >
                  Enter Marks <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </Card>
          </div>
        )}

        {phase === 'grading' && (
          <div className="max-w-md mx-auto w-full pt-12 animate-in zoom-in-95 duration-500">
            <Card className="bg-white border-none rounded-[3rem] p-12 shadow-2xl text-center space-y-10">
              <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto">
                <GraduationCap className="w-10 h-10 text-indigo-600" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Report Your Marks</h2>
                <p className="text-slate-500 font-medium">Enter the total marks you obtained after review.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2 text-left">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-indigo-500 ml-4">Marks Obtained</Label>
                  <div className="relative">
                    <Input 
                      type="number"
                      placeholder="0"
                      value={selfReportedMarks}
                      onChange={(e) => setSelfReportedMarks(e.target.value)}
                      className="h-20 text-4xl font-black text-center bg-slate-50 border-none rounded-[2rem] focus-visible:ring-indigo-200"
                    />
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-black text-xl">
                      / {exam.totalMarks}
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={handleSubmitScore}
                  disabled={isSubmitting || !selfReportedMarks}
                  className="w-full h-16 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest shadow-xl shadow-indigo-100"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Save & Finalize"}
                </Button>
                
                <button 
                  onClick={() => setPhase('answer_key')}
                  className="text-xs font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors"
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
