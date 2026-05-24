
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
  Inbox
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

  const [mounted, setMounted] = useState(false);
  const [showQuizSelector, setShowQuizSelector] = useState(false);

  // 1. Durable Real-time Listeners from Firestore
  const sessionsQuery = useMemo(() => db ? query(collection(db, 'sessions'), orderBy('createdAt', 'desc'), limit(2)) : null, [db]);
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
      
      const role = userData.role || 'student';
      // AUTOMATIC REDIRECTION FOR FACULTY/ADMIN
      if ((role === 'admin' || role === 'superadmin' || role === 'teacher') && !isPreview) {
        router.replace('/admin');
        return;
      }

      if (!userData.displayName || !userData.nationality) {
        router.replace('/auth/setup');
        return;
      }
    }
  }, [profile, profileLoading, router, toast, isPreview]);

  const firstName = useMemo(() => {
    return (profile as any)?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'Student';
  }, [profile, user?.displayName]);

  if (!mounted || authLoading || !user) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex-1 flex flex-col">
      <TopNav title={isPreview ? "Preview Mode" : "Academy Feed"} />
      <DailyQuiz />
      <QuizSelector open={showQuizSelector} onOpenChange={setShowQuizSelector} />
      
      <main className="p-6 md:p-12 space-y-16 max-w-[1600px] mx-auto w-full pb-32 animate-slide-up">
        
        {isPreview && (
          <div className="bg-primary text-white p-6 rounded-[2rem] flex items-center justify-between shadow-2xl shadow-primary/20">
             <div className="flex items-center gap-4">
                <ShieldCheck className="w-8 h-8" />
                <div>
                   <p className="font-black uppercase tracking-widest text-xs">Simulated Environment</p>
                   <p className="text-[10px] opacity-70 uppercase font-bold">You are viewing the dashboard as a standardized student node.</p>
                </div>
             </div>
             <Button onClick={() => router.push('/admin')} variant="secondary" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-10">Exit Preview</Button>
          </div>
        )}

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
              Your specialized academic tracks are synchronized for the current cycle. Explore your authorized content nodes below.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-5">
            <Button size="lg" onClick={() => setShowQuizSelector(true)} className="h-20 px-12 rounded-[2rem] bg-primary text-white font-black text-sm uppercase tracking-widest shadow-xl hover:scale-[1.05] transition-all duration-500 group">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-16">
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
              
              {sessionsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   {[1,2].map(i => <Skeleton key={i} className="aspect-video rounded-[3.5rem]" />)}
                </div>
              ) : !sessions || sessions.length === 0 ? (
                <div className="py-20 text-center space-y-6 opacity-20 bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border flex flex-col items-center">
                   <MonitorPlay className="w-16 h-16" />
                   <p className="text-xl font-black uppercase italic">No sessions anchored in hub</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {sessions.map((session: any, idx) => (
                    <Card key={session.id} className={cn("border-none rounded-[3.5rem] overflow-hidden group transition-all duration-700 hover:-translate-y-4 shadow-sm hover:shadow-2xl", idx % 2 === 0 ? "bg-[#8AC7FF]" : "bg-[#EE8B60]")}>
                      <CardContent className="p-0 flex flex-col h-full">
                        <div className="p-8 md:p-10 space-y-8 flex flex-col h-full">
                          <div className="aspect-video relative rounded-[2.5rem] overflow-hidden shadow-2xl">
                            <Image src={session.thumbnail || 'https://picsum.photos/seed/vid/400/250'} alt={session.title} fill className="object-cover transition-transform duration-1000 group-hover:scale-110" unoptimized />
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
              )}
            </section>
          </div>

          <div className="lg:col-span-4 space-y-16">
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
                {coursesLoading ? (
                   [1,2,3].map(i => <Skeleton key={i} className="h-44 rounded-[3.5rem]" />)
                ) : !courses || courses.length === 0 ? (
                  <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4 bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border">
                     <Inbox className="w-12 h-12" />
                     <p className="text-sm font-black uppercase italic">Tracks Offline</p>
                  </div>
                ) : (
                  courses.map((course: any, idx) => (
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
                         <div className="bg-slate-900/10 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-tighter text-slate-900">{course.genre || 'Physics'}</div>
                      </div>
                      <div className="space-y-2 relative z-10">
                         <h4 className="text-slate-900 text-2xl font-black leading-tight line-clamp-2 italic uppercase tracking-tighter">{course.title}</h4>
                         <p className="text-slate-900/50 text-[10px] font-black uppercase tracking-widest">Premium Learning Node</p>
                      </div>
                    </Card>
                  ))
                )}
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
