
"use client";

import { useMemo, useEffect, useState, Suspense } from 'react';
import { TopNav } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Video, 
  Sparkles, 
  MonitorPlay, 
  BookMarked,
  Loader2,
  TrendingUp,
  MessageSquare,
  GraduationCap,
  BrainCircuit,
  Heart,
  ChevronRight,
  Target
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
import { useToast } from '@/hooks/use-toast';

function DashboardContent() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';

  const [liveTodayTime, setLiveTodayTime] = useState<number>(0);
  const [mounted, setMounted] = useState(false);
  const [showQuizSelector, setShowQuizSelector] = useState(false);

  // 1. Durable Real-time Listeners from Firestore
  const sessionsQuery = useMemo(() => db ? query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(2)) : null, [db]);
  const coursesQuery = useMemo(() => db ? query(collection(db, 'courses'), orderBy('createdAt', 'desc'), limit(3)) : null, [db]);
  
  const { data: sessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);
  const { data: courses, loading: coursesLoading } = useCollection(coursesQuery);

  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  useEffect(() => {
    setMounted(true);
    if (!authLoading && !user) {
      router.replace('/auth');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!profileLoading && profile) {
      const userData = profile as any;
      if (userData.banned) {
        toast({ variant: "destructive", title: "Access Revoked", description: "This node is sanctioned." });
        router.replace('/auth');
        return;
      }
      // Redirect Admins/Teachers to their hub
      const role = userData.role || 'student';
      if ((role === 'admin' || role === 'superadmin' || role === 'teacher') && !isPreview) {
        router.replace('/admin');
        return;
      }
      // Check onboarding
      if (!userData.displayName || !userData.nationality) {
        router.replace('/auth/setup');
        return;
      }
      if (userData.dailyTimeSeconds !== undefined) {
        setLiveTodayTime(userData.dailyTimeSeconds);
      }
    }
  }, [profile, profileLoading, router, toast, isPreview]);

  // Time tracker logic
  useEffect(() => {
    const timer = setInterval(() => setLiveTodayTime(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const firstName = useMemo(() => {
    return (profile as any)?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'Student';
  }, [profile, user?.displayName]);

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = Math.floor(totalSeconds % 60);
    return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
  };

  if (!mounted || authLoading || !user) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex-1 flex flex-col">
      <TopNav title={isPreview ? "Preview Mode" : "Academy Feed"} />
      <DailyQuiz />
      <QuizSelector open={showQuizSelector} onOpenChange={setShowQuizSelector} />
      
      <main className="p-6 md:p-12 space-y-16 max-w-[1600px] mx-auto w-full pb-32 animate-slide-up">
        
        {/* Welcome Section */}
        <section className="flex flex-col xl:flex-row xl:items-end justify-between gap-10">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/10 rounded-full text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Target className="w-4 h-4" />
              Intelligence Hub Active
            </div>
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-headline font-black text-foreground tracking-tighter leading-[0.9] italic uppercase">
              Greetings,<br />{firstName}!
            </h1>
            <p className="text-muted-foreground text-xl md:text-2xl font-medium max-w-3xl leading-relaxed opacity-80">
              Welcome to the elite core of Viswam Physics. Your specialized academic tracks are synchronized for the current cycle.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-5">
            <Button size="lg" onClick={() => setShowQuizSelector(true)} className="h-20 px-12 rounded-[2rem] bg-primary text-white font-black text-sm uppercase tracking-widest shadow-[0_20px_50px_-10px_rgba(var(--primary),0.3)] hover:scale-[1.05] transition-all duration-500 group">
              <BrainCircuit className="w-6 h-6 mr-3 group-hover:rotate-12 transition-transform" />
              Begin Intelligence Forge
            </Button>
            <Button asChild size="lg" variant="outline" className="h-20 px-12 rounded-[2rem] border-border bg-card hover:bg-secondary font-black text-sm uppercase tracking-widest transition-all duration-300">
              <Link href="/dashboard/chat">
                <MessageSquare className="w-6 h-6 mr-3 text-primary" />
                Faculty Bridge
              </Link>
            </Button>
          </div>
        </section>

        {/* Analytics Hub */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="rounded-[3rem] bg-card border-none p-10 flex items-center gap-8 shadow-sm group hover:shadow-xl transition-all duration-500 overflow-hidden relative">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
             <div className="w-20 h-20 rounded-[1.5rem] bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner shrink-0 relative z-10">
                <MonitorPlay className="w-10 h-10" />
             </div>
             <div className="relative z-10">
               <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.3em]">Session Timer</p>
               <h4 className="text-foreground font-black text-3xl tracking-tighter mt-1 tabular-nums">{formatTime(liveTodayTime)}</h4>
             </div>
          </Card>
          
          <Card className="rounded-[3rem] bg-card border-none p-10 flex items-center gap-8 shadow-sm group hover:shadow-xl transition-all duration-500 overflow-hidden relative">
             <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
             <div className="w-20 h-20 rounded-[1.5rem] bg-amber-500/10 flex items-center justify-center text-amber-600 group-hover:bg-amber-500 group-hover:text-white transition-all duration-500 shadow-inner shrink-0 relative z-10">
                <TrendingUp className="w-10 h-10" />
             </div>
             <div className="relative z-10">
               <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.3em]">Global Ranking</p>
               <h4 className="text-foreground font-black text-3xl italic tracking-tighter mt-1">#1,204</h4>
             </div>
          </Card>

          <Card className="rounded-[3rem] bg-slate-900 border-none p-10 flex items-center justify-between shadow-2xl group hover:scale-[1.02] transition-all duration-500 overflow-hidden relative">
             <div className="absolute inset-0 shimmer opacity-10" />
             <div className="flex items-center gap-8 relative z-10">
                <div className="w-20 h-20 rounded-[1.5rem] bg-white/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-500">
                  <Heart className="w-10 h-10 fill-primary" />
                </div>
                <div>
                   <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Philanthropy</p>
                   <h4 className="text-white font-black text-2xl italic tracking-tighter mt-1 uppercase">Donate Us</h4>
                </div>
             </div>
             <Button asChild size="icon" className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-white shadow-xl relative z-10">
                <Link href="/dashboard/donate"><ChevronRight className="w-8 h-8" /></Link>
             </Button>
          </Card>
        </section>

        {/* Content Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-16">
            
            {/* Masterclasses */}
            <section className="space-y-10">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <Video className="w-5 h-5" />
                  </div>
                  <h2 className="text-foreground font-black text-[11px] uppercase tracking-[0.4em]">Proprietary Masterclasses</h2>
                </div>
                <Button asChild variant="link" className="text-primary font-black text-[10px] uppercase tracking-[0.2em] group">
                  <Link href="/dashboard/sessions">View Library <ChevronRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" /></Link>
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {(sessionsLoading || profileLoading) ? [1,2].map(i => <Skeleton key={i} className="aspect-video rounded-[3.5rem]" />) : (sessions?.length === 0) ? (
                  <div className="col-span-full py-20 text-center opacity-30 italic font-medium bg-secondary/30 rounded-[3.5rem] border-2 border-dashed border-border">No live sessions recorded yet.</div>
                ) : sessions?.map((session: any, idx) => (
                  <Card key={session.id} className={cn("border-none rounded-[3.5rem] overflow-hidden group transition-all duration-700 hover:-translate-y-4 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] hover:shadow-2xl", idx % 2 === 0 ? "bg-[#8AC7FF]" : "bg-[#EE8B60]")}>
                    <CardContent className="p-0 flex flex-col h-full">
                      <div className="p-8 md:p-10 space-y-8 flex flex-col h-full">
                        <div className="aspect-video relative rounded-[2.5rem] overflow-hidden shadow-2xl group-hover:scale-[1.02] transition-transform duration-700">
                          <Image src={session.thumbnailUrl || 'https://picsum.photos/seed/vid/400/250'} alt={session.title} fill className="object-cover transition-transform duration-1000 group-hover:scale-110" unoptimized />
                          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="flex-grow space-y-3">
                           <h4 className="font-black text-slate-900 text-3xl tracking-tighter leading-tight italic uppercase line-clamp-2">{session.title}</h4>
                           <p className="text-slate-900/60 text-[10px] font-black uppercase tracking-widest">Master Instructor Node</p>
                        </div>
                        <Button asChild className="w-full bg-slate-900 text-white rounded-[1.8rem] h-16 font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all">
                          <Link href={`/dashboard/sessions/${session.id}`}>ESTABLISH LINK</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-16">
            {/* Tracks Module */}
            <section className="space-y-10">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <BookMarked className="w-5 h-5" />
                  </div>
                  <h2 className="text-foreground font-black text-[11px] uppercase tracking-[0.4em]">Academy Tracks</h2>
                </div>
              </div>
              
              <div className="space-y-6">
                {(coursesLoading || profileLoading) ? [1,2,3].map(i => <Skeleton key={i} className="h-44 rounded-[3.5rem]" />) : (courses?.length === 0) ? (
                  <div className="py-20 text-center opacity-30 italic font-medium bg-secondary/30 rounded-[3.5rem] border-2 border-dashed border-border">No modules discovered in library.</div>
                ) : courses?.map((course: any, idx) => (
                  <Card 
                    key={course.id} 
                    className={cn(
                      "border-none rounded-[3.5rem] p-10 space-y-6 group cursor-pointer transition-all duration-500 hover:shadow-2xl hover:-translate-x-2 relative overflow-hidden",
                      idx % 3 === 0 ? "bg-[#C7D2FE]" : idx % 3 === 1 ? "bg-[#8AC7FF]" : "bg-[#FDE68A]"
                    )}
                    onClick={() => router.push(`/dashboard/courses/${course.id}`)}
                  >
                    <div className="flex justify-between items-start relative z-10">
                       <div className="w-16 h-16 bg-white/30 rounded-2xl flex items-center justify-center shadow-inner">
                          <GraduationCap className="w-8 h-8 text-slate-900" />
                       </div>
                       <div className="bg-slate-900/10 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-tighter text-slate-900">{course.genre}</div>
                    </div>
                    <div className="space-y-2 relative z-10">
                       <h4 className="text-slate-900 text-2xl font-black leading-tight line-clamp-2 italic uppercase tracking-tighter">{course.courseName}</h4>
                       <p className="text-slate-900/50 text-[10px] font-black uppercase tracking-widest">Premium Learning Node</p>
                    </div>
                    <div className="pt-4 border-t border-slate-900/10 flex justify-end relative z-10">
                       <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                          <ChevronRight className="w-6 h-6" />
                       </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function StudentDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>}>
      <DashboardContent />
    </Suspense>
  );
}
