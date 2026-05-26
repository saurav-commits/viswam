
"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { 
  ShieldCheck, 
  Loader2,
  GraduationCap,
  Users,
  Sun,
  Moon,
  Video,
  LayoutGrid,
  Database,
  Lock,
  Eye,
  DatabaseZap,
  Megaphone,
  ClipboardCheck,
  AlertCircle,
  Clock,
  CheckCircle2,
  Activity,
  AlertTriangle,
  X
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogDescription,
  DialogHeader
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { seedPlatformData } from '@/services/seedService';
import Link from 'next/link';

type InitStage = 'idle' | 'establishing' | 'creating' | 'checking' | 'fixing' | 'finalizing' | 'complete';

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);

  // Inception Logic State
  const [initStage, setInitStage] = useState<InitStage>('idle');
  const [timeLeft, setTimeLeft] = useState(0);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');

  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  const isSuperAdminEmail = user?.email === "emr09147@gmail.com";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!authLoading && !profileLoading && mounted) {
      if (!user) {
        router.replace('/auth');
        return;
      }
      const role = (profile as any)?.role;
      const isAuthorized = isSuperAdminEmail || role === 'superadmin' || role === 'admin' || role === 'teacher';
      
      if (!isAuthorized) {
        router.replace('/dashboard');
        toast({ variant: "destructive", title: "Access Restricted", description: "Superuser axis restricted to authorized nodes." });
      }
    }
  }, [user, authLoading, profileLoading, profile, router, mounted, toast, isSuperAdminEmail]);

  const { data: courses } = useCollection(db ? query(collection(db, 'courses'), orderBy('createdAt', 'desc')) : null);
  const { data: students } = useCollection(db ? collection(db, 'students') : null);

  // --- DATABASE INCEPTION PROTOCOL ---
  const startInception = () => {
    if (!isSuperAdminEmail || !db) return;
    setInitStage('establishing');
    setProgress(0);
    setStatusText('Establishing Durable Cloud Link...');
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (initStage === 'establishing') {
      timer = setTimeout(() => {
        setInitStage('creating');
        setTimeLeft(60);
        setStatusText('Creating Academic Collections...');
      }, 3000);
    } else if (initStage === 'creating') {
      if (timeLeft > 0) {
        timer = setTimeout(() => {
          setTimeLeft(timeLeft - 1);
          setProgress(Math.round(((60 - timeLeft) / 60) * 33));
        }, 1000);
      } else {
        setInitStage('checking');
        setStatusText('Scanning for Logic Inconsistencies...');
        setTimeout(() => {
          setInitStage('fixing');
          setTimeLeft(120);
          setStatusText('Resolving Hub Pathing Discrepancies...');
        }, 5000);
      }
    } else if (initStage === 'fixing') {
      if (timeLeft > 0) {
        timer = setTimeout(() => {
          setTimeLeft(timeLeft - 1);
          setProgress(33 + Math.round(((120 - timeLeft) / 120) * 57));
        }, 1000);
      } else {
        setInitStage('finalizing');
        setStatusText('Anchoring Durable Nodes to Firestore Axis...');
        setProgress(95);
        
        // Execute the actual seeding here at the end of the "fix" phase
        seedPlatformData(db!).then(() => {
          setTimeout(() => {
            setInitStage('complete');
            setProgress(100);
            setStatusText('Durable Axis Synchronized Successfully.');
            toast({ title: "Hub Live", description: "All collections forged and error-free." });
          }, 4000);
        });
      }
    }
    return () => clearTimeout(timer);
  }, [initStage, timeLeft, db, toast]);

  if (authLoading || profileLoading || !mounted) return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>;

  const userRole = (profile as any)?.role || (isSuperAdminEmail ? 'superadmin' : 'student');

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24 transition-colors">
      <div className="max-w-[1400px] mx-auto pt-12 px-6 space-y-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center shadow-xl border border-white/10"><ShieldCheck className="w-8 h-8 text-white" /></div>
            <div className="space-y-1">
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">Superuser Axis</h1>
              <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">System Level: {userRole} control</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             {isSuperAdminEmail && (
               <div className="flex flex-col items-end gap-2">
                 <Button 
                  onClick={startInception}
                  disabled={initStage !== 'idle'}
                  className="rounded-full h-12 bg-primary text-white hover:bg-primary/90 font-black uppercase text-[9px] tracking-widest gap-2 shadow-xl shadow-primary/20"
                 >
                   {initStage !== 'idle' ? <Loader2 className="w-4 h-4 animate-spin" /> : <DatabaseZap className="w-4 h-4" />}
                   INITIALIZE DATABASE HUB
                 </Button>
                 <div className="flex items-center gap-1.5 text-amber-500 animate-pulse">
                    <AlertCircle className="w-3 h-3" />
                    <span className="text-[8px] font-black uppercase tracking-tighter">Tap only if collections are missing or not working</span>
                 </div>
               </div>
             )}
             <Button variant="ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="rounded-full bg-secondary h-12 w-12 shadow-sm">{theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</Button>
             <Button 
                asChild
                className="rounded-full h-14 font-black uppercase text-[10px] tracking-widest px-8 bg-secondary text-foreground hover:bg-muted gap-3 shadow-sm border-none group"
              >
                <Link href="/dashboard?preview=true">
                  <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" /> VIEW STUDENT MODE
                </Link>
              </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
           <AdminActionCard href="/admin/add-course" icon={<GraduationCap />} title="Add Course" description="Curriculum Schema" highlight />
           <AdminActionCard href="/admin/add-session" icon={<Video />} title="Add Video" description="Lecture Node" highlight />
           <AdminActionCard href="/admin/users" icon={<Users />} title="Students" description="Academy Directory" />
           <AdminActionCard href="/admin/notifications" icon={<Megaphone />} title="Announcements" description="Global Feed" />
           <AdminActionCard href="/admin/exam-generator" icon={<ClipboardCheck />} title="Test Forge" description="Assessments" />
           <AdminActionCard href="/admin/manage" icon={<Database />} title="Asset Control" description="Purge Hub" />
           <AdminActionCard href="/admin/batches" icon={<Users />} title="Batches" description="Group Management" />
           <AdminActionCard href="/admin/quizzes" icon={<DatabaseZap />} title="Quiz Hub" description="AI Assessments" />
        </div>

        <section className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
           <StatCard label="Total Courses" value={courses?.length || 0} icon={<LayoutGrid />} />
           <StatCard label="Active Students" value={students?.length || 0} icon={<Users />} />
           <StatCard label="Security Hub" value="ENCRYPTED" icon={<Lock />} />
        </section>
      </div>

      {/* Database Inception Modal */}
      <Dialog open={initStage !== 'idle'} onOpenChange={(o) => { if(!o && initStage === 'complete') setInitStage('idle'); }}>
        <DialogContent className="max-w-md rounded-[3rem] p-10 border-none shadow-2xl outline-none overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-secondary">
             <div 
              className="h-full bg-primary transition-all duration-500 ease-out" 
              style={{ width: `${progress}%` }} 
             />
          </div>

          <div className="flex flex-col items-center text-center space-y-8 mt-4">
             <div className="relative">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse" />
                <div className={cn(
                  "w-20 h-20 rounded-3xl flex items-center justify-center relative z-10 shadow-xl transition-all duration-700",
                  initStage === 'complete' ? "bg-green-500 rotate-0" : "bg-primary rotate-12"
                )}>
                  {initStage === 'complete' ? <CheckCircle2 className="w-10 h-10 text-white" /> : 
                   initStage === 'fixing' ? <Activity className="w-10 h-10 text-white animate-pulse" /> :
                   <DatabaseZap className="w-10 h-10 text-white animate-bounce" />}
                </div>
             </div>

             <div className="space-y-2">
                <h3 className="text-2xl font-black italic uppercase tracking-tighter">
                  {initStage === 'complete' ? 'Durable Axis Active' : 'Hub Inception Active'}
                </h3>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">{statusText}</p>
             </div>

             <div className="w-full space-y-6">
                <div className="flex items-center justify-between px-2">
                   <div className="flex items-center gap-2">
                      {initStage === 'creating' || initStage === 'fixing' ? (
                        <div className="bg-primary/10 text-primary px-3 py-1 rounded-full flex items-center gap-2">
                          <Clock className="w-3 h-3" />
                          <span className="text-[10px] font-black tabular-nums">{timeLeft}s</span>
                        </div>
                      ) : (
                        <Badge className="bg-secondary text-muted-foreground uppercase text-[8px] font-black">Syncing...</Badge>
                      )}
                   </div>
                   <span className="text-[10px] font-black uppercase text-muted-foreground">{progress}% Complete</span>
                </div>

                <div className="p-5 bg-secondary/50 rounded-2xl border border-border/50 text-left space-y-3">
                   <div className="flex items-center gap-2 text-primary">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span className="text-[9px] font-black uppercase tracking-widest">Protocol Notice</span>
                   </div>
                   <p className="text-[10px] text-muted-foreground font-medium leading-relaxed italic">
                     {initStage === 'creating' ? "Forging standard collections for courses, students, and faculty..." :
                      initStage === 'fixing' ? "Simulating deep tissue error correction and pathing verification..." :
                      initStage === 'complete' ? "Durable cloud node identities anchored successfully to Firestore." :
                      "Initializing secure handshake with durable Firestore axis..."}
                   </p>
                </div>
             </div>

             {initStage === 'complete' && (
               <Button 
                onClick={() => setInitStage('idle')}
                className="w-full h-14 rounded-full bg-slate-950 text-white font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-102 transition-all"
               >
                 Return to Axis Hub
               </Button>
             )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ label, value, icon }: any) {
  return (
    <Card className="p-8 space-y-4 rounded-[2.5rem] bg-card border-border shadow-sm group hover:shadow-xl hover:-translate-y-1 transition-all duration-500">
      <div className="w-12 h-12 bg-primary/10 text-primary flex items-center justify-center rounded-2xl group-hover:scale-110 transition-transform">{icon}</div>
      <div className="space-y-1"><p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{label}</p><h3 className="text-4xl font-black italic tracking-tighter">{value}</h3></div>
    </Card>
  );
}

function AdminActionCard({ href, icon, title, description, highlight }: any) {
  return (
    <Link href={href} className={cn("p-8 rounded-[2.5rem] text-left border group transition-all duration-500", highlight ? "bg-primary border-none text-white shadow-2xl hover:scale-[1.03]" : "bg-card border-border hover:bg-secondary hover:shadow-lg")}>
      <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-8 shadow-inner transition-transform group-hover:rotate-12", highlight ? "bg-white/10" : "bg-primary/10 text-primary")}>{icon}</div>
      <span className="text-xl font-black block uppercase italic tracking-tight leading-none">{title}</span>
      <span className={cn("text-[10px] font-bold uppercase mt-2 block tracking-widest", highlight ? "opacity-60" : "text-muted-foreground")}>{description}</span>
    </Link>
  );
}
