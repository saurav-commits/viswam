"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Play, 
  Clock, 
  Video, 
  Search, 
  Radio,
  Loader2,
  Calendar,
  MonitorPlay
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function SessionsLibrary() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/auth');
    }
  }, [user, authLoading, router]);

  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(40));
  }, [db]);

  const { data: sessions, loading } = useCollection(db ? sessionsQuery : null);

  const filteredSessions = useMemo(() => {
    if (!sessions) return [];
    const lowerQuery = searchQuery.toLowerCase();
    return sessions.filter(s => 
      (s as any).title.toLowerCase().includes(lowerQuery) ||
      (s as any).tutor?.toLowerCase().includes(lowerQuery)
    );
  }, [sessions, searchQuery]);

  const liveSessions = useMemo(() => filteredSessions.filter(s => (s as any).status === 'live'), [filteredSessions]);
  const recordedSessions = useMemo(() => filteredSessions.filter(s => (s as any).status === 'recorded'), [filteredSessions]);
  const upcomingSessions = useMemo(() => filteredSessions.filter(s => (s as any).status === 'upcoming'), [filteredSessions]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Syncing Library</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <TopNav title="Academy Sessions" />
      <div className="p-6 md:p-12 space-y-16 max-w-7xl mx-auto w-full pb-32 animate-slide-up">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none italic uppercase">Learning Hub</h1>
            <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl opacity-80 leading-relaxed">
              Unlock proprietary insights from India's elite physics faculty. 500+ modules synchronized.
            </p>
          </div>
          <div className="relative w-full lg:w-[450px] group">
            <div className="absolute left-6 top-1/2 -translate-y-1/2">
              <Search className="w-6 h-6 text-muted-foreground group-focus-within:text-primary transition-colors" />
            </div>
            <Input 
              placeholder="Search concepts or tutors..." 
              className="pl-16 h-20 bg-secondary/60 border-none rounded-[2rem] text-xl font-bold focus:ring-2 focus:ring-primary/20 transition-all tap-highlight-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <Tabs defaultValue="all" className="space-y-16">
          <TabsList className="bg-secondary/50 p-1.5 rounded-full h-16 w-full lg:w-auto grid grid-cols-4 lg:inline-flex lg:gap-3 shadow-inner">
            <TabsTrigger value="all" className="rounded-full px-10 data-[state=active]:bg-primary data-[state=active]:text-white font-black uppercase tracking-widest text-[10px] transition-all duration-300">All</TabsTrigger>
            <TabsTrigger value="live" className="rounded-full px-10 data-[state=active]:bg-destructive data-[state=active]:text-white font-black uppercase tracking-widest text-[10px] transition-all duration-300">Live</TabsTrigger>
            <TabsTrigger value="recorded" className="rounded-full px-10 data-[state=active]:bg-primary data-[state=active]:text-white font-black uppercase tracking-widest text-[10px] transition-all duration-300">Archive</TabsTrigger>
            <TabsTrigger value="upcoming" className="rounded-full px-10 data-[state=active]:bg-primary data-[state=active]:text-white font-black uppercase tracking-widest text-[10px] transition-all duration-300">Soon</TabsTrigger>
          </TabsList>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="aspect-[4/5] bg-secondary rounded-[3.5rem] p-10 space-y-8">
                  <Skeleton className="aspect-video w-full rounded-[2.5rem]" />
                  <div className="space-y-3">
                    <Skeleton className="h-10 w-3/4 rounded-full" />
                    <Skeleton className="h-6 w-1/2 rounded-full" />
                  </div>
                  <Skeleton className="h-16 w-full rounded-2xl mt-4" />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-0 outline-none">
              <TabsContent value="all" className="mt-0">
                <SessionGrid sessions={filteredSessions} />
              </TabsContent>
              <TabsContent value="live" className="mt-0">
                <SessionGrid sessions={liveSessions} emptyMessage="No elite sessions are currently live. Check the archive." />
              </TabsContent>
              <TabsContent value="recorded" className="mt-0">
                <SessionGrid sessions={recordedSessions} emptyMessage="Historical archive is empty for this query." />
              </TabsContent>
              <TabsContent value="upcoming" className="mt-0">
                <SessionGrid sessions={upcomingSessions} emptyMessage="Future roadmap is currently being finalized." />
              </TabsContent>
            </div>
          )}
        </Tabs>
      </div>
    </>
  );
}

