"use client";

import { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Plus, 
  Video, 
  Calendar, 
  Clock, 
  Trash2, 
  Edit3, 
  Search,
  Check,
  X,
  Loader2,
  GraduationCap,
  Users,
  VideoOff,
  Link2,
  AlertCircle,
  UploadCloud,
  Camera,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useFirestore, useCollection, useStorage } from '@/firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy,
  where
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { createGoogleMeetLink, hasSchedulingConflict } from '@/lib/google-meet';
import { format } from 'date-fns';
import { uploadFile } from '@/lib/storage';

export default function SessionManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  
  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsNotifyOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // File states
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const [thumbProgress, setThumbProgress] = useState(0);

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

  // Queries
  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'sessions'), orderBy('startTime', 'desc'));
  }, [db]);

  const batchesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'batches'), orderBy('name', 'asc'));
  }, [db]);

  const teachersQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'users'), where('role', '==', 'teacher'));
  }, [db]);

  const { data: sessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);
  const { data: batches } = useCollection(db ? batchesQuery : null);
  const { data: teachers } = useCollection(db ? teachersQuery : null);

  const filteredSessions = useMemo(() => {
    if (!sessions) return [];
    return sessions.filter(s => 
      (s as any).title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s as any).tutor.toLowerCase().includes(searchQuery.toLowerCase())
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
    setIsNotifyOpen(true);
  };

  const handleOpenEdit = (session: any) => {
    setEditingSession(session);
    setVideoFile(null);
    setThumbFile(null);
    setFormData({
      title: session.title,
      description: session.description || '',
      tutor: session.tutor,
      batchId: session.batchId || '',
      courseId: session.courseId || '',
      startTime: session.startTime,
      duration: session.duration || 60,
      status: session.status
    });
    setIsNotifyOpen(true);
  };

  const handleSave = async () => {
    if (!db || !storage || !formData.title || !formData.tutor) return;
    
    // Check conflicts for new sessions
    if (!editingSession && hasSchedulingConflict(sessions || [], formData.startTime, formData.duration)) {
      if (!confirm("This session overlaps with another scheduled session. Proceed anyway?")) return;
    }

    setIsSubmitting(true);

    try {
      let meetingLink = editingSession?.meetingLink;
      let videoUrl = editingSession?.videoUrl || '';
      let thumbnailUrl = editingSession?.thumbnailUrl || '';
      
      // 1. Upload Video if recorded
      if (videoFile) {
        videoUrl = await uploadFile(
          storage, 
          `sessions/videos/${Date.now()}_${videoFile.name}`, 
          videoFile, 
          setVideoProgress
        );
      }

      // 2. Upload Thumbnail
      if (thumbFile) {
        thumbnailUrl = await uploadFile(
          storage, 
          `sessions/thumbs/${Date.now()}_${thumbFile.name}`, 
          thumbFile, 
          setThumbProgress
        );
      }

      // 3. Generate Meet Link for upcoming/live
      if (!meetingLink && formData.status !== 'canceled' && formData.status !== 'recorded') {
        const meet = await createGoogleMeetLink(formData.title);
        meetingLink = meet.meetingUrl;
      }

      const sessionData = {
        ...formData,
        meetingLink: meetingLink || '',
        videoUrl,
        thumbnailUrl,
        updatedAt: new Date().toISOString(),
        createdAt: editingSession ? editingSession.createdAt : new Date().toISOString()
      };

      // Non-blocking write for instant deployment feel
      if (editingSession) {
        updateDoc(doc(db, 'sessions', editingSession.id), sessionData).catch((e) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `sessions/${editingSession.id}`, operation: 'update', requestResourceData: sessionData }));
        });
        toast({ title: "Session Updated" });
      } else {
        addDoc(collection(db, 'sessions'), sessionData).catch((e) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'sessions', operation: 'create', requestResourceData: sessionData }));
        });
        
        // Notify Batch logic
        const notificationData = {
          userId: 'all',
          title: 'Class Node Synchronized',
          message: `Physics Masterclass: ${formData.title} is now in the persistent hub.`,
          type: 'announcement',
          status: 'unread',
          timestamp: new Date().toISOString()
        };
        addDoc(collection(db, 'notifications'), notificationData);
        
        toast({ title: "Session Scheduled", description: "All assets hosted in Cloud Storage." });
      }
      setIsNotifyOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Deployment Error", description: "Check logs for details." });
    } finally {
      setIsSubmitting(false);
      setVideoProgress(0);
      setThumbProgress(0);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Are you sure you want to delete this session permanently?')) return;
    deleteDoc(doc(db, 'sessions', id)).catch((e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `sessions/${id}`, operation: 'delete' }));
    });
    toast({ title: "Session Deleted" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24 transition-colors duration-300">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-black text-foreground tracking-tighter leading-none italic uppercase">Live Hub</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Persistent Content Node</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group w-full md:w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search sessions..." 
              className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={handleOpenAdd} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            <Plus className="w-5 h-5 mr-2" /> ADD SESSION
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        {sessionsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-secondary rounded-[3rem] animate-pulse" />)}
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-6">
             <VideoOff className="w-20 h-20" />
             <p className="text-2xl font-black italic uppercase tracking-tighter">No Active Nodes</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredSessions.map((session: any) => (
              <Card key={session.id} className="border-none rounded-[3rem] bg-card shadow-sm p-10 flex flex-col justify-between group hover:shadow-xl transition-all duration-500 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                
                <div className="space-y-6 relative z-10">
                  <div className="flex items-start justify-between">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
                      <Video className="w-7 h-7 text-primary" />
                    </div>
                    <span className={cn(
                      "text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full",
                      session.status === 'live' ? "bg-red-500 text-white animate-pulse" : 
                      session.status === 'recorded' ? "bg-green-500/10 text-green-600" : "bg-slate-500/10 text-slate-600"
                    )}>
                      {session.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-black tracking-tight leading-none italic uppercase line-clamp-2">{session.title}</h3>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                       <Users className="w-3 h-3 text-primary" /> {session.tutor}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                    <div className="space-y-1">
                      <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Start Time</p>
                      <p className="text-[10px] font-bold text-foreground">{format(new Date(session.startTime), 'MMM d, p')}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Type</p>
                      <p className="text-[10px] font-bold text-foreground">{session.videoUrl ? 'VOD' : 'Meet Link'}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-10 relative z-10">
                  <Button 
                    variant="outline"
                    className="flex-1 h-12 rounded-2xl border-primary/20 text-primary hover:bg-primary/5 font-black text-[10px] uppercase tracking-widest"
                    onClick={() => handleOpenEdit(session)}
                  >
                    CONFIG
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleDelete(session.id)}
                    className="h-12 w-12 rounded-2xl bg-destructive/10 text-destructive hover:bg-destructive/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsNotifyOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-xl p-10 gap-8 shadow-2xl outline-none max-h-[90vh] overflow-y-auto">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black italic uppercase">{editingSession ? 'Update Node' : 'Initialize Node'}</DialogTitle>
            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Permanent cloud asset hosting enabled</p>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Thumbnail (IMG)</Label>
                <div 
                  onClick={() => thumbInputRef.current?.click()}
                  className="h-24 bg-secondary rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer group"
                >
                  <input type="file" ref={thumbInputRef} className="hidden" accept="image/*" onChange={(e) => setThumbFile(e.target.files?.[0] || null)} />
                  {thumbFile ? <CheckCircle2 className="w-6 h-6 text-green-500" /> : <Camera className="w-6 h-6 text-muted-foreground" />}
                  {isSubmitting && thumbProgress > 0 && <Progress value={thumbProgress} className="w-1/2 h-1 mt-2" />}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Lecture File (MP4)</Label>
                <div 
                  onClick={() => videoInputRef.current?.click()}
                  className="h-24 bg-secondary rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer group"
                >
                  <input type="file" ref={videoInputRef} className="hidden" accept="video/mp4" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} />
                  {videoFile ? <CheckCircle2 className="w-6 h-6 text-green-500" /> : <UploadCloud className="w-6 h-6 text-muted-foreground" />}
                  {isSubmitting && videoProgress > 0 && <Progress value={videoProgress} className="w-1/2 h-1 mt-2" />}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Session Title</Label>
              <Input 
                placeholder="e.g. Wave Optics Fundamentals"
                className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Assigned Faculty</Label>
                <Select value={formData.tutor} onValueChange={(v) => setFormData({...formData, tutor: v})}>
                  <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                    <SelectValue placeholder="Select faculty" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border rounded-2xl">
                    {teachers?.map((t: any) => (
                      <SelectItem key={t.id} value={t.displayName} className="font-bold">{t.displayName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Status</Label>
                <Select value={formData.status} onValueChange={(v: any) => setFormData({...formData, status: v})}>
                  <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border rounded-2xl">
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="live">Live</SelectItem>
                    <SelectItem value="recorded">Recorded (VOD)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Course/Batch</Label>
              <Select value={formData.courseId} onValueChange={(v) => setFormData({...formData, courseId: v})}>
                <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                  <SelectValue placeholder="Link to module" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border rounded-2xl">
                  {batches?.map((b: any) => (
                    <SelectItem key={b.id} value={b.courseId} className="font-bold">{b.name} ({b.courseTitle})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Node Description</Label>
              <Textarea 
                placeholder="Topic breakdown..."
                className="bg-secondary border-none rounded-2xl font-bold p-6 min-h-[100px]"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>
          </div>

          <Button 
            onClick={handleSave} 
            disabled={isSubmitting || !formData.title} 
            className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-102"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>UPLOADING ASSETS...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 mr-2" />
                <span>DEPLOY PERMANENT NODE</span>
              </div>
            )}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
