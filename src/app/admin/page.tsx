"use client";

import { useEffect, useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { 
  Users, 
  Activity, 
  Globe, 
  Video, 
  Upload, 
  Settings, 
  Bell, 
  FileBox, 
  FileText,
  ChevronRight,
  ShieldCheck,
  Loader2,
  Plus,
  Trash2,
  Youtube,
  FileVideo,
  Eye,
  BookMarked,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { collection, addDoc, deleteDoc, doc, query, orderBy, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';
import Image from 'next/image';

const ADMIN_PHONE = "+918638366294";
const ADMIN_EMAILS = ["admin@viswamphysics.com", "iawebcommunity@gmail.com", "emr09147@gmail.com"];

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCourseOpen, setIsCourseOpen] = useState(false);
  
  const [newSession, setNewSession] = useState({ title: '', url: '', type: 'youtube' });
  const [newCourse, setNewCourse] = useState({ title: '', targetExam: 'NEET', description: '', thumbnailUrl: '' });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(50));
  }, [db]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: sessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);
  const { data: courses, loading: coursesLoading } = useCollection(db ? coursesQuery : null);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace('/auth');
      return;
    }

    const hasAccess = user.phoneNumber === ADMIN_PHONE || (user.email && ADMIN_EMAILS.includes(user.email));

    if (hasAccess) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
      router.replace('/dashboard');
    }
  }, [user, authLoading, router]);

  const handleAddSession = () => {
    if (!db || !newSession.title || !newSession.url) {
      toast({ variant: "destructive", title: "Error", description: "Please fill in all fields." });
      return;
    }

    setIsSubmitting(true);
    const sessionData = {
      title: newSession.title,
      videoUrl: newSession.url,
      status: 'recorded',
      tutor: user?.displayName || 'Admin',
      startTime: new Date().toISOString(), 
      duration: 60,
      thumbnailUrl: newSession.type === 'youtube' 
        ? `https://img.youtube.com/vi/${extractYoutubeId(newSession.url)}/0.jpg` 
        : 'https://picsum.photos/seed/physics/400/250'
    };

    addDoc(collection(db, 'sessions'), sessionData)
      .catch(async () => {
        const permissionError = new FirestorePermissionError({
          path: 'sessions',
          operation: 'create',
          requestResourceData: sessionData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
    
    toast({ title: "Success", description: "Session added successfully." });
    setIsUploadOpen(false);
    setNewSession({ title: '', url: '', type: 'youtube' });
    setIsSubmitting(false);
  };

  const handleAddCourse = () => {
    if (!db || !newCourse.title || !newCourse.targetExam) {
      toast({ variant: "destructive", title: "Error", description: "Please fill in title and exam." });
      return;
    }

    setIsSubmitting(true);
    const courseData = {
      ...newCourse,
      color: '#8AC7FF', // Default fallback color
      createdAt: new Date().toISOString()
    };

    addDoc(collection(db, 'courses'), courseData)
      .catch(async () => {
        const permissionError = new FirestorePermissionError({
          path: 'courses',
          operation: 'create',
          requestResourceData: courseData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });

    toast({ title: "Success", description: "Course added successfully." });
    setIsCourseOpen(false);
    setNewCourse({ title: '', targetExam: 'NEET', description: '', thumbnailUrl: '' });
    setIsSubmitting(false);
  };

  const handleDeleteSession = (sessionId: string) => {
    if (!db) return;
    const docRef = doc(db, 'sessions', sessionId);
    deleteDoc(docRef).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: docRef.path, operation: 'delete' }));
    });
    toast({ title: "Deleted", description: "Session removed successfully." });
  };

  const handleDeleteCourse = (courseId: string) => {
    if (!db) return;
    const docRef = doc(db, 'courses', courseId);
    deleteDoc(docRef).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: docRef.path, operation: 'delete' }));
    });
    toast({ title: "Deleted", description: "Course removed successfully." });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCourse({ ...newCourse, thumbnailUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const extractYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  if (authLoading || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!isAuthorized) return null;

  return (
    <div className="min-h-screen bg-[#0A0E17] text-white relative font-body">
      <div className="relative z-10 max-w-3xl mx-auto p-6 md:p-12 space-y-12 pb-24">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30">
              <ShieldCheck className="w-7 h-7 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-3xl font-headline font-bold tracking-tight">Supervisor Dashboard</h1>
              <p className="text-cyan-400/60 text-sm font-medium">Administrative controls.</p>
            </div>
          </div>
          <Button asChild variant="outline" className="rounded-xl border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/10 h-11 px-6 font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-cyan-500/5">
            <Link href="/dashboard" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Preview Student View
            </Link>
          </Button>
        </header>

        <section className="space-y-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-white/5 border-none rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-xs uppercase">Users</span>
              </div>
              <p className="text-xl font-bold font-mono">1,248</p>
            </Card>
            <Card className="bg-white/5 border-none rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <Video className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-xs uppercase">Sessions</span>
              </div>
              <p className="text-xl font-bold font-mono">{sessions?.length || 0}</p>
            </Card>
            <Card className="bg-white/5 border-none rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <BookMarked className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-xs uppercase">Courses</span>
              </div>
              <p className="text-xl font-bold font-mono">{courses?.length || 0}</p>
            </Card>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Management Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
              <DialogTrigger asChild>
                <button className="flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all">
                  <div className="flex items-center gap-4">
                    <Upload className="w-5 h-5 text-cyan-400" />
                    <span className="font-semibold text-sm">Upload Session</span>
                  </div>
                  <Plus className="w-4 h-4 text-muted-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent className="bg-[#0A0E17] border-white/10 text-white rounded-3xl">
                <DialogHeader><DialogTitle>Add New Session</DialogTitle></DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase">Title</Label>
                    <Input placeholder="Session Name" className="bg-white/5" value={newSession.title} onChange={(e) => setNewSession({...newSession, title: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase">YouTube Link</Label>
                    <Input placeholder="URL" className="bg-white/5" value={newSession.url} onChange={(e) => setNewSession({...newSession, url: e.target.value})} />
                  </div>
                </div>
                <DialogFooter>
                  <Button className="w-full bg-primary" onClick={handleAddSession} disabled={isSubmitting}>Save Session</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={isCourseOpen} onOpenChange={setIsCourseOpen}>
              <DialogTrigger asChild>
                <button className="flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all">
                  <div className="flex items-center gap-4">
                    <BookMarked className="w-5 h-5 text-cyan-400" />
                    <span className="font-semibold text-sm">Add New Course</span>
                  </div>
                  <Plus className="w-4 h-4 text-muted-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent className="bg-[#0A0E17] border-white/10 text-white rounded-3xl">
                <DialogHeader><DialogTitle>Add New Course</DialogTitle></DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase">Target Exam (e.g., NEET, JEE)</Label>
                    <Input placeholder="Exam Name" className="bg-white/5" value={newCourse.targetExam} onChange={(e) => setNewCourse({...newCourse, targetExam: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase">Course Title</Label>
                    <Input placeholder="Course Name" className="bg-white/5" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase">Course Thumbnail</Label>
                    {newCourse.thumbnailUrl ? (
                      <div className="relative aspect-video rounded-xl overflow-hidden group">
                        <img src={newCourse.thumbnailUrl} alt="Preview" className="w-full h-full object-cover" />
                        <button 
                          onClick={() => setNewCourse({...newCourse, thumbnailUrl: ''})}
                          className="absolute top-2 right-2 p-1 bg-black/50 rounded-full hover:bg-black/70"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="w-full h-24 border-dashed border-white/20 bg-white/5 hover:bg-white/10 flex flex-col gap-2"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <ImageIcon className="w-6 h-6 text-muted-foreground" />
                        <span className="text-xs font-medium">Select Thumbnail from Gallery</span>
                      </Button>
                    )}
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleFileSelect} 
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button className="w-full bg-primary" onClick={handleAddCourse} disabled={isSubmitting}>Create Course</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Active Courses ({courses?.length || 0})</h2>
          {coursesLoading ? (
            <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
          ) : (
            <div className="space-y-2">
              {courses?.map((course: any) => (
                <div key={course.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center font-black text-[10px] overflow-hidden bg-white/10">
                      {course.thumbnailUrl ? (
                        <img src={course.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span style={{ color: '#8AC7FF' }}>{course.targetExam}</span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{course.title}</h4>
                      <p className="text-[10px] text-muted-foreground">{course.targetExam} Preparation</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteCourse(course.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Active Sessions ({sessions?.length || 0})</h2>
          {sessionsLoading ? (
            <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
          ) : (
            <div className="space-y-2">
              {sessions?.map((session: any) => (
                <div key={session.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-4 overflow-hidden">
                    <div className="w-10 h-10 rounded-lg bg-white/10 shrink-0 overflow-hidden">
                      {session.thumbnailUrl && <img src={session.thumbnailUrl} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm truncate">{session.title}</h4>
                      <p className="text-[10px] text-muted-foreground truncate">{session.tutor}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteSession(session.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}