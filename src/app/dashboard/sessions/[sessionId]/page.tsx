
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
  Calendar,
  FileVideo,
  Expand,
  Shrink,
  Maximize2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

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
  const [isTheaterMode, setIsTheaterMode] = useState(false);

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
    
    if ((profile as any).role === 'superuser') return true;
    if (courseId === 'general') return true;
    
    const courseAccess = purchased.find((c: any) => c.courseId === courseId);
    if (!courseAccess || !courseAccess.access) return false;
    
    const now = new Date();
    const expiry = new Date(courseAccess.nextBillingDate);
    return now <= expiry;
  }, [session, profile]);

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
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Buffering Academic Stream</p>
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
           <p className="text-muted-foreground font-medium leading-relaxed">This lecture belongs to a proprietary academic track. Please activate the module to establish a connection.</p>
        </div>
        <Button 
          className="w-full h-16 rounded-[1.5rem] bg-primary text-white font-black uppercase tracking-widest shadow-2xl transition-all"
          onClick={() => router.push(`/dashboard/courses/${(session as any).courseId}`)}
        >
          ACTIVATE MODULE
        </Button>
      </div>
    );
  }

  const sessionData = session as any;
  const videoUrl = sessionData.videoUrl || "";
  
  // Robust YouTube ID extraction
  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = getYouTubeId(videoUrl);
  const videoSrc = videoId 
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&iv_load_policy=3&showinfo=0`
    : videoUrl;

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24 selection:bg-primary selection:text-white">
      <header className="flex items-center justify-between p-6 sticky top-0 bg-background/80 backdrop-blur-md z-50 max-w-7xl mx-auto w-full border-b border-border/50">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-secondary shadow-sm hover:bg-muted"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="hidden sm:block">
             <h2 className="font-black text-lg tracking-tight leading-none uppercase italic truncate max-w-[300px]">{sessionData.title}</h2>
             <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">Durable Academic Node • {sessionData.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn("rounded-full bg-secondary shadow-sm hover:bg-muted hidden md:flex", isTheaterMode && "text-primary bg-primary/10")}
            onClick={() => setIsTheaterMode(!isTheaterMode)}
            title="Theater Mode"
          >
            {isTheaterMode ? <Shrink className="w-5 h-5" /> : <Expand className="w-5 h-5" />}
          </Button>
          <div className="hidden sm:flex items-center gap-2 bg-green-500/10 text-green-600 px-4 py-1.5 rounded-full border border-green-500/20">
             <CheckCircle2 className="w-3.5 h-3.5" />
             <span className="text-[10px] font-black uppercase tracking-widest">In-App Stream Active</span>
          </div>
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary shadow-sm">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className={cn(
        "max-w-7xl mx-auto px-4 md:px-6 lg:px-12 pt-8 grid gap-10 transition-all duration-700",
        isTheaterMode ? "grid-cols-1" : "lg:grid-cols-12"
      )}>
        <div className={cn("space-y-8 animate-in fade-in duration-700", isTheaterMode ? "w-full" : "lg:col-span-8")}>
          <div className={cn(
            "rounded-[3rem] overflow-hidden border-8 border-secondary aspect-video bg-black shadow-[0_50px_100px_-20px_rgba(0,0,0,0.25)] relative",
            isTheaterMode && "border-none rounded-[2rem] shadow-none"
          )}>
            {videoId ? (
              <iframe 
                className="w-full h-full"
                src={videoSrc}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <video 
                className="w-full h-full object-contain" 
                controls 
                controlsList="nodownload"
                onContextMenu={(e) => e.preventDefault()}
                autoPlay 
                src={videoUrl} 
              />
            )}
            
            {/* Quick Fullscreen Overlay (Mobile) */}
            <div className="absolute top-4 right-4 md:hidden pointer-events-none">
               <div className="bg-black/50 backdrop-blur-sm p-2 rounded-xl text-white/50">
                  <Maximize2 className="w-4 h-4" />
               </div>
            </div>
          </div>

          <Card className="rounded-[3rem] bg-card border-none p-10 md:p-12 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none" />
            
            <div className="space-y-6 relative z-10">
              <div className="flex flex-wrap items-center gap-3">
                 <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">High-Level Masterclass</span>
                 <div className="flex items-center gap-1.5 text-muted-foreground text-[9px] font-bold uppercase tracking-widest">
                    <Eye className="w-3.5 h-3.5" /> {sessionData.viewCount || 0} Learners Synced
                 </div>
              </div>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-foreground leading-none italic">
                {sessionData.title}
              </h1>
              <div className="flex items-center gap-4 text-muted-foreground text-xs font-bold uppercase tracking-widest border-t border-border pt-6 mt-6">
                <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> {sessionData.startTime ? format(new Date(sessionData.startTime), 'MMMM d, yyyy') : 'Recently Added'}</span>
                <span className="opacity-30">•</span>
                <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-primary" /> {sessionData.duration} Minutes</span>
              </div>
            </div>

            <div className="mt-10 pt-10 border-t border-border flex flex-wrap gap-6 items-center justify-between relative z-10">
              <div className="flex items-center gap-5">
                <div className="relative">
                  <Avatar className="w-16 h-16 rounded-[1.5rem] border-2 border-primary/20 shadow-lg">
                    <AvatarFallback className="bg-primary/10 text-primary font-black"><User /></AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-4 border-card" />
                </div>
                <div>
                  <h4 className="font-black text-xl text-foreground uppercase italic tracking-tighter leading-none">{sessionData.tutor || 'Elite Faculty'}</h4>
                  <p className="text-[10px] text-primary font-black uppercase tracking-widest mt-1.5">Academy Expert</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button className="bg-primary hover:bg-primary/90 text-white rounded-2xl px-10 h-14 font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-95">
                  RESOLVE DOUBT
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className={cn("space-y-8 animate-in slide-in-from-right-4 duration-700", isTheaterMode ? "grid grid-cols-1 md:grid-cols-2 gap-8" : "lg:col-span-4")}>
          <div className="grid grid-cols-4 gap-4 px-2">
            <InteractionButton icon={<ThumbsUp className="w-6 h-6" />} label="Mastered" />
            <InteractionButton icon={<ThumbsDown className="w-6 h-6" />} label="Re-watch" />
            <InteractionButton icon={<Flag className="w-6 h-6" />} label="Report" />
            <InteractionButton icon={<MessageSquare className="w-6 h-6" />} label="Notes" />
          </div>

          <Card className="rounded-[3rem] bg-secondary/50 border border-border/50 p-10 space-y-8 shadow-sm">
            <h3 className="font-black text-foreground uppercase tracking-widest text-[10px] flex items-center gap-2">
               <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
               Curriculum Intel
            </h3>
            <div className="space-y-4">
              <p className="text-muted-foreground text-sm leading-relaxed font-medium italic">
                "{sessionData.description || `Proprietary intelligence module designed for high-rank conversion. Master the fundamentals and advanced derivations in-app.`}"
              </p>
            </div>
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
