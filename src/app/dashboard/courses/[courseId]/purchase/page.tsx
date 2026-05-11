
"use client";

import { useMemo, use, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc, collection, setDoc, addDoc, serverTimestamp, DocumentReference } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  ChevronRight,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function CoursePurchasePage(props: { 
  params: Promise<{ courseId: string }> 
}) {
  const router = useRouter();
  const params = use(props.params);
  const courseId = params.courseId;
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const purchaseRef = useRef<DocumentReference | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const courseRef = useMemo(() => {
    if (!db || !courseId) return null;
    return doc(db, 'courses', courseId);
  }, [db, courseId]);

  const { data: course, loading } = useDoc(courseRef);

  const pricing = useMemo(() => {
    if (!course) return null;
    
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

  useEffect(() => {
    if (!db || !user || !course || !pricing || purchaseRef.current) return;

    const newPurchaseRef = doc(collection(db, 'purchases'));
    purchaseRef.current = newPurchaseRef;

    const initialData = {
      userId: user.uid,
      userEmail: user.email,
      courseId: courseId,
      courseTitle: (course as any).title,
      amount: pricing.total,
      currency: 'INR',
      timestamp: new Date().toISOString(),
      status: 'pending',
      paymentStage: 'checkout_opened'
    };

    setDoc(newPurchaseRef, initialData).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: newPurchaseRef.path,
        operation: 'create',
        requestResourceData: initialData
      }));
    });
  }, [db, user, course, courseId, pricing]);

  const handlePurchase = async () => {
    if (!db || !user || !course || !pricing || !purchaseRef.current) return;
    setIsProcessing(true);

    const successData = {
      status: 'success',
      paymentStage: 'completed',
      completedAt: new Date().toISOString()
    };

    const notificationData = {
      userId: user.uid,
      title: 'Course Purchased!',
      message: `Welcome to ${ (course as any).title }. Your learning journey starts now!`,
      type: 'success',
      status: 'unread',
      timestamp: new Date().toISOString()
    };

    // Finalize the purchase and send notification
    Promise.all([
      setDoc(purchaseRef.current, successData, { merge: true }),
      addDoc(collection(db, 'notifications'), notificationData)
    ])
      .then(() => {
        toast({
          title: "Purchase Successful",
          description: "Welcome to the course! Redirecting to library...",
        });
        setTimeout(() => router.push('/dashboard/courses'), 2000);
      })
      .catch(async () => {
        setIsProcessing(false);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: purchaseRef.current!.path,
          operation: 'update',
          requestResourceData: successData
        }));
      });
  };

  if (loading || !mounted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!course || !pricing) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold mb-4">Course Details Unavailable</h2>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const formatCurrency = (val: number) => `₹${val.toLocaleString()}`;

  return (
    <div className="min-h-screen bg-background text-foreground font-body flex flex-col">
      <header className="flex items-center justify-between p-6 sticky top-0 bg-background z-40">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full bg-secondary hover:bg-muted"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <div className="flex items-center gap-2 bg-amber-500/10 text-amber-600 px-4 py-1.5 rounded-full">
           <AlertCircle className="w-4 h-4" />
           <span className="text-[10px] font-black uppercase tracking-widest">Secured Checkout</span>
        </div>
      </header>

      <main className="flex-1 px-6 space-y-8 max-w-lg mx-auto w-full pt-4">
        <div className="flex items-start gap-4 py-6 border-b border-border">
          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0">
             <span className="text-xl font-bold text-primary">?</span>
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-muted-foreground">Need help with payment?</p>
            <button className="text-sm font-bold text-primary flex items-center gap-1">
              Talk to a counselor <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-black text-foreground uppercase tracking-tight italic">Pricing details</h2>
          
          <div className="space-y-4">
             <div className="bg-primary/10 rounded-2xl p-6 flex justify-between items-center border border-primary/20">
               <span className="text-base font-bold text-muted-foreground">Total Amount</span>
               <span className="text-lg font-black text-foreground">{formatCurrency(pricing.total)}</span>
             </div>

             <div className="bg-card rounded-2xl p-6 space-y-4 border border-border shadow-sm">
               <BreakdownRow label="Course Price" value={formatCurrency(pricing.basePrice)} />
               <BreakdownRow label="Internet Handling" value={formatCurrency(pricing.internetFee)} />
               <BreakdownRow label="G.S.T (12%)" value={formatCurrency(pricing.gstFee)} />
               <BreakdownRow label="Platform fee" value={formatCurrency(pricing.platformFee)} />
               <BreakdownRow label="Discount" value={pricing.discount > 0 ? `-${formatCurrency(pricing.discount)}` : formatCurrency(pricing.discount)} />
             </div>
          </div>
        </div>
      </main>

      <div className="p-6 pb-10 max-w-lg mx-auto w-full">
        <div className="bg-card/80 backdrop-blur-3xl border border-border rounded-[2.5rem] p-4 flex items-center justify-between shadow-2xl">
          <div className="pl-6">
            <p className="text-foreground font-black text-2xl leading-none">
              {formatCurrency(pricing.total)}
            </p>
            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1.5 opacity-60">per month</p>
          </div>
          <Button 
            className="rounded-full bg-primary hover:bg-primary/90 text-white font-black px-10 h-16 text-sm uppercase tracking-widest shadow-2xl transition-all active:scale-95 disabled:opacity-50"
            onClick={handlePurchase}
            disabled={isProcessing}
          >
            {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <CheckCircle2 className="w-5 h-5 mr-2" />}
            {isProcessing ? "PROCESSING..." : "PAY SECURELY"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function BreakdownRow({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="font-medium text-muted-foreground">{label}</span>
      <span className="font-bold text-foreground">{value}</span>
    </div>
  );
}
