"use client";

import { useMemo, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Users, 
  Calendar, 
  Clock, 
  GraduationCap, 
  LayoutDashboard,
  Bell,
  MoreVertical,
  Activity,
  ArrowRight,
  TrendingUp,
  Loader2,
  Video
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function BatchDashboardPage(props: { 
  params: Promise<{ batchId: string }> 
}) {
  const router = useRouter();
  const params = use(props.params);
  const batchId = params.batchId;
  const db = useFirestore();
  const { user } = useUser();

  const batchRef = useMemo(() => {
    if (!db || !batchId) return null;
    return doc(db, 'batches', batchId);
  }, [db, batchId]);

  const { data: batch, loading } = useDoc(batchRef);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-6">
        <h2 className="text-3xl font-black italic uppercase tracking-tighter">Batch Not Found</h2>
        <Button onClick={() => router.back()} className="rounded-full bg-primary h-14 px-10 font-bold">Return to Physics Hub</Button>
      </div>
    );
  }

  const batchData = batch as any;

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32">
      <header className="max-w-7xl mx-auto pt-12 px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl md:text-5xl font-black text-foreground tracking-tighter leading-none italic uppercase">{batchData.name}</h1>
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Proprietary Hub</span>
              <div className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <span className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">ID: {batchId.slice(0, 8)}</span>
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-3">
           <Badge className={cn(
             "h-10 px-6 rounded-full font-black uppercase tracking-widest text-[10px]",
             batchData.status === 'active' ? "bg-green-500 text-white" : "bg-secondary text-muted-foreground"
           )}>
             {batchData.status}
           </Badge>
           <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-secondary">
             <Bell className="w-5 h-5" />
           </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-16 space-y-12 animate-slide-up">
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           <StatMiniCard 
             icon={<Users className="w-5 h-5" />} 
             label="Enrolled Students" 
             value={batchData.studentCount || 0} 
             trend="High Occupancy" 
           />
           <StatMiniCard 
             icon={<Activity className="w-5 h-5" />} 
             label="Batch Progress" 
             value="12%" 
             trend="On Schedule" 
           />
           <StatMiniCard 
             icon={<TrendingUp className="w-5 h-5" />} 
             label="Avg. Accuracy" 
             value="84%" 
             trend="+4.2% Week" 
             primary
           />
        </section>

        <section className="space-y-8">
           <div className="flex items-center justify-between px-1">
             <div className="flex items-center gap-3">
               <Video className="w-5 h-5 text-primary" />
               <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Schedule & Hub</h2>
             </div>
             <Button asChild variant="link" className="text-primary font-black text-[10px] uppercase tracking-widest">
                <Link href={`/dashboard/courses/${batchData.courseId}`}>
                  View Track <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
             </Button>
           </div>
           
           <Card className="border-none rounded-[3rem] bg-secondary/50 p-10 flex flex-col md:flex-row items-center justify-between gap-10 group border border-border/50 hover:bg-secondary transition-colors">
              <div className="flex items-center gap-8">
                <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                   <Video className="w-10 h-10 text-primary" />
                </div>
                <div>
                   <h3 className="text-2xl font-black tracking-tight leading-none italic uppercase">Next Academic Session</h3>
                   <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest mt-2">
                     {batchData.schedule} • {batchData.timing}
                   </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                 <Button variant="outline" className="h-16 px-10 rounded-full border-primary/20 text-primary font-black uppercase tracking-widest text-[10px]">
                    PLANNER
                 </Button>
                 <Button className="h-16 px-12 rounded-full bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all">
                    REMIND ME
                 </Button>
              </div>
           </Card>
        </section>
      </main>
    </div>
  );
}

function StatMiniCard({ icon, label, value, trend, primary }: { icon: React.ReactNode, label: string, value: string | number, trend: string, primary?: boolean }) {
  return (
    <Card className={cn(
      "border-none rounded-[2.5rem] p-8 flex items-center justify-between shadow-sm group hover:-translate-y-1 transition-all duration-300",
      primary ? "bg-primary text-white shadow-xl shadow-primary/20" : "bg-card border border-border"
    )}>
      <div className="flex items-center gap-6">
         <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", primary ? "bg-white/10" : "bg-primary/10 text-primary")}>
            {icon}
         </div>
         <div>
            <p className={cn("text-[8px] font-black uppercase tracking-widest", primary ? "text-white/60" : "text-muted-foreground")}>{label}</p>
            <h4 className="text-2xl font-black italic tracking-tighter mt-0.5">{value}</h4>
         </div>
      </div>
      <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-lg", primary ? "bg-white/10 text-white" : "bg-secondary text-muted-foreground")}>
         {trend}
      </span>
    </Card>
  );
}
