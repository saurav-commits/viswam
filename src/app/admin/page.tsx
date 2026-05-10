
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
  Megaphone
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { collection, addDoc, deleteDoc, doc, query, orderBy, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCourseOpen, setIsCourseOpen] = useState(false);
  const [isTestOpen, setIsTestOpen] = useState(false);
  const [isAnnouncementOpen, setIsAnnouncementOpen] = useState(false);
  
  const [newSession, setNewSession] = useState({ title: '', url: '' });
  const [newCourse, setNewCourse] = useState({ title: '', targetExam: 'NEET', description: '' });
  const [newTest, setNewTest] = useState({ title: '', topics: '', totalScore: 100 });
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' });
  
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

  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(50));
  }, [db]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
  }, [db]);

  const testsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'tests'), orderBy('date', 'desc'));
  }, [db]);

  const announcementsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'announcements'), orderBy('date', 'desc'), limit(10));
  }, [db]);

  const { data: sessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);
  const { data: courses, loading: coursesLoading } = useCollection(db ? coursesQuery : null);
  const { data: tests, loading: testsLoading } = useCollection(db ? testsQuery : null);
  const { data: announcements, loading: announcementsLoading } = useCollection(db ? announcementsQuery : null);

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
    if (!db || !newCourse.title) return;
    setIsSubmitting(true);
    const courseData = { ...newCourse, color: '#8AC7FF', createdAt: new Date().toISOString() };
    addDoc(collection(db, 'courses'), courseData).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'courses', operation: 'create', requestResourceData: courseData }));
    });
    toast({ title: "Success", description: "Course added." });
    setIsCourseOpen(false);
    setNewCourse({ title: '', targetExam: 'NEET', description: '' });
    setIsSubmitting(false);
  };

  const handleAddTest = () => {
    if (!db || !newTest.title) return;
    setIsSubmitting(true);
    const testData = {
      title: newTest.title,
      topics: newTest.topics.split(',').map(t => t.trim()),
      totalScore: Number(newTest.totalScore),
      date: new Date().toISOString()
    };
    addDoc(collection(db, 'tests'), testData).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'tests', operation: 'create', requestResourceData: testData }));
    });
    toast({ title: "Success", description: "Test uploaded." });
    setIsTestOpen(false);
    setNewTest({ title: '', topics: '', totalScore: 100 });
    setIsSubmitting(false);
  };

  const handleAddAnnouncement = () => {
    if (!db || !newAnnouncement.title) return;
    setIsSubmitting(true);
    const announcementData = {
      ...newAnnouncement,
      date: new Date().toISOString()
    };
    addDoc(collection(db, 'announcements'), announcementData).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'announcements', operation: 'create', requestResourceData: announcementData }));
    });
    toast({ title: "Posted", description: "Announcement live." });
    setIsAnnouncementOpen(false);
    setNewAnnouncement({ title: '', content: '' });
    setIsSubmitting(false);
  };

  const handleDelete = (col: string, id: string) => {
    if (!db) return;
    const docRef = doc(db, col, id);
    deleteDoc(docRef).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: docRef.path, operation: 'delete' }));
    });
    toast({ title: "Deleted", description: "Item removed." });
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
    <div className="min-h-screen bg-[#0A0E17] text-white font-body pb-24">
      <div className="max-w-7xl mx-auto p-4 md:p-8 lg:p-12 space-y-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-white/5 pb-12">
          <div className="flex items-start gap-6">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30 shrink-0">
              <ShieldCheck className="w-8 h-8 md:w-9 md:h-9 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-3xl md:text-5xl font-headline font-bold tracking-tight">Supervisor</h1>
              <p className="text-cyan-400/60 text-base md:text-lg font-medium mt-1">Platform control panel.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild variant="outline" className="rounded-2xl border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/10 h-14 px-6 md:px-8 font-bold transition-all">
              <Link href="/dashboard" className="flex items-center gap-3">
                <Eye className="w-5 h-5" />
                View Student Mode
              </Link>
            </Button>
          </div>
        </header>

        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400/80">Statistics</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnalyticsCard icon={<Users className="w-6 h-6 text-cyan-400" />} label="Students" value="Active" />
            <AnalyticsCard icon={<Video className="w-6 h-6 text-cyan-400" />} label="Sessions" value={sessions?.length || 0} />
            <AnalyticsCard icon={<BookMarked className="w-6 h-6 text-cyan-400" />} label="Courses" value={courses?.length || 0} />
            <AnalyticsCard icon={<LayoutGrid className="w-6 h-6 text-cyan-400" />} label="Tests" value={tests?.length || 0} />
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400/80">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <ActionTrigger icon={<Upload />} title="Session" desc="Add lectures" onClick={() => setIsUploadOpen(true)} />
            <ActionTrigger icon={<BookMarked />} title="Course" desc="Design tracks" onClick={() => setIsCourseOpen(true)} />
            <ActionTrigger icon={<FileText />} title="Test" desc="Add exams" onClick={() => setIsTestOpen(true)} />
            <ActionTrigger icon={<Megaphone />} title="News" desc="Broadcast news" onClick={() => setIsAnnouncementOpen(true)} />
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <ManagementList title="Recent Sessions" items={sessions} loading={sessionsLoading} onDelete={(id) => handleDelete('sessions', id)} />
          <div className="space-y-12">
            <ManagementList title="Active Courses" items={courses} loading={coursesLoading} onDelete={(id) => handleDelete('courses', id)} />
            <ManagementList title="Uploaded Tests" items={tests} loading={testsLoading} onDelete={(id) => handleDelete('tests', id)} />
            <ManagementList title="Latest Announcements" items={announcements} loading={announcementsLoading} onDelete={(id) => handleDelete('announcements', id)} />
          </div>
        </div>
      </div>

      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="bg-[#0A0E17] border-white/10 text-white rounded-[2rem] max-w-lg p-6 md:p-8">
          <DialogHeader><DialogTitle className="text-2xl font-bold">Add Session</DialogTitle></DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input placeholder="Quantum Mechanics..." className="h-14 bg-white/5" value={newSession.title} onChange={(e) => setNewSession({...newSession, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>YouTube URL</Label>
              <Input placeholder="https://..." className="h-14 bg-white/5" value={newSession.url} onChange={(e) => setNewSession({...newSession, url: e.target.value})} />
            </div>
          </div>
          <DialogFooter><Button className="w-full h-14 rounded-2xl" onClick={handleAddSession} disabled={isSubmitting}>Save Session</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCourseOpen} onOpenChange={setIsCourseOpen}>
        <DialogContent className="bg-[#0A0E17] border-white/10 text-white rounded-[2rem] max-w-lg p-6 md:p-8">
          <DialogHeader><DialogTitle className="text-2xl font-bold">New Course</DialogTitle></DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-2"><Label>Target Exam</Label><Input placeholder="NEET" className="h-14 bg-white/5" value={newCourse.targetExam} onChange={(e) => setNewCourse({...newCourse, targetExam: e.target.value})} /></div>
            <div className="space-y-2"><Label>Title</Label><Input placeholder="Physics Pro" className="h-14 bg-white/5" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} /></div>
          </div>
          <DialogFooter><Button className="w-full h-14 rounded-2xl" onClick={handleAddCourse} disabled={isSubmitting}>Create Course</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isTestOpen} onOpenChange={setIsTestOpen}>
        <DialogContent className="bg-[#0A0E17] border-white/10 text-white rounded-[2rem] max-w-lg p-6 md:p-8">
          <DialogHeader><DialogTitle className="text-2xl font-bold">Upload New Test</DialogTitle></DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-2"><Label>Test Title</Label><Input placeholder="Optics Weekly Test" className="h-14 bg-white/5" value={newTest.title} onChange={(e) => setNewTest({...newTest, title: e.target.value})} /></div>
            <div className="space-y-2"><Label>Topics (comma separated)</Label><Input placeholder="Reflection, Lenses, Prisms" className="h-14 bg-white/5" value={newTest.topics} onChange={(e) => setNewTest({...newTest, topics: e.target.value})} /></div>
            <div className="space-y-2"><Label>Total Score</Label><Input type="number" className="h-14 bg-white/5" value={newTest.totalScore} onChange={(e) => setNewTest({...newTest, totalScore: Number(e.target.value)})} /></div>
          </div>
          <DialogFooter><Button className="w-full h-14 rounded-2xl" onClick={handleAddTest} disabled={isSubmitting}>Upload Test</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAnnouncementOpen} onOpenChange={setIsAnnouncementOpen}>
        <DialogContent className="bg-[#0A0E17] border-white/10 text-white rounded-[2rem] max-w-lg p-6 md:p-8">
          <DialogHeader><DialogTitle className="text-2xl font-bold">Post Announcement</DialogTitle></DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-2"><Label>Headline</Label><Input placeholder="Platform Update" className="h-14 bg-white/5" value={newAnnouncement.title} onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})} /></div>
            <div className="space-y-2"><Label>Message</Label><Textarea placeholder="New features added..." className="min-h-[120px] bg-white/5" value={newAnnouncement.content} onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})} /></div>
          </div>
          <DialogFooter><Button className="w-full h-14 rounded-2xl" onClick={handleAddAnnouncement} disabled={isSubmitting}>Broadcast</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AnalyticsCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) {
  return (
    <Card className="bg-white/5 border-none rounded-[2rem] p-6 md:p-8 space-y-4 hover:bg-white/[0.07] transition-all">
      <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center">{icon}</div>
      <div className="space-y-1">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
        <h3 className="text-2xl md:text-3xl font-bold text-white">{value}</h3>
      </div>
    </Card>
  );
}

