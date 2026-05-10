
'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Check, 
  Loader2,
  FileUp,
  FileText,
  AlertCircle,
  X,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [pdfName, setPdfName] = useState('');
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('60');
  const [totalMarks, setTotalMarks] = useState('100');
  const [answerKey, setAnswerKey] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({ variant: "destructive", title: "Invalid File", description: "Please upload a PDF document." });
      return;
    }

    setPdfName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setPdfData(reader.result as string);
      if (!title) setTitle(file.name.replace('.pdf', ''));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveExam = () => {
    if (!db || !pdfData || !title) return;
    setIsSaving(true);
    
    const examData = {
      title,
      pdfData,
      answerKey,
      durationMinutes: parseInt(duration) || 60,
      totalMarks: parseInt(totalMarks) || 100,
      status: 'published',
      createdAt: new Date().toISOString()
    };

    addDoc(collection(db, 'exams'), examData)
      .then(() => {
        toast({ title: 'Exam Published', description: 'Students can now take this test.' });
        router.push('/admin');
      })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'exams',
          operation: 'create',
          requestResourceData: examData
        }));
      })
      .finally(() => setIsSaving(false));
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-slate-900 font-body pb-24">
      <header className="max-w-4xl mx-auto pt-12 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-white shadow-sm">
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <div className="space-y-0.5">
            <h1 className="text-2xl font-black text-slate-800">Exam Forge</h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Paper-based Test Creator</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-12 space-y-8">
        <Card className="bg-white border-none rounded-[2.5rem] p-8 shadow-xl space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-indigo-500 ml-1">Test Title</Label>
                <Input 
                  placeholder="e.g. Physics Final Mock"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-14 bg-slate-50 border-none rounded-2xl font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-indigo-500 ml-1">Time (Min)</Label>
                  <Input 
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="h-14 bg-slate-50 border-none rounded-2xl font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-indigo-500 ml-1">Max Marks</Label>
                  <Input 
                    type="number"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    className="h-14 bg-slate-50 border-none rounded-2xl font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest text-indigo-500 ml-1">Question Paper (PDF)</Label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "h-40 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all",
                  pdfData ? "border-green-200 bg-green-50" : "border-slate-100 bg-slate-50 hover:bg-white hover:border-indigo-200"
                )}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  accept="application/pdf" 
                  className="hidden" 
                />
                {pdfData ? (
                  <div className="flex flex-col items-center gap-1">
                    <Check className="w-8 h-8 text-green-600" />
                    <span className="text-xs font-bold text-green-700 max-w-[150px] truncate">{pdfName}</span>
                    <button onClick={(e) => { e.stopPropagation(); setPdfData(null); }} className="text-[10px] text-red-500 font-bold uppercase hover:underline mt-2">Replace</button>
                  </div>
                ) : (
                  <>
                    <FileUp className="w-8 h-8 text-slate-300" />
                    <span className="text-xs font-bold text-slate-400">Click to upload PDF</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <Label className="text-[10px] font-black uppercase tracking-widest text-indigo-500 ml-1">Answer Key & Explanations</Label>
              <div className="bg-amber-50 px-3 py-1 rounded-lg text-[9px] font-black text-amber-600 uppercase tracking-tighter">
                Shown to students after test
              </div>
            </div>
            <Textarea 
              placeholder="Enter the correct answers here... (e.g. 1. A, 2. B, 3. C...)"
              value={answerKey}
              onChange={(e) => setAnswerKey(e.target.value)}
              className="min-h-[200px] bg-slate-50 border-none rounded-2xl p-6 font-medium leading-relaxed resize-none focus-visible:ring-1 focus-visible:ring-indigo-200"
            />
          </div>

          <div className="p-6 bg-slate-900 rounded-[2rem] flex items-center justify-between shadow-lg">
             <div className="space-y-1">
               <h4 className="text-white font-black text-lg">Ready to publish?</h4>
               <p className="text-slate-400 text-xs font-medium">Students will see the PDF first, then the key.</p>
             </div>
             <Button 
               onClick={handleSaveExam}
               disabled={isSaving || !pdfData || !title}
               className="h-14 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-black px-10 shadow-xl"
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
