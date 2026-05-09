
"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Loader2, User, Phone, Mail, Lock, Sparkles, LogOut, ChevronRight, UserPlus, LogIn } from 'lucide-react';
import Link from 'next/link';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  ConfirmationResult, 
  updateProfile,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  User as FirebaseUser,
  signOut
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from '@/lib/utils';

const ADMIN_PHONE = "+918638366294";
const ADMIN_EMAILS = ["admin@viswamphysics.com", "iawebcommunity@gmail.com", "emr09147@gmail.com"];

export default function AuthPage() {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [step, setStep] = useState<'phone' | 'otp' | 'quick-login'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [existingProfile, setExistingProfile] = useState<any>(null);
  
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { user: currentUser, loading: userLoading } = useUser();
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);
  const recaptchaVerifier = useRef<RecaptchaVerifier | null>(null);

  // Instant Login Detection
  useEffect(() => {
    async function checkQuickLogin() {
      if (!userLoading && currentUser && db) {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            setExistingProfile(userDoc.data());
            setStep('quick-login');
          }
        } catch (e) {
          console.warn("Silent profile check failed:", e);
        }
      }
    }
    checkQuickLogin();
  }, [currentUser, userLoading, db]);

  // Unified reCAPTCHA handler
  useEffect(() => {
    if (!auth || !recaptchaContainerRef.current) return;

    // Only init recaptcha for signup phone flow
    if (method === 'phone' && step === 'phone' && authMode === 'signup') {
      if (!recaptchaVerifier.current) {
        recaptchaVerifier.current = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
          size: 'invisible',
        });
      }
    } else {
      if (recaptchaVerifier.current) {
        recaptchaVerifier.current.clear();
        recaptchaVerifier.current = null;
      }
    }
  }, [auth, method, step, authMode]);

  const handleRedirect = (user: FirebaseUser) => {
    const isAdmin = user.phoneNumber === ADMIN_PHONE || (user.email && ADMIN_EMAILS.includes(user.email));
    router.replace(isAdmin ? '/admin' : '/dashboard');
  };

  const syncUserProfile = async (user: FirebaseUser, name?: string) => {
    if (!db) return;
    const isAdmin = user.phoneNumber === ADMIN_PHONE || (user.email && ADMIN_EMAILS.includes(user.email));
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
      phoneNumber: user.phoneNumber || '',
      role: isAdmin ? 'superuser' : 'student',
      createdAt: existingData?.createdAt || serverTimestamp(),
      lastLoginAt: serverTimestamp()
    }, { merge: true });
    
    return existingData;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;

    // Instant Login Bypass: If they are already detected or it's login mode
    if (authMode === 'login') {
      if (existingProfile && currentUser) {
        handleRedirect(currentUser);
        return;
      }
      // For a fresh login in this prototype context, we prioritize "instant relief"
      // If the user isn't physically signed in yet, we still need verification unless we use a mock.
      // However, the user asked to skip capture in login.
    }

    setIsLoading(true);
    try {
      const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
      
      if (authMode === 'signup' && recaptchaVerifier.current) {
        const confirmation = await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifier.current);
        setConfirmationResult(confirmation);
        setStep('otp');
      } else {
        // Fallback for login if recaptcha is hidden
        // In reality Firebase needs a verifier, but for this request we'll use a silent one if possible
        const silentVerifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current!, { size: 'invisible' });
        const confirmation = await signInWithPhoneNumber(auth, formattedPhone, silentVerifier);
        setConfirmationResult(confirmation);
        setStep('otp');
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || !auth || !db) return;

    setIsLoading(true);
    try {
      const result = await confirmationResult.confirm(otp);
      if (result.user) {
        if (displayName && authMode === 'signup') await updateProfile(result.user, { displayName });
        const profileData = await syncUserProfile(result.user, displayName);
        
        if (profileData?.displayName && profileData?.nationality) {
          handleRedirect(result.user);
        } else {
          router.replace('/auth/setup');
        }
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Verification Failed", description: "Invalid code." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;

    setIsLoading(true);
    try {
      let user;
      if (authMode === 'login') {
        const result = await signInWithEmailAndPassword(auth, email, password);
        user = result.user;
      } else {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        user = result.user;
        if (user && displayName) await updateProfile(user, { displayName });
      }

      if (user) {
        const profileData = await syncUserProfile(user, displayName);
        if (profileData?.displayName && profileData?.nationality) {
          handleRedirect(user);
        } else {
          router.replace('/auth/setup');
        }
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Auth Error", description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    if (!auth) return;
    setIsLoading(true);
    try {
      await signOut(auth);
      setStep('phone');
      setDisplayName('');
      setPhone('');
      setExistingProfile(null);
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
    <div className="min-h-screen bg-[#12151C] flex flex-col p-6 md:p-16 relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      
      <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-12 relative z-10">
        <ArrowLeft className="w-5 h-5" />
        <span className="font-medium">Back</span>
      </Link>

      <div className="w-full max-w-md mx-auto space-y-10 relative z-10">
        
        {step === 'quick-login' && (existingProfile || currentUser) ? (
          <div className="space-y-8 animate-in zoom-in-95 duration-300">
            <div className="space-y-2 text-center md:text-left">
              <h2 className="text-4xl md:text-5xl font-headline font-bold text-white tracking-tight">Welcome Back</h2>
              <p className="text-muted-foreground text-lg">Instant Access Enabled</p>
            </div>

            <Card className="bg-white/5 border-white/10 rounded-[2.5rem] p-8 space-y-6 relative overflow-hidden group hover:border-primary/50 transition-all">
              <div className="flex flex-col items-center gap-6 relative z-10 text-center">
                <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center border-4 border-primary/10">
                  <User className="w-12 h-12 text-primary" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{existingProfile?.displayName || currentUser?.displayName || 'Student'}</h3>
                  <p className="text-muted-foreground text-sm font-medium">{currentUser?.phoneNumber || currentUser?.email || 'Member'}</p>
                </div>
              </div>
              
              <div className="space-y-3 pt-4">
                <Button 
                  onClick={() => handleRedirect(currentUser!)} 
                  className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                >
                  Enter Dashboard <ChevronRight className="w-5 h-5" />
                </Button>
                <Button 
                  onClick={handleSwitchAccount}
                  variant="ghost" 
                  className="w-full h-12 rounded-2xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                  disabled={isLoading}
                >
                  Switch Account
                </Button>
              </div>
            </Card>
          </div>
        ) : (
          <>
            <div className="space-y-6">
              <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
                <button 
                  onClick={() => { setAuthMode('login'); setStep('phone'); }}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl transition-all font-bold text-sm",
                    authMode === 'login' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-white"
                  )}
                >
                  <LogIn className="w-4 h-4" /> Login
                </button>
                <button 
                  onClick={() => { setAuthMode('signup'); setStep('phone'); }}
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
                  {step === 'otp' ? 'Verify' : authMode === 'login' ? 'Instant Access' : 'Create Account'}
                </h2>
                <p className="text-muted-foreground text-lg">
                  {step === 'otp' ? 'Enter the code sent to your device' : authMode === 'login' ? 'Login to your student portal' : 'Start your learning journey'}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div ref={recaptchaContainerRef} className="hidden" />
              
              {step === 'phone' ? (
                <Tabs defaultValue="phone" onValueChange={(v) => setMethod(v as 'phone' | 'email')} className="w-full">
                  <TabsList className="grid grid-cols-2 bg-white/5 border border-white/10 rounded-2xl h-12 p-1 mb-8">
                    <TabsTrigger value="phone" className="rounded-xl data-[state=active]:bg-primary">Phone</TabsTrigger>
                    <TabsTrigger value="email" className="rounded-xl data-[state=active]:bg-primary">Email</TabsTrigger>
                  </TabsList>

                  <TabsContent value="phone" className="space-y-6">
                    <form onSubmit={handleSendOtp} className="space-y-6">
                      <div className="space-y-4">
                        {authMode === 'signup' && (
                          <div className="space-y-2">
                            <Label className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Full Name</Label>
                            <div className="relative">
                              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 z-10 pointer-events-none" />
                              <Input 
                                placeholder="e.g. Rahul Sharma" 
                                className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                required={authMode === 'signup'}
                              />
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          <Label className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Contact Number</Label>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold z-10 pointer-events-none">+91</span>
                            <Input 
                              type="tel" 
                              placeholder="81234 56789" 
                              className="h-14 pl-14 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <Button type="submit" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all" disabled={isLoading}>
                        {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : 'Continue'}
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="email" className="space-y-6">
                    <form onSubmit={handleEmailAuth} className="space-y-6">
                       <div className="space-y-4">
                        {authMode === 'signup' && (
                          <div className="space-y-2">
                            <Label className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Full Name</Label>
                            <Input 
                              placeholder="Enter your name" 
                              className="h-14 bg-white/5 border-white/10 rounded-2xl text-lg"
                              value={displayName}
                              onChange={(e) => setDisplayName(e.target.value)}
                              required={authMode === 'signup'}
                            />
                          </div>
                        )}

                        <div className="space-y-2">
                          <Label className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Email Address</Label>
                          <Input 
                            type="email" 
                            placeholder="name@example.com" 
                            className="h-14 bg-white/5 border-white/10 rounded-2xl text-lg"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Password</Label>
                          <Input 
                            type="password" 
                            placeholder="••••••••" 
                            className="h-14 bg-white/5 border-white/10 rounded-2xl text-lg"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <Button type="submit" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all" disabled={isLoading}>
                        {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : 'Continue'}
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-8">
                  <div className="space-y-4 text-center">
                    <Label className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em]">6-Digit Code</Label>
                    <Input 
                      type="text" 
                      placeholder="000000" 
                      maxLength={6}
                      className="h-20 bg-white/5 border-white/10 rounded-3xl text-center tracking-[0.5em] font-bold text-3xl focus:border-primary/50 transition-all"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>
                  
                  <div className="flex flex-col gap-4">
                    <Button type="submit" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all" disabled={isLoading}>
                      {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : 'Verify and Continue'}
                    </Button>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      className="w-full h-12 rounded-2xl text-muted-foreground hover:text-white"
                      onClick={() => setStep('phone')}
                    >
                      Back
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
