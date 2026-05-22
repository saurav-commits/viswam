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
  MessageCircleMore,
  BrainCircuit
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { AIExpertChat } from '@/components/AIExpertChat';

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
  const [isChatOpen, setIsChatOpen] = useState(false);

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
    <div className="min-h-screen bg-[#F0F4F8] text-foreground font-body pb-24 select-none">
      {/* High-Fidelity Header */}
      <header className="flex items-center justify-between p-6 max-w-7xl mx-auto w-full">
        <Button 
          variant="secondary" 
          size="icon" 
          className="rounded-full bg-blue-50/80 hover:bg-blue-100 h-12 w-12 shadow-sm text-slate-800"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <div className="flex items-center gap-2">
           <Button variant="secondary" size="icon" className="rounded-full bg-blue-50/80 h-12 w-12 shadow-sm text-slate-800">
             <Share2 className="w-5 h-5" />
           </Button>
           <Button variant="secondary" size="icon" className="rounded-full bg-blue-50/80 h-12 w-12 shadow-sm text-slate-800">
             <MoreVertical className="w-5 h-5" />
           </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto space-y-6">
        {/* Anti-Piracy Player Shell */}
        <div className="w-full aspect-video bg-black shadow-2xl relative overflow-hidden border-y-4 border-primary/20">
          {videoId || sessionData.videoType === 'youtube' ? (
            <iframe 
              className="w-full h-full pointer-events-auto"
              src={videoSrc}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video 
              className="w-full h-full object-contain" 
              controls 
              controlsList="nodownload noremoteplayback"
              onContextMenu={(e) => e.preventDefault()}
              autoPlay 
              src={videoUrl} 
            />
          )}
          {/* Watermark Overlay */}
          <div className="absolute top-4 left-4 opacity-10 pointer-events-none text-[8px] font-black uppercase text-white tracking-[0.5em]">
             Authorized Session Node v1.0 • {user?.email}
          </div>
        </div>

        <div className="px-6 space-y-8">
           {/* Metadata Hub */}
           <Card className="rounded-[2rem] bg-[#E8EEF5] border-none p-8 space-y-2 shadow-sm">
              <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight leading-none">
                 {sessionData.title}
              </h1>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                 {sessionData.viewCount || 0} views <span className="opacity-30">•</span> {sessionData.startTime ? format(new Date(sessionData.startTime), 'MMMM d') : 'Recently'}
              </p>
           </Card>

           {/* Interaction Bridge */}
           <div className="grid grid-cols-4 gap-4 px-2">
              <InteractionNode icon={<ThumbsUp />} label="Like" />
              <InteractionNode icon={<ThumbsDown />} label="Dislike" />
              <InteractionNode icon={<Flag />} label="Report" />
              <InteractionNode icon={<MessageCircleMore />} label="Feedback" />
           </div>

           {/* Faculty Bridge */}
           <div className="pt-4 border-t border-slate-300">
              <div className="flex items-center justify-between gap-4">
                 <div className="flex items-center justify-between gap-4 flex-1">
                    <div className="flex items-center gap-4">
                       <Avatar className="w-14 h-14 rounded-full border-2 border-white shadow-md">
                          <AvatarFallback className="bg-slate-200 text-slate-600"><User /></AvatarFallback>
                       </Avatar>
                       <div className="space-y-0.5">
                          <h4 className="font-black text-lg text-slate-900 uppercase leading-none">{sessionData.instructorName || sessionData.tutor || 'PVV SATYANARAYANA'}</h4>
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Physics Faculty</p>
                       </div>
                    </div>
                    <Button 
                      onClick={() => setIsChatOpen(true)}
                      className="rounded-full bg-primary text-white px-8 h-14 font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-all flex items-center gap-3"
                    >
                       <BrainCircuit className="w-5 h-5" /> ASK DOUBT
                    </Button>
                 </div>
              </div>

              {/* Course Description Node */}
              <div className="mt-8 bg-[#E8EEF5] rounded-[2rem] p-8">
                 <p className="text-slate-600 text-base leading-relaxed font-medium">
                    {sessionData.description || "This course covers foundational and advanced principles of physical systems, energy transfer, and dynamic interactions designed for high-level academic mastery."}
                 </p>
              </div>
           </div>
        </div>
      </main>

      <AIExpertChat open={isChatOpen} onOpenChange={setIsChatOpen} />
    </div>
  );
}

function InteractionNode({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex flex-col items-center gap-2 group">
      <div className="w-full aspect-square bg-[#E8EEF5] rounded-2xl flex items-center justify-center text-slate-700 group-hover:bg-primary group-hover:text-white transition-all shadow-sm active:scale-90">
        {icon}
      </div>
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">{label}</span>
    </button>
  );
}
