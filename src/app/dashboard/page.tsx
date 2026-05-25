
"use client";

import { useMemo, useEffect, useState, Suspense } from 'react';
import { TopNav } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Video, 
  MonitorPlay, 
  BookMarked,
  Loader2,
  MessageSquare,
  GraduationCap,
  BrainCircuit,
  ChevronRight,
  Target,
  ShieldCheck,
  ArrowLeft
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, query, limit, orderBy, doc, where } from 'firebase/firestore';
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

  const [mounted, setMounted] = useState(false);
  const [showQuizSelector, setShowQuizSelector] = useState(false);

  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  // REGIONAL FILTERING LOGIC - Durable fallback included
  const userNationality = (profile as any)?.nationality || 'Global';

  // Ensure regional nodes are fetched, always including 'Global' as a durable anchor
  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(
      collection(db, 'sessions'), 
      where('targetCountry', 'in', [userNationality, 'Global']),
      orderBy('createdAt', 'desc'), 
      limit(2)
    );
  }, [db, userNationality]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(
      collection(db, 'courses'), 
      where('targetCountry', 'in', [userNationality, 'Global']),
      orderBy('createdAt', 'desc'), 
      limit(3)
    );
  }, [db, userNationality]);
  
  const { data: sessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);
  const { data: courses, loading: coursesLoading } = useCollection(coursesQuery);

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
        toast({ variant: "destructive", title: "Access Revoked" });
        router.replace('/auth');
        return;
      }
      // Only redirect if onboarding is strictly false, ensuring persistence across app refreshes
      if (userData.onboardingCompleted === false && !isPreview) {
        router.replace('/auth/setup');
        return;
      }
    }
  }, [profile, profileLoading, router, toast, isPreview]);

  const firstName = useMemo(() => {
    const name = (profile as any)?.displayName || user?.displayName || 'Student';
    return name.split(' ')[0];
  }, [profile, user?.displayName]);

  const isSuperAdmin = user?.email === "emr09147@gmail.com";

  if (!mounted || authLoading || !user) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex-1 flex flex-col w-full max-w-full overflow-x-hidden min-h-screen">
      <TopNav title={isPreview ? "Superuser Preview" : "Academy Feed"} />
      <DailyQuiz />
      <QuizSelector open={showQuizSelector} onOpenChange={setShowQuizSelector} />
      
      {isSuperAdmin && isPreview && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top-4 duration-500">
           <Button 
            onClick={() => router.push('/admin')}
            className="h-14 px-8 rounded-full bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-[0_20px_50px_-10px_rgba(var(--primary),0.5)] border-none gap-3 group"
           >
             <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> RETURN TO SUPERUSER
           </Button>
        </div>
      )}

      <main className="p-4 md:p-12 space-y-12 md:space-y-16 max-w-[1600px] mx-auto w-full pb-32 animate-slide-up overflow-x-hidden">
        
        {isSuperAdmin && !isPreview && (
          <div className="bg-slate-900 border border-white/10 p-6 md:p-8 rounded-[2.5rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -mr-32 -mt-32 animate-pulse" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 md:gap-6">
                <div className="w-14 h-14 md:w-16 md:h-16 bg-primary rounded-2xl md:rounded-3xl flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform">
                  <ShieldCheck className="w-7 h-7 md:w-8 md:h-8 text-white" />
                </div>
                <div className="space-y-0.5">
                  <h2 className="text-xl md:text-2xl font-black text-white italic uppercase tracking-tight">Superuser Logic Node</h2>
                  <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Authorized Cloud Hub Active</p>
                </div>
              </div>
              <Button asChild size="lg" className="w-full md:w-auto h-14 md:h-16 px-10 rounded-2xl bg-white text-slate-900 hover:bg-primary hover:text-white font-black uppercase tracking-widest text-[10px] transition-all shadow-xl group/btn">
                <Link href="/admin">
                  ACCESS SUPERUSER <ChevronRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>
          </div>
        )}

        <section className="flex flex-col xl:flex-row xl:items-end justify-between gap-10">
          <div className="space-y-4 md:space-y-6">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/10 rounded-full text-primary font-black uppercase tracking-[0.3em] text-[9px] md:text-[10px]">
              <Target className="w-3.5 h-3.5" />
              Regional Hub Active: {userNationality}
            </div>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-headline font-black text-foreground tracking-tighter leading-[0.9] italic uppercase">
              Greetings,<br />{firstName}!
            </h1>
            <p className="text-muted-foreground text-lg md:text-2xl font-medium max-w-3xl leading-relaxed opacity-80">
              Your specialized {(profile as any)?.preparationLevel || 'academic'} track is synchronized.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 md:gap-5 w-full xl:w-auto">
            <Button size="lg" onClick={() => setShowQuizSelector(true)} className="h-16 md:h-20 px-8 md:px-12 rounded-[1.8rem] md:rounded-[2rem] bg-primary text-white font-black text-xs md:text-sm uppercase tracking-widest shadow-xl hover:scale-[1.03] transition-all duration-500 group">
              <BrainCircuit className="w-5 h-5 md:w-6 md:h-6 mr-3 group-hover:rotate-12 transition-transform" />
              Intelligence Forge
            </Button>
            <Button asChild size="lg" variant="outline" className="h-16 md:h-20 px-8 md:px-12 rounded-[1.8rem] md:rounded-[2rem] border-border bg-card hover:bg-secondary font-black text-xs md:text-sm uppercase tracking-widest transition-all duration-300">
              <Link href="/dashboard/chat">
                <MessageSquare className="w-5 h-5 md:w-6 md:h-6 mr-3 text-primary" />
                Faculty Bridge
              </Link>
            </Button>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
          <div className="lg:col-span-8 space-y-12 md:space-y-16">
            <section className="space-y-8 md:space-y-10">
              <div className="flex items-center gap-4 px-2">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Video className="w-5 h-5" />
                </div>
                <h2 className="text-foreground font-black text-[10px] md:text-[11px] uppercase tracking-[0.4em]">Proprietary Masterclasses</h2>
              </div>
              
              {sessionsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                   {[1,2].map(i => <Skeleton className="aspect-video rounded-[2.5rem] md:rounded-[3.5rem]" key={i} />)}
                </div>
              ) : !sessions || sessions.length === 0 ? (
                <div className="py-16 md:py-20 text-center space-y-6 opacity-20 bg-secondary/30 rounded-[2.5rem] md:rounded-[3rem] border-2 border-dashed border-border flex flex-col items-center">
                   <MonitorPlay className="w-12 h-12 md:w-16 md:h-16" />
                   <p className="text-lg md:text-xl font-black uppercase italic">No regional sessions anchored</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                  {sessions.map((session: any, idx) => (
                    <Card key={session.id} className={cn("border-none rounded-[2.5rem] md:rounded-[3.5rem] overflow-hidden group transition-all duration-700 hover:-translate-y-2 shadow-sm hover:shadow-2xl", idx % 2 === 0 ? "bg-[#8AC7FF]" : "bg-[#EE8B60]")}>
                      <CardContent className="p-8 md:p-10 space-y-6 md:space-y-8 flex flex-col h-full">
                        <div className="aspect-video relative rounded-[1.8rem] md:rounded-[2rem] overflow-hidden shadow-2xl">
                          <Image src={session.thumbnail || 'https://picsum.photos/seed/vid/400/250'} alt={session.title} fill className="object-cover" unoptimized />
                        </div>
                        <div className="flex-grow space-y-2">
                           <h4 className="font-black text-slate-900 text-2xl md:text-3xl tracking-tighter leading-tight italic uppercase line-clamp-2">{session.title}</h4>
                           <p className="text-slate-900/60 text-[9px] font-black uppercase tracking-widest">Authorized Faculty Node</p>
                        </div>
                        <Button asChild className="w-full bg-slate-900 text-white rounded-[1.5rem] md:rounded-[1.8rem] h-14 md:h-16 font-black uppercase tracking-widest text-[10px] shadow-xl transition-all">
                          <Link href={`/dashboard/sessions/${session.id}`}>ESTABLISH LINK</Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="lg:col-span-4 space-y-12 md:space-y-16">
            <section className="space-y-8 md:space-y-10">
              <div className="flex items-center gap-4 px-2">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <BookMarked className="w-5 h-5" />
                </div>
                <h2 className="text-foreground font-black text-[10px] md:text-[11px] uppercase tracking-[0.4em]">Academy Tracks</h2>
              </div>
              
              <div className="space-y-4 md:space-y-6">
                {coursesLoading ? (
                   [1,2,3].map(i => <Skeleton className="h-40 rounded-[2.5rem] md:rounded-[3.5rem]" key={i} />)
                ) : !courses || courses.length === 0 ? (
                  <div className="p-8 text-center opacity-20 border-2 border-dashed border-border rounded-3xl">
                     <p className="text-xs font-bold uppercase">No tracks discovered</p>
                  </div>
                ) : courses?.map((course: any, idx) => (
                  <Card 
                    key={course.id} 
                    className={cn(
                      "border-none rounded-[2.5rem] md:rounded-[3.5rem] p-8 md:p-10 space-y-4 md:space-y-6 group cursor-pointer transition-all duration-500 hover:shadow-2xl relative overflow-hidden",
                      idx % 3 === 0 ? "bg-[#C7D2FE]" : idx % 3 === 1 ? "bg-[#8AC7FF]" : "bg-[#FDE68A]"
                    )}
                    onClick={() => router.push(`/dashboard/courses/${course.id}`)}
                  >
                    <div className="flex justify-between items-start">
                       <div className="w-14 h-14 md:w-16 md:h-16 bg-white/30 rounded-2xl flex items-center justify-center shadow-inner">
                          <GraduationCap className="w-7 h-7 md:w-8 md:h-8 text-slate-900" />
                       </div>
                       <div className="bg-slate-900/10 px-3 py-1 rounded-full text-[8px] md:text-[9px] font-black uppercase text-slate-900">{course.genre || 'Physics'}</div>
                    </div>
                    <h4 className="text-slate-900 text-xl md:text-2xl font-black italic uppercase tracking-tighter line-clamp-2">{course.title}</h4>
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
