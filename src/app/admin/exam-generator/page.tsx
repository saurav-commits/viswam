'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Check, 
  Loader2,
  FileUp,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirestore } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function ExamForgePage() {
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const keyInputRef = useRef<HTMLInputElement>(null);

  const [isSaving, setIsSaving] = useState(false);
  
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [pdfName, setPdfName] = useState('');
  
  const [keyPdfData, setKeyPdfData] = useState<string | null>(null);
  const [keyPdfName, setKeyPdfName] = useState('');

  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('60');
  const [totalMarks, setTotalMarks] = useState('100');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'paper' | 'key') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({ variant: "destructive", title: "Invalid File", description: "Please upload a PDF document." });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (type === 'paper') {
        setPdfName(file.name);
        setPdfData(result);
        if (!title) setTitle(file.name.replace('.pdf', ''));
      } else {
        setKeyPdfName(file.name);
        setKeyPdfData(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveExam = () => {
    if (!db || !pdfData || !keyPdfData || !title) return;
    setIsSaving(true);
    
    const examData = {
      title,
      pdfData,
      answerKeyPdf: keyPdfData,
      durationMinutes: parseInt(duration) || 60,
      totalMarks: parseInt(totalMarks) || 100,
      status: 'published',
      createdAt: new Date().toISOString()
    };

    // Initiate write without awaiting to ensure "instant" feel
    addDoc(collection(db, 'exams'), examData)
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'exams',
          operation: 'create',
          requestResourceData: examData
        }));
      });

    // Instant feedback and redirect
    toast({ title: 'Exam Published', description: 'Test is now live for students.' });
    router.push('/admin');
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-4xl mx-auto pt-12 px-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary shadow-sm">
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <div className="space-y-0.5">
          <h1 className="text-2xl font-black text-foreground tracking-tight">Exam Forge</h1>
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Document-Based Test Creator</p>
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
                    "h-32 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all",
                    pdfData ? "border-green-500/50 bg-green-500/5" : "border-border bg-secondary hover:bg-card hover:border-primary/50"
                  )}
                >
                  <input type="file" ref={pdfInputRef} onChange={(e) => handleFileUpload(e, 'paper')} accept="application/pdf" className="hidden" />
                  {pdfData ? (
                    <div className="flex flex-col items-center gap-1 text-center px-4">
                      <Check className="w-6 h-6 text-green-500" />
                      <span className="text-[10px] font-bold text-green-600 truncate w-full">{pdfName}</span>
                      <button onClick={(e) => { e.stopPropagation(); setPdfData(null); }} className="text-[9px] text-destructive font-black uppercase mt-1">Change</button>
                    </div>
                  ) : (
                    <>
                      <FileUp className="w-6 h-6 text-muted-foreground" />
                      <span className="text-[10px] font-bold text-muted-foreground">Upload Paper</span>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Answer Key (PDF)</Label>
                <div 
                  onClick={() => keyInputRef.current?.click()}
                  className={cn(
                    "h-32 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all",
                    keyPdfData ? "border-green-500/50 bg-green-500/5" : "border-border bg-secondary hover:bg-card hover:border-primary/50"
                  )}
                >
                  <input type="file" ref={keyInputRef} onChange={(e) => handleFileUpload(e, 'key')} accept="application/pdf" className="hidden" />
                  {keyPdfData ? (
                    <div className="flex flex-col items-center gap-1 text-center px-4">
                      <Check className="w-6 h-6 text-green-500" />
                      <span className="text-[10px] font-bold text-green-600 truncate w-full">{keyPdfName}</span>
                      <button onClick={(e) => { e.stopPropagation(); setKeyPdfData(null); }} className="text-[9px] text-destructive font-black uppercase mt-1">Change</button>
                    </div>
                  ) : (
                    <>
                      <FileUp className="w-6 h-6 text-muted-foreground" />
                      <span className="text-[10px] font-bold text-muted-foreground">Upload Key</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-secondary rounded-[2rem] flex items-center justify-between">
             <div className="space-y-1">
               <h4 className="text-foreground font-black text-lg">Ready to publish?</h4>
               <p className="text-muted-foreground text-xs font-medium">Students will see the Paper first, then the Key.</p>
             </div>
             <Button 
               onClick={handleSaveExam}
               disabled={isSaving || !pdfData || !keyPdfData || !title}
               className="h-14 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-black px-10 shadow-lg shadow-primary/20"
             >
               {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />}
               PUBLISH TEST
             </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}