"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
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
  UserCheck,
  LayoutGrid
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
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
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
    toast({ title: "Notification broadcasted." });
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
    toast({ title: "Session added." });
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
    toast({ title: "Course uploaded successfully." });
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
      <div className="max-w-4xl mx-auto pt-12 px-6 space-y-16">
        
        <header className="flex items-start justify-between">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-slate-900 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-slate-900/20">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-1">
              <h1 className="text-3xl md:text-4xl font-black text-foreground tracking-tighter leading-none italic uppercase">Supervisor</h1>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Administrative Core</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard?preview=true')} className="rounded-full bg-secondary h-14 w-14 hover:bg-muted">
            <ArrowLeft className="w-6 h-6" />
          </Button>
        </header>

        <section className="space-y-8">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-primary" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">System Statistics</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-card border-none rounded-[2.5rem] p-10 flex flex-col justify-between shadow-xl shadow-black/5 h-64 md:col-span-2">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Active Userbase</span>
                <div className="text-6xl font-black text-foreground tracking-tighter">12,450</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center text-green-500 font-black text-xs bg-green-500/10 px-3 py-1.5 rounded-xl">
                  <ArrowUpRight className="w-4 h-4 mr-1" />
                  +1.2%
                </div>
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Growth vs Last Week</span>
              </div>
            </Card>

            <Card className="bg-slate-900 border-none rounded-[2.5rem] p-10 flex flex-col justify-between shadow-2xl shadow-slate-900/20 h-64">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Unread Leads</span>
                <div className="text-5xl font-black text-white italic">
                  {unreadLeadsCount}
                </div>
              </div>
              <Button 
                variant="link" 
                className="p-0 text-xs font-black text-white uppercase tracking-widest hover:no-underline group w-fit"
                onClick={() => router.push('/admin/leads')}
              >
                Lead Center <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Card>
          </div>
        </section>

        <section className="space-y-8">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-primary" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Management Suite</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminActionCard 
              onClick={() => router.push('/admin/exam-generator')}
              icon={<FileUp className="w-6 h-6" />}
              title="Exam Forge"
              description="PDF-based test creation"
              highlight
            />
            <AdminActionCard 
              onClick={() => setIsCourseUploadOpen(true)}
              icon={<GraduationCap className="w-6 h-6" />}
              title="Upload Courses"
              description="New learning tracks"
            />
            <AdminActionCard 
              onClick={() => setIsUploadOpen(true)}
              icon={<Upload className="w-6 h-6" />}
              title="Schedule Sessions"
              description="Recorded & Live classes"
            />
            <AdminActionCard 
              onClick={() => setIsNotifyOpen(true)}
              icon={<Megaphone className="w-6 h-6" />}
              title="Broadcast"
              description="Push system notifications"
            />
          </div>
        </section>
      </div>

      {/* Dialogs updated for Light Theme consistency */}
      <Dialog open={isNotifyOpen} onOpenChange={setIsNotifyOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-md p-10 gap-8 shadow-2xl overflow-hidden">
          <div className="space-y-2">
            <DialogTitle className="text-3xl font-black text-foreground tracking-tight leading-none">Broadcast</DialogTitle>
            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Send alert to all students</p>
          </div>
          <div className="space-y-4">
            <Input placeholder="Heading" className="h-16 bg-secondary border-none rounded-2xl text-lg font-bold px-6" value={newAnnouncement.title} onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})} />
            <Input placeholder="Message body" className="h-16 bg-secondary border-none rounded-2xl text-lg font-bold px-6" value={newAnnouncement.content} onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})} />
          </div>
          <Button onClick={handleSendNotification} disabled={isSubmitting} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-2xl">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Dispatch Notification"}
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-md p-10 gap-8 shadow-2xl">
          <DialogTitle className="text-2xl font-black">Upload Session</DialogTitle>
          <div className="space-y-4">
            <Input placeholder="Title" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newSession.title} onChange={(e) => setNewSession({...newSession, title: e.target.value})} />
            <Input placeholder="YouTube/Video Link" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newSession.url} onChange={(e) => setNewSession({...newSession, url: e.target.value})} />
          </div>
          <Button onClick={handleAddSession} disabled={isSubmitting} className="h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest">
            {isSubmitting ? "Processing..." : "Add to Library"}
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={isCourseUploadOpen} onOpenChange={setIsCourseUploadOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-md p-10 gap-8 shadow-2xl">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black">New Course Track</DialogTitle>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Define curriculum & pricing</p>
          </div>
          <div className="space-y-4">
            <Input placeholder="Course Title" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} />
            <Input placeholder="Target Exam (e.g. NEET 2025)" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newCourse.targetExam} onChange={(e) => setNewCourse({...newCourse, targetExam: e.target.value})} />
            <Input placeholder="Subscription Price" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newCourse.price} onChange={(e) => setNewCourse({...newCourse, price: e.target.value})} />
          </div>
          <Button onClick={handleAddCourse} disabled={isSubmitting} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Deploy Course"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AdminActionCard({ onClick, icon, title, description, highlight }: { onClick: () => void, icon: React.ReactNode, title: string, description: string, highlight?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between p-8 rounded-[2.5rem] transition-all group border border-border shadow-sm",
        highlight ? "bg-primary border-none shadow-xl shadow-primary/20" : "bg-card hover:bg-secondary"
      )}
    >
      <div className="flex items-center gap-6">
        <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-all", highlight ? "bg-white/10 text-white" : "bg-primary/10 text-primary group-hover:scale-110")}>
          {icon}
        </div>
        <div className="text-left">
          <span className={cn("text-lg font-black block leading-none", highlight ? "text-white" : "text-foreground")}>{title}</span>
          <span className={cn("text-[10px] font-bold uppercase tracking-widest mt-1 block", highlight ? "text-white/60" : "text-muted-foreground")}>{description}</span>
        </div>
      </div>
      <ArrowRight className={cn("w-6 h-6 transition-all group-hover:translate-x-1", highlight ? "text-white/40" : "text-muted-foreground")} />
    </button>
  );
}