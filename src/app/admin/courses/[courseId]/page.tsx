
"use client";

import { useMemo, useState, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useDoc } from '@/firebase';
import { 
  ArrowLeft, 
  Plus, 
  Video, 
  Trash2, 
  Loader2,
  Check,
  FileVideo,
  PlayCircle,
  Clock,
  LayoutList,
  Youtube,
  Link2,
  UploadCloud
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { collection, query, deleteDoc, doc, orderBy, where, addDoc, serverTimestamp, increment, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { uploadFileToCloudinary } from '@/lib/storage';
import { cn } from '@/lib/utils';

export default function CourseVideoManager(props: { params: Promise<{ courseId: string }> }) {
  const router = useRouter();
  const { courseId } = use(props.params);
  const db = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadType, setUploadType] = useState<'file' | 'youtube'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({ title: '', description: '', orderIndex: '0', youtubeUrl: '' });

  // 1. Fetch Parent Course Data
  const courseRef = useMemo(() => db && courseId ? doc(db, 'courses', courseId) : null, [db, courseId]);
  const { data: course } = useDoc(courseRef);

  // 2. Fetch Linked Videos
  const videosQuery = useMemo(() => {
    if (!db || !courseId) return null;
    return query(collection(db, 'course_videos'), where('courseId', '==', courseId), orderBy('orderIndex', 'asc'));
  }, [db, courseId]);

  const { data: videos, loading } = useCollection(videosQuery);

  const handleAddVideo = async () => {
    if (!formData.title || !db || !courseId) {
      toast({ variant: "destructive", title: "Missing Info", description: "Please provide a lecture title." });
      return;
    }

    if (uploadType === 'file' && !selectedFile) {
      toast({ variant: "destructive", title: "Missing File", description: "Please select a video file." });
      return;
    }

    if (uploadType === 'youtube' && !formData.youtubeUrl) {
      toast({ variant: "destructive", title: "Missing Link", description: "Please provide a YouTube URL." });
      return;
    }
    
    setIsSubmitting(true);
    try {
      let finalUrl = formData.youtubeUrl;

      if (uploadType === 'file' && selectedFile) {
        toast({ title: "Uploading Masterclass", description: "Transferring assets to Cloudinary durable hub..." });
        finalUrl = await uploadFileToCloudinary(selectedFile, 'course_videos');
      }

      const videoData = {
        courseId,
        title: formData.title,
        description: formData.description,
        videoUrl: finalUrl,
        thumbnailUrl: `https://picsum.photos/seed/${Math.random()}/400/250`,
        orderIndex: parseInt(formData.orderIndex) || 0,
        uploadedAt: serverTimestamp(),
        source: uploadType
      };

      await addDoc(collection(db, 'course_videos'), videoData);
      
      if (courseRef) {
        await updateDoc(courseRef, { totalVideos: increment(1) });
      }

      toast({ title: "Node Anchored", description: "Lecture successfully saved to durable track." });
      setIsDialogOpen(false);
      resetForm();
    } catch (e: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', orderIndex: String((videos?.length || 0) + 1), youtubeUrl: '' });
    setSelectedFile(null);
    setUploadType('file');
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
            <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Lecture Playlist Manager</p>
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
                     {video.source === 'youtube' ? <Youtube className="absolute w-8 h-8 text-red-500/30 z-10" /> : <PlayCircle className="absolute w-8 h-8 text-white/40 z-10" />}
                     <img src={video.thumbnailUrl} className="w-full h-full object-cover opacity-60" />
                     <div className="absolute bottom-2 right-2">
                        <span className="text-[7px] font-black uppercase bg-black/60 text-white px-2 py-0.5 rounded-full">{video.source || 'file'}</span>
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
            <DialogDescription className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Masterclasses are hosted via Cloudinary or YouTube</DialogDescription>
          </div>
          
          <Tabs value={uploadType} onValueChange={(v: any) => setUploadType(v)} className="space-y-6">
            <TabsList className="bg-secondary p-1 rounded-2xl w-full grid grid-cols-2">
              <TabsTrigger value="file" className="rounded-xl font-bold uppercase text-[10px] tracking-widest">MP4 Masterclass</TabsTrigger>
              <TabsTrigger value="youtube" className="rounded-xl font-bold uppercase text-[10px] tracking-widest">YouTube Node</TabsTrigger>
            </TabsList>

            <TabsContent value="file" className="mt-0">
               <div 
                onClick={() => !isSubmitting && fileInputRef.current?.click()} 
                className={cn(
                  "h-40 bg-secondary rounded-[2rem] border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/80 transition-all gap-3 group",
                  selectedFile && "bg-green-500/5 border-green-500/40"
                )}
              >
                 <input type="file" ref={fileInputRef} className="hidden" accept="video/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
                 {selectedFile ? (
                   <div className="text-center">
                      <Check className="w-8 h-8 text-green-500 mx-auto mb-2" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-green-600 truncate max-w-[200px]">{selectedFile.name}</p>
                   </div>
                 ) : (
                   <>
                      <UploadCloud className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Lecture MP4/MOV</p>
                   </>
                 )}
              </div>
            </TabsContent>

            <TabsContent value="youtube" className="mt-0 space-y-2">
               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">YouTube Video Link</Label>
               <div className="relative group">
                 <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                 <Input placeholder="https://youtube.com/watch?v=..." value={formData.youtubeUrl} onChange={(e) => setFormData({...formData, youtubeUrl: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12" />
               </div>
            </TabsContent>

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
                    <span>ANCHORING ASSET...</span>
                 </div>
              ) : "COMMIT TO PLAYLIST"}
            </Button>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
