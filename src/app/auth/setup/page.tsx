"use client";

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Loader2, Search, Check, ChevronDown, Rocket, Target, BrainCircuit, GraduationCap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { countries } from '@/lib/countries';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';

const PREP_LEVELS = [
  { id: 'class9', label: 'Class 9', icon: GraduationCap },
  { id: 'class10', label: 'Class 10', icon: GraduationCap },
  { id: 'class11', label: 'Class 11 Science', icon: Rocket },
  { id: 'class12', label: 'Class 12 Science', icon: Rocket },
  { id: 'jee_main', label: 'JEE Main', icon: Target },
  { id: 'jee_adv', label: 'JEE Advanced', icon: Target },
  { id: 'neet', label: 'NEET', icon: Target },
  { id: 'olympiad', label: 'Olympiad Preparation', icon: BrainCircuit },
];

const LEARNING_FOCUS = [
  { id: 'physics', label: 'Physics Mastery' },
  { id: 'chemistry', label: 'Chemistry Mastery' },
  { id: 'math', label: 'Mathematics Mastery' },
  { id: 'biology', label: 'Biology Mastery' },
  { id: 'full_prep', label: 'Full Exam Preparation' },
  { id: 'doubts', label: 'Doubt Solving' },
  { id: 'revision', label: 'Concept Revision' },
  { id: 'tests', label: 'Practice Tests' },
];

export default function ProfileSetupPage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [step, setStep] = useState<'nationality' | 'prep' | 'focus'>('nationality');
  const [formData, setFormData] = useState({
    displayName: '',
    nationality: '',
    preparationLevel: '',
    learningFocus: ''
  });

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
        // If already completed, bypass setup entirely for existing users
        if (docSnap.exists() && docSnap.data()?.onboardingCompleted) {
          router.replace('/dashboard');
        } else {
          setCheckingProfile(false);
          setFormData(prev => ({ 
            ...prev, 
            displayName: docSnap.data()?.displayName || user.displayName || 'Student' 
          }));
        }
      } catch (e) {
        setCheckingProfile(false);
      }
    }
    if (!userLoading) {
      if (!user) router.replace('/auth');
      else checkExisting();
    }
  }, [user, userLoading, db, router]);

  const filteredCountries = useMemo(() => {
    return countries.filter(c => c.name.toLowerCase().includes(countrySearch.toLowerCase()));
  }, [countrySearch]);

  const handleCompleteSetup = async () => {
    if (!user || !db) return;
    setIsSubmitting(true);
    try {
      const isAdmin = user.email === "emr09147@gmail.com";
      
      // Update identity node in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email || '',
        displayName: formData.displayName,
        nationality: formData.nationality,
        preparationLevel: formData.preparationLevel,
        learningFocus: formData.learningFocus,
        role: isAdmin ? 'admin' : 'student',
        onboardingCompleted: true,
        updatedAt: serverTimestamp(),
      }, { merge: true });

      toast({ title: "Setup Complete", description: "Your academic node is now active." });
      
      // Snappy redirection to dashboard
      router.replace('/dashboard');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Sync Failed", description: error.message });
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
    <div className="min-h-screen bg-white text-[#1a1a1a] font-body flex flex-col p-6 md:p-20 relative overflow-hidden">
      <main className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full">
        
        {step === 'nationality' && (
          <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">What is your<br />nationality? 🌍</h1>
              <p className="text-xl text-muted-foreground font-medium">Select your current location for regional sync.</p>
            </div>
            <div className="space-y-8">
              <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                <PopoverTrigger asChild>
                  <button className="w-full text-left py-4 border-b-2 border-[#eee] focus:border-primary outline-none transition-all flex items-center justify-between group">
                    <span className={cn("text-2xl md:text-3xl font-bold", !formData.nationality && "text-[#ccc]")}>
                      {formData.nationality ? countries.find(c => c.name === formData.nationality)?.emoji + " " + formData.nationality : "Select nation..."}
                    </span>
                    <ChevronDown className="w-6 h-6 text-muted-foreground" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-[350px] p-0 bg-white border-none shadow-2xl rounded-3xl" align="start">
                  <div className="p-4 border-b flex items-center gap-3">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Search countries..." value={countrySearch} onChange={(e) => setCountrySearch(e.target.value)} className="border-none bg-transparent p-0 text-base" />
                  </div>
                  <ScrollArea className="h-[300px]">
                    <div className="p-2 space-y-1">
                      {filteredCountries.map((c) => (
                        <button key={c.name} onClick={() => { setFormData({...formData, nationality: c.name}); setIsPopoverOpen(false); setStep('prep'); }} className="w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 hover:bg-primary/5">
                          <span className="text-lg">{c.emoji}</span>
                          <span className="text-lg font-bold">{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        )}

        {step === 'prep' && (
          <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.1]">Current Prep Level? 🚀</h1>
              <p className="text-xl text-muted-foreground font-medium">Choose your academic track for specialized materials.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PREP_LEVELS.map((level) => (
                <Card 
                  key={level.id}
                  onClick={() => { setFormData({...formData, preparationLevel: level.label}); setStep('focus'); }}
                  className={cn(
                    "p-6 cursor-pointer border-2 transition-all hover:scale-[1.02] flex items-center gap-4 rounded-2xl group",
                    formData.preparationLevel === level.label ? "border-primary bg-primary/5" : "border-slate-100 hover:border-primary/20"
                  )}
                >
                  <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center group-hover:bg-primary/10">
                    <level.icon className="w-6 h-6 text-slate-400 group-hover:text-primary" />
                  </div>
                  <span className="font-bold text-lg">{level.label}</span>
                </Card>
              ))}
            </div>
            <button onClick={() => setStep('nationality')} className="text-muted-foreground font-bold text-sm uppercase tracking-widest text-left">Back to Nationality</button>
          </div>
        )}

        {step === 'focus' && (
          <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.1]">Primary Focus? 🎯</h1>
              <p className="text-xl text-muted-foreground font-medium">What is your focus to learn in this platform?</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LEARNING_FOCUS.map((focus) => (
                <button
                  key={focus.id}
                  onClick={() => setFormData({...formData, learningFocus: focus.label})}
                  className={cn(
                    "p-5 text-left rounded-2xl border-2 font-bold transition-all",
                    formData.learningFocus === focus.label ? "border-primary bg-primary text-white" : "border-slate-100 hover:border-primary/20"
                  )}
                >
                  {focus.label}
                </button>
              ))}
            </div>
            <div className="pt-8 flex flex-col gap-6">
              <Button 
                onClick={handleCompleteSetup}
                disabled={!formData.learningFocus || isSubmitting}
                className="h-16 px-12 bg-slate-900 text-white rounded-2xl text-xl font-bold shadow-2xl active:scale-95 transition-all"
              >
                {isSubmitting ? <Loader2 className="animate-spin" /> : "FINISH & START LEARNING"}
              </Button>
              <button onClick={() => setStep('prep')} className="text-muted-foreground font-bold text-sm uppercase tracking-widest text-left">Back to Prep Level</button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
