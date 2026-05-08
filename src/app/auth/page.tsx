
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Loader2, Info } from 'lucide-react';
import Link from 'next/link';

export default function AuthPage() {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
    }, 1500);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push('/dashboard');
    }, 1500);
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
              ? 'Enter your phone number in order to get started' 
              : `Enter the 6-digit code sent to ${phone}`}
          </p>
        </div>

        <div className="space-y-6">
          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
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
                  Change Phone Number
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
