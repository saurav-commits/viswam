'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Check, 
  Loader2,
  FileUp,
  UploadCloud,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { uploadFileToCloudinary, validatePDF } from '@/lib/storage';
import { useFirestore } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function ExamForgePage() {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const keyInputRef = useRef<HTMLInputElement>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [paperFile, setPaperFile] = useState<File | null>(null);
  const [keyFile, setKeyFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('60');
  const [totalMarks, setTotalMarks] = useState('100');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'paper' | 'key') => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      validatePDF(file);
      setError(null);
      if (type === 'paper') {
        setPaperFile(file);
        if (!title) setTitle(file.name.replace('.pdf', ''));
      } else {
        setKeyFile(file);
      }
    } catch (err: any) {
      setError(err.message);
      toast({ variant: "destructive", title: "PDF Refused", description: err.message });
      e.target.value = '';
    }
  };

  const handleSaveExam = async () => {
    if (!paperFile || !keyFile || !title || !db) {
      toast({ variant: "destructive", title: "Missing Information", description: "Please complete all fields and provide both PDF nodes." });
      return;
    }
    
    setIsSaving(true);
    setError(null);
    
    try {
      toast({ title: "Synchronizing Nodes", description: "Transmitting binary papers to durable hub..." });
      
      const [paperUrl, keyUrl] = await Promise.all([
        uploadFileToCloudinary(paperFile, 'exams'),
        uploadFileToCloudinary(keyFile, 'exams')
      ]);

      const examData = {
        title,
        pdfData: paperUrl,
        answerKeyPdf: keyUrl,
        durationMinutes: parseInt(duration) || 60,
        totalMarks: parseInt(totalMarks) || 100,
        status: 'published',
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'exams'), examData);

      toast({ title: 'Assessment Forge Complete', description: 'Test papers anchored to Firestore successfully.' });
      router.push('/admin');
    } catch (e: any) {
      setError(e.message);
      toast({ variant: "destructive", title: "Forge Failed", description: e.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-4xl mx-auto pt-12 px-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary">
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <div className="space-y-0.5">
          <h1 className="text-2xl font-black text-foreground tracking-tight">Exam Forge</h1>
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Firestore Powered Test Creator</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-12 space-y-8">
        <Card className="bg-card border border-border rounded-[2.5rem] p-8 shadow-sm space-y-8">
          {error && (
            <div className="p-4 bg-destructive/10 rounded-2xl border border-destructive/20 flex items-center gap-3">
               <XCircle className="w-4 h-4 text-destructive" />
               <p className="text-[10px] font-bold uppercase text-destructive tracking-widest">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Test Title</Label>
                <Input placeholder="e.g. Physics Final Mock" value={title} onChange={(e) => setTitle(e.target.value)} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Time (Min)</Label>
                  <Input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Max Marks</Label>
                  <Input type="number" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Question Paper (PDF)</Label>
                <div onClick={() => !isSaving && pdfInputRef.current?.click()} className={cn("min-h-32 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all p-4", paperFile ? "border-green-500/50 bg-green-500/5" : "border-border bg-secondary hover:border-primary/50")}>
                  <input type="file" ref={pdfInputRef} onChange={(e) => handleFileSelect(e, 'paper')} accept="application/pdf" className="hidden" />
                  {paperFile ? <span className="text-[10px] font-bold text-green-600 truncate max-w-full px-4">{paperFile.name}</span> : <div className="text-center"><FileUp className="w-6 h-6 text-muted-foreground mx-auto mb-1" /><span className="text-[9px] font-black uppercase text-muted-foreground">Select Question Node</span></div>}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Answer Key (PDF)</Label>
                <div onClick={() => !isSaving && keyInputRef.current?.click()} className={cn("min-h-32 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all p-4", keyFile ? "border-green-500/50 bg-green-500/5" : "border-border bg-secondary hover:border-primary/50")}>
                  <input type="file" ref={keyInputRef} onChange={(e) => handleFileSelect(e, 'key')} accept="application/pdf" className="hidden" />
                  {keyFile ? <span className="text-[10px] font-bold text-green-600 truncate max-w-full px-4">{keyFile.name}</span> : <div className="text-center"><FileUp className="w-6 h-6 text-muted-foreground mx-auto mb-1" /><span className="text-[9px] font-black uppercase text-muted-foreground">Select Solution Node</span></div>}
                </div>
              </div>
            </div>
          </div>

          <Button onClick={handleSaveExam} disabled={isSaving || !paperFile || !keyFile || !title} className="w-full h-16 rounded-full bg-primary text-white font-black shadow-xl transition-all hover:scale-102">
            {isSaving ? (
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin w-5 h-5" />
                <span>FORGING ASSESSMENTS...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <UploadCloud className="w-5 h-5" />
                <span>PUBLISH TO FIRESTORE</span>
              </div>
            )}
          </Button>
        </Card>
      </main>
    </div>
  );
}
