
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Heart } from 'lucide-react';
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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <header className="absolute top-0 left-0 p-6 z-10 w-full">
        <button 
          onClick={() => router.back()}
          className="p-2 hover:bg-secondary rounded-full transition-colors text-foreground"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </header>

      <Card className="w-full max-w-md bg-card rounded-[2.5rem] p-10 space-y-8 relative z-10 shadow-2xl border border-border">
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <Heart className="w-10 h-10 text-primary fill-primary" />
          </div>
        </div>

        <div className="text-center space-y-3">
          <h1 className="text-3xl font-headline font-bold text-foreground tracking-tight">Make a Difference</h1>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px] mx-auto">
            Your generous donation helps us continue our mission to support communities in need and create positive change.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {presets.map((preset) => (
            <button
              key={preset.amount}
              onClick={() => handlePresetSelect(preset.amount)}
              className={cn(
                "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300 gap-1",
                selectedAmount === preset.amount 
                  ? "bg-primary border-primary text-white" 
                  : "bg-secondary border-transparent text-foreground hover:border-border"
              )}
            >
              <span className="text-lg font-black tracking-tight">₹{preset.amount}</span>
              <span className={cn(
                "text-[9px] font-bold uppercase tracking-tight text-center",
                selectedAmount === preset.amount ? "text-white/80" : "text-muted-foreground"
              )}>
                {preset.label}
              </span>
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <Label htmlFor="custom-amount" className="text-sm font-bold text-foreground ml-1">Custom Amount</Label>
          <div className="relative">
            <Input
              id="custom-amount"
              type="number"
              placeholder="Enter amount"
              value={customAmount}
              onChange={handleCustomInputChange}
              className="h-14 bg-secondary border-none rounded-2xl text-lg font-medium text-foreground px-6 focus-visible:ring-2 focus-visible:ring-primary/20 placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <div className="space-y-6">
          <Button className="w-full h-16 rounded-full bg-primary hover:bg-primary/90 text-white font-bold text-xl shadow-xl shadow-primary/20 transition-all active:scale-[0.98]">
            Donate Now
          </Button>
          
          <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
            Your donation is secure and tax-deductible. Thank you for your support!
          </p>
        </div>
      </Card>
    </div>
  );
}
