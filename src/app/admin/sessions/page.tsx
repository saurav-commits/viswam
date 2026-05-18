"use client";

import { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection } from '@/firebase';
import { 
  ArrowLeft, 
  Plus, 
  Video, 
  Trash2, 
  Search,
  Check,
  Loader2,
  UploadCloud,
  FileVideo,
  PlayCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle 
} from '@/components/ui/dialog';
import { collection, query, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { uploadToCloudinaryAndFirestore } from '@/lib/storage';

export default function SessionManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);

  const [formData, setFormData] = useState({ title: '', category: '', description: '' });

  // Corrected collection name: sessions
  const sessionsQuery = useMemo(() => db ? query(collection(db, 'sessions'), orderBy('uploadedAt', 'desc')) : null, [db]);
  const { data: videos, loading } = useCollection(sessionsQuery);

  const filteredVideos = useMemo(() => {
    if (!videos) return [];
    return videos.filter(v => 
      v.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [videos, searchQuery]);

  const handleSave = async () => {
    if (!formData.title || !formData.category || !selectedVideo) {
      window.alert("Please fill all fields and select a video file.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await uploadToCloudinaryAndFirestore(selectedVideo, {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        collectionName: 'sessions',
        type: 'video'
      });
      
      toast({ title: "Video Session Live", description: "Durable record saved to Firestore." });
      setIsDialogOpen(false);
      setSelectedVideo(null);
      setFormData({ title: '', category: '', description: '' });
    } catch (e: any) {
      window.alert("Upload Failed: " + e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently remove this session?')) return;
    try {
      await deleteDoc(doc(db, 'sessions', id));
      toast({ title: "Session Removed" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Studio Control</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">VOD Management</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search sessions..." className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <Button onClick={() => setIsDialogOpen(true)} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20">
            <Plus className="mr-2 w-5 h-5" /> NEW SESSION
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
            <p className="text-xl font-black uppercase italic">No session metadata in Firestore</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredVideos.map((video: any) => (
              <Card key={video.id} className="border-none rounded-[3rem] bg-card p-10 space-y-6 shadow-sm group hover:shadow-2xl transition-all">
                <div className="aspect-video relative rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center shadow-inner">
                   <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center justify-center">
                      <PlayCircle className="w-12 h-12 text-white" />
                   </div>
                   <FileVideo className="w-10 h-10 text-white/20" />
                </div>
                <div>
                  <h3 className="text-2xl font-black uppercase italic leading-none truncate">{video.title}</h3>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-2">{video.category}</p>
                </div>
                <div className="flex gap-2">
                  <Button asChild className="flex-1 h-12 rounded-2xl bg-secondary text-foreground hover:bg-primary hover:text-white font-black uppercase text-[10px] tracking-widest transition-all">
                    <a href={video.videoUrl} target="_blank" rel="noopener noreferrer">Start Stream</a>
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl rounded-[3rem] p-10 outline-none">
          <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter mb-4">Upload Masterclass</DialogTitle>
          <div className="space-y-6">
            <div 
              onClick={() => fileInputRef.current?.click()} 
              className="h-40 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/50 transition-colors gap-3 group"
            >
              <input type="file" ref={fileInputRef} className="hidden" accept="video/mp4,video/x-m4v,video/*" onChange={(e) => setSelectedVideo(e.target.files?.[0] || null)} />
              {selectedVideo ? (
                <div className="text-center">
                  <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-2" />
                  <p className="text-xs font-bold text-green-600 truncate max-w-[200px]">{selectedVideo.name}</p>
                </div>
              ) : (
                <>
                  <UploadCloud className="w-10 h-10 text-muted-foreground group-hover:text-primary transition-colors" />
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Select MP4 Video File</p>
                </>
              )}
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Session Title</Label>
                <Input placeholder="e.g. Quantum Mechanics 101" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Module Category</Label>
                <Input placeholder="e.g. JEE Advanced" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold" />
              </div>
            </div>

            <Button onClick={handleSave} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 rounded-full transition-all">
              {isSubmitting ? <Loader2 className="animate-spin mr-2 w-5 h-5" /> : "START UPLOAD"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
