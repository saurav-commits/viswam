
"use client";

import { useEffect, useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { 
  ShieldCheck, 
  Loader2,
  ArrowRight,
  ArrowLeft,
  Megaphone,
  GraduationCap,
  Upload,
  FileUp,
  ArrowUpRight,
  UserCheck,
  LayoutGrid,
  TrendingUp,
  Users,
  Eye,
  Filter,
  Calendar,
  AlertCircle,
  RefreshCw,
  Sun,
  Moon,
  Search,
  MoreVertical,
  CheckCircle2,
  Video,
  Camera,
  Image as ImageIcon,
  BookMarked,
  Trash2,
  UserX,
  FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  orderBy,
  limit,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { uploadFileToSupabase } from '@/lib/storage';
import { supabase } from '@/lib/supabase';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);
  const [isCourseUploadOpen, setIsCourseUploadOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' });
  const [newCourse, setNewCourse] = useState({ title: '', targetExam: '', price: '', description: '' });
  const [courseThumbFile, setCourseThumbFile] = useState<File | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Collections with Real-time listeners
  const { data: leads } = useCollection(db ? collection(db, 'leads') : null);
  const { data: allUsers } = useCollection(db ? collection(db, 'users') : null);
  const { data: purchases } = useCollection(db ? collection(db, 'purchases') : null);
  
  // Use state for Supabase-driven content
  const [courses, setCourses] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [contentLoading, setContentLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    if (authLoading) return;
    if (!user) {
      router.replace('/auth');
      return;
    }
    const hasAccess = user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
    setIsAuthorized(hasAccess);
    if (!hasAccess) router.replace('/dashboard');
    
    // Fetch permanent data from Supabase
    fetchSupabaseData();
  }, [user, authLoading, router]);

  const fetchSupabaseData = async () => {
    setContentLoading(true);
    try {
      const [coursesRes, examsRes] = await Promise.all([
        supabase.from('courses').select('*').order('created_at', { ascending: false }),
        supabase.from('exams').select('*').order('created_at', { ascending: false })
      ]);
      setCourses(coursesRes.data || []);
      setExams(examsRes.data || []);
    } catch (e) {
      console.error("Supabase Fetch Error:", e);
    } finally {
      setContentLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    if (!allUsers) return [];
    return allUsers.filter((u: any) => 
      u.displayName?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearchQuery.toLowerCase())
    );
  }, [allUsers, userSearchQuery]);

  const stats = useMemo(() => {
    const successfulPurchases = purchases?.filter((p: any) => p.status === 'success') || [];
    const pendingPurchases = purchases?.filter((p: any) => p.status === 'pending') || [];
    const totalLeads = leads?.length || 0;
    const totalCheckoutsInitiated = successfulPurchases.length + pendingPurchases.length;
    const recoveryRate = totalCheckoutsInitiated > 0 
      ? ((successfulPurchases.length / totalCheckoutsInitiated) * 100).toFixed(1) 
      : 0;

    return {
      totalLeads,
      totalUsers: allUsers?.length || 0,
      recoveryRate,
      abandonedCount: pendingPurchases.length
    };
  }, [purchases, leads, allUsers]);

  const chartData = useMemo(() => {
    return [
      { name: 'Mon', views: 400, sales: 240, abandoned: 45 },
      { name: 'Tue', views: 300, sales: 139, abandoned: 20 },
      { name: 'Wed', views: 200, sales: 980, abandoned: 150 },
      { name: 'Thu', views: 278, sales: 390, abandoned: 80 },
      { name: 'Fri', views: 189, sales: 480, abandoned: 30 },
      { name: 'Sat', views: 239, sales: 380, abandoned: 40 },
      { name: 'Sun', views: 349, sales: 430, abandoned: 60 },
    ];
  }, []);

  const handlePromoteToTeacher = async (userId: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: 'teacher',
        isPublic: false,
        updatedAt: new Date().toISOString()
      });
      toast({ title: "Role Updated", description: "User is now a teacher." });
    } catch (e) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `users/${userId}`, operation: 'update' }));
    }
  };

  const handleDeleteItem = async (table: string, id: string) => {
    if (!confirm(`Permanently remove this ${table.slice(0, -1)}?`)) return;
    try {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      toast({ title: "Item Removed", description: "The record has been purged from Supabase." });
      fetchSupabaseData(); // Refresh list
    } catch (e) {
      toast({ variant: "destructive", title: "Deletion Failed", description: "Could not remove record from Supabase." });
    }
  };

  const handleResetAvatar = async (userId: string) => {
    if (!db || !confirm('Remove this user\'s custom avatar?')) return;
    try {
      await updateDoc(doc(db, 'users', userId), {
        photoUrl: ''
      });
      toast({ title: "Avatar Removed" });
    } catch (e) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `users/${userId}`, operation: 'update' }));
    }
  };

  const handleSendNotification = async () => {
    if (!db || !newAnnouncement.title || !newAnnouncement.content) return;
    setIsSubmitting(true);
    const notificationData = {
      userId: 'all',
      title: newAnnouncement.title,
      message: newAnnouncement.content,
      type: 'announcement',
      status: 'unread',
      timestamp: new Date().toISOString()
    };
    
    try {
      await addDoc(collection(db, 'notifications'), notificationData);
      toast({ title: "Broadcast Sent", description: "All students will see this alert." });
      setIsNotifyOpen(false);
      setNewAnnouncement({ title: '', content: '' });
    } catch (e) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'notifications', operation: 'create', requestResourceData: notificationData }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCourse = async () => {
    if (!newCourse.title || !newCourse.targetExam) {
      toast({ variant: "destructive", title: "Missing Information", description: "Title and Target Exam are required." });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      let thumbnailUrl = `https://picsum.photos/seed/${Math.floor(Math.random() * 1000)}/600/400`;
      
      if (courseThumbFile) {
        thumbnailUrl = await uploadFileToSupabase(
          'courses',
          courseThumbFile,
          `course_thumb_${Date.now()}`
        );
      }

      const courseData = {
        title: newCourse.title,
        target_exam: newCourse.targetExam,
        price: newCourse.price || '₹2,500',
        description: newCourse.description,
        thumbnail_url: thumbnailUrl,
        popularity_score: 0,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase.from('courses').insert(courseData).select();
      
      if (error) throw error;

      toast({ 
        title: "Course Saved Forever", 
        description: `Persistent record created in Supabase.` 
      });
      
      setIsCourseUploadOpen(false);
      setNewCourse({ title: '', targetExam: '', price: '', description: '' });
      setCourseThumbFile(null);
      fetchSupabaseData(); // Refresh UI
    } catch (e: any) {
      console.error("Critical Deployment Error:", e);
      toast({ variant: "destructive", title: "Persistence Failure", description: "Could not write to Supabase database." });
    } finally {
      setIsSubmitting(false);
    }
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
    <div className="min-h-screen bg-background text-foreground font-body pb-24 transition-colors duration-300">
      <div className="max-w-[1400px] mx-auto pt-12 px-6 space-y-12">
        
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-slate-900 dark:bg-primary rounded-3xl flex items-center justify-center shadow-2xl shadow-slate-900/20 transition-colors">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-1">
              <h1 className="text-3xl md:text-4xl font-black text-foreground tracking-tighter leading-none italic uppercase">Superuser</h1>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Persistent Supabase Data • Node Active</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             {mounted && (
               <Button 
                 variant="ghost" 
                 size="icon" 
                 onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                 className="rounded-full bg-secondary h-12 w-12 hover:bg-muted"
               >
                 {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
               </Button>
             )}
             <Button variant="outline" className="rounded-full h-12 px-6 border-border bg-card font-bold" onClick={() => router.push('/dashboard?preview=true')}>
               <Eye className="w-4 h-4 mr-2" /> Student View
             </Button>
             <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted">
               <ArrowLeft className="w-5 h-5" />
             </Button>
          </div>
        </header>

        <Tabs defaultValue="stats" className="space-y-12">
          <TabsList className="bg-secondary p-1.5 rounded-full w-fit mb-8">
            <TabsTrigger value="stats" className="rounded-full font-black uppercase text-[10px] tracking-widest px-8 h-12">Insights</TabsTrigger>
            <TabsTrigger value="users" className="rounded-full font-black uppercase text-[10px] tracking-widest px-8 h-12">User Control</TabsTrigger>
            <TabsTrigger value="content" className="rounded-full font-black uppercase text-[10px] tracking-widest px-8 h-12">Modules</TabsTrigger>
            <TabsTrigger value="manager" className="rounded-full font-black uppercase text-[10px] tracking-widest px-8 h-12">Asset Manager</TabsTrigger>
          </TabsList>

          <TabsContent value="stats" className="mt-0 outline-none">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <StatCard label="Recovery Rate" value={`${stats.recoveryRate}%`} trend="Checkouts" icon={<RefreshCw className="w-5 h-5" />} />
              <StatCard label="Potential Leads" value={stats.totalLeads} trend="Intent Tracking" icon={<TrendingUp className="w-5 h-5" />} />
              <StatCard label="Abandoned Carts" value={stats.abandonedCount} trend="Pending" icon={<AlertCircle className="w-5 h-5" />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-1 gap-8 mt-12">
              <Card className="border-none rounded-[2.5rem] bg-card shadow-sm p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-black tracking-tight">Recovery Funnel</h3>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest mt-1">Successful vs. Abandoned Checkouts</p>
                  </div>
                </div>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorSales" x1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                      <Area type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                      <Area type="monotone" dataKey="abandoned" stroke="#ef4444" strokeWidth={2} fillOpacity={0.1} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users" className="mt-0 outline-none animate-in fade-in duration-500">
            <div className="flex items-center justify-between gap-4 mb-8">
              <div className="relative group flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by name or email..." 
                  className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {filteredUsers.map((u: any) => (
                <Card key={u.id} className="border-none rounded-3xl p-6 bg-card border border-border flex items-center justify-between group hover:shadow-lg transition-all">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={u.photoUrl} />
                      <AvatarFallback className="bg-secondary text-primary font-black uppercase">{u.displayName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-black text-lg">{u.displayName}</h4>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{u.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest",
                      u.role === 'superuser' ? "bg-cyan-500/10 text-cyan-600" :
                      u.role === 'teacher' ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                    )}>
                      {u.role}
                    </div>
                    {u.role === 'student' && (
                      <Button onClick={() => handlePromoteToTeacher(u.id)} className="h-10 rounded-xl bg-primary text-white font-black text-[9px] uppercase tracking-widest px-4">
                        Promote to Teacher
                      </Button>
                    )}
                    {u.photoUrl && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleResetAvatar(u.id)}
                        className="h-10 w-10 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20"
                        title="Remove Avatar"
                      >
                        <UserX className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="content" className="mt-0 outline-none animate-in fade-in duration-500">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <AdminActionCard onClick={() => router.push('/admin/batches')} icon={<Users className="w-6 h-6" />} title="Batches" description="Class synchronization" />
              <AdminActionCard onClick={() => router.push('/admin/sessions')} icon={<Video className="w-6 h-6" />} title="Live Hub" description="Meet & Scheduling" highlight />
              <AdminActionCard onClick={() => setIsCourseUploadOpen(true)} icon={<GraduationCap className="w-6 h-6" />} title="Add Course" description="New permanent tracks" />
              <AdminActionCard onClick={() => router.push('/admin/resources')} icon={<BookMarked className="w-6 h-6" />} title="Resources" description="PDF & Note Hub" highlight />
              <AdminActionCard onClick={() => router.push('/admin/exam-generator')} icon={<FileUp className="w-6 h-6" />} title="Exam Forge" description="PDF Supabase hosting" />
              <AdminActionCard onClick={() => setIsNotifyOpen(true)} icon={<Megaphone className="w-6 h-6" />} title="Broadcast" description="System alerts" />
            </div>
          </TabsContent>

          <TabsContent value="manager" className="mt-0 space-y-12 animate-in fade-in duration-500">
            <section className="space-y-6">
               <div className="flex items-center justify-between px-1">
                 <div className="flex items-center gap-3">
                   <GraduationCap className="w-5 h-5 text-primary" />
                   <h3 className="text-xl font-black italic uppercase">Supabase Course Tracks</h3>
                 </div>
               </div>
               {contentLoading ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-24 bg-secondary rounded-3xl animate-pulse" />)}
                 </div>
               ) : courses.length === 0 ? (
                 <p className="text-xs text-muted-foreground px-1">No durable records found in Supabase.</p>
               ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {courses.map((c: any) => (
                     <Card key={c.id} className="p-6 bg-card border border-border rounded-3xl flex items-center justify-between group hover:border-primary/30 transition-all">
                        <div className="flex items-center gap-4 overflow-hidden">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-secondary relative shrink-0">
                            <img src={c.thumbnail_url} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-sm truncate uppercase">{c.title}</h4>
                            <p className="text-[10px] font-black text-primary uppercase tracking-widest">{c.target_exam}</p>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDeleteItem('courses', c.id)}
                          className="h-10 w-10 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                     </Card>
                   ))}
                 </div>
               )}
            </section>

            <section className="space-y-6">
               <div className="flex items-center justify-between px-1">
                 <div className="flex items-center gap-3">
                   <FileText className="w-5 h-5 text-primary" />
                   <h3 className="text-xl font-black italic uppercase">Supabase Exams</h3>
                 </div>
               </div>
               {contentLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-24 bg-secondary rounded-3xl animate-pulse" />)}
                 </div>
               ) : exams.length === 0 ? (
                 <p className="text-xs text-muted-foreground px-1">No durable exams found in Supabase.</p>
               ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {exams.map((e: any) => (
                     <Card key={e.id} className="p-6 bg-card border border-border rounded-3xl flex items-center justify-between group hover:border-primary/30 transition-all">
                        <div className="flex items-center gap-4 overflow-hidden">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                            <FileText className="w-6 h-6 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-sm truncate uppercase">{e.title}</h4>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">{e.duration_minutes} Min • {e.total_marks} Marks</p>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDeleteItem('exams', e.id)}
                          className="h-10 w-10 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                     </Card>
                   ))}
                 </div>
               )}
            </section>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isNotifyOpen} onOpenChange={setIsNotifyOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-md p-10 gap-8 shadow-2xl outline-none">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black">Broadcast</DialogTitle>
            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Send alert to all students</p>
          </div>
          <div className="space-y-4">
            <Input placeholder="Heading" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newAnnouncement.title} onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})} />
            <Input placeholder="Message" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newAnnouncement.content} onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})} />
          </div>
          <Button onClick={handleSendNotification} disabled={isSubmitting} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Dispatch Notification"}
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={isCourseUploadOpen} onOpenChange={setIsCourseUploadOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-md p-10 gap-8 shadow-2xl outline-none">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black italic uppercase">New Track (Supabase Record)</DialogTitle>
            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Host durable academic assets on Supabase</p>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Thumbnail Asset</Label>
              <div 
                className="relative aspect-video rounded-3xl bg-secondary border-2 border-dashed border-border flex flex-col items-center justify-center gap-3 group hover:border-primary/50 transition-all overflow-hidden"
              >
                {courseThumbFile ? (
                  <div className="absolute inset-0">
                    <img src={URL.createObjectURL(courseThumbFile)} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <ImageIcon className="w-10 h-10 text-white" />
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-2">
                    <Camera className="w-8 h-8 text-muted-foreground mx-auto" />
                    <p className="text-[9px] font-bold text-muted-foreground uppercase">No thumbnail selected</p>
                  </div>
                )}
              </div>
              
              <Button 
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                className="w-full h-12 rounded-2xl border-primary/20 bg-primary/5 text-primary font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:bg-primary/10"
              >
                <ImageIcon className="w-4 h-4" />
                Select Image File
              </Button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={(e) => setCourseThumbFile(e.target.files?.[0] || null)} 
              />
            </div>

            <div className="space-y-4">
              <Input placeholder="Course Title" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} />
              <Input placeholder="Target Exam (NEET, JEE, etc)" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newCourse.targetExam} onChange={(e) => setNewCourse({...newCourse, targetExam: e.target.value})} />
              <Input placeholder="Price (e.g. 2500)" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newCourse.price} onChange={(e) => setNewCourse({...newCourse, price: e.target.value})} />
              <Input placeholder="Description" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newCourse.description} onChange={(e) => setNewCourse({...newCourse, description: e.target.value})} />
            </div>
          </div>

          <Button onClick={handleAddCourse} disabled={isSubmitting || !newCourse.title} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-102">
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>SAVING TO SUPABASE...</span>
              </div>
            ) : "PUBLISH PERMANENTLY"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ label, value, trend, icon, primary }: { label: string, value: string | number, trend: string, icon: React.ReactNode, primary?: boolean }) {
  return (
    <Card className={cn(
      "border-none rounded-[2rem] p-8 space-y-4 shadow-sm transition-all hover:scale-[1.02]",
      primary ? "bg-primary text-white shadow-xl shadow-primary/20" : "bg-card border border-border"
    )}>
      <div className="flex items-center justify-between">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", primary ? "bg-white/10" : "bg-primary/10 text-primary")}>
          {icon}
        </div>
        <div className={cn("text-[10px] font-black px-2 py-1 rounded-lg bg-secondary text-muted-foreground")}>
          {trend}
        </div>
      </div>
      <div className="space-y-1">
        <p className={cn("text-[10px] font-black uppercase tracking-widest", primary ? "text-white/60" : "text-muted-foreground")}>{label}</p>
        <h3 className="text-3xl font-black tracking-tight">{value}</h3>
      </div>
    </Card>
  );
}

function AdminActionCard({ onClick, icon, title, description, highlight }: { onClick: () => void, icon: React.ReactNode, title: string, description: string, highlight?: boolean }) {
  return (
    <button onClick={onClick} className={cn("w-full flex flex-col p-8 rounded-[2rem] transition-all group border border-border shadow-sm text-left gap-6", highlight ? "bg-primary border-none shadow-xl shadow-primary/20" : "bg-card hover:bg-secondary")}>
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-all", highlight ? "bg-white/10 text-white" : "bg-primary/10 text-primary group-hover:scale-110")}>{icon}</div>
      <div>
        <span className={cn("text-lg font-black block leading-none", highlight ? "text-white" : "text-foreground")}>{title}</span>
        <span className={cn("text-[10px] font-bold uppercase tracking-widest mt-2 block", highlight ? "text-white/60" : "text-muted-foreground")}>{description}</span>
      </div>
    </button>
  );
}
