
"use client";

import { useMemo, useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc, collection, addDoc, query, orderBy, limit } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Send, 
  Loader2, 
  User, 
  Paperclip, 
  MoreVertical,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function TeacherChatPage(props: { 
  params: Promise<{ teacherId: string }> 
}) {
  const router = useRouter();
  const { teacherId } = use(props.params);
  const db = useFirestore();
  const { user } = useUser();

  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const teacherRef = useMemo(() => {
    if (!db || !teacherId) return null;
    return doc(db, 'users', teacherId);
  }, [db, teacherId]);

  const { data: teacher, loading: teacherLoading } = useDoc(teacherRef);

  // Mock messages for UI demonstration as we don't have a specific chat collection in backend.json yet
  const mockMessages = [
    { id: '1', text: "Hello! I have a doubt regarding the Quantum Tunneling derivation we did today.", senderId: 'user', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: '2', text: "Sure, which specific step is causing confusion? Is it the boundary condition application?", senderId: teacherId, timestamp: new Date(Date.now() - 3500000).toISOString() },
    { id: '3', text: "Yes, exactly. The coefficient matching at x=0.", senderId: 'user', timestamp: new Date(Date.now() - 3400000).toISOString() },
  ];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !user || isSending) return;

    setIsSending(true);
    // In a production app, we would add to a 'messages' collection
    await new Promise(r => setTimeout(r, 500));
    setMessage('');
    setIsSending(false);
  };

  if (!mounted || teacherLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Establishing Secure Link</p>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-6">
        <h2 className="text-3xl font-black italic uppercase tracking-tighter">Faculty Connection Failed</h2>
        <Button onClick={() => router.back()} className="rounded-full bg-primary h-14 px-10 font-bold">Return to Hub</Button>
      </div>
    );
  }

  const teacherData = teacher as any;

  return (
    <div className="h-screen flex flex-col bg-background text-foreground font-body overflow-hidden">
      <header className="h-20 border-b border-border bg-card/80 backdrop-blur-xl px-6 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-5">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-11 w-11">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="w-12 h-12 border-2 border-primary/20">
                <AvatarImage src={teacherData.photoUrl} />
                <AvatarFallback className="bg-primary/10 text-primary font-black">{teacherData.displayName?.[0]}</AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-card rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-lg uppercase tracking-tight italic leading-none">{teacherData.displayName}</h2>
                <CheckCircle2 className="w-3.5 h-3.5 text-primary fill-primary/10" />
              </div>
              <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-1.5 flex items-center gap-2">
                <ShieldCheck className="w-3 h-3 text-primary" /> Verified Physics Faculty
              </p>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="rounded-full h-11 w-11 bg-secondary">
          <MoreVertical className="w-5 h-5" />
        </Button>
      </header>

      <ScrollArea className="flex-1 p-6">
        <div className="max-w-4xl mx-auto space-y-8 pb-10">
          <div className="py-12 text-center space-y-4">
            <Avatar className="w-20 h-20 mx-auto border-4 border-secondary shadow-xl">
              <AvatarImage src={teacherData.photoUrl} />
              <AvatarFallback>{teacherData.displayName?.[0]}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <h3 className="font-black text-xl italic uppercase">{teacherData.displayName}</h3>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">{teacherData.experience || 'Senior Faculty'}</p>
            </div>
            <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 max-w-xs mx-auto">
               <p className="text-[10px] font-bold text-primary uppercase leading-relaxed">
                 End-to-end encrypted academic resolution. Faculty usually responds within 2 hours.
               </p>
            </div>
          </div>

          <div className="space-y-6">
            {mockMessages.map((msg) => {
              const isMe = msg.senderId === 'user';
              return (
                <div key={msg.id} className={cn("flex flex-col", isMe ? "items-end" : "items-start")}>
                   <div className={cn(
                     "max-w-[80%] md:max-w-[60%] p-5 rounded-[2rem] text-sm font-medium shadow-sm",
                     isMe ? "bg-primary text-white rounded-tr-none" : "bg-card border border-border rounded-tl-none"
                   )}>
                     {msg.text}
                   </div>
                   <span className="text-[8px] font-black uppercase text-muted-foreground mt-2 px-2 tracking-widest">
                     {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </span>
                </div>
              );
            })}
          </div>
        </div>
      </ScrollArea>

      <div className="p-6 border-t border-border bg-card shrink-0">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex items-center gap-4">
          <Button type="button" variant="ghost" size="icon" className="rounded-2xl h-14 w-14 bg-secondary shrink-0">
            <Paperclip className="w-5 h-5 text-muted-foreground" />
          </Button>
          <div className="relative flex-1 group">
            <Input 
              placeholder="Query specialized concepts..."
              className="h-14 bg-secondary border-none rounded-[1.5rem] px-6 text-base font-bold focus-visible:ring-2 focus-visible:ring-primary/20 transition-all shadow-inner"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <Button 
            type="submit" 
            disabled={!message.trim() || isSending}
            className="rounded-[1.5rem] h-14 w-14 bg-primary text-white shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all shrink-0"
          >
            {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
