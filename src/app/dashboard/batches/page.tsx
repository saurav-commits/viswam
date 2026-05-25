"use client";

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit, where, getDocs, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, 
  Search, 
  Calendar, 
  Clock, 
  ArrowUpRight,
  GraduationCap,
  Filter,
  Plus,
  X,
  Info,
  Check,
  Loader2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export default function BatchDiscoveryHub() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [batchCode, setBatchCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);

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

  const handleJoinBatch = async () => {
    if (!batchCode.trim() || !db || !user) return;
    
    setIsJoining(true);
    try {
      // 1. Check for batch existence by unique code
      const q = query(collection(db, 'batches'), where('code', '==', batchCode.trim().toUpperCase()));
      const snap = await getDocs(q);
      
      if (snap.empty) {
        toast({ variant: "destructive", title: "Invalid Code", description: "This batch node does not exist." });
        return;
      }

      const batchDoc = snap.docs[0];
      const batchId = batchDoc.id;

      // 2. Synchronize user profile with batch node
      await updateDoc(doc(db, 'users', user.uid), {
        enrolledBatches: arrayUnion(batchId)
      });

      // 3. Increment batch occupant logic
      await updateDoc(doc(db, 'batches', batchId), {
        studentCount: (batchDoc.data().studentCount || 0) + 1
      });

      toast({ title: "Sync Successful", description: `You have joined ${batchDoc.data().name}.` });
      setIsJoinOpen(false);
      setBatchCode('');
      router.push(`/dashboard/batches/${batchId}`);
    } catch (e: any) {
      toast({ variant: "destructive", title: "Sync Failed", description: e.message });
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <>
      <TopNav title="Learning Hub" />
      <div className="p-6 md:p-12 space-y-16 max-w-7xl mx-auto w-full pb-32 animate-slide-up">
        
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none italic uppercase">Study Groups</h1>
            <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl opacity-80 leading-relaxed">
              Find and synchronize with your specialized academic module groups using system batch codes.
            </p>
          </div>
          
          <div className="flex items-center gap-4 w-full lg:w-auto">
            <Button onClick={() => setIsJoinOpen(true)} className="h-16 rounded-2xl bg-primary text-white font-black px-8 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
               <Plus className="w-5 h-5 mr-2" /> JOIN BATCH
            </Button>
            <div className="relative flex-1 lg:w-[300px] group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="Search..." 
                className="pl-14 h-16 bg-secondary/80 border-none rounded-2xl text-lg font-bold"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </section>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
             {[1, 2, 3].map(i => <div key={i} className="h-72 bg-secondary rounded-[3.5rem] animate-pulse" />)}
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-6">
             <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center">
               <Users className="w-12 h-12" />
             </div>
             <p className="text-2xl font-black italic uppercase tracking-tighter">No Batches Detected</p>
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
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-900/40">Schedule</p>
                        <p className="text-xs font-black text-slate-900 uppercase">{batch.schedule}</p>
                     </div>
                     <div className="space-y-1">
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-900/40">Occupants</p>
                        <p className="text-xs font-black text-slate-900 uppercase">{batch.studentCount || 0} Students</p>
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

        <Dialog open={isJoinOpen} onOpenChange={setIsJoinOpen}>
          <DialogContent className="max-w-[400px] rounded-[2rem] p-6 outline-none gap-6 shadow-2xl border-none">
            <div className="flex justify-between items-start">
               <div className="space-y-1">
                  <DialogTitle className="text-xl font-bold tracking-tight">Join Academy Batch</DialogTitle>
                  <p className="text-xs text-muted-foreground font-medium">Enter your specialized 8-digit code</p>
               </div>
               <DialogClose className="p-2 hover:bg-secondary rounded-lg transition-colors">
                  <X className="w-4 h-4 text-muted-foreground" />
               </DialogClose>
            </div>

            <div className="bg-secondary/30 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 text-center">
               <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg">
                  <GraduationCap className="w-6 h-6" />
               </div>
               <p className="text-sm font-medium text-muted-foreground">Submit the batch code assigned to you by faculty</p>
            </div>

            <div className="space-y-4">
               <div className="space-y-2">
                  <label className="text-[11px] font-semibold text-muted-foreground ml-1">Batch Code</label>
                  <Input 
                    placeholder="e.g. AB12XY78"
                    className="h-14 bg-secondary/50 border-none rounded-xl font-black text-center text-xl tracking-[0.2em] uppercase"
                    value={batchCode}
                    onChange={(e) => setBatchCode(e.target.value.toUpperCase())}
                  />
               </div>

               <div className="flex flex-col gap-2 pt-2">
                  <Button 
                    onClick={handleJoinBatch}
                    disabled={isJoining || batchCode.length < 4}
                    className="h-14 w-full bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg transition-all"
                  >
                    {isJoining ? <Loader2 className="w-4 h-4 animate-spin" /> : "ESTABLISH BATCH LINK"}
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => setIsJoinOpen(false)}
                    className="h-12 w-full text-muted-foreground hover:bg-secondary rounded-xl font-bold"
                  >
                    Cancel
                  </Button>
               </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}