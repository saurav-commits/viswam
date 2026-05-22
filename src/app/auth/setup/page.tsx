
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Loader2, ChevronDown, User, Mail, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from 'firebase/auth';
import { cn } from '@/lib/utils';

const ADMIN_EMAILS = ["admin@viswamphysics.com", "iawebcommunity@gmail.com", "emr09147@gmail.com"];

export default function ProfileSetupPage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [step, setStep] = useState<'name' | 'nationality'>('name');
  const [displayName, setDisplayName] = useState('');
  const [nationality, setNationality] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);

  useEffect(() => {
    async function checkExisting() {
      if (!user || !db) return;
      
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        const data = docSnap.data();
        
        if (data?.displayName && data?.nationality) {
          const isAdmin = user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
          router.replace(isAdmin ? '/admin' : '/dashboard');
        } else {
          setCheckingProfile(false);
          if (data?.displayName) setDisplayName(data.displayName);
          else if (user.displayName) setDisplayName(user.displayName);
        }
      } catch (e) {
        setCheckingProfile(false);
        if (user.displayName) setDisplayName(user.displayName);
      }
    }
    
    if (!userLoading) {
      if (!user) router.replace('/auth');
      else checkExisting();
    }
  }, [user, userLoading, db, router]);

  const handleCompleteSetup = async () => {
    if (!user || !db || !displayName || !nationality) return;

    setIsSubmitting(true);
    try {
      const isAdmin = user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
      
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email || '',
        displayName: displayName,
        nationality: nationality,
        role: isAdmin ? 'superuser' : 'student',
        updatedAt: serverTimestamp()
      }, { merge: true });

      await updateProfile(user, { displayName });

      toast({ title: "Identity Anchored", description: "Welcome to Viswam Physics Academy." });
      router.replace(isAdmin ? '/admin' : '/dashboard');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Setup Failed", description: error.message });
      setIsSubmitting(false);
    }
  };

  if (userLoading || checkingProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#1a1a1a] font-body flex flex-col p-8 md:p-20 relative overflow-hidden">
      <main className="flex-1 flex flex-col justify-center max-w-2xl">
        {step === 'name' ? (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">What is your<br />full name?</h1>
              <p className="text-xl text-muted-foreground font-medium">This will be used for your official certificates.</p>
            </div>
            
            <div className="space-y-6">
              <div className="relative group">
                <input 
                  type="text"
                  placeholder="Enter your name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full text-2xl md:text-3xl font-bold py-4 border-b-2 border-[#eee] focus:border-primary outline-none transition-all placeholder:text-[#ccc]"
                />
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-50">
                <ShieldCheck className="w-3.5 h-3.5" /> Data Anchored to Secure Hub
              </div>
            </div>

            <div className="fixed bottom-12 left-8 md:left-20 flex flex-col gap-8">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className={cn("h-1.5 w-12 rounded-full", i === 1 ? "bg-primary" : "bg-[#e5e7eb]")} />
                ))}
              </div>
              <Button 
                onClick={() => setStep('nationality')}
                disabled={!displayName.trim()}
                className="h-16 px-12 bg-primary hover:bg-primary/90 text-white rounded-2xl text-xl font-bold w-fit shadow-xl shadow-primary/20"
              >
                Next
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-700">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">What's your<br />nationality?</h1>
              <p className="text-xl text-muted-foreground font-medium">Choose the nation that you reside in.</p>
            </div>
            
            <div className="space-y-6 max-w-xs">
              <Select value={nationality} onValueChange={setNationality}>
                <SelectTrigger className="w-full h-auto py-4 px-0 border-none text-2xl font-bold shadow-none focus:ring-0 rounded-none border-b-2 border-[#eee]">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent className="bg-white border-none shadow-2xl rounded-3xl p-2">
                  <SelectItem value="Indian" className="text-lg font-bold py-3 px-6 rounded-2xl focus:bg-primary focus:text-white">Indian</SelectItem>
                  <SelectItem value="Other" className="text-lg font-bold py-3 px-6 rounded-2xl focus:bg-primary focus:text-white">Other</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-50">
                <ShieldCheck className="w-3.5 h-3.5" /> Identity Records Synchronized
              </div>
            </div>

            <div className="fixed bottom-12 left-8 md:left-20 flex flex-col gap-8">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className={cn("h-1.5 w-12 rounded-full", i === 3 ? "bg-primary" : (i < 3 ? "bg-primary/40" : "bg-[#e5e7eb]"))} />
                ))}
              </div>
              <div className="flex items-center gap-4">
                <Button 
                  onClick={handleCompleteSetup}
                  disabled={isSubmitting || !nationality}
                  className="h-16 px-12 bg-primary hover:bg-primary/90 text-white rounded-2xl text-xl font-bold w-fit shadow-xl shadow-primary/20 transition-all active:scale-95"
                >
                  {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : "Next"}
                </Button>
                <button onClick={() => setStep('name')} className="text-muted-foreground font-bold hover:text-foreground transition-colors">Back</button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="absolute top-8 right-8 text-right hidden sm:block">
         <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-40">
           Viswam Physics Academy<br />Profile Integration Hub
         </p>
      </footer>
    </div>
  );
}
