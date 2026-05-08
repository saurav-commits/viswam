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
  X,
  LayoutGrid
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
        <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!isAuthorized) return null;

  return (
    <div className="min-h-screen bg-[#0A0E17] text-white relative font-body overflow-x-hidden">
      <div className="relative z-10 max-w-7xl mx-auto p-6 md:p-12 space-y-12 pb-24">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12 border-b border-white/5 pb-12">
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30 shrink-0">
              <ShieldCheck className="w-9 h-9 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-headline font-bold tracking-tight">Supervisor Dashboard</h1>
              <p className="text-cyan-400/60 text-lg font-medium mt-1">Full control over sessions, courses, and platform analytics.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild variant="outline" className="rounded-2xl border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/10 h-14 px-8 font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-cyan-500/5">
              <Link href="/dashboard" className="flex items-center gap-3">
                <Eye className="w-5 h-5" />
                Student View
              </Link>
            </Button>
            <Button variant="outline" className="rounded-2xl border-white/10 text-white hover:bg-white/5 h-14 w-14 p-0 font-bold transition-all hover:scale-105 active:scale-95">
              <Settings className="w-6 h-6" />
            </Button>
          </div>
        </header>

        {/* Analytics Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400/80">Platform Analytics</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnalyticsCard icon={<Users className="w-6 h-6 text-cyan-400" />} label="Total Students" value="1,248" trend="+12% this week" />
            <AnalyticsCard icon={<Video className="w-6 h-6 text-cyan-400" />} label="Video Sessions" value={sessions?.length || 0} trend="3 new today" />
            <AnalyticsCard icon={<BookMarked className="w-6 h-6 text-cyan-400" />} label="Active Courses" value={courses?.length || 0} trend="2 updated" />
            <AnalyticsCard icon={<LayoutGrid className="w-6 h-6 text-cyan-400" />} label="Assessments" value="48" trend="8 pending" />
          </div>
        </section>

        {/* Management Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Left Column: Actions & Courses */}
          <div className="space-y-12">
            <section className="space-y-6">
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400/80">Management Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                  <DialogTrigger asChild>
                    <button className="flex flex-col items-start justify-between p-8 rounded-3xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all text-left h-full">
                      <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center mb-6">
                         <Upload className="w-6 h-6 text-cyan-400" />
                      </div>
                      <div className="space-y-1">
                        <span className="font-bold text-xl block">Upload Session</span>
                        <span className="text-sm text-muted-foreground">Add new lectures or live recordings</span>
                      </div>
                    </button>
                  </DialogTrigger>
                  <DialogContent className="bg-[#0A0E17] border-white/10 text-white rounded-[2.5rem] max-w-lg p-8">
                    <DialogHeader><DialogTitle className="text-2xl font-bold">Add New Session</DialogTitle></DialogHeader>
                    <div className="space-y-6 py-6">
                      <div className="space-y-3">
                        <Label className="text-xs text-muted-foreground uppercase font-black tracking-widest ml-1">Session Title</Label>
                        <Input placeholder="e.g., Quantum Mechanics Part 1" className="h-14 bg-white/5 border-white/10 rounded-xl" value={newSession.title} onChange={(e) => setNewSession({...newSession, title: e.target.value})} />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-xs text-muted-foreground uppercase font-black tracking-widest ml-1">YouTube Link</Label>
                        <Input placeholder="https://youtube.com/watch?v=..." className="h-14 bg-white/5 border-white/10 rounded-xl" value={newSession.url} onChange={(e) => setNewSession({...newSession, url: e.target.value})} />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button className="w-full h-14 rounded-2xl bg-primary text-white font-bold" onClick={handleAddSession} disabled={isSubmitting}>Save Session</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <Dialog open={isCourseOpen} onOpenChange={setIsCourseOpen}>
                  <DialogTrigger asChild>
                    <button className="flex flex-col items-start justify-between p-8 rounded-3xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all text-left h-full">
                      <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center mb-6">
                         <BookMarked className="w-6 h-6 text-cyan-400" />
                      </div>
                      <div className="space-y-1">
                        <span className="font-bold text-xl block">Create Course</span>
                        <span className="text-sm text-muted-foreground">Design new exam-specific study tracks</span>
                      </div>
                    </button>
                  </DialogTrigger>
                  <DialogContent className="bg-[#0A0E17] border-white/10 text-white rounded-[2.5rem] max-w-lg p-8">
                    <DialogHeader><DialogTitle className="text-2xl font-bold">Add New Course</DialogTitle></DialogHeader>
                    <div className="space-y-6 py-6">
                      <div className="space-y-3">
                        <Label className="text-xs text-muted-foreground uppercase font-black tracking-widest ml-1">Target Exam</Label>
                        <Input placeholder="e.g., NEET, JEE Advanced" className="h-14 bg-white/5 border-white/10 rounded-xl" value={newCourse.targetExam} onChange={(e) => setNewCourse({...newCourse, targetExam: e.target.value})} />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-xs text-muted-foreground uppercase font-black tracking-widest ml-1">Course Title</Label>
                        <Input placeholder="e.g., Ultimate Physics Mock" className="h-14 bg-white/5 border-white/10 rounded-xl" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-xs text-muted-foreground uppercase font-black tracking-widest ml-1">Course Thumbnail</Label>
                        {newCourse.thumbnailUrl ? (
                          <div className="relative aspect-video rounded-2xl overflow-hidden ring-2 ring-white/10">
                            <img src={newCourse.thumbnailUrl} alt="Preview" className="w-full h-full object-cover" />
                            <button 
                              onClick={() => setNewCourse({...newCourse, thumbnailUrl: ''})}
                              className="absolute top-3 right-3 p-2 bg-black/60 rounded-full hover:bg-black/80 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <Button 
                            type="button" 
                            variant="outline" 
                            className="w-full h-32 border-dashed border-white/20 bg-white/5 hover:bg-white/10 flex flex-col gap-3 rounded-2xl transition-all"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <ImageIcon className="w-8 h-8 text-muted-foreground" />
                            <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Select Image</span>
                          </Button>
                        )}
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button className="w-full h-14 rounded-2xl bg-primary text-white font-bold" onClick={handleAddCourse} disabled={isSubmitting}>Create Course</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </section>

            <section className="space-y-6">
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400/80">Active Courses ({courses?.length || 0})</h2>
              {coursesLoading ? (
                <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {courses?.map((course: any) => (
                    <div key={course.id} className="flex items-center justify-between p-6 rounded-3xl bg-white/5 border border-white/10 group hover:border-white/20 transition-all">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white/10 shrink-0 border border-white/5">
                          {course.thumbnailUrl ? (
                            <img src={course.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs font-black text-cyan-400">{course.targetExam}</div>
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">{course.title}</h4>
                          <p className="text-xs text-muted-foreground uppercase font-black tracking-widest mt-1">{course.targetExam} Track</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteCourse(course.id)} className="text-muted-foreground hover:text-destructive h-12 w-12 rounded-full">
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Sessions List */}
          <section className="space-y-6">
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400/80">Session History ({sessions?.length || 0})</h2>
            {sessionsLoading ? (
              <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
            ) : (
              <div className="space-y-4 max-h-[1000px] overflow-y-auto pr-2 no-scrollbar">
                {sessions?.map((session: any) => (
                  <div key={session.id} className="flex items-center justify-between p-6 rounded-3xl bg-white/5 border border-white/10 group hover:border-white/20 transition-all">
                    <div className="flex items-center gap-6 min-w-0">
                      <div className="w-20 h-14 rounded-xl bg-white/10 shrink-0 overflow-hidden border border-white/5 relative">
                        {session.thumbnailUrl && <img src={session.thumbnailUrl} alt="" className="w-full h-full object-cover" />}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Play className="w-5 h-5 text-white/50" />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-lg truncate leading-tight">{session.title}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest truncate">{session.tutor}</span>
                          <span className="text-[10px] text-cyan-400/60 uppercase font-black tracking-widest shrink-0">{session.duration}m</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white h-12 w-12 rounded-full">
                        <Settings className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteSession(session.id)} className="text-muted-foreground hover:text-destructive h-12 w-12 rounded-full">
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function AnalyticsCard({ icon, label, value, trend }: { icon: React.ReactNode, label: string, value: string | number, trend: string }) {
  return (
    <Card className="bg-white/5 border-none rounded-[2rem] p-8 space-y-6 relative overflow-hidden group hover:bg-white/[0.07] transition-all">
      <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 blur-3xl -mr-12 -mt-12" />
      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center relative z-10">
        {icon}
      </div>
      <div className="space-y-1 relative z-10">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
        <div className="flex items-baseline gap-4">
          <h3 className="text-4xl font-bold font-mono text-white">{value}</h3>
          <span className="text-[10px] font-bold text-cyan-400/60 uppercase tracking-tighter">{trend}</span>
        </div>
      </div>
    </Card>
  );
}
