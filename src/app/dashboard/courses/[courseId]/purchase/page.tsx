
"use client";

import { useMemo, use, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc, collection, setDoc, addDoc, serverTimestamp, DocumentReference, arrayUnion, updateDoc } from 'firebase/firestore';
import { 
  ArrowLeft, 
  ChevronRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { addMonths } from 'date-fns';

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

    const now = new Date();
    const nextBillingDate = addMonths(now, 1);

    const successData = {
      status: 'success',
      paymentStage: 'completed',
      completedAt: now.toISOString()
    };

    const courseAccessData = {
      courseId: courseId,
      courseName: (course as any).title,
      purchaseDate: now.toISOString(),
      autoPay: true,
      paymentStatus: 'active',
      nextBillingDate: nextBillingDate.toISOString(),
      access: true
    };

    const notificationData = {
      userId: user.uid,
      title: 'Course Purchased!',
      message: `Welcome to ${(course as any).title}. Your premium physics track is now active. Next billing: ${nextBillingDate.toLocaleDateString()}`,
      type: 'success',
      status: 'unread',
      timestamp: now.toISOString()
    };

    try {
      // 1. Finalize the purchase record
      await setDoc(purchaseRef.current, successData, { merge: true });

      // 2. Add course to User Profile purchasedCourses array
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        purchasedCourses: arrayUnion(courseAccessData)
      });

      // 3. Send notification
      await addDoc(collection(db, 'notifications'), notificationData);

      toast({
        title: "Access Granted",
        description: `Welcome to the ${(course as any).title} track.`,
      });

      setTimeout(() => router.push(`/dashboard/courses/${courseId}`), 1500);
    } catch (err: any) {
      setIsProcessing(false);
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: 'multiple_paths',
        operation: 'update',
        requestResourceData: { successData, courseAccessData }
      }));
    }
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

      <main className="flex-1 px-6 space-y-8 max-w-lg mx-auto w-full pt-4 pb-40">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-4">
             <CreditCard className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter">Premium Enrollment</h1>
          <p className="text-muted-foreground text-sm font-medium">Activate your specialized physics learning track.</p>
        </div>

        <div className="bg-card rounded-[2.5rem] border border-border p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between pb-6 border-b border-border">
            <div className="space-y-1">
              <h3 className="font-black text-xl uppercase italic leading-none">{(course as any).title}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Monthly Subscription</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-foreground italic">{formatCurrency(pricing.total)}</p>
            </div>
          </div>

          <div className="space-y-4">
            <BreakdownRow label="Course Fee" value={formatCurrency(pricing.basePrice)} />
            <BreakdownRow label="Taxes (GST 12%)" value={formatCurrency(pricing.gstFee)} />
            <BreakdownRow label="Platform Charges" value={formatCurrency(pricing.platformFee + pricing.internetFee)} />
            <div className="pt-4 border-t border-border flex justify-between items-center">
              <span className="text-lg font-black uppercase italic">Total Due</span>
              <span className="text-2xl font-black text-primary italic">{formatCurrency(pricing.total)}</span>
            </div>
          </div>
        </div>

        <div className="p-6 bg-secondary/50 rounded-[2rem] border border-border flex items-start gap-4">
          <Lock className="w-5 h-5 text-primary mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-black uppercase tracking-tight italic">Access Guaranteed</h4>
            <p className="text-xs text-muted-foreground leading-relaxed font-medium">
              Upon successful payment, all premium lectures, PDFs, and tests for this module will be unlocked instantly.
            </p>
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-background/80 backdrop-blur-xl border-t border-border z-50">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-6">
          <div className="hidden sm:block">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Pay Amount</p>
            <p className="text-xl font-black italic">{formatCurrency(pricing.total)}</p>
          </div>
          <Button 
            className="flex-1 rounded-full bg-primary hover:bg-primary/90 text-white font-black px-10 h-16 text-sm uppercase tracking-widest shadow-2xl transition-all active:scale-95 disabled:opacity-50"
            onClick={handlePurchase}
            disabled={isProcessing}
          >
            {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <CheckCircle2 className="w-5 h-5 mr-2" />}
            {isProcessing ? "PROCESSING..." : "ACTIVATE NOW"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function BreakdownRow({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="font-bold text-muted-foreground uppercase tracking-tighter text-[10px]">{label}</span>
      <span className="font-black text-foreground">{value}</span>
    </div>
  );
}
