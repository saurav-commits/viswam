"use client";

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { 
  Search, 
  MessageSquare, 
  User, 
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

export default function ChatHubPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const [teacherSearch, setTeacherSearch] = useState('');

  const teachersQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'users'), where('role', '==', 'teacher'));
  }, [db]);

  const { data: teachers, loading } = useCollection(db ? teachersQuery : null);

  const filteredTeachers = useMemo(() => {
    if (!teachers) return [];
    return teachers.filter((t: any) => 
      t.displayName?.toLowerCase().includes(teacherSearch.toLowerCase())
    );
  }, [teachers, teacherSearch]);

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32">
      <TopNav title="Faculty Hub" />
      
      <main className="max-w-4xl mx-auto px-6 pt-12 space-y-12 animate-slide-up">
        <section className="space-y-4">
          <div className="flex items-center gap-3 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <MessageSquare className="w-4 h-4" />
            Direct Resolution
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-foreground tracking-tighter leading-none italic uppercase">
            Consult Faculty
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-2xl">
            Establish a secure link with verified Viswam Physics experts for instant academic doubt resolution.
          </p>
        </section>

        <section className="space-y-8">
          <div className="relative group max-w-md">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Find instructor by name..." 
              className="pl-16 h-16 bg-secondary/80 border-none rounded-[1.5rem] text-lg font-bold focus:ring-2 focus:ring-primary/20 transition-all"
              value={teacherSearch}
              onChange={(e) => setTeacherSearch(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            {loading ? (
              [1, 2, 3].map(i => <div key={i} className="h-24 bg-secondary rounded-[1.5rem] animate-pulse" />)
            ) : filteredTeachers.length === 0 ? (
              <div className="py-24 text-center opacity-30 flex flex-col items-center gap-6">
                 <User className="w-16 h-16" />
                 <p className="text-xl font-black italic uppercase tracking-tighter">No Faculty Found</p>
              </div>
            ) : (
              filteredTeachers.map((teacher: any) => (
                <Card 
                  key={teacher.id}
                  onClick={() => router.push(`/dashboard/chat/${teacher.id}`)}
                  className="border-none rounded-[2rem] bg-card border border-border/50 p-6 flex items-center justify-between group hover:bg-secondary transition-all cursor-pointer shadow-sm hover:shadow-xl active:scale-[0.98]"
                >
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <Avatar className="w-16 h-16 border-2 border-background shadow-lg">
                        <AvatarImage src={teacher.photoUrl} />
                        <AvatarFallback className="bg-primary/10 text-primary font-black text-xl">{teacher.displayName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-card rounded-full" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-black text-xl uppercase tracking-tight italic leading-none">{teacher.displayName}</h3>
                        <CheckCircle2 className="w-4 h-4 text-primary fill-primary/10" />
                      </div>
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-2 flex items-center gap-2">
                         <ShieldCheck className="w-3 h-3 text-primary" /> {teacher.experience || 'Verified Faculty'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block">Open Secure Link</span>
                    <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                      <ChevronRight className="w-6 h-6" />
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </section>

        <section className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-4">
           <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Academic Protocol</h4>
           <p className="text-xs text-muted-foreground font-medium leading-relaxed">
             All communications are end-to-end encrypted for academic integrity. Faculty members typically respond within 2-4 hours during business cycles.
           </p>
        </section>
      </main>
    </div>
  );
}