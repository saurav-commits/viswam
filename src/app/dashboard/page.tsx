"use client";

import { useState, useMemo } from 'react';
import { TopNav } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Video, 
  FileText, 
  Sparkles, 
  ChevronRight, 
  Play, 
  BookOpen, 
  Clock, 
  Activity, 
  MonitorPlay, 
  Rocket, 
  Loader2,
  X,
  BookMarked
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, limit, orderBy } from 'firebase/firestore';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function StudentDashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const firstName = user?.displayName?.split(' ')[0] || 'Student';
  
  const [activeVideo, setActiveVideo] = useState<{url: string, title: string} | null>(null);

  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(10));
  }, [db]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: dbSessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);
  const { data: dbCourses, loading: coursesLoading } = useCollection(db ? coursesQuery : null);

  const tests = [
    { id: 1, name: 'Optics Practice', questions: 12, color: 'bg-[#8AC7FF]' },
    { id: 2, name: 'Wave Theory', questions: 15, color: 'bg-[#EE8B60]' },
  ];

  const handleOpenVideo = (url: string, title: string) => {
    setActiveVideo({ url, title });
  };

  return (
    <>
      <TopNav title="Dashboard" />
      <div className="p-4 space-y-8 overflow-y-auto max-w-2xl mx-auto w-full pb-24 animate-in fade-in duration-700">
        
        {/* Welcome Section */}
        <section className="space-y-6 pt-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-headline font-bold text-white tracking-tight">
              Hello, {firstName}! 👋
            </h1>
            <p className="text-muted-foreground text-sm font-medium">You've completed 85% of this week's goals.</p>
          </div>
          
          <Button asChild size="lg" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all group">
            <Link href="/dashboard/sessions">
              <Rocket className="w-5 h-5 mr-2 group-hover:animate-bounce" />
              Continue Learning
            </Link>
          </Button>
        </section>

        {/* AI Performance Card */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Personalized AI Insights</h2>
          </div>
          
          <Card className="bg-[#1A1F2C] border-none rounded-[2rem] overflow-hidden shadow-2xl shadow-black/30 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[50px] rounded-full -mr-16 -mt-16" />
            <CardContent className="p-7 space-y-5 relative z-10">
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5 backdrop-blur-sm">
                <p className="text-sm text-foreground/90 leading-relaxed font-medium">
                  "Based on your recent tests, you're excelling in <span className="text-primary">Ray Optics</span>. We suggest focusing on <span className="text-accent">Fluids</span> for tomorrow's live session."
                </p>
              </div>
              <Button asChild variant="link" className="p-0 h-auto text-primary text-xs font-bold hover:no-underline group">
                <Link href="/dashboard/report" className="flex items-center">
                  Full Performance Breakdown <ChevronRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-[#1A1F2C] border-none rounded-3xl p-5 flex items-center gap-4">
               <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                 <MonitorPlay className="w-5 h-5 text-primary" />
               </div>
               <div>
                 <p className="text-[10px] text-muted-foreground uppercase font-bold">Watch Time</p>
                 <h4 className="text-white font-bold text-lg">12.4h</h4>
               </div>
            </Card>
            <Card className="bg-[#1A1F2C] border-none rounded-3xl p-5 flex items-center gap-4">
               <div className="w-10 h-10 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0">
                 <Activity className="w-5 h-5 text-accent" />
               </div>
               <div>
                 <p className="text-[10px] text-muted-foreground uppercase font-bold">Mock Rank</p>
                 <h4 className="text-white font-bold text-lg">#42</h4>
               </div>
            </Card>
          </div>
        </section>

        {/* Video Content Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-primary" />
              <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Video Sessions</h2>
            </div>
            <Link href="/dashboard/sessions" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:text-white transition-colors">Library</Link>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {sessionsLoading ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="min-w-[300px] h-[340px] bg-white/5 rounded-[2.5rem] animate-pulse" />
              ))
            ) : (
              dbSessions?.map((session: any, idx) => (
                <Card key={session.id} className={cn("min-w-[300px] border-none rounded-[2.5rem] overflow-hidden group transition-all duration-500", idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]")}>
                  <CardContent className="p-0">
                    <div className="p-5 space-y-4">
                      <div 
                        className="bg-white/80 rounded-[2rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-lg group-hover:shadow-2xl transition-all cursor-pointer"
                        onClick={() => handleOpenVideo(session.videoUrl, session.title)}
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
                            <div className="flex items-center gap-1.5 bg-destructive/10 backdrop-blur-md px-3 py-1 rounded-full border border-destructive/20">
                              <div className="w-1.5 h-1.5 bg-destructive rounded-full animate-pulse" />
                              <span className="text-[10px] font-black text-destructive uppercase tracking-tighter">Live now</span>
                            </div>
                          )}
                          <div className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-slate-900 shadow-sm">
                            {session.duration || '60'} MIN
                          </div>
                        </div>

                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="w-14 h-14 rounded-full bg-white/95 flex items-center justify-center translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                            <Play className="w-6 h-6 text-slate-900 fill-slate-900 ml-1" />
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-1 px-2">
                        <h4 className="font-bold text-slate-900 text-xl leading-tight truncate">{session.title}</h4>
                        <p className="text-slate-800 text-xs font-semibold opacity-70">By {session.tutor}</p>
                      </div>

                      <Button 
                        onClick={() => handleOpenVideo(session.videoUrl, session.title)}
                        className="w-full bg-slate-900 text-white hover:bg-slate-800 border-none rounded-2xl h-12 text-sm font-bold shadow-sm transition-all"
                      >
                        {session.status === 'live' ? 'Join Now' : 'Start Watching'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
            {!sessionsLoading && (!dbSessions || dbSessions.length === 0) && (
               <div className="flex items-center justify-center min-w-[300px] h-[200px] bg-white/5 rounded-[2.5rem] text-muted-foreground text-xs italic">
                 No sessions available yet.
               </div>
            )}
          </div>
        </section>

        {/* Dynamic Courses Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-primary" />
              <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Available Courses</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {coursesLoading ? (
              [1, 2].map(i => <div key={i} className="h-48 bg-white/5 rounded-[2.5rem] animate-pulse" />)
            ) : (
              dbCourses?.map((course: any) => (
                <Card key={course.id} className="border-none rounded-[2.5rem] p-8 space-y-8 relative overflow-hidden group min-h-[200px]" style={{ backgroundColor: course.color || '#8AC7FF' }}>
                  {course.thumbnailUrl && (
                    <div className="absolute inset-0 opacity-40">
                      <img src={course.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl -mr-16 -mt-16" />
                  <div className="relative z-10">
                    <h4 className="font-black text-slate-900 text-4xl tracking-tighter italic uppercase">{course.targetExam}</h4>
                    <p className="text-slate-800 text-sm font-bold mt-2 truncate">{course.title}</p>
                  </div>
                  <Button className="w-full bg-slate-900 text-white hover:bg-slate-800 rounded-2xl h-14 text-sm font-bold shadow-lg shadow-black/20 mt-auto relative z-10">
                    Unlock Course
                  </Button>
                </Card>
              ))
            )}
            {!coursesLoading && (!dbCourses || dbCourses.length === 0) && (
              <p className="text-muted-foreground text-xs italic col-span-2 text-center py-4">No special courses currently available.</p>
            )}
          </div>
        </section>

        {/* Tests Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Upcoming Assessments</h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {tests.map((test) => (
              <Card key={test.id} className={cn("min-w-[240px] border-none rounded-[2.2rem] overflow-hidden transition-all hover:-translate-y-1", test.color)}>
                <CardContent className="p-6 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                      <FileText className="text-slate-900 w-6 h-6" />
                    </div>
                    <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black text-slate-900">MOCK</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xl leading-tight">{test.name}</h4>
                    <p className="text-slate-800 text-xs font-bold uppercase tracking-wider mt-1 opacity-60">{test.questions} MCQs • 45m</p>
                  </div>
                  <Button className="w-full bg-white/40 hover:bg-white/60 text-slate-900 border-none rounded-2xl h-12 text-xs font-black uppercase tracking-widest">
                    Attempt
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>

      {/* Instant Video Player Modal */}
      <Dialog open={!!activeVideo} onOpenChange={(open) => !open && setActiveVideo(null)}>
        <DialogContent className="max-w-4xl bg-black border-none p-0 overflow-hidden rounded-3xl aspect-video">
          <DialogHeader className="sr-only">
            <DialogTitle>{activeVideo?.title}</DialogTitle>
          </DialogHeader>
          <div className="relative w-full h-full">
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute top-4 right-4 z-50 rounded-full bg-black/40 text-white hover:bg-black/60"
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