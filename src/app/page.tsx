"use client";

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { Mail, ArrowRight, Chrome, Loader2, Sparkles, GraduationCap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function GreetPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const { user, loading: authLoading } = useUser();
  const landingGraphic = PlaceHolderImages.find(img => img.id === 'landing-graphic') || PlaceHolderImages[0];

  const isAdmin = useMemo(() => {
    return user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
  }, [user?.email]);

  useEffect(() => {
    if (!authLoading && user) {
      const path = isAdmin ? '/admin' : '/dashboard';
      router.replace(path);
    }
  }, [user, authLoading, router, isAdmin]);

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const isUserAdmin = result.user.email && ADMIN_EMAILS.includes(result.user.email.toLowerCase());
      router.replace(isUserAdmin ? '/admin' : '/dashboard');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sign In Failed",
        description: error.message,
      });
    }
  };

  if (authLoading || user) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Initializing Core</p>
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-background flex flex-col items-center justify-center p-4 md:p-12 relative overflow-hidden text-foreground font-body">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center justify-center gap-6 md:gap-12 text-center">
        <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center justify-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[9px] md:text-[11px]">
            <Sparkles className="w-3 h-3 md:w-4 md:h-4" />
            Academy of Excellence
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-headline font-black leading-none tracking-tighter text-foreground uppercase">
            Viswam Academy
          </h1>
          <p className="text-muted-foreground text-base md:text-xl font-medium max-w-xl mx-auto leading-relaxed px-4">
            Elite multi-subject learning for <span className="text-foreground font-bold">Class 9-12, NEET, JEE</span>, Science, Humanities, and Commerce.
          </p>
        </div>

        <div className="relative w-48 h-48 md:w-64 md:h-64 lg:w-72 lg:h-72 animate-in zoom-in-95 duration-1000 my-2">
          <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl opacity-20 animate-pulse" />
          <Image 
            src={landingGraphic.imageUrl} 
            alt="Viswam Academy Logo" 
            fill 
            sizes="(max-width: 768px) 192px, 288px"
            className="object-contain relative z-10" 
            priority
            unoptimized
          />
        </div>

        <div className="w-full max-w-xs md:max-w-sm space-y-4 md:space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex flex-col gap-3">
            <Button 
              onClick={handleGoogleSignIn}
              variant="outline"
              className="w-full h-12 md:h-14 rounded-full bg-card border border-border text-foreground font-black uppercase tracking-widest text-[10px] md:text-xs hover:bg-secondary transition-all flex items-center justify-center gap-3 shadow-sm group"
            >
              <Chrome className="w-5 h-5 md:w-6 md:h-6 text-primary group-hover:scale-110 transition-transform" />
              Continue with Google
            </Button>

            <Link href="/auth" className="block w-full">
              <Button className="w-full h-12 md:h-14 rounded-full bg-primary text-white font-black uppercase tracking-widest text-[10px] md:text-xs hover:bg-primary/90 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-primary/20 group">
                <GraduationCap className="w-4 h-4 md:w-5 md:h-5 group-hover:scale-110 transition-transform" />
                Student Login <ArrowRight className="w-3 h-3 md:w-4 md:h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
          
          <div className="space-y-3">
            <p className="text-[9px] md:text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
              Secured by <span className="text-primary">Viswam Durable Hub</span>
            </p>
            <div className="flex items-center justify-center gap-4 md:gap-6 opacity-30">
               <div className="text-[9px] font-black uppercase tracking-tighter">Science</div>
               <div className="w-1 h-1 bg-muted-foreground rounded-full" />
               <div className="text-[9px] font-black uppercase tracking-tighter">Humanities</div>
               <div className="w-1 h-1 bg-muted-foreground rounded-full" />
               <div className="text-[9px] font-black uppercase tracking-tighter">Commerce</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}