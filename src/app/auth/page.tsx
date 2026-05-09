
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Loader2, Info, User, Phone, Mail, Lock, Sparkles, LogOut, ChevronRight } from 'lucide-react';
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

  useEffect(() => {
    async function checkQuickLogin() {
      if (!userLoading && currentUser && db) {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          setExistingProfile(userDoc.data());
          setStep('quick-login');
        } else {
          setStep('phone');
        }
      }
    }
    checkQuickLogin();
  }, [currentUser, userLoading, db]);

  useEffect(() => {
    if (!auth || !recaptchaContainerRef.current) return;

    if (!recaptchaVerifier.current && method === 'phone' && step === 'phone') {
      recaptchaVerifier.current = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
        size: 'invisible',
        callback: () => {},
        'expired-callback': () => {
          toast({
            variant: "destructive",
            title: "ReCAPTCHA Expired",
            description: "Please try again.",
          });
        }
      });
      
      recaptchaVerifier.current.render().catch(err => {
        console.error("Failed to render reCAPTCHA:", err);
      });
    }
  }, [auth, toast, method, step]);

  const handleRedirect = async (user: FirebaseUser) => {
    if (!db) return;
    const isAdmin = user.phoneNumber === ADMIN_PHONE || (user.email && ADMIN_EMAILS.includes(user.email));
    
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const userData = userDoc.data();
    
    if (isAdmin) {
      router.replace('/admin');
    } else if (userData?.displayName && userData?.nationality) {
      router.replace('/dashboard');
    } else {
      router.replace('/auth/setup');
    }
  };

  const syncUserProfile = async (user: FirebaseUser, name?: string) => {
    if (!db) return;
    const isAdmin = user.phoneNumber === ADMIN_PHONE || (user.email && ADMIN_EMAILS.includes(user.email));
    
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    const existingData = userSnap.data();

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
    
    return finalName;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !recaptchaVerifier.current) return;

    setIsLoading(true);
    try {
      const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifier.current);
      setConfirmationResult(confirmation);
      setStep('otp');
      toast({
        title: "OTP Sent",
        description: `Verification code sent to ${formattedPhone}`,
      });
    } catch (error: any) {
      console.error("Auth Error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to send OTP. Please try again.",
      });
      if (recaptchaVerifier.current) {
        recaptchaVerifier.current.clear();
        recaptchaVerifier.current = null;
      }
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
        if (displayName) {
          await updateProfile(result.user, { displayName });
        }
        await syncUserProfile(result.user, displayName);
        
        // Instant check for existing user to show Welcome Back card
        const userDoc = await getDoc(doc(db, 'users', result.user.uid));
        const userData = userDoc.data();
        
        if (userData?.displayName && userData?.nationality) {
          setExistingProfile(userData);
          setStep('quick-login');
        } else {
          handleRedirect(result.user);
        }
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Verification Failed",
        description: "The code you entered is invalid. Please try again.",
      });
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
      try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        user = result.user;
        toast({ title: "Welcome back!", description: "Logged in successfully." });
      } catch (signInError: any) {
        if (signInError.code === 'auth/user-not-found' || signInError.code === 'auth/invalid-credential') {
          try {
            const result = await createUserWithEmailAndPassword(auth, email, password);
            user = result.user;
            if (user && displayName) {
              await updateProfile(user, { displayName });
            }
            toast({ title: "Account Created", description: "Welcome to Viswam Physics!" });
          } catch (signUpError: any) {
            if (signUpError.code === 'auth/email-already-in-use') {
              throw new Error("Incorrect password for this existing account.");
            }
            throw signUpError;
          }
        } else {
          throw signInError;
        }
      }
      if (user) {
        await syncUserProfile(user, displayName);
        
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const userData = userDoc.data();
        
        if (userData?.displayName && userData?.nationality) {
          setExistingProfile(userData);
          setStep('quick-login');
        } else {
          handleRedirect(user);
        }
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: error.message || "Failed to sign in. Please check your credentials.",
      });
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

      <div className="w-full max-w-md space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 relative z-10 mx-auto md:mx-0">
        
        {step === 'quick-login' && currentUser ? (
          <div className="space-y-8 animate-in zoom-in-95 duration-500">
            <div className="space-y-2 text-center md:text-left">
              <h2 className="text-4xl md:text-5xl font-headline font-bold text-white tracking-tight">Welcome Back</h2>
              <p className="text-muted-foreground text-lg">Confirm your profile to continue</p>
            </div>

            <Card className="bg-white/5 border-white/10 rounded-[2.5rem] p-8 space-y-6 relative overflow-hidden group hover:border-primary/50 transition-all">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl -mr-16 -mt-16" />
              <div className="flex flex-col items-center gap-6 relative z-10">
                <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center border-4 border-primary/10">
                  <User className="w-12 h-12 text-primary" />
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-white">{existingProfile?.displayName || currentUser.displayName || 'Student'}</h3>
                  <p className="text-muted-foreground text-sm font-medium">{currentUser.email || currentUser.phoneNumber || 'Member'}</p>
                </div>
              </div>
              
              <div className="space-y-3 pt-4">
                <Button 
                  onClick={() => handleRedirect(currentUser)} 
                  className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                >
                  Continue to Dashboard <ChevronRight className="w-5 h-5" />
                </Button>
                <Button 
                  onClick={handleSwitchAccount}
                  variant="ghost" 
                  className="w-full h-12 rounded-2xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all flex items-center justify-center gap-2"
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                  Switch Account
                </Button>
              </div>
            </Card>
          </div>
        ) : (
          <>
            <div className="space-y-3 text-center md:text-left">
              <h2 className="text-4xl md:text-5xl font-headline font-bold text-white tracking-tight">
                {step === 'otp' ? 'Verify Identity' : 'Login or Signup'}
              </h2>
              <p className="text-muted-foreground text-lg">
                {step === 'otp' 
                  ? `Enter the 6-digit code we just sent you`
                  : 'Join the Viswam Physics community'}
              </p>
            </div>

            <div className="space-y-6">
              <div ref={recaptchaContainerRef} className="hidden" />
              
              {step === 'phone' ? (
                <Tabs defaultValue="phone" onValueChange={(v) => setMethod(v as 'phone' | 'email')} className="w-full">
                  <TabsList className="grid grid-cols-2 bg-white/5 border border-white/10 rounded-2xl h-12 p-1 mb-8">
                    <TabsTrigger value="phone" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Phone</TabsTrigger>
                    <TabsTrigger value="email" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Email</TabsTrigger>
                  </TabsList>

                  <TabsContent value="phone" className="space-y-6">
                    <form onSubmit={handleSendOtp} className="space-y-6">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="name" className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Full Name</Label>
                          <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 group-focus-within:text-primary transition-colors z-10 pointer-events-none" />
                            <Input 
                              id="name" 
                              type="text" 
                              placeholder="e.g. Rahul Sharma" 
                              className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all focus:ring-4 focus:ring-primary/10"
                              value={displayName}
                              onChange={(e) => setDisplayName(e.target.value)}
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="phone" className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Contact Number</Label>
                          <div className="relative group">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold group-focus-within:text-primary transition-colors pointer-events-none z-10">+91</span>
                            <Input 
                              id="phone" 
                              type="tel" 
                              placeholder="12345678910" 
                              className="h-14 pl-14 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all focus:ring-4 focus:ring-primary/10"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <Alert className="bg-primary/10 border-primary/20 rounded-2xl p-5 border-dashed">
                        <div className="flex gap-4">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                            <Info className="h-5 w-5 text-primary" />
                          </div>
                          <AlertDescription className="text-primary text-sm font-medium leading-relaxed">
                            Verification required. We'll send an OTP to confirm your identity and secure your account.
                          </AlertDescription>
                        </div>
                      </Alert>

                      <Button type="submit" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all" disabled={isLoading}>
                        {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : 'Continue'}
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="email" className="space-y-6">
                    <form onSubmit={handleEmailAuth} className="space-y-6">
                       <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="email-name" className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Full Name</Label>
                          <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 group-focus-within:text-primary transition-colors z-10 pointer-events-none" />
                            <Input 
                              id="email-name" 
                              type="text" 
                              placeholder="Enter your name" 
                              className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all focus:ring-4 focus:ring-primary/10"
                              value={displayName}
                              onChange={(e) => setDisplayName(e.target.value)}
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email" className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Email Address</Label>
                          <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 group-focus-within:text-primary transition-colors z-10 pointer-events-none" />
                            <Input 
                              id="email" 
                              type="email" 
                              placeholder="name@example.com" 
                              className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all focus:ring-4 focus:ring-primary/10"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="password" className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Password</Label>
                          <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 group-focus-within:text-primary transition-colors z-10 pointer-events-none" />
                            <Input 
                              id="password" 
                              type="password" 
                              placeholder="••••••••" 
                              className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all focus:ring-4 focus:ring-primary/10"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <Alert className="bg-primary/10 border-primary/20 rounded-2xl p-5 border-dashed">
                        <div className="flex gap-4">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                            <Sparkles className="h-5 w-5 text-primary" />
                          </div>
                          <AlertDescription className="text-primary text-sm font-medium leading-relaxed">
                            New accounts are created automatically upon your first successful login.
                          </AlertDescription>
                        </div>
                      </Alert>

                      <Button type="submit" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all" disabled={isLoading}>
                        {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : 'Continue'}
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-8">
                  <div className="space-y-4 text-center">
                    <Label htmlFor="otp" className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em]">Enter 6-Digit Code</Label>
                    <Input 
                      id="otp" 
                      type="text" 
                      placeholder="000000" 
                      maxLength={6}
                      className="h-20 bg-white/5 border-white/10 rounded-3xl text-center tracking-[0.5em] font-bold text-3xl focus:border-primary/50 transition-all focus:ring-4 focus:ring-primary/10"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>
                  
                  <div className="flex flex-col gap-4">
                    <Button type="submit" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all" disabled={isLoading}>
                      {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : 'Verify and Continue'}
                    </Button>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      className="w-full h-12 rounded-2xl text-muted-foreground hover:text-white hover:bg-white/5"
                      onClick={() => setStep('phone')}
                    >
                      Edit Details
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
