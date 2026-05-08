"use client";

import { useMemo } from 'react';
import { TopNav } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Video, 
  FileText, 
  Sparkles, 
  ChevronRight, 
  Play, 
  Activity, 
  MonitorPlay, 
  Rocket, 
  BookMarked
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, limit, orderBy } from 'firebase/firestore';

export default function StudentDashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const firstName = user?.displayName?.split(' ')[0] || 'Student';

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

  const handleOpenVideo = (sessionId: string) => {
    router.push(`/dashboard/sessions/${sessionId}`);
  };

  return (
    <>
      <TopNav title="Dashboard" />
      <div className="p-4 md:p-8 space-y-12 overflow-y-auto max-w-7xl mx-auto w-full pb-24 animate-in fade-in duration-700">
        
        {/* Welcome Section */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pt-4">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-headline font-bold text-white tracking-tight">
              Hello, {firstName}! 👋
            </h1>
            <p className="text-muted-foreground text-base md:text-lg font-medium max-w-md">You've completed 85% of this week's goals. Keep it up!</p>
          </div>
          
          <Button asChild size="lg" className="h-16 px-8 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all group lg:w-auto w-full">
            <Link href="/dashboard/sessions">
              <Rocket className="w-5 h-5 mr-3 group-hover:animate-bounce" />
              Continue Learning
            </Link>
          </Button>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Left Content: AI & Sessions */}
          <div className="lg:col-span-8 space-y-12">
            {/* AI Performance Card */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Personalized AI Insights</h2>
              </div>
              
              <Card className="bg-[#1A1F2C] border-none rounded-[2rem] overflow-hidden shadow-2xl shadow-black/30 relative">
                <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 blur-[60px] rounded-full -mr-24 -mt-24" />
                <CardContent className="p-8 space-y-6 relative z-10">
                  <div className="bg-white/5 p-6 md:p-8 rounded-[1.5rem] border border-white/5 backdrop-blur-sm">
                    <p className="text-base md:text-lg text-foreground/90 leading-relaxed font-medium">
                      "Based on your recent tests, you're excelling in <span className="text-primary">Ray Optics</span>. We suggest focusing on <span className="text-accent">Fluids</span> for tomorrow's live session to maintain your rank."
                    </p>
                  </div>
                  <Button asChild variant="link" className="p-0 h-auto text-primary text-sm font-bold hover:no-underline group">
                    <Link href="/dashboard/report" className="flex items-center">
                      Full Performance Breakdown <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="bg-[#1A1F2C] border-none rounded-3xl p-6 flex items-center gap-5">
                   <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                     <MonitorPlay className="w-6 h-6 text-primary" />
                   </div>
                   <div>
                     <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Watch Time</p>
                     <h4 className="text-white font-bold text-2xl">12.4h</h4>
                   </div>
                </Card>
                <Card className="bg-[#1A1F2C] border-none rounded-3xl p-6 flex items-center gap-5">
                   <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0">
                     <Activity className="w-6 h-6 text-accent" />
                   </div>
                   <div>
                     <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Mock Rank</p>
                     <h4 className="text-white font-bold text-2xl">#42</h4>
                   </div>
                </Card>
              </div>
            </section>

            {/* Video Content Section */}
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-primary" />
                  <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Recent Sessions</h2>
                </div>
                <Link href="/dashboard/sessions" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:text-white transition-colors">Library</Link>
              </div>
              
              <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
                {sessionsLoading ? (
                  [1, 2, 3].map((i) => (
                    <div key={i} className="min-w-[320px] h-[360px] bg-white/5 rounded-[2.5rem] animate-pulse" />
                  ))
                ) : (
                  dbSessions?.map((session: any, idx) => (
                    <Card key={session.id} className={cn("min-w-[320px] md:min-w-[380px] border-none rounded-[2.5rem] overflow-hidden group transition-all duration-500", idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]")}>
                      <CardContent className="p-0">
                        <div className="p-6 space-y-5">
                          <div 
                            className="bg-white/80 rounded-[2rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-lg group-hover:shadow-2xl transition-all cursor-pointer"
                            onClick={() => handleOpenVideo(session.id)}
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
                            
                            <div className="absolute top-4 left-4 flex gap-2">
                              {session.status === 'live' && (
                                <div className="flex items-center gap-1.5 bg-destructive/20 backdrop-blur-md px-3 py-1 rounded-full border border-destructive/20">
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
                            <p className="text-slate-800 text-sm font-semibold opacity-70">By {session.tutor}</p>
                          </div>

                          <Button 
                            onClick={() => handleOpenVideo(session.id)}
                            className="w-full bg-slate-900 text-white hover:bg-slate-800 border-none rounded-2xl h-14 text-sm font-bold shadow-sm transition-all"
                          >
                            {session.status === 'live' ? 'Join Now' : 'Start Watching'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Right Content: Courses & Tests */}
          <div className="lg:col-span-4 space-y-12">
            {/* Dynamic Courses Section */}
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookMarked className="w-4 h-4 text-primary" />
                  <h2 className="text-primary font-bold text-xs uppercase tracking-widest">My Courses</h2>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6">
                {coursesLoading ? (
                  [1, 2].map(i => <div key={i} className="h-48 bg-white/5 rounded-[2.5rem] animate-pulse" />)
                ) : (
                  dbCourses?.slice(0, 3).map((course: any) => (
                    <Card key={course.id} className="border-none rounded-[2.5rem] p-8 space-y-10 relative overflow-hidden group min-h-[220px] transition-all hover:-translate-y-1" style={{ backgroundColor: course.color || '#8AC7FF' }}>
                      {course.thumbnailUrl && (
                        <div className="absolute inset-0 opacity-30 group-hover:opacity-40 transition-opacity">
                          <img src={course.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 blur-3xl -mr-16 -mt-16" />
                      <div className="relative z-10 space-y-2">
                        <div className="bg-slate-900/10 backdrop-blur-md px-4 py-1.5 rounded-full inline-block">
                           <h4 className="font-black text-slate-900 text-2xl tracking-tighter italic uppercase">{course.targetExam}</h4>
                        </div>
                        <p className="text-slate-900 text-lg font-bold truncate leading-tight">{course.title}</p>
                      </div>
                      <Button className="w-full bg-slate-900 text-white hover:bg-slate-800 rounded-2xl h-14 text-sm font-bold shadow-lg shadow-black/10 mt-auto relative z-10">
                        View Course
                      </Button>
                    </Card>
                  ))
                )}
              </div>
            </section>

            {/* Tests Section */}
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Assessments</h2>
              </div>
              <div className="space-y-4">
                {tests.map((test) => (
                  <Card key={test.id} className={cn("border-none rounded-[2.2rem] overflow-hidden transition-all hover:-translate-y-1", test.color)}>
                    <CardContent className="p-6 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
                          <FileText className="text-slate-900 w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-lg leading-tight">{test.name}</h4>
                          <p className="text-slate-800 text-xs font-bold uppercase tracking-wider opacity-60">{test.questions} MCQs • 45m</p>
                        </div>
                      </div>
                      <Button size="icon" className="bg-slate-900/10 hover:bg-slate-900/20 text-slate-900 rounded-full shrink-0">
                        <ChevronRight className="w-5 h-5" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
