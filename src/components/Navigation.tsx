
"use client";

import Link from 'next/link';
import Image from 'next/image';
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
  ShieldCheck,
  Menu,
  GraduationCap,
  MessageSquare,
  BrainCircuit,
  Heart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useDoc } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useMemo, useState } from 'react';
import { doc } from 'firebase/firestore';
import { NotificationCenter } from './NotificationCenter';
import { QuizSelector } from './QuizSelector';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

const LOGO_URL = "https://i.ibb.co/JRknMTph/image.png";

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Assessments', href: '/dashboard/exams', icon: FileText },
  { name: 'Masterclasses', href: '/dashboard/sessions', icon: Video },
  { name: 'Academy Hub', href: '/dashboard/courses', icon: GraduationCap },
  { name: 'Teacher Chat', href: '/dashboard/chat', icon: MessageSquare },
  { name: 'Performance', href: '/dashboard/report', icon: Sparkles },
  { name: 'Support Us', href: '/dashboard/donate', icon: Heart },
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
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border w-72 p-6 shrink-0 hidden md:flex sticky top-0">
      <div className="mb-12 px-2">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-white overflow-hidden flex items-center justify-center shadow-lg relative shrink-0 group-hover:scale-105 transition-transform duration-500">
            <Image 
              src={LOGO_URL} 
              alt="Viswam Physics Logo" 
              fill 
              sizes="40px"
              className="object-contain p-1"
              unoptimized
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline font-black text-lg tracking-tighter leading-none text-white italic uppercase group-hover:text-primary transition-colors">
              Viswam Physics
            </span>
            <span className="text-[8px] text-primary font-black uppercase tracking-[0.4em] mt-1 opacity-80">Academy</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = item.href === '/dashboard' 
            ? pathname === '/dashboard' 
            : pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-5 py-4 rounded-[1.5rem] text-sm font-bold transition-all duration-300 group tap-highlight-none",
                isActive 
                  ? "bg-primary text-white shadow-2xl shadow-primary/20 scale-[1.02]" 
                  : "text-muted-foreground hover:text-white hover:bg-white/5"
              )}
            >
              <div className="flex items-center gap-4">
                <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-muted-foreground group-hover:text-primary")} />
                {item.name}
              </div>
              {isActive && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
            </Link>
          );
        })}

        <Link
          href="/support"
          className={cn(
            "flex items-center gap-4 px-5 py-4 rounded-[1.5rem] text-sm font-bold transition-all group tap-highlight-none",
            (pathname === '/support' || pathname.startsWith('/support/')) 
              ? "bg-primary text-white shadow-2xl shadow-primary/20" 
              : "text-muted-foreground hover:text-white hover:bg-white/5"
          )}
        >
          <LifeBuoy className={cn("w-5 h-5", (pathname === '/support' || pathname.startsWith('/support/')) ? "" : "text-muted-foreground group-hover:text-primary")} />
          Support
        </Link>

        {isAdmin && (
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-4 px-5 py-4 mt-8 rounded-[1.5rem] text-sm font-black transition-all group border border-cyan-500/20 tap-highlight-none",
              (pathname === '/admin' || pathname.startsWith('/admin/')) 
                ? "bg-cyan-500/20 text-cyan-400" 
                : "text-cyan-400 hover:text-cyan-400 hover:bg-cyan-500/10"
            )}
          >
            <ShieldCheck className="w-5 h-5" />
            Admin Suite
          </Link>
        )}
      </nav>

      <div className="mt-auto space-y-6">
        <div className="pt-6 border-t border-sidebar-border">
          <Link href="/dashboard/profile" className="flex items-center gap-4 px-3 py-2 rounded-2xl hover:bg-white/5 transition-all group tap-highlight-none">
            <div className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center transition-all bg-white/10 text-muted-foreground ring-2 ring-transparent group-hover:ring-primary/50 group-hover:bg-primary/20 group-hover:text-white",
              (pathname === '/dashboard/profile' || pathname.startsWith('/dashboard/profile/')) && "bg-primary text-white ring-primary/50"
            )}>
              <User className="w-6 h-6" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className={cn("text-sm font-black truncate text-white transition-colors", (pathname === '/dashboard/profile' || pathname.startsWith('/dashboard/profile/')) && "text-primary")}>
                {displayName}
              </span>
              <span className="text-[9px] text-muted-foreground truncate uppercase font-black tracking-[0.2em] mt-0.5">{user?.email ? 'Verified Member' : 'Guest'}</span>
            </div>
          </Link>
          <button onClick={handleSignOut} className="w-full flex items-center gap-4 px-5 py-4 mt-3 rounded-[1.5rem] text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors tap-highlight-none">
            <LogOut className="w-4 h-4" />
            End Session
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
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-20 bg-sidebar/95 backdrop-blur-2xl border-t border-sidebar-border z-50 px-6 flex items-center justify-between pb-safe">
      {navItems.slice(0, 5).map((item) => {
        const isActive = item.href === '/dashboard' 
          ? pathname === '/dashboard' 
          : pathname === item.href || pathname.startsWith(item.href + '/');

        return (
          <Link 
            key={item.href} 
            href={item.href} 
            className={cn(
              "flex flex-col items-center gap-1.5 transition-all duration-300 tap-highlight-none",
              isActive ? "text-primary scale-110" : "text-muted-foreground opacity-60"
            )}
          >
            <item.icon className={cn("w-6 h-6", isActive && "fill-primary/10")} />
            <span className="text-[8px] font-black uppercase tracking-[0.1em]">{item.name}</span>
          </Link>
        );
      })}
      <Link 
        href={isAdmin ? "/admin" : "/dashboard/profile"} 
        className={cn(
          "flex flex-col items-center gap-1.5 transition-all duration-300 tap-highlight-none",
          (pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/dashboard/profile' || pathname.startsWith('/dashboard/profile/')) ? "text-primary scale-110" : "text-muted-foreground opacity-60"
        )}
      >
        {isAdmin ? <ShieldCheck className="w-6 h-6" /> : <User className="w-6 h-6" />}
        <span className="text-[8px] font-black uppercase tracking-[0.1em]">{isAdmin ? 'Admin' : firstName}</span>
      </Link>
    </div>
  );
}

