
"use client";

import { useMemo, useState } from 'react';
import { TopNav } from '@/components/Navigation';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  ChevronRight, 
  Search, 
  Clock,
  Target,
  Trophy,
  Loader2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export default function TestsLibrary() {
  const db = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');

  const testsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'tests'), orderBy('date', 'desc'));
  }, [db]);

  const { data: tests, loading } = useCollection(db ? testsQuery : null);

  const filteredTests = useMemo(() => {
    if (!tests) return [];
    return tests.filter(t => 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.topics?.some((topic: string) => topic.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [tests, searchQuery]);

  return (
    <>
      <TopNav title="Tests Library" />
      <div className="p-4 md:p-8 space-y-12 max-w-7xl mx-auto w-full pb-32 animate-in fade-in duration-700">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-headline font-bold text-white tracking-tight">Assessments</h1>
            <p className="text-muted-foreground text-base md:text-lg font-medium">Test your knowledge with mock exams uploaded by Viswam Physics Faculty.</p>
          </div>
          <div className="relative w-full lg:w-[400px] group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search exams or topics..." 
              className="pl-14 h-16 bg-white/5 border-white/10 rounded-2xl text-lg focus:ring-primary/20 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <section className="space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-primary/80">Tests Uploaded by Admin</h2>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-48 bg-white/5 rounded-[2.5rem] animate-pulse" />
              ))}
            </div>
          ) : filteredTests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center">
                <FileText className="w-12 h-12 text-muted-foreground" />
              </div>
              <p className="text-xl font-bold text-white">No tests found matching your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTests.map((test, idx) => (
                <Card 
                  key={test.id} 
                  className={cn(
                    "border-none rounded-[2.5rem] overflow-hidden group transition-all duration-500 hover:-translate-y-2",
                    idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]"
                  )}
                >
                  <CardContent className="p-8 space-y-6">
                    <div className="flex items-start justify-between">
                      <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shadow-inner">
                        <FileText className="w-7 h-7 text-slate-900" />
                      </div>
                      <div className="bg-slate-900/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-900">
                        Admin Uploaded
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-slate-900 leading-tight">{test.title}</h3>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {test.topics?.slice(0, 3).map((topic: string, i: number) => (
                          <span key={i} className="text-[10px] font-bold text-slate-800 bg-white/40 px-2 py-0.5 rounded-md uppercase">
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-900/10">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-slate-800/60" />
                        <div className="flex flex-col">
                          <span className="text-[9px] font-black uppercase text-slate-800/40 tracking-widest">Max Score</span>
                          <span className="text-sm font-bold text-slate-900">{test.totalScore} PTS</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-800/60" />
                        <div className="flex flex-col">
                          <span className="text-[9px] font-black uppercase text-slate-800/40 tracking-widest">Posted</span>
                          <span className="text-sm font-bold text-slate-900">{new Date(test.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <Button className="w-full h-14 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 transition-all font-bold shadow-lg shadow-black/10">
                      Start Test
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
