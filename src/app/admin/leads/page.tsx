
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
  ExternalLink
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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

  const { data: leads, loading: leadsLoading } = useCollection(db ? leadsQuery : null);

  const handleMarkRead = async (leadId: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'leads', leadId), { status: 'read' });
      toast({ title: "Marked as read" });
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (leadId: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'leads', leadId));
      toast({ title: "Lead deleted" });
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
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
              <Users className="w-7 h-7 text-white" />
            </div>
            <div className="space-y-0.5">
              <h1 className="text-2xl font-black tracking-tight leading-none">Potential Buyers</h1>
              <p className="text-sm text-muted-foreground font-bold uppercase tracking-wider">Visitor Intent Tracking</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </Button>
        </header>

        <section className="space-y-6">
          {leadsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-secondary rounded-[2rem] animate-pulse" />
              ))}
            </div>
          ) : !leads || leads.length === 0 ? (
            <div className="py-32 text-center opacity-30 flex flex-col items-center gap-4">
               <Users className="w-16 h-16" />
               <p className="text-xl font-bold">No leads tracked yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {leads.map((lead: any) => (
                <Card 
                  key={lead.id} 
                  className={cn(
                    "border-none rounded-[2.5rem] p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all",
                    lead.status === 'unread' ? "bg-primary/5 ring-1 ring-primary/20" : "bg-card border border-border"
                  )}
                >
                  <div className="flex gap-6 items-start">
                    <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center shrink-0">
                      <Users className="w-7 h-7 text-primary" />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-black truncate">{lead.userName}</h3>
                        {lead.status === 'unread' && (
                          <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                        )}
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-muted-foreground uppercase tracking-tight">
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5" /> {lead.userEmail}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5" /> {lead.location}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Monitor className="w-3.5 h-3.5" /> {lead.platform}
                        </span>
                      </div>
                      <div className="pt-2">
                        <span className="text-[10px] bg-secondary px-3 py-1 rounded-full font-black text-foreground border border-border">
                          VIEWED: {lead.courseTitle}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto">
                    <div className="flex flex-col items-end mr-4 hidden md:flex">
                      <span className="text-[10px] font-black text-muted-foreground uppercase">{new Date(lead.timestamp).toLocaleDateString()}</span>
                      <span className="text-xs font-bold text-foreground">{new Date(lead.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    {lead.status === 'unread' ? (
                      <Button 
                        onClick={() => handleMarkRead(lead.id)}
                        className="h-12 w-12 rounded-2xl bg-primary text-white hover:bg-primary/90"
                        size="icon"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </Button>
                    ) : (
                      <Button 
                        disabled
                        className="h-12 w-12 rounded-2xl bg-green-500/10 text-green-500"
                        size="icon"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </Button>
                    )}
                    <Button 
                      onClick={() => handleDelete(lead.id)}
                      className="h-12 w-12 rounded-2xl bg-destructive/10 text-destructive hover:bg-destructive/20"
                      size="icon"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
