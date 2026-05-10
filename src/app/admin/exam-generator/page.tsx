
'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Check, 
  Loader2,
  Trash2,
  Plus,
  Type,
  FileUp,
  FileText,
  AlertCircle,
  Brain
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { parseExamContent } from '@/ai/flows/exam-parser-flow';

interface Question {
  text: string;
  type: 'mcq' | 'true_false' | 'short_answer';
  options?: string[];
  correctAnswer: string;
  explanation?: string;
}

export default function ExamForgePage() {
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [title, setTitle] = useState('Untitled Exam');
  const [duration, setDuration] = useState('60');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isReviewing, setIsReviewing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({ variant: "destructive", title: "Invalid File", description: "Please upload a PDF document." });
      return;
    }

    setIsParsing(true);
    setUploadProgress(10);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUri = reader.result as string;
        setUploadProgress(30);

        try {
          const result = await parseExamContent({ pdfUri: dataUri });
          
          if (result && result.questions) {
            setTitle(result.title || 'Extracted Exam');
            setQuestions(result.questions as any[]);
            setIsReviewing(true);
            setUploadProgress(100);
            toast({ title: "Extraction Successful", description: `Detected ${result.questions.length} questions from the PDF.` });
          } else {
            throw new Error("No questions detected.");
          }
        } catch (err: any) {
          toast({ variant: "destructive", title: "Analysis Failed", description: err.message || "Could not extract questions from this PDF." });
        } finally {
          setIsParsing(false);
          setUploadProgress(0);
        }
      };

      reader.onerror = () => {
        toast({ variant: "destructive", title: "Read Error", description: "Failed to read the file." });
        setIsParsing(false);
      };

      reader.readAsDataURL(file);
    } catch (err) {
      setIsParsing(false);
    }
  };

  const handleSaveExam = () => {
    if (!db) return;
    setIsSaving(true);
    
    const sanitizedQuestions = questions.map(q => ({
      text: q.text || 'Untitled Question',
      type: q.type,
      correctAnswer: q.correctAnswer || 'A',
      ...(q.options && q.options.length > 0 ? { options: q.options } : {}),
      ...(q.explanation ? { explanation: q.explanation } : {})
    }));

    const examData = {
      title: title || 'Untitled Exam',
      questions: sanitizedQuestions,
      durationMinutes: parseInt(duration) || 60,
      totalMarks: sanitizedQuestions.length * 4,
      status: 'published',
      createdAt: new Date().toISOString()
    };

    addDoc(collection(db, 'exams'), examData)
      .then(() => {
        toast({ title: 'Exam Published', description: 'Test is now active for students.' });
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
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">PDF Parser Mode</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-12 space-y-12">
        {!isReviewing ? (
          <Card className="bg-white border-none rounded-[2.5rem] p-10 space-y-8 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                <FileUp className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-slate-900 leading-none">Automatic PDF Extraction</h2>
                <p className="text-slate-500 font-medium text-sm">Upload an old exam paper or notes to generate a test.</p>
              </div>
            </div>

            <div 
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "relative h-[350px] rounded-[2.5rem] border-4 border-dashed flex flex-col items-center justify-center gap-6 cursor-pointer transition-all overflow-hidden bg-slate-50 group",
                isParsing ? "border-indigo-400 bg-white" : "border-slate-100 hover:border-indigo-200 hover:bg-white"
              )}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="application/pdf" 
                className="hidden" 
              />
              
              {!isParsing ? (
                <>
                  <div className="w-20 h-20 rounded-3xl bg-indigo-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <FileUp className="w-10 h-10 text-indigo-600" />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-xl font-black text-slate-800">Drop PDF Paper Here</p>
                    <p className="text-slate-400 font-medium text-sm">Or click to browse your files</p>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-6 w-full max-w-xs animate-in zoom-in-95 duration-500">
                  <div className="relative">
                    <Loader2 className="w-24 h-24 text-indigo-600 animate-spin" strokeWidth={1} />
                    <Brain className="w-10 h-10 text-indigo-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                  </div>
                  <div className="text-center space-y-3 w-full">
                    <p className="text-lg font-black text-slate-800">Analyzing Content...</p>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-600 transition-all duration-300" 
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Applying rule-based logic</p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 bg-amber-50 rounded-2xl flex gap-4 items-start border border-amber-100">
               <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
               <p className="text-xs text-amber-800 font-medium leading-relaxed">
                 For best results, ensure the PDF contains clear academic formatting. The "Old Exam" parser works best with standard numbered question patterns.
               </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
            {/* Metadata Editor */}
            <section className="bg-white rounded-[2.5rem] p-8 shadow-sm space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-indigo-500 ml-1">Exam Title</Label>
                  <Input 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="text-2xl font-black h-14 bg-slate-50 border-none rounded-2xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-indigo-500 ml-1">Time Limit (Min)</Label>
                  <Input 
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="text-2xl font-black h-14 bg-slate-50 border-none rounded-2xl"
                  />
                </div>
              </div>
            </section>

            {/* Questions List */}
            <div className="space-y-6">
              {questions.map((q, idx) => (
                <Card key={idx} className="bg-white border-none rounded-[2rem] overflow-hidden shadow-sm">
                  <CardContent className="p-8 space-y-6">
                    <div className="flex justify-between items-start gap-4">
                      <div className="bg-slate-900 text-white w-10 h-10 rounded-xl flex items-center justify-center font-black shrink-0">
                        {idx + 1}
                      </div>
                      <div className="flex-1 space-y-4">
                        <Textarea 
                          value={q.text} 
                          onChange={(e) => {
                            const newQs = [...questions];
                            newQs[idx].text = e.target.value;
                            setQuestions(newQs);
                          }}
                          className="w-full bg-transparent border-none font-bold text-lg min-h-[60px] resize-none focus-visible:ring-0 p-0"
                        />
                        <div className="flex gap-4">
                           <div className="bg-indigo-50 px-3 py-1 rounded-lg text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                             {q.type.replace('_', ' ')}
                           </div>
                           <div className="bg-green-50 px-3 py-1 rounded-lg text-[10px] font-bold text-green-600 uppercase tracking-wider">
                             Answer: {q.correctAnswer}
                           </div>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-red-500" onClick={() => setQuestions(questions.filter((_, i) => i !== idx))}>
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>

                    {q.type === 'mcq' && q.options && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-14">
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className="relative">
                             <Input 
                               value={opt}
                               className={cn(
                                 "h-12 bg-slate-50 border-none rounded-xl font-medium pl-10",
                                 q.correctAnswer === String.fromCharCode(65 + oIdx) && "bg-green-50 text-green-700 ring-1 ring-green-200"
                               )}
                               onChange={(e) => {
                                 const newQs = [...questions];
                                 newQs[idx].options![oIdx] = e.target.value;
                                 setQuestions(newQs);
                               }}
                             />
                             <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-300">
                               {String.fromCharCode(65 + oIdx)}
                             </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
              
              <Button 
                variant="outline" 
                className="w-full h-16 rounded-[2rem] border-2 border-dashed border-slate-200 text-slate-400 hover:text-slate-600 font-bold gap-2"
                onClick={() => setQuestions([...questions, { text: '', type: 'mcq', options: ['', '', '', ''], correctAnswer: 'A' }])}
              >
                <Plus className="w-5 h-5" /> Add New Question
              </Button>
            </div>

            <div className="flex gap-4 pt-8">
              <Button 
                variant="outline" 
                className="flex-1 h-16 rounded-full border-2 border-slate-200 text-slate-600 font-black uppercase tracking-widest"
                onClick={() => { setQuestions([]); setIsReviewing(false); }}
              >
                Cancel & Reset
              </Button>
              <Button 
                className="flex-1 h-16 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest shadow-xl shadow-indigo-200"
                onClick={handleSaveExam}
                disabled={isSaving || questions.length === 0}
              >
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />}
                Publish Exam
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
