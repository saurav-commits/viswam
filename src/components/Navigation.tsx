
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Video, 
  FileText, 
  Sparkles, 
  LifeBuoy, 
  Settings, 
  LogOut,
  User,
  Heart,
  ShieldCheck,
  Menu,
  GraduationCap,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useDoc } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useMemo } from 'react';
import { doc } from 'firebase/firestore';
import { NotificationCenter } from './NotificationCenter';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Exams', href: '/dashboard/exams', icon: FileText },
  { name: 'Sessions', href: '/dashboard/sessions', icon: Video },
  { name: 'Courses', href: '/dashboard/courses', icon: GraduationCap },
  { name: 'Performance', href: '/dashboard/report', icon: Sparkles },
];

export function SidebarNav() {
  const pathname = usePathname();
  const { user } = useUser();
  const db = useFirestore();
  const auth = useAuth();

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile } = useDoc(profileRef);

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  const displayName = (profile as any)?.displayName || user?.displayName || 'Student';
  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border w-72 p-6 shrink-0 hidden md:flex">
      <div className="mb-12 px-2 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center font-headline font-black text-xl text-white shadow-lg shadow-primary/20">V</div>
        <div className="flex flex-col">
          <span className="font-headline font-black text-lg tracking-tight leading-none text-white">Viswam</span>
          <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em] mt-1">Physics Academy</span>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-bold transition-all group",
              pathname === item.href 
                ? "bg-primary text-white shadow-xl shadow-primary/20" 
                : "text-muted-foreground hover:text-white hover:bg-white/5"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon className={cn("w-5 h-5", pathname === item.href ? "" : "text-muted-foreground group-hover:text-primary")} />
              {item.name}
            </div>
            {pathname === item.href && <ChevronRight className="w-4 h-4 text-white/40" />}
          </Link>
        ))}

        <Link
          href="/support"
          className={cn(
            "flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all group",
            pathname === '/support' 
              ? "bg-primary text-white shadow-xl shadow-primary/20" 
              : "text-muted-foreground hover:text-white hover:bg-white/5"
          )}
        >
          <LifeBuoy className={cn("w-5 h-5", pathname === '/support' ? "" : "text-muted-foreground group-hover:text-primary")} />
          Support
        </Link>

        {isAdmin && (
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-3 px-4 py-3.5 mt-6 rounded-2xl text-sm font-black transition-all group border border-cyan-500/20",
              pathname === '/admin' 
                ? "bg-cyan-500/20 text-cyan-400" 
                : "text-cyan-400 hover:text-cyan-400 hover:bg-cyan-500/10"
            )}
          >
            <ShieldCheck className="w-5 h-5" />
            Superuser Portal
          </Link>
        )}
      </nav>

      <div className="mt-auto space-y-6">
        <div className="p-5 rounded-3xl bg-tertiary/10 border border-tertiary/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-tertiary/5 rounded-full -mr-10 -mt-10 blur-2xl" />
          <div className="flex items-center gap-2 text-tertiary mb-2 relative z-10">
            <Heart className="w-4 h-4 fill-tertiary" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Support Us</span>
          </div>
          <p className="text-[11px] text-muted-foreground font-medium mb-4 relative z-10 leading-relaxed">Join us in making physics education accessible.</p>
          <Button asChild className="w-full bg-tertiary text-white hover:bg-tertiary/90 h-10 rounded-xl text-xs font-black uppercase tracking-widest relative z-10">
            <Link href="/dashboard/donate">Donate</Link>
          </Button>
        </div>

        <div className="pt-6 border-t border-sidebar-border">
          <Link href="/dashboard/profile" className="flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-white/5 transition-colors group">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center transition-all bg-white/10 text-muted-foreground group-hover:bg-primary group-hover:text-white",
              pathname === '/dashboard/profile' && "bg-primary text-white"
            )}>
              <User className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className={cn("text-sm font-bold truncate text-white", pathname === '/dashboard/profile' && "text-primary")}>
                {displayName}
              </span>
              <span className="text-[10px] text-muted-foreground truncate uppercase font-bold tracking-wider">{user?.email ? 'Member' : 'Guest'}</span>
            </div>
          </Link>
          <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-3.5 mt-3 rounded-2xl text-xs font-bold text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const { user } = useUser();
  const db = useFirestore();

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile } = useDoc(profileRef);

  const firstName = (profile as any)?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'Profile';
  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
  
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-20 bg-sidebar/95 backdrop-blur-2xl border-t border-sidebar-border z-50 px-6 flex items-center justify-between">
      {navItems.slice(0, 4).map((item) => (
        <Link 
          key={item.href} 
          href={item.href} 
          className={cn(
            "flex flex-col items-center gap-1.5 transition-colors",
            pathname === item.href ? "text-primary" : "text-muted-foreground"
          )}
        >
          <item.icon className="w-6 h-6" />
          <span className="text-[9px] font-black uppercase tracking-widest">{item.name}</span>
        </Link>
      ))}
      <Link 
        href={isAdmin ? "/admin" : "/dashboard/profile"} 
        className={cn(
          "flex flex-col items-center gap-1.5 transition-colors",
          (pathname === '/admin' || pathname === '/dashboard/profile') ? "text-primary" : "text-muted-foreground"
        )}
      >
        {isAdmin ? <ShieldCheck className="w-6 h-6" /> : <User className="w-6 h-6" />}
        <span className="text-[9px] font-black uppercase tracking-widest">{isAdmin ? 'Superuser' : firstName}</span>
      </Link>
    </div>
  );
}

export function TopNav({ title }: { title: string }) {
  const { user } = useUser();
  const pathname = usePathname();
  
  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  return (
    <div className="h-20 flex items-center justify-between px-6 md:px-10 border-b border-border sticky top-0 bg-background/80 backdrop-blur-xl z-40">
      <div className="flex items-center gap-6">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden rounded-2xl bg-secondary text-foreground">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 bg-sidebar border-r-sidebar-border p-0">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Navigation for Viswam Physics.</SheetDescription>
            <div className="p-8 h-full flex flex-col">
              <div className="mb-12 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center font-headline font-black text-xl text-white">V</div>
                <span className="font-headline font-black text-xl text-white">Viswam</span>
              </div>
              <nav className="flex-1 space-y-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-4 px-4 py-4 rounded-2xl text-sm font-bold transition-all",
                      pathname === item.href 
                        ? "bg-primary text-white shadow-xl shadow-primary/20" 
                        : "text-muted-foreground hover:text-white hover:bg-white/5"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                ))}

                {isAdmin && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-4 px-4 py-4 mt-6 rounded-2xl text-sm font-black border border-cyan-500/20 text-cyan-400 bg-cyan-500/5"
                  >
                    <ShieldCheck className="w-5 h-5" />
                    Superuser Portal
                  </Link>
                )}
              </nav>
            </div>
          </SheetContent>
        </Sheet>
        <h2 className="text-2xl font-headline font-black tracking-tight text-foreground">{title}</h2>
      </div>

      <div className="flex items-center gap-4">
        {isAdmin && (
          <Link href="/admin">
            <Button variant="outline" className="rounded-full border-cyan-500/20 text-cyan-600 hover:bg-cyan-500/5 flex items-center gap-2 h-11 px-5 font-black text-[10px] uppercase tracking-widest hidden sm:flex">
              <ShieldCheck className="w-4 h-4" />
              Superuser
            </Button>
          </Link>
        )}
        <NotificationCenter />
        <Button variant="ghost" size="icon" className="rounded-full bg-secondary text-muted-foreground hover:bg-muted h-11 w-11">
          <Settings className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
