
"use client";

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { 
  ArrowLeft, 
  Megaphone, 
  Send, 
  Users, 
  User, 
  Clock, 
  Check, 
  Loader2,
  AlertTriangle,
  Info,
  CheckCircle2,
  Trash2,
  BellRing,
  Inbox,
  Trash
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { collection, addDoc, serverTimestamp, query, orderBy, limit, deleteDoc, doc, writeBatch, getDocs } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function AdminNotificationHub() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [targetType, setTargetType] = useState<'all' | 'role' | 'individual'>('all');
  
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'info' as 'info' | 'success' | 'warning' | 'announcement',
    targetRole: 'student',
    targetUserId: ''
  });

  const recentNotifsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'notifications'), orderBy('timestamp', 'desc'), limit(15));
  }, [db]);

  const { data: recentNotifs, loading: loadingNotifs } = useCollection(recentNotifsQuery);

  const handleSend = async () => {
    if (!formData.title || !formData.message || !db) {
      toast({ variant: "destructive", title: "Missing Intel", description: "Title and message are mandatory for anchoring." });
      return;
    }

    setIsSubmitting(true);
    try {
      const notificationData = {
        title: formData.title,
        message: formData.message,
        type: formData.type,
        status: 'unread',
        timestamp: new Date().toISOString(),
        senderId: user?.uid,
        // Target Logic
        userId: targetType === 'all' ? 'all' : (targetType === 'individual' ? formData.targetUserId : `role_${formData.targetRole}`),
      };

      await addDoc(collection(db, 'notifications'), notificationData);
      
      toast({ title: "Broadcast Anchored", description: "Notification has been successfully transmitted." });
      setFormData({ ...formData, title: '', message: '' });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Broadcast Failed", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Purge this notification record?')) return;
    await deleteDoc(doc(db, 'notifications', id));
    toast({ title: "Record Purged" });
  };

  const handleClearAll = async () => {
    if (!db || !recentNotifs || recentNotifs.length === 0) return;
    if (!confirm('Permanently purge all recent transmission records from this hub?')) return;

    setIsClearing(true);
    try {
      const batch = writeBatch(db);
      recentNotifs.forEach(notif => {
        batch.delete(doc(db, 'notifications', notif.id));
      });
      await batch.commit();
      toast({ title: "Hub Synchronized", description: "Transmission log has been wiped." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Sync Failed", description: e.message });
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Notification Hub</h1>
            <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Communication Command Center</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Forge Area */}
        <div className="lg:col-span-7 space-y-8">
          <Card className="border-none rounded-[3rem] bg-card p-10 space-y-8 shadow-sm">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <Megaphone className="w-6 h-6 text-primary" />
               </div>
               <div>
                  <h2 className="text-xl font-black uppercase italic tracking-tight">Forge Alert</h2>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Transmit binary intelligence to network</p>
               </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Alert Category</Label>
                    <Select value={formData.type} onValueChange={(v: any) => setFormData({...formData, type: v})}>
                       <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                          <SelectValue />
                       </SelectTrigger>
                       <SelectContent className="bg-card rounded-2xl border-border">
                          <SelectItem value="info" className="font-bold">Information</SelectItem>
                          <SelectItem value="success" className="font-bold">Success Alert</SelectItem>
                          <SelectItem value="warning" className="font-bold">Warning/Urgent</SelectItem>
                          <SelectItem value="announcement" className="font-bold">Announcement</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>

                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Network Target</Label>
                    <Select value={targetType} onValueChange={(v: any) => setTargetType(v)}>
                       <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                          <SelectValue />
                       </SelectTrigger>
                       <SelectContent className="bg-card rounded-2xl border-border">
                          <SelectItem value="all" className="font-bold">All Users (Broadcast)</SelectItem>
                          <SelectItem value="role" className="font-bold">Specific Role</SelectItem>
                          <SelectItem value="individual" className="font-bold">Individual Node ID</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
              </div>

              {targetType === 'role' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Identity Role</Label>
                  <Select value={formData.targetRole} onValueChange={(v) => setFormData({...formData, targetRole: v})}>
                    <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card rounded-2xl border-border">
                      <SelectItem value="student" className="font-bold">Students Only</SelectItem>
                      <SelectItem value="teacher" className="font-bold">Teachers Only</SelectItem>
                      <SelectItem value="admin" className="font-bold">Admins Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {targetType === 'individual' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target UID</Label>
                  <Input 
                    placeholder="Enter user unique identifier..."
                    className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                    value={formData.targetUserId}
                    onChange={(e) => setFormData({...formData, targetUserId: e.target.value})}
                  />
                </div>
              )}

              <div className="space-y-4 pt-4 border-t border-border">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Headline</Label>
                  <Input 
                    placeholder="e.g. Schedule Update: Physics NEET"
                    className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Intel Message</Label>
                  <Textarea 
                    placeholder="Provide clear instructions or updates..."
                    className="min-h-[140px] bg-secondary border-none rounded-[1.8rem] p-6 font-medium"
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                  />
                </div>
              </div>

              <Button 
                onClick={handleSend} 
                disabled={isSubmitting || !formData.title}
                className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 rounded-full transition-all hover:scale-[1.02] active:scale-95"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Send className="w-5 h-5 mr-2" />}
                TRANSMIT BROADCAST
              </Button>
            </div>
          </Card>
        </div>

        {/* History Area */}
        <div className="lg:col-span-5 space-y-6">
           <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-primary" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Recent Transmissions</h3>
              </div>
              {recentNotifs && recentNotifs.length > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleClearAll}
                  disabled={isClearing}
                  className="h-8 px-4 rounded-full text-[9px] font-black uppercase tracking-widest text-destructive hover:bg-destructive/10"
                >
                  {isClearing ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Trash className="w-3 h-3 mr-1" />}
                  Clear Log
                </Button>
              )}
           </div>

           <div className="space-y-3">
              {loadingNotifs ? (
                [1,2,3].map(i => <div key={i} className="h-24 bg-secondary rounded-3xl animate-pulse" />)
              ) : !recentNotifs || recentNotifs.length === 0 ? (
                <div className="py-32 text-center space-y-6 opacity-20 bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border">
                  <Inbox className="w-16 h-16 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-xl font-black uppercase italic tracking-tighter">Log Clear</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest">No recent communications anchored.</p>
                  </div>
                </div>
              ) : (
                recentNotifs?.map((notif: any) => (
                  <Card key={notif.id} className="p-6 bg-card border-none rounded-[2rem] shadow-sm group hover:shadow-md transition-all relative overflow-hidden">
                    <div className="flex items-start justify-between gap-4">
                       <div className="flex gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                            notif.type === 'success' ? "bg-green-500/10 text-green-600" :
                            notif.type === 'warning' ? "bg-amber-500/10 text-amber-600" :
                            notif.type === 'announcement' ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                          )}>
                             {notif.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> :
                              notif.type === 'warning' ? <AlertTriangle className="w-5 h-5" /> :
                              notif.type === 'announcement' ? <Megaphone className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                          </div>
                          <div className="min-w-0">
                             <h4 className="font-black text-sm uppercase truncate italic">{notif.title}</h4>
                             <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">Target: {notif.userId}</p>
                          </div>
                       </div>
                       <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDelete(notif.id)}
                        className="h-9 w-9 bg-destructive/5 text-destructive rounded-lg hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Purge Record"
                       >
                          <Trash2 className="w-4 h-4" />
                       </Button>
                    </div>
                  </Card>
                ))
              )}
           </div>

           <Card className="bg-primary/5 border border-primary/10 rounded-[2.5rem] p-8">
              <div className="flex items-center gap-3 text-primary mb-4">
                 <BellRing className="w-5 h-5 animate-bounce" />
                 <span className="text-[10px] font-black uppercase tracking-[0.2em]">System Status</span>
              </div>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                All transmissions are recorded for audit integrity. Global broadcasts are synchronized across the student dashboard via the durable real-time listener protocol.
              </p>
           </Card>
        </div>
      </main>
    </div>
  );
}
