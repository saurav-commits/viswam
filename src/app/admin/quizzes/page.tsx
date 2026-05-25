"use client";

import { useState, useMemo, useRef } from 'react';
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
  PlusCircle,
  FileUp,
  Sparkles,
  Zap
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from '@/components/ui/progress';
import { collection, query, deleteDoc, doc, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { parseExamContent } from '@/ai/flows/exam-parser-flow';
import { cn } from '@/lib/utils';

export default function AdminQuizManagement() {
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({ 
    chapterName: '', 
    questions: [
      { id: '1', text: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', type: 'mcq' as any }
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

  const startProgress = () => {
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress(prev => (prev < 90 ? prev + 15 : prev));
    }, 400);
    return interval;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
    } else {
      toast({ variant: "destructive", title: "Invalid File", description: "Please select a PDF document." });
    }
  };

  const handleAiForge = async () => {
    if (!formData.chapterName || !selectedFile || !db) return;

    setIsSubmitting(true);
    const progressInterval = startProgress();

    try {
      const reader = new FileReader();
      const pdfDataUri = await new Promise<string>((resolve) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(selectedFile);
      });

      const extracted = await parseExamContent({
        chapterName: formData.chapterName,
        pdfUri: pdfDataUri
      });

      if (extracted && extracted.questions?.length > 0) {
        await addDoc(collection(db, 'quizzes'), {
          chapterName: extracted.chapterName,
          questions: extracted.questions.map((q, i) => ({ ...q, id: String(i + 1) })),
          createdAt: serverTimestamp(),
          source: 'ai_forge'
        });
        
        clearInterval(progressInterval);
        setUploadProgress(100);
        toast({ title: "Intelligence Anchored", description: "AI module forged and saved." });
        
        setTimeout(() => {
          setIsDialogOpen(false);
          router.push('/admin/manage?tab=quizzes');
        }, 800);
      }
    } catch (e: any) {
      clearInterval(progressInterval);
      setUploadProgress(0);
      toast({ variant: "destructive", title: "Forge Failed", description: e.message });
      setIsSubmitting(false);
    }
  };

  const handleSaveQuiz = async () => {
    if (!formData.chapterName || !db) return;
    
    setIsSubmitting(true);
    const progressInterval = startProgress();

    try {
      await addDoc(collection(db, 'quizzes'), {
        ...formData,
        createdAt: serverTimestamp(),
        source: 'manual'
      });
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      toast({ title: "Assessment Anchored", description: "Manual quiz saved successfully." });
      
      setTimeout(() => {
        setIsDialogOpen(false);
        router.push('/admin/manage?tab=quizzes');
      }, 800);
    } catch (e: any) {
      clearInterval(progressInterval);
      setUploadProgress(0);
      toast({ variant: "destructive", title: "Upload Failed", description: e.message });
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ chapterName: '', questions: [{ id: '1', text: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', type: 'mcq' }] });
    setSelectedFile(null);
    setUploadProgress(0);
    setIsSubmitting(false);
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

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')} className="rounded-full bg-secondary h-12 w-12">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter">Quiz Studio</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Assessment Control Hub</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-64 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input placeholder="Search quizzes..." className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            <Plus className="mr-2 w-5 h-5" /> CREATE ASSESSMENT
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
            <p className="text-xl font-black uppercase italic">No assessments detected</p>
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
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                    <Zap className="w-3 h-3 text-primary" /> {quiz.source === 'ai_forge' ? 'AI Fledged' : 'Manual Entry'}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" className="h-12 w-12 bg-destructive/10 text-destructive rounded-2xl hover:bg-destructive/20" onClick={() => {
                    if(confirm('Delete node?')) deleteDoc(doc(db!, 'quizzes', quiz.id));
                  }}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button onClick={() => router.push(`/dashboard/quizzes/${quiz.id}`)} className="flex-1 h-12 rounded-2xl bg-secondary text-foreground font-black uppercase text-[10px] tracking-widest">
                    PREVIEW MODULE
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={(o) => !isSubmitting && setIsDialogOpen(o)}>
        <DialogContent className="max-w-4xl rounded-[3rem] p-10 outline-none gap-8 shadow-2xl overflow-y-auto max-h-[90vh]">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">Forge Assessment Node</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Select your ingestion method</DialogDescription>
          </div>

          {isSubmitting && (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
               <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-primary">
                  <span>Anchoring Logic Node...</span>
                  <span>{uploadProgress}%</span>
               </div>
               <Progress value={uploadProgress} className="h-3 bg-secondary" />
            </div>
          )}
          
          <div className={cn("space-y-8", isSubmitting && "opacity-20 pointer-events-none grayscale")}>
            <Tabs defaultValue="ai" className="space-y-8">
              <TabsList className="bg-secondary p-1 rounded-2xl w-full grid grid-cols-2">
                <TabsTrigger value="ai" className="rounded-xl font-bold uppercase text-[10px] tracking-widest gap-2">
                  <Sparkles className="w-3.5 h-3.5" /> AI Intel Forge
                </TabsTrigger>
                <TabsTrigger value="manual" className="rounded-xl font-bold uppercase text-[10px] tracking-widest gap-2">
                  <Save className="w-3.5 h-3.5" /> Manual Entry
                </TabsTrigger>
              </TabsList>

              <TabsContent value="ai" className="space-y-6 mt-0">
                <div className="space-y-4">
                  <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Assessment Name</Label>
                      <Input placeholder="e.g. Chapter 4 Intel Module" value={formData.chapterName} onChange={(e) => setFormData({...formData, chapterName: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                  </div>
                  
                  <div onClick={() => fileInputRef.current?.click()} className={cn("h-40 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center gap-3 cursor-pointer transition-all", selectedFile ? "bg-green-500/5 border-green-500/30" : "bg-secondary border-border hover:border-primary/40")}>
                      <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" onChange={handleFileSelect} />
                      {selectedFile ? (
                        <div className="text-center">
                          <Check className="w-8 h-8 text-green-500 mx-auto mb-1" />
                          <p className="text-[10px] font-black uppercase text-green-600 truncate max-w-[200px]">{selectedFile.name}</p>
                        </div>
                      ) : (
                        <>
                          <FileUp className="w-8 h-8 text-muted-foreground" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Intel PDF Document</p>
                        </>
                      )}
                  </div>
                </div>

                <Button onClick={handleAiForge} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl rounded-full transition-all">
                  <Sparkles className="w-5 h-5 mr-2" />
                  START AI EXTRACTION
                </Button>
              </TabsContent>

              <TabsContent value="manual" className="space-y-8 mt-0">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Chapter Name</Label>
                  <Input placeholder="e.g. Modern Physics NEET" value={formData.chapterName} onChange={(e) => setFormData({...formData, chapterName: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>

                <div className="space-y-6">
                  {formData.questions.map((q, qIdx) => (
                    <Card key={qIdx} className="p-8 rounded-[2rem] bg-secondary/50 border-none space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-primary">Question #{qIdx + 1}</span>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => {
                            const newQ = formData.questions.filter((_, i) => i !== qIdx);
                            setFormData({...formData, questions: newQ});
                        }}><X className="w-4 h-4" /></Button>
                      </div>
                      <Input value={q.text} placeholder="Question text" onChange={(e) => updateQuestion(qIdx, 'text', e.target.value)} className="bg-background border-none rounded-xl font-bold" />
                      <div className="grid grid-cols-2 gap-4">
                        {q.options.map((opt, oIdx) => (
                          <Input key={oIdx} value={opt} placeholder={`Option ${oIdx+1}`} onChange={(e) => updateOption(qIdx, oIdx, e.target.value)} className="bg-background border-none rounded-xl text-sm" />
                        ))}
                      </div>
                      <Input value={q.correctAnswer} placeholder="Correct Answer" onChange={(e) => updateQuestion(qIdx, 'correctAnswer', e.target.value)} className="bg-background border-none rounded-xl font-bold text-primary" />
                    </Card>
                  ))}
                  <Button variant="outline" onClick={() => setFormData({...formData, questions: [...formData.questions, { id: String(formData.questions.length+1), text: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', type: 'mcq' }]})} className="w-full h-14 rounded-2xl border-dashed border-2 font-black uppercase text-[10px] tracking-widest">
                    <PlusCircle className="w-4 h-4 mr-2" /> ADD QUESTION NODE
                  </Button>
                </div>

                <Button onClick={handleSaveQuiz} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl rounded-full transition-all">
                  <Save className="mr-2 w-5 h-5" />
                  ANCHOR QUIZ HUB
                </Button>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
