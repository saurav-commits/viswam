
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
  Bell,
  LogOut,
  User,
  Heart,
  ShieldCheck,
  Menu
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useDoc } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useMemo } from 'react';
import { doc } from 'firebase/firestore';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Sessions', href: '/dashboard/sessions', icon: Video },
  { name: 'Tests', href: '/dashboard/tests', icon: FileText },
  { name: 'AI Report', href: '/dashboard/report', icon: Sparkles },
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
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border w-64 p-4 shrink-0 hidden md:flex">
      <div className="mb-8 px-2 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-headline font-bold text-lg text-white">V</div>
        <span className="font-headline font-bold text-xl tracking-tight">Viswam</span>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors group",
              pathname === item.href 
                ? "bg-primary text-white" 
                : "text-muted-foreground hover:text-white hover:bg-white/5"
            )}
          >
            <item.icon className={cn("w-5 h-5", pathname === item.href ? "" : "text-muted-foreground group-hover:text-primary")} />
            {item.name}
          </Link>
        ))}

        <Link
          href="/support"
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors group",
            pathname === '/support' 
              ? "bg-primary text-white" 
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
              "flex items-center gap-3 px-3 py-2 mt-4 rounded-xl text-sm font-bold transition-all group border border-cyan-500/20",
              pathname === '/admin' 
                ? "bg-cyan-500/20 text-cyan-400" 
                : "text-cyan-400/70 hover:text-cyan-400 hover:bg-cyan-500/10"
            )}
          >
            <ShieldCheck className="w-5 h-5" />
            Supervisor Portal
          </Link>
        )}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="p-4 rounded-2xl bg-tertiary/10 border border-tertiary/20">
          <div className="flex items-center gap-2 text-tertiary mb-2">
            <Heart className="w-4 h-4 fill-tertiary" />
            <span className="text-xs font-bold uppercase tracking-wider">Support Us</span>
          </div>
          <p className="text-xs text-muted-foreground mb-3">Make a difference in education.</p>
          <Button asChild variant="secondary" size="sm" className="w-full bg-tertiary text-white hover:bg-tertiary/90 h-8 rounded-lg text-xs font-bold">
            <Link href="/dashboard/donate">Donate Now</Link>
          </Button>
        </div>

        <div className="pt-4 border-t border-sidebar-border">
          <Link href="/dashboard/profile" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-colors group">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
              pathname === '/dashboard/profile' ? "bg-primary text-white" : "bg-white/10 text-muted-foreground group-hover:text-primary"
            )}>
              <User className="w-4 h-4" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className={cn("text-sm font-medium truncate", pathname === '/dashboard/profile' && "text-primary")}>
                {displayName}
              </span>
              <span className="text-xs text-muted-foreground truncate">{user?.email || 'Member'}</span>
            </div>
          </Link>
          <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-3 py-2 mt-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
            <LogOut className="w-5 h-5" />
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
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-sidebar/80 backdrop-blur-xl border-t border-sidebar-border z-50 px-4 flex items-center justify-around">
      {navItems.map((item) => (
        <Link 
          key={item.href} 
          href={item.href} 
          className={cn(
            "flex flex-col items-center gap-1",
            pathname === item.href ? "text-primary" : "text-muted-foreground"
          )}
        >
          <item.icon className="w-6 h-6" />
          <span className="text-[10px] font-medium">{item.name}</span>
        </Link>
      ))}
      {isAdmin ? (
        <Link 
          href="/admin" 
          className={cn(
            "flex flex-col items-center gap-1",
            pathname === '/admin' ? "text-primary" : "text-muted-foreground"
          )}
        >
          <ShieldCheck className="w-6 h-6" />
          <span className="text-[10px] font-medium">Admin</span>
        </Link>
      ) : (
        <Link 
          href="/dashboard/profile" 
          className={cn(
            "flex flex-col items-center gap-1",
            pathname === '/dashboard/profile' ? "text-primary" : "text-muted-foreground"
          )}
        >
          <User className="w-6 h-6" />
          <span className="text-[10px] font-medium">{firstName}</span>
        </Link>
      )}
    </div>
  );
}

export function TopNav({ title }: { title: string }) {
  const { user } = useUser();
  const pathname = usePathname();
  
  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  return (
    <div className="h-16 flex items-center justify-between px-4 md:px-6 border-b border-border sticky top-0 bg-background/50 backdrop-blur-md z-40">
      <div className="flex items-center gap-3">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden rounded-full text-muted-foreground hover:text-white">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 bg-sidebar border-r-sidebar-border p-0">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <SheetDescription className="sr-only">Access all sections of Viswam Physics from this menu.</SheetDescription>
            <div className="p-6">
              <div className="mb-8 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-headline font-bold text-lg text-white">V</div>
                <span className="font-headline font-bold text-xl tracking-tight text-white">Viswam</span>
              </div>
              <nav className="space-y-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                      pathname === item.href 
                        ? "bg-primary text-white" 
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
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 mt-4 rounded-xl text-sm font-bold transition-all border border-cyan-500/20",
                      pathname === '/admin' 
                        ? "bg-cyan-500/20 text-cyan-400" 
                        : "text-cyan-400 hover:bg-cyan-500/10"
                    )}
                  >
                    <ShieldCheck className="w-5 h-5" />
                    Supervisor Portal
                  </Link>
                )}

                <Link
                  href="/dashboard/profile"
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                    pathname === '/dashboard/profile'
                      ? "bg-primary text-white"
                      : "text-muted-foreground hover:text-white hover:bg-white/5"
                  )}
                >
                  <User className="w-5 h-5" />
                  Profile
                </Link>
              </nav>
            </div>
          </SheetContent>
        </Sheet>
        <h2 className="text-xl font-headline font-bold hidden sm:block">{title}</h2>
        <h2 className="text-lg font-headline font-bold sm:hidden truncate max-w-[150px]">{title}</h2>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {isAdmin && (
          <Link href="/admin">
            <Button variant="outline" size="sm" className="rounded-full border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/10 flex items-center gap-2 h-9 px-3 sm:px-4">
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden xs:inline">Supervisor</span>
            </Button>
          </Link>
        )}
        <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground hover:text-white hidden xs:flex">
          <Bell className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground hover:text-white">
          <Settings className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
