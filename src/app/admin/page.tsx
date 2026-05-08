
"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { 
  Users, 
  Activity, 
  Globe, 
  Video, 
  Upload, 
  Settings, 
  Bell, 
  FileBox, 
  FileText,
  ChevronRight,
  ShieldCheck,
  Loader2,
  Plus,
  Trash2,
  Youtube,
  FileVideo,
  Eye
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { collection, addDoc, deleteDoc, doc, serverTimestamp, query, orderBy, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';

const ADMIN_PHONE = "+918638366294";
const ADMIN_EMAILS = ["admin@viswamphysics.com", "iawebcommunity@gmail.com", "emr09147@gmail.com"];

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [newSession, setNewSession] = useState({ title: '', url: '', type: 'youtube' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Memoize query to prevent re-subscriptions and ensure "instant" data availability
  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(50));
  }, [db]);

  const { data: sessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace('/auth');
      return;
    }

    const hasAccess = user.phoneNumber === ADMIN_PHONE || (user.email && ADMIN_EMAILS.includes(user.email));

    if (hasAccess) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
      router.replace('/dashboard');
    }
  }, [user, authLoading, router]);

  const handleAddSession = () => {
    if (!db || !newSession.title || !newSession.url) {
      toast({ variant: "destructive", title: "Error", description: "Please fill in all fields." });
      return;
    }

    setIsSubmitting(true);
    
    // Using ISO string for startTime ensures perfect client-side ordering in the optimistic cache update
    const sessionData = {
      title: newSession.title,
      videoUrl: newSession.url,
      status: 'recorded',
      tutor: user?.displayName || 'Admin',
      startTime: new Date().toISOString(), 
      duration: 60,
      thumbnailUrl: newSession.type === 'youtube' 
        ? `https://img.youtube.com/vi/${extractYoutubeId(newSession.url)}/0.jpg` 
        : 'https://picsum.photos/seed/physics/400/250'
    };

    // Non-blocking write for instant UI feedback
    addDoc(collection(db, 'sessions'), sessionData)
      .catch(async (err) => {
        const permissionError = new FirestorePermissionError({
          path: 'sessions',
          operation: 'create',
          requestResourceData: sessionData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
    
    toast({ title: "Success", description: "Session added successfully." });
    setIsUploadOpen(false);
    setNewSession({ title: '', url: '', type: 'youtube' });
    setIsSubmitting(false);
  };

  const handleDeleteSession = (sessionId: string) => {
    if (!db) return;
    
    const docRef = doc(db, 'sessions', sessionId);
    deleteDoc(docRef)
      .catch(async (err) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      });
    
    toast({ title: "Deleted", description: "Session removed successfully." });
  };

  const extractYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  if (authLoading || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!isAuthorized) return null;

  return (
    <div className="min-h-screen bg-[#0A0E17] text-white relative font-body">
      <div className="relative z-10 max-w-3xl mx-auto p-6 md:p-12 space-y-12 pb-24">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30">
              <ShieldCheck className="w-7 h-7 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-3xl font-headline font-bold tracking-tight">Supervisor Dashboard</h1>
              <p className="text-cyan-400/60 text-sm font-medium">Administrative controls.</p>
            </div>
          </div>
          <Button asChild variant="outline" className="rounded-xl border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/10 h-11 px-6 font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-cyan-500/5">
            <Link href="/dashboard" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Preview Student View
            </Link>
          </Button>
        </header>

        {/* Web & App Statistics */}
        <section className="space-y-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Web & App Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-white/5 border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors cursor-default border-none">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-sm">Userbase</span>
              </div>
              <p className="text-xs text-muted-foreground font-mono">1,248 active students</p>
            </Card>
            
            <div className="space-y-4">
              <Card className="bg-white/5 border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors border-none">
                <div className="flex items-center gap-3 mb-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span className="font-bold text-sm">Activity Status</span>
                </div>
                <p className="text-xs text-muted-foreground font-mono">All systems operational</p>
              </Card>

              <Card className="bg-white/5 border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors border-none">
                <div className="flex items-center gap-3 mb-2">
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <span className="font-bold text-sm">Domain Status</span>
                </div>
                <p className="text-xs text-muted-foreground font-mono">SSL Certificates Valid</p>
              </Card>
            </div>
          </div>
        </section>

        {/* Sessions Actions */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Sessions Management</h2>
          <div className="space-y-2">
            
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
              <DialogTrigger asChild>
                <button className="w-full group flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all text-left">
                  <div className="flex items-center gap-4">
                    <Upload className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                    <span className="font-semibold">Upload recorded sessions</span>
                  </div>
                  <Plus className="w-4 h-4 text-muted-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent className="bg-[#0A0E17] border-white/10 text-white rounded-3xl">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-headline font-bold">Add New Session</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6 py-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Session Title</Label>
                    <Input 
                      placeholder="e.g. Thermodynamics Masterclass" 
                      className="bg-white/5 border-white/10 rounded-xl"
                      value={newSession.title}
                      onChange={(e) => setNewSession({...newSession, title: e.target.value})}
                    />
                  </div>

                  <Tabs defaultValue="youtube" onValueChange={(v) => setNewSession({...newSession, type: v})}>
                    <TabsList className="bg-white/5 border-white/10 w-full rounded-xl h-12">
                      <TabsTrigger value="youtube" className="flex-1 gap-2 rounded-lg data-[state=active]:bg-primary">
                        <Youtube className="w-4 h-4" /> YouTube
                      </TabsTrigger>
                      <TabsTrigger value="file" className="flex-1 gap-2 rounded-lg data-[state=active]:bg-primary">
                        <FileVideo className="w-4 h-4" /> Local File
                      </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="youtube" className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">YouTube Link</Label>
                        <Input 
                          placeholder="https://youtube.com/watch?v=..." 
                          className="bg-white/5 border-white/10 rounded-xl"
                          value={newSession.url}
                          onChange={(e) => setNewSession({...newSession, url: e.target.value})}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="file" className="space-y-4 pt-4 text-center">
                      <div className="border-2 border-dashed border-white/10 rounded-3xl p-8 space-y-4">
                        <div className="w-12 h-12 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto">
                          <Upload className="w-6 h-6 text-cyan-400" />
                        </div>
                        <p className="text-sm text-muted-foreground">Click to browse or drag and drop video files</p>
                        <Input type="file" className="hidden" id="file-upload" accept="video/*" />
                        <Button variant="outline" className="rounded-xl border-white/10" onClick={() => document.getElementById('file-upload')?.click()}>
                          Choose File
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>

                <DialogFooter>
                  <Button className="w-full bg-primary h-12 rounded-xl font-bold" onClick={handleAddSession} disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                    Save Session
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Existing Sessions List */}
            <div className="pt-6 space-y-4">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Active Sessions ({sessions?.length || 0})</h3>
              {sessionsLoading ? (
                <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-cyan-400" /></div>
              ) : (
                <div className="space-y-2">
                  {sessions?.map((session: any) => (
                    <div key={session.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-white/10 overflow-hidden shrink-0">
                          {session.thumbnailUrl && <img src={session.thumbnailUrl} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm truncate">{session.title}</h4>
                          <p className="text-[10px] text-muted-foreground truncate">{session.videoUrl}</p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-muted-foreground hover:text-destructive transition-colors rounded-xl"
                        onClick={() => handleDeleteSession(session.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {sessions?.length === 0 && <p className="text-center text-xs text-muted-foreground py-8 italic">No sessions uploaded yet.</p>}
                </div>
              )}
            </div>

            <button className="w-full group flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all text-left">
              <div className="flex items-center gap-4">
                <Video className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span className="font-semibold">Schedule live sessions</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
            <button className="w-full group flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all text-left">
              <div className="flex items-center gap-4">
                <Settings className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span className="font-semibold">Manage all sessions</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </section>

        {/* Other Actions */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Other Actions</h2>
          <div className="space-y-2">
            {[
              { label: 'Custom notifications', icon: Bell },
              { label: 'Manage files', icon: FileBox },
              { label: 'Manage tests', icon: FileText },
            ].map((action, i) => (
              <button key={i} className="w-full group flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all text-left">
                <div className="flex items-center gap-4">
                  <action.icon className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold">{action.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </button>
            ))}
          </div>
        </section>

        {/* Notifications Section */}
        <section className="space-y-6 pt-12 border-t border-white/10 relative">
          <div className="absolute -top-3 left-0 flex items-center gap-2 bg-[#0A0E17] pr-4">
             <h2 className="text-xl font-headline font-bold">Recent Alerts</h2>
             <div className="bg-cyan-400 px-1.5 py-0.5 rounded text-[8px] font-black text-[#0A0E17] uppercase">System</div>
          </div>
          
          <div className="space-y-8 mt-8">
            {[
              { title: 'Server Load', body: 'Traffic spike detected in Mumbai region.', time: '2 hours ago' },
              { title: 'New Registration', body: 'New student enrolled from Delhi branch.', time: '5 hours ago' },
              { title: 'Maintenance', body: 'Database backup completed successfully.', time: '12 hours ago' },
            ].map((notif, idx) => (
              <div key={idx} className="space-y-2 group">
                <h4 className="text-cyan-400 font-bold text-sm tracking-tight">{notif.title}</h4>
                <p className="text-muted-foreground text-sm">{notif.body}</p>
                <p className="text-[10px] text-muted-foreground pt-1">{notif.time}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
