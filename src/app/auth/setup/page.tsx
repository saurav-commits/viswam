
"use client";

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Loader2, ShieldCheck, Search, Check, ChevronDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from 'firebase/auth';
import { cn } from '@/lib/utils';
import { countries } from '@/lib/countries';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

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
  const [countrySearch, setCountrySearch] = useState('');
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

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

  const filteredCountries = useMemo(() => {
    return countries.filter(c => 
      c.name.toLowerCase().includes(countrySearch.toLowerCase())
    );
  }, [countrySearch]);

  const handleCompleteSetup = async () => {
    if (!user || !db || !displayName || !nationality) return;

    setIsSubmitting(true);
    try {
      const isAdmin = user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
      const role = isAdmin ? 'superuser' : 'student';
      
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email || '',
        displayName: displayName,
        nationality: nationality,
        role: role,
        updatedAt: serverTimestamp()
      }, { merge: true });

      await updateProfile(user, { displayName });

      toast({ title: "Identity Anchored", description: "Welcome to Viswam Physics Academy." });
      
      // Delay to ensure Firestore write propagates before dashboard logic takes over
      setTimeout(() => {
        router.replace(isAdmin ? '/admin' : '/dashboard');
      }, 500);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Setup Failed", description: error.message });
      setIsSubmitting(false);
    }
  };

  if (userLoading || checkingProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Initializing Academy Node</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#1a1a1a] font-body flex flex-col p-8 md:p-20 relative overflow-hidden">
      <main className="flex-1 flex flex-col justify-center max-w-2xl">
        {step === 'name' ? (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">What is your<br />full name? 👋</h1>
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
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">What's your<br />nationality? 🌍</h1>
              <p className="text-xl text-muted-foreground font-medium">Choose the nation that you reside in.</p>
            </div>
            
            <div className="space-y-6 max-w-sm">
              <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                <PopoverTrigger asChild>
                  <button className="w-full text-left py-4 border-b-2 border-[#eee] focus:border-primary outline-none transition-all flex items-center justify-between group">
                    <span className={cn("text-2xl md:text-3xl font-bold", !nationality && "text-[#ccc]")}>
                      {nationality ? countries.find(c => c.name === nationality)?.emoji + " " + nationality : "Select nation..."}
                    </span>
                    <ChevronDown className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-[350px] p-0 bg-white border-none shadow-2xl rounded-3xl overflow-hidden" align="start">
                  <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search countries..." 
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      className="border-none bg-transparent focus-visible:ring-0 p-0 text-base h-auto font-medium"
                    />
                  </div>
                  <ScrollArea className="h-[300px]">
                    <div className="p-2 space-y-1">
                      {filteredCountries.length === 0 ? (
                        <p className="p-4 text-center text-sm font-bold text-muted-foreground italic">No nation found</p>
                      ) : (
                        filteredCountries.map((c) => (
                          <button
                            key={c.name}
                            onClick={() => {
                              setNationality(c.name);
                              setIsPopoverOpen(false);
                            }}
                            className={cn(
                              "w-full text-left px-4 py-3 rounded-xl flex items-center justify-between transition-all group hover:bg-primary/5",
                              nationality === c.name ? "bg-primary text-white" : "text-[#1a1a1a]"
                            )}
                          >
                            <span className="text-lg font-bold">
                              {c.emoji} {c.name}
                            </span>
                            {nationality === c.name && <Check className="w-4 h-4" />}
                          </button>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>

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
                  className="h-16 px-12 bg-primary hover:bg-primary/90 text-white rounded-2xl text-xl font-bold w-fit shadow-xl shadow-primary/20 transition-all active:scale-95 flex items-center gap-3"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="text-base uppercase tracking-widest font-black">Syncing Hub...</span>
                    </>
                  ) : "Complete"}
                </Button>
                <button onClick={() => setStep('name')} className="text-muted-foreground font-bold hover:text-foreground transition-colors disabled:opacity-50" disabled={isSubmitting}>Back</button>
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
