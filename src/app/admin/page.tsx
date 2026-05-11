"use client";

import { useEffect, useState, useMemo } from 'react';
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
  CreditCard,
  Eye,
  Filter,
  Calendar,
  AlertCircle,
  RefreshCw,
  Sun,
  Moon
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
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  orderBy,
  limit 
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCourseUploadOpen, setIsCourseUploadOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const [newSession, setNewSession] = useState({ title: '', url: '' });
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' });
  const [newCourse, setNewCourse] = useState({ title: '', targetExam: '', price: '', description: '', thumbnailUrl: '' });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Collections for Analytics
  const { data: leads } = useCollection(db ? collection(db, 'leads') : null);
  const { data: users } = useCollection(db ? collection(db, 'users') : null);
  const { data: purchases } = useCollection(db ? collection(db, 'purchases') : null);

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
  }, [user, authLoading, router]);

  const stats = useMemo(() => {
    const successfulPurchases = purchases?.filter((p: any) => p.status === 'success') || [];
    const pendingPurchases = purchases?.filter((p: any) => p.status === 'pending') || [];
    
    const totalRevenue = successfulPurchases.reduce((acc, curr: any) => acc + (curr.amount || 0), 0) || 0;
    const totalLeads = leads?.length || 0;
    const totalUsers = users?.length || 0;
    
    const totalCheckoutsInitiated = successfulPurchases.length + pendingPurchases.length;
    const recoveryRate = totalCheckoutsInitiated > 0 
      ? ((successfulPurchases.length / totalCheckoutsInitiated) * 100).toFixed(1) 
      : 0;

    return {
      totalRevenue,
      totalLeads,
      totalUsers,
      recoveryRate,
      abandonedCount: pendingPurchases.length
    };
  }, [purchases, leads, users]);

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

  const handleSendNotification = () => {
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
    addDoc(collection(db, 'notifications'), notificationData).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'notifications', operation: 'create', requestResourceData: notificationData }));
    });
    toast({ title: "Broadcast Sent" });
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
    toast({ title: "Session Added" });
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
    toast({ title: "Course Live" });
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
    <div className="min-h-screen bg-background text-foreground font-body pb-24 transition-colors duration-300">
      <div className="max-w-[1400px] mx-auto pt-12 px-6 space-y-12">
        
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-slate-900 dark:bg-primary rounded-3xl flex items-center justify-center shadow-2xl shadow-slate-900/20 transition-colors">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-1">
              <h1 className="text-3xl md:text-4xl font-black text-foreground tracking-tighter leading-none italic uppercase">Superuser</h1>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Command Center</p>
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

        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-primary" />
              <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Performance Overview</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              label="Total Revenue" 
              value={`₹${stats.totalRevenue.toLocaleString()}`} 
              trend="+12.5%" 
              icon={<CreditCard className="w-5 h-5" />} 
              primary
            />
            <StatCard 
              label="Recovery Rate" 
              value={`${stats.recoveryRate}%`} 
              trend="Checkouts" 
              icon={<RefreshCw className="w-5 h-5" />} 
            />
            <StatCard 
              label="Potential Leads" 
              value={stats.totalLeads} 
              trend="Intent Tracking" 
              icon={<TrendingUp className="w-5 h-5" />} 
            />
            <StatCard 
              label="Abandoned Carts" 
              value={stats.abandonedCount} 
              trend="Pending" 
              icon={<AlertCircle className="w-5 h-5" />} 
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <Card className="lg:col-span-8 border-none rounded-[2.5rem] bg-card shadow-sm p-8 space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black tracking-tight">Recovery Funnel</h3>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest mt-1">Successful vs. Abandoned Checkouts</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase">
                    <div className="w-2 h-2 rounded-full bg-primary" /> Success
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-red-500 uppercase">
                    <div className="w-2 h-2 rounded-full bg-red-500" /> Abandoned
                  </div>
                </div>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorAbandoned" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBold: 700, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBold: 700, fill: 'hsl(var(--muted-foreground))' }} />
                    <ChartTooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Area type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                    <Area type="monotone" dataKey="abandoned" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorAbandoned)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="lg:col-span-4 border-none rounded-[2.5rem] bg-slate-900 dark:bg-slate-800 shadow-2xl p-8 space-y-8 flex flex-col justify-between transition-colors">
              <div className="space-y-1">
                <h3 className="text-xl font-black text-white tracking-tight leading-none italic uppercase">Sales Opportunity</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Incomplete checkouts</p>
              </div>
              
              <div className="flex-1 flex flex-col justify-center gap-6">
                <div className="text-7xl font-black text-white italic tabular-nums leading-none">
                  {stats.abandonedCount}
                </div>
                <p className="text-sm text-slate-300 font-medium leading-relaxed">
                  Students who initiated payment but left. High-intent opportunities for recovery.
                </p>
              </div>

              <button 
                onClick={() => router.push('/admin/leads')}
                className="w-full h-14 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-black uppercase tracking-widest text-xs flex items-center justify-center"
              >
                Go to Recovery Center <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </Card>
          </div>
        </section>

        <section className="space-y-8">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-primary" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Management Suite</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AdminActionCard onClick={() => router.push('/admin/batches')} icon={<Users className="w-6 h-6" />} title="Batches" description="Class synchronization" highlight />
            <AdminActionCard onClick={() => setIsCourseUploadOpen(true)} icon={<GraduationCap className="w-6 h-6" />} title="Add Course" description="New tracks" />
            <AdminActionCard onClick={() => router.push('/admin/exam-generator')} icon={<FileUp className="w-6 h-6" />} title="Exam Forge" description="PDF test creation" />
            <AdminActionCard onClick={() => setIsNotifyOpen(true)} icon={<Megaphone className="w-6 h-6" />} title="Broadcast" description="System alerts" />
          </div>
        </section>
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

      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-md p-10 gap-8 shadow-2xl outline-none">
          <DialogTitle className="text-2xl font-black">Add Session</DialogTitle>
          <div className="space-y-4">
            <Input placeholder="Title" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newSession.title} onChange={(e) => setNewSession({...newSession, title: e.target.value})} />
            <Input placeholder="Video URL" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newSession.url} onChange={(e) => setNewSession({...newSession, url: e.target.value})} />
          </div>
          <Button onClick={handleAddSession} disabled={isSubmitting} className="h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest">
            {isSubmitting ? "Processing..." : "Add to Library"}
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={isCourseUploadOpen} onOpenChange={setIsCourseUploadOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-md p-10 gap-8 shadow-2xl outline-none">
          <DialogTitle className="text-2xl font-black">New Course</DialogTitle>
          <div className="space-y-4">
            <Input placeholder="Course Title" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} />
            <Input placeholder="Target Exam" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newCourse.targetExam} onChange={(e) => setNewCourse({...newCourse, targetExam: e.target.value})} />
            <Input placeholder="Price (e.g. 2500)" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" value={newCourse.price} onChange={(e) => setNewCourse({...newCourse, price: e.target.value})} />
          </div>
          <Button onClick={handleAddCourse} disabled={isSubmitting} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Deploy Course"}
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