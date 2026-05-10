'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  FileText, 
  Check, 
  Loader2,
  Trash2,
  Plus,
  Settings,
  AlertCircle,
  Hash,
  Upload,
  Type,
  FileDown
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState('Untitled Exam');
  const [duration, setDuration] = useState('60');
  const [rawText, setRawText] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isReviewing, setIsReviewing] = useState(false);
  const [genMode, setGenMode] = useState<'text' | 'pdf'>('text');

  // Rule-based parsing logic for plain text
  const parseManualText = () => {
    if (!rawText.trim()) return;
    
    // Split by common question patterns (e.g., "1.", "Q1:", "Question 1:")
    const questionBlocks = rawText.split(/\n(?=\d+[\.\)]\s*|Q\d+[:\.]\s*|Question\s*\d+[:\.]\s*)/i);
    
    const parsed: Question[] = questionBlocks.filter(block => block.trim()).map(block => {
      const lines = block.split('\n').filter(l => l.trim());
      const qText = lines[0].replace(/^\d+[\.\)]\s*|Q\d+[:\.]\s*|Question\s*\d+[:\.]\s*/i, '').trim();
      
      const options = lines.slice(1).filter(l => /^[A-E][\.\)]\s*/i.test(l)).map(l => l.replace(/^[A-E][\.\)]\s*/i, '').trim());
      const answerLine = lines.find(l => /answer\s*[:\-]\s*/i.test(l));
      const correctAnswer = answerLine ? answerLine.replace(/answer\s*[:\-]\s*/i, '').trim().toUpperCase() : 'A';

      return {
        text: qText || "Incomplete Question",
        type: options.length > 0 ? 'mcq' : 'short_answer',
        options: options.length > 0 ? options : undefined,
        correctAnswer: correctAnswer
      };
    });

    setQuestions(parsed);
    setIsReviewing(true);
    toast({ title: "Parsing Complete", description: `Detected ${parsed.length} questions from text.` });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        try {
          const result = await parseExamContent({ pdfUri: base64 });
          setTitle(result.title || 'Extracted Exam');
          setQuestions(result.questions as Question[]);
          setIsReviewing(true);
          toast({ title: "Success", description: "Questions extracted from PDF." });
        } catch (err) {
          toast({ variant: "destructive", title: "Parsing Failed", description: "Could not read this PDF. Try pasting text instead." });
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setIsProcessing(false);
    }
  };

  const handleSaveExam = () => {
    if (!db) return;
    setIsSaving(true);
    
    // Sanitize questions to remove undefined properties (Firestore requirement)
    const sanitizedQuestions = questions.map(q => {
      const cleaned: any = {
        text: q.text || 'Untitled Question',
        type: q.type,
        correctAnswer: q.correctAnswer || 'A'
      };

      if (q.options && q.options.length > 0) {
        cleaned.options = q.options.map(opt => opt || '');
      }

      if (q.explanation) {
        cleaned.explanation = q.explanation;
      }

      return cleaned;
    });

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
        toast({ title: 'Exam Published', description: 'Students can now take this test.' });
        router.push('/admin');
      })
      .catch(async (error) => {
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
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Generator System</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-12 space-y-12">
        {!isReviewing ? (
          <Card className="bg-white border-none rounded-[2.5rem] p-10 space-y-8 shadow-xl">
            <div className="space-y-3">
              <h2 className="text-3xl font-black text-slate-900">Select Mode</h2>
              <p className="text-slate-500 font-medium">Choose how you want to generate the quiz.</p>
            </div>

            <Tabs defaultValue="text" onValueChange={(v) => setGenMode(v as 'text' | 'pdf')}>
              <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full grid grid-cols-2">
                <TabsTrigger value="text" className="rounded-xl font-black gap-2 data-[state=active]:bg-white shadow-none">
                  <Type className="w-4 h-4" /> Text to Quiz
                </TabsTrigger>
                <TabsTrigger value="pdf" className="rounded-xl font-black gap-2 data-[state=active]:bg-white shadow-none">
                  <FileDown className="w-4 h-4" /> Old Exam (PDF)
                </TabsTrigger>
              </TabsList>

              <TabsContent value="text" className="mt-8 space-y-8">
                <Textarea 
                  placeholder="Paste your questions here...&#10;1. Question?&#10;A) Option 1&#10;B) Option 2&#10;Answer: A" 
                  className="min-h-[300px] rounded-[2rem] bg-slate-50 border-none p-8 text-lg font-medium"
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                />
                <Button 
                  onClick={parseManualText}
                  className="w-full h-16 rounded-full bg-slate-900 text-white font-black uppercase tracking-widest"
                >
                  Convert Text to Quiz
                </Button>
              </TabsContent>

              <TabsContent value="pdf" className="mt-8">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="h-[300px] border-4 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-blue-200 hover:bg-blue-50/30 transition-all group"
                >
                  <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Upload className="w-10 h-10 text-blue-600" />
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-black text-slate-900">Upload Old Exam PDF</p>
                    <p className="text-slate-400 font-medium mt-1">Select a paper or notes to auto-extract</p>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    hidden 
                    accept=".pdf,.docx" 
                    onChange={handleFileUpload}
                  />
                </div>
                {isProcessing && (
                  <div className="flex items-center justify-center gap-3 mt-8 p-6 bg-blue-50 rounded-2xl animate-pulse">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    <span className="font-bold text-blue-800">Analyzing PDF Content...</span>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </Card>
        ) : (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
            <section className="bg-white rounded-[2.5rem] p-8 shadow-sm space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-blue-500 ml-1">Exam Title</Label>
                  <Input 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="text-2xl font-black h-14 bg-slate-50 border-none rounded-2xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-blue-500 ml-1">Duration (Min)</Label>
                  <Input 
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="text-2xl font-black h-14 bg-slate-50 border-none rounded-2xl"
                  />
                </div>
              </div>
            </section>

            <div className="space-y-6">
              {questions.map((q, idx) => (
                <Card key={idx} className="bg-white border-none rounded-[2rem] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-8 space-y-6">
                    <div className="flex justify-between items-start gap-4">
                      <div className="bg-slate-900 text-white w-10 h-10 rounded-xl flex items-center justify-center font-black shrink-0">
                        {idx + 1}
                      </div>
                      <Textarea 
                        value={q.text} 
                        onChange={(e) => {
                          const newQs = [...questions];
                          newQs[idx].text = e.target.value;
                          setQuestions(newQs);
                        }}
                        className="flex-1 bg-transparent border-none font-bold text-lg min-h-[60px] resize-none"
                      />
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-red-500" onClick={() => setQuestions(questions.filter((_, i) => i !== idx))}>
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>

                    {q.type === 'mcq' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-14">
                        {q.options?.map((opt, oIdx) => (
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
                <Plus className="w-5 h-5" /> Add Question Manually
              </Button>
            </div>

            <div className="flex gap-4 pt-8">
              <Button 
                variant="outline" 
                className="flex-1 h-16 rounded-full border-2 border-slate-200 text-slate-600 font-black uppercase tracking-widest"
                onClick={() => { setQuestions([]); setIsReviewing(false); }}
              >
                Discard & Reset
              </Button>
              <Button 
                className="flex-1 h-16 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest shadow-xl shadow-blue-200"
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
