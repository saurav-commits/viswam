'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Check, 
  Loader2,
  FileUp,
  X,
  UploadCloud
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useFirestore, useStorage } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { uploadFile } from '@/lib/storage';

export default function ExamForgePage() {
  const router = useRouter();
  const db = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const keyInputRef = useRef<HTMLInputElement>(null);

  const [isSaving, setIsSaving] = useState(false);
  
  // Files
  const [paperFile, setPaperFile] = useState<File | null>(null);
  const [keyFile, setKeyFile] = useState<File | null>(null);
  
  // Progress
  const [paperProgress, setPaperProgress] = useState(0);
  const [keyProgress, setKeyProgress] = useState(0);

  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('60');
  const [totalMarks, setTotalMarks] = useState('100');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'paper' | 'key') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({ variant: "destructive", title: "Invalid File", description: "Please upload a PDF document." });
      return;
    }

    if (type === 'paper') {
      setPaperFile(file);
      if (!title) setTitle(file.name.replace('.pdf', ''));
    } else {
      setKeyFile(file);
    }
  };

  const handleSaveExam = async () => {
    if (!db || !storage || !paperFile || !keyFile || !title) return;
    setIsSaving(true);
    
    try {
      // 1. Upload Question Paper
      const paperUrl = await uploadFile(
        storage, 
        `exams/papers/${Date.now()}_${paperFile.name}`, 
        paperFile, 
        setPaperProgress
      );

      // 2. Upload Answer Key
      const keyUrl = await uploadFile(
        storage, 
        `exams/keys/${Date.now()}_${keyFile.name}`, 
        keyFile, 
        setKeyProgress
      );

      const examData = {
        title,
        pdfData: paperUrl,
        answerKeyPdf: keyUrl,
        durationMinutes: parseInt(duration) || 60,
        totalMarks: parseInt(totalMarks) || 100,
        status: 'published',
        createdAt: new Date().toISOString()
      };

      // Non-blocking write for instant deployment feel
      addDoc(collection(db, 'exams'), examData).catch((e: any) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'exams',
          operation: 'create',
          requestResourceData: examData
        }));
      });

      toast({ title: 'Exam Published', description: 'Test is now live and stored permanently.' });
      router.push('/admin');
    } catch (e: any) {
      toast({ variant: "destructive", title: "Publishing Failed", description: "Could not host exam assets." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-4xl mx-auto pt-12 px-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary shadow-sm">
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <div className="space-y-0.5">
          <h1 className="text-2xl font-black text-foreground tracking-tight">Exam Forge</h1>
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Permanent Document Test Creator</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-12 space-y-8">
        <Card className="bg-card border border-border rounded-[2.5rem] p-8 shadow-sm space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Test Title</Label>
                <Input 
                  placeholder="e.g. Physics Final Mock"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Time (Min)</Label>
                  <Input 
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Max Marks</Label>
                  <Input 
                    type="number"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Question Paper (PDF)</Label>
                <div 
                  onClick={() => pdfInputRef.current?.click()}
                  className={cn(
                    "min-h-32 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all p-4",
                    paperFile ? "border-green-500/50 bg-green-500/5" : "border-border bg-secondary hover:bg-card"
                  )}
                >
                  <input type="file" ref={pdfInputRef} onChange={(e) => handleFileSelect(e, 'paper')} accept="application/pdf" className="hidden" />
                  {paperFile ? (
                    <div className="w-full space-y-2">
                      <div className="flex items-center justify-between">
                         <span className="text-[10px] font-bold text-green-600 truncate flex-1">{paperFile.name}</span>
                         <Check className="w-4 h-4 text-green-500 ml-2" />
                      </div>
                      {isSaving && <Progress value={paperProgress} className="h-1" />}
                    </div>
                  ) : (
                    <>
                      <FileUp className="w-6 h-6 text-muted-foreground" />
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Select Question Paper</span>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Answer Key (PDF)</Label>
                <div 
                  onClick={() => keyInputRef.current?.click()}
                  className={cn(
                    "min-h-32 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all p-4",
                    keyFile ? "border-green-500/50 bg-green-500/5" : "border-border bg-secondary hover:bg-card"
                  )}
                >
                  <input type="file" ref={keyInputRef} onChange={(e) => handleFileSelect(e, 'key')} accept="application/pdf" className="hidden" />
                  {keyFile ? (
                    <div className="w-full space-y-2">
                      <div className="flex items-center justify-between">
                         <span className="text-[10px] font-bold text-green-600 truncate flex-1">{keyFile.name}</span>
                         <Check className="w-4 h-4 text-green-500 ml-2" />
                      </div>
                      {isSaving && <Progress value={keyProgress} className="h-1" />}
                    </div>
                  ) : (
                    <>
                      <FileUp className="w-6 h-6 text-muted-foreground" />
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Select Answer Key</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-secondary rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-6">
             <div className="space-y-1 text-center md:text-left">
               <h4 className="text-foreground font-black text-lg italic uppercase">Persistent Hosting</h4>
               <p className="text-muted-foreground text-xs font-medium">Files will be hosted on Google Cloud for permanent access.</p>
             </div>
             <Button 
               onClick={handleSaveExam}
               disabled={isSaving || !paperFile || !keyFile || !title}
               className="w-full md:w-auto h-16 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-black px-12 shadow-xl shadow-primary/20 transition-all active:scale-95"
             >
               {isSaving ? (
                 <div className="flex items-center gap-2">
                   <Loader2 className="w-5 h-5 animate-spin" />
                   <span className="text-xs uppercase tracking-widest">Uploading...</span>
                 </div>
               ) : (
                 <div className="flex items-center gap-2">
                   <UploadCloud className="w-5 h-5" />
                   <span>PUBLISH TO CLOUD</span>
                 </div>
               )}
             </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
