
"use client";

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { ArrowRight, Chrome, GraduationCap, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, useFirestore, useDoc } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export default function GreetPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const db = useFirestore();
  const { user, loading: authLoading } = useUser();
  const landingGraphic = PlaceHolderImages.find(img => img.id === 'landing-graphic') || PlaceHolderImages[0];

  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  useEffect(() => {
    // REDIRECTION PROTOCOL
    if (!authLoading && !profileLoading && user && profile) {
      const role = (profile as any).role || 'student';
      const isBanned = (profile as any).banned || false;

      if (isBanned) {
        toast({ variant: "destructive", title: "Access Revoked", description: "Your account is currently sanctioned." });
        return;
      }

      // Automatically branch based on database role
      if (role === 'admin' || role === 'superadmin' || role === 'teacher') {
        router.replace('/admin');
      } else {
        router.replace('/dashboard');
      }
    }
  }, [user, authLoading, profileLoading, profile, router, toast]);

  const handleGoogleSignIn = async () => {
    if (!auth || !db) return;
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;
      
      const userRef = doc(db, 'users', firebaseUser.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: firebaseUser.uid,
          email: firebaseUser.email?.toLowerCase() || '',
          displayName: firebaseUser.displayName || 'Student',
          photoUrl: firebaseUser.photoURL || '',
          role: 'student',
          approved: true,
          banned: false,
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp()
        });
      } else {
        await setDoc(userRef, { lastLoginAt: serverTimestamp() }, { merge: true });
      }

      // Redirection is handled by the useEffect above once profile loads
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sign In Failed",
        description: error.message,
      });
    }
  };

  if (authLoading || (user && profileLoading)) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Establishing Identity Link</p>
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-background flex flex-col items-center justify-center p-4 md:p-12 relative overflow-hidden text-foreground font-body">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center justify-center gap-6 md:gap-10 text-center">
        <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-700">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-headline font-black leading-none tracking-tighter text-foreground italic uppercase">
            Viswam Physics
          </h1>
          <div className="flex items-center justify-center gap-3">
             <div className="h-[1px] w-8 bg-primary/30" />
             <p className="text-primary font-black uppercase tracking-[0.4em] text-[10px] md:text-xs">
               Academy of Excellence
             </p>
             <div className="h-[1px] w-8 bg-primary/30" />
          </div>
        </div>

        <div className="relative w-48 h-48 md:w-64 md:h-64 lg:w-72 lg:h-72 animate-in zoom-in-95 duration-1000 my-4 flex items-center justify-center">
          <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl opacity-20 animate-pulse" />
          <Image 
            src={landingGraphic.imageUrl} 
            alt="Viswam Physics Logo" 
            width={288}
            height={288}
            className="object-contain relative z-10 transition-opacity duration-300" 
            priority
            unoptimized
          />
        </div>

        <div className="w-full max-w-xs md:max-w-sm space-y-4 md:space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex flex-col gap-3">
            <Button 
              onClick={handleGoogleSignIn}
              variant="outline"
              className="w-full h-14 rounded-full bg-card border border-border text-foreground font-black uppercase tracking-widest text-[10px] md:text-xs hover:bg-secondary transition-all flex items-center justify-center gap-3 shadow-sm group"
            >
              <Chrome className="w-5 h-5 md:w-6 md:h-6 text-primary group-hover:scale-110 transition-transform" />
              Continue with Google
            </Button>

            <Link href="/auth" className="block w-full">
              <Button className="w-full h-14 rounded-full bg-primary text-white font-black uppercase tracking-widest text-[10px] md:text-xs hover:bg-primary/90 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-primary/20 group">
                <GraduationCap className="w-4 h-4 md:w-5 md:h-5 group-hover:scale-110 transition-transform" />
                Login to Hub <ArrowRight className="w-3 h-3 md:w-4 md:h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
          
          <div className="space-y-3 pt-4">
            <p className="text-[9px] md:text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
              Secured by <span className="text-primary">Viswam Durable Hub v2.0</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
