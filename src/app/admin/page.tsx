"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { 
  ShieldCheck, 
  Loader2,
  GraduationCap,
  FileUp,
  Users,
  Sun,
  Moon,
  Video,
  BookMarked,
  LayoutGrid,
  TrendingUp,
  BrainCircuit,
  Settings2,
  Trash2,
  Database
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { collection, query, orderBy } from 'firebase/firestore';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!authLoading && !user) router.replace('/auth');
    if (user?.email && !ADMIN_EMAILS.includes(user.email.toLowerCase())) router.replace('/dashboard');
  }, [user, authLoading, router]);

  const { data: courses } = useCollection(db ? query(collection(db, 'courses'), orderBy('createdAt', 'desc')) : null);
  const { data: allUsers } = useCollection(db ? collection(db, 'users') : null);

  if (authLoading || !mounted) return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>;

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24 transition-colors">
      <div className="max-w-[1400px] mx-auto pt-12 px-6 space-y-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center shadow-xl"><ShieldCheck className="w-8 h-8 text-white" /></div>
            <div className="space-y-1">
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">Superuser Hub</h1>
              <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Viswam Durable Control</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <Button 
               onClick={() => router.push('/admin/manage')} 
               className="rounded-full h-12 bg-destructive text-white font-black uppercase text-[10px] tracking-widest px-8 shadow-xl shadow-destructive/20 hover:scale-105 transition-all"
             >
               <Trash2 className="w-4 h-4 mr-2" /> Manage Sessions
             </Button>
             <Button variant="ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="rounded-full bg-secondary h-12 w-12">{theme === 'dark' ? <Sun /> : <Moon />}</Button>
             <Button variant="outline" onClick={() => router.push('/dashboard?preview=true')} className="rounded-full h-12 font-black uppercase text-[10px] tracking-widest px-8">Student View</Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
           <AdminActionCard 
              onClick={() => router.push('/admin/courses')} 
              icon={<GraduationCap />} 
              title="Curriculum" 
              description="Manage Tracks" 
              highlight 
            />
           <AdminActionCard 
              onClick={() => router.push('/admin/sessions')} 
              icon={<Video />} 
              title="Masterclasses" 
              description="Upload Sessions" 
            />
           <AdminActionCard 
              onClick={() => router.push('/admin/resources')} 
              icon={<BookMarked />} 
              title="PDF Vault" 
              description="Notes & Docs" 
            />
           <AdminActionCard 
              onClick={() => router.push('/admin/quizzes')} 
              icon={<BrainCircuit />} 
              title="Quiz Studio" 
              description="Assessments" 
            />
           <AdminActionCard 
              onClick={() => router.push('/admin/manage')} 
              icon={<Database />} 
              title="Asset Control" 
              description="Purge Hub" 
            />
        </div>

        <section className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
           <StatCard label="Active Tracks" value={courses?.length || 0} icon={<LayoutGrid />} />
           <StatCard label="Academy Users" value={allUsers?.length || 0} icon={<Users />} />
           <StatCard label="System Integrity" value="Operational" icon={<ShieldCheck />} />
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

function AdminActionCard({ onClick, icon, title, description, highlight }: any) {
  return (
    <button onClick={onClick} className={cn("p-8 rounded-[2.5rem] text-left border group transition-all duration-500", highlight ? "bg-primary border-none text-white shadow-2xl hover:scale-[1.03]" : "bg-card border-border hover:bg-secondary hover:shadow-lg")}>
      <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-8 shadow-inner transition-transform group-hover:rotate-12", highlight ? "bg-white/10" : "bg-primary/10 text-primary")}>{icon}</div>
      <span className="text-xl font-black block uppercase italic tracking-tight">{title}</span>
      <span className={cn("text-[10px] font-bold uppercase mt-2 block tracking-widest", highlight ? "opacity-60" : "text-muted-foreground")}>{description}</span>
    </button>
  );
}
