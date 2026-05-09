
"use client";

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Loader2, ArrowRight, User, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from 'firebase/auth';

const ADMIN_PHONE = "+918638366294";
const ADMIN_EMAILS = ["admin@viswamphysics.com", "iawebcommunity@gmail.com", "emr09147@gmail.com"];

export default function ProfileSetupPage(props: { 
  params: Promise<any>, 
  searchParams: Promise<any> 
}) {
  // Properly unwrap params and searchParams for Next.js 15
  const params = use(props.params);
  const searchParams = use(props.searchParams);
  
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [step, setStep] = useState<'name' | 'nationality'>('name');
  const [displayName, setDisplayName] = useState('');
  const [nationality, setNationality] = useState('Indian');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);

  useEffect(() => {
    async function checkExisting() {
      if (!user || !db) return;
      
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        const data = docSnap.data();
        
        // If profile already exists, skip setup instantly
        if (data?.displayName && data?.nationality) {
          const isAdmin = user.phoneNumber === ADMIN_PHONE || (user.email && ADMIN_EMAILS.includes(user.email));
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
    if (!user || !db || !displayName) return;

    setIsSubmitting(true);
    try {
      const isAdmin = user.phoneNumber === ADMIN_PHONE || (user.email && ADMIN_EMAILS.includes(user.email));
      
      // Database update and redirect happen in parallel for maximum speed
      const updatePromise = setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email || '',
        displayName: displayName,
        phoneNumber: user.phoneNumber || '',
        nationality: nationality,
        role: isAdmin ? 'superuser' : 'student',
        updatedAt: serverTimestamp()
      }, { merge: true });

      const authUpdatePromise = updateProfile(user, { displayName });

      await Promise.all([updatePromise, authUpdatePromise]);

      toast({
        title: "Profile Ready",
        description: `Welcome, ${displayName}!`,
      });
      
      router.replace(isAdmin ? '/admin' : '/dashboard');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Setup Failed",
        description: error.message || "Failed to save profile details.",
      });
      setIsSubmitting(false);
    }
  };

  if (userLoading || checkingProfile) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0E17] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <Card className="w-full max-w-md bg-white/5 border-white/10 rounded-[2.5rem] p-8 md:p-12 space-y-8 relative z-10 backdrop-blur-xl">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-headline font-bold text-white tracking-tight">
            {step === 'name' ? 'Tell us your name' : 'Almost there'}
          </h1>
          <p className="text-muted-foreground text-sm">
            {step === 'name' ? 'How should we address you?' : 'One final detail to customize your experience'}
          </p>
        </div>

        {step === 'name' ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Contact Number</Label>
              <Input 
                value={user?.phoneNumber || ""}
                placeholder="e.g. 81234 56789" 
                disabled 
                className="h-14 bg-white/5 border-white/10 rounded-2xl text-white/50 cursor-not-allowed"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Name</Label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 group-focus-within:text-primary transition-colors pointer-events-none" />
                <Input 
                  id="name"
                  placeholder="e.g. Rahul Sharma" 
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-lg text-white focus:border-primary/50 transition-all"
                />
              </div>
            </div>
            <Button 
              className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
              onClick={() => setStep('nationality')}
              disabled={!displayName}
            >
              Continue <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">What is your nationality?</Label>
              <Select value={nationality} onValueChange={setNationality}>
                <SelectTrigger className="h-14 bg-white/5 border-white/10 rounded-2xl text-white">
                  <Globe className="w-5 h-5 mr-2 text-muted-foreground" />
                  <SelectValue placeholder="Select nationality" />
                </SelectTrigger>
                <SelectContent className="bg-[#0A0E17] border-white/10 text-white">
                  <SelectItem value="Indian">Indian</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-4">
              <Button 
                className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
                onClick={handleCompleteSetup}
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Start Learning'}
              </Button>
              <Button 
                variant="ghost" 
                className="text-muted-foreground hover:text-white"
                onClick={() => setStep('name')}
                disabled={isSubmitting}
              >
                Back to Name
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
