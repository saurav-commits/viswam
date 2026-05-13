
"use client";

import { useMemo, use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  MoreVertical, 
  ThumbsUp, 
  ThumbsDown, 
  Flag, 
  MessageSquare,
  Loader2,
  User,
  Lock,
  AlertCircle,
  Clock,
  Eye,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from '@/lib/utils';

export default function VideoWatchPage(props: { 
  params: Promise<{ sessionId: string }>,
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const router = useRouter();
  const params = use(props.params);
  const sessionId = params.sessionId;
  
  const db = useFirestore();
  const { user } = useUser();

  const [hasTrackedView, setHasTrackedView] = useState(false);

  const sessionRef = useMemo(() => {
    if (!db || !sessionId) return null;
    return doc(db, 'sessions', sessionId);
  }, [db, sessionId]);

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: session, loading: sessionLoading } = useDoc(sessionRef);
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  const hasAccess = useMemo(() => {
    if (!session || !profile) return false;
    const purchased = (profile as any).purchasedCourses || [];
    const courseId = (session as any).courseId;
    
    // Admins always have access
    if ((profile as any).role === 'superuser') return true;
    
    // Find matching course and check expiry
    const courseAccess = purchased.find((c: any) => c.courseId === courseId);
    if (!courseAccess || !courseAccess.access) return false;
    
    const now = new Date();
    const expiry = new Date(courseAccess.nextBillingDate);
    return now <= expiry;
  }, [session, profile]);

  // Track View Logic
  useEffect(() => {
    if (session && !hasTrackedView && db && sessionId) {
      const docRef = doc(db, 'sessions', sessionId);
      updateDoc(docRef, { viewCount: increment(1) }).catch(() => {});
      setHasTrackedView(true);
    }
  }, [session, hasTrackedView, db, sessionId]);

  if (sessionLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Buffering Academic Stream</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-6">
        <AlertCircle className="w-20 h-20 text-muted-foreground opacity-20" />
        <h2 className="text-2xl font-black italic uppercase tracking-tighter">Academic Link Broken</h2>
        <Button onClick={() => router.back()} className="rounded-full bg-primary font-bold px-8">Return to Library</Button>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-8 max-w-md mx-auto">
        <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center mx-auto shadow-xl shadow-primary/10 border border-primary/20">
           <Lock className="w-12 h-12 text-primary" />
        </div>
        <div className="space-y-3">
           <h2 className="text-4xl font-black italic uppercase tracking-tighter">Premium Access Node</h2>
           <p className="text-muted-foreground font-medium leading-relaxed">This lecture belongs to a proprietary physics track. Please activate the module to establish a connection.</p>
        </div>
        <div className="w-full space-y-4">
          <Button 
            className="w-full h-16 rounded-[1.5rem] bg-primary text-white font-black uppercase tracking-widest shadow-2xl transition-all hover:scale-105 active:scale-95"
            onClick={() => router.push(`/dashboard/courses/${(session as any).courseId}`)}
          >
            ACTIVATE MODULE
          </Button>
          <button onClick={() => router.back()} className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground">Discard Connection</button>
        </div>
      </div>
    );
  }

  const sessionData = session as any;
  const videoUrl = sessionData.videoUrl || "";
  const isYoutube = videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be');
  const videoSrc = isYoutube 
    ? `https://www.youtube.com/embed/${videoUrl.split('v=')[1]?.split('&')[0] || videoUrl.split('/').pop()}?autoplay=1&modestbranding=1&rel=0`
    : videoUrl;

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24 selection:bg-primary selection:text-white">
      <header className="flex items-center justify-between p-6 sticky top-0 bg-background/80 backdrop-blur-md z-50 max-w-7xl mx-auto w-full border-b border-border/50">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full bg-secondary shadow-sm hover:bg-muted"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-green-500/10 text-green-600 px-4 py-1.5 rounded-full border border-green-500/20">
             <CheckCircle2 className="w-3.5 h-3.5" />
             <span className="text-[10px] font-black uppercase tracking-widest">Authorized Stream</span>
          </div>
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary shadow-sm hover:bg-muted">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-12 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8 animate-in fade-in duration-700">
          <div className="rounded-[3rem] overflow-hidden border-8 border-secondary aspect-video bg-black shadow-[0_50px_100px_-20px_rgba(0,0,0,0.25)] relative group group">
            {videoUrl ? (
               isYoutube ? (
                <iframe 
                  className="w-full h-full"
                  src={videoSrc}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video 
                  className="w-full h-full object-contain" 
                  controls 
                  controlsList="nodownload"
                  onContextMenu={(e) => e.preventDefault()}
                  autoPlay 
                  src={videoSrc} 
                />
              )
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                 <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center">
                    <FileVideo className="w-10 h-10 text-white/20" />
                 </div>
                 <p className="text-white/40 font-black uppercase text-[10px] tracking-widest italic">Encrypted Video Source Missing</p>
              </div>
            )}
          </div>

          <Card className="rounded-[3rem] bg-card border-none p-10 md:p-12 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none" />
            
            <div className="space-y-6 relative z-10">
              <div className="flex flex-wrap items-center gap-3">
                 <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">Physics Masterclass</span>
                 <div className="flex items-center gap-1.5 text-muted-foreground text-[9px] font-bold uppercase tracking-widest">
                    <Eye className="w-3.5 h-3.5" /> {sessionData.viewCount || 0} Synchronizations
                 </div>
              </div>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-foreground leading-none italic">
                {sessionData.title}
              </h1>
              <div className="flex items-center gap-4 text-muted-foreground text-xs font-bold uppercase tracking-widest border-t border-border pt-6 mt-6">
                <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> {format(new Date(sessionData.startTime), 'MMMM d, yyyy')}</span>
                <span className="opacity-30">•</span>
                <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-primary" /> {sessionData.duration} Minutes</span>
              </div>
            </div>

            <div className="mt-10 pt-10 border-t border-border flex flex-wrap gap-6 items-center justify-between relative z-10">
              <div className="flex items-center gap-5">
                <div className="relative">
                  <Avatar className="w-16 h-16 rounded-[1.5rem] border-2 border-primary/20 shadow-lg">
                    <AvatarImage src="https://picsum.photos/seed/faculty/150" />
                    <AvatarFallback className="bg-primary/10 text-primary font-black"><User /></AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-4 border-card" />
                </div>
                <div>
                  <h4 className="font-black text-xl text-foreground uppercase italic tracking-tighter leading-none">{sessionData.tutor}</h4>
                  <p className="text-[10px] text-primary font-black uppercase tracking-widest mt-1.5">Lead Physics Faculty</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" className="rounded-2xl h-14 px-8 border-border hover:bg-secondary font-black text-xs uppercase tracking-widest">
                   RESOURCES
                </Button>
                <Button className="bg-primary hover:bg-primary/90 text-white rounded-2xl px-10 h-14 font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-95">
                  ASK DOUBT
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-8 animate-in slide-in-from-right-4 duration-700">
          <div className="grid grid-cols-4 gap-4 px-2">
            <InteractionButton icon={<ThumbsUp className="w-6 h-6" />} label="Insight" />
            <InteractionButton icon={<ThumbsDown className="w-6 h-6" />} label="Complex" />
            <InteractionButton icon={<Flag className="w-6 h-6" />} label="Flag" />
            <InteractionButton icon={<MessageSquare className="w-6 h-6" />} label="Notes" />
          </div>

          <Card className="rounded-[3rem] bg-secondary/50 border border-border/50 p-10 space-y-8 shadow-sm">
            <h3 className="font-black text-foreground uppercase tracking-widest text-[10px] flex items-center gap-2">
               <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
               Curriculum Breakdown
            </h3>
            <div className="space-y-4">
              <p className="text-muted-foreground text-sm leading-relaxed font-medium italic">
                "{sessionData.description || `This proprietary module provides an intensive deep-dive into advanced concepts. Designed for high-rank conversion in NEET and JEE exams.`}"
              </p>
              
              <div className="space-y-3 pt-4">
                 <h4 className="text-[9px] font-black uppercase text-foreground/40 tracking-widest">Topic Map</h4>
                 <div className="flex flex-wrap gap-2">
                    {['Advanced Dynamics', 'Problem Set 4', 'NEET Special'].map(t => (
                      <span key={t} className="px-3 py-1.5 bg-card border border-border rounded-xl text-[9px] font-bold uppercase">{t}</span>
                    ))}
                 </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-[3rem] bg-slate-900 border-none p-10 space-y-6 shadow-2xl relative overflow-hidden">
             <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
             <div className="space-y-1 relative z-10">
                <h4 className="text-white font-black uppercase text-xs tracking-widest">Performance Hub</h4>
                <p className="text-white/40 text-[9px] font-bold uppercase tracking-widest">Continue your journey</p>
             </div>
             <Button variant="outline" className="w-full h-14 rounded-2xl border-white/10 text-white hover:bg-white/5 font-black text-[10px] uppercase tracking-widest relative z-10" onClick={() => router.push('/dashboard/report')}>
                VIEW ANALYTICS
             </Button>
          </Card>
        </div>
      </main>
    </div>
  );
}

function InteractionButton({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex flex-col items-center gap-2 group tap-highlight-none">
      <div className="w-16 h-16 bg-card border border-border rounded-[1.5rem] flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-white transition-all shadow-md group-active:scale-90 border-b-4 group-hover:border-b-primary-foreground/30">
        {icon}
      </div>
      <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest group-hover:text-primary transition-colors">{label}</span>
    </button>
  );
}

function FileVideo(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 12 11 9v6z" />
      <path d="m16.03 16.35 4.67 3.29a1 1 0 0 0 1.3-1.64l-4.7-3.32" />
      <rect width="14" height="18" x="3" y="3" rx="2" />
    </svg>
  );
}
