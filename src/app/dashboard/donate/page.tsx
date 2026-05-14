
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Heart, Check } from 'lucide-react';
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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-6 animate-in fade-in duration-500 overflow-x-hidden">
      {/* Dynamic Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <header className="absolute top-0 left-0 p-6 z-10 w-full">
        <button 
          onClick={() => router.back()}
          className="p-2 hover:bg-secondary rounded-full transition-colors text-foreground flex items-center justify-center h-10 w-10 bg-background/50 backdrop-blur-sm border border-border/50 shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      </header>

      <Card className="w-full max-w-md bg-card rounded-[2.5rem] p-6 sm:p-10 space-y-8 relative z-10 shadow-2xl border border-border overflow-hidden">
        <div className="flex justify-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/10 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-primary/5 rounded-full animate-ping opacity-20" />
            <Heart className="w-8 h-8 sm:w-10 sm:h-10 text-primary fill-primary relative z-10" />
          </div>
        </div>

        <div className="text-center space-y-3">
          <h1 className="text-2xl sm:text-3xl font-headline font-black text-foreground tracking-tight italic uppercase leading-none">Make a Difference</h1>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-[300px] mx-auto font-medium">
            Your generous contribution fuels specialized physics education for the next generation of scientists.
          </p>
        </div>

        {/* Responsive Grid - Equal Heights & Widths */}
        <div className="grid grid-cols-3 gap-3">
          {presets.map((preset) => (
            <button
              key={preset.amount}
              onClick={() => handlePresetSelect(preset.amount)}
              className={cn(
                "relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300 gap-1 group active:scale-95",
                selectedAmount === preset.amount 
                  ? "bg-primary border-primary text-white shadow-xl shadow-primary/20" 
                  : "bg-secondary/50 border-transparent text-foreground hover:border-border hover:bg-secondary"
              )}
            >
              {preset.highlighted && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[6px] sm:text-[7px] font-black uppercase px-2 py-0.5 rounded-full tracking-widest border border-white/10 z-20 whitespace-nowrap shadow-sm">
                  Best Value
                </div>
              )}
              <span className="text-base sm:text-xl font-black tracking-tighter">₹{preset.amount}</span>
              <span className={cn(
                "text-[7px] sm:text-[8px] font-black uppercase tracking-widest text-center truncate w-full",
                selectedAmount === preset.amount ? "text-white/80" : "text-muted-foreground group-hover:text-primary"
              )}>
                {preset.label}
              </span>
              {selectedAmount === preset.amount && (
                <div className="absolute top-1.5 right-1.5">
                  <Check className="w-3 h-3 text-white/50" />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Custom Input Section */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 mb-1 px-1">
             <div className="w-1 h-3 bg-primary rounded-full" />
             <Label htmlFor="custom-amount" className="text-[10px] font-black uppercase tracking-widest text-primary">Or Enter Custom Amount</Label>
          </div>
          <div className="relative group">
            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground font-black group-focus-within:text-primary transition-colors">₹</div>
            <Input
              id="custom-amount"
              type="number"
              placeholder="0.00"
              value={customAmount}
              onChange={handleCustomInputChange}
              className="h-16 bg-secondary border-none rounded-[1.5rem] text-xl font-black text-foreground pl-11 pr-6 focus-visible:ring-2 focus-visible:ring-primary/20 placeholder:text-muted-foreground/30 shadow-inner"
            />
          </div>
        </div>

        {/* Action Section */}
        <div className="space-y-6">
          <Button className="w-full h-16 rounded-full bg-primary hover:bg-primary/90 text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-[0.98]">
            Complete Contribution
          </Button>
          
          <div className="bg-secondary/30 rounded-2xl p-4 border border-border/50">
             <p className="text-[9px] text-muted-foreground text-center leading-relaxed font-bold uppercase tracking-tight opacity-70">
               Secure SSL Encrypted Connection • Tax-Deductible Receipt Provided
             </p>
          </div>
        </div>
      </Card>
      
      <p className="mt-8 text-[9px] font-black text-muted-foreground uppercase tracking-[0.4em] opacity-40">
        Viswam Physics Philanthropy Hub
      </p>
    </div>
  );
}
