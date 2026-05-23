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
  where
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
  UserPlus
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

  // Check if current user is superadmin
  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: currentUserProfile, loading: profileLoading } = useDoc(profileRef);

  const usersQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: allUsers, loading: usersLoading } = useCollection(db ? usersQuery : null);

  useEffect(() => {
    if (!authLoading && !profileLoading && currentUserProfile) {
      if ((currentUserProfile as any).role !== 'superadmin') {
        router.replace('/admin');
        toast({ variant: "destructive", title: "Access Denied", description: "Superadmin privileges required." });
      }
    }
  }, [currentUserProfile, profileLoading, authLoading, router, toast]);

  const filteredUsers = useMemo(() => {
    if (!allUsers) return [];
    return allUsers.filter((u: any) => {
      const matchSearch = (u.displayName || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (u.email || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [allUsers, searchQuery, roleFilter]);

  const handleUpdateRole = async (userId: string, newRole: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      toast({ title: "Role Updated", description: `User is now a ${newRole}.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  const handleToggleBan = async (userId: string, currentStatus: boolean) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'users', userId), { banned: !currentStatus });
      toast({ 
        title: !currentStatus ? "User Banned" : "User Restored", 
        description: !currentStatus ? "Access revoked immediately." : "Access granted." 
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  if (authLoading || profileLoading || usersLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter">Identity Core</h1>
            <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">RBAC Command Center</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative group w-full sm:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Scan identities..." 
              className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="h-12 w-full sm:w-40 bg-secondary border-none rounded-2xl font-bold">
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent className="bg-card rounded-2xl border-border">
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="student">Students</SelectItem>
              <SelectItem value="teacher">Teachers</SelectItem>
              <SelectItem value="admin">Admins</SelectItem>
              <SelectItem value="superadmin">Superadmins</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((u: any) => (
            <Card key={u.id} className={cn(
              "border-none rounded-[2.5rem] bg-card p-8 space-y-6 shadow-sm group hover:shadow-xl transition-all relative overflow-hidden",
              u.banned && "opacity-60 grayscale"
            )}>
              <div className="flex justify-between items-start">
                 <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center shadow-inner overflow-hidden">
                    {u.photoUrl ? (
                      <img src={u.photoUrl} className="w-full h-full object-cover" />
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
                     <Badge className="bg-destructive text-white text-[8px] font-black uppercase">Banned</Badge>
                   )}
                 </div>
              </div>

              <div>
                <h3 className="text-xl font-black uppercase italic leading-none truncate">{u.displayName || 'Anonymous'}</h3>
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
                    <DropdownMenuItem onClick={() => handleUpdateRole(u.id, 'superadmin')} className="text-red-500 font-bold">Superadmin</DropdownMenuItem>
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
             <p className="text-2xl font-black italic uppercase tracking-tighter">No Identities Found</p>
          </div>
        )}
      </main>
    </div>
  );
}
