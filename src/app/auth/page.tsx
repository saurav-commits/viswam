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
  Chrome,
  AlertCircle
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
import { rateLimiter, logSecurityEvent, sanitizeInput } from '@/lib/security';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function AuthPage() {
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  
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

    const finalName = sanitizeInput(name || existingData?.displayName || user.displayName || 'Student');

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
    
    const rl = rateLimiter.check('google_login', 3, 300000);
    if (!rl.allowed) {
      toast({ variant: "destructive", title: "Too many attempts", description: "Please wait 5 minutes before trying again." });
      return;
    }

    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await syncUserProfile(result.user);
      const path = getRedirectPath(result.user.email);
      router.replace(path);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Sign In Failed", description: error.message });
      setIsLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;

    // Rate Limiting
    const rl = rateLimiter.check('auth_attempt', 10, 60000);
    if (!rl.allowed) {
      toast({ variant: "destructive", title: "Rate Limit Exceeded", description: "Please slow down and try again in a minute." });
      logSecurityEvent(db, { type: 'brute_force_attempt', details: `Rate limit hit for email: ${email}`, severity: 'medium' });
      return;
    }

    if (failedAttempts >= 5) {
      toast({ variant: "destructive", title: "Account Temporarily Locked", description: "Too many failed attempts. Please reset your password or try later." });
      return;
    }

    setIsLoading(true);
    try {
      if (authMode === 'login') {
        const result = await signInWithEmailAndPassword(auth, email, password);
        await syncUserProfile(result.user);
        setFailedAttempts(0);
        const path = getRedirectPath(result.user.email);
        router.replace(path);
      } else if (authMode === 'signup') {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        if (result.user && displayName) {
          await updateProfile(result.user, { displayName: sanitizeInput(displayName) });
        }
        await syncUserProfile(result.user, displayName);
        router.replace('/auth/setup');
      } else {
        await sendPasswordResetEmail(auth, email);
        toast({ title: "Email Sent", description: "Check your inbox for a reset link." });
        setAuthMode('login');
      }
    } catch (error: any) {
      setFailedAttempts(prev => prev + 1);
      let message = "An error occurred. Please try again.";
      if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        message = "Incorrect email or password.";
        logSecurityEvent(db, { type: 'brute_force_attempt', details: `Failed login attempt for: ${email}`, severity: 'low' });
      }
      toast({ variant: "destructive", title: "Authentication Error", description: message });
    } finally {
      setIsLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-background flex flex-col p-4 md:p-8 relative overflow-hidden text-foreground font-body">
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-center gap-4 md:gap-8 relative z-10">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors self-start">
          <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
          <span className="font-medium text-sm">Back to Home</span>
        </Link>

        <div className="space-y-4 md:space-y-6">
          <div className="flex bg-secondary p-1 rounded-xl md:rounded-2xl border border-border">
            <button onClick={() => setAuthMode('login')} className={cn("flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg md:rounded-xl transition-all font-bold text-xs md:text-sm", authMode === 'login' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-foreground")}>
              <LogIn className="w-3.5 h-3.5 md:w-4 md:h-4" /> Login
            </button>
            <button onClick={() => setAuthMode('signup')} className={cn("flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg md:rounded-xl transition-all font-bold text-xs md:text-sm", authMode === 'signup' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-foreground")}>
              <UserPlus className="w-3.5 h-3.5 md:w-4 md:h-4" /> Sign Up
            </button>
          </div>

          <div className="space-y-1 text-center md:text-left px-2">
            <h2 className="text-3xl md:text-5xl font-headline font-bold text-foreground tracking-tight">
              {authMode === 'login' ? 'Welcome Back' : authMode === 'signup' ? 'Create Account' : 'Reset Password'}
            </h2>
          </div>
        </div>

        {failedAttempts > 2 && (
          <div className="p-3 md:p-4 bg-destructive/10 border border-destructive/20 rounded-xl md:rounded-2xl flex items-center gap-3 text-destructive text-[11px] md:text-sm font-bold">
            <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />
            <span>Multiple failed attempts. Be careful!</span>
          </div>
        )}

        <div className="space-y-4 md:space-y-6">
          <Button onClick={handleGoogleSignIn} disabled={isLoading} variant="outline" className="w-full h-12 md:h-14 rounded-xl md:rounded-2xl border-border bg-card text-foreground hover:bg-accent font-bold flex items-center justify-center gap-3 transition-all">
            <Chrome className="w-4 h-4 md:w-5 md:h-5 text-primary" />
            Continue with Google
          </Button>

          <div className="relative py-1 flex items-center">
            <div className="flex-grow border-t border-border"></div>
            <span className="flex-shrink mx-4 text-[9px] md:text-[10px] text-muted-foreground font-bold uppercase">or email</span>
            <div className="flex-grow border-t border-border"></div>
          </div>

          <form onSubmit={handleAuth} className="space-y-4 md:space-y-6">
            <div className="space-y-3 md:space-y-4">
              {authMode === 'signup' && (
                <div className="space-y-1 md:space-y-2">
                  <Label className="text-muted-foreground font-semibold uppercase text-[9px] md:text-[10px] tracking-[0.2em] ml-1">Full Name</Label>
                  <Input 
                    placeholder="e.g. Rahul Sharma" 
                    className="h-12 md:h-14 bg-card border-border rounded-xl md:rounded-2xl text-base md:text-lg focus:border-primary/50 transition-all"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required={authMode === 'signup'}
                  />
                </div>
              )}

              <div className="space-y-1 md:space-y-2">
                <Label className="text-muted-foreground font-semibold uppercase text-[9px] md:text-[10px] tracking-[0.2em] ml-1">Email Address</Label>
                <Input 
                  type="email"
                  placeholder="name@example.com" 
                  className="h-12 md:h-14 bg-card border-border rounded-xl md:rounded-2xl text-base md:text-lg focus:border-primary/50 transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {authMode !== 'forgot' && (
                <div className="space-y-1 md:space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <Label className="text-muted-foreground font-semibold uppercase text-[9px] md:text-[10px] tracking-[0.2em]">Password</Label>
                    {authMode === 'login' && (
                      <button type="button" onClick={() => setAuthMode('forgot')} className="text-[9px] md:text-[10px] font-bold text-primary hover:underline uppercase tracking-wider">Forgot?</button>
                    )}
                  </div>
                  <Input 
                    type="password"
                    placeholder="••••••••" 
                    className="h-12 md:h-14 bg-card border-border rounded-xl md:rounded-2xl text-base md:text-lg focus:border-primary/50 transition-all"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required={authMode !== 'forgot'}
                  />
                </div>
              )}
            </div>

            <Button type="submit" className="w-full h-12 md:h-14 rounded-xl md:rounded-2xl bg-primary text-white font-bold text-base md:text-lg shadow-xl shadow-primary/20 hover:scale-[1.01] active:scale-[0.98] transition-all" disabled={isLoading}>
              {isLoading ? <Loader2 className="w-5 h-5 md:w-6 md:h-6 animate-spin mr-2" /> : authMode === 'login' ? 'Login' : authMode === 'signup' ? 'Create Account' : 'Send Reset Link'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
