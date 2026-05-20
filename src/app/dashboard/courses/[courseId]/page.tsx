"use client";

import { useMemo, use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser, useCollection } from '@/firebase';
import { doc, collection, query, where, orderBy } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  Loader2,
  Bookmark,
  Lock,
  CheckCircle2,
  PlayCircle,
  Clock,
  LayoutList,
  User,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function CoursePlaylistPage(props: { params: Promise<{ courseId: string }> }) {
  const router = useRouter();
  const { courseId } = use(props.params);
  const db = useFirestore();
  const { user } = useUser();

  const [activeVideo, setActiveVideo] = useState<any>(null);

  // 1. Fetch Course
  const { data: course, loading: courseLoading } = useDoc(db && courseId ? doc(db, 'courses', courseId) : null);

  // 2. Fetch Videos
  const videosQuery = useMemo(() => {
    if (!db || !courseId) return null;
    return query(collection(db, 'course_videos'), where('courseId', '==', courseId), orderBy('orderIndex', 'asc'));
  }, [db, courseId]);

  const { data: videos, loading: videosLoading } = useCollection(videosQuery);

  if (courseLoading || videosLoading) {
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

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32">
      <header className="flex items-center justify-between p-6 sticky top-0 bg-background/80 backdrop-blur-md z-50 border-b border-border/50">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary shadow-sm" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="hidden sm:block">
             <h2 className="font-black text-lg tracking-tight leading-none uppercase italic truncate max-w-[300px]">{courseData.courseName}</h2>
             <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">Academy Expert: {courseData.teacherName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-green-500/10 text-green-600 font-black px-4 py-1.5 rounded-full uppercase tracking-tighter text-[9px] gap-2 border-none">
             <ShieldCheck className="w-3.5 h-3.5" /> Enrolled
          </Badge>
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary shadow-sm">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Player Section */}
        <div className="lg:col-span-8 space-y-8 animate-in fade-in duration-700">
          {currentVideo ? (
            <div className="rounded-[3rem] overflow-hidden border-8 border-secondary aspect-video bg-black shadow-2xl relative group">
               <video 
                 key={currentVideo.videoUrl}
                 src={currentVideo.videoUrl} 
                 className="w-full h-full object-contain" 
                 controls 
                 autoPlay 
                 poster={courseData.thumbnailUrl}
               />
               <div className="absolute top-6 left-6 pointer-events-none">
                  <Badge className="bg-black/60 backdrop-blur-md border border-white/10 text-white font-black px-3 py-1 rounded-lg uppercase text-[8px]">Lecture Mode</Badge>
               </div>
            </div>
          ) : (
            <div className="aspect-video bg-secondary rounded-[3rem] flex flex-col items-center justify-center opacity-30 gap-4">
               <PlayCircle className="w-20 h-20" />
               <p className="text-xl font-black uppercase italic">Playlist is currently empty</p>
            </div>
          )}

          <Card className="rounded-[3rem] bg-card border-none p-10 md:p-12 shadow-sm relative overflow-hidden">
            <div className="space-y-6 relative z-10">
              <div className="flex items-center gap-3">
                 <Badge className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border-none">Proprietary Content</Badge>
                 <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">• Unit {currentVideo?.orderIndex || '1'}</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-foreground leading-none italic">
                {currentVideo?.title || courseData.courseName}
              </h1>
              <p className="text-muted-foreground text-lg font-medium leading-relaxed italic">
                "{currentVideo?.description || courseData.description || 'Welcome to this specialized academy track.'}"
              </p>
            </div>
          </Card>
        </div>

        {/* Playlist Sidebar */}
        <div className="lg:col-span-4 space-y-8 animate-in slide-in-from-right-4 duration-700">
          <div className="flex items-center justify-between px-2">
             <h3 className="font-black uppercase tracking-[0.3em] text-[10px] text-primary flex items-center gap-2">
                <LayoutList className="w-4 h-4" /> Curriculum Playlist
             </h3>
             <span className="text-[9px] font-black text-muted-foreground uppercase">{videoList.length} Lectures</span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[70vh] no-scrollbar pr-2">
            {videoList.map((video: any) => {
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
                  {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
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
                   <h5 className="font-black uppercase italic text-sm">{courseData.teacherName}</h5>
                   <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Elite Instructor</p>
                </div>
             </div>
             <Button className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest shadow-lg active:scale-95 transition-all">
                DOUBT RESOLUTION HUB
             </Button>
          </Card>
        </div>
      </main>
    </div>
  );
}
