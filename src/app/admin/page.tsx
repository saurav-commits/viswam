
"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { 
  ShieldCheck, 
  Loader2,
  ArrowRight,
  ArrowLeft,
  X,
  Megaphone,
  GraduationCap,
  Upload,
  FileUp,
  ArrowUpRight,
  UserCheck
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogClose
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { collection, addDoc, query, orderBy, limit, where, getDocs } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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
  const [unreadLeadsCount, setUnreadLeadsCount] = useState(0);
  
  const [newSession, setNewSession] = useState({ title: '', url: '' });
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' });
  const [newCourse, setNewCourse] = useState({ title: '', targetExam: '', price: '', description: '', thumbnailUrl: '' });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/auth');
      return;
    }
    const hasAccess = user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
    if (hasAccess) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
      router.replace('/dashboard');
    }
  }, [user, authLoading, router]);

  // Fetch unread leads count
  useEffect(() => {
    if (!db || !isAuthorized) return;
    const leadsRef = collection(db, 'leads');
    const q = query(leadsRef, where('status', '==', 'unread'));
    getDocs(q).then(snap => setUnreadLeadsCount(snap.size));
  }, [db, isAuthorized]);

  const handleSendNotification = () => {
    if (!db || !newAnnouncement.title || !newAnnouncement.content) return;
    setIsSubmitting(true);
    const announcementData = {
      title: newAnnouncement.title,
      content: newAnnouncement.content,
      date: new Date().toISOString()
    };
    addDoc(collection(db, 'announcements'), announcementData).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'announcements', operation: 'create', requestResourceData: announcementData }));
    });
    toast({ title: "Sent", description: "Notification broadcasted." });
    setIsNotifyOpen(false);
    setNewAnnouncement({ title: '', content: '' });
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

  if (authLoading || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!isAuthorized) return null;

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <div className="max-w-2xl mx-auto pt-12 px-6 space-y-12">
        <header className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <div className="space-y-0.5">
              <h1 className="text-2xl font-black text-foreground tracking-tight leading-none">Supervisor Portal</h1>
              <p className="text-sm text-muted-foreground font-bold uppercase tracking-wider">Administrative controls.</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard?preview=true')} className="rounded-full hover:bg-card">
            <ArrowLeft className="w-6 h-6" />
          </Button>
        </header>

        <section className="space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">Web & App Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-card border-none rounded-[2rem] p-8 flex flex-col justify-between shadow-sm md:row-span-2">
              <div className="space-y-1">
                <span className="text-sm font-black text-muted-foreground">Userbase</span>
                <div className="text-5xl font-black text-foreground tracking-tighter">12,450</div>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <div className="flex items-center text-green-500 font-bold text-sm bg-green-500/10 px-2 py-1 rounded-lg">
                  <ArrowUpRight className="w-4 h-4 mr-0.5" />
                  (+1.2%)
                </div>
                <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Last 7 Days</span>
              </div>
            </Card>

            <Card className="bg-card border-none rounded-[2rem] p-8 flex flex-col justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-sm font-black text-muted-foreground">Activity Status</span>
                <div className="text-2xl font-black text-foreground">99.8%</div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-green-500 font-bold uppercase tracking-widest">Operational</span>
                <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse" />
              </div>
            </Card>

            <Card className="bg-card border-none rounded-[2rem] p-8 flex flex-col justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-sm font-black text-muted-foreground">New Leads</span>
                <div className="text-2xl font-black text-foreground italic uppercase">
                  {unreadLeadsCount} Unread
                </div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <Button 
                  variant="link" 
                  className="p-0 text-xs font-black text-primary uppercase"
                  onClick={() => router.push('/admin/leads')}
                >
                  View Lead Center
                </Button>
                <UserCheck className="w-6 h-6 text-primary" />
              </div>
            </Card>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">Management & Actions</h2>
          <div className="space-y-3">
            <button onClick={() => router.push('/admin/leads')} className="w-full flex items-center justify-between p-7 rounded-[2.5rem] bg-slate-900 hover:bg-slate-800 transition-all group shadow-xl relative overflow-hidden">
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <UserCheck className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <span className="text-base font-black text-white block">Lead Center</span>
                  <span className="text-[10px] font-bold text-white/50 uppercase">Follow up with potential buyers</span>
                </div>
              </div>
              {unreadLeadsCount > 0 && (
                <div className="bg-primary px-3 py-1 rounded-full text-[10px] font-black text-white relative z-10 animate-pulse">
                  {unreadLeadsCount} NEW
                </div>
              )}
              <ArrowRight className="w-5 h-5 text-white/50 group-hover:text-white transition-all relative z-10" />
            </button>
            <button onClick={() => router.push('/admin/exam-generator')} className="w-full flex items-center justify-between p-7 rounded-[2.5rem] bg-primary hover:bg-primary/90 transition-all group shadow-xl">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <FileUp className="w-5 h-5 text-white" />
                </div>
                <span className="text-base font-black text-white">Exam Forge (PDF Parser)</span>
              </div>
              <ArrowRight className="w-5 h-5 text-white/50 group-hover:text-white transition-all" />
            </button>
            <button onClick={() => setIsCourseUploadOpen(true)} className="w-full flex items-center justify-between p-7 rounded-[2.5rem] bg-card hover:bg-secondary transition-all group border border-border">
              <span className="text-base font-black text-foreground">Upload courses</span>
              <GraduationCap className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </button>
            <button onClick={() => setIsUploadOpen(true)} className="w-full flex items-center justify-between p-7 rounded-[2.5rem] bg-card hover:bg-secondary transition-all group border border-border">
              <span className="text-base font-black text-foreground">Schedule sessions</span>
              <Upload className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </button>
            <button onClick={() => setIsNotifyOpen(true)} className="w-full flex items-center justify-between p-7 rounded-[2.5rem] bg-secondary hover:bg-secondary/80 transition-all group border border-border">
              <span className="text-base font-black text-foreground">Notify people</span>
              <Megaphone className="w-5 h-5 text-foreground" />
            </button>
          </div>
        </section>
      </div>

      <Dialog open={isNotifyOpen} onOpenChange={setIsNotifyOpen}>
        <DialogContent className="bg-card border-none rounded-[2.5rem] max-w-sm p-8 flex flex-col gap-8 shadow-2xl">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <DialogTitle className="text-2xl font-black text-foreground leading-none">Notify people</DialogTitle>
              <p className="text-xs text-muted-foreground font-bold">Broadcast message to students.</p>
            </div>
            <DialogClose asChild>
              <button className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center hover:bg-muted transition-colors">
                <X className="w-5 h-5 text-foreground" />
              </button>
            </DialogClose>
          </div>
          <div className="space-y-6">
            <div className="space-y-3">
              <Input placeholder="Title" className="h-16 bg-secondary border-none rounded-2xl text-lg font-bold px-6" value={newAnnouncement.title} onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})} />
              <Input placeholder="Body" className="h-16 bg-secondary border-none rounded-2xl text-lg font-bold px-6" value={newAnnouncement.content} onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})} />
            </div>
          </div>
          <Button onClick={handleSendNotification} disabled={isSubmitting} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-2xl">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send out notification"}
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="bg-card border-none rounded-[2.5rem] max-w-sm p-8 flex flex-col gap-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black">Upload Session</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Session Title" className="h-14 bg-secondary border-none rounded-2xl" value={newSession.title} onChange={(e) => setNewSession({...newSession, title: e.target.value})} />
            <Input placeholder="YouTube URL" className="h-14 bg-secondary border-none rounded-2xl" value={newSession.url} onChange={(e) => setNewSession({...newSession, url: e.target.value})} />
          </div>
          <Button onClick={handleAddSession} disabled={isSubmitting} className="h-14 rounded-2xl bg-primary text-white font-bold">
            {isSubmitting ? "Uploading..." : "Add Session"}
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={isCourseUploadOpen} onOpenChange={setIsCourseUploadOpen}>
        <DialogContent className="bg-card border-none rounded-[2.5rem] max-w-sm p-8 flex flex-col gap-6 shadow-2xl">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <DialogTitle className="text-2xl font-black text-foreground leading-none">Upload Course</DialogTitle>
              <p className="text-xs text-muted-foreground font-bold">Define a new learning track for students.</p>
            </div>
            <DialogClose asChild>
              <button className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center hover:bg-muted transition-colors">
                <X className="w-5 h-5 text-foreground" />
              </button>
            </DialogClose>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Title</Label>
              <Input placeholder="e.g. Advanced Thermodynamics" className="h-14 bg-secondary border-none rounded-2xl font-bold" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Target Exam</Label>
              <Input placeholder="e.g. JEE Advanced" className="h-14 bg-secondary border-none rounded-2xl font-bold" value={newCourse.targetExam} onChange={(e) => setNewCourse({...newCourse, targetExam: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Monthly Price</Label>
              <Input placeholder="e.g. ₹2,500" className="h-14 bg-secondary border-none rounded-2xl font-bold" value={newCourse.price} onChange={(e) => setNewCourse({...newCourse, price: e.target.value})} />
            </div>
          </div>
          <Button onClick={handleAddCourse} disabled={isSubmitting} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Upload Learning Track"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
