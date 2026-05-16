'use client';

import { useMemo, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Clock, 
  Target, 
  ChevronRight, 
  Calendar,
  CheckCircle2,
  Database
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/lib/supabase';

export default function ExamsHub() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();

  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExams = async () => {
    setLoading(true);
    const { data } = await supabase.from('exams').select('*').order('created_at', { ascending: false });
    setExams(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchExams();
  }, []);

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
        
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.3em]">
             <Database className="w-3.5 h-3.5" />
             Durable Academic Engine
          </div>
          <h1 className="text-3xl md:text-6xl font-black text-foreground tracking-tighter italic uppercase leading-none">Exams Hub</h1>
          <p className="text-muted-foreground text-lg font-medium max-w-2xl">High-performance assessments served directly from the persistent master node.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="aspect-[4/5] bg-secondary rounded-[2.5rem] p-8 space-y-8 animate-pulse" />
            ))
          ) : exams.length === 0 ? (
            <div className="col-span-full py-40 text-center opacity-30 flex flex-col items-center gap-6">
               <FileText className="w-20 h-20" />
               <p className="text-2xl font-black italic uppercase tracking-tighter">Exam Database Empty</p>
            </div>
          ) : (
            exams.map((exam: any, idx) => {
              const status = attemptMap.get(exam.id) || 'unstarted';
              const isCompleted = status === 'completed';

              return (
                <Card 
                  key={exam.id} 
                  className={cn(
                    "border-none rounded-[2.5rem] overflow-hidden group transition-all duration-500 hover:-translate-y-2 flex flex-col h-full shadow-sm hover:shadow-2xl",
                    idx % 3 === 0 ? "bg-[#C7D2FE]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#8AC7FF]"
                  )}
                >
                  <CardContent className="p-10 flex flex-col h-full space-y-8">
                    <div className="space-y-6 flex-grow">
                      <div className="flex justify-between items-start">
                        <div className="w-14 h-14 bg-white/30 rounded-2xl flex items-center justify-center shrink-0">
                          <FileText className="text-slate-900 w-7 h-7" />
                        </div>
                        {isCompleted && (
                          <div className="bg-green-500/20 text-green-700 px-3 py-1 rounded-full flex items-center gap-1.5 font-bold text-xs uppercase tracking-tighter">
                            <CheckCircle2 className="w-3 h-3" /> Done
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-3xl font-black text-slate-900 leading-tight italic uppercase tracking-tighter line-clamp-2">{exam.title}</h3>
                        <p className="text-slate-800 text-xs font-bold opacity-60 flex items-center gap-2 uppercase tracking-widest">
                          <Calendar className="w-3 h-3" /> Added {new Date(exam.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap gap-3">
                        <div className="bg-white/40 px-4 py-2 rounded-xl flex items-center gap-2">
                           <Clock className="w-3.5 h-3.5 text-slate-700" />
                           <span className="text-[10px] font-black text-slate-900 uppercase">{exam.duration_minutes} M</span>
                        </div>
                        <div className="bg-white/40 px-4 py-2 rounded-xl flex items-center gap-2">
                           <Target className="w-3.5 h-3.5 text-slate-700" />
                           <span className="text-[10px] font-black text-slate-900 uppercase">{exam.total_marks} P</span>
                        </div>
                      </div>
                    </div>

                    <Button 
                      onClick={() => router.push(`/dashboard/exams/${exam.id}`)}
                      className="w-full h-16 rounded-[1.5rem] bg-slate-900 text-white hover:bg-slate-800 font-black uppercase tracking-widest text-[10px] shadow-xl"
                    >
                      {isCompleted ? 'REVIEW RESULT' : status === 'started' ? 'CONTINUE TEST' : 'START EXAM'}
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