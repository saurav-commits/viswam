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
  AlertCircle
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { seedPlatformData } from '@/services/seedService';
import Link from 'next/link';

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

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

  const handleSeedData = async () => {
    if (!isSuperAdminEmail || !db) return;
    if (!confirm("This will initialize ALL collections (Admins, Students, Courses, Videos, Tests, etc.) in your Firestore Console. Proceed?")) return;

    setIsSeeding(true);
    try {
      await seedPlatformData(db);
      toast({ title: "Firestore Hub Synchronized", description: "All requested collections are now live in your database." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Sync Failed", description: e.message });
    } finally {
      setIsSeeding(false);
    }
  };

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
                  onClick={handleSeedData}
                  disabled={isSeeding}
                  className="rounded-full h-12 bg-primary text-white hover:bg-primary/90 font-black uppercase text-[9px] tracking-widest gap-2 shadow-xl shadow-primary/20"
                 >
                   {isSeeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <DatabaseZap className="w-4 h-4" />}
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
           <AdminActionCard 
              href="/admin/add-course" 
              icon={<GraduationCap />} 
              title="Add Course" 
              description="Curriculum Schema" 
              highlight 
            />
           <AdminActionCard 
              href="/admin/add-session" 
              icon={<Video />} 
              title="Add Video" 
              description="Lecture Node" 
              highlight
            />
           <AdminActionCard 
              href="/admin/users" 
              icon={<Users />} 
              title="Students" 
              description="Academy Directory" 
            />
           <AdminActionCard 
              href="/admin/notifications" 
              icon={<Megaphone />} 
              title="Announcements" 
              description="Global Feed" 
            />
           <AdminActionCard 
              href="/admin/exam-generator" 
              icon={<ClipboardCheck />} 
              title="Test Forge" 
              description="Assessments" 
            />
           <AdminActionCard 
              href="/admin/manage" 
              icon={<Database />} 
              title="Asset Control" 
              description="Purge Hub" 
            />
           <AdminActionCard 
              href="/admin/batches" 
              icon={<Users />} 
              title="Batches" 
              description="Group Management" 
            />
           <AdminActionCard 
              href="/admin/quizzes" 
              icon={<DatabaseZap />} 
              title="Quiz Hub" 
              description="AI Assessments" 
            />
        </div>

        <section className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
           <StatCard label="Total Courses" value={courses?.length || 0} icon={<LayoutGrid />} />
           <StatCard label="Active Students" value={students?.length || 0} icon={<Users />} />
           <StatCard label="Security Hub" value="ENCRYPTED" icon={<Lock />} />
        </section>
      </div>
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
