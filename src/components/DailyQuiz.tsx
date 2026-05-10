'use client';

import { useState, useEffect } from 'react';
import { 
  X, 
  Frown, 
  Smile, 
  Laugh, 
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogClose
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { useUser, useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { cn } from '@/lib/utils';

export function DailyQuiz() {
  const { user } = useUser();
  const db = useFirestore();
  
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [mood, setMood] = useState([2]); // Scale 1-3
  const [studyQuality, setStudyQuality] = useState([3]); // Scale 1-5
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    // Check if user already took the quiz today
    if (!user) return;
    const lastTaken = localStorage.getItem(`daily_quiz_${user.uid}`);
    const today = new Date().toDateString();
    
    if (lastTaken !== today) {
      setIsOpen(true);
    }
  }, [user]);

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (!db || !user) return;
    setIsSubmitting(true);
    
    const quizData = {
      userId: user.uid,
      mood: mood[0],
      studyQuality: studyQuality[0],
      timestamp: serverTimestamp(),
      date: new Date().toDateString()
    };

    // Trigger the write and move on immediately for instant relief
    addDoc(collection(db, 'dailyCheckins'), quizData)
      .catch(async () => {
        const permissionError = new FirestorePermissionError({
          path: 'dailyCheckins',
          operation: 'create',
          requestResourceData: quizData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });

    // Immediate UI updates
    localStorage.setItem(`daily_quiz_${user.uid}`, new Date().toDateString());
    setIsFinished(true);
    setIsSubmitting(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-sm w-[90%] rounded-[2.5rem] bg-[#F9FAFB] border-none p-8 gap-8 outline-none">
        {!isFinished ? (
          <>
            <div className="flex justify-between items-center">
              <DialogTitle className="text-2xl font-black text-slate-900">Daily Quiz</DialogTitle>
              <DialogClose asChild>
                <button className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600">
                  <X className="w-6 h-6" />
                </button>
              </DialogClose>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Question {step}/3</span>
              </div>
              <Progress value={(step / 3) * 100} className="h-2 bg-slate-200" />
            </div>

            <main className="min-h-[250px] flex flex-col justify-center gap-8">
              {step === 1 && (
                <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-slate-900 leading-tight">How is your mood?</h2>
                    <p className="text-slate-400 font-medium">On a scale of 1 - 3 how are you feeling today?</p>
                  </div>
                  
                  <div className="space-y-8">
                    <div className="flex justify-between px-2">
                      <Frown className={cn("w-10 h-10 transition-all", mood[0] === 1 ? "text-primary scale-125" : "text-slate-300")} />
                      <Smile className={cn("w-10 h-10 transition-all", mood[0] === 2 ? "text-primary scale-125" : "text-slate-300")} />
                      <Laugh className={cn("w-10 h-10 transition-all", mood[0] === 3 ? "text-primary scale-125" : "text-slate-300")} />
                    </div>
                    <Slider 
                      value={mood} 
                      onValueChange={setMood} 
                      max={3} 
                      min={1} 
                      step={1} 
                      className="py-4"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-slate-900 leading-tight">Study Quality</h2>
                    <p className="text-slate-400 font-medium">How effective was your study session yesterday?</p>
                  </div>
                  <div className="space-y-6">
                    <div className="flex justify-center">
                      <span className="text-6xl font-black text-primary">{studyQuality[0]}</span>
                      <span className="text-2xl font-black text-slate-300 mt-auto ml-1">/ 5</span>
                    </div>
                    <Slider 
                      value={studyQuality} 
                      onValueChange={setStudyQuality} 
                      max={5} 
                      min={1} 
                      step={1} 
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-300 text-center">
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-slate-900 leading-tight">Ready to excel?</h2>
                    <p className="text-slate-400 font-medium">Are you prepared to tackle today's physics challenges?</p>
                  </div>
                  <div className="flex gap-4">
                    <button 
                      className="flex-1 h-16 rounded-2xl border-2 border-slate-200 text-slate-600 font-black uppercase tracking-widest hover:bg-slate-50 transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      Maybe
                    </button>
                    <button 
                      className="flex-1 h-16 rounded-2xl bg-primary text-white font-black uppercase tracking-widest hover:bg-primary/90 transition-colors"
                      onClick={handleNext}
                    >
                      Yes!
                    </button>
                  </div>
                </div>
              )}
            </main>

            {step < 3 && (
              <Button 
                onClick={handleNext}
                className="w-full h-16 rounded-full bg-primary hover:bg-primary/90 text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-[0.98]"
              >
                Next Question
              </Button>
            )}

            {step === 3 && (
              <Button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full h-16 rounded-full bg-primary hover:bg-primary/90 text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-[0.98]"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Finish"}
              </Button>
            )}
          </>
        ) : (
          <div className="py-12 flex flex-col items-center text-center gap-6 animate-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-900">Check-in Complete!</h2>
              <p className="text-slate-400 font-medium">Your daily progress has been recorded. Let's make today great!</p>
            </div>
            <Button 
              onClick={() => setIsOpen(false)}
              className="w-full h-14 rounded-2xl bg-slate-900 text-white font-bold"
            >
              Continue to Dashboard
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}