export function TopNav({ title }: { title: string }) {
  const { user } = useUser();
  const pathname = usePathname();
  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
  const [showQuizSelector, setShowQuizSelector] = useState(false);

  return (
    <>
      <div className="h-20 flex items-center justify-between px-6 md:px-12 border-b border-border sticky top-0 bg-background/80 backdrop-blur-xl z-40 transition-all duration-500">
        <div className="flex items-center gap-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden rounded-2xl bg-secondary text-foreground tap-highlight-none h-12 w-12 hover:bg-muted">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85vw] max-w-sm bg-sidebar border-r-sidebar-border p-0">
              <SheetTitle className="sr-only">Viswam Physics Menu</SheetTitle>
              <SheetDescription className="sr-only">Navigation for Viswam Physics elite modules.</SheetDescription>
              <div className="p-10 h-full flex flex-col">
                <div className="mb-12 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white overflow-hidden flex items-center justify-center shadow-xl relative shrink-0">
                    <Image 
                      src={LOGO_URL} 
                      alt="Viswam Physics Logo" 
                      fill 
                      sizes="48px"
                      className="object-contain p-1"
                      unoptimized
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline font-black text-2xl text-white tracking-tighter leading-none italic uppercase">Viswam Physics</span>
                    <span className="text-[10px] text-primary font-black uppercase tracking-[0.3em] mt-1 opacity-70">Academy of Excellence</span>
                  </div>
                </div>
                <nav className="flex-1 space-y-3">
                  {navItems.map((item) => {
                    const isActive = item.href === '/dashboard' 
                      ? pathname === '/dashboard' 
                      : pathname === item.href || pathname.startsWith(item.href + '/');

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-5 px-6 py-5 rounded-[2rem] text-sm font-bold transition-all duration-300 tap-highlight-none",
                          isActive 
                            ? "bg-primary text-white shadow-2xl shadow-primary/20 scale-[1.02]" 
                            : "text-muted-foreground hover:text-white hover:bg-white/5"
                        )}
                      >
                        <item.icon className="w-6 h-6" />
                        {item.name}
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
          <h2 className="text-xl md:text-3xl font-headline font-black tracking-tighter text-foreground italic uppercase truncate max-w-[200px] md:max-w-none">{title}</h2>
        </div>

        <div className="flex items-center gap-3 md:gap-5">
          {isAdmin && (
            <Link href="/admin">
              <Button variant="outline" className="rounded-full border-cyan-500/20 text-cyan-600 hover:bg-cyan-500/5 flex items-center gap-2 h-12 px-6 font-black text-[10px] uppercase tracking-widest hidden sm:flex shadow-sm transition-all active:scale-95">
                <ShieldCheck className="w-4 h-4" />
                Admin Hub
              </Button>
            </Link>
          )}
          <Button 
            asChild
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-primary/10 text-primary hover:bg-primary/20 h-12 w-12 transition-all active:scale-95 shadow-sm"
          >
            <Link href="/dashboard/donate" title="Support Academy">
              <Heart className="w-6 h-6 fill-primary/20" />
            </Link>
          </Button>
          <Button 
            onClick={() => setShowQuizSelector(true)}
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-primary/10 text-primary hover:bg-primary/20 h-12 w-12 transition-all active:scale-95 shadow-sm"
            title="Start Assessment"
          >
            <BrainCircuit className="w-6 h-6" />
          </Button>
          <Button 
            asChild 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-secondary text-muted-foreground hover:bg-muted h-12 w-12 transition-all active:scale-95"
          >
            <Link href="/dashboard/chat" title="Teacher Chat">
              <MessageSquare className="w-5 h-5" />
            </Link>
          </Button>
          <NotificationCenter />
          <Button 
            asChild 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-secondary text-muted-foreground hover:bg-muted h-12 w-12 transition-all active:scale-95 cursor-pointer"
          >
            <Link href="/dashboard/settings" title="Account Settings" prefetch={true}>
              <Settings className="w-5 h-5" />
            </Link>
          </Button>
        </div>
      </div>
      <QuizSelector open={showQuizSelector} onOpenChange={setShowQuizSelector} />
    </>
  );
}
