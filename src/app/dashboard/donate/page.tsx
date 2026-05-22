
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Heart, Check, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const presets = [
  { amount: 1000, label: 'Basic Support' },
  { amount: 2500, label: 'Recommended', highlighted: true },
  { amount: 5000, label: 'Major Impact' },
];

export default function DonatePage() {
  const router = useRouter();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(2500);
  const [customAmount, setCustomAmount] = useState('');

  const handlePresetSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount('');
  };

  const handleCustomInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomAmount(e.target.value);
    setSelectedAmount(null);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white font-body flex flex-col items-center justify-center p-4 sm:p-6 selection:bg-primary/30">
      <header className="fixed top-0 left-0 w-full p-6 z-50 flex items-center gap-6">
        <button 
          onClick={() => router.back()}
          className="p-3 hover:bg-white/10 rounded-full transition-all active:scale-90 bg-white/5 border border-white/10"
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-2xl font-black italic uppercase tracking-tighter">Donate Us</h1>
      </header>

      <main className="w-full max-w-md space-y-10 pt-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse" />
            <Heart className="w-12 h-12 text-primary fill-primary relative z-10" />
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl font-black tracking-tight italic uppercase">Make a Difference</h2>
            <p className="text-slate-400 text-sm leading-relaxed font-medium px-4">
              Your generous donation helps us continue our mission to support communities in need and create positive change.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {presets.map((preset) => (
            <button
              key={preset.amount}
              onClick={() => handlePresetSelect(preset.amount)}
              className={cn(
                "relative h-40 flex flex-col items-center justify-center rounded-[1.5rem] border-2 transition-all duration-500 gap-1 active:scale-95 group overflow-hidden",
                selectedAmount === preset.amount 
                  ? "bg-primary border-primary text-white shadow-[0_20px_50px_-10px_rgba(var(--primary),0.3)]" 
                  : "bg-white/5 border-white/5 hover:border-white/20 text-slate-300"
              )}
            >
              <div className="flex flex-col items-center">
                 <span className={cn(
                   "text-2xl font-black italic",
                   selectedAmount === preset.amount ? "text-white" : "text-primary"
                 )}>₹{preset.amount / 10}</span>
                 <span className={cn(
                   "text-2xl font-black italic -mt-1",
                   selectedAmount === preset.amount ? "text-white" : "text-primary"
                 )}>0</span>
              </div>
              <span className={cn(
                "text-[9px] font-black uppercase tracking-widest text-center px-2 mt-4",
                selectedAmount === preset.amount ? "text-white/80" : "text-slate-500"
              )}>
                {preset.label}
              </span>
              {selectedAmount === preset.amount && (
                <div className="absolute top-2 right-2">
                  <Check className="w-3 h-3 text-white/50" />
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Custom Amount</Label>
          <div className="relative group">
            <Input
              type="number"
              placeholder="Enter amount"
              value={customAmount}
              onChange={handleCustomInputChange}
              className="h-16 bg-white/5 border-white/5 rounded-2xl text-xl font-black text-white pl-6 pr-6 focus-visible:ring-primary/20 placeholder:text-slate-600 shadow-inner"
            />
          </div>
        </div>

        <div className="space-y-6">
          <Button className="w-full h-16 rounded-full bg-primary hover:bg-primary/90 text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95">
            Donate Now
          </Button>
          
          <div className="text-center space-y-4">
            <p className="text-[10px] text-slate-500 leading-relaxed font-bold uppercase tracking-tight">
              Your donation is secure and tax-deductible. Thank you for your support!
            </p>
            <div className="flex items-center justify-center gap-2 text-[9px] font-black uppercase text-primary tracking-widest opacity-50">
               <ShieldCheck className="w-3 h-3" /> Secure Durable Gateway v1.0
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
