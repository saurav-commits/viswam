
"use client";

import { useMemo, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { 
  collection, 
  query, 
  orderBy, 
  doc, 
  updateDoc,
  deleteDoc,
  where
} from 'firebase/firestore';
import { 
  ArrowLeft, 
  Users, 
  Clock, 
  Globe, 
  Mail, 
  CheckCircle2, 
  Trash2,
  Loader2,
  ShoppingBag,
  AlertCircle,
  Eye,
  CreditCard
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function LeadCenterPage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [mounted, setMounted] = useState(false);

  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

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
      if (role !== 'superadmin' && role !== 'admin' && role !== 'teacher') {
        router.replace('/dashboard');
      }
    }
  }, [user, authLoading, profileLoading, profile, router, mounted]);

  const leadsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'leads'), orderBy('timestamp', 'desc'));
  }, [db]);

  const abandonmentQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'purchases'), where('status', '==', 'pending'), orderBy('timestamp', 'desc'));
  }, [db]);

  const { data: leads, loading: leadsLoading } = useCollection(db ? leadsQuery : null);
  const { data: abandonedPurchases, loading: abandonLoading } = useCollection(db ? abandonmentQuery : null);

  const handleMarkRead = async (leadId: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'leads', leadId), { status: 'read' });
      toast({ title: "Lead Logged", description: "Opportunity marked as reviewed." });
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (coll: string, id: string) => {
    if (!db || !confirm('Permanently purge this record?')) return;
    try {
      await deleteDoc(doc(db, coll, id));
      toast({ title: "Record Purged" });
    } catch (e) {
      console.error(e);
    }
  };

  if (authLoading || profileLoading || !mounted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <div className="max-w-5xl mx-auto pt-12 px-6 space-y-12">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="space-y-1">
              <h1 className="text-3xl font-black tracking-tight leading-none italic uppercase">Window-Buyer Hub</h1>
              <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Opportunity Center v1.0</p>
            </div>
          </div>
        </header>

        <Tabs defaultValue="leads" className="space-y-10">
          <TabsList className="bg-secondary/50 p-1.5 rounded-[2rem] grid grid-cols-2 max-w-md h-auto">
            <TabsTrigger value="leads" className="rounded-2xl py-3 font-black uppercase text-[10px] tracking-widest gap-2">
              <Eye className="w-4 h-4" /> Potential Leads
            </TabsTrigger>
            <TabsTrigger value="abandonment" className="rounded-2xl py-3 font-black uppercase text-[10px] tracking-widest gap-2">
              <ShoppingBag className="w-4 h-4" /> Abandoned Cart
            </TabsTrigger>
          </TabsList>

          <TabsContent value="leads" className="mt-0">
            <section className="space-y-4">
              {leadsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <div key={i} className="h-32 bg-secondary rounded-[2.5rem] animate-pulse" />)}
                </div>
              ) : !leads || leads.length === 0 ? (
                <EmptyState icon={<Users className="w-16 h-16" />} text="No high-intent leads tracked yet." />
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {leads.map((lead: any) => (
                    <LeadCard 
                      key={lead.id} 
                      data={lead} 
                      type="lead" 
                      onMarkRead={() => handleMarkRead(lead.id)} 
                      onDelete={() => handleDelete('leads', lead.id)} 
                    />
                  ))}
                </div>
              )}
            </section>
          </TabsContent>

          <TabsContent value="abandonment" className="mt-0">
            <section className="space-y-4">
              {abandonLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <div key={i} className="h-32 bg-secondary rounded-[2.5rem] animate-pulse" />)}
                </div>
              ) : !abandonedPurchases || abandonedPurchases.length === 0 ? (
                <EmptyState icon={<AlertCircle className="w-16 h-16" />} text="Great job! No abandoned checkouts found." />
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {abandonedPurchases.map((item: any) => (
                    <LeadCard 
                      key={item.id} 
                      data={item} 
                      type="abandon" 
                      onDelete={() => handleDelete('purchases', item.id)} 
                    />
                  ))}
                </div>
              )}
            </section>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function LeadCard({ data, type, onMarkRead, onDelete }: any) {
  const isLead = type === 'lead';
  const timestamp = new Date(data.timestamp);

  return (
    <Card className={cn(
      "border-none rounded-[2.5rem] p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all group hover:shadow-xl",
      (isLead && data.status === 'unread') ? "bg-primary/5 ring-1 ring-primary/20" : "bg-card border border-border"
    )}>
      <div className="flex gap-6 items-start">
        <div className={cn(
          "w-16 h-16 rounded-3xl flex items-center justify-center shrink-0 shadow-inner",
          isLead ? "bg-primary/10 text-primary" : "bg-red-500/10 text-red-500"
        )}>
          {isLead ? <Users className="w-8 h-8" /> : <CreditCard className="w-8 h-8" />}
        </div>
        <div className="space-y-2 min-w-0">
          <div className="flex items-center gap-3">
            <h3 className="text-2xl font-black italic uppercase tracking-tighter truncate">{isLead ? data.userName : (data.userEmail?.split('@')[0] || 'Unknown')}</h3>
            {isLead && data.status === 'unread' && (
              <span className="bg-primary text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-full animate-pulse">New Lead</span>
            )}
            {!isLead && (
              <span className="text-[9px] bg-red-500 text-white px-3 py-1 rounded-full font-black uppercase tracking-tighter">Dropout</span>
            )}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
            <span className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {data.userEmail}</span>
            {isLead && <span className="flex items-center gap-2"><Globe className="w-3.5 h-3.5" /> {data.location}</span>}
          </div>
          <div className="pt-2">
            <span className="text-[10px] bg-secondary/80 px-4 py-1.5 rounded-full font-black text-foreground border border-border/50 uppercase tracking-tighter italic">
              {isLead ? 'Exploring:' : 'Attempted:'} {data.courseTitle}
            </span>
            {!isLead && (
              <span className="text-lg ml-4 text-primary font-black italic tracking-tighter">₹{data.amount.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto">
        <div className="flex flex-col items-end mr-6 hidden md:flex">
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{timestamp.toLocaleDateString()}</span>
          <span className="text-sm font-black text-foreground italic">{timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div className="flex gap-2">
           {isLead && data.status === 'unread' && (
            <Button onClick={onMarkRead} className="h-14 w-14 rounded-2xl bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20" size="icon">
              <CheckCircle2 className="w-6 h-6" />
            </Button>
          )}
          <Button onClick={onDelete} className="h-14 w-14 rounded-2xl bg-destructive/10 text-destructive hover:bg-destructive/20" size="icon">
            <Trash2 className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function EmptyState({ icon, text }: any) {
  return (
    <div className="py-40 text-center opacity-30 flex flex-col items-center gap-6">
       <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center">
          {icon}
       </div>
       <p className="text-2xl font-black italic uppercase tracking-tighter">{text}</p>
    </div>
  );
}
