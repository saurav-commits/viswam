
'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, where, limit } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Clock, 
  Target, 
  ChevronRight, 
  Loader2,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function ExamsHub() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();

  const examsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'exams'), orderBy('createdAt', 'desc'), limit(50));
  }, [db]);

  const { data: exams, loading } = useCollection(db ? examsQuery : null);

  const attemptsQuery = useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'examAttempts'), where('userId', '==', user.uid));
  }, [db, user?.uid]);

  const { data: attempts } = useCollection(db ? attemptsQuery : null);

  const attemptMap = useMemo(() => {
    if (!attempts) return new Map();
    const map = new Map();
    attempts.forEach(a => map.set(a.examId, a.status));
    return map;
  }, [attempts]);

  return (
    <>
      <TopNav title="Smart Exams" />
      <div className="p-4 md:p-8 space-y-12 max-w-7xl mx-auto w-full pb-32 animate-in fade-in duration-700">
        
        <div className="space-y-2">
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight italic uppercase">Exams & Mock Tests</h1>
          <p className="text-muted-foreground text-lg font-medium">Real-time adaptive testing to boost your competitive rank.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="aspect-[4/5] bg-white/5 rounded-[2.5rem] p-8 space-y-8 animate-pulse">
                <div className="flex justify-between">
                  <Skeleton className="w-14 h-14 rounded-2xl" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
                <div className="flex gap-4">
                  <Skeleton className="h-8 w-20 rounded-xl" />
                  <Skeleton className="h-8 w-20 rounded-xl" />
                </div>
                <Skeleton className="h-16 w-full rounded-2xl mt-auto" />
              </div>
            ))
          ) : (
            exams?.map((exam: any, idx) => {
              const status = attemptMap.get(exam.id) || 'unstarted';
              const isCompleted = status === 'completed';

              return (
                <Card 
                  key={exam.id} 
                  className={cn(
                    "border-none rounded-[2.5rem] overflow-hidden group transition-all duration-500 hover:-translate-y-2 flex flex-col h-full",
                    idx % 3 === 0 ? "bg-[#C7D2FE]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#8AC7FF]"
                  )}
                >
                  <CardContent className="p-8 flex flex-col h-full space-y-8">
                    <div className="space-y-4 flex-grow">
                      <div className="flex justify-between items-start">
                        <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
                          <FileText className="text-slate-900 w-7 h-7" />
                        </div>
                        {isCompleted && (
                          <div className="bg-green-500/20 text-green-700 px-3 py-1 rounded-full flex items-center gap-1.5 font-bold text-xs uppercase tracking-tighter">
                            <CheckCircle2 className="w-3 h-3" /> Done
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-black text-slate-900 leading-none truncate">{exam.title}</h3>
                        <p className="text-slate-800 text-sm font-bold opacity-60 flex items-center gap-2">
                          <Calendar className="w-4 h-4" /> Added {new Date(exam.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap gap-4 pt-4">
                        <div className="bg-white/30 px-4 py-2 rounded-xl flex items-center gap-2">
                           <Clock className="w-4 h-4 text-slate-700" />
                           <span className="text-xs font-black text-slate-900">{exam.durationMinutes} Min</span>
                        </div>
                        <div className="bg-white/30 px-4 py-2 rounded-xl flex items-center gap-2">
                           <Target className="w-4 h-4 text-slate-700" />
                           <span className="text-xs font-black text-slate-900">{exam.totalMarks} Marks</span>
                        </div>
                      </div>
                    </div>

                    <Button 
                      onClick={() => router.push(`/dashboard/exams/${exam.id}`)}
                      className="w-full h-16 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 font-black uppercase tracking-widest text-sm"
                    >
                      {isCompleted ? 'Review Result' : status === 'started' ? 'Continue Test' : 'Start Exam'}
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
