"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, query, orderBy, limit, doc, where } from 'firebase/firestore';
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
  MonitorPlay,
  Filter,
  Globe,
  ChevronRight,
  CheckCircle2,
  Bookmark
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { countries } from '@/lib/countries';

export default function SessionsLibrary() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState<string | 'all'>('all');
  const [activeCountry, setActiveCountry] = useState<string>('Auto');

  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/auth');
    }
  }, [user, authLoading, router]);

  const finalCountry = useMemo(() => {
    if (activeCountry === 'Auto') return (profile as any)?.nationality || 'Global';
    return activeCountry;
  }, [activeCountry, profile]);

  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(
      collection(db, 'sessions'), 
      where('targetCountry', 'in', [finalCountry, 'Global']),
      orderBy('createdAt', 'desc'), 
      limit(100)
    );
  }, [db, finalCountry]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: sessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);
  const { data: courses } = useCollection(db ? coursesQuery : null);

  const filteredSessions = useMemo(() => {
    if (!sessions) return [];
    let result = sessions;
    
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter((s: any) => 
        s.title?.toLowerCase().includes(lowerQuery) ||
        s.instructorName?.toLowerCase().includes(lowerQuery)
      );
    }

    if (selectedCourseId !== 'all') {
      result = result.filter((s: any) => s.courseId === selectedCourseId);
    }

    return result;
  }, [sessions, searchQuery, selectedCourseId]);

  const liveSessions = useMemo(() => filteredSessions.filter((s: any) => s.status === 'live'), [filteredSessions]);
  const recordedSessions = useMemo(() => filteredSessions.filter((s: any) => s.status === 'recorded' || s.type === 'mp4'), [filteredSessions]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Establishing Academic Link</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <TopNav title="Academic Library" />
      <div className="p-6 md:p-12 space-y-16 max-w-[1440px] mx-auto w-full pb-32 animate-slide-up">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none italic uppercase">Master Classes</h1>
            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" /> Regional Sync: {finalCountry}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
             <div className="w-full sm:w-48">
                <select 
                  className="h-20 w-full px-6 bg-secondary/60 border-none rounded-2xl text-[10px] font-black uppercase tracking-widest appearance-none cursor-pointer"
                  value={activeCountry}
                  onChange={(e) => setActiveCountry(e.target.value)}
                >
                   <option value="Auto">Sync Identity</option>
                   <option value="Global">Global Axis</option>
                   {countries.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
             </div>
            <div className="relative flex-1 lg:w-[350px] group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="Search concepts..." 
                className="pl-16 h-20 bg-secondary/60 border-none rounded-[2rem] text-xl font-bold focus:ring-2 focus:ring-primary/20 transition-all shadow-inner"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="bg-secondary/50 p-1.5 rounded-full h-16 w-full lg:w-auto overflow-x-auto no-scrollbar flex shadow-inner mb-8">
            <TabsTrigger value="all" className="flex-1 lg:flex-none rounded-full px-8 min-w-max data-[state=active]:bg-primary data-[state=active]:text-white font-black uppercase tracking-widest text-[10px] transition-all duration-300">Library Hub</TabsTrigger>
            <TabsTrigger value="live" className="flex-1 lg:flex-none rounded-full px-8 min-w-max data-[state=active]:bg-red-500 data-[state=active]:text-white font-black uppercase tracking-widest text-[10px] transition-all duration-300">Live Nodes</TabsTrigger>
            <TabsTrigger value="recorded" className="flex-1 lg:flex-none rounded-full px-8 min-w-max data-[state=active]:bg-primary data-[state=active]:text-white font-black uppercase tracking-widest text-[10px] transition-all duration-300">Archives</TabsTrigger>
          </TabsList>

          {sessionsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="aspect-[4/5] bg-secondary rounded-[3.5rem] p-10 space-y-8 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="outline-none">
              <TabsContent value="all" className="mt-0">
                <SessionGrid sessions={filteredSessions} country={finalCountry} />
              </TabsContent>
              <TabsContent value="live" className="mt-0">
                <SessionGrid sessions={liveSessions} country={finalCountry} emptyMessage="No nodes are currently transmitting live data for this region." />
              </TabsContent>
              <TabsContent value="recorded" className="mt-0">
                <SessionGrid sessions={recordedSessions} country={finalCountry} emptyMessage="No archived nodes found for this region sync." />
              </TabsContent>
            </div>
          )}
        </Tabs>
      </div>
    </>
  );
}

