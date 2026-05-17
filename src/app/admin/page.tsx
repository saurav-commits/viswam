"use client";

import { useEffect, useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { 
  ShieldCheck, 
  Loader2,
  Megaphone,
  GraduationCap,
  FileUp,
  TrendingUp,
  Users,
  Eye,
  RefreshCw,
  Sun,
  Moon,
  Search,
  Video,
  Camera,
  Image as ImageIcon,
  BookMarked,
  Trash2,
  UserX
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { collection, addDoc, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { uploadFileToCloudinary } from '@/lib/storage';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);
  const [isCourseUploadOpen, setIsCourseUploadOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' });
  const [newCourse, setNewCourse] = useState({ title: '', targetExam: '', price: '₹2,500', description: '' });
  const [courseThumbFile, setCourseThumbFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: courses, loading: coursesLoading } = useCollection(db ? query(collection(db, 'courses'), orderBy('createdAt', 'desc')) : null);
  const { data: allUsers } = useCollection(db ? collection(db, 'users') : null);
  const { data: exams } = useCollection(db ? query(collection(db, 'exams'), orderBy('createdAt', 'desc')) : null);

  useEffect(() => {
    setMounted(true);
    if (!authLoading && !user) router.replace('/auth');
    if (user?.email && !ADMIN_EMAILS.includes(user.email.toLowerCase())) router.replace('/dashboard');
  }, [user, authLoading]);

  const filteredUsers = useMemo(() => {
    if (!allUsers) return [];
    return allUsers.filter((u: any) => 
      u.displayName?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearchQuery.toLowerCase())
    );
  }, [allUsers, userSearchQuery]);

  const handleAddCourse = async () => {
    if (!newCourse.title || !newCourse.targetExam || !db) return;
    setIsSubmitting(true);
    try {
      let thumbnailUrl = `https://picsum.photos/seed/${Math.random()}/600/400`;
      if (courseThumbFile) {
        thumbnailUrl = await uploadFileToCloudinary(courseThumbFile, 'courses');
      }
      await addDoc(collection(db, 'courses'), {
        ...newCourse,
        thumbnailUrl,
        popularityScore: 0,
        createdAt: new Date().toISOString()
      });
      toast({ title: "Course Published", description: "Record live in Firestore." });
      setIsCourseUploadOpen(false);
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteItem = async (col: string, id: string) => {
    if (!db || !confirm(`Permanently remove this ${col}?`)) return;
    await deleteDoc(doc(db, col, id));
    toast({ title: "Item Removed" });
  };

  if (authLoading || !mounted) return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24 transition-colors">
      <div className="max-w-[1400px] mx-auto pt-12 px-6 space-y-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center"><ShieldCheck className="w-8 h-8 text-white" /></div>
            <h1 className="text-3xl font-black uppercase italic">Superuser</h1>
          </div>
          <div className="flex gap-3">
             <Button variant="ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="rounded-full bg-secondary h-12 w-12">{theme === 'dark' ? <Sun /> : <Moon />}</Button>
             <Button variant="outline" onClick={() => router.push('/dashboard?preview=true')} className="rounded-full h-12">Student View</Button>
          </div>
        </header>

        <Tabs defaultValue="stats" className="space-y-12">
          <TabsList className="bg-secondary p-1.5 rounded-full mb-8">
            <TabsTrigger value="stats" className="rounded-full uppercase text-[10px] tracking-widest px-8 h-12">Insights</TabsTrigger>
            <TabsTrigger value="users" className="rounded-full uppercase text-[10px] tracking-widest px-8 h-12">User Control</TabsTrigger>
            <TabsTrigger value="content" className="rounded-full uppercase text-[10px] tracking-widest px-8 h-12">Modules</TabsTrigger>
            <TabsTrigger value="manager" className="rounded-full uppercase text-[10px] tracking-widest px-8 h-12">Asset Manager</TabsTrigger>
          </TabsList>

          <TabsContent value="stats">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard label="Total Courses" value={courses?.length || 0} icon={<GraduationCap />} />
              <StatCard label="Total Students" value={allUsers?.length || 0} icon={<Users />} />
              <StatCard label="Live Exams" value={exams?.length || 0} icon={<FileUp />} />
            </div>
          </TabsContent>

          <TabsContent value="users">
            <div className="flex gap-4 mb-8">
              <Input placeholder="Search users..." value={userSearchQuery} onChange={(e) => setUserSearchQuery(e.target.value)} className="h-12 bg-secondary border-none" />
            </div>
            <div className="grid gap-4">
              {filteredUsers.map((u: any) => (
                <Card key={u.id} className="p-6 flex items-center justify-between bg-card rounded-3xl">
                  <div className="flex items-center gap-4">
                    <Avatar><AvatarImage src={u.photoUrl} /><AvatarFallback>{u.displayName?.[0]}</AvatarFallback></Avatar>
                    <div><h4 className="font-black">{u.displayName}</h4><p className="text-xs text-muted-foreground">{u.email}</p></div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black uppercase bg-secondary px-3 py-1 rounded-full">{u.role}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteItem('users', u.id)} className="bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="content">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <AdminActionCard onClick={() => router.push('/admin/batches')} icon={<Users />} title="Batches" description="Class synchronization" />
              <AdminActionCard onClick={() => router.push('/admin/sessions')} icon={<Video />} title="Sessions" description="VOD Hub" highlight />
              <AdminActionCard onClick={() => setIsCourseUploadOpen(true)} icon={<GraduationCap />} title="Add Course" description="Permanent Tracks" />
              <AdminActionCard onClick={() => router.push('/admin/resources')} icon={<BookMarked />} title="Resources" description="PDF Vault" highlight />
              <AdminActionCard onClick={() => router.push('/admin/exam-generator')} icon={<FileUp />} title="Exam Forge" description="Mock Assessments" />
            </div>
          </TabsContent>

          <TabsContent value="manager">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {courses?.map((c: any) => (
                <Card key={c.id} className="p-6 flex items-center justify-between rounded-3xl border-border">
                  <div className="flex items-center gap-3 truncate">
                    <img src={c.thumbnailUrl} className="w-10 h-10 rounded-lg object-cover" />
                    <span className="font-bold text-sm truncate uppercase">{c.title}</span>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteItem('courses', c.id)} className="bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></Button>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isCourseUploadOpen} onOpenChange={setIsCourseUploadOpen}>
        <DialogContent className="max-w-md rounded-[3rem] p-10">
          <DialogTitle className="text-2xl font-black uppercase italic">New Physics Track</DialogTitle>
          <div className="space-y-6">
            <div onClick={() => fileInputRef.current?.click()} className="aspect-video bg-secondary rounded-3xl border-2 border-dashed flex items-center justify-center cursor-pointer overflow-hidden">
               <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => setCourseThumbFile(e.target.files?.[0] || null)} />
               {courseThumbFile ? <img src={URL.createObjectURL(courseThumbFile)} className="w-full h-full object-cover" /> : <Camera className="text-muted-foreground" />}
            </div>
            <Input placeholder="Title" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} className="h-14 bg-secondary" />
            <Input placeholder="Price" value={newCourse.price} onChange={(e) => setNewCourse({...newCourse, price: e.target.value})} className="h-14 bg-secondary" />
            <Button onClick={handleAddCourse} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest">{isSubmitting ? <Loader2 className="animate-spin" /> : "PUBLISH"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ label, value, icon }: any) {
  return (
    <Card className="p-8 space-y-4 rounded-[2rem] bg-card border-border">
      <div className="w-10 h-10 bg-primary/10 text-primary flex items-center justify-center rounded-xl">{icon}</div>
      <div className="space-y-1"><p className="text-[10px] font-black uppercase text-muted-foreground">{label}</p><h3 className="text-3xl font-black">{value}</h3></div>
    </Card>
  );
}

function AdminActionCard({ onClick, icon, title, description, highlight }: any) {
  return (
    <button onClick={onClick} className={cn("p-8 rounded-[2rem] text-left border group transition-all", highlight ? "bg-primary border-none text-white shadow-xl" : "bg-card border-border hover:bg-secondary")}>
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-6", highlight ? "bg-white/10" : "bg-primary/10 text-primary")}>{icon}</div>
      <span className="text-lg font-black block">{title}</span>
      <span className={cn("text-[10px] font-bold uppercase mt-2 block", highlight ? "opacity-60" : "text-muted-foreground")}>{description}</span>
    </button>
  );
}
