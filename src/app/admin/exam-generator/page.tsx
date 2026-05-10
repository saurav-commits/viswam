
'use client';

import { useState } from 'react';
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
  Hash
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

  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState('Untitled Exam');
  const [duration, setDuration] = useState('60');
  const [rawText, setRawText] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isReviewing, setIsReviewing] = useState(false);

  // Rule-based parsing logic
  const parseManualText = () => {
    if (!rawText.trim()) return;
    
    // Split by common question patterns (e.g., "1.", "Q1:", "Question 1:")
    const questionBlocks = rawText.split(/\n(?=\d+[\.\)]\s*|Q\d+[:\.]\s*|Question\s*\d+[:\.]\s*)/i);
    
    const parsed: Question[] = questionBlocks.filter(block => block.trim()).map(block => {
      const lines = block.split('\n').filter(l => l.trim());
      const qText = lines[0].replace(/^\d+[\.\)]\s*|Q\d+[:\.]\s*|Question\s*\d+[:\.]\s*/i, '').trim();
      
      // Look for MCQ patterns like A), B), C), D) or A., B., C., D.
      const options = lines.slice(1).filter(l => /^[A-E][\.\)]\s*/i.test(l)).map(l => l.replace(/^[A-E][\.\)]\s*/i, '').trim());
      
      // Look for Answer: pattern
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
    toast({ title: "Parsing Complete", description: `Detected ${parsed.length} potential questions.` });
  };

  const handleAddQuestion = () => {
    setQuestions([...questions, { text: '', type: 'mcq', options: ['', '', '', ''], correctAnswer: 'A' }]);
  };

  const handleRemoveQuestion = (idx: number) => {
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const handleSaveExam = () => {
    if (!db) return;
    setIsSaving(true);
    
    const examData = {
      title,
      questions,
      durationMinutes: parseInt(duration),
      totalMarks: questions.length * 4,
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
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Rule-Based Generator</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-12 space-y-12">
        {!isReviewing ? (
          <Card className="bg-white border-none rounded-[2.5rem] p-10 space-y-8 shadow-xl">
            <div className="space-y-3">
              <h2 className="text-3xl font-black text-slate-900">Import Material</h2>
              <p className="text-slate-500 font-medium">Paste your questions or study notes below. Our engine will use pattern matching to extract questions automatically.</p>
            </div>
            
            <Textarea 
              placeholder="1. What is the unit of Force?&#10;A) Newton&#10;B) Pascal&#10;C) Joule&#10;D) Watt&#10;Answer: A" 
              className="min-h-[300px] rounded-[2rem] bg-slate-50 border-none p-8 text-lg font-medium"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
            />

            <div className="flex gap-4">
              <Button 
                onClick={parseManualText}
                className="flex-1 h-16 rounded-full bg-slate-900 text-white font-black uppercase tracking-widest"
              >
                Auto-Parse Text
              </Button>
              <Button 
                variant="outline"
                onClick={() => { setQuestions([]); setIsReviewing(true); }}
                className="flex-1 h-16 rounded-full border-2 border-slate-200 font-black uppercase tracking-widest"
              >
                Manual Build
              </Button>
            </div>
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
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-red-500" onClick={() => handleRemoveQuestion(idx)}>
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
                onClick={handleAddQuestion}
              >
                <Plus className="w-5 h-5" /> Add Question Manually
              </Button>
            </div>

            <div className="flex gap-4 pt-8">
              <Button 
                variant="outline" 
                className="flex-1 h-16 rounded-full border-2 border-slate-200 text-slate-600 font-black uppercase tracking-widest"
                onClick={() => setIsReviewing(false)}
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