function ActionTrigger({ icon, title, desc, onClick }: { icon: React.ReactNode, title: string, desc: string, onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col items-start p-6 md:p-8 rounded-3xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all text-left h-full">
      <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center mb-6 text-cyan-400">{icon}</div>
      <div className="space-y-1">
        <span className="font-bold text-lg md:text-xl block">{title}</span>
        <span className="text-sm text-muted-foreground">{desc}</span>
      </div>
    </button>
  );
}

function ManagementList({ title, items, loading, onDelete }: { title: string, items: any[] | null, loading: boolean, onDelete: (id: string) => void }) {
  return (
    <section className="space-y-6">
      <h2 className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400/80">{title}</h2>
      {loading ? <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-cyan-400" /></div> : (
        <div className="space-y-4">
          {items?.map((item: any) => (
            <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 group">
              <div className="min-w-0 pr-4">
                <h4 className="font-bold truncate text-sm md:text-base">{item.title}</h4>
                <p className="text-[10px] text-muted-foreground uppercase">{item.targetExam || item.tutor || 'Platform Info'}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)} className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></Button>
            </div>
          ))}
          {(!items || items.length === 0) && (
            <p className="text-center py-8 text-muted-foreground text-sm border border-dashed border-white/10 rounded-2xl">No items found.</p>
          )}
        </div>
      )}
    </section>
  );
}
