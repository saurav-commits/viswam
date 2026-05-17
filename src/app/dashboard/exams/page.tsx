'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Clock, 
  Target, 
  ChevronRight, 
  Calendar,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ExamsHub() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();

  const examsQuery = useMemo(() => db ? query(collection(db, 'exams'), orderBy('createdAt', 'desc')) : null, [db]);
  const { data: exams, loading } = useCollection(examsQuery);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <>
      <TopNav title="Smart Exams" />
      <div className="p-4 md:p-8 space-y-12 max-w-7xl mx-auto w-full pb-32">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-black uppercase italic">Exams Hub</h1>
          <p className="text-muted-foreground text-lg">High-performance assessments served from Firestore.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {exams?.map((exam: any, idx) => (
            <Card key={exam.id} className={cn("border-none rounded-[2.5rem] overflow-hidden flex flex-col h-full", idx % 3 === 0 ? "bg-[#C7D2FE]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#8AC7FF]")}>
              <CardContent className="p-10 flex flex-col h-full space-y-8">
                <div className="space-y-6 flex-grow">
                  <div className="w-14 h-14 bg-white/30 rounded-2xl flex items-center justify-center">
                    <FileText className="text-slate-900 w-7 h-7" />
                  </div>
                  <h3 className="text-3xl font-black text-slate-900 italic tracking-tighter line-clamp-2">{exam.title}</h3>
                  <div className="flex gap-3">
                    <div className="bg-white/40 px-3 py-1 rounded-lg text-[10px] font-black uppercase">{exam.durationMinutes} M</div>
                    <div className="bg-white/40 px-3 py-1 rounded-lg text-[10px] font-black uppercase">{exam.totalMarks} P</div>
                  </div>
                </div>
                <Button onClick={() => router.push(`/dashboard/exams/${exam.id}`)} className="w-full h-16 rounded-[1.5rem] bg-slate-900 text-white font-black uppercase text-[10px]">
                  START EXAM <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
