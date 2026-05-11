"use client";

import { use, useMemo } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { 
  Loader2, 
  User, 
  Briefcase, 
  FileText, 
  Sparkles, 
  ArrowLeft,
  Share2,
  GraduationCap,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function PublicProfilePage(props: { params: Promise<{ username: string }> }) {
  const { username } = use(props.params);
  const db = useFirestore();
  const router = useRouter();

  const userQuery = useMemo(() => {
    if (!db || !username) return null;
    return query(
      collection(db, 'users'), 
      where('username', '==', username),
      where('role', '==', 'teacher'),
      where('isPublic', '==', true),
      limit(1)
    );
  }, [db, username]);

  const { data: users, loading } = useCollection(db ? userQuery : null);
  const teacher = users?.[0] as any;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Retrieving Faculty Data</p>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-8">
        <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center opacity-30">
          <User className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-black italic uppercase tracking-tighter">Profile Not Found</h2>
          <p className="text-muted-foreground font-medium max-w-xs mx-auto">This profile is either private or does not belong to a verified instructor.</p>
        </div>
        <Button onClick={() => router.push('/')} className="rounded-full bg-primary h-14 px-10 font-bold">Return Home</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32 selection:bg-primary selection:text-white">
      <header className="sticky top-0 bg-background/80 backdrop-blur-md z-50 border-b border-border h-20 flex items-center justify-between px-6 md:px-12">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3">
           <Button variant="ghost" size="icon" className="rounded-full bg-secondary h-12 w-12">
             <Share2 className="w-5 h-5" />
           </Button>
           <Button className="rounded-full bg-primary text-white px-8 h-12 font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20">
             Contact
           </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-16 space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <section className="flex flex-col items-center text-center space-y-8">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-[60px] animate-pulse" />
            <Avatar className="w-40 h-40 border-4 border-background shadow-2xl relative z-10">
              <AvatarImage src={teacher.photoUrl} className="object-cover" />
              <AvatarFallback className="bg-primary/10 text-primary font-black text-5xl">{teacher.displayName?.[0]}</AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-2 -right-2 bg-primary text-white p-3 rounded-2xl shadow-xl z-20">
               <GraduationCap className="w-6 h-6" />
            </div>
          </div>

          <div className="space-y-3">
             <div className="flex items-center justify-center gap-3 text-primary font-black uppercase tracking-[0.3em] text-[11px]">
               <Sparkles className="w-4 h-4" /> Verified Faculty
             </div>
             <h1 className="text-5xl md:text-7xl font-headline font-black tracking-tighter leading-none italic uppercase">
               {teacher.displayName}
             </h1>
             <p className="text-muted-foreground text-lg font-bold uppercase tracking-widest">@{teacher.username}</p>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <Card className="md:col-span-2 border-none rounded-[3rem] bg-card border border-border/50 p-10 space-y-8 shadow-sm">
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary">Academic Philosophy</h3>
                <p className="text-xl text-foreground font-medium leading-relaxed italic">
                  "{teacher.bio || "Physics is not just about equations; it is about understanding the fundamental laws that govern our universe. My mission is to simplify complexity for elite aspirants."}"
                </p>
              </div>

              <div className="pt-8 border-t border-border space-y-6">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                     <Briefcase className="w-6 h-6 text-primary" />
                   </div>
                   <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Professional Background</p>
                     <p className="font-bold text-lg">{teacher.experience || "Senior Faculty of Advanced Physics"}</p>
                   </div>
                </div>
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center">
                     <Globe className="w-6 h-6 text-muted-foreground" />
                   </div>
                   <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Origin</p>
                     <p className="font-bold text-lg">{teacher.nationality || "International"}</p>
                   </div>
                </div>
              </div>
           </Card>

           <div className="space-y-6">
              <Card className="border-none rounded-[2.5rem] bg-slate-900 text-white p-8 space-y-6 shadow-2xl relative overflow-hidden group">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-primary/40 transition-colors" />
                 <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary relative z-10">Active Tracks</h4>
                 <div className="space-y-4 relative z-10">
                    <p className="text-sm font-medium opacity-80">Managing elite modules for:</p>
                    <div className="flex flex-wrap gap-2">
                       <span className="bg-white/10 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter">NEET-24</span>
                       <span className="bg-white/10 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter">JEE-ADV</span>
                    </div>
                 </div>
                 <Button asChild className="w-full h-14 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-black uppercase tracking-widest text-[10px] shadow-xl relative z-10">
                    <Link href="/dashboard/courses">View Course Hub</Link>
                 </Button>
              </Card>

              <div className="p-8 bg-secondary/50 rounded-[2.5rem] border border-border/50 text-center space-y-4">
                 <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Success Rate</p>
                 <h4 className="text-4xl font-black italic tracking-tighter">98.4%</h4>
                 <p className="text-[9px] font-bold text-muted-foreground uppercase">Top Rank Conversions</p>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}