function SessionGrid({ sessions, country, emptyMessage = "No academic nodes detected." }: { sessions: any[], country: string, emptyMessage?: string }) {
  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-48 text-center space-y-8 animate-in fade-in duration-700">
        <div className="w-32 h-32 bg-secondary rounded-[3rem] flex items-center justify-center shadow-inner">
          <MonitorPlay className="w-12 h-12 text-muted-foreground opacity-30" />
        </div>
        <div className="space-y-2">
          <p className="text-3xl font-black italic uppercase tracking-tighter">Region sync: {country}</p>
          <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs max-w-xs mx-auto leading-relaxed">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 xl:gap-10">
      {sessions.map((session, idx) => (
        <Card 
          key={session.id} 
          className={cn(
            "border-none rounded-[3.5rem] overflow-hidden group transition-all duration-700 hover:-translate-y-4 flex flex-col h-full shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] hover:shadow-2xl active:scale-[0.98]",
            idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]"
          )}
        >
          <CardContent className="p-0 flex flex-col h-full">
            <div className="p-8 md:p-10 space-y-8 flex flex-col h-full">
              <Link href={`/dashboard/sessions/${session.id}`} className="block tap-highlight-none">
                <div className="bg-white/95 rounded-[2.5rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-xl group-hover:scale-[1.02] transition-all duration-700 cursor-pointer border-4 border-transparent group-hover:border-white/50">
                  <Image 
                    src={session.thumbnail || 'https://picsum.photos/seed/vid/400/250'} 
                    alt={session.title} 
                    fill 
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="object-cover transition-transform duration-1000 group-hover:scale-110"
                    unoptimized
                  />
                  
                  <div className="absolute top-5 left-5 flex gap-2">
                    {session.status === 'live' && (
                      <div className="flex items-center gap-2 bg-red-600 px-4 py-1.5 rounded-full shadow-2xl ring-4 ring-white/20">
                        <Radio className="w-3 h-3 text-white animate-pulse" />
                        <span className="text-[10px] font-black text-white uppercase tracking-tighter">Live</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 bg-slate-900/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
                      <span className="text-[8px] font-black text-slate-900 uppercase tracking-widest">{session.targetCountry || 'Global'}</span>
                    </div>
                  </div>

                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-white/95 flex items-center justify-center translate-y-6 group-hover:translate-y-0 transition-all duration-700 shadow-2xl">
                      <Play className="w-6 h-6 text-slate-900 fill-slate-900 ml-1" />
                    </div>
                  </div>
                </div>
              </Link>
              
              <div className="space-y-4 px-1 flex-grow">
                <h4 className="font-black text-slate-900 text-2xl md:text-3xl leading-[1.1] italic tracking-tighter uppercase line-clamp-2">{session.title}</h4>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <div className="flex items-center gap-2 bg-slate-900/5 px-2.5 py-1 rounded-lg">
                    <Clock className="w-3.5 h-3.5 text-slate-800" />
                    <span className="text-[9px] font-black text-slate-900 uppercase tracking-widest">{session.duration || 60}M</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-900/5 px-2.5 py-1 rounded-lg">
                    <span className="text-[9px] font-black text-slate-900 uppercase tracking-widest">BY {(session.instructorName || 'Faculty').split(' ')[0]}</span>
                  </div>
                </div>
              </div>

              <Button asChild className="w-full bg-slate-900 text-white hover:bg-slate-800 border-none rounded-[1.5rem] h-16 text-xs font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all duration-300 mt-6">
                <Link href={`/dashboard/sessions/${session.id}`}>
                  ACCESS LECTURE
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}