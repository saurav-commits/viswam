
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
  Loader2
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
      s.title.toLowerCase().includes(lowerQuery) ||
      s.tutor?.toLowerCase().includes(lowerQuery)
    );
  }, [sessions, searchQuery]);

  const liveSessions = useMemo(() => filteredSessions.filter(s => s.status === 'live'), [filteredSessions]);
  const recordedSessions = useMemo(() => filteredSessions.filter(s => s.status === 'recorded'), [filteredSessions]);
  const upcomingSessions = useMemo(() => filteredSessions.filter(s => s.status === 'upcoming'), [filteredSessions]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <TopNav title="Sessions Library" />
      <div className="p-4 md:p-8 space-y-12 max-w-7xl mx-auto w-full pb-32 animate-in fade-in duration-700">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-headline font-bold text-white tracking-tight">Learning Hub</h1>
            <p className="text-muted-foreground text-base md:text-lg font-medium">Access over 500+ expert-led physics lectures across all topics.</p>
          </div>
          <div className="relative w-full lg:w-[400px] group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search topics, exams, or tutors..." 
              className="pl-14 h-16 bg-white/5 border-white/10 rounded-2xl text-lg focus:ring-primary/20 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <Tabs defaultValue="all" className="space-y-12">
          <TabsList className="bg-white/5 border border-white/10 p-1 rounded-[1.5rem] h-16 w-full lg:w-auto grid grid-cols-4 lg:inline-flex lg:gap-2">
            <TabsTrigger value="all" className="rounded-xl px-8 data-[state=active]:bg-primary font-bold transition-all">All</TabsTrigger>
            <TabsTrigger value="live" className="rounded-xl px-8 data-[state=active]:bg-destructive font-bold transition-all">Live</TabsTrigger>
            <TabsTrigger value="recorded" className="rounded-xl px-8 data-[state=active]:bg-primary font-bold transition-all">Recorded</TabsTrigger>
            <TabsTrigger value="upcoming" className="rounded-xl px-8 data-[state=active]:bg-primary font-bold transition-all">Upcoming</TabsTrigger>
          </TabsList>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="aspect-[4/5] bg-white/5 rounded-[2.5rem] p-6 space-y-6">
                  <Skeleton className="aspect-video w-full rounded-[2rem]" />
                  <div className="space-y-2">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <Skeleton className="h-14 w-full rounded-2xl mt-4" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <TabsContent value="all" className="mt-0">
                <SessionGrid sessions={filteredSessions} />
              </TabsContent>
              <TabsContent value="live" className="mt-0">
                <SessionGrid sessions={liveSessions} emptyMessage="No sessions are currently live." />
              </TabsContent>
              <TabsContent value="recorded" className="mt-0">
                <SessionGrid sessions={recordedSessions} emptyMessage="No recorded sessions found." />
              </TabsContent>
              <TabsContent value="upcoming" className="mt-0">
                <SessionGrid sessions={upcomingSessions} emptyMessage="No upcoming sessions scheduled." />
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </>
  );
}

function SessionGrid({ sessions, emptyMessage = "No sessions found matching your search." }: { sessions: any[], emptyMessage?: string }) {
  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center">
          <Video className="w-12 h-12 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <p className="text-xl font-bold text-white">No Sessions Found</p>
          <p className="text-muted-foreground font-medium max-w-xs">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8">
      {sessions.map((session, idx) => (
        <Card 
          key={session.id} 
          className={cn(
            "border-none rounded-[2.5rem] overflow-hidden group transition-all duration-500 hover:-translate-y-2 flex flex-col h-full",
            idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]"
          )}
        >
          <CardContent className="p-0 flex flex-col h-full">
            <div className="p-6 space-y-5 flex flex-col h-full">
              <Link href={`/dashboard/sessions/${session.id}`} className="block">
                <div className="bg-white/80 rounded-[2rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-lg group-hover:shadow-2xl transition-all cursor-pointer">
                  {session.thumbnailUrl ? (
                    <Image 
                      src={session.thumbnailUrl} 
                      alt={session.title} 
                      fill 
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                      unoptimized
                    />
                  ) : (
                    <Play className="w-12 h-12 text-slate-900 fill-slate-900" />
                  )}
                  
                  <div className="absolute top-4 left-4 flex gap-2">
                    {session.status === 'live' && (
                      <div className="flex items-center gap-1.5 bg-destructive px-3 py-1 rounded-full shadow-lg">
                        <Radio className="w-3 h-3 text-white animate-pulse" />
                        <span className="text-[10px] font-black text-white uppercase tracking-tighter">Live now</span>
                      </div>
                    )}
                  </div>

                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-white/95 flex items-center justify-center translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                      <Play className="w-6 h-6 text-slate-900 fill-slate-900 ml-1" />
                    </div>
                  </div>
                </div>
              </Link>
              
              <div className="space-y-2 px-2 flex-grow">
                <h4 className="font-bold text-slate-900 text-2xl leading-tight line-clamp-2">{session.title}</h4>
                <p className="text-slate-800 text-sm font-semibold opacity-70 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> {session.duration || '60'} MIN • By {session.tutor}
                </p>
              </div>

              <Button asChild className="w-full bg-slate-900 text-white hover:bg-slate-800 border-none rounded-2xl h-14 text-sm font-bold shadow-sm transition-all mt-4">
                <Link href={`/dashboard/sessions/${session.id}`}>
                  {session.status === 'live' ? 'Join Now' : 'Watch Session'}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
