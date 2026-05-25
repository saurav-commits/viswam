'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection } from '@/firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  serverTimestamp, 
  updateDoc, 
  doc,
  deleteDoc
} from 'firebase/firestore';
import { 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  Clock, 
  User, 
  Trash2, 
  Loader2,
  MoreVertical,
  Flag,
  CircleDashed,
  BrainCircuit,
  UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface DoubtHubProps {
  targetId: string;
  targetTitle: string;
  className?: string;
}

export function DoubtHub({ targetId, targetTitle, className }: DoubtHubProps) {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [doubtText, setDoubtText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Fetch User Profile for Role Check
  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: profile } = useDoc(profileRef);
  const isTeacher = (profile as any)?.role === 'teacher' || (profile as any)?.role === 'admin' || (profile as any)?.role === 'superuser';

  // 2. Fetch Doubts for this Target
  const doubtsQuery = useMemo(() => {
    if (!db || !targetId) return null;
    return query(
      collection(db, 'doubts'),
      where('targetId', '==', targetId),
      orderBy('createdAt', 'desc')
    );
  }, [db, targetId]);

  const { data: doubts, loading } = useCollection(doubtsQuery);

  const handleSubmit = async () => {
    if (!doubtText.trim() || !user || !db) return;

    setIsSubmitting(true);
    const doubtData = {
      userId: user.uid,
      userName: user.displayName || 'Student',
      userPhoto: user.photoURL || '',
      text: doubtText.trim(),
      targetId,
      targetTitle,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'doubts'), doubtData);
      setDoubtText('');
      toast({ title: "Query Logged", description: "Your doubt has been transmitted to the faculty." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Transmission Failed", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (doubtId: string, currentStatus: string) => {
    if (!db || !isTeacher) return;
    const nextStatus = currentStatus === 'pending' ? 'answered' : 'pending';
    try {
      await updateDoc(doc(db, 'doubts', doubtId), { status: nextStatus });
      toast({ title: "Node Updated", description: `Doubt marked as ${nextStatus}.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  const handleDelete = async (doubtId: string) => {
    if (!db || !confirm('Permanently remove this query?')) return;
    try {
      await deleteDoc(doc(db, 'doubts', doubtId));
      toast({ title: "Query Purged" });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className={cn("space-y-8", className)}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-black italic uppercase tracking-tight">Direct Resolution</h2>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Ask faculty anything</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
           <Button 
            onClick={() => router.push('/dashboard/chat')}
            variant="outline" 
            className="rounded-full border-primary/20 text-primary font-black uppercase text-[9px] tracking-widest px-4 h-10 gap-2 hover:bg-primary/5"
           >
             <UserCheck className="w-3 h-3" /> CONSULT INSTRUCTOR
           </Button>
           <Badge variant="outline" className="rounded-full font-black text-[9px] px-3 h-10 uppercase tracking-tighter flex items-center">
            {doubts?.length || 0} Queries
           </Badge>
        </div>
      </div>

      {/* Input Hub */}
      <Card className="p-6 bg-card border-none rounded-[2rem] shadow-sm space-y-4">
        <Textarea 
          placeholder="Type your academic doubt here... Be specific with timestamps if needed."
          value={doubtText}
          onChange={(e) => setDoubtText(e.target.value)}
          className="bg-secondary/50 border-none rounded-[1.5rem] p-5 font-medium min-h-[100px] focus-visible:ring-primary/20"
        />
        <div className="flex items-center justify-between">
          <p className="text-[9px] text-muted-foreground font-medium italic">* Faculty typically responds within 2-4 hours.</p>
          <Button 
            onClick={handleSubmit} 
            disabled={!doubtText.trim() || isSubmitting}
            className="h-12 px-8 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-lg active:scale-95 transition-all"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
            COMMIT QUERY
          </Button>
        </div>
      </Card>

      {/* List Hub */}
      <div className="space-y-4">
        {loading ? (
          [1,2,3].map(i => <div key={i} className="h-24 bg-secondary rounded-[2rem] animate-pulse" />)
        ) : !doubts || doubts.length === 0 ? (
          <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4">
             <MessageSquare className="w-12 h-12" />
             <p className="text-lg font-black uppercase italic">No queries lodged yet.</p>
          </div>
        ) : (
          doubts.map((doubt: any) => (
            <Card key={doubt.id} className={cn(
              "p-6 border-none rounded-[2rem] shadow-sm group transition-all",
              doubt.status === 'answered' ? "bg-green-500/5 opacity-80" : "bg-card border border-border/50"
            )}>
              <div className="flex gap-5">
                <Avatar className="w-11 h-11 rounded-full border-2 border-background shadow-md">
                   <AvatarImage src={doubt.userPhoto} />
                   <AvatarFallback className="bg-primary/5 text-primary font-black"><User className="w-5 h-5" /></AvatarFallback>
                </Avatar>
                
                <div className="flex-1 space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                       <h4 className="font-black text-sm uppercase italic leading-none">{doubt.userName}</h4>
                       <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mt-1.5">
                         {formatDistanceToNow(new Date(doubt.createdAt), { addSuffix: true })}
                       </p>
                    </div>
                    <div className="flex items-center gap-2">
                       {doubt.status === 'answered' ? (
                         <Badge className="bg-green-500 text-white font-black uppercase text-[8px] tracking-tighter gap-1 rounded-full px-3 py-1">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Answered
                         </Badge>
                       ) : (
                         <Badge className="bg-amber-500/10 text-amber-600 font-black uppercase text-[8px] tracking-tighter gap-1 rounded-full px-3 py-1 border-none shadow-none">
                            <Clock className="w-2.5 h-2.5" /> Pending
                         </Badge>
                       )}
                       
                       {isTeacher && (
                         <Button 
                          onClick={() => handleToggleStatus(doubt.id, doubt.status)}
                          className={cn(
                            "h-8 px-3 rounded-lg font-black uppercase text-[8px] tracking-widest transition-all",
                            doubt.status === 'pending' ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
                          )}
                         >
                           {doubt.status === 'pending' ? 'MARK ANSWERED' : 'REOPEN'}
                         </Button>
                       )}
                    </div>
                  </div>

                  <p className="text-sm text-foreground font-medium leading-relaxed bg-secondary/30 p-4 rounded-[1.2rem]">
                    {doubt.text}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                     <div className="flex items-center gap-4 text-[9px] font-bold text-muted-foreground uppercase">
                        <button className="hover:text-primary transition-colors flex items-center gap-1"><Flag className="w-3 h-3" /> Report</button>
                     </div>
                     {(isTeacher || user?.uid === doubt.userId) && (
                       <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDelete(doubt.id)}
                        className="h-8 w-8 text-destructive hover:bg-destructive/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                       >
                         <Trash2 className="w-3.5 h-3.5" />
                       </Button>
                     )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}