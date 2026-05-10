
"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { 
  Users, 
  Activity, 
  Video, 
  Upload, 
  Trash2,
  Eye,
  BookMarked,
  LayoutGrid,
  ShieldCheck,
  Loader2,
  FileText,
  AlertCircle,
  Megaphone,
  ArrowRight,
  ArrowLeft,
  X,
  Globe,
  Bell,
  ArrowUpRight,
  Check,
  GraduationCap,
  Image as ImageIcon
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogClose
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { collection, addDoc, deleteDoc, doc, query, orderBy, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCourseUploadOpen, setIsCourseUploadOpen] = useState(false);
  
  const [newSession, setNewSession] = useState({ title: '', url: '' });
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' });
  const [newCourse, setNewCourse] = useState({ title: '', targetExam: '', price: '', description: '', thumbnailUrl: '' });
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/auth');
      return;
    }
    const hasAccess = user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
    if (hasAccess) {
      console.log(`[Admin] Access granted to ${user.email}`);
      setIsAuthorized(true);
    } else {
      console.warn(`[Admin] Access denied to ${user.email}. Redirecting to student dashboard.`);
      setIsAuthorized(false);
      router.replace('/dashboard');
    }
  }, [user, authLoading, router]);

  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(10));
  }, [db]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), limit(10));
  }, [db]);

  const { data: sessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);
  const { data: courses } = useCollection(db ? coursesQuery : null);

  const handleSendNotification = () => {
    if (!db || !newAnnouncement.title || !newAnnouncement.content) return;
    setIsSubmitting(true);
    const announcementData = {
      title: newAnnouncement.title,
      content: newAnnouncement.content,
      targetCourses: selectedCourses,
      date: new Date().toISOString()
    };
    addDoc(collection(db, 'announcements'), announcementData).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'announcements', operation: 'create', requestResourceData: announcementData }));
    });
    toast({ title: "Sent", description: "Notification broadcasted." });
    setIsNotifyOpen(false);
    setNewAnnouncement({ title: '', content: '' });
    setSelectedCourses([]);
    setIsSubmitting(false);
  };

  const handleAddSession = () => {
    if (!db || !newSession.title || !newSession.url) return;
    setIsSubmitting(true);
    const sessionData = {
      title: newSession.title,
      videoUrl: newSession.url,
      status: 'recorded',
      tutor: user?.displayName || 'Admin',
      startTime: new Date().toISOString(), 
      duration: 60,
      thumbnailUrl: `https://picsum.photos/seed/${Math.random()}/400/250`
    };
    addDoc(collection(db, 'sessions'), sessionData).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'sessions', operation: 'create', requestResourceData: sessionData }));
    });
    toast({ title: "Success", description: "Session added." });
    setIsUploadOpen(false);
    setNewSession({ title: '', url: '' });
    setIsSubmitting(false);
  };

  const handleAddCourse = () => {
    if (!db || !newCourse.title || !newCourse.targetExam) return;
    setIsSubmitting(true);
    const courseData = {
      ...newCourse,
      color: '#8AC7FF',
      createdAt: new Date().toISOString(),
      thumbnailUrl: newCourse.thumbnailUrl || `https://picsum.photos/seed/${Math.random()}/600/400`
    };
    addDoc(collection(db, 'courses'), courseData).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'courses', operation: 'create', requestResourceData: courseData }));
    });
    toast({ title: "Success", description: "Course uploaded successfully." });
    setIsCourseUploadOpen(false);
    setNewCourse({ title: '', targetExam: '', price: '', description: '', thumbnailUrl: '' });
    setIsSubmitting(false);
  };

  const toggleCourseSelection = (id: string) => {
    setSelectedCourses(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  if (authLoading || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!isAuthorized) return null;

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-slate-900 font-body pb-24">
      <div className="max-w-2xl mx-auto pt-12 px-6 space-y-12">
        <header className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-[#2D1B69] rounded-2xl flex items-center justify-center shadow-lg">
              <ShieldCheck className="w-7 h-7 text-white/90" />
            </div>
            <div className="space-y-0.5">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Supervisor Portal</h1>
              <p className="text-sm text-slate-400 font-bold uppercase tracking-wider">Administrative controls.</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard?preview=true')} className="rounded-full hover:bg-white/50">
            <ArrowLeft className="w-6 h-6" />
          </Button>
        </header>

        <section className="space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Web & App Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-[#E2E6ED] border-none rounded-[2rem] p-8 flex flex-col justify-between shadow-sm md:row-span-2">
              <div className="space-y-1">
                <span className="text-sm font-black text-slate-700">Userbase</span>
                <div className="text-5xl font-black text-slate-900 tracking-tighter">12,450</div>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <div className="flex items-center text-green-600 font-bold text-sm bg-green-50 px-2 py-1 rounded-lg">
                  <ArrowUpRight className="w-4 h-4 mr-0.5" />
                  (+1.2%)
                </div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Last 7 Days</span>
              </div>
            </Card>

            <Card className="bg-[#E2E6ED] border-none rounded-[2rem] p-8 flex flex-col justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-sm font-black text-slate-700">Activity Status</span>
                <div className="text-2xl font-black text-slate-900">99.8%</div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-green-600 font-bold uppercase tracking-widest">Operational</span>
                <div className="relative w-8 h-8">
                  <svg className="w-8 h-8 transform -rotate-90">
                    <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="3.5" fill="transparent" className="text-slate-200" />
                    <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="3.5" fill="transparent" strokeDasharray={88} strokeDashoffset={88 * 0.01} className="text-green-600" />
                  </svg>
                </div>
              </div>
            </Card>

            <Card className="bg-[#E2E6ED] border-none rounded-[2rem] p-8 flex flex-col justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-sm font-black text-slate-700">Domain Status</span>
                <div className="text-2xl font-black text-slate-900 italic">SECURE</div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="space-y-0.5">
                  <div className="text-[10px] text-slate-600 font-bold uppercase tracking-tighter">Valid for 312 days</div>
                  <div className="text-[8px] text-slate-400 font-bold">Exp: Mar 15, 2027</div>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-green-100 flex items-center justify-center shadow-inner">
                  <ShieldCheck className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </Card>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Management & Actions</h2>
          <div className="space-y-3">
            <button onClick={() => setIsCourseUploadOpen(true)} className="w-full flex items-center justify-between p-7 rounded-[2.5rem] bg-[#E2E6ED] hover:bg-[#D6DAE3] transition-all group">
              <span className="text-base font-black text-slate-700">Upload courses</span>
              <GraduationCap className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
            </button>
            <button onClick={() => setIsUploadOpen(true)} className="w-full flex items-center justify-between p-7 rounded-[2.5rem] bg-[#E2E6ED] hover:bg-[#D6DAE3] transition-all group">
              <span className="text-base font-black text-slate-700">Schedule live sessions</span>
              <Upload className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
            </button>
            <button onClick={() => setIsUploadOpen(true)} className="w-full flex items-center justify-between p-7 rounded-[2.5rem] bg-[#E2E6ED] hover:bg-[#D6DAE3] transition-all group">
              <span className="text-base font-black text-slate-700">Upload recorded sessions</span>
              <Upload className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
            </button>
            <button onClick={() => setIsNotifyOpen(true)} className="w-full flex items-center justify-between p-7 rounded-[2.5rem] bg-[#0052FF] hover:bg-[#0047e0] transition-all group shadow-xl shadow-blue-200">
              <span className="text-base font-black text-white">Notify people</span>
              <Megaphone className="w-5 h-5 text-white/80" />
            </button>
            <button 
              onClick={() => {
                console.log(`[Admin] Entering student mode...`);
                router.push('/dashboard?preview=true');
              }} 
              className="w-full flex items-center justify-between p-7 rounded-[2.5rem] bg-white border-2 border-[#E2E6ED] hover:bg-[#F0F2F5] transition-all group mt-6"
            >
              <span className="text-base font-black text-slate-700">View student dashboard</span>
              <LayoutGrid className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
            </button>
          </div>
        </section>
      </div>

      {/* Notify Dialog */}
      <Dialog open={isNotifyOpen} onOpenChange={setIsNotifyOpen}>
        <DialogContent className="bg-white border-none rounded-[2.5rem] max-w-sm p-8 flex flex-col gap-8 shadow-2xl ring-1 ring-black/5">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <DialogTitle className="text-2xl font-black text-slate-900 leading-none">Notify people</DialogTitle>
              <p className="text-xs text-slate-400 font-bold">Please fill in the information below to continue.</p>
            </div>
            <DialogClose asChild>
              <button className="w-10 h-10 rounded-xl bg-[#F0F2F5] flex items-center justify-center hover:bg-slate-200 transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </DialogClose>
          </div>
          <div className="space-y-6">
            <div className="space-y-3">
              <Input 
                placeholder="Title" 
                className="h-16 bg-white border-2 border-slate-50 rounded-2xl text-lg font-bold px-6"
                value={newAnnouncement.title}
                onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
              />
              <Input 
                placeholder="Body" 
                className="h-16 bg-white border-2 border-slate-50 rounded-2xl text-lg font-bold px-6"
                value={newAnnouncement.content}
                onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})}
              />
            </div>
            <div className="space-y-3">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-300 ml-1">Course-specificity</p>
              <div className="flex flex-wrap gap-2">
                {courses?.map((course: any) => (
                  <button
                    key={course.id}
                    onClick={() => toggleCourseSelection(course.id)}
                    className={cn(
                      "px-5 py-2 rounded-xl text-xs font-bold transition-all border-2",
                      selectedCourses.includes(course.id) ? "bg-blue-500 border-blue-500 text-white" : "bg-slate-50 border-slate-50 text-slate-400"
                    )}
                  >
                    {course.title.toLowerCase().replace(/\s+/g, '')}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <Button onClick={handleSendNotification} disabled={isSubmitting} className="w-full h-16 rounded-full bg-[#0052FF] hover:bg-[#0047e0] text-white font-black uppercase tracking-widest shadow-2xl">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send out notification"}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Session Upload Dialog */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="bg-white border-none rounded-[2.5rem] max-w-sm p-8 flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-black">Upload Session</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Session Title" className="h-14 bg-slate-50 border-none rounded-2xl" value={newSession.title} onChange={(e) => setNewSession({...newSession, title: e.target.value})} />
            <Input placeholder="YouTube URL" className="h-14 bg-slate-50 border-none rounded-2xl" value={newSession.url} onChange={(e) => setNewSession({...newSession, url: e.target.value})} />
          </div>
          <Button onClick={handleAddSession} disabled={isSubmitting} className="h-14 rounded-2xl bg-slate-900 text-white font-bold">
            {isSubmitting ? "Uploading..." : "Add Session"}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Course Upload Dialog */}
      <Dialog open={isCourseUploadOpen} onOpenChange={setIsCourseUploadOpen}>
        <DialogContent className="bg-white border-none rounded-[2.5rem] max-w-sm p-8 flex flex-col gap-6 shadow-2xl">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <DialogTitle className="text-2xl font-black text-slate-900 leading-none">Upload Course</DialogTitle>
              <p className="text-xs text-slate-400 font-bold">Define a new learning track for students.</p>
            </div>
            <DialogClose asChild>
              <button className="w-10 h-10 rounded-xl bg-[#F0F2F5] flex items-center justify-center hover:bg-slate-200 transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </DialogClose>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Title</Label>
              <Input placeholder="e.g. Advanced Thermodynamics" className="h-14 bg-slate-50 border-none rounded-2xl font-bold" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Thumbnail URL</Label>
              <div className="relative">
                <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input placeholder="Direct image link (optional)" className="h-14 bg-slate-50 border-none rounded-2xl font-bold pl-12" value={newCourse.thumbnailUrl} onChange={(e) => setNewCourse({...newCourse, thumbnailUrl: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Exam</Label>
              <Input placeholder="e.g. JEE Advanced" className="h-14 bg-slate-50 border-none rounded-2xl font-bold" value={newCourse.targetExam} onChange={(e) => setNewCourse({...newCourse, targetExam: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Monthly Price</Label>
              <Input placeholder="e.g. ₹2,500" className="h-14 bg-slate-50 border-none rounded-2xl font-bold" value={newCourse.price} onChange={(e) => setNewCourse({...newCourse, price: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Description</Label>
              <Textarea placeholder="Course objectives and curriculum overview..." className="min-h-[100px] bg-slate-50 border-none rounded-2xl font-medium" value={newCourse.description} onChange={(e) => setNewCourse({...newCourse, description: e.target.value})} />
            </div>
          </div>
          <Button onClick={handleAddCourse} disabled={isSubmitting} className="w-full h-16 rounded-full bg-slate-900 text-white font-black uppercase tracking-widest shadow-xl transition-all active:scale-95">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Upload Learning Track"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
