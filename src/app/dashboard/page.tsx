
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
  LayoutDashboard,
  MessageSquare
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, query, limit, orderBy, doc, where } from 'firebase/firestore';
import { DailyQuiz } from '@/components/DailyQuiz';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/lib/supabase';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

function DashboardContent() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';

  const [liveTodayTime, setLiveTodayTime] = useState<number>(0);
  const [mounted, setMounted] = useState(false);
  
  // Supabase Data States
  const [sessions, setSessions] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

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

    // Fetch permanent academic data from Supabase
    fetchAcademicData();
  }, [user, authLoading, router, isAdmin, isPreview]);

  const fetchAcademicData = async () => {
    setDataLoading(true);
    try {
      const [sessionsRes, coursesRes, examsRes] = await Promise.all([
        supabase.from('sessions').select('*').order('start_time', { ascending: false }).limit(2),
        supabase.from('courses').select('*').order('created_at', { ascending: false }).limit(4),
        supabase.from('exams').select('*').order('created_at', { ascending: false }).limit(4)
      ]);
      setSessions(sessionsRes.data || []);
      setCourses(coursesRes.data || []);
      setExams(examsRes.data || []);
    } catch (e) {
      console.error("Supabase Sync Error:", e);
    } finally {
      setDataLoading(false);
    }
  };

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

  const testResultsQuery = useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'testResults'), where('userId', '==', user.uid), limit(50));
  }, [db, user?.uid]);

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
      <div className="p-6 md:p-12 space-y-12 max-w-[1440px] mx-auto w-full pb-32 animate-slide-up">
        
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <LayoutDashboard className="w-4 h-4" />
              Intelligence Feed • Supabase Persistent Data
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-headline font-black text-foreground tracking-tighter leading-none italic">
              Hello, {firstName}!
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl leading-relaxed">
              {isPreview 
                ? "Exploring the high-performance real-time environment." 
                : "Your specialized academic nodes are synchronized from the durable master database."}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-5">
            <Button asChild size="lg" className="h-16 px-12 rounded-full bg-primary text-white font-black text-sm uppercase tracking-widest shadow-[0_20px_50px_-15px_rgba(var(--primary),0.3)] hover:scale-[1.05] active:scale-0.95 transition-all duration-300 group">
              <Link href="/dashboard/sessions">
                <Rocket className="w-5 h-5 mr-3 group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
                Resume Track
              </Link>
            </Button>
            
            <Button asChild size="lg" variant="outline" className="h-16 px-12 rounded-full border-border bg-card hover:bg-secondary font-black text-sm uppercase tracking-widest transition-all shadow-sm">
              <Link href="/dashboard/chat">
                <MessageSquare className="w-5 h-5 mr-3 text-primary" />
                Faculty Hub
              </Link>
            </Button>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-16">
            
            <section className="space-y-8">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <h2 className="text-primary font-black text-[11px] uppercase tracking-[0.3em]">Core Metrics</h2>
                </div>
                <Link href="/dashboard/report" className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] hover:text-primary transition-colors">Full Report</Link>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            </section>

            <section className="space-y-8">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-3">
                  <Video className="w-5 h-5 text-primary" />
                  <h2 className="text-primary font-black text-[11px] uppercase tracking-[0.3em]">Master Sessions</h2>
                </div>
                <Link href="/dashboard/sessions" className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] hover:text-primary transition-colors">Library Hub</Link>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-8">
                {dataLoading ? (
                  [1, 2].map((i) => (
                    <div key={i} className="p-10 bg-secondary rounded-[3rem] space-y-8 animate-pulse">
                      <Skeleton className="aspect-video w-full rounded-[2rem]" />
                      <div className="space-y-3">
                        <Skeleton className="h-8 w-3/4 rounded-full" />
                        <Skeleton className="h-5 w-1/2 rounded-full" />
                      </div>
                      <Skeleton className="h-16 w-full rounded-2xl" />
                    </div>
                  ))
                ) : sessions.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic px-2">No active sessions found.</p>
                ) : (
                  sessions.map((session: any, idx) => (
                    <Card key={session.id} className={cn(
                      "border-none rounded-[3rem] overflow-hidden group transition-all duration-700 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] hover:-translate-y-3 hover:shadow-2xl h-full flex flex-col", 
                      idx % 2 === 0 ? "bg-[#C7D2FE]" : "bg-[#EE8B60]"
                    )}>
                      <CardContent className="p-8 md:p-10 space-y-8 flex flex-col h-full">
                        <Link href={`/dashboard/sessions/${session.id}`} className="block">
                          <div className="bg-white/95 rounded-[2.5rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-lg group-hover:scale-[1.03] transition-all duration-700">
                            {session.thumbnail_url ? (
                              <Image src={session.thumbnail_url} alt={session.title} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover" unoptimized />
                            ) : (
                              <Activity className="w-12 h-12 text-slate-900 opacity-20" />
                            )}
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </Link>
                        <div className="space-y-2 flex-grow">
                          <h4 className="font-black text-slate-900 text-2xl md:text-3xl tracking-tighter truncate leading-none italic uppercase">{session.title}</h4>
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
                {dataLoading ? (
                  [1, 2].map(i => (
                    <div key={i} className="h-56 p-10 bg-secondary rounded-[3rem] space-y-10">
                      <div className="space-y-3">
                        <Skeleton className="h-10 w-1/2 rounded-full" />
                        <Skeleton className="h-8 w-3/4 rounded-full" />
                      </div>
                      <Skeleton className="h-16 w-full rounded-2xl" />
                    </div>
                  ))
                ) : courses.length === 0 ? (
                   <p className="text-sm text-muted-foreground italic px-2">No courses available.</p>
                ) : (
                  courses.map((course: any, idx: number) => (
                    <Card key={course.id} className="border-none rounded-[3rem] p-8 space-y-8 relative overflow-hidden group min-h-[220px] transition-all duration-500 shadow-xl hover:-translate-y-2 hover:shadow-2xl" style={{ backgroundColor: idx % 2 === 0 ? '#C7D2FE' : '#8AC7FF' }}>
                      <div className="relative z-10 space-y-3">
                        <div className="bg-slate-900/10 px-4 py-1 rounded-full inline-block">
                           <h4 className="font-black text-slate-900 text-lg tracking-tighter uppercase italic">{course.target_exam}</h4>
                        </div>
                        <p className="text-slate-900 text-xl font-black leading-tight tracking-tight mt-2 line-clamp-2">{course.title}</p>
                      </div>
                      <Button asChild className="w-full bg-slate-900 text-white rounded-[1.2rem] h-14 font-black uppercase tracking-widest text-xs hover:bg-slate-800 relative z-10 active:scale-95 transition-all shadow-lg">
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
                <Link href="/dashboard/exams" className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] hover:text-primary transition-colors">Portal</Link>
              </div>
              <div className="space-y-4">
                {dataLoading ? (
                  [1, 2, 3].map(i => <Skeleton key={i} className="h-24 rounded-[2rem]" />)
                ) : exams.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic px-2">No exams found.</p>
                ) : (
                  exams.map((test: any, idx) => (
                    <Link key={test.id} href="/dashboard/exams" className="block tap-highlight-none">
                      <div className={cn(
                        "rounded-[2rem] p-6 flex items-center justify-between gap-4 transition-all duration-500 hover:scale-[1.03] shadow-sm hover:shadow-xl", 
                        idx % 2 === 0 ? "bg-[#EE8B60]" : "bg-[#8AC7FF]"
                      )}>
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-12 h-12 bg-white/20 rounded-[1rem] flex items-center justify-center shrink-0">
                            <FileText className="text-slate-900 w-6 h-6" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-black text-slate-900 text-base leading-tight truncate uppercase italic tracking-tighter">{test.title}</h4>
                            <div className="flex items-center gap-3 mt-1">
                              <p className="text-slate-900 text-[8px] font-black uppercase tracking-[0.2em] opacity-60 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {test.duration_minutes} MIN
                              </p>
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-900/30 group-hover:text-slate-900 transition-colors" />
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
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Loading Environment</p>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
