
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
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
  Heart,
  Sun,
  Moon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useDoc } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useMemo, useState, useEffect } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { NotificationCenter } from './NotificationCenter';
import { QuizSelector } from './QuizSelector';
import { AIExpertChat } from './AIExpertChat';
import { useTheme } from 'next-themes';

const LOGO_URL = "https://i.ibb.co/JRknMTph/image.png";

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Assessments', href: '/dashboard/exams', icon: FileText },
  { name: 'Masterclasses', href: '/dashboard/sessions', icon: Video },
  { name: 'Academy Hub', href: '/dashboard/courses', icon: GraduationCap },
  { name: 'Teacher Chat', href: '/dashboard/chat', icon: MessageSquare },
  { name: 'Performance', href: '/dashboard/report', icon: Sparkles },
];

export function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter();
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
      router.push('/auth');
    }
  };

  const userData = profile as any;
  const displayName = userData?.displayName || userData?.username || user?.displayName || 'Student';
  const role = userData?.role || 'student';
  const isAdmin = role === 'admin' || role === 'superadmin' || role === 'teacher';

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border w-72 p-6 shrink-0 hidden md:flex sticky top-0">
      <div className="mb-12 px-2">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-12 h-12 rounded-2xl bg-white overflow-hidden flex items-center justify-center shadow-xl relative shrink-0 group-hover:scale-105 transition-all duration-500 border-2 border-white/10">
            <Image 
              src={LOGO_URL} 
              alt="Viswam Physics Logo" 
              fill 
              sizes="48px"
              className="object-contain p-1.5"
              unoptimized
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline font-black text-xl tracking-tighter leading-none text-white italic uppercase group-hover:text-primary transition-colors">
              Viswam Physics
            </span>
            <span className="text-[9px] text-primary font-black uppercase tracking-[0.4em] mt-1 opacity-80">Academy Core</span>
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
                "flex items-center justify-between px-5 py-4 rounded-[1.8rem] text-sm font-bold transition-all duration-500 group tap-highlight-none",
                isActive 
                  ? "bg-primary text-white shadow-[0_15px_40px_-10px_rgba(var(--primary),0.4)] scale-[1.02]" 
                  : "text-muted-foreground hover:text-white hover:bg-white/5"
              )}
            >
              <div className="flex items-center gap-4">
                <item.icon className={cn("w-5 h-5 transition-all duration-500 group-hover:scale-110", isActive ? "text-white" : "text-muted-foreground group-hover:text-primary")} />
                <span className="tracking-tight">{item.name}</span>
              </div>
              {isActive && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]" />}
            </Link>
          );
        })}

        <div className="pt-8 space-y-2">
          <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground px-5 mb-2 opacity-40">Academy Protocol</p>
          
          <Link
            href="/dashboard/donate"
            className={cn(
              "flex items-center gap-4 px-5 py-4 rounded-[1.8rem] text-sm font-bold transition-all group tap-highlight-none",
              pathname === '/dashboard/donate' ? "bg-primary text-white shadow-xl" : "text-muted-foreground hover:text-white hover:bg-white/5"
            )}
          >
            <Heart className={cn("w-5 h-5 transition-transform group-hover:scale-110", pathname === '/dashboard/donate' ? "fill-white" : "text-muted-foreground group-hover:text-primary")} />
            Donate Us
          </Link>

          <Link
            href="/support"
            className={cn(
              "flex items-center gap-4 px-5 py-4 rounded-[1.8rem] text-sm font-bold transition-all group tap-highlight-none",
              (pathname === '/support' || pathname.startsWith('/support/')) ? "bg-primary text-white shadow-xl" : "text-muted-foreground hover:text-white hover:bg-white/5"
            )}
          >
            <LifeBuoy className={cn("w-5 h-5 transition-transform group-hover:scale-110", (pathname === '/support' || pathname.startsWith('/support/')) ? "" : "text-muted-foreground group-hover:text-primary")} />
            Support Hub
          </Link>
        </div>

        {isAdmin && (
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-4 px-5 py-4 mt-8 rounded-[1.8rem] text-sm font-black transition-all group border border-cyan-500/20 tap-highlight-none bg-cyan-500/5",
              (pathname === '/admin' || pathname.startsWith('/admin/')) 
                ? "bg-cyan-500 text-white shadow-xl" 
                : "text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/20"
            )}
          >
            <ShieldCheck className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            {role === 'teacher' ? 'Faculty Studio' : 'Admin Hub'}
          </Link>
        )}
      </nav>

      <div className="mt-auto space-y-4 pt-6 border-t border-sidebar-border">
        <Link href="/dashboard/profile" className="flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-white/5 transition-all group tap-highlight-none border border-transparent hover:border-white/5">
          <div className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 bg-white/5 text-muted-foreground ring-4 ring-transparent group-hover:ring-primary/20 group-hover:bg-primary/20 group-hover:text-white",
            (pathname === '/dashboard/profile' || pathname.startsWith('/dashboard/profile/')) && "bg-primary text-white ring-primary/30"
          )}>
            <User className="w-6 h-6" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className={cn("text-sm font-black truncate text-white transition-colors duration-500", (pathname === '/dashboard/profile' || pathname.startsWith('/dashboard/profile/')) && "text-primary")}>
              {displayName}
            </span>
            <span className="text-[9px] text-muted-foreground truncate uppercase font-black tracking-[0.2em] mt-1">{role} Node</span>
          </div>
        </Link>
        <button onClick={handleSignOut} className="w-full flex items-center gap-4 px-5 py-4 rounded-[1.5rem] text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-300 tap-highlight-none">
          <LogOut className="w-4 h-4" />
          End Session
        </button>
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

  const userData = profile as any;
  const firstName = userData?.displayName?.split(' ')[0] || userData?.username?.split(' ')[0] || 'Profile';
  const role = userData?.role || 'student';
  const isAdmin = role === 'admin' || role === 'superadmin' || role === 'teacher';
  
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-22 bg-sidebar/95 backdrop-blur-2xl border-t border-sidebar-border z-50 px-6 flex items-center justify-between pb-safe pt-2">
      {navItems.slice(0, 4).map((item) => {
        const isActive = item.href === '/dashboard' 
          ? pathname === '/dashboard' 
          : pathname === item.href || pathname.startsWith(item.href + '/');

        return (
          <Link 
            key={item.href} 
            href={item.href} 
            className={cn(
              "flex flex-col items-center gap-2 transition-all duration-500 tap-highlight-none px-2",
              isActive ? "text-primary scale-110" : "text-muted-foreground opacity-60"
            )}
          >
            <div className={cn("p-2.5 rounded-2xl transition-all duration-500", isActive && "bg-primary/10 shadow-inner")}>
              <item.icon className={cn("w-6 h-6", isActive && "fill-primary/10")} />
            </div>
            <span className="text-[8px] font-black uppercase tracking-[0.1em]">{item.name}</span>
          </Link>
        );
      })}
      <Link 
        href={isAdmin ? "/admin" : "/dashboard/profile"} 
        className={cn(
          "flex flex-col items-center gap-2 transition-all duration-500 tap-highlight-none px-2",
          (pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/dashboard/profile' || pathname.startsWith('/dashboard/profile/')) ? "text-primary scale-110" : "text-muted-foreground opacity-60"
        )}
      >
        <div className={cn("p-2.5 rounded-2xl transition-all duration-500", (pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/dashboard/profile' || pathname.startsWith('/dashboard/profile/')) && "bg-primary/10 shadow-inner")}>
          {isAdmin ? <ShieldCheck className="w-6 h-6" /> : <User className="w-6 h-6" />}
        </div>
        <span className="text-[8px] font-black uppercase tracking-[0.1em]">{isAdmin ? 'Admin' : firstName}</span>
      </Link>
    </div>
  );
}

export function TopNav({ title }: { title: string }) {
  const { user } = useUser();
  const db = useFirestore();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile } = useDoc(profileRef);

  const role = (profile as any)?.role || 'student';
  const isAdmin = role === 'admin' || role === 'superadmin' || role === 'teacher';
  
  const [showQuizSelector, setShowQuizSelector] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    
    // Sync to Firestore for durable persistence
    if (db && user?.uid) {
      const userRef = doc(db, 'users', user.uid);
      updateDoc(userRef, {
        'settings.theme': newTheme
      }).catch(() => {});
    }
  };

  return (
    <>
      <header className="h-24 flex items-center justify-between px-6 md:px-12 border-b border-border sticky top-0 bg-background/80 backdrop-blur-xl z-40 transition-all duration-500">
        <div className="flex items-center gap-8">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden rounded-[1.2rem] bg-secondary text-foreground tap-highlight-none h-12 w-12 hover:bg-muted shadow-sm">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85vw] max-w-sm bg-sidebar border-r-sidebar-border p-0">
              <SheetTitle className="sr-only">Viswam Physics Menu</SheetTitle>
              <SheetDescription className="sr-only">Navigation for Viswam Physics elite modules.</SheetDescription>
              <div className="p-12 h-full flex flex-col">
                <div className="mb-14 flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-white overflow-hidden flex items-center justify-center shadow-2xl relative shrink-0">
                    <Image 
                      src={LOGO_URL} 
                      alt="Viswam Physics Logo" 
                      fill 
                      sizes="56px"
                      className="object-contain p-2"
                      unoptimized
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline font-black text-2xl text-white tracking-tighter leading-none italic uppercase">Viswam Physics</span>
                    <span className="text-[10px] text-primary font-black uppercase tracking-[0.3em] mt-1.5 opacity-70">Academy Core</span>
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
                          "flex items-center gap-6 px-8 py-5 rounded-[2.2rem] text-sm font-bold transition-all duration-500 tap-highlight-none",
                          isActive 
                            ? "bg-primary text-white shadow-2xl shadow-primary/30 scale-[1.02]" 
                            : "text-muted-foreground hover:text-white hover:bg-white/5"
                        )}
                      >
                        <item.icon className="w-6 h-6" />
                        <span className="tracking-tight">{item.name}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
          <div className="space-y-1">
             <h2 className="text-2xl md:text-4xl font-headline font-black tracking-tighter text-foreground italic uppercase truncate max-w-[200px] md:max-w-none leading-none">{title}</h2>
             <p className="hidden md:block text-[9px] text-primary font-black uppercase tracking-[0.4em] opacity-60">Authorized Protocol v2.0</p>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-5">
          {isAdmin && (
            <Link href="/admin">
              <Button variant="outline" className="rounded-full border-cyan-500/20 text-cyan-600 hover:bg-cyan-500/5 flex items-center gap-2 h-12 px-6 font-black text-[10px] uppercase tracking-widest hidden lg:flex shadow-sm transition-all active:scale-95">
                <ShieldCheck className="w-4 h-4" />
                {role === 'teacher' ? 'Faculty Studio' : 'Admin Hub'}
              </Button>
            </Link>
          )}
          <div className="flex items-center bg-secondary/50 rounded-full p-1.5 gap-1.5 border border-border/50">
            <Button 
              onClick={toggleTheme}
              variant="ghost" 
              size="icon" 
              className="rounded-full bg-background text-primary hover:bg-primary hover:text-white h-11 w-11 transition-all duration-500 active:scale-95 shadow-sm"
              title="Toggle Appearance"
            >
              {mounted && theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <Button 
              asChild
              variant="ghost" 
              size="icon" 
              className="rounded-full bg-background text-primary hover:bg-primary hover:text-white h-11 w-11 transition-all duration-500 active:scale-95 shadow-sm group"
            >
              <Link href="/dashboard/donate" title="Donate Us">
                <Heart className="w-5 h-5 fill-primary/20 group-hover:fill-white" />
              </Link>
            </Button>
            <Button 
              onClick={() => setShowAIChat(true)}
              variant="ghost" 
              size="icon" 
              className="rounded-full bg-background text-primary hover:bg-primary hover:text-white h-11 w-11 transition-all duration-500 active:scale-95 shadow-sm"
              title="24/7 Expert Chat"
            >
              <BrainCircuit className="w-5 h-5" />
            </Button>
            <div className="w-px h-6 bg-border mx-1 hidden sm:block" />
            <Button 
              onClick={() => setShowQuizSelector(true)}
              variant="ghost" 
              size="icon" 
              className="rounded-full bg-background text-primary hover:bg-primary hover:text-white h-11 w-11 transition-all duration-500 active:scale-95 shadow-sm"
              title="Start Assessment"
            >
              <Sparkles className="w-5 h-5" />
            </Button>
            <NotificationCenter />
          </div>
          
          <Button 
            asChild 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-secondary h-12 w-12 transition-all active:scale-95 border border-border/50 shadow-sm"
          >
            <Link href="/dashboard/settings" title="Account Settings" prefetch={true}>
              <Settings className="w-5 h-5 text-muted-foreground" />
            </Link>
          </Button>
        </div>
      </header>
      <QuizSelector open={showQuizSelector} onOpenChange={setShowQuizSelector} />
      <AIExpertChat open={showAIChat} onOpenChange={setShowAIChat} />
    </>
  );
}
