
"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { 
  collection, 
  query, 
  orderBy, 
  doc, 
  updateDoc,
  where,
  setDoc,
  serverTimestamp,
  getDocs
} from 'firebase/firestore';
import { 
  ArrowLeft, 
  Users, 
  ShieldCheck, 
  ShieldAlert, 
  UserMinus, 
  UserCheck, 
  Search,
  Filter,
  MoreVertical,
  Loader2,
  Lock,
  Unlock,
  UserPlus,
  Mail,
  Plus,
  CheckCircle2,
  X
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose
} from "@/components/ui/dialog";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function UserManagementPage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [isAddTeacherOpen, setIsAddTeacherOpen] = useState(false);
  const [isSubmittingTeacher, setIsSubmittingTeacher] = useState(false);
  const [newTeacher, setNewTeacher] = useState({ email: '', username: '' });

  // 1. Durable User Profile Link
  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: currentUserProfile, loading: profileLoading } = useDoc(profileRef);

  // 2. Full Academy Directory listener
  const usersQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: allUsers, loading: usersLoading } = useCollection(db ? usersQuery : null);

  useEffect(() => {
    if (!authLoading && !profileLoading && currentUserProfile) {
      const role = (currentUserProfile as any).role;
      if (role !== 'superadmin' && role !== 'admin' && role !== 'teacher') {
        router.replace('/dashboard');
        toast({ variant: "destructive", title: "Access Denied", description: "Identity Hub restricted to personnel nodes." });
      }
    }
  }, [currentUserProfile, profileLoading, authLoading, router, toast]);

  const filteredUsers = useMemo(() => {
    if (!allUsers) return [];
    return allUsers.filter((u: any) => {
      const matchSearch = (u.displayName || u.username || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (u.email || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [allUsers, searchQuery, roleFilter]);

  const handleUpdateRole = async (userId: string, newRole: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'users', userId), { 
        role: newRole,
        teacherDashboardAccess: newRole === 'teacher' || newRole === 'admin' || newRole === 'superadmin'
      });
      toast({ title: "Role Updated", description: `User role transitioned to ${newRole} node.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  const handleAddTeacher = async () => {
    if (!db || !newTeacher.email || !newTeacher.username) return;
    
    setIsSubmittingTeacher(true);
    try {
      // Check for existing identity
      const q = query(collection(db, 'users'), where('email', '==', newTeacher.email.toLowerCase()));
      const snap = await getDocs(q);
      
      if (!snap.empty) {
        const userId = snap.docs[0].id;
        await updateDoc(doc(db, 'users', userId), {
          role: 'teacher',
          teacherDashboardAccess: true
        });
      } else {
        // Pre-authorize future node
        const tempId = `auth_${Date.now()}`;
        await setDoc(doc(db, 'users', tempId), {
          email: newTeacher.email.toLowerCase(),
          username: newTeacher.username.toLowerCase(),
          role: 'teacher',
          approved: true,
          banned: false,
          teacherDashboardAccess: true,
          createdAt: serverTimestamp(),
          isPreAuthorized: true
        });
      }

      toast({ title: "Faculty Authorized", description: `${newTeacher.username} can now sign in and access teacher nodes.` });
      setIsAddTeacherOpen(false);
      setNewTeacher({ email: '', username: '' });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Sync Failed", description: e.message });
    } finally {
      setIsSubmittingTeacher(false);
    }
  };

  const handleToggleBan = async (userId: string, currentStatus: boolean) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'users', userId), { banned: !currentStatus });
      toast({ 
        title: !currentStatus ? "Identity Sanctioned" : "Identity Restored", 
        description: !currentStatus ? "Revoked node access." : "Restored node access." 
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  if (authLoading || profileLoading || usersLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Scanning Identity Directory</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <button onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12 flex items-center justify-center hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Identity Hub</h1>
            <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Authorized RBAC Management</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative group w-full sm:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Scan identity nodes..." 
              className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={() => setIsAddTeacherOpen(true)} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            <UserPlus className="w-4 h-4 mr-2" /> ADD TEACHER
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        <div className="mb-8 flex gap-2 overflow-x-auto no-scrollbar pb-2">
           <Badge 
            onClick={() => setRoleFilter('all')} 
            className={cn("cursor-pointer px-6 py-2 rounded-full font-black uppercase text-[9px] tracking-widest border-none transition-all", roleFilter === 'all' ? "bg-primary text-white" : "bg-secondary text-muted-foreground")}
           >
             All Nodes
           </Badge>
           <Badge 
            onClick={() => setRoleFilter('student')} 
            className={cn("cursor-pointer px-6 py-2 rounded-full font-black uppercase text-[9px] tracking-widest border-none transition-all", roleFilter === 'student' ? "bg-primary text-white" : "bg-secondary text-muted-foreground")}
           >
             Students
           </Badge>
           <Badge 
            onClick={() => setRoleFilter('teacher')} 
            className={cn("cursor-pointer px-6 py-2 rounded-full font-black uppercase text-[9px] tracking-widest border-none transition-all", roleFilter === 'teacher' ? "bg-primary text-white" : "bg-secondary text-muted-foreground")}
           >
             Faculty
           </Badge>
           <Badge 
            onClick={() => setRoleFilter('admin')} 
            className={cn("cursor-pointer px-6 py-2 rounded-full font-black uppercase text-[9px] tracking-widest border-none transition-all", roleFilter === 'admin' ? "bg-primary text-white" : "bg-secondary text-muted-foreground")}
           >
             Admins
           </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((u: any) => (
            <Card key={u.id} className={cn(
              "border-none rounded-[2.5rem] bg-card p-8 space-y-6 shadow-sm group hover:shadow-xl transition-all relative overflow-hidden border border-border/50",
              u.banned && "opacity-60 grayscale bg-muted/20"
            )}>
              <div className="flex justify-between items-start">
                 <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center shadow-inner overflow-hidden">
                    {u.photoUrl ? (
                      <img src={u.photoUrl} className="w-full h-full object-cover" alt="Profile" />
                    ) : (
                      <Users className="w-7 h-7 text-muted-foreground" />
                    )}
                 </div>
                 <div className="flex flex-col items-end gap-2">
                   <Badge className={cn(
                     "font-black px-3 py-1 rounded-full uppercase text-[9px] border-none shadow-sm",
                     u.role === 'superadmin' ? "bg-red-500 text-white" :
                     u.role === 'admin' ? "bg-amber-500 text-white" :
                     u.role === 'teacher' ? "bg-primary text-white" : "bg-slate-200 text-slate-600"
                   )}>
                     {u.role}
                   </Badge>
                   {u.banned && (
                     <Badge className="bg-destructive text-white text-[8px] font-black uppercase">Sanctioned</Badge>
                   )}
                 </div>
              </div>

              <div className="min-w-0">
                <h3 className="text-xl font-black uppercase italic leading-none truncate">{u.displayName || u.username || 'Uninitialized Node'}</h3>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1.5 truncate">{u.email}</p>
              </div>

              <div className="flex gap-2 pt-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="flex-1 h-11 rounded-xl bg-secondary text-foreground hover:bg-muted font-black text-[10px] uppercase tracking-widest">
                      ASSIGN ROLE
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-card border-border rounded-xl">
                    <DropdownMenuItem onClick={() => handleUpdateRole(u.id, 'student')}>Student Node</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleUpdateRole(u.id, 'teacher')}>Faculty Node</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleUpdateRole(u.id, 'admin')}>Admin Node</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => handleToggleBan(u.id, u.banned)}
                  className={cn(
                    "h-11 w-11 rounded-xl transition-all",
                    u.banned ? "bg-green-500/10 text-green-600 hover:bg-green-500/20" : "bg-destructive/10 text-destructive hover:bg-destructive/20"
                  )}
                >
                  {u.banned ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {filteredUsers.length === 0 && (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-4">
             <ShieldAlert className="w-20 h-20" />
             <p className="text-2xl font-black italic uppercase tracking-tighter">No Identities Detected</p>
          </div>
        )}
      </main>

      <Dialog open={isAddTeacherOpen} onOpenChange={setIsAddTeacherOpen}>
        <DialogContent className="max-w-md rounded-[3rem] p-10 outline-none gap-8 shadow-2xl border-none">
          <div className="flex justify-between items-start">
             <div className="space-y-1">
                <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Forge Faculty Node</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Authorize new instructor identity</DialogDescription>
             </div>
             <DialogClose className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                <X className="w-4 h-4" />
             </DialogClose>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Instructor Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder="faculty@viswam.edu"
                  className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12"
                  value={newTeacher.email}
                  onChange={(e) => setNewTeacher({...newTeacher, email: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Faculty Alias (Username)</label>
              <Input 
                placeholder="e.g. physics_expert"
                className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                value={newTeacher.username}
                onChange={(e) => setNewTeacher({...newTeacher, username: e.target.value})}
              />
            </div>

            <Button 
              onClick={handleAddTeacher}
              disabled={isSubmittingTeacher || !newTeacher.email || !newTeacher.username}
              className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
            >
              {isSubmittingTeacher ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <CheckCircle2 className="w-5 h-5 mr-2" />}
              {isSubmittingTeacher ? "ANCHORING..." : "COMMIT FACULTY NODE"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
