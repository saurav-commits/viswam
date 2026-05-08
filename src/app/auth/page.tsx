
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Loader2, Info, User, Phone } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult, updateProfile } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

export default function AuthPage() {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);
  const recaptchaVerifier = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    if (!auth || !recaptchaContainerRef.current) return;

    // Initialize reCAPTCHA verifier only once
    if (!recaptchaVerifier.current) {
      recaptchaVerifier.current = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
        size: 'invisible',
        callback: () => {
          // reCAPTCHA solved automatically
        },
        'expired-callback': () => {
          toast({
            variant: "destructive",
            title: "ReCAPTCHA Expired",
            description: "Please try again.",
          });
        }
      });
      
      // Pre-render the reCAPTCHA for faster response
      recaptchaVerifier.current.render().catch(err => {
        console.error("Failed to render reCAPTCHA:", err);
      });
    }

    return () => {
      // Avoid clearing too frequently to prevent lag
    };
  }, [auth, toast]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !recaptchaVerifier.current) return;

    setIsLoading(true);
    try {
      const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
      
      // Use the pre-initialized verifier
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
      // Reset reCAPTCHA if it fails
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
    if (!confirmationResult || !auth) return;

    setIsLoading(true);
    try {
      const result = await confirmationResult.confirm(otp);
      
      // Immediately update profile if name was provided
      if (result.user && displayName) {
        await updateProfile(result.user, { displayName });
      }
      
      toast({
        title: "Welcome!",
        description: "Logged in successfully.",
      });
      
      // Force immediate replacement to dashboard
      router.replace('/dashboard');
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

  return (
    <div className="min-h-screen bg-[#12151C] flex flex-col p-6 md:p-16 relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      
      <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-12 relative z-10">
        <ArrowLeft className="w-5 h-5" />
        <span className="font-medium">Back</span>
      </Link>

      <div className="w-full max-w-md space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 relative z-10 mx-auto md:mx-0">
        <div className="space-y-3">
          <h2 className="text-4xl md:text-5xl font-headline font-bold text-white tracking-tight">
            {step === 'phone' ? 'Join the Class' : 'Verify Identity'}
          </h2>
          <p className="text-muted-foreground text-lg">
            {step === 'phone' 
              ? 'Start your journey with Viswam Physics' 
              : `Enter the 6-digit code we just sent you`}
          </p>
        </div>

        <div className="space-y-6">
          {/* Hidden reCAPTCHA container */}
          <div ref={recaptchaContainerRef} className="hidden" />
          
          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-muted-foreground font-semibold uppercase text-[10px] tracking-[0.2em] ml-1">Student Full Name</Label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 group-focus-within:text-primary transition-colors" />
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
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold group-focus-within:text-primary transition-colors">+91</span>
                    <Input 
                      id="phone" 
                      type="tel" 
                      placeholder="9876543210" 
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
                    Verify in seconds. We use standard carrier SMS for authentication.
                  </AlertDescription>
                </div>
              </Alert>

              <Button type="submit" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : 'Continue'}
              </Button>
            </form>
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
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : 'Verify and Open Dashboard'}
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
      </div>
    </div>
  );
}