function SessionGrid({ sessions, emptyMessage = "The intelligence database returned no matches." }: { sessions: any[], emptyMessage?: string }) {
  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-48 text-center space-y-8 animate-in fade-in duration-700">
        <div className="w-32 h-32 bg-secondary rounded-full flex items-center justify-center shadow-inner">
          <Video className="w-12 h-12 text-muted-foreground opacity-40" />
        </div>
        <div className="space-y-3">
          <p className="text-3xl font-black italic uppercase tracking-tighter text-foreground">Query Result: Empty</p>
          <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs max-w-xs mx-auto leading-relaxed">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
      {sessions.map((session, idx) => (
        <Card 
          key={session.id} 
          className={cn(
            "border-none rounded-[3.5rem] overflow-hidden group transition-all duration-700 hover:-translate-y-4 flex flex-col h-full shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] hover:shadow-2xl",
            idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]"
          )}
        >
          <CardContent className="p-0 flex flex-col h-full">
            <div className="p-10 space-y-8 flex flex-col h-full">
              <Link href={`/dashboard/sessions/${session.id}`} className="block tap-highlight-none">
                <div className="bg-white/95 rounded-[2.5rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-xl group-hover:scale-[1.02] transition-all duration-700 cursor-pointer">
                  {session.thumbnailUrl ? (
                    <Image 
                      src={session.thumbnailUrl} 
                      alt={session.title} 
                      fill 
                      sizes="426px"
                      className="object-cover transition-transform duration-1000 group-hover:scale-110"
                      unoptimized
                    />
                  ) : (
                    <MonitorPlay className="w-16 h-16 text-slate-900/10" />
                  )}
                  
                  <div className="absolute top-5 left-5 flex gap-2">
                    {session.status === 'live' && (
                      <div className="flex items-center gap-2 bg-destructive px-4 py-1.5 rounded-full shadow-2xl ring-4 ring-white/10">
                        <Radio className="w-3 h-3 text-white animate-pulse" />
                        <span className="text-[10px] font-black text-white uppercase tracking-tighter">Live now</span>
                      </div>
                    )}
                  </div>

                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-white/95 flex items-center justify-center translate-y-6 group-hover:translate-y-0 transition-all duration-700 shadow-2xl">
                      <Play className="w-7 h-7 text-slate-900 fill-slate-900 ml-1" />
                    </div>
                  </div>
                </div>
              </Link>
              
              <div className="space-y-3 px-1 flex-grow">
                <h4 className="font-black text-slate-900 text-3xl leading-tight italic tracking-tighter uppercase line-clamp-2">{session.title}</h4>
                <div className="flex flex-wrap items-center gap-4 mt-2">
                  <div className="flex items-center gap-2 bg-slate-900/5 px-3 py-1 rounded-full">
                    <Clock className="w-4 h-4 text-slate-800" />
                    <span className="text-[9px] font-black text-slate-900 uppercase tracking-widest">{session.duration || '60'} MIN</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-900/5 px-3 py-1 rounded-full">
                    <span className="text-[9px] font-black text-slate-900 uppercase tracking-widest">BY {session.tutor}</span>
                  </div>
                </div>
              </div>

              <Button asChild className="w-full bg-slate-900 text-white hover:bg-slate-800 border-none rounded-[1.5rem] h-16 text-xs font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all duration-300 mt-6">
                <Link href={`/dashboard/sessions/${session.id}`}>
                  {session.status === 'live' ? 'JOIN INTERACTIVE' : 'WATCH MODULE'}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
