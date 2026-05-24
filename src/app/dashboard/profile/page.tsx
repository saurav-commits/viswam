
"use client";

import { useUser, useFirestore, useDoc, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  UserCircle, 
  Archive, 
  Settings, 
  HelpCircle, 
  LogOut,
  ChevronRight,
  Camera,
  Mail,
  User as UserIcon,
  Phone,
  LayoutGrid,
  Heart,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ProfileSplashScreen } from '@/components/ProfileSplashScreen';

export default function ProfilePage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/auth');
    }
  };

  if (!mounted || authLoading || profileLoading) {
    return <ProfileSplashScreen />;
  }

  const userData = profile as any;
  const displayName = userData?.displayName || user?.displayName || 'Student';
  const photoUrl = userData?.photoUrl || user?.photoURL;
  const username = userData?.username || 'no_username';
  const isSuperAdmin = user?.email === "emr09147@gmail.com";

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32 animate-in fade-in duration-500">
      <header className="p-6 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-40">
        <button 
          onClick={() => router.back()}
          className="p-2 -ml-2 hover:bg-secondary rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-headline font-bold">Profile</h1>
        <Link href="/dashboard/settings" className="p-2 -mr-2 hover:bg-secondary rounded-full transition-colors">
          <Settings className="w-6 h-6" />
        </Link>
      </header>

      <main className="px-6 space-y-10 max-w-md mx-auto mt-4">
        {/* Profile Card */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="relative group">
            <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
              <AvatarImage src={photoUrl} className="object-cover" />
              <AvatarFallback className="bg-primary/10">
                <UserIcon className="w-12 h-12 text-primary/40" />
              </AvatarFallback>
            </Avatar>
            <Link 
              href="/dashboard/profile/edit"
              className="absolute bottom-1 right-1 bg-primary text-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform"
            >
              <Camera className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-1">
            <h2 className="text-3xl font-bold tracking-tight">{displayName}</h2>
            <p className="text-muted-foreground font-medium">@{username}</p>
          </div>
        </div>

        {/* Superuser Exclusive Access */}
        {isSuperAdmin && (
          <Button 
            asChild
            className="w-full h-16 rounded-2xl bg-slate-950 text-white font-black uppercase tracking-widest text-[10px] shadow-2xl border-none gap-3 relative overflow-hidden group hover:scale-[1.02] transition-all"
          >
            <Link href="/admin">
              <div className="absolute inset-0 bg-primary/20 animate-pulse group-hover:bg-primary/40 transition-colors" />
              <ShieldCheck className="w-5 h-5 text-primary relative z-10" />
              <span className="relative z-10">ACCESS SUPERUSER AXIS</span>
              <ChevronRight className="w-4 h-4 text-primary relative z-10" />
            </Link>
          </Button>
        )}

        {/* Info Grid */}
        <div className="grid grid-cols-1 gap-3">
          <div className="bg-secondary/50 rounded-2xl p-4 flex items-center gap-4 border border-border/50">
            <Mail className="w-5 h-5 text-muted-foreground" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Email</span>
              <span className="text-sm font-semibold">{user?.email}</span>
            </div>
          </div>
          {userData?.phoneNumber && (
            <div className="bg-secondary/50 rounded-2xl p-4 flex items-center gap-4 border border-border/50">
              <Phone className="w-5 h-5 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Phone</span>
                <span className="text-sm font-semibold">{userData.phoneNumber}</span>
              </div>
            </div>
          )}
        </div>

        {/* Menu Sections */}
        <div className="space-y-6">
          <section className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Academy</h3>
            <div className="space-y-2">
              <ProfileLink href="/dashboard/profile/edit" icon={<UserCircle className="w-5 h-5" />} label="Edit Personal Info" />
              <ProfileLink href="/dashboard/batches" icon={<LayoutGrid className="w-5 h-5" />} label="Batch Details" />
              <ProfileLink href="/dashboard/profile/courses" icon={<Archive className="w-5 h-5" />} label="My Learning Tracks" />
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Philanthropy</h3>
            <div className="space-y-2">
              <ProfileLink href="/dashboard/donate" icon={<Heart className="w-5 h-5 text-primary" />} label="Support Academy (Donate)" />
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Settings</h3>
            <div className="space-y-2">
              <ProfileLink href="/dashboard/settings" icon={<Settings className="w-5 h-5" />} label="Account Settings" />
              <ProfileLink href="/support" icon={<HelpCircle className="w-5 h-5" />} label="Help & Feedback" />
            </div>
          </section>
        </div>

        <Button 
          onClick={handleLogout}
          variant="destructive"
          className="w-full h-14 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-destructive/10 mt-8"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </Button>
      </main>
    </div>
  );
}

function ProfileLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link 
      href={href}
      className="flex items-center justify-between p-4 bg-card border border-border rounded-2xl hover:bg-secondary/50 transition-all group active:scale-[0.99]"
    >
      <div className="flex items-center gap-3">
        <div className="text-muted-foreground group-hover:text-primary transition-colors">
          {icon}
        </div>
        <span className="font-semibold text-sm">{label}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-all" />
    </Link>
  );
}
