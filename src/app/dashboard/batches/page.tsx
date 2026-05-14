"use client";

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, 
  Search, 
  Calendar, 
  Clock, 
  ChevronRight,
  ArrowUpRight,
  GraduationCap,
  LayoutGrid,
  Filter,
  Loader2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function BatchDiscoveryHub() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const [searchQuery, setSearchQuery] = useState('');

  const batchesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'batches'), orderBy('createdAt', 'desc'), limit(50));
  }, [db]);

  const { data: batches, loading } = useCollection(db ? batchesQuery : null);

  const filteredBatches = useMemo(() => {
    if (!batches) return [];
    return batches.filter(b => 
      (b as any).name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b as any).courseTitle.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [batches, searchQuery]);

  return (
    <>
      <TopNav title="Learning Hub" />
      <div className="p-6 md:p-12 space-y-16 max-w-7xl mx-auto w-full pb-32 animate-slide-up">
        
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none italic uppercase">Study Groups</h1>
            <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl opacity-80 leading-relaxed">
              Find and synchronize with your specialized academic module groups.
            </p>
          </div>
          
          <div className="flex items-center gap-4 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-[400px] group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="Search batches..." 
                className="pl-14 h-16 bg-secondary/80 border-none rounded-2xl text-lg font-bold focus:ring-2 focus:ring-primary/20 transition-all tap-highlight-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="ghost" size="icon" className="h-16 w-16 rounded-2xl bg-secondary hover:bg-muted shadow-sm">
               <Filter className="w-5 h-5" />
            </Button>
          </div>
        </section>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
             {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-72 bg-secondary rounded-[3.5rem] animate-pulse" />)}
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-6">
             <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center">
               <Users className="w-12 h-12" />
             </div>
             <div className="space-y-2">
               <p className="text-2xl font-black italic uppercase tracking-tighter">Database: Empty</p>
               <p className="text-sm font-bold uppercase tracking-widest">No batches match your current filters</p>
             </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredBatches.map((batch: any, idx) => (
              <Card 
                key={batch.id} 
                className={cn(
                  "border-none rounded-[3.5rem] overflow-hidden group transition-all duration-700 hover:-translate-y-4 flex flex-col h-full shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] hover:shadow-2xl",
                  idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]"
                )}
              >
                <CardContent className="p-10 flex flex-col h-full space-y-10">
                  <div className="flex justify-between items-start">
                    <div className="w-16 h-16 bg-white/30 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-500">
                      <Users className="w-8 h-8 text-slate-900" />
                    </div>
                    <Badge className="bg-slate-900 text-white font-black px-4 py-1.5 rounded-full uppercase tracking-tighter text-[9px]">
                      {batch.status}
                    </Badge>
                  </div>

                  <div className="space-y-3 flex-grow">
                    <h3 className="text-3xl font-black text-slate-900 leading-tight italic uppercase tracking-tighter line-clamp-2">
                      {batch.name}
                    </h3>
                    <p className="text-slate-900/60 text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                       <GraduationCap className="w-4 h-4" /> {batch.courseTitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-6 pt-8 border-t border-slate-900/10">
                     <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-900/40">
                           <Calendar className="w-3 h-3" />
                           <p className="text-[9px] font-black uppercase tracking-widest">Schedule</p>
                        </div>
                        <p className="text-xs font-black text-slate-900 uppercase">{batch.schedule}</p>
                     </div>
                     <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-900/40">
                           <Clock className="w-3 h-3" />
                           <p className="text-[9px] font-black uppercase tracking-widest">Timing</p>
                        </div>
                        <p className="text-xs font-black text-slate-900 uppercase">{batch.timing}</p>
                     </div>
                  </div>

                  <Button 
                    onClick={() => router.push(`/dashboard/batches/${batch.id}`)}
                    className="w-full h-16 rounded-[1.5rem] bg-slate-900 text-white hover:bg-slate-800 font-black uppercase tracking-widest text-[10px] shadow-xl group/btn transition-all active:scale-95"
                  >
                    GO TO BATCH HUB <ArrowUpRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}