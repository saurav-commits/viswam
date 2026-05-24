
"use client";

import { useMemo, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useDoc } from '@/firebase';
import { 
  ArrowLeft, 
  Plus, 
  Video, 
  Trash2, 
  Loader2,
  Check,
  PlayCircle,
  LayoutList,
  Youtube,
  Link2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { collection, query, deleteDoc, doc, orderBy, where, addDoc, serverTimestamp, increment, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function CourseVideoManager(props: { params: Promise<{ courseId: string }> }) {
  const router = useRouter();
  const { courseId } = use(props.params);
  const db = useFirestore();
  const { toast } = useToast();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({ title: '', description: '', orderIndex: '0', youtubeUrl: '' });

  const courseRef = useMemo(() => db && courseId ? doc(db, 'courses', courseId) : null, [db, courseId]);
  const { data: course } = useDoc(courseRef);

  const videosQuery = useMemo(() => {
    if (!db || !courseId) return null;
    return query(collection(db, 'course_videos'), where('courseId', '==', courseId), orderBy('orderIndex', 'asc'));
  }, [db, courseId]);

  const { data: videos, loading } = useCollection(videosQuery);

  const handleAddVideo = async () => {
    if (!formData.title || !formData.youtubeUrl || !db || !courseId) {
      toast({ variant: "destructive", title: "Missing Info", description: "Title and YouTube link are mandatory nodes." });
      return;
    }

    setIsDialogOpen(false);
    setIsSubmitting(true);
    const { dismiss } = toast({ 
      title: "Anchoring Lecture...", 
      description: "Synchronizing YouTube cloud node in background." 
    });
    
    try {
      const videoData = {
        courseId,
        title: formData.title,
        description: formData.description,
        videoUrl: formData.youtubeUrl,
        thumbnailUrl: `https://img.youtube.com/vi/${formData.youtubeUrl.split('v=')[1]?.split('&')[0] || 'default'}/maxresdefault.jpg`,
        orderIndex: parseInt(formData.orderIndex) || 0,
        uploadedAt: serverTimestamp(),
        source: 'youtube',
        type: 'youtube'
      };

      await addDoc(collection(db, 'course_videos'), videoData);
      
      if (courseRef) {
        await updateDoc(courseRef, { totalVideos: increment(1) });
      }

      dismiss();
      toast({ title: "Node Anchored", description: "Lecture successfully saved to durable track." });
      resetForm();
    } catch (e: any) {
      dismiss();
      toast({ variant: "destructive", title: "Anchoring Failed", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', orderIndex: String((videos?.length || 0) + 1), youtubeUrl: '' });
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently remove this lecture from the track?')) return;
    try {
      await deleteDoc(doc(db, 'course_videos', id));
      if (courseRef) {
        await updateDoc(courseRef, { totalVideos: increment(-1) });
      }
      toast({ title: "Node Removed" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1000px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-2xl font-black italic uppercase tracking-tighter">{(course as any)?.courseName || 'Loading Track...'}</h1>
            <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">YouTube Playlist Hub</p>
          </div>
        </div>
        <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl">
          <Plus className="mr-2 w-5 h-5" /> ADD LECTURE
        </Button>
      </header>

      <main className="max-w-[1000px] mx-auto px-6 mt-12">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-secondary rounded-[2rem] animate-pulse" />)}
          </div>
        ) : !videos || videos.length === 0 ? (
          <div className="py-32 text-center opacity-30 flex flex-col items-center gap-4">
            <Video className="w-16 h-16" />
            <p className="text-lg font-black uppercase italic">Playlist is currently empty</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {videos.map((video: any) => (
              <Card key={video.id} className="border-none rounded-[2rem] bg-card p-6 flex items-center justify-between group hover:shadow-lg transition-all border border-border/50">
                <div className="flex items-center gap-6">
                  <div className="w-24 aspect-video bg-slate-900 rounded-xl flex items-center justify-center shadow-inner overflow-hidden relative">
                     <Youtube className="absolute w-8 h-8 text-red-500/30 z-10" />
                     <img src={video.thumbnailUrl} className="w-full h-full object-cover opacity-60" />
                     <div className="absolute bottom-2 right-2">
                        <span className="text-[7px] font-black uppercase bg-black/60 text-white px-2 py-0.5 rounded-full">YOUTUBE</span>
                     </div>
                  </div>
                  <div>
                    <h3 className="font-black uppercase italic leading-none">{video.title}</h3>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase mt-1.5 flex items-center gap-2">
                       <LayoutList className="w-3 h-3" /> Position {video.orderIndex}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="h-11 w-11 bg-destructive/10 text-destructive rounded-xl hover:bg-destructive/20" onClick={() => handleDelete(video.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={(o) => !isSubmitting && setIsDialogOpen(o)}>
        <DialogContent className="max-w-xl rounded-[3rem] p-10 outline-none gap-8 shadow-2xl overflow-y-auto max-h-[90vh] no-scrollbar">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">Anchor New Lecture</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground font-bold uppercase tracking-widest">YouTube cloud nodes are permanently mirrored here.</DialogDescription>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">YouTube Video Link</Label>
               <div className="relative group">
                 <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                 <Input placeholder="https://youtube.com/watch?v=..." value={formData.youtubeUrl} onChange={(e) => setFormData({...formData, youtubeUrl: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12" />
               </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Lecture Title</Label>
                  <Input placeholder="e.g. Chapter 4: Wave Optics" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Sequence #</Label>
                  <Input type="number" placeholder="1" value={formData.orderIndex} onChange={(e) => setFormData({...formData, orderIndex: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Summary (Optional)</Label>
                <Textarea placeholder="Core concepts covered in this module..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="bg-secondary border-none rounded-2xl font-bold px-6 min-h-[80px]" />
              </div>
            </div>

            <Button onClick={handleAddVideo} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 rounded-full transition-all">
              {isSubmitting ? (
                 <div className="flex items-center gap-2">
                    <Loader2 className="animate-spin w-5 h-5" />
                    <span>ANCHORING HUB...</span>
                 </div>
              ) : "COMMIT TO PLAYLIST"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
