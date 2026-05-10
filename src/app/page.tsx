
"use client";

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { Mail, ArrowRight, Chrome, Loader2, UserCircle, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, useFirestore, useDoc } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function GreetPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const db = useFirestore();
  const { user, loading: authLoading } = useUser();
  const landingGraphic = PlaceHolderImages.find(img => img.id === 'landing-graphic') || PlaceHolderImages[0];

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  const isAdmin = useMemo(() => {
    return user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
  }, [user?.email]);

  const displayName = useMemo(() => {
    if (isAdmin) return "Supervisor";
    return (profile as any)?.displayName || user?.displayName || 'Student';
  }, [isAdmin, profile, user?.displayName]);

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sign In Failed",
        description: error.message,
      });
    }
  };

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-6 md:p-12 relative overflow-hidden text-slate-900 font-body">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-6xl flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-24">
        
        {/* Left Section: Brand & Welcome */}
        <div className="w-full max-w-sm lg:max-w-lg space-y-8 text-center lg:text-left animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline font-bold leading-tight tracking-tight text-slate-900">
              Welcome to<br />
              <span className="text-primary">Viswam Physics</span>
            </h1>
            <p className="text-slate-500 text-base md:text-lg font-medium max-w-md mx-auto lg:mx-0">
              Your comprehensive physics learning and performance platform.
            </p>
          </div>

          <div className="hidden lg:block relative w-full h-64 xl:h-80 animate-in zoom-in-95 duration-1000 delay-200">
            <Image 
              src={landingGraphic.imageUrl} 
              alt="Viswam Physics Logo" 
              fill 
              className="object-contain" 
              data-ai-hint="science emblem"
            />
          </div>
        </div>

        {/* Right Section: Auth Options or Welcome Back */}
        <div className="w-full max-w-sm space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
          <div className="lg:hidden relative w-48 h-48 mx-auto mb-6">
            <Image 
              src={landingGraphic.imageUrl} 
              alt="Viswam Physics Logo" 
              fill 
              className="object-contain" 
              data-ai-hint="science emblem"
            />
          </div>

          {user ? (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 space-y-8 text-center">
              <div className="space-y-4">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary/20">
                  <UserCircle className="w-12 h-12 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">Recognized Account</p>
                  <h2 className="text-2xl font-bold text-slate-900">Welcome Back, {displayName.split(' ')[0]}!</h2>
                </div>
              </div>

              <div className="space-y-4">
                <Button 
                  onClick={() => router.push(isAdmin ? '/admin' : '/dashboard')}
                  className="w-full h-16 rounded-2xl bg-[#0052FF] text-white font-bold text-lg hover:bg-[#0047e0] transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
                >
                  Continue to Dashboard <ArrowRight className="w-5 h-5 ml-1" />
                </Button>
                
                <Button 
                  variant="ghost" 
                  onClick={handleSignOut}
                  className="text-slate-400 hover:text-slate-600 font-bold text-xs uppercase tracking-widest gap-2"
                >
                  <LogOut className="w-4 h-4" /> Sign out for different account
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 space-y-6">
              <div className="text-center space-y-1">
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">Access Platform</p>
                <h2 className="text-xl font-bold text-slate-900">Sign in to start learning</h2>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={handleGoogleSignIn}
                  className="w-full h-14 rounded-2xl bg-white text-slate-900 font-bold border-2 border-slate-100 hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm group"
                >
                  <div className="w-6 h-6 relative group-hover:scale-110 transition-transform">
                    <Chrome className="w-full h-full text-[#4285F4]" />
                  </div>
                  Continue with Google
                </Button>

                <div className="relative py-2 flex items-center">
                  <div className="flex-grow border-t border-slate-100"></div>
                  <span className="flex-shrink mx-4 text-[10px] text-slate-400 font-bold uppercase">or</span>
                  <div className="flex-grow border-t border-slate-100"></div>
                </div>

                <Link href="/auth" className="block">
                  <Button className="w-full h-14 rounded-2xl bg-[#0052FF] text-white font-bold hover:bg-[#0047e0] transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200">
                    <Mail className="w-5 h-5" />
                    Continue with Email <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>

              <p className="text-[10px] text-slate-400 text-center px-4 leading-relaxed">
                By continuing, you agree to our <span className="text-slate-900 font-bold">Terms of Service</span> and <span className="text-slate-900 font-bold">Privacy Policy</span>.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
