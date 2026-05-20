
"use client";

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection } from '@/firebase';
import { 
  ArrowLeft, 
  Plus, 
  BrainCircuit, 
  Trash2, 
  Search,
  Check,
  Loader2,
  X,
  Save,
  PlusCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { collection, query, deleteDoc, doc, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function AdminQuizManagement() {
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({ 
    chapterName: '', 
    questions: [
      { id: '1', text: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', type: 'mcq' as 'mcq' }
    ]
  });

  const quizzesQuery = useMemo(() => db ? query(collection(db, 'quizzes'), orderBy('createdAt', 'desc')) : null, [db]);
  const { data: quizzes, loading } = useCollection(quizzesQuery);

  const filteredQuizzes = useMemo(() => {
    if (!quizzes) return [];
    return quizzes.filter(q => 
      (q as any).chapterName?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [quizzes, searchQuery]);

  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [
        ...formData.questions,
        { id: String(formData.questions.length + 1), text: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', type: 'mcq' }
      ]
    });
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const newQuestions = [...formData.questions];
    (newQuestions[index] as any)[field] = value;
    setFormData({ ...formData, questions: newQuestions });
  };

  const updateOption = (qIndex: number, optIndex: number, value: string) => {
    const newQuestions = [...formData.questions];
    newQuestions[qIndex].options[optIndex] = value;
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleSaveQuiz = async () => {
    if (!formData.chapterName || formData.questions.some(q => !q.text || !q.correctAnswer) || !db) {
      toast({ variant: "destructive", title: "Incomplete Data", description: "Please provide a chapter name and ensure all questions are complete." });
      return;
    }
    
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'quizzes'), {
        ...formData,
        createdAt: serverTimestamp(),
        source: 'manual'
      });
      
      toast({ title: "Assessment Anchored", description: "Manual quiz module saved to durable hub." });
      setIsDialogOpen(false);
      setFormData({ chapterName: '', questions: [{ id: '1', text: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', type: 'mcq' }] });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently remove this assessment node?')) return;
    try {
      await deleteDoc(doc(db, 'quizzes', id));
      toast({ title: "Assessment Removed" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Quiz Studio</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Manual Assessment Control</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-64 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input placeholder="Search quizzes..." className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <Button onClick={() => setIsDialogOpen(true)} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            <Plus className="mr-2 w-5 h-5" /> UPLOAD QUIZ
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-secondary rounded-[2.5rem] animate-pulse" />)}
          </div>
        ) : filteredQuizzes.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-4">
            <BrainCircuit className="w-20 h-20" />
            <p className="text-xl font-black uppercase italic">No manual assessments detected</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredQuizzes.map((quiz: any) => (
              <Card key={quiz.id} className="border-none rounded-[2.5rem] bg-card p-8 space-y-6 shadow-sm group hover:shadow-2xl transition-all relative overflow-hidden">
                <div className="flex justify-between items-start">
                   <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
                      <BrainCircuit className="w-7 h-7 text-primary" />
                   </div>
                   <span className="text-[9px] bg-secondary text-foreground font-black px-3 py-1 rounded-full uppercase tracking-widest">{quiz.questions?.length || 0} ITEMS</span>
                </div>
                
                <div>
                  <h3 className="text-2xl font-black uppercase italic leading-none truncate">{quiz.chapterName}</h3>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-2">Source: {quiz.source || 'AI Forge'}</p>
                </div>

                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" className="h-12 w-12 bg-destructive/10 text-destructive rounded-2xl hover:bg-destructive/20" onClick={() => handleDelete(quiz.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button onClick={() => router.push(`/dashboard/quizzes/${quiz.id}`)} className="flex-1 h-12 rounded-2xl bg-secondary text-foreground hover:bg-primary hover:text-white font-black uppercase text-[10px] tracking-widest">
                    TEST PREVIEW
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl rounded-[3rem] p-10 outline-none gap-8 shadow-2xl overflow-y-auto max-h-[90vh]">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">Manual Assessment Forge</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Create structured logic modules for students</DialogDescription>
          </div>
          
          <div className="space-y-8">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Chapter / Subject Name</Label>
              <Input placeholder="e.g. Modern Physics NEET-24" value={formData.chapterName} onChange={(e) => setFormData({...formData, chapterName: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
            </div>

            <div className="space-y-6">
              <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1 border-l-4 border-primary">Question Nodes</h4>
              
              {formData.questions.map((q, qIdx) => (
                <Card key={qIdx} className="p-8 rounded-[2rem] bg-secondary/50 border-none space-y-6">
                  <div className="flex items-center justify-between">
                     <span className="text-[10px] font-black uppercase text-primary">Question #{qIdx + 1}</span>
                     <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => {
                        const newQ = formData.questions.filter((_, i) => i !== qIdx);
                        setFormData({...formData, questions: newQ});
                     }}><X className="w-4 h-4" /></Button>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Question Text</Label>
                    <Input value={q.text} onChange={(e) => updateQuestion(qIdx, 'text', e.target.value)} className="bg-background border-none rounded-xl font-bold" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="space-y-2">
                        <Label className="text-[8px] font-bold uppercase text-muted-foreground">Option {['A', 'B', 'C', 'D'][oIdx]}</Label>
                        <Input value={opt} onChange={(e) => updateOption(qIdx, oIdx, e.target.value)} className="bg-background border-none rounded-xl text-sm" />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Correct Answer</Label>
                      <Input value={q.correctAnswer} placeholder="Must match one option exactly" onChange={(e) => updateQuestion(qIdx, 'correctAnswer', e.target.value)} className="bg-background border-none rounded-xl font-bold text-primary" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Explanation Node</Label>
                      <Input value={q.explanation} onChange={(e) => updateQuestion(qIdx, 'explanation', e.target.value)} className="bg-background border-none rounded-xl text-xs" />
                    </div>
                  </div>
                </Card>
              ))}

              <Button variant="outline" onClick={addQuestion} className="w-full h-14 rounded-2xl border-dashed border-2 font-black uppercase text-[10px] tracking-widest">
                <PlusCircle className="w-4 h-4 mr-2" /> ADD QUESTION NODE
              </Button>
            </div>

            <Button onClick={handleSaveQuiz} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 rounded-full transition-all">
              {isSubmitting ? <Loader2 className="animate-spin mr-2 w-5 h-5" /> : <Save className="mr-2 w-5 h-5" />}
              ANCHOR QUIZ HUB
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
