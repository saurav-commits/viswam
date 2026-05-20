
'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  X, 
  BrainCircuit, 
  Search, 
  ChevronRight,
  Sparkles,
  Trophy,
  Loader2
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogDescription,
  DialogClose
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { cn } from '@/lib/utils';

export function QuizSelector({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const db = useFirestore();
  const [search, setSearch] = useState('');

  const quizzesQuery = useMemo(() => db ? query(collection(db, 'quizzes'), orderBy('createdAt', 'desc'), limit(20)) : null, [db]);
  const { data: quizzes, loading } = useCollection(quizzesQuery);

  const filteredQuizzes = useMemo(() => {
    if (!quizzes) return [];
    return quizzes.filter((q: any) => 
      q.chapterName?.toLowerCase().includes(search.toLowerCase())
    );
  }, [quizzes, search]);

  const handleSelect = (id: string) => {
    router.push(`/dashboard/quizzes/${id}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-[3rem] p-0 outline-none gap-0 overflow-hidden border-none shadow-2xl">
        <div className="bg-primary p-10 text-white relative">
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
           <div className="space-y-1 relative z-10">
              <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Assessment Hub</DialogTitle>
              <DialogDescription className="text-white/60 text-xs font-bold uppercase tracking-widest">Select a specialized assessment node</DialogDescription>
           </div>
           <DialogClose className="absolute top-6 right-6 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
              <X className="w-5 h-5" />
           </DialogClose>
        </div>

        <div className="p-8 space-y-8">
           <div className="relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="Find topics (e.g. History, Math)..." 
                className="h-16 pl-14 bg-secondary border-none rounded-2xl font-bold text-lg"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
           </div>

           <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
              {loading ? (
                [1, 2, 3].map(i => <div key={i} className="h-20 bg-secondary rounded-2xl animate-pulse" />)
              ) : filteredQuizzes.length === 0 ? (
                <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4">
                   <BrainCircuit className="w-12 h-12" />
                   <p className="text-lg font-black uppercase italic">No modules discovered</p>
                </div>
              ) : (
                filteredQuizzes.map((quiz: any) => (
                  <button
                    key={quiz.id}
                    onClick={() => handleSelect(quiz.id)}
                    className="w-full flex items-center justify-between p-6 rounded-[1.5rem] bg-secondary hover:bg-primary hover:text-white transition-all group group-active:scale-[0.98] text-left"
                  >
                    <div className="flex items-center gap-5">
                       <div className="w-12 h-12 rounded-xl bg-background flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-sm">
                          <Sparkles className="w-5 h-5" />
                       </div>
                       <div>
                          <h4 className="font-black uppercase italic leading-none">{quiz.chapterName}</h4>
                          <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mt-1.5">{quiz.questions?.length || 0} Questions • Academic Level</p>
                       </div>
                    </div>
                    <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0" />
                  </button>
                ))
              )}
           </div>

           <div className="pt-4 border-t border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                 <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Durable Records Encrypted</span>
              </div>
              <p className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">Select node to initiate</p>
           </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
