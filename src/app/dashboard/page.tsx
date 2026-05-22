
"use client";

import { useMemo, useEffect, useState, Suspense } from 'react';
import { TopNav } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Video, 
  Sparkles, 
  MonitorPlay, 
  Rocket, 
  BookMarked,
  Loader2,
  TrendingUp,
  LayoutDashboard,
  MessageSquare,
  GraduationCap,
  BrainCircuit,
  Heart
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, query, limit, orderBy, doc } from 'firebase/firestore';
import { DailyQuiz } from '@/components/DailyQuiz';
import { QuizSelector } from '@/components/QuizSelector';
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
  const [showQuizSelector, setShowQuizSelector] = useState(false);

  // Optimized Durable Real-time Listeners
  const sessionsQuery = useMemo(() => db ? query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(2)) : null, [db]);
  const coursesQuery = useMemo(() => db ? query(collection(db, 'courses'), orderBy('createdAt', 'desc'), limit(4)) : null, [db]);
  const examsQuery = useMemo(() => db ? query(collection(db, 'exams'), orderBy('createdAt', 'desc'), limit(4)) : null, [db]);

  const { data: sessions, loading: sessionsLoading } = useCollection(sessionsQuery);
  const { data: courses, loading: coursesLoading } = useCollection(coursesQuery);
  const { data: exams, loading: examsLoading } = useCollection(examsQuery);

  const dataLoading = sessionsLoading || coursesLoading || examsLoading;

  const isAdmin = useMemo(() => user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase()), [user?.email]);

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

  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    if (profile && (profile as any).dailyTimeSeconds !== undefined) {
      setLiveTodayTime((profile as any).dailyTimeSeconds);
    }
  }, [profile]);

  useEffect(() => {
    const timer = setInterval(() => setLiveTodayTime(prev => prev + 1), 1000);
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

  if (authLoading || (isAdmin && !isPreview)) {
    return null;
  }

  if (!user) return null;

  return (
    <>
      <TopNav title={isPreview ? "Preview Hub" : "Knowledge Base"} />
      <DailyQuiz />
      <QuizSelector open={showQuizSelector} onOpenChange={setShowQuizSelector} />
      
      <div className="p-6 md:p-12 space-y-12 max-w-[1440px] mx-auto w-full pb-32 animate-slide-up">
        
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <LayoutDashboard className="w-4 h-4" />
              Comprehensive Academy Feed
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-headline font-black text-foreground tracking-tighter leading-none italic">
              Hello, {firstName}!
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl leading-relaxed">
              Your specialized academic tracks for Science, Humanities, and Commerce are ready for exploration.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-5">
            <Button size="lg" onClick={() => setShowQuizSelector(true)} className="h-16 px-12 rounded-full bg-primary text-white font-black text-sm uppercase tracking-widest shadow-xl hover:scale-[1.05] transition-all duration-300">
              <BrainCircuit className="w-5 h-5 mr-3" />
              Start Assessment
            </Button>
            <Button asChild size="lg" variant="outline" className="h-16 px-12 rounded-full border-border bg-card hover:bg-secondary font-black text-sm uppercase tracking-widest transition-all">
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
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-secondary/50 rounded-[2.5rem] p-8 flex items-center gap-8 border border-border/50">
                   <MonitorPlay className="w-8 h-8 text-primary" />
                   <div>
                     <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Daily Study Timer</p>
                     <h4 className="text-foreground font-black text-2xl tracking-tighter mt-1">{formatTime(liveTodayTime)}</h4>
                   </div>
                </div>
                <div className="bg-secondary/50 rounded-[2.5rem] p-8 flex items-center gap-8 border border-border/50">
                   <TrendingUp className="w-8 h-8 text-primary" />
                   <div>
                     <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Global Rank</p>
                     <h4 className="text-foreground font-black text-2xl italic tracking-tighter mt-1">#1,204</h4>
                   </div>
                </div>
              </div>
            </section>

            <section className="space-y-8">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-3">
                  <Video className="w-5 h-5 text-primary" />
                  <h2 className="text-primary font-black text-[11px] uppercase tracking-[0.3em]">Recent Masterclasses</h2>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {dataLoading ? [1,2].map(i => <Skeleton key={i} className="aspect-video rounded-[3rem]" />) : sessions?.length === 0 ? (
                  <div className="col-span-full py-12 text-center opacity-30 italic font-medium">No live sessions recorded yet.</div>
                ) : sessions?.map((session: any, idx) => (
                  <Card key={session.id} className={cn("border-none rounded-[3rem] overflow-hidden group transition-all duration-700 hover:-translate-y-3", idx % 2 === 0 ? "bg-[#C7D2FE]" : "bg-[#EE8B60]")}>
                    <CardContent className="p-8 md:p-10 flex flex-col h-full space-y-6">
                      <div className="aspect-video relative rounded-[2rem] overflow-hidden">
                        <Image src={session.thumbnailUrl || 'https://picsum.photos/seed/vid/400/250'} alt={session.title} fill className="object-cover" unoptimized />
                      </div>
                      <h4 className="font-black text-slate-900 text-2xl tracking-tighter truncate leading-none italic uppercase">{session.title}</h4>
                      <Button asChild className="w-full bg-slate-900 text-white rounded-[1.5rem] h-14 font-black uppercase text-xs">
                        <Link href={`/dashboard/sessions/${session.id}`}>START LECTURE</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-12">
            <section className="space-y-6">
               <div className="flex items-center gap-3 px-1">
                  <Heart className="w-5 h-5 text-primary" />
                  <h2 className="text-primary font-black text-[11px] uppercase tracking-[0.3em]">Philanthropy</h2>
               </div>
               <Card className="border-none rounded-[2.5rem] bg-slate-900 p-8 space-y-6 shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-primary/40 transition-colors" />
                  <div className="space-y-4 relative z-10">
                     <h4 className="text-2xl font-black italic uppercase text-white tracking-tighter leading-tight">Support Our Academy</h4>
                     <p className="text-slate-400 text-sm font-medium leading-relaxed">Your contribution fuels specialized physics education for the next generation.</p>
                     <Button asChild className="w-full h-14 rounded-2xl bg-primary text-white hover:bg-primary/90 font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all">
                        <Link href="/dashboard/donate">MAKE A DIFFERENCE</Link>
                     </Button>
                  </div>
               </Card>
            </section>

            <section className="space-y-8">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-3">
                  <BookMarked className="w-5 h-5 text-primary" />
                  <h2 className="text-primary font-black text-[11px] uppercase tracking-[0.3em]">Academic Tracks</h2>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6">
                {dataLoading ? [1,2].map(i => <Skeleton key={i} className="h-40 rounded-[2.5rem]" />) : courses?.length === 0 ? (
                  <div className="py-12 text-center opacity-30 italic font-medium">No modules discovered in library.</div>
                ) : courses?.map((course: any, idx) => (
                  <Card key={course.id} className="border-none rounded-[3rem] p-8 space-y-6 group" style={{ backgroundColor: idx % 2 === 0 ? '#C7D2FE' : '#8AC7FF' }}>
                    <div className="flex justify-between items-start">
                       <h4 className="font-black text-slate-900 text-lg uppercase italic">{course.genre}</h4>
                       <GraduationCap className="w-5 h-5 text-slate-900 opacity-20" />
                    </div>
                    <p className="text-slate-900 text-xl font-black leading-tight line-clamp-2">{course.courseName}</p>
                    <Button asChild className="w-full bg-slate-900 text-white rounded-[1.2rem] h-12 font-black uppercase text-[10px]">
                      <Link href={`/dashboard/courses/${course.id}`}>EXPLORE</Link>
                    </Button>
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

export default function StudentDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <DashboardContent />
    </Suspense>
  );
}
