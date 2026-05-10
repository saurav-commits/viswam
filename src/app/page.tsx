
"use client";

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { Mail, ArrowRight, Chrome, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, useFirestore, useDoc } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function GreetPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const db = useFirestore();
  const { user, loading: authLoading } = useUser();
  const landingGraphic = PlaceHolderImages.find(img => img.id === 'landing-graphic') || PlaceHolderImages[0];

  const isAdmin = useMemo(() => {
    return user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
  }, [user?.email]);

  useEffect(() => {
    if (authLoading) return;
    
    if (user) {
      const redirectPath = isAdmin ? '/admin' : '/dashboard';
      console.log(`[Auto-Login] Detected: ${user.email}, Role: ${isAdmin ? 'Admin' : 'Student'}, Path: ${redirectPath}`);
      router.replace(redirectPath);
    }
  }, [user, authLoading, router, isAdmin]);

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const isUserAdmin = result.user.email && ADMIN_EMAILS.includes(result.user.email.toLowerCase());
      const path = isUserAdmin ? '/admin' : '/dashboard';
      console.log(`[Google Login] Success: ${result.user.email}, Redirect: ${path}`);
      router.replace(path);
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
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-sm font-medium text-slate-500 animate-pulse uppercase tracking-widest">Detecting session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-6 md:p-12 relative overflow-hidden text-slate-900 font-body">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-6xl flex flex-col items-center justify-center gap-12 text-center">
        <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-700">
          <h1 className="text-4xl md:text-6xl font-headline font-bold leading-tight tracking-tight text-slate-900">
            Welcome to <span className="text-primary">Viswam Physics</span>
          </h1>
          <p className="text-slate-500 text-lg md:text-xl font-medium max-w-lg mx-auto">
            Comprehensive learning paths for NEET and JEE.
          </p>
        </div>

        <div className="relative w-64 h-64 md:w-80 md:h-80 animate-in zoom-in-95 duration-1000">
          <Image 
            src={landingGraphic.imageUrl} 
            alt="Viswam Physics Logo" 
            fill 
            className="object-contain" 
            priority
          />
        </div>

        <div className="w-full max-w-sm space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <Button 
            onClick={handleGoogleSignIn}
            className="w-full h-14 rounded-2xl bg-white text-slate-900 font-bold border-2 border-slate-100 hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm group"
          >
            <Chrome className="w-6 h-6 text-[#4285F4]" />
            Continue with Google
          </Button>

          <Link href="/auth" className="block w-full">
            <Button className="w-full h-14 rounded-2xl bg-[#0052FF] text-white font-bold hover:bg-[#0047e0] transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200">
              <Mail className="w-5 h-5" />
              Sign in with Email <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
          
          <p className="text-[10px] text-slate-400 font-medium px-4">
            By continuing, you agree to our <span className="text-slate-900 font-bold">Terms of Service</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
