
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
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <TopNav title={isPreview ? "Preview Mode" : "Dashboard"} />
      <DailyQuiz />
      <div className="p-6 md:p-12 space-y-12 max-w-7xl mx-auto w-full pb-32 animate-in fade-in duration-700">
        
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-[10px]">
              <LayoutDashboard className="w-3 h-3" />
              Welcome Back
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline font-black text-foreground tracking-tighter leading-none">
              Hello, {firstName}!
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-xl">
              {isPreview 
                ? "You are viewing the dashboard as a student." 
                : "Your physics journey continues. You've completed 85% of this week's goals."}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg" className="h-16 px-10 rounded-full bg-primary text-white font-black text-sm uppercase tracking-widest shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all group">
              <Link href="/dashboard/sessions">
                <Rocket className="w-5 h-5 mr-3 group-hover:animate-bounce" />
                Resume Learning
              </Link>
            </Button>
            
            {isAdmin && (
              <Button asChild size="lg" variant="outline" className="h-16 px-10 rounded-full border-cyan-500/20 text-cyan-500 hover:bg-cyan-500/5 font-black text-sm uppercase tracking-widest transition-all">
                <Link href="/admin">
                  <ShieldCheck className="w-5 h-5 mr-3" />
                  Superuser Portal
                </Link>
              </Button>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-12">
            
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h2 className="text-primary font-black text-[10px] uppercase tracking-[0.2em]">Personalized Insights</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-card border border-border rounded-[2.5rem] p-8 flex flex-col justify-between shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-primary/10 transition-colors" />
                  <div className="space-y-4 relative z-10">
                    <p className="text-lg text-foreground font-bold leading-relaxed">
                      "You're excelling in <span className="text-primary">Physics Fundamentals</span>. Maintain this rank with daily practice."
                    </p>
                    <Button asChild variant="link" className="p-0 h-auto text-primary text-[10px] font-black uppercase tracking-widest hover:no-underline group/btn">
                      <Link href="/dashboard/report" className="flex items-center">
                        Full Analytics <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                  </div>
                </Card>

                <div className="grid grid-cols-1 gap-4">
                  <div className="bg-secondary/50 rounded-[2rem] p-6 flex items-center gap-6 border border-border/50">
                     <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                       <MonitorPlay className="w-7 h-7 text-primary" />
                     </div>
                     <div>
                       <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Active Today</p>
                       <h4 className="text-foreground font-black text-xl tabular-nums">{formatTime(liveTodayTime)}</h4>
                     </div>
                  </div>
                  <div className="bg-secondary/50 rounded-[2rem] p-6 flex items-center gap-6 border border-border/50">
                     <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                       <TrendingUp className="w-7 h-7 text-primary" />
                     </div>
                     <div>
                       <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Global Rank</p>
                       <h4 className="text-foreground font-black text-xl italic">{mockRank}</h4>
                     </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-primary" />
                  <h2 className="text-primary font-black text-[10px] uppercase tracking-[0.2em]">Recent Sessions</h2>
                </div>
                <Link href="/dashboard/sessions" className="text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors">View Library</Link>
              </div>
              
              <div className="flex gap-6 overflow-x-auto pb-6 no-scrollbar">
                {sessionsLoading ? (
                  [1, 2].map((i) => (
                    <div key={i} className="min-w-[340px] h-[320px] p-8 bg-secondary rounded-[2.5rem] space-y-6">
                      <Skeleton className="aspect-video w-full rounded-[1.8rem]" />
                      <div className="space-y-2">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                      <Skeleton className="h-14 w-full rounded-2xl" />
                    </div>
                  ))
                ) : (
                  dbSessions?.map((session: any, idx) => (
                    <Card key={session.id} className={cn(
                      "min-w-[340px] md:min-w-[400px] border-none rounded-[2.5rem] overflow-hidden group transition-all duration-500 shadow-xl shadow-black/5", 
                      idx % 3 === 0 ? "bg-[#C7D2FE]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#8AC7FF]"
                    )}>
                      <CardContent className="p-8 space-y-6">
                        <Link href={`/dashboard/sessions/${session.id}`} className="block">
                          <div className="bg-white/90 rounded-[1.8rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-lg group-hover:scale-[1.02] transition-transform duration-500">
                            {session.thumbnailUrl ? (
                              <Image src={session.thumbnailUrl} alt={session.title} fill className="object-cover" unoptimized />
                            ) : (
                              <Activity className="w-10 h-10 text-slate-900 opacity-20" />
                            )}
                          </div>
                        </Link>
                        <div className="space-y-1">
                          <h4 className="font-black text-slate-900 text-2xl tracking-tight truncate leading-none">{session.title}</h4>
                          <p className="text-slate-900 text-sm font-bold opacity-60">By {session.tutor}</p>
                        </div>
                        <Button asChild className="w-full bg-slate-900 text-white hover:bg-slate-800 rounded-2xl h-14 font-black uppercase tracking-widest text-xs">
                          <Link href={`/dashboard/sessions/${session.id}`}>Watch Lecture</Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-12">
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-primary" />
                <h2 className="text-primary font-black text-[10px] uppercase tracking-[0.2em]">Active Tracks</h2>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {coursesLoading ? (
                  [1, 2].map(i => (
                    <div key={i} className="h-48 p-8 bg-secondary rounded-[2.5rem] space-y-10">
                      <div className="space-y-2">
                        <Skeleton className="h-8 w-1/2 rounded-full" />
                        <Skeleton className="h-6 w-3/4" />
                      </div>
                      <Skeleton className="h-14 w-full rounded-2xl" />
                    </div>
                  ))
                ) : (
                  dbCourses?.map((course: any, idx: number) => (
                    <Card key={course.id} className="border-none rounded-[2.5rem] p-8 space-y-10 relative overflow-hidden group min-h-[220px] transition-all shadow-xl shadow-black/5" style={{ backgroundColor: idx === 0 ? '#C7D2FE' : '#8AC7FF' }}>
                      <div className="relative z-10 space-y-2">
                        <div className="bg-slate-900/5 px-4 py-1.5 rounded-full inline-block">
                           <h4 className="font-black text-slate-900 text-xl tracking-tight uppercase italic">{course.targetExam}</h4>
                        </div>
                        <p className="text-slate-900 text-xl font-black leading-tight truncate">{course.title}</p>
                      </div>
                      <Button asChild className="w-full bg-slate-900 text-white rounded-2xl h-14 font-black uppercase tracking-widest text-xs hover:bg-slate-800 relative z-10">
                        <Link href={`/dashboard/courses/${course.id}`}>View Details</Link>
                      </Button>
                    </Card>
                  ))
                )}
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <h2 className="text-primary font-black text-[10px] uppercase tracking-[0.2em]">Latest Exams</h2>
                </div>
                <Link href="/dashboard/exams" className="text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:text-foreground">Full List</Link>
              </div>
              <div className="space-y-4">
                {testsLoading ? (
                  [1, 2, 3].map(i => <Skeleton key={i} className="h-24 rounded-[2rem]" />)
                ) : (
                  dbTests?.map((test: any, idx) => (
                    <Link key={test.id} href="/dashboard/exams" className="block">
                      <div className={cn(
                        "rounded-[2rem] p-6 flex items-center justify-between gap-4 transition-all hover:scale-[1.02] shadow-sm", 
                        idx % 2 === 0 ? "bg-[#EE8B60]" : "bg-[#8AC7FF]"
                      )}>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                            <FileText className="text-slate-900 w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-black text-slate-900 text-base leading-tight truncate">{test.title}</h4>
                            <p className="text-slate-900 text-[10px] font-bold uppercase tracking-widest opacity-60 flex items-center gap-1.5">
                              <Clock className="w-3 h-3" /> {test.durationMinutes} Min
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-900/40" />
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
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>}>
      <DashboardContent />
    </Suspense>
  );
}
