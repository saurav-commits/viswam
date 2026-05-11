"use client";

import { useMemo, useEffect, useState, Suspense } from 'react';
import { TopNav } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Video, 
  FileText, 
  Sparkles, 
  ChevronRight, 
  Activity, 
  MonitorPlay, 
  Rocket, 
  BookMarked,
  Loader2,
  ShieldCheck,
  TrendingUp,
  Clock,
  LayoutDashboard
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, query, limit, orderBy, doc, where } from 'firebase/firestore';
import { DailyQuiz } from '@/components/DailyQuiz';
import { Skeleton } from '@/components/ui/skeleton';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

function DashboardContent() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';

  const [liveTodayTime, setLiveTodayTime] = useState<number>(0);
  const [mounted, setMounted] = useState(false);

  const isAdmin = useMemo(() => {
    return user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
  }, [user?.email]);

  useEffect(() => {
    setMounted(true);
    if (authLoading) return;
    if (!user) {
      router.replace('/auth');
      return;
    }
    
    if (isAdmin && !isPreview) {
      router.replace('/admin');
    }
  }, [user, authLoading, router, isAdmin, isPreview]);

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    if (profile && (profile as any).dailyTimeSeconds !== undefined) {
      setLiveTodayTime((profile as any).dailyTimeSeconds);
    }
  }, [profile]);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTodayTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const firstName = useMemo(() => {
    if (isAdmin) return "Admin";
    return (profile as any)?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'Student';
  }, [isAdmin, profile, user?.displayName]);

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = Math.floor(totalSeconds % 60);
    return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
  };

  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(5));
  }, [db]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('createdAt', 'desc'), limit(2));
  }, [db]);

  const testsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'exams'), orderBy('createdAt', 'desc'), limit(3));
  }, [db]);

  const testResultsQuery = useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'testResults'), where('userId', '==', user.uid), limit(50));
  }, [db, user?.uid]);

  const { data: dbSessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);
  const { data: dbCourses, loading: coursesLoading } = useCollection(db ? coursesQuery : null);
  const { data: dbTests, loading: testsLoading } = useCollection(db ? testsQuery : null);
  const { data: userResults } = useCollection(db ? testResultsQuery : null);

  const mockRank = useMemo(() => {
    if (!userResults || !mounted) return '#--';
    const totalTime = (profile as any)?.totalTimeSeconds || 0;
    const avgScore = userResults.length > 0 
      ? userResults.reduce((acc, curr: any) => acc + (curr.score / (curr.totalScore || 100)), 0) / userResults.length 
      : 0;
    const performanceScore = (avgScore * 70) + (Math.min(totalTime / 180000, 1) * 30);
    if (performanceScore === 0) return '#10k+';
    const calculatedRank = Math.max(1, Math.floor(10000 - (performanceScore * 99.5)));
    return `#${calculatedRank.toLocaleString()}`;
  }, [userResults, profile, mounted]);

  if (authLoading || (isAdmin && !isPreview)) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Orchestrating Portal</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <TopNav title={isPreview ? "Preview Mode" : "Dashboard"} />
      <DailyQuiz />
      <div className="p-6 md:p-12 space-y-12 max-w-7xl mx-auto w-full pb-32 animate-slide-up">
        
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <LayoutDashboard className="w-4 h-4" />
              Intelligence Feed
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-headline font-black text-foreground tracking-tighter leading-none italic">
              Hello, {firstName}!
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl leading-relaxed">
              {isPreview 
                ? "You are currently exploring the high-performance student interface." 
                : "Your specialized study track is optimized. You're outperforming 92% of peers this week."}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-5">
            <Button asChild size="lg" className="h-16 px-12 rounded-full bg-primary text-white font-black text-sm uppercase tracking-widest shadow-[0_20px_50px_-15px_rgba(var(--primary),0.3)] hover:scale-[1.05] active:scale-[0.95] transition-all duration-300 group">
              <Link href="/dashboard/sessions">
                <Rocket className="w-5 h-5 mr-3 group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
                Resume Track
              </Link>
            </Button>
            
            {isAdmin && (
              <Button asChild size="lg" variant="outline" className="h-16 px-12 rounded-full border-cyan-500/20 text-cyan-500 hover:bg-cyan-500/5 font-black text-sm uppercase tracking-widest transition-all shadow-sm">
                <Link href="/admin">
                  <ShieldCheck className="w-5 h-5 mr-3" />
                  Superuser
                </Link>
              </Button>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-16">
            
            <section className="space-y-8">
              <div className="flex items-center gap-3 px-1">
                <Sparkles className="w-5 h-5 text-primary" />
                <h2 className="text-primary font-black text-[11px] uppercase tracking-[0.3em]">Proprietary Analytics</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="bg-card border-none rounded-[3rem] p-10 flex flex-col justify-between shadow-[0_30px_60px_-20px_rgba(0,0,0,0.05)] relative overflow-hidden group hover:shadow-xl transition-all duration-500">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full -mr-20 -mt-20 blur-[80px] group-hover:bg-primary/20 transition-colors" />
                  <div className="space-y-6 relative z-10">
                    <p className="text-2xl text-foreground font-black leading-tight italic tracking-tight">
                      "Dominating in <span className="text-primary">Wave Optics</span>. Focus on Rotational Dynamics to maintain Elite Rank."
                    </p>
                    <Button asChild variant="link" className="p-0 h-auto text-primary text-[11px] font-black uppercase tracking-[0.2em] hover:no-underline group/btn">
                      <Link href="/dashboard/report" className="flex items-center">
                        ANALYTICS ENGINE <ChevronRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                  </div>
                </Card>

                <div className="grid grid-cols-1 gap-6">
                  <div className="bg-secondary/50 rounded-[2.5rem] p-8 flex items-center gap-8 border border-border/50 hover:bg-secondary transition-colors group">
                     <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                       <MonitorPlay className="w-8 h-8 text-primary" />
                     </div>
                     <div>
                       <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Focus Timer</p>
                       <h4 className="text-foreground font-black text-2xl tabular-nums tracking-tighter mt-1">{formatTime(liveTodayTime)}</h4>
                     </div>
                  </div>
                  <div className="bg-secondary/50 rounded-[2.5rem] p-8 flex items-center gap-8 border border-border/50 hover:bg-secondary transition-colors group">
                     <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                       <TrendingUp className="w-8 h-8 text-primary" />
                     </div>
                     <div>
                       <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Competitive Rank</p>
                       <h4 className="text-foreground font-black text-2xl italic tracking-tighter mt-1">{mockRank}</h4>
                     </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-8">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-3">
                  <Video className="w-5 h-5 text-primary" />
                  <h2 className="text-primary font-black text-[11px] uppercase tracking-[0.3em]">Master Sessions</h2>
                </div>
                <Link href="/dashboard/sessions" className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] hover:text-primary transition-colors">Library & Archive</Link>
              </div>
              
              <div className="flex gap-8 overflow-x-auto pb-10 no-scrollbar -mx-2 px-2">
                {sessionsLoading ? (
                  [1, 2].map((i) => (
                    <div key={i} className="min-w-[340px] h-[360px] p-10 bg-secondary rounded-[3rem] space-y-8">
                      <Skeleton className="aspect-video w-full rounded-[2rem]" />
                      <div className="space-y-3">
                        <Skeleton className="h-8 w-3/4 rounded-full" />
                        <Skeleton className="h-5 w-1/2 rounded-full" />
                      </div>
                      <Skeleton className="h-16 w-full rounded-2xl" />
                    </div>
                  ))
                ) : (
                  dbSessions?.map((session: any, idx) => (
                    <Card key={session.id} className={cn(
                      "min-w-[340px] md:min-w-[420px] border-none rounded-[3rem] overflow-hidden group transition-all duration-700 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] hover:-translate-y-3 hover:shadow-2xl", 
                      idx % 3 === 0 ? "bg-[#C7D2FE]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#8AC7FF]"
                    )}>
                      <CardContent className="p-10 space-y-8">
                        <Link href={`/dashboard/sessions/${session.id}`} className="block">
                          <div className="bg-white/95 rounded-[2.5rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-lg group-hover:scale-[1.03] transition-all duration-700">
                            {session.thumbnailUrl ? (
                              <Image src={session.thumbnailUrl} alt={session.title} fill className="object-cover" unoptimized />
                            ) : (
                              <Activity className="w-12 h-12 text-slate-900 opacity-20" />
                            )}
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </Link>
                        <div className="space-y-2">
                          <h4 className="font-black text-slate-900 text-3xl tracking-tighter truncate leading-none italic uppercase">{session.title}</h4>
                          <p className="text-slate-900 text-sm font-bold opacity-60 uppercase tracking-widest">Faculty: {session.tutor}</p>
                        </div>
                        <Button asChild className="w-full bg-slate-900 text-white hover:bg-slate-800 rounded-[1.5rem] h-16 font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all">
                          <Link href={`/dashboard/sessions/${session.id}`}>START LECTURE</Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-16">
            <section className="space-y-8">
              <div className="flex items-center gap-3 px-1">
                <BookMarked className="w-5 h-5 text-primary" />
                <h2 className="text-primary font-black text-[11px] uppercase tracking-[0.3em]">Active Tracks</h2>
              </div>
              <div className="grid grid-cols-1 gap-6">
                {coursesLoading ? (
                  [1, 2].map(i => (
                    <div key={i} className="h-56 p-10 bg-secondary rounded-[3rem] space-y-10">
                      <div className="space-y-3">
                        <Skeleton className="h-10 w-1/2 rounded-full" />
                        <Skeleton className="h-8 w-3/4 rounded-full" />
                      </div>
                      <Skeleton className="h-16 w-full rounded-2xl" />
                    </div>
                  ))
                ) : (
                  dbCourses?.map((course: any, idx: number) => (
                    <Card key={course.id} className="border-none rounded-[3rem] p-10 space-y-10 relative overflow-hidden group min-h-[260px] transition-all duration-500 shadow-xl hover:-translate-y-2 hover:shadow-2xl" style={{ backgroundColor: idx === 0 ? '#C7D2FE' : '#8AC7FF' }}>
                      <div className="relative z-10 space-y-3">
                        <div className="bg-slate-900/10 px-6 py-2 rounded-full inline-block">
                           <h4 className="font-black text-slate-900 text-2xl tracking-tighter uppercase italic">{course.targetExam}</h4>
                        </div>
                        <p className="text-slate-900 text-2xl font-black leading-tight tracking-tight mt-2">{course.title}</p>
                      </div>
                      <Button asChild className="w-full bg-slate-900 text-white rounded-[1.5rem] h-16 font-black uppercase tracking-widest text-xs hover:bg-slate-800 relative z-10 active:scale-95 transition-all shadow-lg">
                        <Link href={`/dashboard/courses/${course.id}`}>EXPLORE MODULE</Link>
                      </Button>
                    </Card>
                  ))
                )}
              </div>
            </section>

            <section className="space-y-8">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-primary" />
                  <h2 className="text-primary font-black text-[11px] uppercase tracking-[0.3em]">Mock Exams</h2>
                </div>
                <Link href="/dashboard/exams" className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] hover:text-primary transition-colors">Assessment Portal</Link>
              </div>
              <div className="space-y-6">
                {testsLoading ? (
                  [1, 2, 3].map(i => <Skeleton key={i} className="h-28 rounded-[2.5rem]" />)
                ) : (
                  dbTests?.map((test: any, idx) => (
                    <Link key={test.id} href="/dashboard/exams" className="block tap-highlight-none">
                      <div className={cn(
                        "rounded-[2.5rem] p-8 flex items-center justify-between gap-6 transition-all duration-500 hover:scale-[1.03] shadow-sm hover:shadow-xl", 
                        idx % 2 === 0 ? "bg-[#EE8B60]" : "bg-[#8AC7FF]"
                      )}>
                        <div className="flex items-center gap-6">
                          <div className="w-14 h-14 bg-white/20 rounded-[1.2rem] flex items-center justify-center shrink-0">
                            <FileText className="text-slate-900 w-7 h-7" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-black text-slate-900 text-lg leading-tight truncate uppercase italic tracking-tighter">{test.title}</h4>
                            <div className="flex items-center gap-4 mt-1">
                              <p className="text-slate-900 text-[9px] font-black uppercase tracking-[0.2em] opacity-60 flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5" /> {test.durationMinutes} MIN
                              </p>
                              <div className="w-1 h-1 rounded-full bg-slate-900/30" />
                              <p className="text-slate-900 text-[9px] font-black uppercase tracking-[0.2em] opacity-60">SCORE TRACKED</p>
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-6 h-6 text-slate-900/30 group-hover:text-slate-900 transition-colors" />
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

export default function StudentDashboard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Loading Environment</p>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
