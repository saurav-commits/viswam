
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
  Moon,
  ShieldAlert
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

  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: profile } = useDoc(profileRef);

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/auth');
    }
  };

  const userData = profile as any;
  const displayName = userData?.fullName || userData?.displayName || user?.displayName || 'Student';
  const role = userData?.role || 'student';
  const isSuperAdmin = user?.email === "emr09147@gmail.com";

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border w-72 p-6 shrink-0 hidden md:flex sticky top-0">
      <div className="mb-12 px-2">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-12 h-12 rounded-2xl bg-white overflow-hidden flex items-center justify-center shadow-xl relative shrink-0 group-hover:scale-105 transition-all duration-500 border-2 border-white/10">
            <Image src={LOGO_URL} alt="Viswam Physics" fill sizes="48px" className="object-contain p-1.5" unoptimized />
          </div>
          <div className="flex flex-col">
            <span className="font-headline font-black text-xl tracking-tighter leading-none text-white italic uppercase group-hover:text-primary transition-colors">Viswam Physics</span>
            <span className="text-[9px] text-primary font-black uppercase tracking-[0.4em] mt-1 opacity-80">Academy Core</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = item.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={cn("flex items-center justify-between px-5 py-4 rounded-[1.8rem] text-sm font-bold transition-all duration-500 group", isActive ? "bg-primary text-white shadow-xl scale-[1.02]" : "text-muted-foreground hover:text-white hover:bg-white/5")}>
              <div className="flex items-center gap-4">
                <item.icon className={cn("w-5 h-5 transition-all", isActive ? "text-white" : "text-muted-foreground group-hover:text-primary")} />
                <span className="tracking-tight">{item.name}</span>
              </div>
            </Link>
          );
        })}

        {/* EXCLUSIVE ADMIN AXIS LINK */}
        {isSuperAdmin && (
          <Link href="/admin" className={cn("flex items-center gap-4 px-5 py-4 mt-8 rounded-[1.8rem] text-sm font-black transition-all border border-primary/20 bg-primary/5 text-primary hover:bg-primary hover:text-white group")}>
            <ShieldAlert className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            ADMIN PORTAL AXIS
          </Link>
        )}

        <div className="pt-8 space-y-2">
          <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground px-5 mb-2 opacity-40">Support</p>
          <Link href="/dashboard/donate" className="flex items-center gap-4 px-5 py-4 rounded-[1.8rem] text-sm font-bold text-muted-foreground hover:text-white hover:bg-white/5">
            <Heart className="w-5 h-5" /> Donate Us
          </Link>
          <Link href="/support" className="flex items-center gap-4 px-5 py-4 rounded-[1.8rem] text-sm font-bold text-muted-foreground hover:text-white hover:bg-white/5">
            <LifeBuoy className="w-5 h-5" /> Support Hub
          </Link>
        </div>
      </nav>

      <div className="mt-auto space-y-4 pt-6 border-t border-sidebar-border">
        <Link href="/dashboard/profile" className="flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-white/5 group">
          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-white/5 text-muted-foreground group-hover:bg-primary/20 group-hover:text-white transition-all">
            <User className="w-6 h-6" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-black truncate text-white">{displayName}</span>
            <span className="text-[9px] text-muted-foreground uppercase font-black tracking-[0.2em] mt-1">{role} node</span>
          </div>
        </Link>
        <button onClick={handleSignOut} className="w-full flex items-center gap-4 px-5 py-4 rounded-[1.5rem] text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-destructive transition-all">
          <LogOut className="w-4 h-4" /> End Session
        </button>
      </div>
    </div>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const { user } = useUser();
  const isSuperAdmin = user?.email === "emr09147@gmail.com";
  
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-22 bg-sidebar/95 backdrop-blur-2xl border-t border-sidebar-border z-50 px-6 flex items-center justify-between pb-safe pt-2">
      {navItems.slice(0, 3).map((item) => (
        <Link key={item.href} href={item.href} className={cn("flex flex-col items-center gap-2 transition-all", pathname === item.href ? "text-primary scale-110" : "text-muted-foreground opacity-60")}>
          <item.icon className="w-6 h-6" />
          <span className="text-[8px] font-black uppercase tracking-[0.1em]">{item.name}</span>
        </Link>
      ))}
      <Link href={isSuperAdmin ? "/admin" : "/dashboard/profile"} className={cn("flex flex-col items-center gap-2 transition-all", (pathname === '/admin' || pathname === '/dashboard/profile') ? "text-primary scale-110" : "text-muted-foreground opacity-60")}>
        {isSuperAdmin ? <ShieldAlert className="w-6 h-6" /> : <User className="w-6 h-6" />}
        <span className="text-[8px] font-black uppercase tracking-[0.1em]">{isSuperAdmin ? 'Axis' : 'Profile'}</span>
      </Link>
    </div>
  );
}

export function TopNav({ title }: { title: string }) {
  const { user } = useUser();
  const isSuperAdmin = user?.email === "emr09147@gmail.com";
  const { theme, setTheme } = useTheme();
  const [showAIChat, setShowAIChat] = useState(false);
  const [showQuizSelector, setShowQuizSelector] = useState(false);

  return (
    <>
      <header className="h-24 flex items-center justify-between px-6 md:px-12 border-b border-border sticky top-0 bg-background/80 backdrop-blur-xl z-40">
        <div className="flex items-center gap-8">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden rounded-[1.2rem] bg-secondary h-12 w-12"><Menu className="w-6 h-6" /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85vw] bg-sidebar p-0">
               <div className="p-12 space-y-12">
                  <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">Menu Hub</h2>
                  <nav className="space-y-4">
                     {navItems.map(item => (
                       <Link key={item.href} href={item.href} className="flex items-center gap-6 p-6 rounded-[2rem] bg-white/5 text-white font-bold">
                          <item.icon className="w-6 h-6" /> {item.name}
                       </Link>
                     ))}
                  </nav>
               </div>
            </SheetContent>
          </Sheet>
          <div className="space-y-1">
             <h2 className="text-2xl md:text-4xl font-headline font-black text-foreground italic uppercase leading-none">{title}</h2>
             <p className="text-[9px] text-primary font-black uppercase tracking-[0.4em] opacity-60 hidden md:block">Academy Sync v2.1</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isSuperAdmin && (
            <Link href="/admin" className="hidden lg:flex">
              <Button variant="outline" className="rounded-full border-primary/20 text-primary hover:bg-primary/5 h-12 px-6 font-black text-[10px] uppercase tracking-widest gap-2">
                <ShieldAlert className="w-4 h-4" /> ADMIN AXIS
              </Button>
            </Link>
          )}
          <div className="flex items-center bg-secondary/50 rounded-full p-1.5 gap-1.5">
            <Button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} variant="ghost" size="icon" className="rounded-full bg-background h-11 w-11">{theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</Button>
            <Button onClick={() => setShowAIChat(true)} variant="ghost" size="icon" className="rounded-full bg-background h-11 w-11"><BrainCircuit className="w-5 h-5" /></Button>
            <NotificationCenter />
          </div>
        </div>
      </header>
      <AIExpertChat open={showAIChat} onOpenChange={setShowAIChat} />
      <QuizSelector open={showQuizSelector} onOpenChange={setShowQuizSelector} />
    </>
  );
}
