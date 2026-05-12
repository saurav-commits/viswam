"use client";

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { Mail, ArrowRight, Chrome, Loader2, Sparkles } from 'lucide-react';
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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 md:p-24 relative overflow-hidden text-foreground font-body">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-6xl flex flex-col items-center justify-center gap-16 text-center">
        <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center justify-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[11px]">
            <Sparkles className="w-4 h-4" />
            Physics Excellence
          </div>
          <h1 className="text-5xl md:text-8xl font-headline font-black leading-none tracking-tighter text-foreground">
            Viswam <span className="text-primary italic">Physics</span>
          </h1>
          <p className="text-muted-foreground text-xl md:text-2xl font-medium max-w-2xl mx-auto leading-relaxed">
            The specialized learning track for elite <span className="text-foreground font-bold">NEET</span> and <span className="text-foreground font-bold">JEE</span> aspirants.
          </p>
        </div>

        <div className="relative w-72 h-72 md:w-96 md:h-96 animate-in zoom-in-95 duration-1000">
          <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl opacity-20 animate-pulse" />
          <Image 
            src={landingGraphic.imageUrl} 
            alt="Viswam Physics Logo" 
            fill 
            sizes="384px"
            className="object-contain relative z-10" 
            priority
          />
        </div>

        <div className="w-full max-w-sm space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex flex-col gap-3">
            <Button 
              onClick={handleGoogleSignIn}
              variant="outline"
              className="w-full h-16 rounded-full bg-card border border-border text-foreground font-black uppercase tracking-widest text-xs hover:bg-secondary transition-all flex items-center justify-center gap-4 shadow-sm group"
            >
              <Chrome className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
              Continue with Google
            </Button>

            <Link href="/auth" className="block w-full">
              <Button className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest text-xs hover:bg-primary/90 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-primary/20 group">
                <Mail className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Sign in with Email <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
          
          <div className="space-y-4">
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
              Secured by <span className="text-primary">Viswam Security</span>
            </p>
            <div className="flex items-center justify-center gap-6 opacity-30">
               <div className="text-[10px] font-black uppercase tracking-tighter">Privacy First</div>
               <div className="w-1.5 h-1.5 bg-muted-foreground rounded-full" />
               <div className="text-[10px] font-black uppercase tracking-tighter">Real-time Data</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
