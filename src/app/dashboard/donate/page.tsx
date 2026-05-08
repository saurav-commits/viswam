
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
    <div className="min-h-screen bg-[#0A0E17] flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <header className="absolute top-0 left-0 p-6 z-10 w-full">
        <button 
          onClick={() => router.back()}
          className="p-2 hover:bg-white/5 rounded-full transition-colors text-white"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </header>

      <Card className="w-full max-w-md bg-white rounded-[2.5rem] p-10 space-y-8 relative z-10 shadow-2xl border-none">
        {/* Heart Icon Container */}
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-[#EBF3FF] flex items-center justify-center">
            <Heart className="w-10 h-10 text-[#0052FF] fill-[#0052FF]" />
          </div>
        </div>

        {/* Title Section */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-headline font-bold text-slate-900 tracking-tight">Make a Difference</h1>
          <p className="text-slate-500 text-sm leading-relaxed max-w-[280px] mx-auto">
            Your generous donation helps us continue our mission to support communities in need and create positive change.
          </p>
        </div>

        {/* Preset Amounts Grid */}
        <div className="grid grid-cols-3 gap-3">
          {presets.map((preset) => (
            <button
              key={preset.amount}
              onClick={() => handlePresetSelect(preset.amount)}
              className={cn(
                "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300 gap-1",
                selectedAmount === preset.amount 
                  ? "bg-[#0052FF] border-[#0052FF] text-white" 
                  : "bg-slate-50 border-transparent text-slate-900 hover:border-slate-200"
              )}
            >
              <span className="text-lg font-black tracking-tight">₹{preset.amount}</span>
              <span className={cn(
                "text-[9px] font-bold uppercase tracking-tight text-center",
                selectedAmount === preset.amount ? "text-white/80" : "text-slate-500"
              )}>
                {preset.label}
              </span>
            </button>
          ))}
        </div>

        {/* Custom Amount Field */}
        <div className="space-y-3">
          <Label htmlFor="custom-amount" className="text-sm font-bold text-slate-700 ml-1">Custom Amount</Label>
          <div className="relative">
            <Input
              id="custom-amount"
              type="number"
              placeholder="Enter amount"
              value={customAmount}
              onChange={handleCustomInputChange}
              className="h-14 bg-slate-50 border-none rounded-2xl text-lg font-medium text-slate-900 px-6 focus-visible:ring-2 focus-visible:ring-[#0052FF]/20 placeholder:text-slate-300"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="space-y-6">
          <Button className="w-full h-16 rounded-full bg-[#0052FF] hover:bg-[#0047e0] text-white font-bold text-xl shadow-xl shadow-[#0052FF]/20 transition-all active:scale-[0.98]">
            Donate Now
          </Button>
          
          <p className="text-[10px] text-slate-400 text-center leading-relaxed">
            Your donation is secure and tax-deductible. Thank you for your support!
          </p>
        </div>
      </Card>
    </div>
  );
}
