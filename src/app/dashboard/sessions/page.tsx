
"use client";

import { useState, useMemo } from 'react';
import { TopNav } from '@/components/Navigation';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Play, 
  Clock, 
  Video, 
  MonitorPlay, 
  Search, 
  Loader2, 
  X,
  Radio
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export default function SessionsLibrary() {
  const db = useFirestore();
  const [activeVideo, setActiveVideo] = useState<{url: string, title: string} | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Memoized query for instant data access
  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(100));
  }, [db]);

  const { data: sessions, loading } = useCollection(db ? sessionsQuery : null);

  const filteredSessions = useMemo(() => {
    if (!sessions) return [];
    return sessions.filter(s => 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tutor?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [sessions, searchQuery]);

  const liveSessions = filteredSessions.filter(s => s.status === 'live');
  const recordedSessions = filteredSessions.filter(s => s.status === 'recorded');
  const upcomingSessions = filteredSessions.filter(s => s.status === 'upcoming');

  const handleOpenVideo = (url: string, title: string) => {
    setActiveVideo({ url, title });
  };

  return (
    <>
      <TopNav title="Sessions Library" />
      <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto w-full pb-32 animate-in fade-in duration-700">
        
        {/* Search & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-headline font-bold text-white tracking-tight">Learning Hub</h1>
            <p className="text-muted-foreground text-sm font-medium">Access all live and recorded physics lectures.</p>
          </div>
          <div className="relative w-full md:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search topics or tutors..." 
              className="pl-11 h-12 bg-white/5 border-white/10 rounded-2xl focus:ring-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <Tabs defaultValue="all" className="space-y-8">
          <TabsList className="bg-white/5 border border-white/10 p-1 rounded-2xl h-14 w-full md:w-auto grid grid-cols-4 gap-2">
            <TabsTrigger value="all" className="rounded-xl data-[state=active]:bg-primary">All</TabsTrigger>
            <TabsTrigger value="live" className="rounded-xl data-[state=active]:bg-destructive">Live</TabsTrigger>
            <TabsTrigger value="recorded" className="rounded-xl data-[state=active]:bg-primary">Recorded</TabsTrigger>
            <TabsTrigger value="upcoming" className="rounded-xl data-[state=active]:bg-primary">Upcoming</TabsTrigger>
          </TabsList>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="aspect-video bg-white/5 rounded-[2.5rem] animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              <TabsContent value="all" className="mt-0">
                <SessionGrid sessions={filteredSessions} onPlay={handleOpenVideo} />
              </TabsContent>
              <TabsContent value="live" className="mt-0">
                <SessionGrid sessions={liveSessions} onPlay={handleOpenVideo} emptyMessage="No sessions are currently live." />
              </TabsContent>
              <TabsContent value="recorded" className="mt-0">
                <SessionGrid sessions={recordedSessions} onPlay={handleOpenVideo} emptyMessage="No recorded sessions found." />
              </TabsContent>
              <TabsContent value="upcoming" className="mt-0">
                <SessionGrid sessions={upcomingSessions} onPlay={handleOpenVideo} emptyMessage="No upcoming sessions scheduled." />
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>

      {/* Instant Video Player Modal */}
      <Dialog open={!!activeVideo} onOpenChange={(open) => !open && setActiveVideo(null)}>
        <DialogContent className="max-w-4xl bg-black border-none p-0 overflow-hidden rounded-[2.5rem] aspect-video">
          <DialogHeader className="sr-only">
            <DialogTitle>{activeVideo?.title}</DialogTitle>
          </DialogHeader>
          <div className="relative w-full h-full">
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute top-4 right-4 z-50 rounded-full bg-black/40 text-white hover:bg-black/60 transition-all"
              onClick={() => setActiveVideo(null)}
            >
              <X className="w-6 h-6" />
            </Button>
            {activeVideo && (
              activeVideo.url.includes('youtube.com') || activeVideo.url.includes('youtu.be') ? (
                <iframe 
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${activeVideo.url.split('v=')[1]?.split('&')[0] || activeVideo.url.split('/').pop()}?autoplay=1`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video 
                  className="w-full h-full" 
                  controls 
                  autoPlay 
                  src={activeVideo.url} 
                />
              )
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function SessionGrid({ sessions, onPlay, emptyMessage = "No sessions found matching your search." }: { sessions: any[], onPlay: (url: string, title: string) => void, emptyMessage?: string }) {
  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center">
          <Video className="w-10 h-10 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground font-medium">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {sessions.map((session, idx) => (
        <Card 
          key={session.id} 
          className={cn(
            "border-none rounded-[2.5rem] overflow-hidden group transition-all duration-500 hover:-translate-y-2",
            idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]"
          )}
        >
          <CardContent className="p-0">
            <div className="p-5 space-y-4">
              <div 
                className="bg-white/80 rounded-[2rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-lg group-hover:shadow-2xl transition-all cursor-pointer"
                onClick={() => onPlay(session.videoUrl, session.title)}
              >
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
                
                <div className="absolute top-3 left-3 flex gap-2">
                  {session.status === 'live' && (
                    <div className="flex items-center gap-1.5 bg-destructive px-3 py-1 rounded-full shadow-lg">
                      <Radio className="w-3 h-3 text-white animate-pulse" />
                      <span className="text-[10px] font-black text-white uppercase tracking-tighter">Live now</span>
                    </div>
                  )}
                  {session.status === 'recorded' && (
                    <div className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-slate-900 shadow-sm">
                      RECORDED
                    </div>
                  )}
                </div>

                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-white/95 flex items-center justify-center translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                    <Play className="w-6 h-6 text-slate-900 fill-slate-900 ml-1" />
                  </div>
                </div>
              </div>
              
              <div className="space-y-1 px-2">
                <h4 className="font-bold text-slate-900 text-xl leading-tight truncate">{session.title}</h4>
                <p className="text-slate-800 text-xs font-semibold opacity-70 flex items-center gap-1.5">
                  <Clock className="w-3 h-3" /> {session.duration || '60'} MIN • By {session.tutor}
                </p>
              </div>

              <Button 
                onClick={() => onPlay(session.videoUrl, session.title)}
                className="w-full bg-slate-900 text-white hover:bg-slate-800 border-none rounded-2xl h-12 text-sm font-bold shadow-sm transition-all"
              >
                {session.status === 'live' ? 'Join Now' : 'Watch Session'}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
