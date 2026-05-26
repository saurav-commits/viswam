"use client";

import { useMemo, use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection } from '@/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  MoreVertical, 
  ThumbsUp, 
  ThumbsDown, 
  Flag, 
  Loader2,
  User,
  Lock,
  AlertCircle,
  MessageCircleMore,
  BrainCircuit,
  Radio,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from 'date-fns';
import { AIExpertChat } from '@/components/AIExpertChat';
import SessionPlayer from '@/components/SessionPlayer';
import { DoubtHub } from '@/components/DoubtHub';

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
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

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
    
    if ((profile as any).role === 'superuser' || (profile as any).role === 'admin' || (profile as any).role === 'teacher') return true;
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
  const isLive = sessionData.status === 'live' || sessionData.type === 'meeting';

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-foreground font-body pb-32 select-none">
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
           {isLive && (
             <div className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-full shadow-lg mr-2">
               <Radio className="w-3.5 h-3.5 text-white animate-pulse" />
               <span className="text-[10px] font-black text-white uppercase tracking-tighter">Live Session</span>
             </div>
           )}
           <Button variant="secondary" size="icon" className="rounded-full bg-blue-50/80 h-12 w-12 shadow-sm text-slate-800">
             <Share2 className="w-5 h-5" />
           </Button>
           <Button variant="secondary" size="icon" className="rounded-full bg-blue-50/80 h-12 w-12 shadow-sm text-slate-800">
             <MoreVertical className="w-5 h-5" />
           </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 px-6">
        <div className="lg:col-span-8 space-y-10">
          <div className="w-full">
            {isLive ? (
              <Card className="aspect-video w-full rounded-[2rem] bg-slate-900 border-none shadow-2xl flex flex-col items-center justify-center p-6 md:p-12 text-center relative overflow-hidden group">
                 <div className="absolute inset-0 opacity-20">
                    <img src={sessionData.thumbnail} className="w-full h-full object-cover blur-2xl" />
                 </div>
                 <div className="relative z-10 space-y-6 md:space-y-8 animate-in zoom-in-95 duration-700 w-full max-w-lg">
                    <div className="w-20 h-20 md:w-24 md:h-24 bg-red-500/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto border border-red-500/30">
                       <Radio className="w-8 h-8 md:w-10 md:h-10 text-red-500 animate-pulse" />
                    </div>
                    <div className="space-y-2">
                       <h2 className="text-2xl md:text-5xl font-black text-white italic uppercase tracking-tighter leading-tight">Synchronous Link Active</h2>
                       <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] md:text-sm">Hosted by {sessionData.instructorName}</p>
                    </div>
                    
                    <div className="aspect-video w-full max-w-sm mx-auto rounded-3xl overflow-hidden border-4 border-white/10 shadow-2xl relative mb-4">
                       <img src={sessionData.thumbnail} className="w-full h-full object-cover" />
                       <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <ExternalLink className="w-10 h-10 text-white opacity-60" />
                       </div>
                    </div>

                    <Button 
                      asChild 
                      size="lg" 
                      className="w-full h-16 md:h-20 px-12 rounded-[1.5rem] md:rounded-[2rem] bg-white text-slate-900 hover:bg-white/90 font-black uppercase tracking-widest text-xs md:text-sm shadow-[0_20px_50px_-10px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95 transition-all"
                    >
                       <a href={sessionData.videoUrl} target="_blank" rel="noopener noreferrer">
                          JOIN MEETING HUB <ExternalLink className="ml-3 w-5 h-5" />
                       </a>
                    </Button>
                    <div className="flex items-center justify-center gap-3 text-[10px] font-black text-green-400 uppercase tracking-widest opacity-60">
                       <ShieldCheck className="w-4 h-4" /> Secure Academic Protocol Enabled
                    </div>
                 </div>
              </Card>
            ) : (
              <SessionPlayer session={sessionData} />
            )}
          </div>

          <div className="space-y-8">
             <Card className="rounded-[2rem] bg-[#E8EEF5] border-none p-8 space-y-2 shadow-sm">
                <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight leading-none">
                   {sessionData.title}
                </h1>
                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                   {sessionData.viewCount || 0} views <span className="opacity-30">•</span> {sessionData.createdAt ? format(new Date(sessionData.createdAt.seconds * 1000), 'MMMM d') : 'Recently'}
                </p>
             </Card>

             <div className="grid grid-cols-4 gap-4 px-2">
                <InteractionNode icon={<ThumbsUp />} label="Like" />
                <InteractionNode icon={<ThumbsDown />} label="Dislike" />
                <InteractionNode icon={<Flag />} label="Report" />
                <InteractionNode icon={<MessageCircleMore />} label="Feedback" />
             </div>

             <div className="pt-8 border-t border-slate-300 space-y-12">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                       <Avatar className="w-14 h-14 rounded-full border-2 border-white shadow-md">
                          <AvatarFallback className="bg-slate-200 text-slate-600"><User /></AvatarFallback>
                       </Avatar>
                       <div className="space-y-0.5">
                          <h4 className="font-black text-lg text-slate-900 uppercase leading-none">{sessionData.instructorName || 'Academy Faculty'}</h4>
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Physics Faculty</p>
                       </div>
                    </div>
                    <Button 
                      onClick={() => setIsAIChatOpen(true)}
                      className="rounded-full bg-slate-950 text-white px-8 h-14 font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all flex items-center gap-3"
                    >
                       <BrainCircuit className="w-5 h-5 text-primary" /> 24/7 AI AGENT
                    </Button>
                </div>

                <div className="bg-[#E8EEF5] rounded-[2rem] p-8">
                   <p className="text-slate-600 text-base leading-relaxed font-medium">
                      {sessionData.description || "This course covers foundational and advanced principles of physical systems designed for high-level academic mastery."}
                   </p>
                </div>

                {/* Direct Teacher Doubt Resolution Section */}
                <DoubtHub targetId={sessionId} targetTitle={sessionData.title} className="pt-8 border-t border-slate-300" />
             </div>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-10">
           <Card className="rounded-[2.5rem] bg-slate-900 p-8 text-white space-y-6 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -mr-16 -mt-16" />
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary relative z-10">Academic Progress</h3>
              <div className="space-y-2 relative z-10">
                 <p className="text-sm font-medium opacity-80">You are currently synchronized with the regional academy node for {profile?.nationality || 'Global'}.</p>
                 <div className="h-1.5 w-full bg-white/10 rounded-full mt-4">
                    <div className="h-full w-1/3 bg-primary rounded-full shadow-[0_0_10px_rgba(var(--primary),0.5)]" />
                 </div>
              </div>
           </Card>

           <div className="p-8 bg-[#E8EEF5] rounded-[2.5rem] space-y-6">
              <div className="flex items-center gap-3">
                 <Radio className="w-4 h-4 text-primary" />
                 <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-800">Faculty Pulse</h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed font-bold uppercase">All doubts lodge below are directly routed to the verified session instructor. Responses appear in your activity feed.</p>
           </div>
        </aside>
      </main>

      <AIExpertChat open={isAIChatOpen} onOpenChange={setIsAIChatOpen} />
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