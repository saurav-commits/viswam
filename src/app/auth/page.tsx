
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Loader2, Info, User } from 'lucide-react';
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

    if (!recaptchaVerifier.current) {
      recaptchaVerifier.current = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
        size: 'invisible',
        callback: () => {
          // reCAPTCHA solved
        }
      });
    }

    return () => {
      if (recaptchaVerifier.current) {
        recaptchaVerifier.current.clear();
        recaptchaVerifier.current = null;
      }
    };
  }, [auth]);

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
        description: `A 6-digit code has been sent to ${formattedPhone}`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to send OTP. Please try again.",
      });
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
      if (result.user && displayName) {
        await updateProfile(result.user, { displayName });
      }
      toast({
        title: "Success",
        description: "Successfully logged in!",
      });
      router.push('/dashboard');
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
    <div className="min-h-screen bg-[#12151C] flex flex-col p-8 md:p-16 relative">
      <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-12">
        <ArrowLeft className="w-5 h-5" />
        <span>Back</span>
      </Link>

      <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="space-y-2">
          <h2 className="text-4xl font-headline font-bold text-white tracking-tight">
            {step === 'phone' ? 'Login or Signup' : 'Verify Code'}
          </h2>
          <p className="text-muted-foreground">
            {step === 'phone' 
              ? 'Enter your details to get started' 
              : `Enter the 6-digit code sent to ${phone}`}
          </p>
        </div>

        <div className="space-y-6">
          <div ref={recaptchaContainerRef} />
          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="name" className="text-muted-foreground font-medium uppercase text-xs tracking-wider">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input 
                    id="name" 
                    type="text" 
                    placeholder="John Doe" 
                    className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="phone" className="text-muted-foreground font-medium uppercase text-xs tracking-wider">Phone Number</Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">+91</span>
                  <Input 
                    id="phone" 
                    type="tel" 
                    placeholder="9876543210" 
                    className="pl-14 h-14 bg-white/5 border-white/10 rounded-2xl text-lg focus:border-primary/50 transition-all"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <Alert className="bg-primary/10 border-primary/20 rounded-2xl p-4">
                <Info className="h-5 w-5 text-primary" />
                <AlertDescription className="text-primary text-sm font-medium">
                  We'll send a 6 digit code to you! <br />
                  <span className="text-primary/70 font-normal">You will be done in no time, keep up the great work!</span>
                </AlertDescription>
              </Alert>

              <Button type="submit" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-lg shadow-primary/20 transition-all" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : 'Continue'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="otp" className="text-muted-foreground font-medium uppercase text-xs tracking-wider">Verification Code</Label>
                <Input 
                  id="otp" 
                  type="text" 
                  placeholder="000000" 
                  maxLength={6}
                  className="h-16 bg-white/5 border-white/10 rounded-2xl text-center tracking-[0.5em] font-bold text-2xl focus:border-primary/50 transition-all"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </div>
              
              <div className="flex flex-col gap-4">
                <Button type="submit" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-lg shadow-primary/20 transition-all" disabled={isLoading}>
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : 'Verify and Login'}
                </Button>
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="w-full h-12 rounded-2xl text-muted-foreground hover:text-white"
                  onClick={() => setStep('phone')}
                >
                  Change Details
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
