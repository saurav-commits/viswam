
'use client';

import { ShieldCheck, User } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * @fileOverview High-fidelity Profile Splash Screen
 * Used as a premium loading state during identity synchronization.
 */
export function ProfileSplashScreen() {
  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-700">
      {/* Background Decorative Nodes */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative mb-12">
        {/* Glow Layer */}
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-[60px] animate-pulse" />
        
        {/* Identity Anchor */}
        <div className="w-32 h-32 rounded-[2.5rem] bg-card border-4 border-background shadow-2xl flex items-center justify-center relative z-10 overflow-hidden ring-1 ring-border">
          <div className="absolute inset-0 bg-secondary opacity-30 shimmer" />
          <User className="w-14 h-14 text-primary opacity-40" />
        </div>

        {/* Security Badge */}
        <div className="absolute -bottom-2 -right-2 bg-primary text-white p-3 rounded-2xl shadow-xl z-20 animate-in zoom-in-50 slide-in-from-bottom-2 duration-1000 delay-300">
           <ShieldCheck className="w-5 h-5" />
        </div>
      </div>
      
      <div className="space-y-6 relative z-10">
        <div className="space-y-1">
          <h2 className="text-3xl font-black italic uppercase tracking-tighter text-foreground leading-none">
            Synchronizing Identity
          </h2>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Establishing Secure Durable Hub Link</p>
        </div>

        <div className="flex flex-col items-center gap-4">
          {/* Custom Loading bar */}
          <div className="h-1.5 w-48 bg-secondary rounded-full overflow-hidden relative">
            <div className="absolute inset-0 bg-primary/20" />
            <div className="h-full bg-primary rounded-full animate-[shimmer_2s_infinite] w-full origin-left" />
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-[0.4em] text-primary">
              Active Authorization Node
            </span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-12 flex flex-col items-center gap-2 opacity-30">
        <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.5em]">
          Viswam Logic Intel System v2.0
        </p>
      </div>
    </div>
  );
}
