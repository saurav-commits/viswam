
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  ArrowLeft, 
  Loader2, 
  Mail, 
  Lock, 
  UserPlus, 
  LogIn, 
  Sparkles,
  Chrome
} from 'lucide-react';
import Link from 'next/link';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function AuthPage() {
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { user: currentUser, loading: userLoading } = useUser();

  const getRedirectPath = (email: string | null) => {
    const isAdmin = email && ADMIN_EMAILS.includes(email.toLowerCase());
    return isAdmin ? '/admin' : '/dashboard';
  };

  useEffect(() => {
    if (currentUser && !userLoading) {
      router.replace(getRedirectPath(currentUser.email));
    }
  }, [currentUser, userLoading, router]);

  const syncUserProfile = async (user: FirebaseUser, name?: string) => {
    if (!db) return;
    const isAdmin = user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
    const userRef = doc(db, 'users', user.uid);
    let existingData = null;
    
    try {
      const userSnap = await getDoc(userRef);
      existingData = userSnap.data();
    } catch (e) {
      console.warn("Could not fetch existing profile data.");
    }

    const finalName = name || existingData?.displayName || user.displayName || 'Student';

    await setDoc(userRef, {
      uid: user.uid,
      email: user.email || '',
      displayName: finalName,
      role: isAdmin ? 'superuser' : 'student',
      createdAt: existingData?.createdAt || serverTimestamp(),
      lastLoginAt: serverTimestamp()
    }, { merge: true });
    
    return existingData;
  };

  const handleGoogleSignIn = async () => {
    if (!auth || !db) return;
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await syncUserProfile(result.user);
      const path = getRedirectPath(result.user.email);
      console.log(`[Google Auth] Success: ${result.user.email}, Path: ${path}`);
      router.replace(path);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Sign In Failed", description: error.message });
      setIsLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;

    setIsLoading(true);
    try {
      if (authMode === 'login') {
        const result = await signInWithEmailAndPassword(auth, email, password);
        await syncUserProfile(result.user);
        const path = getRedirectPath(result.user.email);
        console.log(`[Email Login] Success: ${result.user.email}, Path: ${path}`);
        router.replace(path);
      } else if (authMode === 'signup') {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        if (result.user && displayName) {
          await updateProfile(result.user, { displayName });
        }
        await syncUserProfile(result.user, displayName);
        router.replace('/auth/setup');
      } else {
        await sendPasswordResetEmail(auth, email);
        toast({
          title: "Email Sent",
          description: "Password reset link has been sent to your email.",
        });
        setAuthMode('login');
      }
    } catch (error: any) {
      let message = "An error occurred. Please try again.";
      if (error.code === 'auth/user-not-found') message = "No account found with this email.";
      if (error.code === 'auth/wrong-password') message = "Incorrect password.";
      if (error.code === 'auth/invalid-email') message = "Invalid email format.";
      if (error.code === 'auth/weak-password') message = "Password should be at least 6 characters.";
      if (error.code === 'auth/email-already-in-use') message = "Email is already registered.";
      
      toast({ variant: "destructive", title: "Authentication Error", description: message });
    } finally {
      setIsLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-[#12151C] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#12151C] flex flex-col p-6 md:p-16 relative overflow-hidden text-white font-body">
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      
      <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-12 relative z-10">
        <ArrowLeft className="w-5 h-5" />
        <span className="font-medium">Back to Home</span>
      </Link>

      <div className="w-full max-w-md mx-auto space-y-8 relative z-10">
        <div className="space-y-6">
          <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
            <button 
              onClick={() => setAuthMode('login')}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl transition-all font-bold text-sm",
                authMode === 'login' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >
              <LogIn className="w-4 h-4" /> Login
            </button>
            <button 
              onClick={() => setAuthMode('signup')}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl transition-all font-bold text-sm",
                authMode === 'signup' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >
              <UserPlus className="w-4 h-4" /> Sign Up
            </button>
          </div>

          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-4xl md:text-5xl font-headline font-bold text-white tracking-tight">
              {authMode === 'login' ? 'Welcome Back' : authMode === 'signup' ? 'Create Account' : 'Reset Password'}
            </h2>
            <p className="text-muted-foreground text-lg">
              {authMode === 'login' ? 'Enter your credentials to continue' : authMode === 'signup' ? 'Start your physics journey' : 'Enter your email to receive a link'}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <Button 
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            variant="outline"
            className="w-full h-14 rounded-2xl border-white/10 bg-white/5 text-white hover:bg-white/10 font-bold flex items-center justify-center gap-3 transition-all"
          >
            <Chrome className="w-5 h-5 text-primary" />
            Continue with Google
          </Button>

          <div className="relative py-2 flex items-center">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="flex-shrink mx-4 text-[10px] text-muted-foreground font-bold uppercase">or email</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            <div className="space-y-4">
              {authMode === 'signup' && (
                <div className="space-y-2">
                  <Label className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Full Name</Label>
                  <div className="relative">
                    <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 z-10 pointer-events-none" />
                    <Input 
                      placeholder="e.g. Rahul Sharma" 
                      className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all text-white"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      required={authMode === 'signup'}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 z-10 pointer-events-none" />
                  <Input 
                    type="email"
                    placeholder="name@example.com" 
                    className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all text-white"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              {authMode !== 'forgot' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <Label className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em]">Password</Label>
                    {authMode === 'login' && (
                      <button 
                        type="button" 
                        onClick={() => setAuthMode('forgot')}
                        className="text-[10px] font-bold text-primary hover:underline uppercase tracking-wider"
                      >
                        Forgot?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 z-10 pointer-events-none" />
                    <Input 
                      type="password"
                      placeholder="••••••••" 
                      className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all text-white"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required={authMode !== 'forgot'}
                    />
                  </div>
                </div>
              )}
            </div>

            <Button type="submit" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all" disabled={isLoading}>
              {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : authMode === 'login' ? 'Login' : authMode === 'signup' ? 'Create Account' : 'Send Reset Link'}
            </Button>

            {authMode === 'forgot' && (
              <Button 
                type="button" 
                variant="ghost" 
                className="w-full h-12 rounded-2xl text-muted-foreground"
                onClick={() => setAuthMode('login')}
              >
                Back to Login
              </Button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
