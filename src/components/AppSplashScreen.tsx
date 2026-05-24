'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { ShieldCheck } from 'lucide-react';

const LOGO_URL = "https://i.ibb.co/JRknMTph/image.png";

/**
 * @fileOverview High-fidelity application splash screen.
 * Triggers on initial load to establish brand identity and premium aesthetic.
 */
export function AppSplashScreen() {
  const [isVisible, setIsVisible] = useState(true);
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    // Stage 1: Animation Sequence
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 2200);

    // Stage 2: Removal from DOM
    const removeTimer = setTimeout(() => {
      setShouldRender(false);
    }, 2800);

    return () => {
      clearTimeout(timer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!shouldRender) return null;

  return (
    <div className={cn(
      "fixed inset-0 z-[999] bg-[#0A0F1E] flex flex-col items-center justify-center transition-all duration-700 ease-in-out px-6",
      !isVisible ? "opacity-0 scale-110 pointer-events-none" : "opacity-100 scale-100"
    )}>
      {/* Dynamic Background Grid */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] animate-pulse" />

      <div className="relative flex flex-col items-center gap-10">
        {/* Logo Container */}
        <div className="relative group">
          <div className="absolute inset-0 bg-white/20 rounded-[2.5rem] blur-2xl animate-pulse" />
          <div className="w-32 h-32 md:w-40 md:h-40 bg-white rounded-[2.5rem] p-4 shadow-2xl flex items-center justify-center relative z-10 border-4 border-white/10 animate-in zoom-in duration-1000">
             <Image 
               src={LOGO_URL} 
               alt="Logo" 
               width={120} 
               height={120} 
               className="object-contain" 
               unoptimized
             />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-primary text-white p-2.5 rounded-2xl shadow-xl z-20 animate-in bounce-in delay-500 duration-700">
             <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        {/* Text Sequence */}
        <div className="text-center space-y-3 animate-in slide-in-from-bottom-6 duration-1000 delay-300">
          <h1 className="text-4xl md:text-6xl font-headline font-black text-white italic uppercase tracking-tighter leading-none">
            Viswam Physics
          </h1>
          <div className="flex flex-col items-center gap-4">
             <p className="text-[10px] md:text-xs font-black text-primary uppercase tracking-[0.5em] opacity-80">
               Academy of Excellence
             </p>
             
             {/* Progress Indicator */}
             <div className="h-1 w-40 bg-white/10 rounded-full overflow-hidden mt-2">
                <div className="h-full bg-primary rounded-full w-full origin-left animate-[shimmer_2s_infinite]" />
             </div>
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="absolute bottom-12 text-center space-y-2 opacity-30 animate-in fade-in duration-1000 delay-700">
        <p className="text-[9px] font-black text-white uppercase tracking-[0.4em]">
          Durable Cloud Sync Active
        </p>
        <p className="text-[7px] font-bold text-white/60 uppercase tracking-[0.2em]">
          Secure Logic Intel v2.0
        </p>
      </div>
    </div>
  );
}
