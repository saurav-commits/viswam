
"use client";

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirestore, useCollection } from '@/firebase';
import { 
  ArrowLeft, 
  Trash2, 
  Video, 
  GraduationCap, 
  BrainCircuit, 
  FileUp, 
  Search,
  Loader2,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { collection, query, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

function AssetControlContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  
  const defaultTab = searchParams.get('tab') || 'courses';
  const [activeTab, setActiveTab] = useState(defaultTab);

  // 1. Durable Cloud Listeners - These nodes persist across app versions
  const { data: courses, loading: coursesLoading } = useCollection(db ? query(collection(db, 'courses'), orderBy('createdAt', 'desc')) : null);
  const { data: sessions, loading: sessionsLoading } = useCollection(db ? query(collection(db, 'sessions'), orderBy('createdAt', 'desc')) : null);
  const { data: quizzes, loading: quizzesLoading } = useCollection(db ? query(collection(db, 'quizzes'), orderBy('createdAt', 'desc')) : null);
  const { data: exams, loading: examsLoading } = useCollection(db ? query(collection(db, 'exams'), orderBy('createdAt', 'desc')) : null);

  const handleDelete = async (coll: string, id: string, title: string) => {
    // Enhanced double-confirmation for durable nodes
    const confirmed = window.confirm(`DANGER: You are about to permanently PURGE "${title}" from the Durable Cloud Hub. This node will be removed for all students and cannot be recovered by app updates. Proceed?`);
    
    if (!db || !confirmed) return;
    
    try {
      await deleteDoc(doc(db, coll, id));
      toast({ title: "Node Purged", description: "Asset permanently removed from Firestore axis." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Purge Failed", description: e.message });
    }
  };

  const filterList = (list: any[], key: string) => {
    if (!list) return [];
    return list.filter(item => (item[key] || item.title || '').toLowerCase().includes(searchQuery.toLowerCase()));
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')} className="rounded-full bg-secondary h-12 w-12">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter">Master Asset Control</h1>
            <div className="flex items-center gap-2">
               <ShieldCheck className="w-3 h-3 text-primary" />
               <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Durable Persistence Axis Active</p>
            </div>
          </div>
        </div>
        <div className="relative group w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search cloud nodes..." 
            className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        <div className="bg-primary/5 border border-primary/10 rounded-[2rem] p-6 mb-8 flex items-start gap-4">
           <AlertTriangle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
           <p className="text-xs text-muted-foreground font-medium leading-relaxed uppercase tracking-tighter">
             Assets anchored here are part of the academy's **Durable Knowledge Hub**. They will remain active and visible to students across all future app updates unless manually purged using the controls below.
           </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-secondary p-1.5 rounded-[2rem] w-full lg:w-auto h-auto grid grid-cols-2 lg:flex">
             <TabsTrigger value="courses" className="rounded-2xl px-8 py-3 font-black text-[10px] uppercase tracking-widest gap-2">
               <GraduationCap className="w-3.5 h-3.5" /> Tracks
             </TabsTrigger>
             <TabsTrigger value="sessions" className="rounded-2xl px-8 py-3 font-black text-[10px] uppercase tracking-widest gap-2">
               <Video className="w-3.5 h-3.5" /> Sessions
             </TabsTrigger>
             <TabsTrigger value="quizzes" className="rounded-2xl px-8 py-3 font-black text-[10px] uppercase tracking-widest gap-2">
               <BrainCircuit className="w-3.5 h-3.5" /> Quizzes
             </TabsTrigger>
             <TabsTrigger value="exams" className="rounded-2xl px-8 py-3 font-black text-[10px] uppercase tracking-widest gap-2">
               <FileUp className="w-3.5 h-3.5" /> Exams
             </TabsTrigger>
          </TabsList>

          <TabsContent value="courses">
             <AssetGrid 
               items={filterList(courses || [], 'title')} 
               loading={coursesLoading} 
               onDelete={(id, title) => handleDelete('courses', id, title)}
               type="course"
             />
          </TabsContent>

          <TabsContent value="sessions">
             <AssetGrid 
               items={filterList(sessions || [], 'title')} 
               loading={sessionsLoading} 
               onDelete={(id, title) => handleDelete('sessions', id, title)}
               type="session"
             />
          </TabsContent>

          <TabsContent value="quizzes">
             <AssetGrid 
               items={filterList(quizzes || [], 'chapterName')} 
               loading={quizzesLoading} 
               onDelete={(id, title) => handleDelete('quizzes', id, title)}
               type="quiz"
             />
          </TabsContent>

          <TabsContent value="exams">
             <AssetGrid 
               items={filterList(exams || [], 'title')} 
               loading={examsLoading} 
               onDelete={(id, title) => handleDelete('exams', id, title)}
               type="exam"
             />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function AssetGrid({ items, loading, onDelete, type }: any) {
  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{[1,2,3].map(i => <div key={i} className="h-24 bg-secondary rounded-3xl animate-pulse" />)}</div>;
  if (items.length === 0) return <div className="py-20 text-center opacity-30 italic font-black uppercase text-[10px] tracking-[0.2em]">No durable cloud nodes discovered</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item: any) => (
        <Card key={item.id} className="p-6 bg-card border-none rounded-[2rem] flex items-center justify-between group hover:shadow-lg transition-all border border-border/50">
           <div className="flex items-center gap-4 min-w-0">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                 {type === 'course' ? <GraduationCap className="w-5 h-5" /> : type === 'session' ? <Video className="w-5 h-5" /> : type === 'quiz' ? <BrainCircuit className="w-5 h-5" /> : <FileUp className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                 <h4 className="font-black text-sm uppercase italic truncate">{item.title || item.chapterName || item.courseName}</h4>
                 <div className="flex items-center gap-2 mt-1">
                    <span className="text-[7px] font-black bg-secondary px-1.5 py-0.5 rounded uppercase tracking-widest text-muted-foreground">ID: {item.id.slice(0,6)}</span>
                    <span className="text-[7px] font-black text-primary uppercase tracking-widest">{item.targetCountry || 'Global'}</span>
                 </div>
              </div>
           </div>
           <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onDelete(item.id, item.title || item.chapterName)}
            className="h-10 w-10 bg-destructive/10 text-destructive rounded-xl hover:bg-destructive/20"
           >
             <Trash2 className="w-4 h-4" />
           </Button>
        </Card>
      ))}
    </div>
  );
}

export default function MasterAssetControlPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>}>
      <AssetControlContent />
    </Suspense>
  );
}
