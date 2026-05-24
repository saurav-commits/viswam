
"use client";

import { useMemo, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import { 
  ArrowLeft, 
  BookOpen, 
  TrendingUp, 
  ChevronRight,
  GraduationCap,
  Sparkles,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ProfileSplashScreen } from '@/components/ProfileSplashScreen';

export default function MyLearningTracksPage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  const enrolledCourses = useMemo(() => {
    return (profile as any)?.purchasedCourses || [];
  }, [profile]);

  if (!mounted || userLoading || profileLoading) {
    return <ProfileSplashScreen />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32 animate-in fade-in duration-500">
      <header className="max-w-7xl mx-auto pt-12 px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.back()} 
            className="rounded-full bg-secondary h-12 w-12 hover:bg-muted shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl md:text-5xl font-black text-foreground tracking-tighter leading-none italic uppercase">Active Tracks</h1>
            <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Signed-up Courses</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-16 space-y-12">
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {!enrolledCourses || enrolledCourses.length === 0 ? (
            <div className="col-span-full py-40 text-center opacity-30 flex flex-col items-center gap-6">
              <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center shadow-inner">
                <GraduationCap className="w-12 h-12" />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-black italic uppercase tracking-tighter">No Active Subscriptions</p>
                <p className="text-sm font-bold uppercase tracking-widest max-w-xs mx-auto">
                  You haven't activated any specialized physics modules yet.
                </p>
                <Button 
                  onClick={() => router.push('/dashboard/courses')}
                  className="mt-6 h-14 px-8 rounded-full bg-primary text-white font-black shadow-xl shadow-primary/20"
                >
                  DISCOVER COURSES
                </Button>
              </div>
            </div>
          ) : (
            enrolledCourses.map((track: any, idx: number) => (
              <EnrolledTrackCard key={track.courseId} track={track} index={idx} />
            ))
          )}
        </section>
      </main>
    </div>
  );
}

function EnrolledTrackCard({ track, index }: { track: any, index: number }) {
  const router = useRouter();
  
  const isExpired = useMemo(() => {
    const now = new Date();
    const expiry = new Date(track.nextBillingDate);
    return now > expiry || track.paymentStatus !== 'active';
  }, [track]);

  return (
    <Card 
      className={cn(
        "border-none rounded-[3.5rem] overflow-hidden group transition-all duration-700 hover:-translate-y-4 flex flex-col h-full shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] hover:shadow-2xl",
        index % 3 === 0 ? "bg-[#C7D2FE]" : index % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#8AC7FF]",
        isExpired && "grayscale contrast-75"
      )}
    >
      <CardContent className="p-10 flex flex-col h-full space-y-10">
        <div className="flex justify-between items-start">
          <div className="w-16 h-16 bg-white/30 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-inner group-hover:rotate-12 transition-transform duration-500">
            <BookOpen className="w-8 h-8 text-slate-900" />
          </div>
          {isExpired ? (
            <div className="bg-destructive text-white font-black px-4 py-1.5 rounded-full uppercase tracking-tighter text-[9px] flex items-center gap-1.5 shadow-lg shadow-destructive/20">
              <AlertCircle className="w-3 h-3" /> Expired
            </div>
          ) : (
            <div className="bg-slate-900 text-white font-black px-4 py-1.5 rounded-full uppercase tracking-tighter text-[9px] flex items-center gap-1.5 shadow-lg">
              <Sparkles className="w-3 h-3 text-primary animate-pulse" /> Active
            </div>
          )}
        </div>

        <div className="space-y-4 flex-grow">
          <h3 className="text-3xl font-black text-slate-900 leading-tight italic uppercase tracking-tighter line-clamp-2">
            {track.courseName}
          </h3>
          
          <div className="space-y-3 pt-4">
             <div className="flex justify-between items-end text-[10px] font-black uppercase text-slate-900/60">
               <span>Next Billing Cycle</span>
               <span className="text-slate-900">{format(new Date(track.nextBillingDate), 'MMM d, yyyy')}</span>
             </div>
             <Progress value={isExpired ? 0 : 100} className="h-2.5 bg-slate-900/10" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 pt-8 border-t border-slate-900/10">
           <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-900/40">
                 <Calendar className="w-3 h-3" />
                 <p className="text-[9px] font-black uppercase tracking-widest">Enrolled On</p>
              </div>
              <p className="text-xs font-black text-slate-900 uppercase">
                {format(new Date(track.purchaseDate), 'MMM d')}
              </p>
           </div>
           <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-900/40">
                 <TrendingUp className="w-3 h-3" />
                 <p className="text-[9px] font-black uppercase tracking-widest">Status</p>
              </div>
              <p className="text-xs font-black text-slate-900 uppercase">
                {isExpired ? 'Payment Due' : 'Authorized'}
              </p>
           </div>
        </div>

        <Button 
          onClick={() => router.push(`/dashboard/courses/${track.courseId}`)}
          className={cn(
            "w-full h-16 rounded-[1.5rem] font-black uppercase tracking-widest text-[10px] shadow-xl group/btn transition-all active:scale-95",
            isExpired ? "bg-destructive text-white" : "bg-slate-900 text-white hover:bg-slate-800"
          )}
        >
          {isExpired ? 'RENEW TRACK' : 'OPEN MODULE'} <ChevronRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
        </Button>
      </CardContent>
    </Card>
  );
}
