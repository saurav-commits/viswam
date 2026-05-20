"use client";

import { useState, useMemo, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useDoc } from '@/firebase';
import { 
  ArrowLeft, 
  Plus, 
  Video, 
  Trash2, 
  Check, 
  Loader2,
  PlayCircle,
  FileVideo,
  GripVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { collection, query, where, deleteDoc, doc, orderBy, updateDoc, increment } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { uploadCourseVideo } from '@/lib/storage';

export default function CourseVideoManagementPage(props: { params: Promise<{ courseId: string }> }) {
  const router = useRouter();
  const { courseId } = use(props.params);
  const db = useFirestore();
  const { toast } = useToast();
  const videoInputRef = useRef<HTMLInputElement>(null);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({ 
    title: '', 
    description: '',
    order: '0'
  });

  const courseRef = useMemo(() => db ? doc(db, 'courses', courseId) : null, [db, courseId]);
  const videosQuery = useMemo(() => db ? query(collection(db, 'course_videos'), where('courseId', '==', courseId), orderBy('orderIndex', 'asc')) : null, [db, courseId]);
  
  const { data: course } = useDoc(courseRef);
  const { data: videos, loading } = useCollection(videosQuery);

  const handleSaveVideo = async () => {
    if (!formData.title || !selectedFile || !db) {
      window.alert("Please provide a title and select a video file.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await uploadCourseVideo(courseId, selectedFile, {
        title: formData.title,
        description: formData.description,
        orderIndex: parseInt(formData.order) || 0
      });
      
      toast({ title: "Video Anchored", description: "Uploaded to Cloudinary and linked in Firestore." });
      setIsDialogOpen(false);
      setFormData({ title: '', description: '', order: '0' });
      setSelectedFile(null);
    } catch (e: any) {
      window.alert("Upload Failed: " + e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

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
        <Button onClick={() => setIsDialogOpen(true)} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20">
          <Plus className="mr-2 w-5 h-5" /> UPLOAD SESSION
        </Button>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-12">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-secondary rounded-[2rem] animate-pulse" />)}
          </div>
        ) : !videos || videos.length === 0 ? (
          <div className="py-32 text-center opacity-30 flex flex-col items-center gap-4">
            <Video className="w-16 h-16" />
            <p className="text-xl font-black uppercase italic">No sessions in this track</p>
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl rounded-[3rem] p-10 outline-none gap-8 shadow-2xl">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">New Masterclass</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Upload high-resolution lecture node</DialogDescription>
          </div>
          
          <div className="space-y-6">
            <div onClick={() => videoInputRef.current?.click()} className="h-32 bg-secondary rounded-[2rem] border-2 border-dashed border-border flex items-center justify-center cursor-pointer group hover:border-primary transition-all">
               <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
               {selectedFile ? (
                 <div className="text-center">
                    <Check className="mx-auto mb-2 text-green-500" />
                    <p className="text-[10px] font-black uppercase text-green-600 truncate max-w-[200px]">{selectedFile.name}</p>
                 </div>
               ) : (
                 <div className="text-center">
                    <FileVideo className="mx-auto mb-2 text-muted-foreground group-hover:text-primary transition-colors" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Masterclass Video</p>
                 </div>
               )}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Session Title</Label>
                <Input placeholder="e.g. Chapter 1: Introduction to Mechanics" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Sequence Order</Label>
                  <Input type="number" placeholder="0" value={formData.order} onChange={(e) => setFormData({...formData, order: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Estimated Minutes</Label>
                  <Input placeholder="45" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
              </div>
            </div>

            <Button onClick={handleSaveVideo} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 rounded-full transition-all">
              {isSubmitting ? <Loader2 className="animate-spin mr-2 w-5 h-5" /> : <Check className="mr-2 w-5 h-5" />}
              FORGE SESSION NODE
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
