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
  Trash2,
  LayoutGrid,
  Search,
  Settings
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { collection, query, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  
  const [mounted, setMounted] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');

  // Firestore Queries
  const { data: courses } = useCollection(db ? query(collection(db, 'courses'), orderBy('createdAt', 'desc')) : null);
  const { data: allUsers } = useCollection(db ? collection(db, 'users') : null);
  const { data: exams } = useCollection(db ? query(collection(db, 'exams'), orderBy('createdAt', 'desc')) : null);

  useEffect(() => {
    setMounted(true);
    if (!authLoading && !user) router.replace('/auth');
    if (user?.email && !ADMIN_EMAILS.includes(user.email.toLowerCase())) router.replace('/dashboard');
  }, [user, authLoading, router]);

  const filteredUsers = useMemo(() => {
    if (!allUsers) return [];
    return allUsers.filter((u: any) => 
      u.displayName?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearchQuery.toLowerCase())
    );
  }, [allUsers, userSearchQuery]);

  const handleDeleteItem = async (col: string, id: string) => {
    if (!db || !confirm(`Permanently remove this ${col}?`)) return;
    deleteDoc(doc(db, col, id)).catch((e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `${col}/${id}`,
        operation: 'delete'
      }));
    });
    toast({ title: "Item Removed" });
  };

  if (authLoading || !mounted) return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>;

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24 transition-colors">
      <div className="max-w-[1400px] mx-auto pt-12 px-6 space-y-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center shadow-xl"><ShieldCheck className="w-8 h-8 text-white" /></div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter">Command Center</h1>
          </div>
          <div className="flex gap-3">
             <Button variant="ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="rounded-full bg-secondary h-12 w-12">{theme === 'dark' ? <Sun /> : <Moon />}</Button>
             <Button variant="outline" onClick={() => router.push('/dashboard?preview=true')} className="rounded-full h-12 font-black uppercase text-[10px] tracking-widest px-8">Preview Hub</Button>
          </div>
        </header>

        <Tabs defaultValue="stats" className="space-y-12">
          <TabsList className="bg-secondary/50 p-1.5 rounded-full mb-8 shadow-inner inline-flex">
            <TabsTrigger value="stats" className="rounded-full uppercase text-[10px] font-black tracking-widest px-10 h-12 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Analytics</TabsTrigger>
            <TabsTrigger value="users" className="rounded-full uppercase text-[10px] font-black tracking-widest px-10 h-12 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">User Grid</TabsTrigger>
            <TabsTrigger value="content" className="rounded-full uppercase text-[10px] font-black tracking-widest px-10 h-12 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Architecture</TabsTrigger>
          </TabsList>

          <TabsContent value="stats" className="animate-in fade-in duration-500 outline-none">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard label="Live Tracks" value={courses?.length || 0} icon={<GraduationCap />} />
              <StatCard label="Active Students" value={allUsers?.length || 0} icon={<Users />} />
              <StatCard label="Durable Exams" value={exams?.length || 0} icon={<FileUp />} />
            </div>
          </TabsContent>

          <TabsContent value="users" className="animate-in fade-in duration-500 outline-none">
            <div className="flex gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search students by identifier..." value={userSearchQuery} onChange={(e) => setUserSearchQuery(e.target.value)} className="h-14 bg-secondary border-none rounded-2xl font-bold px-12" />
              </div>
            </div>
            <div className="grid gap-4">
              {filteredUsers.map((u: any) => (
                <Card key={u.id} className="p-6 flex items-center justify-between bg-card rounded-[2rem] border border-border/50 group hover:shadow-xl transition-all">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12 border-2 border-primary/10"><AvatarImage src={u.photoUrl} /><AvatarFallback className="bg-secondary text-primary font-black">{u.displayName?.[0]}</AvatarFallback></Avatar>
                    <div><h4 className="font-black italic uppercase text-lg leading-none">{u.displayName}</h4><p className="text-xs text-muted-foreground font-bold uppercase mt-1">{u.email}</p></div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black uppercase bg-primary/10 text-primary px-3 py-1 rounded-full">{u.role}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteItem('users', u.id)} className="bg-destructive/10 text-destructive h-10 w-10 rounded-xl hover:bg-destructive/20"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="content" className="animate-in fade-in duration-500 outline-none">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <AdminActionCard onClick={() => router.push('/admin/courses')} icon={<LayoutGrid />} title="Manage Tracks" description="Courses & Video Nodes" highlight />
              <AdminActionCard onClick={() => router.push('/admin/batches')} icon={<Users />} title="Batches" description="Sync groups" />
              <AdminActionCard onClick={() => router.push('/admin/resources')} icon={<BookMarked />} title="Library Vault" description="PDF PDF Nodes" />
              <AdminActionCard onClick={() => router.push('/admin/exam-generator')} icon={<FileUp />} title="Exam Forge" description="Durable tests" />
            </div>
          </TabsContent>
        </Tabs>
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
