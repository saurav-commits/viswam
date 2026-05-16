"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection } from '@/firebase';
import { 
  ArrowLeft, 
  Plus, 
  Video, 
  Trash2, 
  Edit3, 
  Search,
  Check,
  Loader2,
  Users,
  VideoOff,
  UploadCloud,
  Camera,
  CheckCircle2,
  PlayCircle,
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
import { 
  collection, 
  query, 
  where,
  addDoc
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { uploadFileToSupabase } from '@/lib/storage';
import { supabase } from '@/lib/supabase';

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
  
  // Real database state
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // File states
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

  const fetchSessions = async () => {
    setLoading(true);
    const { data } = await supabase.from('sessions').select('*').order('start_time', { ascending: false });
    setSessions(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const batchesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'batches'));
  }, [db]);

  const teachersQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'users'), where('role', '==', 'teacher'));
  }, [db]);

  const { data: batches } = useCollection(db ? batchesQuery : null);
  const { data: teachers } = useCollection(db ? teachersQuery : null);

  const filteredSessions = useMemo(() => {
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
      title: '',
      description: '',
      tutor: '',
      batchId: '',
      courseId: '',
      startTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      duration: 60,
      status: 'upcoming'
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title || !formData.tutor) return;
    setIsSubmitting(true);

    try {
      let videoUrl = editingSession?.video_url || '';
      let thumbnailUrl = editingSession?.thumbnail_url || '';
      
      const uploadPromises = [];
      
      if (videoFile) {
        uploadPromises.push((async () => {
          videoUrl = await uploadFileToSupabase('sessions', videoFile, `v_${Date.now()}`);
        })());
      }

      if (thumbFile) {
        uploadPromises.push((async () => {
          thumbnailUrl = await uploadFileToSupabase('sessions', thumbFile, `t_${Date.now()}`);
        })());
      }

      await Promise.all(uploadPromises);

      const sessionData = {
        title: formData.title,
        description: formData.description,
        tutor: formData.tutor,
        batch_id: formData.batchId,
        course_id: formData.courseId,
        start_time: formData.startTime,
        duration: formData.duration,
        status: formData.status,
        video_url: videoUrl,
        thumbnail_url: thumbnailUrl,
        updated_at: new Date().toISOString(),
        created_at: editingSession ? editingSession.created_at : new Date().toISOString(),
      };

      if (editingSession) {
        await supabase.from('sessions').update(sessionData).eq('id', editingSession.id);
        toast({ title: "Updated permanently" });
      } else {
        await supabase.from('sessions').insert(sessionData);
        toast({ title: "Session saved to database" });
        
        // Notify students via Firestore (still good for real-time alerts)
        if (db) {
          addDoc(collection(db, 'notifications'), {
            userId: 'all',
            title: 'New Lecture',
            message: `${formData.title} is now available.`,
            type: 'success',
            status: 'unread',
            timestamp: new Date().toISOString()
          });
        }
      }
      
      setIsDialogOpen(false);
      fetchSessions();
    } catch (e) {
      toast({ variant: "destructive", title: "Save failed" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently remove this session from PostgreSQL?')) return;
    try {
      await supabase.from('sessions').delete().eq('id', id);
      toast({ title: "Session purged" });
      fetchSessions();
    } catch (e) {
      toast({ variant: "destructive", title: "Deletion failed" });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24 transition-colors duration-300">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-black text-foreground tracking-tighter leading-none italic uppercase">Studio Control</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Persistent Asset Hub • PostgreSQL</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group w-full md:w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search database..." 
              className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={handleOpenAdd} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl hover:scale-105 transition-all">
            <Plus className="w-5 h-5 mr-2" /> NEW RECORD
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-secondary rounded-[3rem] animate-pulse" />)}
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-6">
             <VideoOff className="w-20 h-20" />
             <p className="text-2xl font-black italic uppercase tracking-tighter">No Database Records</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredSessions.map((session: any) => (
              <Card key={session.id} className="border-none rounded-[3rem] bg-card shadow-sm p-10 flex flex-col justify-between group hover:shadow-xl transition-all duration-500 relative overflow-hidden">
                <div className="space-y-6">
                  <div className="flex items-start justify-between">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
                      {session.video_url ? <FileVideo className="w-7 h-7 text-primary" /> : <PlayCircle className="w-7 h-7 text-amber-600" />}
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-secondary">
                      {session.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-black tracking-tight leading-none italic uppercase line-clamp-2">{session.title}</h3>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                       <Users className="w-3 h-3 text-primary" /> {session.tutor}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-10">
                  <Button 
                    variant="outline"
                    className="flex-1 h-12 rounded-2xl border-primary/20 text-primary hover:bg-primary/5 font-black text-[10px] uppercase tracking-widest"
                    onClick={() => { setEditingSession(session); setFormData({
                      title: session.title,
                      description: session.description || '',
                      tutor: session.tutor,
                      batchId: session.batch_id || '',
                      courseId: session.course_id || '',
                      startTime: session.start_time,
                      duration: session.duration || 60,
                      status: session.status
                    }); setIsDialogOpen(true); }}
                  >
                    EDIT
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleDelete(session.id)}
                    className="h-12 w-12 rounded-2xl bg-destructive/10 text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-xl p-10 gap-8 shadow-2xl max-h-[90vh] overflow-y-auto outline-none">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black italic uppercase">{editingSession ? 'Update Database Record' : 'New Database Record'}</DialogTitle>
            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Persistent Supabase PostgreSQL Storage</p>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Thumbnail (Supabase)</Label>
                <div 
                  onClick={() => thumbInputRef.current?.click()}
                  className="h-32 bg-secondary rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:border-primary/50"
                >
                  <input type="file" ref={thumbInputRef} className="hidden" accept="image/*" onChange={(e) => setThumbFile(e.target.files?.[0] || null)} />
                  {thumbFile ? (
                    <p className="text-[9px] font-bold text-green-600 uppercase truncate px-4">{thumbFile.name}</p>
                  ) : <Camera className="w-6 h-6 text-muted-foreground" />}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Lecture (Supabase)</Label>
                <div 
                  onClick={() => videoInputRef.current?.click()}
                  className="h-32 bg-secondary rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:border-primary/50"
                >
                  <input type="file" ref={videoInputRef} className="hidden" accept="video/mp4" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} />
                  {videoFile ? (
                    <p className="text-[9px] font-bold text-green-600 uppercase truncate px-4">{videoFile.name}</p>
                  ) : <UploadCloud className="w-6 h-6 text-muted-foreground" />}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Input placeholder="Session Title" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
              
              <div className="grid grid-cols-2 gap-4">
                <Select value={formData.tutor} onValueChange={(v) => setFormData({...formData, tutor: v})}>
                  <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                    <SelectValue placeholder="Tutor" />
                  </SelectTrigger>
                  <SelectContent className="bg-card">
                    {teachers?.map((t: any) => <SelectItem key={t.id} value={t.displayName}>{t.displayName}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={formData.status} onValueChange={(v: any) => setFormData({...formData, status: v})}>
                  <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className="bg-card">
                    <SelectItem value="recorded">Recorded</SelectItem>
                    <SelectItem value="live">Live</SelectItem>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Textarea 
                placeholder="Curriculum Breakdown..."
                className="bg-secondary border-none rounded-2xl font-bold p-6 min-h-[100px]"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>
          </div>

          <Button 
            onClick={handleSave} 
            disabled={isSubmitting || !formData.title || !formData.tutor} 
            className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "SAVE TO POSTGRESQL"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}