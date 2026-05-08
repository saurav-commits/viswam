
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { MessageCircle, Phone, ArrowUpRight } from 'lucide-react';

export default function GreetPage() {
  const landingGraphic = PlaceHolderImages.find(img => img.id === 'landing-graphic') || PlaceHolderImages[0];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center p-8 md:p-12 relative overflow-hidden text-slate-900 font-body">
      {/* Header Section */}
      <div className="w-full max-w-sm mt-12 space-y-2 text-left animate-in fade-in slide-in-from-top-4 duration-700">
        <h1 className="text-4xl font-headline font-bold leading-tight tracking-tight text-slate-900">
          Welcome,<br />
          let's get you started!
        </h1>
        <p className="text-slate-500 text-sm font-medium">
          Login or Signup to start using the app
        </p>
      </div>

      {/* Center Branding Section */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-sm py-12 animate-in zoom-in-95 duration-1000">
        <div className="relative w-64 h-64 mb-6">
          <Image 
            src={landingGraphic.imageUrl} 
            alt="Viswam Physics Logo" 
            fill 
            className="object-contain" 
            data-ai-hint="science emblem"
          />
        </div>
        <h2 className="text-2xl font-headline font-extrabold tracking-widest text-[#1B3E6E] uppercase">
          VISWAM PHYSICS
        </h2>
      </div>

      {/* Login Methods Section */}
      <div className="w-full max-w-sm pb-12 flex flex-col gap-3 items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-2">use the methods below to login/signup</p>
        
        <Button className="w-full h-12 rounded-xl bg-[#25D366] text-white font-bold hover:bg-[#1fb355] transition-all flex items-center justify-center gap-3 border-none shadow-md group">
          <MessageCircle className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
          Continue with Whatsapp
        </Button>

        <Button className="w-full h-12 rounded-xl bg-[#0052FF] text-white font-bold hover:bg-[#0047e0] transition-all flex items-center justify-center gap-3 border-none shadow-md group">
          <Phone className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
          Continue with Truecaller
        </Button>

        <div className="pt-4 flex flex-col items-center gap-1">
          <p className="text-[10px] text-slate-400 font-bold">- or -</p>
          <Link href="/auth" className="text-sm font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors group">
            use phone number <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
