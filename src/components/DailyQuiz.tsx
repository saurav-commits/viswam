'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  X, 
  Loader2,
  BrainCircuit,
  Sparkles,
  Search,
  ArrowRight
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogClose
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirestore } from '@/firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { generateQuiz } from '@/ai/flows/quiz-generator';
import { useToast } from '@/hooks/use-toast';

export function DailyQuiz() {
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [isOpen, setIsOpen] = useState(false);
  const [chapter, setChapter] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!chapter.trim() || !db) return;
    setIsGenerating(true);
    
    try {
      // 1. Check for existing durable assessment record
      const q = query(collection(db, 'quizzes'), where('chapterName', '==', chapter.trim()));
      const snap = await getDocs(q);
      
      if (!snap.empty) {
        toast({ title: "Assessment Restored", description: "Loading existing module from durable hub." });
        router.push(`/dashboard/quizzes/${snap.docs[0].id}`);
        setIsOpen(false);
        return;
      }

      // 2. Multi-subject AI Generation
      const quizData = await generateQuiz(chapter.trim());
      
      // 3. Anchor to Firestore permanently
      const docRef = await addDoc(collection(db, 'quizzes'), {
        ...quizData,
        createdAt: serverTimestamp(),
        chapterName: chapter.trim()
      });

      toast({ title: "Intelligence Ready", description: "AI module forged and saved permanently." });
      router.push(`/dashboard/quizzes/${docRef.id}`);
      setIsOpen(false);
    } catch (e: any) {
      window.alert("Generation Link Broken: " + e.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-28 right-6 md:right-12 w-20 h-20 bg-primary text-white rounded-[2rem] shadow-[0_20px_50px_-10px_rgba(var(--primary),0.5)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 group"
      >
        <div className="absolute inset-0 bg-primary rounded-[2rem] animate-ping opacity-20 group-hover:opacity-0" />
        <BrainCircuit className="w-8 h-8 relative z-10" />
      </button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md rounded-[3rem] p-10 outline-none gap-8">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <DialogTitle className="text-2xl font-black italic uppercase">AI Knowledge Forge</DialogTitle>
              <p className="text-[10px] font-black uppercase text-primary tracking-[0.3em]">Multi-Subject Logic Engine</p>
            </div>
            <DialogClose className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
              <X className="w-5 h-5" />
            </DialogClose>
          </div>

          <div className="space-y-6">
             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10 flex items-center gap-4">
                <Sparkles className="w-6 h-6 text-primary" />
                <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                  Enter any chapter or subject (History, Math, Biology, etc.). Our elite AI forges a specialized durable assessment instantly.
                </p>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Subject / Topic Name</Label>
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 group-focus-within:text-primary transition-colors" />
                  <Input 
                    placeholder="e.g. Medieval History or Trigonometry"
                    value={chapter}
                    onChange={(e) => setChapter(e.target.value)}
                    className="h-16 bg-secondary border-none rounded-2xl font-bold pl-12 text-lg"
                  />
                </div>
             </div>

             <Button 
                onClick={handleGenerate} 
                disabled={isGenerating || !chapter.trim()}
                className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
              >
                {isGenerating ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <Sparkles className="w-5 h-5 mr-2" />}
                {isGenerating ? "FORGING DURABLE NODE..." : "START AI FORGE"}
              </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}