
"use client";

import { useUser, useFirestore, useDoc, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  UserCircle, 
  Building2, 
  Archive, 
  CircleDollarSign, 
  HelpCircle, 
  Shield, 
  Sun, 
  Moon, 
  ChevronRight,
  LogOut
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { signOut } from 'firebase/auth';

export default function ProfilePage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Fetch profile from Firestore as the primary source for the name
  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/auth');
    }
  };

  if (authLoading || !mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const displayName = (profile as any)?.displayName || user?.displayName || 'Student';

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-12">
      {/* Header */}
      <div className="p-6">
        <button 
          onClick={() => router.back()}
          className="p-2 -ml-2 hover:bg-black/5 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      <main className="px-6 space-y-8 max-w-md mx-auto">
        {/* Profile Info */}
        <div className="space-y-4">
          <div className="w-28 h-28 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <UserCircle className="w-16 h-16 text-primary/40" />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-bold tracking-tight">
              {displayName}
            </h1>
            <p className="text-muted-foreground text-sm font-medium">
              {user?.uid ? `ID: ${user.uid.slice(0, 8).toUpperCase()}` : 'Member'}
            </p>
          </div>
        </div>

        {/* Your Account Section */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground px-1">Your Account</h2>
          <div className="space-y-2">
            <ProfileLink 
              href="/dashboard/profile/edit" 
              icon={<UserCircle className="w-6 h-6" />} 
              label="View & Edit Profile Details" 
            />
            <ProfileLink 
              href="#" 
              icon={<Building2 className="w-6 h-6" />} 
              label="Batches" 
            />
            <ProfileLink 
              href="/dashboard/profile/courses" 
              icon={<Archive className="w-6 h-6" />} 
              label="Courses & Payments" 
            />
          </div>
        </div>

        {/* App Section */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground px-1">App</h2>
          <div className="space-y-2">
            <ProfileLink 
              href="/dashboard/donate" 
              icon={<CircleDollarSign className="w-6 h-6" />} 
              label="Donate Us" 
            />
            <ProfileLink 
              href="/support" 
              icon={<HelpCircle className="w-6 h-6" />} 
              label="Support" 
            />
            <ProfileLink 
              href="#" 
              icon={<Shield className="w-6 h-6" />} 
              label="Terms of Service" 
            />
          </div>
        </div>

        {/* Theme Switcher */}
        <div className="pt-4">
          <div className="bg-muted p-1 rounded-2xl flex items-center border border-border">
            <button 
              onClick={() => setTheme('light')}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl transition-all",
                theme === 'light' ? "bg-background shadow-sm border border-border" : "text-muted-foreground hover:bg-black/5"
              )}
            >
              <Sun className="w-4 h-4" />
              <span className="text-sm font-bold">Light Mode</span>
            </button>
            <button 
              onClick={() => setTheme('dark')}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl transition-all",
                theme === 'dark' ? "bg-background shadow-sm border border-border" : "text-muted-foreground hover:bg-black/5"
              )}
            >
              <Moon className="w-4 h-4" />
              <span className="text-sm font-bold">Dark Mode</span>
            </button>
          </div>
        </div>

        {/* Logout Button */}
        <div className="pt-6">
          <Button 
            onClick={handleLogout}
            variant="destructive"
            className="w-full h-14 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-destructive/20 transition-all active:scale-[0.98]"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </Button>
        </div>
      </main>
    </div>
  );
}

function ProfileLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link 
      href={href}
      className="flex items-center justify-between p-5 bg-card border border-border rounded-2xl hover:bg-accent transition-all group active:scale-[0.99]"
    >
      <div className="flex items-center gap-4">
        <div className="text-muted-foreground group-hover:text-primary transition-colors">
          {icon}
        </div>
        <span className="font-semibold text-[15px]">{label}</span>
      </div>
      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
    </Link>
  );
}
