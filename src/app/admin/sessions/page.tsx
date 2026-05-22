
"use client";

import { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useUser } from '@/firebase';
import { 
  ArrowLeft, 
  Plus, 
  Video, 
  Trash2, 
  Search,
  Check,
  Loader2,
  Youtube,
  Link2,
  PlayCircle,
  FileVideo,
  UploadCloud,
  AlertCircle,
  X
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
  DialogDescription,
  DialogClose
} from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { collection, query, deleteDoc, doc, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { uploadFileToCloudinary, validateVideo } from '@/lib/storage';
import { cn } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

export default function SessionManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadType, setUploadType] = useState<'youtube' | 'file'>('youtube');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({ 
    title: '', 
    category: 'Academic', 
    videoUrl: '', 
    tutor: '', 
    courseId: 'general',
    duration: '60',
    description: ''
  });

  const sessionsQuery = useMemo(() => db ? query(collection(db, 'sessions'), orderBy('createdAt', 'desc')) : null, [db]);
  const coursesQuery = useMemo(() => db ? query(collection(db, 'courses'), orderBy('courseName', 'asc')) : null, [db]);
  
  const { data: videos, loading } = useCollection(sessionsQuery);
  const { data: courses } = useCollection(coursesQuery);

  const filteredVideos = useMemo(() => {
    if (!videos) return [];
    return videos.filter(v => 
      v.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [videos, searchQuery]);

  const handleSave = async () => {
    if (!formData.title || !db || !user) {
      toast({ variant: "destructive", title: "Incomplete Data", description: "Designation and course link are required." });
      return;
    }

    if (uploadType === 'file' && !selectedFile) {
      toast({ variant: "destructive", title: "No Asset", description: "Please select an MP4 masterclass to upload." });
      return;
    }

    setIsSubmitting(true);
    
    // Background Processing starts here
    const { dismiss } = toast({ 
      title: "Establishing Academic Node...", 
      description: "Processing asset in durable background pipeline." 
    });

    try {
      let finalUrl = formData.videoUrl;
      const sessionId = uuidv4();

      if (uploadType === 'file' && selectedFile) {
        validateVideo(selectedFile);
        finalUrl = await uploadFileToCloudinary(selectedFile, 'sessions');
      }

      const sessionData = {
        sessionId,
        title: formData.title,
        description: formData.description || 'Proprietary Viswam Physics Masterclass.',
        category: formData.category || 'Academic',
        videoUrl: finalUrl,
        instructorName: formData.tutor || user.displayName || 'Academy Faculty',
        tutor: formData.tutor || user.displayName || 'Academy Faculty', // for compatibility
        courseId: formData.courseId,
        startTime: new Date().toISOString(),
        createdAt: serverTimestamp(),
        duration: parseInt(formData.duration) || 60,
        status: 'recorded',
        videoType: uploadType === 'file' ? 'mp4' : 'youtube',
        visibility: 'public',
        viewCount: 0,
        thumbnailUrl: `https://picsum.photos/seed/${Math.random()}/400/250`,
        source: uploadType
      };

      await addDoc(collection(db, 'sessions'), sessionData);
      
      dismiss();
      toast({ title: "Node Anchored", description: "Masterclass is now live in the library." });
      
      // Cleanup and close
      setIsDialogOpen(false);
      resetForm();
    } catch (e: any) {
      dismiss();
      toast({ variant: "destructive", title: "Anchor Failed", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ title: '', category: 'Academic', videoUrl: '', tutor: '', courseId: 'general', duration: '60', description: '' });
    setSelectedFile(null);
    setUploadType('youtube');
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently remove this session node from durable hub?')) return;
    try {
      await deleteDoc(doc(db, 'sessions', id));
      toast({ title: "Node Removed" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Studio Control</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Universal Session Manager</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-64 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input placeholder="Search sessions..." className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <Button onClick={() => setIsDialogOpen(true)} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            <Plus className="mr-2 w-5 h-5" /> FORGE SESSION
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-secondary rounded-[3rem] animate-pulse" />)}
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-4">
            <Video className="w-20 h-20" />
            <p className="text-xl font-black uppercase italic">No session nodes anchored</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredVideos.map((video: any) => (
              <Card key={video.id} className="border-none rounded-[3rem] bg-card p-10 space-y-6 shadow-sm group hover:shadow-2xl transition-all relative overflow-hidden">
                <div className="aspect-video relative rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center shadow-inner">
                   <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center justify-center">
                      <PlayCircle className="w-12 h-12 text-white" />
                   </div>
                   {video.videoType === 'mp4' || video.source === 'file' ? (
                     <FileVideo className="w-10 h-10 text-primary/40" />
                   ) : (
                     <Youtube className="w-10 h-10 text-red-500/40" />
                   )}
                   <div className="absolute top-4 right-4">
                      <span className="bg-black/60 backdrop-blur-md text-[8px] font-black text-white px-3 py-1 rounded-full uppercase tracking-tighter">
                        {video.videoType === 'mp4' || video.source === 'file' ? 'Internal' : 'YouTube'}
                      </span>
                   </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black uppercase italic leading-none truncate">{video.title}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] bg-primary/10 text-primary font-black px-3 py-1 rounded-full uppercase">{video.category}</span>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase truncate">by {video.instructorName || video.tutor}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button asChild className="flex-1 h-12 rounded-2xl bg-secondary text-foreground hover:bg-primary hover:text-white font-black uppercase text-[10px] tracking-widest transition-all">
                    <a href={video.videoUrl} target="_blank" rel="noopener noreferrer">Verify Node</a>
                  </Button>
                  <Button variant="ghost" size="icon" className="h-12 w-12 bg-destructive/10 text-destructive rounded-2xl hover:bg-destructive/20" onClick={() => handleDelete(video.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={(o) => { if(!isSubmitting) setIsDialogOpen(o); if(!o && !isSubmitting) resetForm(); }}>
        <DialogContent className="max-w-xl rounded-[3rem] p-10 outline-none gap-8 shadow-2xl overflow-y-auto max-h-[90vh] no-scrollbar border-none">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">Forge Academic Node</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Metadata + Stream linking for durable library</DialogDescription>
            </div>
            {!isSubmitting && (
              <DialogClose className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center hover:bg-muted">
                <X className="w-5 h-5" />
              </DialogClose>
            )}
          </div>
          
          <Tabs value={uploadType} onValueChange={(v: any) => setUploadType(v)} className="space-y-6">
            <TabsList className="bg-secondary p-1 rounded-2xl w-full grid grid-cols-2">
              <TabsTrigger value="youtube" className="rounded-xl font-bold uppercase text-[10px] tracking-widest gap-2">
                <Youtube className="w-3 h-3" /> YouTube Link
              </TabsTrigger>
              <TabsTrigger value="file" className="rounded-xl font-bold uppercase text-[10px] tracking-widest gap-2">
                <FileVideo className="w-3 h-3" /> MP4 Asset
              </TabsTrigger>
            </TabsList>

            <TabsContent value="youtube" className="space-y-4 mt-0">
               <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">YouTube Video Link</Label>
                <div className="relative group">
                  <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    placeholder="https://youtube.com/watch?v=..." 
                    value={formData.videoUrl} 
                    onChange={(e) => setFormData({...formData, videoUrl: e.target.value})} 
                    className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12" 
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="file" className="space-y-4 mt-0">
               <div 
                 onClick={() => !isSubmitting && fileInputRef.current?.click()}
                 className={cn(
                   "h-32 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center cursor-pointer transition-all gap-2 group",
                   selectedFile ? "bg-green-500/5 border-green-500/40" : "bg-secondary border-border hover:border-primary/50",
                   isSubmitting && "opacity-50 cursor-not-allowed"
                 )}
               >
                  <input type="file" ref={fileInputRef} className="hidden" accept="video/mp4,video/x-m4v,video/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
                  {selectedFile ? (
                    <div className="text-center">
                       <Check className="w-8 h-8 text-green-500 mx-auto mb-1" />
                       <p className="text-[10px] font-black uppercase text-green-600 truncate max-w-[200px]">{selectedFile.name}</p>
                    </div>
                  ) : (
                    <>
                       <UploadCloud className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                       <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select MP4 Masterclass</p>
                    </>
                  )}
               </div>
            </TabsContent>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Session Title</Label>
                <Input 
                  placeholder="e.g. Kinetic Theory of Gases" 
                  value={formData.title} 
                  onChange={(e) => setFormData({...formData, title: e.target.value})} 
                  className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" 
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Link to Curriculum Track</Label>
                <Select value={formData.courseId} onValueChange={(v) => setFormData({...formData, courseId: v})} disabled={isSubmitting}>
                  <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                    <SelectValue placeholder="Select specific course" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border rounded-2xl">
                    <SelectItem value="general" className="font-bold">General Knowledge Hub</SelectItem>
                    {courses?.map((c: any) => (
                      <SelectItem key={c.id} value={c.id} className="font-bold">{c.courseName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Subject Category</Label>
                  <Input 
                    placeholder="e.g. Science" 
                    value={formData.category} 
                    onChange={(e) => setFormData({...formData, category: e.target.value})} 
                    className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" 
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Faculty Name</Label>
                  <Input 
                    placeholder="Lead Instructor" 
                    value={formData.tutor} 
                    onChange={(e) => setFormData({...formData, tutor: e.target.value})} 
                    className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" 
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Brief Summary</Label>
                <Textarea 
                  placeholder="What will students learn?" 
                  value={formData.description} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})} 
                  className="bg-secondary border-none rounded-2xl font-bold px-6 min-h-[80px]" 
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <Button onClick={handleSave} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 rounded-full transition-all hover:scale-102">
              {isSubmitting ? (
                <div className="flex items-center gap-3">
                   <Loader2 className="animate-spin w-5 h-5" />
                   <span>ANCHORING NODE...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                   <Check className="w-5 h-5" />
                   <span>COMMIT SESSION</span>
                </div>
              )}
            </Button>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
