
"use client";

import { useMemo, use, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection } from '@/firebase';
import { doc, collection, query, where, orderBy, addDoc, serverTimestamp, getDocs, limit } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  Loader2,
  Lock,
  CheckCircle2,
  PlayCircle,
  LayoutList,
  User,
  ShieldCheck,
  Zap,
  Info,
  ChevronRight,
  BrainCircuit
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import SessionPlayer from '@/components/SessionPlayer';
import { DoubtHub } from '@/components/DoubtHub';

export default function CourseDetailPage(props: { params: Promise<{ courseId: string }> }) {
  const router = useRouter();
  const { courseId } = use(props.params);
  const db = useFirestore();
  const { user } = useUser();
  const hasLoggedLead = useRef(false);

  const [activeVideo, setActiveVideo] = useState<any>(null);

  // 1. Fetch Course with Real-time listener for consistent data
  const { data: course, loading: courseLoading } = useDoc(db && courseId ? doc(db, 'courses', courseId) : null);

  // 2. Fetch User Profile for Purchase Check
  const { data: profile } = useDoc(db && user?.uid ? doc(db, 'users', user.uid) : null);

  // 3. Check Access (Optimized logic)
  const hasAccess = useMemo(() => {
    if (!course || !profile) return false;
    const purchased = (profile as any).purchasedCourses || [];
    return purchased.some((c: any) => c.courseId === courseId) || (profile as any).role === 'superuser' || (profile as any).role === 'admin' || (profile as any).role === 'teacher';
  }, [course, profile, courseId]);

  // Window-Buyer Logic: Record a lead if user doesn't have access
  useEffect(() => {
    if (!db || !user || !course || hasAccess || hasLoggedLead.current) return;

    const recordLead = async () => {
      try {
        const leadsRef = collection(db, 'leads');
        const q = query(
          leadsRef, 
          where('userId', '==', user.uid), 
          where('courseId', '==', courseId),
          limit(1)
        );
        const snap = await getDocs(q);
        
        if (snap.empty) {
          await addDoc(leadsRef, {
            userId: user.uid,
            userName: (profile as any)?.displayName || user.displayName || 'Anonymous Student',
            userEmail: user.email,
            courseId,
            courseTitle: (course as any).title || (course as any).courseName,
            timestamp: new Date().toISOString(),
            status: 'unread',
            location: (profile as any)?.nationality || 'Unknown'
          });
        }
        hasLoggedLead.current = true;
      } catch (e) {
        console.warn("Lead tracking deferred (offline or permissions).");
      }
    };

    recordLead();
  }, [db, user, course, hasAccess, courseId, profile]);

  // 4. Fetch Unlocked Videos
  const videosQuery = useMemo(() => {
    if (!db || !courseId || !hasAccess) return null;
    return query(collection(db, 'course_videos'), where('courseId', '==', courseId), orderBy('orderIndex', 'asc'));
  }, [db, courseId, hasAccess]);

  const { data: videos, loading: videosLoading } = useCollection(videosQuery);

  if (courseLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-4">
        <h2 className="text-2xl font-black italic uppercase">Module Offline</h2>
        <Button onClick={() => router.back()} className="rounded-full">Go Back</Button>
      </div>
    );
  }

  const courseData = course as any;
  const videoList = videos || [];
  const currentVideo = activeVideo || videoList[0];

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background text-foreground font-body pb-32">
        <header className="p-6">
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </header>

        <main className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
           <div className="lg:col-span-7 space-y-8">
              <div className="aspect-video rounded-[3rem] overflow-hidden border-8 border-secondary shadow-2xl relative bg-slate-900 group">
                 <img src={courseData.thumbnail || courseData.thumbnailUrl} className="w-full h-full object-cover opacity-60" />
                 <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 bg-primary/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20">
                       <Lock className="w-8 h-8 text-white" />
                    </div>
                 </div>
                 <div className="absolute top-6 left-6">
                    <Badge className="bg-primary text-white font-black px-4 py-1.5 rounded-full uppercase text-[9px] border-none">PREVIEW MODE</Badge>
                 </div>
              </div>

              <div className="space-y-6">
                 <h1 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-none">{courseData.title || courseData.courseName}</h1>
                 <p className="text-muted-foreground text-lg leading-relaxed font-medium italic">"{courseData.description}"</p>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-6 bg-secondary/50 rounded-[2rem] border border-border/50 flex items-center gap-4">
                       <User className="w-6 h-6 text-primary" />
                       <div>
                          <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Faculty Lead</p>
                          <p className="font-bold">{courseData.teacher || courseData.teacherName}</p>
                       </div>
                    </div>
                    <div className="p-6 bg-secondary/50 rounded-[2rem] border border-border/50 flex items-center gap-4">
                       <Zap className="w-6 h-6 text-primary" />
                       <div>
                          <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Track Status</p>
                          <p className="font-bold">{courseData.genre}</p>
                       </div>
                    </div>
                 </div>
              </div>
           </div>

           <div className="lg:col-span-5">
              <Card className="rounded-[3.5rem] bg-card border border-border/50 p-10 space-y-10 shadow-2xl sticky top-24">
                 <div className="space-y-4">
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                       <Info className="w-4 h-4" /> Curriculum Enrollment
                    </div>
                    <h3 className="text-4xl font-black italic tracking-tighter">Premium Access</h3>
                    <p className="text-sm text-muted-foreground font-medium">Activate this learning node to unlock {courseData.totalVideos || 0} proprietary masterclasses and study materials.</p>
                 </div>

                 <div className="space-y-2">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">Activation Fee</p>
                    <div className="text-6xl font-black italic tracking-tighter text-foreground">{courseData.price}</div>
                 </div>

                 <Button 
                    asChild
                    className="w-full h-20 rounded-[2rem] bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all text-lg"
                 >
                    <Link href={`/dashboard/courses/${courseId}/purchase`}>
                       START ENROLLMENT <ChevronRight className="w-6 h-6 ml-2" />
                    </Link>
                 </Button>

                 <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase">
                       <CheckCircle2 className="w-4 h-4 text-green-500" /> Lifetime Access to Node
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase">
                       <CheckCircle2 className="w-4 h-4 text-green-500" /> Professional Track Verified
                    </div>
                 </div>
              </Card>
           </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32">
      <header className="flex items-center justify-between p-6 sticky top-0 bg-background/80 backdrop-blur-md z-50 border-b border-border/50">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary shadow-sm" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="hidden sm:block">
             <h2 className="font-black text-lg tracking-tight leading-none uppercase italic truncate max-w-[300px]">{courseData.title || courseData.courseName}</h2>
             <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">Authorized Hub • {courseData.teacher || courseData.teacherName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-green-500/10 text-green-600 font-black px-4 py-1.5 rounded-full uppercase tracking-tighter text-[9px] gap-2 border-none">
             <ShieldCheck className="w-3.5 h-3.5" /> SECURE LINK ACTIVE
          </Badge>
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 md:px-6 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-12">
          <div className="w-full">
            {currentVideo ? (
              <SessionPlayer session={currentVideo} />
            ) : (
              <div className="aspect-video bg-secondary rounded-[3rem] flex flex-col items-center justify-center opacity-30 gap-4 border-8 border-secondary">
                 <PlayCircle className="w-20 h-20" />
                 <p className="text-xl font-black uppercase italic">Durable Playlist Empty</p>
              </div>
            )}
          </div>

          <Card className="rounded-[3rem] bg-card border-none p-10 md:p-12 shadow-sm relative overflow-hidden">
            <div className="space-y-6 relative z-10">
              <div className="flex items-center gap-3">
                 <Badge className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border-none">Internal Node</Badge>
                 <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">• Module {currentVideo?.orderIndex || '1'}</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-foreground leading-none italic">
                {currentVideo?.title || courseData.title || courseData.courseName}
              </h1>
              <p className="text-muted-foreground text-lg font-medium leading-relaxed italic">
                "{currentVideo?.description || courseData.description}"
              </p>
            </div>
          </Card>

          {/* Direct Doubt Resolution Hub */}
          {currentVideo && (
            <div className="pt-8 border-t border-border">
              <DoubtHub 
                targetId={currentVideo.id} 
                targetTitle={`${courseData.title}: ${currentVideo.title}`} 
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="flex items-center justify-between px-2">
             <h3 className="font-black uppercase tracking-[0.3em] text-[10px] text-primary flex items-center gap-2">
                <LayoutList className="w-4 h-4" /> Curriculum Playlist
             </h3>
             <span className="text-[9px] font-black text-muted-foreground uppercase">{videoList.length} Nodes</span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[60vh] no-scrollbar pr-2">
            {videosLoading ? (
               [1, 2, 3].map(i => <div key={i} className="h-20 bg-secondary rounded-3xl animate-pulse" />)
            ) : videoList.map((video: any) => {
              const isActive = currentVideo?.id === video.id;
              return (
                <button
                  key={video.id}
                  onClick={() => setActiveVideo(video)}
                  className={cn(
                    "w-full p-4 rounded-3xl text-left transition-all group flex items-center gap-4 border",
                    isActive ? "bg-primary border-primary shadow-xl shadow-primary/20" : "bg-card border-border/50 hover:bg-secondary"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-inner transition-transform",
                    isActive ? "bg-white/10" : "bg-secondary text-primary group-hover:scale-105"
                  )}>
                    {isActive ? <PlayCircle className="w-6 h-6 text-white" /> : <LayoutList className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <h4 className={cn("font-black text-sm uppercase truncate leading-none", isActive ? "text-white" : "text-foreground")}>{video.title}</h4>
                    <p className={cn("text-[9px] font-bold uppercase mt-1.5", isActive ? "text-white/60" : "text-muted-foreground")}>Lecture {video.orderIndex}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <Card className="rounded-[2.5rem] bg-secondary/50 border border-border/50 p-8 space-y-6">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                   <User className="w-6 h-6" />
                </div>
                <div>
                   <h5 className="font-black uppercase italic text-sm">{courseData.teacher || courseData.teacherName}</h5>
                   <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Faculty Lead</p>
                </div>
             </div>
             <div className="space-y-3">
                <Button 
                   onClick={() => router.push(`/dashboard/chat`)}
                   className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest shadow-lg active:scale-95 transition-all"
                >
                   DIRECT FACULTY CHAT
                </Button>
                <p className="text-[8px] text-center font-bold text-muted-foreground uppercase tracking-widest">Queries logged below are tracked per module.</p>
             </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
