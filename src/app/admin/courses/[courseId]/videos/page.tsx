
"use client";

import { useState, useMemo, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useDoc } from '@/firebase';
import { 
  ArrowLeft, 
  Video, 
  Trash2, 
  Check, 
  Loader2,
  PlayCircle,
  FileVideo,
  GripVertical,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { collection, query, where, deleteDoc, doc, orderBy, updateDoc, increment } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export default function CourseVideoManagementPage(props: { params: Promise<{ courseId: string }> }) {
  const router = useRouter();
  const { courseId } = use(props.params);
  const db = useFirestore();
  const { toast } = useToast();
  
  const courseRef = useMemo(() => db ? doc(db, 'courses', courseId) : null, [db, courseId]);
  const videosQuery = useMemo(() => db ? query(collection(db, 'course_videos'), where('courseId', '==', courseId), orderBy('orderIndex', 'asc')) : null, [db, courseId]);
  
  const { data: course } = useDoc(courseRef);
  const { data: videos, loading } = useCollection(videosQuery);

  const handleDelete = async (videoId: string) => {
    if (!db || !confirm('Permanently remove this session from the track?')) return;
    try {
      await deleteDoc(doc(db, 'course_videos', videoId));
      if (courseRef) {
        await updateDoc(courseRef, { totalVideos: increment(-1) });
      }
      toast({ title: "Session Removed" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-4xl mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter">Session Manager</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">
              Track: {(course as any)?.courseName || 'Loading...'}
            </p>
          </div>
        </div>
        <Button 
          onClick={() => router.push(`/admin/courses/${courseId}`)} 
          className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20"
        >
          OPEN YOUTUBE HUB
        </Button>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-12 space-y-8">
        <div className="p-6 bg-amber-500/10 border border-amber-500/20 rounded-[2rem] flex items-start gap-4">
           <AlertCircle className="w-6 h-6 text-amber-600 mt-0.5" />
           <div className="space-y-1">
              <p className="text-sm font-black uppercase tracking-tight text-amber-700 italic">MP4 Ingestion Disabled</p>
              <p className="text-xs text-amber-600 font-medium leading-relaxed">
                Direct binary uploads have been disabled. Please use the **YouTube Hub** to anchor new lectures using high-fidelity cloud streaming.
              </p>
           </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-secondary rounded-[2rem] animate-pulse" />)}
          </div>
        ) : !videos || videos.length === 0 ? (
          <div className="py-32 text-center opacity-30 flex flex-col items-center gap-4">
            <Video className="w-16 h-16" />
            <p className="text-xl font-black uppercase italic">No binary sessions found</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {videos.map((video: any) => (
              <Card key={video.id} className="border-none rounded-[2rem] bg-card p-6 flex items-center justify-between group hover:shadow-xl transition-all">
                <div className="flex items-center gap-6">
                  <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center cursor-move">
                    <GripVertical className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="w-20 h-14 bg-slate-900 rounded-xl overflow-hidden shadow-inner flex items-center justify-center shrink-0">
                    <PlayCircle className="w-6 h-6 text-white/20" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-black uppercase italic text-lg truncate">{video.title}</h4>
                    <p className="text-[9px] font-bold text-primary uppercase tracking-widest">Order: {video.orderIndex}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="h-11 w-11 bg-destructive/10 text-destructive rounded-xl hover:bg-destructive/20" onClick={() => handleDelete(video.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
