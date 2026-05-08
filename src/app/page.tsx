"use client";

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { MessageCircle, Phone, ArrowUpRight } from 'lucide-react';

export default function GreetPage() {
  const landingGraphic = PlaceHolderImages.find(img => img.id === 'landing-graphic') || PlaceHolderImages[0];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-6 md:p-12 relative overflow-hidden text-slate-900 font-body">
      {/* Background Orbs for better desktop scaling */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-6xl flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-24">
        
        {/* Left/Top Section: Brand & Welcome */}
        <div className="w-full max-w-sm lg:max-w-lg space-y-8 text-center lg:text-left animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline font-bold leading-tight tracking-tight text-slate-900">
              Welcome to<br />
              <span className="text-primary">Viswam Physics</span>
            </h1>
            <p className="text-slate-500 text-base md:text-lg font-medium max-w-md mx-auto lg:mx-0">
              Start your journey to mastering physics with personalized AI insights and expert-led sessions.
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

        {/* Right/Bottom Section: Auth Options */}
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

          <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 space-y-6">
            <div className="text-center space-y-1">
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">Get Started</p>
              <h2 className="text-xl font-bold text-slate-900">Sign in to continue</h2>
            </div>

            <div className="space-y-3">
              <Button className="w-full h-14 rounded-2xl bg-[#25D366] text-white font-bold hover:bg-[#1fb355] transition-all flex items-center justify-center gap-3 border-none shadow-md group">
                <MessageCircle className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
                Continue with Whatsapp
              </Button>

              <Button className="w-full h-14 rounded-2xl bg-[#0052FF] text-white font-bold hover:bg-[#0047e0] transition-all flex items-center justify-center gap-3 border-none shadow-md group">
                <Phone className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
                Continue with Truecaller
              </Button>

              <div className="relative py-4 flex items-center">
                <div className="flex-grow border-t border-slate-100"></div>
                <span className="flex-shrink mx-4 text-[10px] text-slate-400 font-bold uppercase">or</span>
                <div className="flex-grow border-t border-slate-100"></div>
              </div>

              <Link href="/auth" className="block">
                <Button variant="outline" className="w-full h-14 rounded-2xl border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                  Use Phone Number <ArrowUpRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            <p className="text-[10px] text-slate-400 text-center px-4">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
