
"use client";

import { useMemo, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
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
  Monitor, 
  Mail, 
  CheckCircle2, 
  Trash2,
  Loader2,
  ExternalLink,
  ShoppingBag,
  AlertCircle
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function LeadCenterPage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/auth');
      return;
    }
    const hasAccess = user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
    setIsAuthorized(hasAccess);
    if (!hasAccess) router.replace('/dashboard');
  }, [user, authLoading, router]);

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
      toast({ title: "Marked as read" });
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (coll: string, id: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, coll, id));
      toast({ title: "Item deleted" });
    } catch (e) {
      console.error(e);
    }
  };

  if (authLoading || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <div className="max-w-4xl mx-auto pt-12 px-6 space-y-12">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg">
              <ShoppingBag className="w-7 h-7 text-white" />
            </div>
            <div className="space-y-0.5">
              <h1 className="text-2xl font-black tracking-tight leading-none italic uppercase">Opportunity Center</h1>
              <p className="text-sm text-muted-foreground font-bold uppercase tracking-wider">Potential Buyers & Recovery</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </Button>
        </header>

        <Tabs defaultValue="leads" className="space-y-8">
          <TabsList className="bg-secondary p-1 rounded-2xl grid grid-cols-2 max-w-sm">
            <TabsTrigger value="leads" className="rounded-xl font-bold uppercase text-[10px] tracking-widest">Potential Leads</TabsTrigger>
            <TabsTrigger value="abandonment" className="rounded-xl font-bold uppercase text-[10px] tracking-widest">Abandoned Cart</TabsTrigger>
          </TabsList>

          <TabsContent value="leads">
            <section className="space-y-6">
              {leadsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <div key={i} className="h-32 bg-secondary rounded-[2rem] animate-pulse" />)}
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

          <TabsContent value="abandonment">
            <section className="space-y-6">
              {abandonLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <div key={i} className="h-32 bg-secondary rounded-[2rem] animate-pulse" />)}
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
      "border-none rounded-[2.5rem] p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all",
      (isLead && data.status === 'unread') ? "bg-primary/5 ring-1 ring-primary/20" : "bg-card border border-border"
    )}>
      <div className="flex gap-6 items-start">
        <div className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0",
          isLead ? "bg-secondary" : "bg-red-500/10"
        )}>
          {isLead ? <Users className="w-7 h-7 text-primary" /> : <AlertCircle className="w-7 h-7 text-red-500" />}
        </div>
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-black truncate">{isLead ? data.userName : (data.userEmail?.split('@')[0] || 'Unknown')}</h3>
            {isLead && data.status === 'unread' && (
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            )}
            {!isLead && (
              <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-lg font-black uppercase">Abandoned</span>
            )}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-muted-foreground uppercase tracking-tight">
            <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {data.userEmail}</span>
            {isLead && <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> {data.location}</span>}
          </div>
          <div className="pt-2">
            <span className="text-[10px] bg-secondary px-3 py-1 rounded-full font-black text-foreground border border-border">
              {isLead ? 'VIEWED:' : 'ATTEMPTED:'} {data.courseTitle}
            </span>
            {!isLead && (
              <span className="text-[10px] ml-2 text-primary font-black uppercase">₹{data.amount.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full md:w-auto">
        <div className="flex flex-col items-end mr-4 hidden md:flex">
          <span className="text-[10px] font-black text-muted-foreground uppercase">{timestamp.toLocaleDateString()}</span>
          <span className="text-xs font-bold text-foreground">{timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        {isLead && data.status === 'unread' && (
          <Button onClick={onMarkRead} className="h-12 w-12 rounded-2xl bg-primary text-white hover:bg-primary/90" size="icon">
            <CheckCircle2 className="w-5 h-5" />
          </Button>
        )}
        <Button onClick={onDelete} className="h-12 w-12 rounded-2xl bg-destructive/10 text-destructive hover:bg-destructive/20" size="icon">
          <Trash2 className="w-5 h-5" />
        </Button>
      </div>
    </Card>
  );
}

function EmptyState({ icon, text }: any) {
  return (
    <div className="py-32 text-center opacity-30 flex flex-col items-center gap-4">
       {icon}
       <p className="text-xl font-bold">{text}</p>
    </div>
  );
}
