
"use client";

import { useMemo, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  ChevronRight,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CoursePurchasePage(props: { 
  params: Promise<{ courseId: string }> 
}) {
  const router = useRouter();
  const params = use(props.params);
  const courseId = params.courseId;
  const db = useFirestore();

  const courseRef = useMemo(() => {
    if (!db || !courseId) return null;
    return doc(db, 'courses', courseId);
  }, [db, courseId]);

  const { data: course, loading } = useDoc(courseRef);

  const pricing = useMemo(() => {
    if (!course) return null;
    
    // Extract numerical value from price string (e.g., "₹2,500" -> 2500)
    const priceStr = (course as any).price || '0';
    const basePrice = parseInt(priceStr.replace(/[^0-9]/g, '')) || 0;
    
    const gstFee = Math.round(basePrice * 0.12);
    const internetFee = 50;
    const platformFee = 99;
    const discount = 0;
    const total = basePrice + gstFee + internetFee + platformFee - discount;

    return {
      basePrice,
      gstFee,
      internetFee,
      platformFee,
      discount,
      total
    };
  }, [course]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!course || !pricing) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold mb-4">Course Details Unavailable</h2>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const formatCurrency = (val: number) => `₹${val.toLocaleString()}`;

  return (
    <div className="min-h-screen bg-white text-slate-900 font-body flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 sticky top-0 bg-white z-40">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full bg-slate-50 hover:bg-slate-100"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full bg-slate-50 hover:bg-slate-100">
          <Share2 className="w-6 h-6" />
        </Button>
      </header>

      <main className="flex-1 px-6 space-y-8 max-w-lg mx-auto w-full pt-4">
        {/* Support Section */}
        <div className="flex items-start gap-4 py-6 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
             <span className="text-xl font-bold">?</span>
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-slate-500">Facing any difficulties?</p>
            <button className="text-sm font-bold text-blue-600 flex items-center gap-1">
              Talk to us <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Pricing Details */}
        <div className="space-y-6">
          <h2 className="text-xl font-black text-slate-900">Pricing details</h2>
          
          <div className="space-y-4">
             {/* Total Highlight */}
             <div className="bg-[#EBF3FF] rounded-2xl p-6 flex justify-between items-center border border-blue-100">
               <span className="text-base font-bold text-slate-600">You Pay</span>
               <span className="text-lg font-black text-slate-900">{formatCurrency(pricing.total)}</span>
             </div>

             {/* Detailed Breakdown */}
             <div className="bg-[#F8FAFF] rounded-2xl p-6 space-y-4 border border-blue-50">
               <BreakdownRow label="Course Price" value={formatCurrency(pricing.basePrice)} />
               <BreakdownRow label="Internet Handling Charges" value={formatCurrency(pricing.internetFee)} />
               <BreakdownRow label="G.S.T (12%)" value={formatCurrency(pricing.gstFee)} />
               <BreakdownRow label="Platform fee" value={formatCurrency(pricing.platformFee)} />
               <BreakdownRow label="Discount" value={pricing.discount > 0 ? `-${formatCurrency(pricing.discount)}` : formatCurrency(pricing.discount)} />
             </div>
          </div>
        </div>
      </main>

      {/* Floating Bottom Action Bar */}
      <div className="p-6 pb-10 max-w-lg mx-auto w-full">
        <div className="bg-slate-900/10 backdrop-blur-3xl border border-white/30 rounded-[2.5rem] p-4 flex items-center justify-between shadow-2xl ring-1 ring-black/5">
          <div className="pl-6">
            <p className="text-slate-900 font-black text-2xl leading-none">
              {formatCurrency(pricing.total)}
            </p>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-1.5 opacity-60">per month</p>
          </div>
          <Button 
            className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-black px-10 h-16 text-sm uppercase tracking-widest shadow-2xl shadow-blue-500/20 transition-all active:scale-95"
            onClick={() => {
              // In a real app, trigger payment gateway
              alert(`Proceeding to pay ${formatCurrency(pricing.total)} for ${course.title}`);
            }}
          >
            BUY NOW
          </Button>
        </div>
      </div>
    </div>
  );
}

function BreakdownRow({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="font-medium text-slate-500">{label}</span>
      <span className="font-bold text-slate-700">{value}</span>
    </div>
  );
}
