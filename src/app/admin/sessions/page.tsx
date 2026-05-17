"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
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
  Users,
  UploadCloud,
  Camera,
  FileVideo
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle 
} from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { collection, query, where, addDoc, doc, updateDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { uploadFileToCloudinary } from '@/lib/storage';

export default function SessionManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  
  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tutor: '',
    batchId: '',
    courseId: '',
    startTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    duration: 60,
    status: 'upcoming' as 'upcoming' | 'live' | 'recorded' | 'canceled'
  });

  const sessionsQuery = useMemo(() => db ? query(collection(db, 'sessions'), orderBy('startTime', 'desc')) : null, [db]);
  const { data: sessions, loading } = useCollection(sessionsQuery);
  const { data: teachers } = useCollection(db ? query(collection(db, 'users'), where('role', '==', 'teacher')) : null);

  const filteredSessions = useMemo(() => {
    if (!sessions) return [];
    return sessions.filter(s => 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tutor?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [sessions, searchQuery]);

  const handleOpenAdd = () => {
    setEditingSession(null);
    setVideoFile(null);
    setThumbFile(null);
    setFormData({
      title: '', description: '', tutor: '', batchId: '', courseId: '',
      startTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"), duration: 60, status: 'upcoming'
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title || !formData.tutor || !db) return;
    setIsSubmitting(true);

    try {
      let videoUrl = editingSession?.videoUrl || '';
      let thumbnailUrl = editingSession?.thumbnailUrl || '';
      
      const uploads = [];
      if (videoFile) uploads.push(uploadFileToCloudinary(videoFile, 'sessions').then(url => videoUrl = url));
      if (thumbFile) uploads.push(uploadFileToCloudinary(thumbFile, 'sessions').then(url => thumbnailUrl = url));
      
      await Promise.all(uploads);

      const sessionData = {
        ...formData,
        videoUrl,
        thumbnailUrl,
        updatedAt: new Date().toISOString(),
        createdAt: editingSession?.createdAt || new Date().toISOString(),
      };

      if (editingSession) {
        await updateDoc(doc(db, 'sessions', editingSession.id), sessionData);
        toast({ title: "Updated in Firestore" });
      } else {
        await addDoc(collection(db, 'sessions'), sessionData);
        toast({ title: "Session Saved" });
      }
      setIsDialogOpen(false);
    } catch (e: any) {
      toast({ variant: "destructive", title: "Save Failed", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently remove this session?')) return;
    await deleteDoc(doc(db, 'sessions', id));
    toast({ title: "Session Removed" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-3xl font-black uppercase italic">Studio Control</h1>
        </div>
        <div className="flex items-center gap-4">
          <Input placeholder="Search sessions..." className="h-12 bg-secondary border-none rounded-2xl" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          <Button onClick={handleOpenAdd} className="h-12 rounded-full bg-primary text-white font-black px-6"><Plus className="mr-2" /> NEW SESSION</Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredSessions.map((session: any) => (
            <Card key={session.id} className="border-none rounded-[3rem] bg-card p-10 space-y-6 shadow-sm">
              <div className="flex justify-between items-start">
                <FileVideo className="w-10 h-10 text-primary" />
                <span className="text-[10px] font-black uppercase bg-secondary px-3 py-1 rounded-full">{session.status}</span>
              </div>
              <h3 className="text-2xl font-black uppercase italic leading-none">{session.title}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase">{session.tutor}</p>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => { setEditingSession(session); setFormData({...session}); setIsDialogOpen(true); }}>EDIT</Button>
                <Button variant="ghost" size="icon" className="bg-destructive/10 text-destructive rounded-xl" onClick={() => handleDelete(session.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </Card>
          ))}
        </div>
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl rounded-[3rem] p-10">
          <DialogTitle className="text-2xl font-black uppercase italic">Session Node</DialogTitle>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div onClick={() => thumbInputRef.current?.click()} className="h-32 border-2 border-dashed rounded-2xl flex items-center justify-center cursor-pointer">
                <input type="file" ref={thumbInputRef} className="hidden" accept="image/*" onChange={(e) => setThumbFile(e.target.files?.[0] || null)} />
                {thumbFile ? <span className="text-xs font-bold">{thumbFile.name}</span> : <Camera className="text-muted-foreground" />}
              </div>
              <div onClick={() => videoInputRef.current?.click()} className="h-32 border-2 border-dashed rounded-2xl flex items-center justify-center cursor-pointer">
                <input type="file" ref={videoInputRef} className="hidden" accept="video/mp4" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} />
                {videoFile ? <span className="text-xs font-bold">{videoFile.name}</span> : <UploadCloud className="text-muted-foreground" />}
              </div>
            </div>
            <Input placeholder="Session Title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="h-14 bg-secondary" />
            <Select value={formData.tutor} onValueChange={(v) => setFormData({...formData, tutor: v})}>
              <SelectTrigger className="h-14 bg-secondary"><SelectValue placeholder="Tutor" /></SelectTrigger>
              <SelectContent>{teachers?.map((t: any) => <SelectItem key={t.id} value={t.displayName}>{t.displayName}</SelectItem>)}</SelectContent>
            </Select>
            <Button onClick={handleSave} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest">{isSubmitting ? <Loader2 className="animate-spin" /> : "COMMIT TO FIRESTORE"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
